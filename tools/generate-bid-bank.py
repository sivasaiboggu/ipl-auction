"""Build the compact, local bid vocabulary. Run beside the Kokoro model and voices file."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess, tempfile, sys, json
import numpy as np
import soundfile as sf
import onnxruntime as ort
from kokoro_onnx import Kokoro

ONE=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen']
TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety']
TEAMS={'CSK':'Chennai Super Kings','MI':'Mumbai Indians','RCB':'Royal Challengers Bengaluru','KKR':'Kolkata Knight Riders','SRH':'Sunrisers Hyderabad','DC':'Delhi Capitals','PBKS':'Punjab Kings','RR':'Rajasthan Royals','GT':'Gujarat Titans','LSG':'Lucknow Super Giants'}
def number(n):
    if n<20:return ONE[n]
    return TENS[n//10]+('-'+ONE[n%10] if n%10 else '')
phrases={str(i):number(i) for i in list(range(1,20))+list(range(20,100,10))}
phrases.update({f'{i}L':number(i)+' lakh' for i in range(5,100,5)})
phrases.update({f'{i}C':number(i)+' crore' for i in range(1,21)})
phrases.update({'hundred':'one hundred','lakh':'lakh','crore':'crore','and':'and','sold':'Sold!'})
phrases.update({k:'with '+v for k,v in TEAMS.items()})
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
options=ort.SessionOptions();options.intra_op_num_threads=2;options.inter_op_num_threads=1
audio=Kokoro.from_session(ort.InferenceSession('kokoro-v1.0.onnx',sess_options=options,providers=['CPUExecutionProvider']),'voices-v1.0.bin')
def render(pair):
    tag,voice=pair;parts=[];cue={};offset=0
    for key,phrase in phrases.items():
        pcm,sr=audio.create(phrase,voice=voice,speed=1.09 if tag=='matchday' else 1.05,lang='en-gb',trim=True)
        pcm=np.asarray(pcm,dtype=np.float32)
        # Preserve soft consonants, remove only the quietest outer samples.
        peak=np.max(np.abs(pcm));active=np.flatnonzero(np.abs(pcm)>max(.002,peak*.013))
        if not len(active):raise ValueError('Silent phrase: '+phrase)
        pcm=pcm[max(0,active[0]-int(.026*sr)):min(len(pcm),active[-1]+int(.045*sr)+1)].copy()
        edge=max(2,int(.003*sr));ramp=np.linspace(0,1,edge);pcm[:edge]*=ramp;pcm[-edge:]*=ramp[::-1]
        gain=min(.83/max(np.max(np.abs(pcm)),.01),.105/max(np.sqrt(np.mean(pcm**2)),.01))
        pcm*=gain
        silence=np.zeros(int(sr*.032),np.float32)
        cue[key]=[round(offset/sr,6),round(len(pcm)/sr,6)]
        parts.extend((pcm,silence));offset+=len(pcm)+len(silence)
    with tempfile.TemporaryDirectory() as d:
        src=Path(d)/'phrases.wav';sf.write(src,np.concatenate(parts),sr)
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(src),'-ac','1','-ar','24000','-b:a','32k',str(out/(tag+'.mp3'))],check=True)
    (out/(tag+'.json')).write_text(json.dumps(cue,separators=(',',':'))+'\n')
    print(f'{tag}: {len(cue)} clips, {offset/sr:.1f}s',flush=True)
with ThreadPoolExecutor(max_workers=2) as pool:
    list(pool.map(render,[('matchday','bm_george'),('radio','bf_emma')]))
