import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800}, device_scale_factor=2)
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(400)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(200)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));const us=[2,4,6].map(s=>({u:S.uid++,id:12,s,lvl:1,xp:0}));S.units.push(...us);S.squad=[S.units[0].u,...us.map(u=>u.u)];S.seen[12]=1;S.maxs={12:6};localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(600)
        await pg.click('[data-a="world"][data-x="morn"]'); await pg.click('[data-a="zone"][data-x="morn|0"]'); await pg.click('[data-a="fpick"][data-x="morn|0|-1"]'); await pg.wait_for_timeout(900)
        await pg.screenshot(path="/home/claude/test/ta1.png")
        print(errs); await b.close()
asyncio.run(main())
