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
a.set_default_timeout(30000)
go('learn/18/2')
for name in ['astronaut','coffee']:
 a.set_input_files('input[type=file]','../'+name+'.png')
 a.wait_for_timeout(150)
 click('#detect')
 a.wait_for_function("document.querySelector('#detect').disabled===false")
 s=a.inner_text('#trace')
 print(name,a.inner_text('[role=status]'),s,errors,flush=True)
 if name=="astronaut":
  import re
  x,y,w,h=map(int,re.search(r"(\d+),(\d+),(\d+),(\d+) @",s).groups())
  assert "accepted faces 1" in s and x<222<x+w and y<125<y+h and 55<w<180
 else:assert "accepted faces 0" in s
for j in range(21):go('workbench/'+str(j))
for path in ['science/dbscan','science/hierarchy','science/ridge']+['learn/'+str(i)+'/2' for i in range(8,18)]:
 go(path)
 a.evaluate("""()=>{const fire=e=>e.dispatchEvent(new Event('input',{bubbles:true})),f=document.querySelector('#frame');for(let n=0;n<2;n++){for(let j=0;j<=+f.max;j++){f.value=j;fire(f)}document.querySelector('#view').click()}
 for(let e of document.querySelectorAll('.params [name]')){for(let v of e.options?[...e.options].map(o=>o.value):[e.min,e.max]){e.value=v;fire(e)}document.querySelector('#restore').click()} }""")
 print(path,errors[:2],flush=True)
 assert not errors
for width in [390,1280]:
 a.set_viewport_size(dict(width=width,height=820))
 click('#theme')
 for route in ['science','workbench/8','learn/18/2']+['learn/'+str(i)+'/3' for i in range(8,18)]:
  go(route)
  assert not a.evaluate("document.body.scrollWidth>innerWidth"),route
  if route.endswith('/3'):
   c=a.locator('.plots canvas')
   c.scroll_into_view_if_needed()
   c.press('ArrowLeft');c.press('+')
   c.tap(position={'x':70,'y':85})
   box=c.bounding_box()
   a.mouse.move(box['x']+85,box['y']+95)
   a.mouse.wheel(0,75)
   a.keyboard.down('Shift');a.mouse.down();a.mouse.move(box['x']+105,box['y']+115);a.mouse.up();a.keyboard.up('Shift')
   click('#camera')
   click('#view')
   assert not errors,errors
print("PASS")
b.close()
