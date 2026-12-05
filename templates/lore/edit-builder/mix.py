import xml.etree.ElementTree as ET, numpy as np, subprocess, json, sys
f='/root/.claude/uploads/649a983f-cfbc-5dd2-96c8-ad35ad0448f9/18f5593c-Final_Fantasy_IX_Explained_-_Why_Live.sesx'
t=ET.parse(f).getroot(); sess=t.find('session'); SR=int(sess.get('sampleRate')); N=int(sess.get('duration'))
files={fe.get('id'):fe.get('relativePath') for fe in t.iter('file')}
# report non-default params
for comp in t.iter('component'):
    if comp.get('powered')=='true' and comp.get('name') not in ('volume','Mute','StereoPanner'): print('powered effect', comp.get('name'))
for p in t.iter('parameter'):
    if p.get('name') in ('volume','static gain') and float(p.get('parameterValue'))!=1: print('vol',p.get('parameterValue'))
    if p.get('name') in ('mute','Pan') and float(p.get('parameterValue'))!=0: print(p.get('name'),p.get('parameterValue'))
mix=np.zeros((N,2),np.float32); clips=[]
for tr in sess.iter('audioTrack'):
    for c in tr.iter('audioClip'):
        src='zip/'+files[c.get('fileID')]
        a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',src,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).reshape(-1,2)
        si,so,st,en=(int(c.get(k)) for k in ('sourceInPoint','sourceOutPoint','startPoint','endPoint'))
        seg=a[si:so]; seg=seg[:en-st]
        mix[st:st+len(seg)]+=seg
        clips.append(dict(name=c.get('name'),file=files[c.get('fileID')],start=st/SR,end=en/SR))
print(json.dumps(clips,indent=0))
print('peak',float(np.abs(mix).max()))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s24le','ff9-vo-full.wav'],input=mix.tobytes())
json.dump(clips,open('clips.json','w'),indent=1)
