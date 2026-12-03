"""Procedural sound design for the BEN TV promo, synced to sound-events.json (frame grid).
Writes public/audio/soundtrack.wav (48 kHz, 16-bit stereo). Requires numpy only."""
import json, wave, os
import numpy as np

SR = 48000
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
cfg = json.load(open(os.path.join(root, 'sound-events.json')))
# events are on the design grid; the picture plays it at `speed`, so one design frame lasts 1/(fps*speed) s
FPS = cfg['fps'] * cfg.get('speed', 1.0)
N = int(round(cfg['design_frames'] / FPS * SR))
dry = np.zeros((N, 2))
wet_send = np.zeros((N, 2))
rng = np.random.default_rng(7)

def t2s(frame):
    return int(frame / FPS * SR)

def add(sig, start, gain=1.0, pan=0.0, send=0.35, bus=None):
    s = t2s(start)
    if s >= N:
        return
    sig = sig[: N - s]
    l = np.cos((pan + 1) * np.pi / 4)
    r = np.sin((pan + 1) * np.pi / 4)
    st = np.stack([sig * l * 1.414, sig * r * 1.414], axis=1) if sig.ndim == 1 else sig
    dry[s:s + len(sig)] += st * gain
    wet_send[s:s + len(sig)] += st * gain * send

def svf_bandpass(x, fc, q=1.2):
    """Time-varying state-variable band-pass; fc is an array (Hz)."""
    y = np.zeros_like(x)
    low = band = 0.0
    f = 2 * np.sin(np.pi * np.clip(fc, 20, SR / 6) / SR)
    damp = 1.0 / q
    for i in range(len(x)):
        high = x[i] - low - damp * band
        band += f[i] * high
        low += f[i] * band
        y[i] = band
    return y

def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y

def env_ad(n, attack, curve=4.0):
    t = np.linspace(0, 1, n)
    a = int(n * attack)
    e = np.ones(n)
    e[:a] = np.linspace(0, 1, a) ** 2
    e[a:] = np.exp(-curve * np.linspace(0, 1, n - a))
    return e

def drone(ev):
    n = t2s(ev['end']) - t2s(ev['start'])
    t = np.arange(n) / SR
    lfo = 0.5 + 0.5 * np.sin(2 * np.pi * 0.11 * t)
    sig = np.sin(2 * np.pi * 41 * t) * (0.7 + 0.3 * lfo) + 0.35 * np.sin(2 * np.pi * 61.7 * t + 1) * lfo
    sig += 0.12 * np.sin(2 * np.pi * 123.4 * t) * (1 - lfo)
    air = onepole_lp(rng.standard_normal(n) * 0.25, 300)
    sig += air
    fade = np.minimum(1, t / 2.5) * np.minimum(1, (t[-1] - t) / 1.2 + 1e-9)
    # swell towards the reveal
    swell = 1 + 0.6 * np.exp(-((t - ev.get('swell_at', 1124) / FPS + 0.4) ** 2) / 0.8)
    add(sig * fade * swell, ev['start'], ev['gain'], send=0.1)

def whoosh(ev):
    n = t2s(ev['end']) - t2s(ev['start'])
    x = rng.standard_normal(n)
    p = np.linspace(0, 1, n)
    fc = ev['f0'] * (ev['f1'] / ev['f0']) ** (p ** 1.3)
    y = svf_bandpass(x, fc, q=1.6)
    peak = 0.72
    e = np.where(p < peak, (p / peak) ** 2.2, np.exp(-6 * (p - peak) / (1 - peak)))
    y = y * e
    y /= np.max(np.abs(y)) + 1e-9
    # stereo motion
    pan = np.sin(np.pi * p) * 0.5 - 0.25
    st = np.stack([y * np.cos((pan + 1) * np.pi / 4), y * np.sin((pan + 1) * np.pi / 4)], axis=1) * 1.41
    add(st, ev['start'], ev['gain'] * 0.8, send=0.45)

