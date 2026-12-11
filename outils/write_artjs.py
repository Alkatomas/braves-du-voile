import json,os
D="/home/claude/hds"
def L(f): return json.load(open(D+"/"+f)) if os.path.exists(D+"/"+f) else {}
parts={"ARTX":L("artx.json"),"HDART":L("hdart.json"),"BGART":L("bg.json"),"MUSIC":L("music.json"),"ATKART":L("atk.json")}
open(D+"/art.js","w").write("".join(f"window.{k} = {json.dumps(v,ensure_ascii=False)};\n" for k,v in parts.items()))
