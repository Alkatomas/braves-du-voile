import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800}, device_scale_factor=1)
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(400)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(200)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));S.maxs={2:5};S.seen[2]=1;localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(500)
        await pg.click('#nav [data-v="codex"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a="codex"][data-x="2"]'); await pg.wait_for_timeout(700)
        await pg.screenshot(path="/home/claude/test/s1.png")
        await pg.click('[data-a="cdxart"][data-x="2|4"]'); await pg.wait_for_timeout(200)
        await pg.screenshot(path="/home/claude/test/s2.png")
        await pg.wait_for_timeout(600)
        await pg.click('[data-a="cdxart"][data-x="2|6"]'); await pg.wait_for_timeout(700)
        await pg.evaluate("document.querySelector('#cdxsk').scrollIntoView()"); await pg.wait_for_timeout(200); await pg.screenshot(path="/home/claude/test/s3.png")
        await pg.click('[data-a="close"]'); await pg.click('#nav [data-v="unites"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a="unit"]'); await pg.wait_for_timeout(700)
        await pg.screenshot(path="/home/claude/test/s4.png")
        print(errs); await b.close()
asyncio.run(main())
