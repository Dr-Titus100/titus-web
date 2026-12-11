# Builds src/data/scraper/outlets.json from a titus-scraper checkout:
#   python3 -I scripts/scraper-outlets.py PATH/TO/titus-scraper src/data/scraper/outlets.json
# Each outlet gets its status from references/terms_register.csv and ROBOTS_SIGNALS in the script.
import ast,csv,collections,json,sys
S=sys.argv[1]
src=open(S+'/skills/titus-scraper/scripts/titus_scraper.py').read()
g={}
for n in ast.parse(src).body:
  if isinstance(n,ast.Assign) and isinstance(n.targets[0],ast.Name) and n.targets[0].id in('WORLD_NEWS','ROBOTS_SIGNALS'):
    g[n.targets[0].id]=ast.literal_eval(n.value)
rows=list(csv.reader(open(S+'/skills/titus-scraper/references/terms_register.csv')));H=rows[0]
reg={}
for x in rows[1:]:
  r=dict(zip(H,x)); r['reason']=x[-1]; reg[r['domain']]=r
RS=g['ROBOTS_SIGNALS']
def sig(d):
  for k in RS:
    if d==k or d.endswith('.'+k): return RS[k]
  return None
outs=[];c=collections.Counter()
for d,nm,co in g['WORLD_NEWS']:
  r=reg[d]; s=sig(d); ai_no=bool(s and s[0]); claude=bool(s and s[1])
  v=r['verdict']
  if v=='blocked': st='blocked'
  elif v=='headlines': st='headlines'
  elif v=='unreviewed': st='unreviewed'
  elif ai_no: st='ai-no'
  elif r['ai_use']=='unknown': st='unknown-claude' if claude else 'unknown'
  elif claude: st='claude'
  else: st='read'
  c[st]+=1
  outs.append({"domain":d,"name":nm,"country":co,"status":st})
print(c, file=sys.stderr)
print('default',c['read'],'+claude',c['read']+c['claude'],'+unknown',c['read']+c['claude']+c['unknown']+c['unknown-claude'], file=sys.stderr)
rules=[{"domain":r['domain'],"level":r['verdict'],"why":r['reason'] or r['clause'],"date":r['date_read']} for r in reg.values() if r['verdict'] in('blocked','api')]
for r in rules: r['why']=r['why'].replace('. Use the Threads API instead','')
json.dump({"outlets":outs,"rules":rules},open(sys.argv[2],'w'),indent=1,ensure_ascii=False)
