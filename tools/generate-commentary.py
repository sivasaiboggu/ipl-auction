"""Render the bundled auctioneer clips from the local Kokoro ONNX checkpoint.
Run from the directory holding kokoro-v1.0.onnx and voices-v1.0.bin.
Install kokoro-onnx and soundfile; FFmpeg must be available.
"""
from pathlib import Path
import subprocess, tempfile, sys
import soundfile as sf
from kokoro_onnx import Kokoro
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
voice=sys.argv[2] if len(sys.argv)>2 else 'bm_george'
audio=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
phrases={
 'welcome':'Welcome to the auction. Paddles ready.',
 'going-once':'Going once.',
 'going-twice':'Going twice.',
 'sold':'Sold!',
 'pause':'We will take a short break.',
 'resume':'And we are back. Paddles up.',
 'preview':'The auctioneer is back on the mic.',
 'mayank-agarwal':'Next up, Mayank Agarwal. A batter from India. Seventy-five lakh rupees to open.',
 'ben-stokes':'Here comes Ben Stokes, an all-rounder from England. Two crore rupees to open.',
 'shai-hope':'Next up, Shai Hope, a wicketkeeper from the West Indies. Two crore rupees to open.',
 'rachin-ravindra':'Next up, Rachin Ravindra, an all-rounder from New Zealand. Two crore rupees to open.',
 'akash-deep':'Next up, Akash Deep. A fast bowler from India. One crore rupees to open.',
 'maheesh-theekshana':'Next up, Maheesh Theekshana, a spin bowler from Sri Lanka. One crore rupees to open.',
 'mujeeb-ur-rahman':'Next up, Mujeeb Ur Rahman. A spin bowler from Afghanistan. Two crore rupees to open.',
 'umesh-yadav':'Next up, Umesh Yadav. A fast bowler from India. One crore rupees to open.',
}
with tempfile.TemporaryDirectory() as d:
 for key,line in phrases.items():
  x,sr=audio.create(line,voice=voice,speed=(1.0 if voice=='bf_emma' else 1.03),lang='en-gb')
  tmp=Path(d)/'take.wav';sf.write(tmp,x,sr)
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(tmp),'-af','loudnorm=I=-17:LRA=7:TP=-1.5','-ac','1','-ar','24000','-b:a','48k',str(out/(key+'.mp3'))],check=True)
  print(key,round(len(x)/sr,2),flush=True)
