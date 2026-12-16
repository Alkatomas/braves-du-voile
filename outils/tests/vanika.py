import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/test/hdsT/index.html"); await pg.wait_for_timeout(600)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(300)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));const ids=[124,3,25,7,1];S.units=ids.map((id,i)=>({u:100+i,id,s:6,lvl:1,xp:0}));S.squad=[100,101,102,103,104];ids.forEach(i=>S.seen[i]=1);S.en={v:999,t:Date.now()};S.clr={};for(const w of ['morn','strates','vydos','velaris','eralith','nyssara','fyrath','aurora','irkan'])for(let z=0;z<12;z++)S.clr[w+z]=1;S.pv=null;localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(800)
        await pg.evaluate("()=>{const m=document.querySelector('#modal'); if(m) m.hidden=true;}")
        await pg.click('[data-a="world"][data-x="coeur"]'); await pg.wait_for_timeout(200)
        await pg.click('[data-a="zone"][data-x="coeur|0"]'); await pg.wait_for_timeout(200); await pg.click('[data-a="fpick"][data-x="coeur|0|-1"]'); await pg.wait_for_timeout(1500)
        # jauges pleines : SBB pour tout le monde au 1er tour
        await pg.evaluate("()=>{const B=__T.B();B.allies.forEach(a=>a.bb=a.cost*2)}")
        await pg.click('#bauto'); await pg.wait_for_timeout(2500)
        info = await pg.evaluate("()=>{const B=__T.B();return {jack:B.jack,a:B.allies.map(a=>[a.name,Object.keys(a.buf).join(','),a.buf.shd&&a.buf.shd.p]),e:B.enemies.map(e=>[e.name,JSON.stringify(e.deb)])}}")
        print(json.dumps(info,ensure_ascii=False))
        await pg.screenshot(path="/home/claude/test/k1.png")
        for i in range(160):
            await pg.wait_for_timeout(500)
            if await pg.is_hidden('#battle'): break
        print("log", await pg.evaluate("()=>(window.__L||[]).slice(0,30)"))
        await pg.screenshot(path="/home/claude/test/k2.png")
        await pg.evaluate("()=>{document.querySelectorAll('[data-a=close]').forEach(b=>b.click())}"); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{const m=document.querySelector('#modal'); if(m) m.hidden=true;}")
        await pg.click('#nav [data-v="codex"]') if await pg.query_selector('#nav [data-v="codex"]') else None
        await pg.wait_for_timeout(300)
        el = await pg.query_selector('[data-a="codex"][data-x="112"]')
        if el: await el.click(); await pg.wait_for_timeout(400); await pg.screenshot(path="/home/claude/test/k3.png", full_page=True)
        print("errors:", errs); await b.close()
asyncio.run(main())
