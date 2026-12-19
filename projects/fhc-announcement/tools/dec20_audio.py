"""Soundtrack for the 20 Dec announcement (Dec20 composition).

Reference audio (speech + background music) is kept wherever the old footage
plays. Under the new presenter's clip (no music of its own) the music is the
reference's own bed with the old speech subtracted (blockwise least-squares
FIR fit of ANNVID's clean speech, scratch files resid2_*.f32), so the music
keeps running. Layout in seconds of the new timeline:
  0      - 5.205  reference 0-5.205 (title music)
  5.205  - 12.105 music (ref 5.205-12.105, old speech removed) + clip 0-6.9
  12.105 - 136.47 reference 12.105-136.47
  136.47 - 149.78 music (ref 122.3-135.61, old speech removed) + clip 7.79-21.3 minus its black gap 17.7-17.9
  149.48 - end    reference 140.37-146.18 (end card), 0.3 s crossfade
usage: python3 -I dec20_audio.py SCRATCH_DIR OUT.wav
"""
import sys, wave
import numpy as np

S, OUT = sys.argv[1], sys.argv[2]
sr = 48000
f = lambda n: np.fromfile(f'{S}/{n}.f32', np.float32).reshape(-1, 2).astype(np.float64)
ref, clip = f('ref'), f('clip')
m1, m2 = f('resid2_5.705'), f('resid2_122.3')
i = lambda t: int(round(t * sr))
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()))

# speech level: clip speech matched to the reference's speech level
g = 10 ** ((db(ref[i(30):i(45)]) - db(np.concatenate([clip[i(0.2):i(6.6)], clip[i(7.9):i(16.4)], clip[i(18.4):i(21.1)]]))) / 20)
print('clip gain dB %.1f' % (20 * np.log10(g)))

END = 149.48 + (146.18 - 140.37)
out = np.zeros((i(END) + 10, 2))
def put(t, x, fade_in=0.0, fade_out=0.0):
    x = x.copy()
    if fade_in: n = i(fade_in); x[:n] *= np.linspace(0, 1, n)[:, None]
    if fade_out: n = i(fade_out); x[-n:] *= np.linspace(1, 0, n)[:, None]
    a = i(t); out[a:a + len(x)] += x[:len(out) - a]

X = 0.05  # short crossfade between the full mix and the music-only bed
put(0, ref[:i(5.205 + X)], fade_out=X)
bed1 = np.concatenate([ref[i(5.205):i(5.705)], m1[:i(12.105 + X - 5.705)]])
put(5.205, bed1, fade_in=X, fade_out=X)
put(5.205, g * clip[:i(6.9)], fade_out=0.02)
put(12.105, ref[i(12.105):i(136.47 + 0.3)], fade_in=X, fade_out=0.3)
bed2 = m2[:i(13.31 + 0.3)]
put(136.47, bed2, fade_in=0.3, fade_out=0.3)
put(136.47, g * clip[i(7.79):i(17.7)], fade_in=0.02, fade_out=0.02)
put(136.47 + 17.7 - 7.79, g * clip[i(17.9):i(21.3)], fade_in=0.02, fade_out=0.05)
put(149.48, ref[i(140.37):i(146.18)], fade_in=0.3)

peak = np.abs(out).max()
print('peak dBFS %.1f' % (20 * np.log10(peak)))
if peak > 0.97: out *= 0.97 / peak
pcm = (np.clip(out, -1, 1) * 32767).astype('<i2')
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())
print('wrote', OUT, '%.2f s' % (len(out) / sr))
