"""Render both Kokoro auctioneers in short, seekable groups of player calls.
Run beside the Kokoro v1.0 model and voices as for generate-bid-bank.py.
"""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import subprocess
import tempfile

import numpy as np
import onnxruntime as ort
import soundfile as sf
from kokoro_onnx import Kokoro

root = Path(__file__).resolve().parents[1]
src = (root / 'game.js').read_text()
def rows(key):
    return json.loads(src.split('const '+key+'=', 1)[1].split(';', 1)[0].replace(',\n]', '\n]'))

names = [r[3] for r in rows('ROSTER')] + [r[0] for r in rows('RETAINED')]
out = root / 'voice' / 'names'
out.mkdir(exist_ok=True)
size = 40
options = ort.SessionOptions()
options.intra_op_num_threads = 2
options.inter_op_num_threads = 1
engine = Kokoro.from_session(ort.InferenceSession('kokoro-v1.0.onnx', sess_options=options,
                             providers=['CPUExecutionProvider']), 'voices-v1.0.bin')
calls = ['Next up, {}.', 'Here comes {}.', 'Now bidding on {}.', 'Up next, {}.']
def render(job):
    style, voice, first = job
    key = style+'-'+str(first // size)
    segments, manifest, offset = [], {}, 0
    for i, name in enumerate(names[first:first + size], first):
        line = calls[i % len(calls)].format(name)
        pcm, rate = engine.create(line, voice=voice, speed=1.06, lang='en-gb', trim=True)
        pcm = np.asarray(pcm, dtype=np.float32)
        peak = np.max(np.abs(pcm))
        if not np.isfinite(peak) or peak < .01:
            raise ValueError(name)
        pcm *= min(.9 / peak, .11 / max(np.sqrt(np.mean(pcm**2)), .01))
        manifest[name] = [round(offset / rate, 6), round(len(pcm) / rate, 6)]
        gap = np.zeros(int(rate * .09), dtype=np.float32)
        segments.extend((pcm, gap))
        offset += len(pcm) + len(gap)
    with tempfile.TemporaryDirectory() as d:
        wav = Path(d) / 'speech.wav'
        sf.write(wav, np.concatenate(segments), rate)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-ac', '1', '-ar',
                        '24000', '-b:a', '40k', str(out / (key+'.mp3'))], check=True)
    (out / (key+'.json')).write_text(json.dumps(manifest, separators=(',', ':'))+'\n')
    print(key, len(manifest), round(offset / rate, 1), flush=True)

voices = [('matchday','bm_george'), ('radio','bf_emma')]
with ThreadPoolExecutor(3) as pool:
    list(pool.map(render, [(style, voice, i) for i in range(0, len(names), size) for style, voice in voices]))
(out / 'catalog.json').write_text(json.dumps(sorted(f.stem for f in out.glob('*.mp3')))+'\n')
