# Mesure : dégâts des SBB de l'équipe contre le boss final. python3 sbb.py <dossier> <monde> <zone> "[ids]"
import asyncio, sys
from playwright.async_api import async_playwright
async def main(d, w, z, ids):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(viewport={"width":390,"height":800})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(f"file:///home/claude/test/{d}/index.html"); await pg.wait_for_timeout(600)
        await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(300)
        await pg.evaluate("""()=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));const ids="""+ids+""";S.units=ids.map((id,i)=>({u:100+i,id,s:6,lvl:100,xp:0}));S.squad=[100,101,102,103,104];ids.forEach(i=>S.seen[i]=1);S.en={v:999,t:Date.now()};S.clr={};for(const w of ['morn','strates','vydos','velaris','eralith','nyssara','fyrath','aurora','irkan','coeur','s82','orya2','dsoleil','voile'])for(let z=0;z<12;z++)S.clr[w+z]=1;localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""")
        await pg.reload(); await pg.wait_for_timeout(1200)
        H="()=>{const m=document.querySelector('#modal'); if(m) m.hidden=true;}"
        await pg.evaluate(H); await pg.click(f'[data-a="world"][data-x="{w}"]'); await pg.wait_for_timeout(200); await pg.evaluate(H)
        await pg.click(f'[data-a="zone"][data-x="{w}|{z}"]'); await pg.wait_for_timeout(200); await pg.click(f'[data-a="fpick"][data-x="{w}|{z}|-1"]'); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{const B=__T.B();B.wave=B.waves.length-1;B.enemies=B.waves[B.wave];}"); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("()=>__T.B().enemies.map(e=>e.name+' hp '+e.max+' def '+e.def+' atk '+e.atk)"))
        print(await pg.evaluate("()=>__T.B().allies.map(a=>a.name+' atk '+a.atk)"))
        await pg.evaluate("()=>__T.sp(4)")
        for grp in ([0],[1,2,3,4]):
            await pg.evaluate(f"()=>{{const B=__T.B();for(const i of {grp}){{const a=B.allies[i];B.busy=0;B.phase='player';a.acted=false;a.bb=999;B.tgt=B.enemies.find(e=>e.boss)||B.enemies[0];__T.act(a,'sbb')}}}}")
            await pg.wait_for_timeout(2500)
            i=grp
            print(i, await pg.evaluate("()=>{const B=__T.B();if(!B)return 'fin';const e=B.enemies.find(e=>e.boss);return e?Math.round(100*Math.max(0,e.hp)/e.max)+'% PV boss, phase '+e.ph+' inv '+(e.inv===B.turn):'boss mort'}"))
        await pg.screenshot(path="/home/claude/test/phase.png")
        print("errors:", errs[:2]); await b.close()
a=sys.argv; asyncio.run(main(a[1],a[2],a[3],a[4]))
