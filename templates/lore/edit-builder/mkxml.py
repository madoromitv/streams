import json, math
from urllib.parse import quote
from xml.sax.saxutils import escape as X
D='/tmp/claude-0/ff9vo/'; P=json.load(open(D+'plan.json')); FPS=30
slots=json.load(open('/tmp/claude-0/anim/slates.json'))
EDIT=r'B:\YouTube\Videos\In Progress\Final Fantasy IX Explained - Why Live\Edit'
GF=r'B:\MADOROMI\Lore\Graphics\ff9'
fr=lambda t: int(round(t*FPS))
def url(p): return 'file://localhost/'+quote(p.replace('\\','/'),safe='/')
RATE='<rate><timebase>30</timebase><ntsc>FALSE</ntsc></rate>'
files={}; nid=[0]
def fileel(path,dur,kind):
    if path in files: return f'<file id="{files[path]}"/>'
    fid=f'file-{len(files)+1}'; files[path]=fid
    name=path.split('\\')[-1]
    med=''
    if kind in ('video','still','av'): med+='<video><samplecharacteristics>'+RATE+'<width>1920</width><height>1080</height><anamorphic>FALSE</anamorphic><pixelaspectratio>square</pixelaspectratio><fielddominance>none</fielddominance></samplecharacteristics></video>'
    if kind in ('audio','av'): med+='<audio><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics><channelcount>%d</channelcount></audio>'%(1 if 'Voice' in path else 2)
    return f'<file id="{fid}"><name>{X(name)}</name><pathurl>{url(path)}</pathurl>{RATE}<duration>{dur}</duration><media>{med}</media></file>'
def clip(path,start,d,mdur,kind,audio=False,levels=None,name=None):
    nid[0]+=1
    s=f'<clipitem id="clipitem-{nid[0]}"><name>{X(name or path.split(chr(92))[-1])}</name><enabled>TRUE</enabled><duration>{mdur}</duration>{RATE}<start>{start}</start><end>{start+d}</end><in>0</in><out>{d}</out>'
    s+=fileel(path,mdur,kind)
    if audio: s+='<sourcetrack><mediatype>audio</mediatype><trackindex>1</trackindex></sourcetrack>'
    if kind=='still': s+='<stillframe>TRUE</stillframe>'
    if levels:
        kf=''.join(f'<keyframe><when>{w}</when><value>{v:.4f}</value></keyframe>' for w,v in levels)
        s+=f'<filter><effect><name>Audio Levels</name><effectid>audiolevels</effectid><effectcategory>audiolevels</effectcategory><effecttype>audiolevels</effecttype><mediatype>audio</mediatype><parameter authoringApp="PremierePro"><parameterid>level</parameterid><name>Level</name><valuemin>0</valuemin><valuemax>3.98109</valuemax><value>{levels[0][1]:.4f}</value>{kf}</parameter></effect></filter>'
    return s+'</clipitem>'
def track(items): return '<track>'+''.join(i for _,i in sorted(items))+'<enabled>TRUE</enabled><locked>FALSE</locked></track>'
ev=P['events']; V1=[]; lanes={'chapter':[[]],'lower':[[]],'centre':[[]],'fx':[[]]}
for v in ev['v1']:
    s,d=fr(v['t']),fr(v['d'])
    if v['kind']=='slate':
        sl=slots[v['row']]; V1.append((s,clip(EDIT+'\\Image Slots\\'+sl['fn'],s,d,108000,'still')))
    elif v['kind']=='fog':
        V1.append((s,clip(r'B:\MADOROMI\Lore\MadoromiLore_AE\assets\video\fog-loop.mp4',s,d,600,'video')))
    else:
        V1.append((s,clip(v['path'],s,d,fr(v['d']),'av')))
def place(lane,s,e,item):
    for L in lanes[lane]:
        if all(e<=a or s>=b for a,b,_ in L): L.append((s,e,item)); return
    lanes[lane].append([(s,e,item)])
