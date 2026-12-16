import asyncio, sys
from playwright.async_api import async_playwright
async def main(star):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/test/hdsT/index.html"); await pg.wait_for_timeout(600)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(300)
        await pg.evaluate("""(st)=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));const ids=[1,14,12,2,13];S.units=ids.map((id,i)=>({u:100+i,id,s:id===1?st:5,lvl:30,xp:0}));S.squad=[100,101,102,103,104];ids.forEach(i=>S.seen[i]=1);S.en={v:999,t:Date.now()};S.pv=null;localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""", star)
        await pg.reload(); await pg.wait_for_timeout(800)
        await pg.evaluate("()=>{const m=document.querySelector('#modal'); if(m) m.hidden=true;}")
        await pg.click('[data-a="world"][data-x="morn"]'); await pg.click('[data-a="zone"][data-x="morn|0"]'); await pg.click('[data-a="fpick"][data-x="morn|0|-1"]'); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{const B=__T.B();B.enemies.forEach(e=>{e.max=e.hp=1e7})}")
        print(await pg.evaluate("()=>__T.B().allies.map(a=>a.u.id+':'+__T.kitOf(a.d)+':'+__T.fxProf(a).hit)"))
        async def go(i,mode,tag,times):
            await pg.evaluate("([i,m])=>{const B=__T.B();const a=B.allies[i];B.enemies.forEach(e=>{e.max=e.hp=1e7});a.bb=a.cost*2;a.acted=false;B.phase='player';B.busy=0;__T.act(a,m)}",[i,mode])
            for j,ms in enumerate(times):
                await pg.wait_for_timeout(ms); await pg.screenshot(path=f"/home/claude/test/fx2_{tag}{j}.png")
            await pg.wait_for_timeout(1500)
        for i in range(1,5):
            await go(i,'atk',f'a{i}_',[350,150,150])
            await go(i,'bb',f'b{i}_',[200,400,300])
        print("errors:", errs); await b.close()
asyncio.run(main(int(sys.argv[1])))
