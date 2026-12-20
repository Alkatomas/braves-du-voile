import json,sys
N={'2,14,1,12,125':'Spark (Mira)','20,1,15,130,6':'Mono Brasier','13,14,1,12,125':'Défense arc-en-ciel (Sam)','14,5,1,12,125':'Soin (Alesha)','15,14,1,12,125':'Équilibre (Amedda)','129,127,122,128,130':'Mékhans Doudou','27,2,14,10,3':'Mono Lucens (Ysolde)','38,127,122,128,130':'Mékhans Rook+Mira','6,125,12,129,127':'Défense hasard (Serek)','125,6,12,129,127':'Au hasard (Pomme chef)'}
for l in open(sys.argv[1]):
  if l.startswith('{'):
    d=json.loads(l); r=[x['dmg'] for x in d['res']]; k=','.join(map(str,d['ids']))
    print('%-28s moy %5.1fM  (%s)  tours %s'%(N.get(k,k),sum(r)/len(r)/1e6,' / '.join('%.1f'%(x/1e6) for x in r),[x['turn'] for x in d['res']]))
  else: print(l.strip())
