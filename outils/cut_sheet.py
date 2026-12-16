# usage: python3 cut_sheet.py <num_planche> <image> [outdir]
import sys, json, numpy as np, re
from PIL import Image
from scipy import ndimage as nd
n=int(sys.argv[1]); src=sys.argv[2]; out=sys.argv[3] if len(sys.argv)>3 else "/home/claude/hds"
S={s["n"]:s for s in json.load(open("/home/claude/prompts/sheets.json"))}[n]
data=open("/home/claude/hds/data.js").read()
RAR={int(a):int(r) for a,r in re.findall(r'^\s*\[(\d+), "[^"]+", "\w", (\d)',data,re.M)}
im=np.array(Image.open(src).convert("RGB")).astype(int)
mn=im.min(2); sat=im.max(2)-mn
light=(mn>232)&(sat<18)
lab,k=nd.label(light); edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
sizes=nd.sum(light,lab,range(1,k+1))
import os as _os
bg=np.isin(lab,list(edge))|(np.zeros_like(light) if _os.environ.get("EDGE_ONLY") else np.isin(lab,[i+1 for i,s in enumerate(sizes) if s>int(_os.environ.get("MINHOLE","500"))]))
fg=~bg
cnt=len(S["ids"]); Hh,Ww=fg.shape
def split(prof,n,lo=0.3):
    nz=np.where(prof>0)[0]; a,b=(nz[0],nz[-1]+1) if len(nz) else (0,len(prof)); L=b-a
    if n>1:
        sm=np.convolve(prof[a:b].astype(float),np.ones(9)/9,mode="same"); order=np.argsort(sm,kind="stable"); md=L/(n*2.2); picked=[]
        for i in order:
            if i<md*0.6 or i>L-md*0.6: continue
            if all(abs(i-q)>=md for q in picked): picked.append(int(i))
            if len(picked)==n-1: break
        if len(picked)==n-1: return [0]+sorted(a+q for q in picked)+[len(prof)]
    cuts=[]
    for i in range(1,n):
        c=a+int(L*i/n); w=max(1,int(L*lo/n)); seg=prof[c-w:c+w]; zz=np.where(seg==seg.min())[0]; cuts.append(c-w+int(zz[len(zz)//2]))
    return [0]+cuts+[len(prof)]
rows_n=2 if cnt==4 else 1; cols_n=2 if cnt==4 else cnt
ry=split(fg.sum(1),rows_n,0.3)
cells=[]
for r in range(rows_n):
    band=fg[ry[r]:ry[r+1]]; cx=split(band.sum(0),cols_n,0.3)
    for c in range(cols_n): cells.append((ry[r],ry[r+1],cx[c],cx[c+1]))
order=[]
for (y0,y1,x0,x1) in cells:
    m=fg[y0:y1,x0:x1]; dm=nd.binary_dilation(m,iterations=16); l,k=nd.label(dm)
    if k: sz=nd.sum(dm,l,range(1,k+1)); m=m&np.isin(l,[i+1 for i,v in enumerate(sz) if v>=0.12*sz.max()])
    order.append((y0,x0,m))
def pixelize(rgba,H):
    w,h=rgba.size; W=max(1,round(w*H/h)); r=rgba.resize((W,H),Image.LANCZOS)
    a=np.array(r)[:,:,3]>120; q=np.array(r.convert("RGB").quantize(56,method=Image.MEDIANCUT).convert("RGB"))
    o=np.zeros((H+2,W+2,4),np.uint8); o[1:-1,1:-1,:3]=q; o[1:-1,1:-1,3]=a*255
    A=o[:,:,3]>0; ring=nd.binary_dilation(A)&~A; o[ring]=[28,20,30,255]; return Image.fromarray(o)
res={}
for (y0,x0,m),(uid,st) in zip(order,S["ids"]):
    ys,xs=np.where(m)
    m=m[ys.min():ys.max()+1,xs.min():xs.max()+1]; rgb=im[y0+ys.min():y0+ys.max()+1,x0+xs.min():x0+xs.max()+1]
    isE=isinstance(uid,str) and uid.startswith("E:")
    r=RAR.get(uid,2) if not isE else 4; H={1:70,2:76,3:82,4:88}[r]+(4*(st-r) if st else 0)
    if uid==100: H={0:34,1:34,2:38,3:50,4:52,5:58,6:82}[st]
    H={101:102,20:96,6:96}.get(uid,H)
    if uid in (21,51,52,53,54,80,81,82,87,90,99,104,115) and st in (0,1): H=64
    if uid==99 and st>=2: H=64+(st-1)*8
    if uid==103 and st==4: H=56
    if uid in (49,84,106): H=54
    if uid==13 and st==5: H=72  # pose accroupie
    if uid==80 and st in (0,1): H=50  # accroupi
    if uid==90 and st in (0,1): H=56  # accroupie
    if uid==115 and st in (0,1): H=56  # Lena accroupie
    if uid==115 and st==3: H=72  # debout sur sa caisse
    if uid==115 and st==4: H=62  # glissade à genou
    if uid==117: H={3:100,4:100,5:100,6:90}.get(st,H)  # fils de marionnette au-dessus de la tête
    if uid==106: H=68  # avec sa tapisserie
    if uid==118 and st==5: H=78  # à genou
    if uid==122: H={2:54,3:62,4:76,5:88,6:104}.get(st,H)  # Écrou : petit robot puis méga-armure
    if uid==119: H={2:76,3:80,4:70,5:84,6:92}.get(st,H)  # Boulon : accroupie puis traîneau
    if uid==116 and st==6: H=86  # charge horizontale
    if isinstance(uid,str) and re.match(r"m[123]",uid): H={"1":56,"2":70,"3":76}[uid[1]]  # mékhans de fusion
    if uid==120: H={2:84,3:88,4:90,5:92,6:96}.get(st,H)  # Brune un peu plus grande
    if uid==28: H={0:74,4:74,5:86,6:86}.get(st,H)  # Veyne plus petite
    if uid==111 and st==5: H=76  # accroupie dans la neige
    if uid==113 and st==4: H=78  # avec son chariot
    if isE and uid[2:] in ("Lutin de ferraille","Larme errante"): H=64  # petit lutin
    if isE and uid[2:].startswith("Destructeur"): H=130  # boss de raid
    if isE and uid[2:] in ("Colosse de la ruelle","Le Gardien du vide","Krynn alpha","Xethir, dans le corps de Rhein","Le Traître du conseil","Le Héraut du Dominion","Colosse du RAG","Noctis massacreur","Le Simulacre parfait","Haut-Inquisiteur Caldren","Protocole du Seuil","Protocole du Seuil, phase 2","Le Grand Dévoreur","Le Traître du conseil, phase 2","Le Héraut du Dominion, phase 2","Xethir, phase 2","Xethir, phase 3","L'Écho du Râle"): H=118  # boss de planète HD
    if isE and uid[2:] in ("Père Néon","Mékhan-traîneau de Corvin","Coffre-fort ambulant","Gardien des Larmes"): H=104  # boss de Noël
    if isE and uid[2:] in ("Mékhan doré","Rat des conduits","Drone pirate","Chien de garde","Drone de sécurité","Drone d'entraînement","Drone-jouet farceur","Salamandre","Molosse de gang","Drone de guérilla","Fragment de RAG","Cristal de Nihil","Méduse de lumière"): H=70  # petits ennemis
    H=int(H*float(_os.environ.get("SPR_SCALE","2")))
    p=pixelize(Image.fromarray(np.dstack([rgb,m*255]).astype(np.uint8)),H)
    if isE:
        import unicodedata; slug=re.sub(r"[^a-z0-9]+","-",unicodedata.normalize("NFKD",uid[2:]).encode("ascii","ignore").decode().lower()).strip("-")
        V=_os.environ.get("VARIANT")
        if V: name=f"e-{slug}-v{V}.png"; p.save(f"{out}/sprites/{name}"); res.setdefault("EV",{})[uid[2:]]="sprites/"+name
        else: name=f"e-{slug}.png"; p.save(f"{out}/sprites/{name}"); res.setdefault("E",{})[uid[2:]]="sprites/"+name
    else:
        name=f"u{uid}" + (f"-{st}" if st else "") + ".png"; p.save(f"{out}/sprites/{name}")
        res.setdefault(uid,{})[st or 1]="sprites/"+name
    print(uid,st,m.shape,"->",p.size)
# merge
import os
path=f"{out}/artx.json"; cur=json.load(open(path)) if os.path.exists(path) else {}
for k,v in res.items():
    if k=="EV":
        for n,pth in v.items():
            l=cur.setdefault("EV",{}).setdefault(n,[])
            if pth not in l: l.append(pth)
    else: cur.setdefault(str(k),{}).update({str(a):b for a,b in v.items()})
json.dump(cur,open(path,"w"),ensure_ascii=False)
if out=="/home/claude/hds":
    sys.path.insert(0,"/home/claude/prompts"); import hd_cut
    lay=[2,2] if cnt==4 else [cnt]
    if not any(isinstance(u,str) for u,_ in S["ids"]): hd_cut.hd_cut(src,lay,[(u,(st or 1)) for u,st in S["ids"]])
    exec(open("/home/claude/prompts/write_artjs.py").read())
    exec(open("/home/claude/prompts/write_eart.py").read())
    import subprocess as _sp; _sp.run(["python3", "/home/claude/prompts/write_sdata.py"])
