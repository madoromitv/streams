import re, json
s=open('/home/user/streams/scripts/lore/ff9-every-character.md').read()
end=s.index('## 7. Recording notes')
sec=None; sub=None; rows=[]
for l in s[:end].split('\n'):
    m=re.match(r'^##+ (.*)',l)
    if m:
        h=m.group(1)
        if l.startswith('#### '): sub=h
        else: sec=h; sub=None
        continue
    if l.startswith('| ') and not l.startswith('| Voice') and not l.startswith('|---') and sec and (sec.startswith(('3.','4.','6.','Chapter'))):
        cells=[c.strip() for c in l.strip().strip('|').split(' | ')]
        if len(cells)!=2: continue
        v,vis=cells
        txt=re.sub(r'~slow~|⟨([^·⟩]*)(·[^⟩]*)?⟩',lambda m: m.group(1) or '',v)
        txt=re.sub(r'[*/]|//','',txt); txt=re.sub(r'\s+',' ',txt).strip()
        g=[int(x) for x in re.findall(r'#(\d+)',vis.split('🎴')[1])] if '🎴' in vis else []
        rows.append(dict(sec=sec,sub=sub,text=txt,vis=vis.split(' · 🎴')[0],g=g))
json.dump(rows,open('rows.json','w'),indent=1,ensure_ascii=False)
print(len(rows)); 
for r in rows[:5]: print(r)
