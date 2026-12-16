import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(400)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(200)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));S.zel=200000;S.res={fer:2000,comp:50};localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(500)
        await pg.click('#nav [data-v="havre"]'); await pg.wait_for_timeout(300)
        for k in ['repos','cuisine','repos','cuisine','repos','douches','douches','douches','atelier']:
            el=await pg.query_selector(f'[data-a="build"][data-x="{k}"]')
            if await el.is_enabled(): await el.click()
            await pg.wait_for_timeout(120)
        await pg.screenshot(path="/home/claude/test/t1.png")
        await pg.click('#nav [data-v="monde"]'); await pg.click('[data-a="world"][data-x="morn"]'); await pg.click('[data-a="zone"][data-x="morn|0"]'); await pg.click('[data-a="fpick"][data-x="morn|0|-1"]'); await pg.wait_for_timeout(1200)
        await pg.click('#bauto')
        for i in range(120):
            await pg.wait_for_timeout(500)
            if await pg.is_hidden('#battle'): break
        await pg.wait_for_timeout(600)
        if await pg.is_visible('[data-a="close"]'): await pg.click('[data-a="close"]')
        await pg.click('.qbtn'); await pg.wait_for_timeout(400)
        if await pg.is_visible('[data-a="qall"]'): await pg.click('[data-a="qall"]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test/t2.png")
        await pg.click('#nav [data-v="unites"]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test/t3.png")
        print(errs); await b.close()
asyncio.run(main())
