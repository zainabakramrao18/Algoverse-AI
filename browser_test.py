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
go('learn/8')
a.screenshot(path='../reader.png')
for i in range(21):
 for j in ([0,1,2,7,8,9] if i<8 else range(10)):
  go(f'learn/{i}/{j}')
  assert a.locator('#content').inner_text().strip()
  if j in [2,3,4,5,6]:
   if i==18 and j in [2,4]:continue
   click('#step')
   if i>=8:
    click('#reset')
    click('#step')
    assert a.input_value('#frame')=='1'
    click('#back')
    assert a.input_value('#frame')=='0'
    a.locator('#frame').press('End')
    if j==3:
     click('#play');click('#play');click('#reset');a.locator('#frame').press('End')
     c=a.locator('.plots canvas').last
     c.scroll_into_view_if_needed()
     box=c.bounding_box()
     x,y=box['x']+80,box['y']+80
     a.mouse.move(x,y);a.mouse.down();a.mouse.move(x+55,y+33);a.mouse.up()
     c.tap(position={'x':100,'y':100})
     click('#camera')
     if i in [8,15,16]:a.screenshot(path=f'../chart{i}.png')
    if j==6:
     click('#saveRun')
     with a.expect_download(): click('#export')
    click('#restore')
    assert a.inner_text('#trace')
  if j==8:
   a.evaluate("""()=>{for(let f of document.querySelectorAll('fieldset')){let r=f.querySelector('input');if(r.type==='radio')r.click();else r.value=1}}""")
   click('#content form button')
   assert ' / ' in a.inner_text('output')
 print('OK',i,flush=True)
for width in [390,768,1280]:
 a.set_viewport_size(dict(width=width,height=860))
 click('#theme')
 for s in ['academy','math','profile','project','artifacts','labs','learn/8/3','learn/9/1','learn/0/2','learn/20/8','whatif','show','loss','data','arena']:
  go(s)
  if a.evaluate('document.body.scrollWidth>innerWidth'):print('overflow',s,width)
assert not errors,errors
go('data')
a.set_input_files('#workspace input',dict(name='demo.csv',mimeType='text/csv',buffer=b'x,y\n1,3\n2,5\n,6\n'))
a.wait_for_timeout(250)
assert 'missing 1' in a.inner_text('output')
go('arena')
for j,n in enumerate([6,6,3]):
 a.select_option('#workspace select',index=j)
 assert a.locator('tr').count()==n+1
go('project')
a.set_input_files('#csv',dict(name='line.csv',mimeType='text/csv',buffer=('x,y\n'+'\n'.join(f'{i},{i*2+1}' for i in range(30))).encode()))
a.wait_for_timeout(250)
assert '2.000x' in a.inner_text('output')
click('#saveProject')
go('loss')
click('#step')
assert a.input_value('#time')=='1'
click('#prev')
assert a.input_value('#time')=='0'
go('learn/8')
click('#studied')
click('#bookmark')
go('profile')
assert 'Linear Regression' in a.inner_text('main')
assert not errors,errors
print('PASS')
b.close()
