import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800}, device_scale_factor=2)
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(400)
        await pg.click('[data-a="starter"][data-x="7"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(200)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));for(const w of ['morn','vydos','eralith'])for(let z=0;z<4;z++)S.clr[w+z]=1;S.squad=[];for(const id of [6,5,3,8,12]){const u={u:S.uid++,id,s:5,lvl:60,xp:0};S.units.push(u);S.squad.push(u.u)}localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        for attempt in range(6):
            await pg.reload(); await pg.wait_for_timeout(300)
            await pg.click('[data-a="world"][data-x="fyrath"]'); await pg.click('[data-a="zone"][data-x="fyrath|0"]'); await pg.click('[data-a="fpick"][data-x="fyrath|0|-1"]'); await pg.wait_for_timeout(800)
            await pg.screenshot(path="/home/claude/test/n1.png")
            break
        await pg.click("#bauto"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path="/home/claude/test/n2.png")
        print(errs); await b.close()
asyncio.run(main())
