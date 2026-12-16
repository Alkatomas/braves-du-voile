import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(400)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(200)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));S.seen[99]=1;S.seen[80]=1;S.maxs={99:2,80:3};S.units.push({u:S.uid++,id:80,s:3,lvl:40,xp:0});localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(500)
        await pg.click('#nav [data-v="codex"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a="codex"][data-x="99"]'); await pg.wait_for_timeout(600)
        await pg.screenshot(path="/home/claude/test/j1.png")
        await pg.click('[data-a="close"]'); await pg.click('[data-a="codex"][data-x="80"]'); await pg.wait_for_timeout(600)
        await pg.screenshot(path="/home/claude/test/j2.png")
        await pg.click('[data-a="close"]'); await pg.click('#nav [data-v="unites"]'); await pg.wait_for_timeout(300)
        cs=await pg.query_selector_all('[data-a="unit"]')
        for c in cs:
            if '3★' in (await c.inner_text()): await c.click(); break
        await pg.wait_for_timeout(500); await pg.evaluate("document.querySelector('#sheet').scrollTop=9999;document.querySelector('#modal').scrollTop=9999")
        await pg.screenshot(path="/home/claude/test/j3.png")
        print(errs); await b.close()
asyncio.run(main())
