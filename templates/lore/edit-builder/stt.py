import numpy as np, subprocess, json
from faster_whisper import WhisperModel
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','ff9-vo-full.wav','-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32)
m=WhisperModel('small.en',device='cpu',compute_type='int8')
segs,_=m.transcribe(a,word_timestamps=True,beam_size=5,vad_filter=True,initial_prompt="Final Fantasy IX. Zidane, Vivi, Garnet, Dagger, Steiner, Freya, Quina, Eiko, Amarant, Beatrix, Kuja, Garland, Brahne, Necron, Gaia, Terra, Iifa Tree, Mist, Genomes, Tantalus, Baku, Madain Sari, Burmecia, Cleyra, Fratley, Mikoto, Quan, Qu, Bran Bal, Pandemonium, eidolon, Alexandria, Lindblum, Madeen.")
out=[]
for s in segs:
    out.append(dict(start=s.start,end=s.end,text=s.text,words=[dict(w=w.word,s=w.start,e=w.end) for w in s.words]))
json.dump(out,open('transcript.json','w'),indent=1)
open('transcript.txt','w').write('\n'.join(f"[{s['start']:7.2f}] {s['text'].strip()}" for s in out))
print(len(out))
