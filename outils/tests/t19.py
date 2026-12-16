import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800}, device_scale_factor=2)
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(400)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(200)
        # clear everything up to Nyssara, boost team
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));for(const w of ['morn','vydos','eralith','fyrath','nyssara'])for(let z=0;z<4;z++)S.clr[w+z]=1;for(const z of [0,1,2,3])S.clr['irkan'+z]=1;S.clr['coeur0']=S.clr['coeur1']=S.clr['coeur2']=1;S.units.forEach(u=>{u.lvl=1});S.units.forEach(u=>{u.s=6;u.lvl=100});localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/w1.png", full_page=True)
        await pg.click('[data-a="world"][data-x="coeur"]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test/w2.png")
        await pg.click('[data-a="zone"][data-x="coeur|3"]'); await pg.wait_for_timeout(300)
        fp=await pg.query_selector('[data-a="fpick"]'); await fp.click(); await pg.wait_for_timeout(800)
        await pg.wait_for_timeout(200)
        for i in range(0):
            await pg.wait_for_timeout(1000)
            if await pg.is_hidden('#battle'): break
        await pg.wait_for_timeout(800)
        await pg.screenshot(path="/home/claude/test/n1.png")
        print(errs, await pg.evaluate("JSON.parse(localStorage.getItem('hds-braves-v1')).seen[103]"))
        await b.close()
asyncio.run(main())
