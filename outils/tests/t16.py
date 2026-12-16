import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800}, device_scale_factor=2)
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(400)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(200)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));for(const w of ['morn','vydos','eralith'])for(let z=0;z<4;z++)S.clr[w+z]=1;for(let z=0;z<3;z++)S.clr['fyrath'+z]=1;S.units.forEach(u=>{u.s=5;u.lvl=20});localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(500)
        await pg.click('[data-a="world"][data-x="fyrath"]'); await pg.click('[data-a="zone"][data-x="fyrath|3"]'); await pg.click('[data-a="fpick"][data-x="fyrath|3|-1"]'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path="/home/claude/test/w1.png")
        await pg.click('#bauto'); seen=set()
        for i in range(90):
            await pg.wait_for_timeout(500)
            t=await pg.evaluate("document.getElementById('bw').textContent")
            if t not in seen:
                seen.add(t); await pg.wait_for_timeout(1100); await pg.screenshot(path=f"/home/claude/test/w{len(seen)}.png")
            if await pg.evaluate("!document.getElementById('modal').hidden"): break
        print(seen, errs); await b.close()
asyncio.run(main())