for g in ev['gfx']:
    s,d=fr(g['t']),fr(g['d'])
    path=g.get('path') or GF+'\\'+g['file']
    full={'transition':36,'subscribe':150}.get(g['g']) if isinstance(g['g'],str) else None
    mdur=full or fr(json.load(open('/tmp/claude-0/anim/cues.json'))['ff9'][g['g']-1]['dur'])
    place(g['lane'],s,s+d,clip(path,s,min(d,mdur),mdur,'video'))
vt=[track(V1)]
for lane in ('chapter','lower','centre','fx'):
    for L in lanes[lane]: vt.append(track([(s,i) for s,_,i in L]))
# audio
A1=[]
for b in P['blocks']:
    s=fr(b['t']); d=fr(b['d']); A1.append((s,clip(EDIT+'\\Voice\\'+b['file'],s,d,d,'audio',True)))
env=sorted(P['env'])
import numpy as np
def envdb(t):
    xs=[0]+[e[0] for e in env]+[1e5]; ys=[0.0]+[e[1] for e in env]+[0.0]; return float(np.interp(t,xs,ys))
LOOPF=int(95.98*FPS)
mus=[[],[]]
for k,m in enumerate(ev['music']):
    t0,t1=m['t'],m['t']+m['d']
    def gain(t): 
        fi=min(1,max(0,(t-t0)/m['fin'])); fo=min(1,max(0,(t1-t)/m['fout'])); return 10**(envdb(t)/20)*fi*fo
    pts=sorted(set([t0,t0+m['fin'],t1-m['fout'],t1]+[e[0] for e in env if t0<e[0]<t1]))
    s=fr(t0); total=fr(m['d']); off=0
    while off<total:
        d=min(LOOPF,total-off); ps=s+off
        a,b=ps/FPS,(ps+d)/FPS
        kp=sorted(set([a,b]+[p for p in pts if a<p<b]))
        lv=[(fr(p-a),gain(min(max(p,a),b-1e-3))) for p in kp]
        mus[k%2].append((ps,clip(m['path'],ps,d,LOOPF,'audio',True,lv)))
        off+=d
SFX=[]
for x in ev['sfx']:
    s=fr(x['t']); d=fr(x['d']); SFX.append((s,clip(r'B:\MADOROMI\Lore\MadoromiLore_Extras\overlays'+'\\'+x['file'],s,d,d,'audio',True,[(0,x['gain'])])))
AV=[]
for v in ev['v1']:
    if v.get('audio'): s=fr(v['t']); d=fr(v['d']); AV.append((s,clip(v['path'],s,d,d,'av',True)))
at=[track(A1),track(mus[0]),track(mus[1]),track(SFX),track(AV)]
TOT=fr(P['total'])
mk=''.join(f'<marker><comment></comment><name>{X(b["name"])}</name><in>{fr(b["t"])}</in><out>-1</out></marker>' for b in P['blocks'])
seq=f'''<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE xmeml>
<xmeml version="4"><sequence id="sequence-1"><name>FF IX Explained - Why Live (edit v1)</name><duration>{TOT}</duration>{RATE}<timecode>{RATE}<string>00:00:00:00</string><frame>0</frame><displayformat>NDF</displayformat></timecode>{mk}<media><video><format><samplecharacteristics>{RATE}<width>1920</width><height>1080</height><anamorphic>FALSE</anamorphic><pixelaspectratio>square</pixelaspectratio><fielddominance>none</fielddominance></samplecharacteristics></format>{''.join(vt)}</video><audio><numOutputChannels>2</numOutputChannels><format><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics></format>{''.join(at)}</audio></media></sequence></xmeml>'''
open(D+'build/FF IX Explained - Why Live (edit v1).xml','w').write(seq)
print('video tracks',len(vt),'clips',nid[0],'frames',TOT)
