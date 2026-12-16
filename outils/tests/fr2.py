import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800}); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/hds/index.html"); await pg.wait_for_timeout(600)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(500)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));S.clr={};for(const w of ['morn','strates','vydos','velaris','eralith','nyssara','fyrath','aurora','irkan','coeur','s82','orya2','dsoleil','voile'])for(let z=0;z<12;z++)S.clr[w+z]=1;localStorage.setItem('hds-braves-v1',JSON.stringify(S));}"""); await pg.reload(); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{const m=document.querySelector('#modal'); if(m) m.hidden=true;}")
        await pg.click('[data-a="world"][data-x="s82"]'); await pg.wait_for_timeout(200); await pg.evaluate("()=>{const m=document.querySelector('#modal'); if(m) m.hidden=true;}")
        await pg.click('[data-a="zone"][data-x="s82|5"]'); await pg.wait_for_timeout(300)
        print(await pg.evaluate("()=>[...document.querySelectorAll('#sheet small')].map(e=>e.textContent.split('·').slice(1,3).join('·'))"))
        print("errors:", errs); await b.close()
asyncio.run(main())
