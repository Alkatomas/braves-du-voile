import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800}, device_scale_factor=2)
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(400)
        await pg.click('[data-a="starter"][data-x="1"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(200)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));S.zel=100000;localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(300)
        await pg.click('#nav button[data-v="invoc"]'); await pg.wait_for_timeout(200)
        await pg.click('[data-a="pull"][data-x="cor10"]'); await pg.wait_for_timeout(2000)
        await pg.screenshot(path="/home/claude/test/cor.png", full_page=True)
        await pg.click('#nav button[data-v="codex"]'); await pg.wait_for_timeout(200)
        await pg.click('.uc.dim'); await pg.wait_for_timeout(300)
        t=await pg.evaluate("document.getElementById('toast').textContent")
        n=await pg.evaluate("(()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));return [S.zel,S.units.length]})()")
        print(n,t, errs); await b.close()
asyncio.run(main())
