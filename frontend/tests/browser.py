"""Run against local Vite mock mode. Requires Playwright for Python."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import shutil, os

base = os.getenv('LOCAL_ORIGIN','http://localhost:5178')
out = Path(__file__).resolve().parents[2] / 'docs/screenshots'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_context(viewport={'width':1366,'height':900}).new_page()
    page.set_default_timeout(4000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    def click(name):
        page.get_by_text(name, exact=True).first.click()
    def shot(name):
        page.wait_for_selector('h1')
        page.evaluate('document.fonts.ready')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if os.getenv('SCREENSHOTS'):
            page.screenshot(path=out/(name+'.jpg'),quality=85, full_page=True)
    def field(name,value):
        page.locator('dialog [name='+name+']').fill(value)
    def save(action):
        page.locator('dialog').get_by_role('button',name=action,exact=True).click()
        page.wait_for_selector('dialog',state='detached')
        page.wait_for_selector('dl')
    def act(action):
        click(action)
        save(action)
    def switch(role):
        if page.get_by_text('Sign out',exact=True).count():
            click('Sign out')
        else:
            click('Log in')
        click(role)
        page.wait_for_selector('dl')
    if os.getenv('DEMO_LABEL')=='Team demo':
        from urllib.parse import urlsplit
        def guard(route):
            url=urlsplit(route.request.url)
            if url.netloc!=urlsplit(base).netloc or route.request.resource_type in ('fetch','xhr'):
                errors.append('Unexpected network call: '+url.path)
                return route.abort()
            route.continue_()
        page.route('**/*',guard)
    page.goto(base)
    page.get_by_text(os.getenv('DEMO_LABEL','Local demo'),exact=False).first.wait_for()
    page.wait_for_function('document.images[0]?.naturalWidth>0')
    shot('home')
    if os.getenv('DEMO_LABEL') != 'DynamoDB Local':
        with page.expect_navigation():
            click('Start empty')
    switch('DONOR')
    click('New donation')
    field('itemName','Mountain blankets')
    field('quantity','0')
    field('collectionLocation','Hill depot')
    assert not page.locator('dialog form').first.evaluate('form=>form.checkValidity()')
    field('quantity','10')
    save('New donation')
    page.reload()
    page.get_by_text('Mountain blankets').wait_for()
    shot('donor')
    if os.getenv('DEMO_LABEL') == 'DynamoDB Local':
        other = page.context.new_page()
        other.set_default_timeout(5000)
        other.goto(base + '/login')
        other.get_by_text('NGO ADMIN', exact=True).click()
        other.get_by_text('Donations', exact=True).first.click()
        other.get_by_text('Mountain blankets').first.wait_for()
        other.close()
    switch('NGO ADMIN')
    shot('overview')
    click('Donations')
    act('Receive donation')
    click('Inventory')
    page.get_by_text('Mountain blankets').wait_for()
    switch('RECIPIENT')
    click('New request')
    field('quantity','7')
    field('location','River shelter')
    page.locator('dialog [name=urgency]').select_option('HIGH')
    save('New request')
    switch('VOLUNTEER')
    click('Assisted request')
    field('beneficiaryReference','Sample 42')
    field('quantity','4')
    field('location','Pine shelter')
    assert not page.locator('dialog form').first.evaluate('form=>form.checkValidity()')
    page.get_by_role('checkbox').check()
    save('Assisted request')
    switch('NGO ADMIN')
    click('Requests')
    def choose(location,action):
        page.locator('.record').filter(has_text=location).get_by_text(action,exact=True).click()
        save(action)
    choose('River shelter','Approve')
    choose('Pine shelter','Approve')
    shot('operations')
    click('Overview')
    page.wait_for_selector('.proposal')
    with page.expect_download() as download:
        click('Export CSV')
    assert 'shelter' not in download.value.path().read_text().lower()
    page.locator('.proposal button').first.click()
    assert page.locator('dialog [name=quantity]').input_value()=='7'
    assert 'River shelter' in page.locator('dialog').inner_text()
    save('Allocate stock')
    click('Allocations')
    act('Assign volunteer')
    page.set_viewport_size({'width':390,'height':844})
    switch('VOLUNTEER')
    act('Accept task')
    shot('mobile')
    act('Start delivery')
    act('Report handoff')
    switch('NGO ADMIN')
    click('Deliveries')
    act('Confirm delivery')
    click('History')
    page.locator('.record').filter(has_text='Mountain blankets').wait_for()
    page.reload()
    click('History')
    page.locator('.record').filter(has_text='Mountain blankets').wait_for()
    shot('history')
    switch('RECIPIENT')
    page.get_by_text('Delivered · 7 of 7').wait_for()
    shot('recipient')
    switch('DONOR')
    page.get_by_text('7 confirmed delivered').wait_for()
    page.locator('.record').filter(has_text='Mountain blankets').get_by_text('View details').click()
    page.get_by_text('Verified distribution · 7 of 10').wait_for()
    click('Close')
    switch('NGO ADMIN')
    page.wait_for_selector('.trend')
    page.set_viewport_size({'width':1366,'height':900})
    shot('overview')
    page.get_by_label('Search all records').fill('Hill depot')
    page.locator('.hits').get_by_text('Donations').click()
    assert page.locator('.record').count()==1
    click('Activity')
    page.get_by_text('Delivery confirmed',exact=True).first.wait_for()
    assert not errors, errors
    print('PASS demo login, validation, four roles, delivery, refresh, phone and desktop')
    browser.close()
