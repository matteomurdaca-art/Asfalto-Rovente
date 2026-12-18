from playwright.sync_api import sync_playwright
import pathlib
url=pathlib.Path(__file__).with_name('index.html').as_uri()
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); errs=[]
  pg=b.new_page(viewport={'width':1024,'height':640}); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append('console:'+m.text) if m.type=='error' else None)
  pg.goto(url); pg.wait_for_timeout(2500)
  pg.click('#start'); pg.wait_for_timeout(800)
  pg.keyboard.press('KeyE'); pg.wait_for_timeout(300)
  pg.keyboard.down('KeyW'); pg.wait_for_timeout(1500); pg.keyboard.up('KeyW')
  pg.wait_for_timeout(400); pg.screenshot(path='/tmp/citta3d.png')
  print('in car:', pg.evaluate('()=>!!window.__CITY && !!__CITY.player.inCar'))
  print('errors:', errs[:5]); b.close()
