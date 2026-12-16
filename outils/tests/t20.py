import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800}, device_scale_factor=2)
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(400)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(200)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));const us=[[12,4],[79,5],[13,4],[14,4]].map(([id,s])=>({u:S.uid++,id,s,lvl:30,xp:0}));S.units.push(...us);S.squad=[S.units[0].u,...us.map(u=>u.u)];localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(500)
        await pg.click('[data-a="world"][data-x="morn"]'); await pg.click('[data-a="zone"][data-x="morn|0"]'); await pg.click('[data-a="fpick"][data-x="morn|0|-1"]'); await pg.wait_for_timeout(1500)
        cards=await pg.query_selector_all('#cards .bc')
        for c in cards[:5]:
            await c.click(); await pg.wait_for_timeout(60)
        await pg.wait_for_timeout(450)
        await pg.screenshot(path="/home/claude/test/r1.png")
        await pg.wait_for_timeout(1500)
        pass
        await pg.click('#bauto'); 
        for i in range(90):
            await pg.wait_for_timeout(1000)
            if await pg.is_hidden('#battle'): break
        await pg.wait_for_timeout(700)
        await pg.screenshot(path="/home/claude/test/r2.png")
        print(errs, i)
        await b.close()
asyncio.run(main())
