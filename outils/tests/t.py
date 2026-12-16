import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800}, device_scale_factor=2, has_touch=True)
        errs=[]
        pg.on("console", lambda m: errs.append(m.text) if m.type in ("error","warning") else None)
        pg.on("pageerror", lambda e: errs.append("PAGEERR "+str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html")
        await pg.wait_for_timeout(800)
        await pg.screenshot(path="/home/claude/test/1_starter.png")
        await pg.click('[data-a="starter"][data-x="1"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(600)
        await pg.screenshot(path="/home/claude/test/2_home.png")
        await pg.click('[data-a="world"][data-x="morn"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a="zone"][data-x="morn|0"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a="fpick"][data-x="morn|0|0"]'); await pg.wait_for_timeout(1200)
        await pg.screenshot(path="/home/claude/test/3_battle.png")
        # manual taps quickly for sparks
        cards = await pg.query_selector_all("#cards .bc")
        for c in cards:
            box = await c.bounding_box()
            await pg.mouse.move(box["x"]+40, box["y"]+30); await pg.mouse.down(); await pg.mouse.up()
            await pg.wait_for_timeout(60)
        await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/4_hits.png")
        await pg.click("#bauto")
        for i in range(60):
            await pg.wait_for_timeout(1000)
            vis = await pg.evaluate("!document.getElementById('modal').hidden")
            if vis: break
        await pg.screenshot(path="/home/claude/test/5_result.png")
        await pg.click('[data-a="close"]'); await pg.wait_for_timeout(200)
        await pg.click('#nav button[data-v="invoc"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a="pull"][data-x="1"]'); await pg.wait_for_timeout(1900)
        await pg.screenshot(path="/home/claude/test/6_summon.png", full_page=True)
        await pg.click('#nav button[data-v="unites"]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test/7_units.png")
        await pg.click('#view .ugrid .uc'); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test/8_detail.png")
        await pg.click('[data-a="fuse"]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test/9_fuse.png")
        await pg.click('#modal', position={"x":10,"y":10}); 
        await pg.click('#nav button[data-v="codex"]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test/10_codex.png")
        print("ERRS", errs)
        await b.close()
asyncio.run(main())
