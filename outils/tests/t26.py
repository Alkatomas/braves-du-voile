import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(400)
        await pg.click('[data-a="starter"][data-x="1"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(200)
        # simulate an old save with a Jared (79)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));S.units.push({u:S.uid++,id:79,s:2,lvl:5,xp:0});S.seen[79]=1;S.maxs[79]=3;localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(500)
        st=await pg.evaluate("(()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));return [S.units.map(u=>u.id+':'+u.s).join(','),JSON.stringify(S.maxs)]})()")
        print(st)
        await pg.click('#nav [data-v="codex"]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a="codex"][data-x="1"]'); await pg.wait_for_timeout(600)
        await pg.screenshot(path="/home/claude/test/k1.png")
        await pg.click('[data-a="cdxart"][data-x="1|1"]'); await pg.wait_for_timeout(700)
        await pg.screenshot(path="/home/claude/test/k2.png")
        await pg.click('[data-a="close"]'); await pg.click('#nav [data-v="monde"]'); await pg.wait_for_timeout(300); await pg.click('[data-a="world"][data-x="morn"]'); await pg.click('[data-a="zone"][data-x="morn|0"]'); await pg.click('[data-a="fpick"][data-x="morn|0|-1"]'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path="/home/claude/test/k3.png")
        print(errs); await b.close()
asyncio.run(main())
