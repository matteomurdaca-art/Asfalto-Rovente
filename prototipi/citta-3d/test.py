import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':900,'height':500})
        errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append('console:'+m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/progetto-adulto-condiviso/prototipi/citta-3d/index.html')
        await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/tmp/c0.png')
        await pg.click('#bNew')
        await pg.wait_for_timeout(2500)
        await pg.screenshot(path='/tmp/c1.png')
        print('errs', errs)
        print(await pg.evaluate("JSON.stringify({pl:window.__G&&__G.pl&&{x:__G.pl.x,z:__G.pl.z,inCar:!!__G.pl.car}, cars:__G.cars&&__G.cars.length, peds:__G.peds&&__G.peds.length})"))
        await b.close()
asyncio.run(main())
