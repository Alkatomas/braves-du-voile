import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/test/hdsT/index.html"); await pg.wait_for_timeout(600)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(300)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));const ids=[126,125,124,1,2];S.units=ids.map((id,i)=>({u:100+i,id,s:i?6:2,lvl:100,xp:0}));S.squad=[100,101,102,103,104];ids.forEach(i=>S.seen[i]=1);S.en={v:999,t:Date.now()};localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{const m=document.querySelector('#modal'); if(m) m.hidden=true;}")
        await pg.click('[data-a="world"][data-x="morn"]'); await pg.wait_for_timeout(150); await pg.evaluate("()=>{const m=document.querySelector('#modal'); if(m) m.hidden=true;}")
        await pg.click('[data-a="zone"][data-x="morn|0"]'); await pg.click('[data-a="fpick"][data-x="morn|0|-1"]'); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("()=>{const B=__T.B();return {xpm:B.xpm, liens:B.allies.map(a=>a.name+':'+(a.lkn||[]).join('/')), txt:[125,126].flatMap(id=>[false,true].map(sb=>id+(sb?' SBB ':' BB ')+__T.bbFx(__T.DEF[id],6,sb).txt))}}"))
        await pg.screenshot(path='/home/claude/test/azy2.png')
        for uid,mode in ((126,'bb'),):
            await pg.evaluate(f"()=>{{const B=__T.B();B.enemies.forEach(e=>{{e.hp=Math.min(e.hp,50)}});const a=B.allies.find(x=>x.u.id==={uid});a.acted=false;a.bb=999;B.busy=0;B.phase='player';__T.act(a,'{mode}')}}")
            await pg.wait_for_timeout(2600)
            await pg.screenshot(path=f"/home/claude/test/beta-{uid}-{mode}.png")
            print(uid,mode,await pg.evaluate("()=>{const B=__T.B();return B?{pops:B.pops.map(p=>p.txt).slice(-6),zel:B.zel,bb:B.allies.map(a=>Math.round(a.bb)),ange:B.allies.map(a=>!!a.buf.ange)}:'fin'}"))
        print("errors:", errs); await b.close()
asyncio.run(main())
