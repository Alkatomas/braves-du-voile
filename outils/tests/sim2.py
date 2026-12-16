# Combats auto sans interface : python3 sim2.py <dossier> <monde> <zone> <étoiles> <niveau> <ids,séparés> [eq 0/1] [essais]
import asyncio, sys, json
from playwright.async_api import async_playwright
async def run(d, w, z, s, lvl, ids, eq, n):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        res=[]
        for t in range(n):
            c = await b.new_context(viewport={"width":390,"height":800})
            await c.add_init_script("localStorage.setItem('hds-prologue','1')")
            pg = await c.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(f"file:///home/claude/test/{d}/index.html"); await pg.wait_for_timeout(1200)
            await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(300)
            await pg.evaluate("""([s,l,ids,eq])=>{const S=__T.S();S.units=ids.map((id,i)=>({u:100+i,id,s,lvl:l,xp:0}));S.squad=S.units.map(u=>u.u);ids.forEach(i=>S.seen[i]=1);S.en={v:999,t:Date.now()};S.eq=[];
              if(eq){const P=['crit','spark','mit','atk','def','regen'];S.units.forEach((u,i)=>{['arme','armure','acc'].forEach((sl,j)=>{S.eqN=(S.eqN||0)+1;const it={i:S.eqN,s:sl,r:5,k:10,st:{},on:u.u};({arme:['atk'],armure:['hp','def'],acc:['rec']})[sl].forEach(k=>it.st[k]={atk:520,hp:2600,def:330,rec:330}[k]);if(sl==='acc'||j<2)it.p=P[(i*3+j)%P.length];S.eq.push(it);});});}
              document.getElementById('modal').hidden=true;}""", [s,lvl,ids,eq])
            await pg.evaluate(f"(()=>{{const f=document.createElement('button');f.dataset.a='fpick';f.dataset.x='{w}|{z}|-1';document.body.appendChild(f);f.click();}})()")
            await pg.wait_for_timeout(900); await pg.evaluate("()=>__T.sp(8)"); await pg.click('#bauto')
            last=None
            for i in range(1200):
                await pg.wait_for_timeout(250)
                st=await pg.evaluate("()=>{const B=__T.B();if(!B)return null;return {hp:Math.round(100*B.allies.reduce((t,a)=>t+Math.max(0,a.hp),0)/B.allies.reduce((t,a)=>t+a.max,0)),ph:B.phase,al:B.allies.filter(a=>!a.dead).length,wave:B.wave+1,nw:B.waves.length,turn:B.turn,lv:B.enemies[0]&&B.enemies[0].lv}}")
                if st is None or st['ph']=='done':
                    break
                last=st
                if not __import__('re') and 0: pass
            win = await pg.evaluate("()=>{const B=__T.B();return B?B.allies.some(a=>!a.dead)&&!B.enemies.some(e=>!e.dead):null}")
            res.append(dict(last or {}, win=win, err=errs[:1]))
            await c.close()
        await b.close(); print(json.dumps(dict(d=d,w=w,z=z,s=s,eq=eq,ids=ids,res=res)))
a=sys.argv; asyncio.run(run(a[1],a[2],int(a[3]),int(a[4]),int(a[5]),[int(x) for x in a[6].split(',')],int(a[7]) if len(a)>7 else 0,int(a[8]) if len(a)>8 else 1))
