import json, numpy as np, subprocess, os
D='/tmp/claude-0/ff9vo/'; P=json.load(open(D+'plan.json')); SR=48000
U='/mnt/user-data/uploads/MADOROMI/Lore/'
def dec(f,ch=2):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac',str(ch),'-ar',str(SR),'-'],capture_output=True).stdout,np.float32).reshape(-1,ch)
os.makedirs(D+'build/Voice',exist_ok=True)
vo=dec(D+'vo-proc.wav',1)[:,0]
N=int(P['total']*SR)+SR; mix=np.zeros((N,2),np.float32)
for i,b in enumerate(P['blocks']):
    a=vo[round(b['src_s']*SR):round(b['src_e']*SR)].copy()
    f=int(0.01*SR); a[:f]*=np.linspace(0,1,f); a[-f:]*=np.linspace(1,0,f)
    b['file']=f"ff9-vo-{i+1:02d}-{b['name'].lower().replace(' ','-')}.wav"
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','pcm_s16le',D+'build/Voice/'+b['file']],input=a.tobytes())
    st=round(b['t']*SR); mix[st:st+len(a)]+=a[:,None]
json.dump(P,open(D+'plan.json','w'),indent=1)
# envelope
env=sorted(P['env']); OPEN=0.0
def envdb(t):
    xs=[0]+[e[0] for e in env]+[1e5]; ys=[OPEN]+[e[1] for e in env]+[OPEN]
    return np.interp(t,xs,ys)
P['envfn']=None
cache={}
FILES={'waltz':'Music/Themes/ff9-gaia-waltz.wav','runes':'Music/05-old-runes-mystery.wav','drift':'Music/01-drift-calm.wav','fading':'Music/03-fading-memory-sad.wav','lumen':'Music/02-lumen-wonder.wav','mist':'Music/04-mist-rising-tense.wav'}
for m in P['events']['music']:
    if m['track'] not in cache: cache[m['track']]=dec(U+FILES[m['track']])
    L=cache[m['track']]; n=round(m['d']*SR)
    seg=np.tile(L,(n//len(L)+1,1))[:n].copy()
    t=m['t']+np.arange(n)/SR
    g=10**(envdb(t)/20)
    fi=np.clip((t-m['t'])/m['fin'],0,1); fo=np.clip((m['t']+m['d']-t)/m['fout'],0,1)
    seg*= (g*fi*fo)[:,None]
    st=round(m['t']*SR); mix[st:st+n]+=seg
for s in P['events']['sfx']:
    a=dec(U+'MadoromiLore_Extras/overlays/'+s['file'])*s['gain']; st=round(s['t']*SR); mix[st:st+len(a)]+=a
for v in P['events']['v1']:
    if v.get('audio'):
        a=dec(U+'MadoromiLore_AE/renders/'+('ff9-intro.mp4' if v['file']=='intro' else 'lore-outro.mp4')); st=round(v['t']*SR); mix[st:st+len(a)]+=a
mix=mix[:round(P['total']*SR)]
print('peak',np.abs(mix).max())
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','alimiter=limit=0.89:level=false','-c:a','pcm_s16le',D+'mix.wav'],input=mix.tobytes())
