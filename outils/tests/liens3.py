import asyncio, sys
from playwright.async_api import async_playwright
async def main(star, ids, bbid):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/test/hdsT/index.html"); await pg.wait_for_timeout(600)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(300)
        await pg.evaluate("""(st)=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));const ids="""+ids+""";S.units=ids.map((id,i)=>({u:100+i,id,s:5,lvl:30,xp:0}));S.squad=[100,101,102,103,104];ids.forEach(i=>S.seen[i]=1);S.en={v:999,t:Date.now()};S.pv=null;localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""", star)
        await pg.reload(); await pg.wait_for_timeout(800)
        await pg.evaluate("()=>{const m=document.querySelector('#modal'); if(m) m.hidden=true;}")
        await pg.click('[data-a="world"][data-x="morn"]'); await pg.click('[data-a="zone"][data-x="morn|0"]'); await pg.click('[data-a="fpick"][data-x="morn|0|-1"]'); await pg.wait_for_timeout(1500)
        await pg.wait_for_timeout(1800); await pg.screenshot(path="/home/claude/test/l1.png")
        print(await pg.evaluate("()=>{const B=__T.B();return [JSON.parse(localStorage.getItem('hds-braves-v1')).liens, B.allies.map(a=>a.name+' '+JSON.stringify(a.lk||null))]}"))
        await pg.evaluate("()=>{const B=__T.B();const a=B.allies.find(x=>x.u.id==="+bbid+");a.bb=a.cost;__T.act(a,'bb')}"); await pg.wait_for_timeout(400)
        print(await pg.evaluate("()=>__T.B().allies.map(a=>a.name+' '+a.bb.toFixed(1))"))
        await pg.evaluate("()=>__T.infoShow(__T.B().allies[1])"); await pg.wait_for_timeout(300); await pg.screenshot(path="/home/claude/test/linfo.png"); print(await pg.evaluate("()=>__T.B().allies.map(a=>a.name+' '+JSON.stringify(a.lkn))"))
        print("errors:", errs); await b.close()
asyncio.run(main(int(sys.argv[1]), sys.argv[2], sys.argv[3]))
