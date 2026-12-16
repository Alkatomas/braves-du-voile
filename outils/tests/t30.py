import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(400)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(200)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));S.units.forEach(u=>{u.lvl=40});S.havre.forge.t-=5*3600e3;S.havre.sanct.t-=30*3600e3;S.havre.table.t-=20*3600e3;S.zel=50000;localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/h1.png")
        await pg.click('#nav [data-v="havre"]'); await pg.wait_for_timeout(400)
        await pg.screenshot(path="/home/claude/test/h2.png", full_page=True)
        await pg.click('[data-a="hcol"][data-x="forge"]'); await pg.wait_for_timeout(200)
        await pg.click('[data-a="faille"]'); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/h3.png")
        await pg.click('[data-a="world"][data-x="dj-faille"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a="zone"][data-x="dj-faille|0"]'); await pg.wait_for_timeout(300); await pg.click('[data-a="fpick"][data-x="dj-faille|0|-1"]'); await pg.wait_for_timeout(1200)
        await pg.click('#bauto')
        for i in range(120):
            await pg.wait_for_timeout(500)
            if await pg.is_hidden('#battle'): break
        await pg.wait_for_timeout(800)
        await pg.screenshot(path="/home/claude/test/h4.png")
        print(errs); await b.close()
asyncio.run(main())
