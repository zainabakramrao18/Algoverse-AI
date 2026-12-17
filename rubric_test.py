"""Browser regression checks against a built site."""
import json
import os
import http.server
import threading
import functools
from playwright.sync_api import sync_playwright

server = http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(
    http.server.SimpleHTTPRequestHandler,directory=os.getenv("DIST","dist")))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv("CHROME","/tmp/chromium"),args=['--no-sandbox'])
    a=b.new_page()
    errors=[]
    a.on("pageerror",lambda e:errors.append(str(e)))
    a.set_default_timeout(4000)
    a.goto(f"http://127.0.0.1:{server.server_port}/#show")
    def go(path):
        a.evaluate('(s)=>location.hash=s',path)
        a.wait_for_timeout(100)
        assert not errors,errors
    assert a.locator('.guideList a').count()==10
    for i,answer in enumerate([0,3,8,0.5,1,1,-1,8,2,-2,0.4,0.8,0.4,0.18,0.4,3,0.8,9,0.5,3,3.3]):
        go('learn/'+str(i))
        a.click(f'a[href="#proofs/{i}"]')
        a.fill('#studio input',str(answer))
        a.click('#studio form button')
        assert 'Correct.' in a.inner_text('#studio output'),i
    print('All derivations checked')
    go('forensics')
    for i in range(6):
        a.select_option('#caseNo',str(i))
        a.select_option('#cause',index=1)
        a.click('#studio form button')
        assert a.locator('#metrics tbody tr').count()==2
        print(a.inner_text('#metrics')[-116:])
        with a.expect_download() as dl:
            a.click('#saveCase')
        data=json.loads(dl.value.path().read_text())
        for k in ['original','repaired']:
            assert sum(data[k][v] for v in ['tn','fp','fn','tp'])==100
        if i in (0,1):assert data['original']['accuracy']==1
    go('inventory')
    assert '61.6%' in a.inner_text('#impact')
    a.click('#best')
    with a.expect_download() as dl:
        a.click('#record')
    d=json.loads(dl.value.path().read_text())
    assert d['threshold']==d['lowestCostThreshold']
    assert d['estimatedCost']==d['fp']*100+d['fn']*500
    a.click('#restoreCut')
    assert a.input_value('#cut')=='79'
    for width in [320,390,768,1280]:
        a.set_viewport_size(dict(width=width,height=820))
        for page in ['show','labs','proofs/12','inventory','forensics','train','train/portfolio']:
            go(page)
            if a.evaluate('document.documentElement.scrollWidth>innerWidth'):
                raise AssertionError((width,page,a.evaluate("document.documentElement.scrollWidth")))
    assert not errors,errors
    print('PASS')
    b.close()
