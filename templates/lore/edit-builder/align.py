import json, re, difflib
D='/tmp/claude-0/ff9vo/'
rows=json.load(open(D+'rows.json')); tr=json.load(open(D+'transcript.json'))
norm=lambda s: re.sub(r"[^a-z0-9]","",s.lower().replace("’","'"))
tw=[w for s in tr for w in s['words'] if norm(w['w'])]
tt=[norm(w['w']) for w in tw]
sw=[]  # (row, token)
for i,r in enumerate(rows):
    for t in r['text'].split():
        n=norm(t)
        if n: sw.append((i,n,t))
st=[x[1] for x in sw]
sm=difflib.SequenceMatcher(None,st,tt,autojunk=False)
tm=[None]*len(st)
for a,b,n in sm.get_matching_blocks():
    for k in range(n): tm[a+k]=(tw[b+k]['s'],tw[b+k]['e'])
# interpolate
known=[i for i,x in enumerate(tm) if x]
for i in range(len(tm)):
    if tm[i] is None:
        p=max([k for k in known if k<i],default=None); q=min([k for k in known if k>i],default=None)
        if p is None: tm[i]=tm[q]
        elif q is None: tm[i]=tm[p]
        else:
            f=(i-p)/(q-p); s=tm[p][1]+(tm[q][0]-tm[p][1])*f; tm[i]=(s,s)
print('matched',len(known),'/',len(st),'transcript',len(tt))
# per row coverage
out=[]
for i,r in enumerate(rows):
    idx=[k for k,x in enumerate(sw) if x[0]==i]
    cov=sum(1 for k in idx if k in set(known))/max(1,len(idx))
    out.append(dict(i=i,s=tm[idx[0]][0],e=tm[idx[-1]][1],cov=round(cov,2)))
    if cov<0.6: print('LOW',i,cov,r['text'][:80])
json.dump(dict(rows=out,words=[dict(r=x[0],t=x[2],n=x[1],s=tm[k][0],e=tm[k][1]) for k,x in enumerate(sw)]),open(D+'align.json','w'),indent=0)
