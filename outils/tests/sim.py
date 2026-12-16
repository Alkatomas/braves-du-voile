# Simule des combats auto : python3 sim.py <dossier> <monde> <zone> <étoiles> <niveau> [essais]
import asyncio, sys, json
from playwright.async_api import async_playwright
async def run(d, w, z, s, lvl, n):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        res=[]
        for t in range(n):
            pg = await b.new_page(viewport={"width":390,"height":800})
            errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(f"file:///home/claude/test/{d}/index.html"); await pg.wait_for_timeout(500)
            await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(200)
            await pg.evaluate("""([s,l])=>{const S=JSON.parse(localStorage.getItem('hds-braves-v1'));const ids=[1,3,10,14,12];S.units=ids.map((id,i)=>({u:100+i,id,s,lvl:l,xp:0}));S.squad=[100,101,102,103,104];ids.forEach(i=>S.seen[i]=1);S.en={v:999,t:Date.now()};S.clr={};for(const w of ['morn','strates','vydos','velaris','eralith','nyssara','fyrath','aurora','irkan','coeur','s82','orya2','dsoleil','voile'])for(let z=0;z<12;z++)S.clr[w+z]=1;S.pv=null;localStorage.setItem('hds-braves-v1',JSON.stringify(S));}""", [s,lvl])
            await pg.reload(); await pg.wait_for_timeout(1200)
            await pg.evaluate("()=>{const m=document.querySelector('#modal'); if(m) m.hidden=true;}")
            await pg.evaluate("()=>{const m=document.querySelector('#modal'); if(m) m.hidden=true;}"); await pg.click(f'[data-a="world"][data-x="{w}"]'); await pg.wait_for_timeout(150); await pg.evaluate("()=>{const m=document.querySelector('#modal'); if(m) m.hidden=true;}")
            await pg.click(f'[data-a="zone"][data-x="{w}|{z}"]'); await pg.wait_for_timeout(150); await pg.click(f'[data-a="fpick"][data-x="{w}|{z}|-1"]'); await pg.wait_for_timeout(900)
            await pg.evaluate("()=>__T.sp(8)"); await pg.click('#bauto')
            last=None
            for i in range(900):
                await pg.wait_for_timeout(250)
                st=await pg.evaluate("()=>{const B=__T.B();if(!B)return null;return {ph:B.phase,al:B.allies.filter(a=>!a.dead).length,hp:Math.round(100*B.allies.reduce((t,a)=>t+Math.max(0,a.hp),0)/B.allies.reduce((t,a)=>t+a.max,0)),wave:B.wave+1,nw:B.waves.length,turn:B.turn,lv:B.enemies[0]&&B.enemies[0].lv}}")
                if st is None or st['ph']=='done': break
                last=st
            res.append(dict(last or {}, win=(last or {}).get('al',0)>0 and (last or {}).get('wave')==(last or {}).get('nw'), err=errs[:1]))
            await pg.close()
        await b.close(); print(json.dumps(dict(d=d,w=w,z=z,res=res)))
a=sys.argv; asyncio.run(run(a[1],a[2],int(a[3]),int(a[4]),int(a[5]),int(a[6]) if len(a)>6 else 1))
