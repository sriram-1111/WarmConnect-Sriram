"""Run while npm run dev and the isolated production preview are running."""
from playwright.sync_api import sync_playwright
from statistics import median
import shutil,os
from pathlib import Path
sizes=[(360,800),(390,844),(768,1024),(1366,900),(1920,1080)]
out=Path(os.getenv('QA_DIR','/tmp/warmconnect-v2'))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors=[]
    def instrument(page):
        page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
        page.on('pageerror',lambda exc:errors.append(str(exc)))
        page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
        page.on('requestfailed',lambda r:errors.append(r.failure+' '+r.url))
    page=browser.new_page(reduced_motion='reduce')
    instrument(page)
    page.set_default_timeout(5000)
    page.goto('http://localhost:5178/')
    def check(screen):
        page.wait_for_selector('h1')
        page.evaluate('document.fonts.ready')
        for width,height in sizes:
            page.set_viewport_size({'width':width,'height':height})
            page.wait_for_timeout(60)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(screen,width)
            assert page.evaluate("""()=>[...document.querySelectorAll('button, a:not(.skip), input, select, h1, h2, h3, .panel')].every(el=>el.getBoundingClientRect().right<=innerWidth+1 && el.getBoundingClientRect().left>=-1)"""),(screen,width)
            if width in [360,1366]:
                page.screenshot(path=out/f'{screen}-{width}.jpg',full_page=True)
    check('home')
    page.keyboard.press('Tab')
    assert page.locator('.skip').evaluate('el=>el.getBoundingClientRect().left===0')
    page.set_viewport_size({'width':360,'height':800})
    page.get_by_role('button',name='Menu').click()
    page.get_by_text('For volunteers').wait_for()
    page.keyboard.press('Tab')
    page.get_by_text('Log in',exact=True).click()
    check('auth')
    for role in ['DONOR','RECIPIENT','VOLUNTEER','NGO ADMIN']:
        page.get_by_text(role,exact=True).click()
        page.wait_for_selector('.charts' if role=='NGO ADMIN' else '.record')
        check(role)
        if role=='NGO ADMIN':
            for name in ['Donations','Inventory','Requests','Allocations','Deliveries','History','Volunteers','Activity']:
                page.locator('.tabs').get_by_text(name,exact=True).click()
                page.wait_for_selector('.record,.event')
                check(name)
        else:
            page.locator('.tools .btn').click()
            page.wait_for_selector('dialog')
            check(role+'-form')
            page.keyboard.press('Escape')
        page.get_by_text('Sign out').click()
    print('Layout checks passed at',sizes)
    for width,height in [sizes[1],sizes[3]]:
        metrics=[]
        for _ in range(3):
            t=browser.new_page(viewport={'width':width,'height':height})
            instrument(t)
            t.add_init_script("""window.lcp=0; window.cls=0;
              new PerformanceObserver(list=>{for(const e of list.getEntries())window.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});
              new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.cls+=e.value}).observe({type:'layout-shift',buffered:true})""")
            t.goto('http://localhost:5179/',wait_until='networkidle')
            t.evaluate('document.fonts.ready')
            t.wait_for_timeout(500)
            metrics.append(t.evaluate('[lcp,cls]'))
            assert metrics[-1][0]>0
            t.close()
        print(browser.version,width,'LCP ms, CLS',metrics,'medians',list(map(median,zip(*metrics))))
    assert not errors,errors
    browser.close()
