import asyncio, sys
from playwright.async_api import async_playwright
async def main(w, z, out):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/test/hdsT/index.html"); await pg.wait_for_timeout(600)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(300)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));S.en={v:999,t:Date.now()};S.clr={};for(const w of ['morn','strates','vydos','velaris','eralith','nyssara','fyrath','aurora','irkan','coeur','s82','orya2','dsoleil','voile'])for(let z=0;z<12;z++)S.clr[w+z]=1;S.pv=null;localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(800)
        await pg.evaluate("()=>{const m=document.querySelector('#modal'); if(m) m.hidden=true;}")
        await pg.click(f'[data-a="world"][data-x="{w}"]'); await pg.wait_for_timeout(200)
        await pg.click(f'[data-a="zone"][data-x="{w}|{z}"]'); await pg.wait_for_timeout(200); await pg.click(f'[data-a="fpick"][data-x="{w}|{z}|-1"]'); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{const B=__T.B();B.wave=B.waves.length-1;B.enemies=B.waves[B.wave];}")
        await pg.wait_for_timeout(1500)
        print(await pg.evaluate("()=>__T.B().enemies.map(e=>e.name+' '+(e.spr&&e.spr.naturalWidth))"))
        await pg.screenshot(path=out)
        if len(sys.argv)>4:
            await pg.evaluate("()=>{const B=__T.B();const e=B.enemies.find(e=>e.boss);e.hp=e.max*0.4;__T.seuilP2(e);}"); await pg.wait_for_timeout(2500); await pg.screenshot(path=out.replace(".png","-p2.png"))
        print("errors:", errs); await b.close()
asyncio.run(main(sys.argv[1], sys.argv[2], sys.argv[3]))
