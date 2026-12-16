import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800}, device_scale_factor=2)
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(400)
        await pg.click('[data-a="starter"][data-x="1"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(200)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));for(const [id,s] of [[2,4],[14,5],[12,6],[30,3],[60,2],[51,2],[25,3],[85,1],[8,4]]){S.units.push({u:S.uid++,id,s,lvl:10,xp:0});S.seen[id]=1}localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(400)
        await pg.click('#nav button[data-v="unites"]'); await pg.wait_for_timeout(200)
        await pg.evaluate("document.querySelector('#view').scrollTop=260")
        await pg.screenshot(path="/home/claude/test/u1.png")
        await pg.click('[data-a="multi"]'); await pg.click('[data-a="rf"][data-x="1"]'); await pg.click('[data-a="rf"][data-x="2"]'); await pg.click('[data-a="mall"]'); await pg.wait_for_timeout(200)
        await pg.evaluate("document.querySelector('#view').scrollTop=260")
        await pg.screenshot(path="/home/claude/test/u2.png")
        await pg.click('[data-a="msell"]'); await pg.click('[data-a="msell"]'); await pg.wait_for_timeout(200)
        n=await pg.evaluate("JSON.parse(localStorage.getItem('hds-braves-v1')).units.length")
        print("units left",n, errs); await b.close()
asyncio.run(main())
