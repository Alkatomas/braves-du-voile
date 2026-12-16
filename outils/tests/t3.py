import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800}, device_scale_factor=2)
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/c1.png")
        await pg.click('[data-a="starter"][data-x="1"]'); await pg.wait_for_timeout(200)
        await pg.screenshot(path="/home/claude/test/c2.png")
        await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(300)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));for(const id of [2,14,12]){const u={u:S.uid++,id,s:4,lvl:30,xp:0};S.units.push(u);}S.squad=[S.units[0].u, S.units.at(-3).u, S.units.at(-2).u, S.units.at(-1).u, S.units[1].u];localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/c3.png")
        await pg.click('[data-a="world"][data-x="morn"]'); await pg.click('[data-a="zone"][data-x="morn|0"]'); await pg.click('[data-a="fpick"][data-x="morn|0|-1"]'); await pg.wait_for_timeout(900)
        await pg.screenshot(path="/home/claude/test/c4.png")
        cards = await pg.query_selector_all("#cards .bc")
        box = await cards[1].bounding_box(); await pg.mouse.click(box["x"]+40, box["y"]+30); await pg.wait_for_timeout(380)
        await pg.screenshot(path="/home/claude/test/c5.png")
        print(errs); await b.close()
asyncio.run(main())
