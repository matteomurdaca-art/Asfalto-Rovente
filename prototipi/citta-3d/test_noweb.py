from playwright.sync_api import sync_playwright
import pathlib
url=pathlib.Path(__file__).with_name('index.html').as_uri()
with sync_playwright() as p:
  b=p.chromium.launch(args=['--disable-webgl','--disable-3d-apis']); pg=b.new_page()
  pg.goto(url); pg.wait_for_timeout(1500)
  print('titolo:', pg.inner_text('#menu h2')); print('dettagli:', pg.inner_text('#errbox') if pg.query_selector('#errbox') else 'nessuno'); b.close()
