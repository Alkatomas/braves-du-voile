import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800}, device_scale_factor=2)
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(500)
        await pg.click('[data-a="starter"][data-x="13"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(300)
        # forcer : Sam niv max 4*, mats, + un doublon
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));const u=S.units.find(x=>x.id===13);u.lvl=60;S.mats.T=20;S.mats.larme=5;S.zel=99999;S.units.push({u:S.uid++,id:13,s:4,lvl:1,xp:0});localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(500)
        await pg.click('#nav button[data-v="unites"]'); await pg.wait_for_timeout(200)
        await pg.click('#view .ugrid .uc.insq'); await pg.wait_for_timeout(200)
        await pg.click('[data-a="evo"]'); await pg.wait_for_timeout(200)
        await pg.screenshot(path="/home/claude/test/evo.png")
        await pg.click('[data-a="evoGo"]'); await pg.wait_for_timeout(300)
        n=await pg.evaluate("JSON.parse(localStorage.getItem('hds-braves-v1')).units.filter(x=>x.id===13).map(x=>x.s)")
        print("Sam:",n,"errs",errs); await b.close()
asyncio.run(main())
