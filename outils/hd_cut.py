# hd_cut(src, layout(list of counts per row), targets(list of (id,stage)), mode 'white'|'dark', T)
import numpy as np, json, os
from PIL import Image, ImageFilter
from scipy import ndimage as nd
OUT="/home/claude/hds"
def bgmask(im, mode, T):
    mn=im.min(2); mx=im.max(2); sat=mx-mn
    cand=((mn>232)&(sat<18)) if mode=="white" else (mx<T)
    lab,k=nd.label(cand); edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
    sizes=nd.sum(cand,lab,range(1,k+1))
    return np.isin(lab,list(edge))|np.isin(lab,[i+1 for i,s in enumerate(sizes) if s>(int(__import__("os").environ.get("MINHOLE","500")) if mode=="white" else 2500)])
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
def hd_cut(src, layout, targets, mode="white", T=40, H=440, dil=16):
    im=np.array(Image.open(src).convert("RGB")).astype(int); fg=~bgmask(im,mode,T)
    ry=split(fg.sum(1),len(layout)); cells=[]
    for r,n in enumerate(layout):
        cx=split(fg[ry[r]:ry[r+1]].sum(0),n)
        cells+=[(ry[r],ry[r+1],cx[c],cx[c+1]) for c in range(n)]
    hd=json.loads(open(OUT+"/hdart.json").read()) if os.path.exists(OUT+"/hdart.json") else {}
    for (y0,y1,x0,x1),(uid,st) in zip(cells,targets):
        m=fg[y0:y1,x0:x1]; dm=nd.binary_dilation(m,iterations=dil); l,k=nd.label(dm)
        if k: sz=nd.sum(dm,l,range(1,k+1)); m=m&np.isin(l,[i+1 for i,v in enumerate(sz) if v>=0.12*sz.max()])
        m=nd.binary_fill_holes(m) if mode=="dark" else m
        ys,xs=np.where(m); yA,yB,xA,xB=ys.min(),ys.max()+1,xs.min(),xs.max()+1
        rgb=im[y0+yA:y0+yB,x0+xA:x0+xB].astype(np.uint8); a=(m[yA:yB,xA:xB]*255).astype(np.uint8)
        img=Image.fromarray(np.dstack([rgb,a]),"RGBA")
        al=img.getchannel("A").filter(ImageFilter.GaussianBlur(0.8)); img.putalpha(al)
        w,h=img.size; s=min(1,H/h); img=img.resize((max(1,round(w*s)),max(1,round(h*s))),Image.LANCZOS)
        name=f"art/a{uid}-{st}.webp"; img.save(OUT+"/"+name,"WEBP",quality=88,method=6)
        hd.setdefault(str(uid),{})[str(st)]=name
        print(uid,st,img.size,os.path.getsize(OUT+"/"+name)//1024,"Ko")
    json.dump(hd,open(OUT+"/hdart.json","w"))
