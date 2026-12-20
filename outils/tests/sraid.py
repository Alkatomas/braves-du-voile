# Raid : python3 sraid.py <ids> <ami id|0> <passif spark|crit|atk> <essais> [chef en premier]
import asyncio, sys, json
from playwright.async_api import async_playwright
async def run(ids, fid, pas, n, fs=6):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        res=[]
        for t in range(n):
            c = await b.new_context(viewport={"width":390,"height":800})
            await c.add_init_script("localStorage.setItem('hds-prologue','1')")
            pg = await c.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto("file:///home/claude/test/hdsR/index.html"); await pg.wait_for_timeout(1000)
            await pg.click('[data-a="starter"][data-x="2"]'); await pg.click('[data-a="starterOk"]'); await pg.wait_for_timeout(300)
            await pg.evaluate("""([ids,fid,pas,fs])=>{const S=__T.S();S.units=ids.map((id,i)=>({u:100+i,id,s:6,lvl:100,xp:0}));S.squad=S.units.map(u=>u.u);S.teams[S.tsel||0]=S.squad.slice();ids.forEach(i=>S.seen[i]=1);S.en={v:999,t:Date.now()};S.eq=[];S.noCloud=1;
              S.units.forEach(u=>{['arme','armure','acc'].forEach(sl=>{S.eqN=(S.eqN||0)+1;const it={i:S.eqN,s:sl,r:5,k:10,st:{},on:u.u,p:pas};({arme:['atk'],armure:['hp','def'],acc:['rec']})[sl].forEach(k=>it.st[k]={atk:520,hp:2600,def:330,rec:330}[k]);S.eq.push(it);});});
              S.raid={day:new Date().toISOString().slice(0,10),n:0,best:0,pal:{},id:'simu',nm:'simu'};
              if(fid)__T.setF({id:fid,s:fs,lvl:fs==6?100:80,who:'sim'});document.getElementById('modal').hidden=true;}""", [ids,fid,pas,fs])
            await pg.evaluate("(()=>{const f=document.createElement('button');f.dataset.a='raidgo';document.body.appendChild(f);f.click();})()"); await pg.wait_for_timeout(400)
            await pg.click(f'#modal [data-a="fpick"][data-x="dj-raid|0|{0 if fid else -1}"]')
            await pg.wait_for_timeout(900); await pg.evaluate("()=>__T.sp(8)"); await pg.click('#bauto')
            last=None
            for i in range(2400):
                await pg.wait_for_timeout(250)
                st=await pg.evaluate("()=>{const B=__T.B();if(!B)return null;return {dmg:Math.round(B.raidDmg),turn:B.turn,al:B.allies.filter(a=>!a.dead).length,ph:B.phase,sp:B.sparks,per:B.allies.map(a=>[a.d.id,Math.round(a.dmg||0)])}}")
                if st is None or st['ph']=='done': break
                last=st
            res.append(dict(dmg=last['dmg'],turn=last['turn'],sparks=last['sp'],per=last['per'],err=errs[:1]))
            await c.close()
        await b.close(); print(json.dumps(dict(ids=ids,f=fid,fs=fs,pas=pas,res=res)))
a=sys.argv; asyncio.run(run([int(x) for x in a[1].split(',')],int(a[2].split(':')[0]),a[3],int(a[4]),int(a[2].split(':')[1]) if ':' in a[2] else 6))
