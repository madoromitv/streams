# Builds the edit plan: blocks, row times, graphics, music, sfx, base video -> plan.json
import json, re
D='/tmp/claude-0/ff9vo/'; FPS=30
rows=json.load(open(D+'rows.json')); A=json.load(open(D+'align.json'))
cues=json.load(open('/tmp/claude-0/anim/cues.json'))['ff9']
fr=lambda t: round(t*FPS)
R=A['rows']; W=A['words']
SRC_END=959.9
firsts=[0,4,6,18,30,48,70,93,111]
names=['Hook','Welcome','Chapter I','Chapter II','Chapter III','Chapter IV','Chapter V','Chapter VI','Outro']
cuts=[0.0]
for k in firsts[1:]:
    m=(R[k-1]['e']+R[k]['s'])/2; cuts.append(round(m*FPS)/FPS)
cuts.append(round(SRC_END*FPS)/FPS)
blocks=[]; T=1.0; ev=dict(v1=[],gfx=[],sfx=[],music=[])
GAP=4.0
for b in range(9):
    s,e=cuts[b],cuts[b+1]
    if b==1:  # intro animation before welcome
        ev['v1'].append(dict(kind='video',file='intro',path=r'B:\MADOROMI\Lore\MadoromiLore_AE\renders\ff9-intro.mp4',t=T+0.3,d=10.0,audio=True,label='Intro animation'))
        T+=10.6
    if 2<=b<=7:
        ev['v1'].append(dict(kind='fog',t=T,d=GAP,label='Fog under chapter card'))
        ev['gfx'].append(dict(g=[3,10,18,29,41,57][b-2],t=T+0.25,lane='chapter'))
        T+=GAP
    if b==8:
        ev['v1'].append(dict(kind='fog',t=T,d=1.5,label='Fog')); T+=1.5
    T=round(T*FPS)/FPS
    blocks.append(dict(name=names[b],src_s=s,src_e=e,t=T,d=round((e-s)*FPS)/FPS))
    T+=e-s
END_VO=T
ev['v1'].append(dict(kind='video',file='outro',path=r'B:\MADOROMI\Lore\MadoromiLore_AE\renders\lore-outro.mp4',t=round((T+0.8)*FPS)/FPS,d=20.0,audio=True,label='Lore outro'))
TOTAL=round((T+0.8+20.0)*FPS)/FPS
def tl(src):
    for b in blocks:
        if b['src_s']-1e-6<=src<=b['src_e']+1e-6: return b['t']+src-b['src_s']
    raise ValueError(src)
rowT=[dict(s=tl(r['s']),e=tl(min(r['e'],cuts[-1]))) for r in R]
blk_of_row=[max(i for i,f in enumerate(firsts) if f<=k) for k in range(len(R))]
# base slates: each row spans to next row start inside its block
for k,r in enumerate(rows):
    b=blocks[blk_of_row[k]]
    st=b['t'] if k==firsts[blk_of_row[k]] else rowT[k]['s']-0.15
    nxt=[j for j in range(k+1,len(rows)) if blk_of_row[j]==blk_of_row[k]]
    en=(rowT[nxt[0]]['s']-0.15) if nxt else b['t']+b['d']
    ev['v1'].append(dict(kind='slate',row=k,t=round(st*FPS)/FPS,d=round((en-st)*FPS)/FPS,label=r['vis']))
def anchor(row,phrase,nth=0):
    toks=[re.sub(r"[^a-z0-9]","",x) for x in phrase.lower().split()]
    ws=[w for w in W if w['r']==row]
    hits=[i for i in range(len(ws)-len(toks)+1) if all(ws[i+j]['n']==toks[j] for j in range(len(toks)))]
    if not hits: raise SystemExit(f'anchor miss {row} {phrase}')
    return tl(ws[hits[nth]]['s'])
AN={1:(1,"question"),2:(5,"full spoilers"),14:(20,"you don't need"),15:(21,"virtue"),
 23:(34,"sorrow"),24:(34,"how do you prove"),27:(43,"indulgence"),28:(43,"I do what"),
 33:(54,"three names"),34:(55,"devotion"),35:(59,"someday"),37:(64,"solitude"),38:(65,"I don't"),
 44:(71,"dilemma"),45:(73,"having sworn"),47:(76,"conscience"),52:(84,"despair"),53:(84,"to be forgotten"),
 55:(90,"arrogance"),56:(90,"the only dependable"),59:(94,"greed"),61:(95,"purpose"),63:(98,"mortality"),
 66:(105,"oblivion"),67:(105,"everything that lives"),68:(112,"which word"),
 4:(7,"gaia"),5:(8,"terra"),6:(9,"garland"),7:(10,"iifa"),8:(11,"mist"),9:(13,"genomes"),
 11:(18,"zidane"),12:(18,"tantalus"),13:(19,"baku"),16:(23,"genome"),17:(96,"every genome"),
 19:(30,"vivi"),20:(31,"black"),22:(31,"quan"),21:(36,"village"),25:(41,"quina"),26:(42,"qu"),
 30:(48,"princess"),31:(51,"madain"),32:(51,"summoners"),36:(62,"eiko"),39:(66,"moogle"),40:(68,"cid"),
 42:(70,"adelbert"),43:(70,"knights"),46:(76,"beatrix"),48:(80,"freya"),51:(81,"fratley"),49:(82,"burmecia"),50:(82,"cleyra"),
 54:(88,"amarant"),58:(94,"brahne"),60:(95,"garland"),62:(97,"kuja"),64:(102,"crystal"),65:(104,"necron")}
