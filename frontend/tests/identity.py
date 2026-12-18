"""Exercise production sign-in against a simulated OIDC server and API."""
import base64, hashlib, time, json, shutil
from urllib.parse import parse_qs, urlparse
from playwright.sync_api import sync_playwright

def encode(raw):
    return base64.urlsafe_b64encode(raw).decode().rstrip('=')

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page()
    page.set_default_timeout(4000)
    origin = 'http://localhost:5179'
    login = {}
    calls = []
    headers = {'Access-Control-Allow-Origin':origin}
    def identity(route):
        req = route.request
        path = urlparse(req.url).path
        if path == '/oauth2/authorize':
            login.update(parse_qs(urlparse(req.url).query))
            assert login['code_challenge_method']==['S256']
            assert login['redirect_uri']==[origin+'/login']
            route.fulfill(status=302,headers={'Location':origin+'/login?code=sample&state='+login['state'][0]})
        elif path == '/oauth2/token':
            if 'grant_type=refresh_token' in req.post_data:
                assert 'refresh_token=renew' in req.post_data
                route.fulfill(headers=headers,json=dict(access_token='renewed',expires_in=3600,token_type='Bearer'))
                return
            verifier=parse_qs(req.post_data)['code_verifier'][0]
            assert encode(hashlib.sha256(verifier.encode()).digest()) == login['code_challenge'][0]
            now=int(time.time())
            claims=dict(sub='sample',aud='solo',iss='https://cognito-idp.ap-south-1.amazonaws.com/ap-south-1_demo',iat=now,exp=now+3600,nonce=login['nonce'][0])
            route.fulfill(headers=headers,json=dict(access_token='synthetic',refresh_token='renew',id_token='e30.'+encode(json.dumps(claims).encode())+'.demo',expires_in=3600,token_type='Bearer'))
        elif path == '/oauth2/revoke':
            route.fulfill(headers=headers,json={})
        elif path == '/logout':
            route.fulfill(status=302,headers={'Location':origin+'/'})
        else:
            route.fulfill(status=404)
    def api(route):
        assert route.request.headers.get('authorization')==('Bearer synthetic' if len(calls)<2 else 'Bearer renewed')
        path=urlparse(route.request.url).path
        calls.append(path)
        route.fulfill(headers=headers,json={'data':{'role':'DONOR','name':'Demo'} if path=='/me' else {'items':[]}})
    page.route('https://login.example.test/**',identity)
    page.route('https://api.example.test/**',api)
    page.goto(origin+'/donor')
    page.get_by_text('Continue with Cognito').click()
    page.get_by_text('No records yet.').wait_for()
    assert page.url==origin+'/donor'
    page.evaluate("""()=>{const key=Object.keys(sessionStorage).find(k=>k.startsWith('oidc.user:'));const u=JSON.parse(sessionStorage[key]);u.expires_at=Math.floor(Date.now()/1000)+30;sessionStorage[key]=JSON.stringify(u)}""")
    page.reload()
    page.get_by_text('No records yet.').wait_for()
    assert calls==['/me','/donations']*2, calls
    page.get_by_text('Sign out').click()
    page.wait_for_url(origin+'/')
    page.goto(origin+'/donor')
    page.get_by_text('Continue with Cognito').wait_for()
    print('PASS simulated PKCE, callback, bearer, profile, refresh, logout and guard')
    browser.close()
