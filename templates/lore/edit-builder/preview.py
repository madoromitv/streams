import json, subprocess, os
from concurrent.futures import ThreadPoolExecutor
D='/tmp/claude-0/ff9vo/'; P=json.load(open(D+'plan.json')); FPS=30
slots=json.load(open('/tmp/claude-0/anim/slates.json'))
U='/mnt/user-data/uploads/MADOROMI/Lore/'; G='/tmp/claude-0/anim/out/ff9-v2/'
os.makedirs(D+'pv/seg',exist_ok=True)
fr=lambda t:int(round(t*FPS))
TOT=fr(P['total'])
V=sorted(P['events']['v1'],key=lambda v:v['t'])
items=[]; cur=0
for v in V:
    s,d=fr(v['t']),fr(v['d'])
    if s>cur: items.append(('black',cur,s-cur,None))
    if s<cur: d-=cur-s; s=cur
    items.append((v['kind'],s,d,v)); cur=s+d
if cur<TOT: items.append(('black',cur,TOT-cur,None))
ENC=['-c:v','libx264','-preset','veryfast','-crf','22','-pix_fmt','yuv420p','-r','30']
def seg(i):
    k,s,d,v=items[i]; out=D+f'pv/seg/{i:04d}.mp4'; t=f'{d/FPS:.4f}'
    if k=='black': inp=['-f','lavfi','-i','color=c=0x000000:s=1280x720:r=30']
    elif k=='slate': inp=['-loop','1','-framerate','30','-i','/tmp/claude-0/ff9vo/build/Image Slots/'+slots[v['row']]['fn']]
    elif k=='fog': inp=['-stream_loop','-1','-i',U+'MadoromiLore_AE/assets/video/fog-loop.mp4']
    else: inp=['-i',U+'MadoromiLore_AE/renders/'+('ff9-intro.mp4' if v['file']=='intro' else 'lore-outro.mp4')]
    subprocess.run(['ffmpeg','-v','error','-y',*inp,'-t',t,'-vf','scale=1280:720,fps=30','-an',*ENC,'-frames:v',str(d),out],check=True)
    return out
with ThreadPoolExecutor(6) as ex: segs=list(ex.map(seg,range(len(items))))
open(D+'pv/base.txt','w').write(''.join(f"file '{s}'\n" for s in segs))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',D+'pv/base.txt','-c','copy',D+'pv/base.mp4'],check=True)
# overlays
gf=[]
for g in P['events']['gfx']:
    if isinstance(g['g'],str): p=U+'MadoromiLore_Extras/overlays/'+g['file']
    else: p=G+g['file']
    gf.append((fr(g['t']),fr(g['d']),p))
gf.sort()
# chunk boundaries
cuts=[0]; 
for f in range(0,TOT,30):
    if f-cuts[-1]>=1800 and not any(s<f<s+d for s,d,_ in gf): cuts.append(f)
cuts.append(TOT)
def chunk(ci):
    a,b=cuts[ci],cuts[ci+1]; out=D+f'pv/ch{ci:03d}.mp4'
    G2=[x for x in gf if x[0]<b and x[0]+x[1]>a]
    inp=['-ss',f'{a/FPS:.4f}','-t',f'{(b-a)/FPS:.4f}','-i',D+'pv/base.mp4']; fl=[]; last='0:v'
    for j,(s,d,p) in enumerate(G2,1):
        inp+=['-itsoffset',f'{(s-a)/FPS:.4f}','-t',f'{d/FPS:.4f}','-i',p]
        fl.append(f'[{j}:v]scale=1280:720[g{j}];[{last}][g{j}]overlay=eof_action=pass:repeatlast=0[o{j}]'); last=f'o{j}'
    args=['ffmpeg','-v','error','-y',*inp]
    if fl: args+=['-filter_complex',';'.join(fl),'-map',f'[{last}]']
    subprocess.run(args+[*ENC,'-frames:v',str(b-a),out],check=True); return out
with ThreadPoolExecutor(4) as ex: chs=list(ex.map(chunk,range(len(cuts)-1)))
open(D+'pv/ch.txt','w').write(''.join(f"file '{s}'\n" for s in chs))
out=D+'build/FF IX Explained - Why Live (edit v1 preview).mp4'
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',D+'pv/ch.txt','-i',D+'mix.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out],check=True)
print('chunks',len(chs),'segs',len(segs))