cue={i+1:c for i,c in enumerate(cues)}
for g,(row,ph) in AN.items():
    c=cue[g]; t=anchor(row,ph)
    lane='lower' if c['type']=='lower' else 'centre'
    ev['gfx'].append(dict(g=g,t=t-(0 if lane=='lower' else 0.2),lane=lane))
# montage word cards in row 107
for g,w in zip([15,23,27,34,37,44,52,55],['virtue','sorrow','indulgence','devotion','solitude','dilemma','despair','arrogance']):
    ev['gfx'].append(dict(g=g,t=anchor(107,w)-0.2,lane='centre',montage=True))
for e in ev['gfx']:
    c=cue[e['g']]; e['d']=float(c['dur']); e['file']=c['file']
# schedule lanes
moved=[]
for lane in ('lower','centre'):
    L=sorted([e for e in ev['gfx'] if e['lane']==lane],key=lambda e:e['t'])
    for p,q in zip(L,L[1:]):
        if q['t']<p['t']+p['d']+(0.3 if lane=='lower' else 0):
            if lane=='lower':
                q['t']=p['t']+p['d']+0.3; moved.append((q['g'],'delayed'))
            else:
                nd=q['t']-p['t']
                if nd>=1.5: p['d']=nd
                else: q['t']=p['t']+1.5; p['d']=1.5
for e in ev['gfx']: e['t']=round(e['t']*FPS)/FPS; e['d']=round(e['d']*FPS)/FPS
L=sorted([e for e in ev['gfx'] if e['lane']=='centre'],key=lambda e:e['t'])
for p,q in zip(L,L[1:]):
    if p['t']+p['d']>q['t']: p['d']=round((q['t']-p['t'])*FPS)/FPS
# transitions between characters inside chapters + subscribe
for row in (41,62,76,80,88):
    t=rowT[row]['s']-0.6
    ev['gfx'].append(dict(g='transition',file='transition-alpha.mov',path=r'B:\MADOROMI\Lore\MadoromiLore_Extras\overlays\transition-alpha.mov',t=round(t*FPS)/FPS,d=1.2,lane='fx'))
    ev['sfx'].append(dict(file='transition-sfx.wav',t=round(t*FPS)/FPS,d=2.2,gain=0.35))
ts=round((rowT[114]['s'])*FPS)/FPS
ev['gfx'].append(dict(g='subscribe',file='subscribe-popup-alpha.mov',path=r'B:\MADOROMI\Lore\MadoromiLore_Extras\overlays\subscribe-popup-alpha.mov',t=ts,d=5.0,lane='fx'))
ev['sfx'].append(dict(file='subscribe-sfx.wav',t=ts,d=3.5,gain=0.4))
# music
M={'waltz':r'B:\MADOROMI\Lore\Music\Themes\ff9-gaia-waltz.wav','runes':r'B:\MADOROMI\Lore\Music\05-old-runes-mystery.wav',
   'drift':r'B:\MADOROMI\Lore\Music\01-drift-calm.wav','fading':r'B:\MADOROMI\Lore\Music\03-fading-memory-sad.wav',
   'lumen':r'B:\MADOROMI\Lore\Music\02-lumen-wonder.wav','mist':r'B:\MADOROMI\Lore\Music\04-mist-rising-tense.wav'}
B={b['name']:b for b in blocks}
gs=lambda n: B[n]['t']-GAP  # chapter gap start
X=1.5
mus=[('waltz',rowT[1]['s']-1.0,B['Hook']['t']+B['Hook']['d']+0.6),
     ('lumen',B['Welcome']['t']-0.4,gs('Chapter I')+X),
     ('runes',gs('Chapter I'),gs('Chapter II')+X),
     ('drift',gs('Chapter II'),gs('Chapter III')+X),
     ('fading',gs('Chapter III'),rowT[41]['s']+X-0.6),
     ('lumen',rowT[41]['s']-0.6,gs('Chapter IV')+X),
     ('mist',gs('Chapter IV'),gs('Chapter V')+X),
     ('lumen',gs('Chapter V'),rowT[80]['s']+X-0.6),
     ('drift',rowT[80]['s']-0.6,gs('Chapter VI')+X),
     ('runes',gs('Chapter VI'),rowT[104]['s']+0.3),
     ('waltz',rowT[107]['s']-1.5,B['Outro']['t']-1.5+X),
     ('fading',B['Outro']['t']-1.5,END_VO+1.6)]
for n,a,b in mus: ev['music'].append(dict(track=n,path=M[n],t=round(a*FPS)/FPS,d=round((b-a)*FPS)/FPS,fin=1.5,fout=1.5))
ev['music'][0]['fin']=2.5; ev['music'][-2]['fin']=2.5
# duck envelope: speech blocks -> DUCK, otherwise OPEN
DUCK,OPEN=-7.0,0.0
env=[]
for b in blocks:
    env+= [(b['t']-0.4,OPEN),(b['t'],DUCK),(b['t']+b['d'],DUCK),(b['t']+b['d']+0.5,OPEN)]
json.dump(dict(fps=FPS,total=TOTAL,blocks=blocks,rowT=rowT,events=ev,env=env,moved=moved),open(D+'plan.json','w'),indent=1)
print('total',TOTAL,'vo end',END_VO); print('moved',moved)
for b in blocks: print(b)
