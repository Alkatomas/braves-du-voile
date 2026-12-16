import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800}); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/test/hdsT/index.html"); await pg.wait_for_timeout(600)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(500)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));S.clr={morn0:1,vydos0:1,nyssara2:1};S.mus=true;localStorage.setItem('hds-braves-v1',JSON.stringify(S));}"""); await pg.reload(); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{const m=document.querySelector('#modal'); if(m) m.hidden=true;}")
        await pg.click('[data-x="plus"]')
        await pg.evaluate("()=>{const b=document.querySelector('[data-a=\"menumus\"]'); if(b) b.click(); else console.log('pas de bouton')}"); await pg.wait_for_timeout(300)
        print(await pg.evaluate("()=>[...document.querySelectorAll('#sheet button.zone')].map(b=>b.textContent+(b.disabled?' (verrou)':''))"))
        await pg.click('[data-a="menumusSet"][data-x="battle-nyssara"]'); await pg.wait_for_timeout(300)
        print(await pg.evaluate("()=>[__T.S().menuMus, __T.MUSK()]"))
        await pg.screenshot(path="/home/claude/test/mus.png")
        print("errors:", errs); await b.close()
asyncio.run(main())
