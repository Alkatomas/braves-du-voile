import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
        pg = await b.new_page(); await pg.add_init_script("try{localStorage.setItem('hds-prologue','1')}catch(e){}"); await pg.goto("file:///home/claude/test/hdsT/index.html"); await pg.wait_for_timeout(800)
        r = await pg.evaluate("""()=>{const T=__T,out=[];for(const d of UNITS_P){const s=d.mx||6,u={id:d.id,s,lvl:T.CAP[s]};const S=T.st(u);
          for(const sb of [false,true]){ if(sb&&s<5)continue; const f=T.bbFx(d,s,sb); const m=f.dmg?f.dmg.m*(f.dmg.aoe?3:1):0, m1=f.dmg?f.dmg.m:0;
            const b=f.buf||{},db=f.deb||{}; out.push({id:d.id,n:d.n,r:d.r,s,role:d.role,kit:T.kitOf(d),sb,atk:Math.round(S.atk),hp:Math.round(S.hp),dmg3:Math.round(m*S.atk),dmg1:Math.round(m1*S.atk),
            atkb:(b.atk||[0])[0],defb:(b.def||[0])[0],crit:(b.crit||[0])[0],mit:(b.mit||[0])[0],shd:(b.shd||[0])[0],regen:(b.regen||[0])[0],heal:f.heal?f.heal[0]*S.rec+f.heal[1]*S.hp:0,atkr:(db.atkr||[0])[0],defd:(db.defd||[0])[0],bcg:f.bcGain||0,bcf:(b.bcf||[0])[0],ange:b.ange?1:0,cost:T.bbCost(d,s)})}}return out}""")
        json.dump(r, open("/tmp/audit.json","w"), ensure_ascii=False); await b.close()
asyncio.run(main())
