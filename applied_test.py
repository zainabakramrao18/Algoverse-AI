import http.server,threading,functools
httpd=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(http.server.SimpleHTTPRequestHandler,directory="dist"))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
from playwright.sync_api import sync_playwright
import os
p=sync_playwright().start()
b=p.chromium.launch(executable_path=os.environ.get("CHROME","/tmp/chromium"),args=['--no-sandbox'])
a=b.new_page(viewport=dict(width=1360,height=900),has_touch=True)
errors=[]
a.on('pageerror',lambda e:errors.append(str(e)))
a.set_default_timeout(3000)
a.goto(os.environ.get('TEST_URL','http://127.0.0.1:'+str(httpd.server_port)))
def go(path):
 a.evaluate('(s)=>location.hash=s',path)
 a.wait_for_timeout(60)
 assert not errors,errors
def click(s):a.locator(s).first.click()
for width in [390,1360]:
 a.set_viewport_size(dict(width=width,height=850))
 click('#theme')
 go('artifacts')
 assert a.locator('.research .list a').count()==3
 for id in ['dbscan','hierarchy','ridge']:
  go('science/'+id)
  click('a[href="#apply/'+id+'"]')
  print(width,id,a.inner_text('#answer'),flush=True)
  for el in a.locator('.params input').all():el.press('End')
  if id=='hierarchy':a.select_option('.params select',index=1)
  with a.expect_download():click('#download')
  click('#clear')
  assert not a.evaluate('document.body.scrollWidth>innerWidth'),id
  assert not errors,errors
for i in range(21):
 go('learn/'+str(i)+'/0')
 assert a.locator('.tutorial').count()==1
 click('.tutorial summary')
 assert a.locator('.tutorial details p').is_visible()
print("PASS")
b.close()