def impact(ev):
    big = ev.get('big', False)
    dur = 2.6 if big else 1.3
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 34 + (95 if big else 80) * np.exp(-t * 9)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * (1.6 if big else 3.2))
    trans = onepole_lp(rng.standard_normal(n), 2500 if big else 1800) * np.exp(-t * 60) * 1.4
    sig = body + trans
    if big:
        sig += 0.25 * np.sin(2 * np.pi * 55 * t) * np.exp(-t * 0.9)
    add(np.tanh(sig * 1.4), ev['start'], ev['gain'] * 0.9, send=0.5)

def click(ev, soft=False):
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    sig = 0.9 * np.sin(2 * np.pi * (3100 if not soft else 2600) * t) * np.exp(-t * 320)
    sig += 0.6 * np.sin(2 * np.pi * 900 * t) * np.exp(-t * 120)
    sig += 0.3 * rng.standard_normal(n) * np.exp(-t * 900)
    add(sig, ev['start'], ev['gain'] * (0.5 if soft else 0.7), pan=rng.uniform(-0.3, 0.3), send=0.3)

def bell(ev):
    n = int(2.4 * SR)
    t = np.arange(n) / SR
    f0 = ev['freq']
    sig = np.sin(2 * np.pi * f0 * t) + 0.35 * np.sin(2 * np.pi * 2.0 * f0 * t) + 0.12 * np.sin(2 * np.pi * 3.01 * f0 * t)
    e = np.minimum(1, t / 0.015) * np.exp(-t * 2.0)
    add(sig * e, ev['start'], ev['gain'], pan=rng.uniform(-0.25, 0.25), send=0.7)

def shimmer(ev):
    dur = ev['dur']
    n = int((dur + 1.0) * SR)
    t = np.arange(n) / SR
    sig = np.zeros(n)
    for k, f in enumerate([1568, 2093, 2637, 3136, 3951]):
        sig += np.sin(2 * np.pi * f * t + k) * (0.5 + 0.5 * np.sin(2 * np.pi * (3 + k) * t))
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    add(sig * e / 5, ev['start'], ev['gain'], send=0.9)

def riser(ev):
    n = t2s(ev['end']) - t2s(ev['start'])
    p = np.linspace(0, 1, n)
    x = rng.standard_normal(n)
    y = svf_bandpass(x, 400 * (12 ** p), q=2.5)
    y /= np.max(np.abs(y)) + 1e-9
    f = 110 * (4 ** (p ** 1.5))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35 + np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * 0.15
    sig = (y * 0.8 + tone) * p ** 2.4
    add(sig, ev['start'], ev['gain'], send=0.5)

for ev in cfg['events']:
    k = ev['type']
    {'drone': drone, 'whoosh': whoosh, 'impact': impact, 'click': click, 'bell': bell,
     'shimmer': shimmer, 'riser': riser, 'tick': lambda e: click(e, soft=True)}[k](ev)

# reverb: stereo decaying-noise impulse response
ir_n = int(2.4 * SR)
tt = np.arange(ir_n) / SR
irs = []
for ch in range(2):
    ir = rng.standard_normal(ir_n) * np.exp(-tt * 2.6)
    ir = onepole_lp(ir, 5200)
    ir[: int(0.012 * SR)] = 0
    irs.append(ir / np.sqrt(np.sum(ir ** 2)))
L = N + ir_n
nfft = 1 << (L - 1).bit_length()
wet = np.zeros((N, 2))
for ch in range(2):
    w = np.fft.irfft(np.fft.rfft(wet_send[:, ch], nfft) * np.fft.rfft(irs[ch], nfft), nfft)[:N]
    wet[:, ch] = w
mix = dry + wet * 0.55
# master fade (matches the picture fade to black)
fade_start = t2s(cfg['fade_out'])
fade = np.ones(N)
fade[fade_start:] = np.cos(np.linspace(0, np.pi / 2, N - fade_start)) ** 2
mix *= fade[:, None]
mix = np.tanh(mix / (np.max(np.abs(mix)) + 1e-9) * 1.25)
mix = mix / np.max(np.abs(mix)) * 0.89  # ≈ -1 dBFS
out = os.path.join(root, 'public', 'audio', 'soundtrack.wav')
with wave.open(out, 'wb') as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote', out, f'{N / SR:.2f}s')
