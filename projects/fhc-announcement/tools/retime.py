"""Rebuild the clean source footage on the reference edit's timeline.

ref time -> source time is piecewise linear (anchors measured by audio
cross-correlation); before the first anchor there is no footage (title intro),
after the source ends the last frame is held (end card).
usage: python3 -I retime.py SRC.mp4 OUT.mp4 DURATION_SECONDS
"""
import subprocess, sys
import numpy as np

SRC, OUT, DUR = sys.argv[1], sys.argv[2], float(sys.argv[3])
FPS = 30000 / 1001
W, H = 1920, 1080
# (ref seconds, source seconds)
ANCHORS = [(5.705, 0.0), (58.4, 58.4 - 5.705), (61.4, 61.4 - 5.81), (95.6, 95.6 - 5.81),
           (97.4, 97.4 - 6.14), (114.2, 114.2 - 6.14), (116.3, 116.3 - 6.81), (200.0, 200.0 - 6.81)]
xs, ys = zip(*ANCHORS)
SRC_LAST = 135.47

def ref_to_src(t):
    if t < xs[0]:
        return 0.0
    return min(float(np.interp(t, xs, ys)), SRC_LAST)

n_out = int(DUR * FPS)
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', SRC, '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'],
                       stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{W}x{H}',
                        '-r', '30000/1001', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16',
                        '-g', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
size = W * H * 3 // 2
cur_idx, cur = -1, None
for k in range(n_out):
    want = int(round(ref_to_src(k / FPS) * FPS))
    while cur_idx < want:
        buf = dec.stdout.read(size)
        if len(buf) < size:
            break  # source ended: hold last frame
        cur, cur_idx = buf, cur_idx + 1
    enc.stdin.write(cur)
enc.stdin.close(); enc.wait(); dec.kill()
print('done', n_out)
