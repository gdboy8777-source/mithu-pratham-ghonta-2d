#!/usr/bin/env python3
"""Procedural, license-free ambience + spot SFX track for the film (no samples, no AI audio).

Every sound is synthesised here from noise / sine partials with a fixed seed, so the track is deterministic and can be
rebuilt in CI. Placement comes from production/env_track.json (which set is on screen every 6 frames, its grade,
rain, bus) and a few story cues (school bell, page flips, pen on paper). The bed is kept LOW and is ducked further
under the narration so it never competes with the voice.

Usage: python3 scripts/make_sfx.py <narration.wav> <out.wav>
"""
import json
import sys
import wave

import numpy as np
from scipy.signal import butter, sosfilt, resample_poly

SR = 48000
FPS = 30
ROOT = __file__.rsplit('/scripts/', 1)[0]
rng = np.random.default_rng(20261201)


# ----------------------------------------------------------------------------------------------- helpers
def db(x):
    return 10 ** (x / 20)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, 'lowpass', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, 'highpass', fs=SR, output='sos'), x)


def rms(x):
    if len(x) > 4 * SR:  # chunked for long buffers (memory)
        acc = sum(float(np.sum(np.square(x[i:i + 4 * SR], dtype=np.float64))) for i in range(0, len(x), 4 * SR))
        return float(np.sqrt(acc / len(x)) + 1e-12)
    return float(np.sqrt(np.mean(x ** 2)) + 1e-12)


def norm(x, level_db):
    """scale a bed so its RMS sits at level_db (dBFS)."""
    return x / rms(x) * db(level_db)


def pink(n):
    X = np.fft.rfft(rng.standard_normal(n))
    f = np.arange(len(X))
    f[0] = 1
    return np.fft.irfft(X / np.sqrt(f), n)


def brown(n):
    return hp(np.cumsum(rng.standard_normal(n)), 20)


def env_ad(n, a, d):
    """attack/decay envelope in seconds."""
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4))


def place(buf, clip, at):
    at = int(at)
    if at >= len(buf) or at + len(clip) <= 0:
        return
    s = max(0, -at)
    e = min(len(clip), len(buf) - at)
    buf[at + s: at + e] += clip[s:e]


# ----------------------------------------------------------------------------------------------- beds (N samples)
def bed_room(n):
    return norm(lp(brown(n), 180), -50)


def bed_fan(n):
    t = np.arange(n) / SR
    x = bp(pink(n), 180, 1400) * (1 + 0.35 * np.sin(2 * np.pi * 2.3 * t))
    return norm(x, -47)


def bed_traffic(n, busy=1.0):
    x = norm(lp(brown(n), 380), -44) * busy
    # occasional passing vehicles (slow swells)
    t = 0
    while t < n:
        t += int(SR * rng.uniform(4, 9))
        L = int(SR * rng.uniform(2.5, 4.5))
        sw = lp(rng.standard_normal(L), rng.uniform(450, 900)) * np.hanning(L)
        place(x, norm(sw, -46) * busy, t)
    return x


def bed_crickets(n):
    x = np.zeros(n)
    for v in range(3):
        f0 = rng.uniform(4200, 5200)
        per = rng.uniform(0.55, 0.9)
        t = rng.uniform(0, per)
        while t * SR < n:
            for k in range(rng.integers(3, 5)):
                L = int(SR * 0.018)
                tt = np.arange(L) / SR
                place(x, np.sin(2 * np.pi * f0 * tt) * np.hanning(L), (t + k * 0.032) * SR)
            t += per * rng.uniform(0.9, 1.1)
    return norm(x, -47)


def bed_birds(n, density=1.0):
    x = np.zeros(n)
    t = rng.uniform(0.5, 2)
    while t * SR < n:
        f = rng.uniform(2600, 4600)
        for k in range(rng.integers(2, 5)):
            L = int(SR * rng.uniform(0.04, 0.09))
            tt = np.arange(L) / SR
            sweep = f * (1 + rng.uniform(-0.25, 0.25) * tt / tt[-1])
            ph = 2 * np.pi * np.cumsum(sweep) / SR
            place(x, np.sin(ph) * np.hanning(L), (t + k * rng.uniform(0.08, 0.14)) * SR)
        t += rng.uniform(1.8, 5.5) / density
    return norm(x, -48) if np.any(x) else x


def bed_rain(n, heavy=1.0):
    x = norm(lp(hp(pink(n), 500), 7000), -40 + 4 * (heavy - 1))
    # drops on tin / leaves
    k = int(n / SR * 25 * heavy)
    pos = rng.integers(0, n, k)
    d = np.zeros(n)
    d[pos] = rng.uniform(0.3, 1, k)
    x += norm(bp(d, 1800, 4200), -46 + 4 * (heavy - 1))
    return x


def bed_kettle(n):
    """low simmer: tiny damped bubbles + faint steam hiss."""
    x = np.zeros(n)
    k = int(n / SR * 12)
    L = int(SR * 0.03)
    tt = np.arange(L) / SR
    for p in rng.integers(0, max(1, n - L), k):
        f = rng.uniform(280, 800)
        place(x, np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.008), p)
    x = norm(x, -49) + norm(bp(rng.standard_normal(n), 3000, 6500), -56)
    return x


def clinks(n, every=(6, 12), level=-40):
    x = np.zeros(n)
    t = rng.uniform(1, 4)
    while t * SR < n:
        L = int(SR * 0.25)
        tt = np.arange(L) / SR
        c = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt / d) for f, d in [(2850, 0.08), (4120, 0.05), (6010, 0.03)])
        place(x, c / 3 * db(level), t * SR)
        t += rng.uniform(*every)
    return x


# ----------------------------------------------------------------------------------------------- spot effects
def school_bell(dur=3.2, level=-26, soft=False):
    """hand-rung brass bell: repeated strikes of inharmonic partials."""
    L = int(SR * (dur + 1.2))
    x = np.zeros(L)
    tt = np.arange(int(SR * 1.2)) / SR
    strike = sum(a * np.sin(2 * np.pi * 880 * r * tt) * np.exp(-tt / d) for r, a, d in [(1, 1, 0.55), (2.32, 0.6, 0.35), (4.25, 0.35, 0.2), (6.63, 0.2, 0.12)])
    t = 0.0
    i = 0
    while t < dur:
        place(x, strike * (0.8 + 0.2 * (i % 2)), t * SR)
        t += 0.24 + rng.uniform(-0.02, 0.02)
        i += 1
    if soft:
        x = lp(x, 2200)
    return x / np.max(np.abs(x)) * db(level)


def bus_pass(dur, level=-34, horn_at=None, brake_at=None):
    L = int(SR * dur)
    t = np.arange(L) / SR
    f0 = 42 + 6 * np.sin(2 * np.pi * 0.15 * t)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    eng = sum(np.sin(k * ph) / k for k in range(1, 7)) + 0.6 * lp(rng.standard_normal(L), 300)
    envl = np.minimum(1, np.minimum(t / 1.2, (dur - t) / 1.2))
    x = norm(eng, level) * envl
    if horn_at is not None:
        hl = int(SR * 0.55)
        ht = np.arange(hl) / SR
        horn = (np.sign(np.sin(2 * np.pi * 330 * ht)) + np.sign(np.sin(2 * np.pi * 415 * ht))) * env_ad(hl, 0.02, 0.4)
        place(x, lp(horn, 2500) / 2 * db(level + 6), horn_at * SR)
    if brake_at is not None:
        bl = int(SR * 0.9)
        place(x, norm(hp(rng.standard_normal(bl), 2500), level - 2) * env_ad(bl, 0.05, 0.4), brake_at * SR)
    return x


def page_flip(level=-32):
    L = int(SR * 0.22)
    return norm(bp(rng.standard_normal(L), 900, 5000), level) * env_ad(L, 0.03, 0.07)


def pen_scratch(dur, level=-42):
    L = int(SR * dur)
    t = np.arange(L) / SR
    am = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * rng.uniform(5, 8) * t + 3 * np.sin(2 * np.pi * 1.3 * t)))
    return norm(bp(rng.standard_normal(L), 2500, 7000), level) * am * np.minimum(1, np.minimum(t / 0.05, (dur - t) / 0.05))


def metal_clank(level=-34):
    L = int(SR * 0.5)
    tt = np.arange(L) / SR
    x = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt / d) for f, d in [(620, 0.12), (1480, 0.08), (2730, 0.05)])
    return x / np.max(np.abs(x)) * db(level)


# ----------------------------------------------------------------------------------------------- main
def main(narr_path, out_path):
    track = json.load(open(f'{ROOT}/production/env_track.json'))
    words = json.load(open(f'{ROOT}/production/word_frames.json'))
    dmap = {d['id']: d for d in json.load(open(f'{ROOT}/production/dialogue_map.json'))}
    total_frames = 26610
    N = int(total_frames / FPS * SR)

    # bed key per 6-frame sample: inserts inherit the last real environment (continuity)
    keys = []
    last = ('classroom', 'morning', False)
    for o in track:
        if o['env'] != 'insert':
            last = (o['env'], o['tod'], o['rain'])
        else:
            last = (last[0], last[1], o['rain'] or last[2])
        keys.append(last)

    def recipe(env, tod, rain):
        night = tod in ('night', 'dawn4')
        r = []
        if env in ('classroom', 'meeting'):
            r += [('room', 1), ('fan', 1)]
            if not rain and env == 'classroom':
                r += [('birds', 0.35)]
        elif env == 'stall':
            r += [('kettle', 1), ('clinks', 1)]
            r += [('traffic', 0.35 if night or tod == 'dawn' else 1.0)]
            if night:
                r += [('crickets', 0.8)]
        elif env == 'home':
            r += [('room', 1)]
            r += [('crickets', 1)] if night else [('birds', 0.5)]
        elif env == 'schoolext':
            r += [('birds', 1), ('traffic', 0.25)]
        elif env == 'bazaar':
            r += [('traffic', 1.0), ('clinks', 0.6)]
        if rain:
            r += [('rain', 1.0 if env in ('stall', 'schoolext', 'home') else 0.6)]
        return r

    # per-bed gain curves from the env track (6-frame steps), smoothed for 0.3 s cross-fades (float32 to save memory)
    BEDS = {'room': bed_room, 'fan': bed_fan, 'traffic': bed_traffic, 'crickets': bed_crickets,
            'birds': bed_birds, 'rain': bed_rain, 'kettle': bed_kettle, 'clinks': clinks}
    # gain per bed at the 6-frame sample centres; linear interpolation between them = ~0.2 s cross-fades
    tk = np.array([(o['g'] + 3) / FPS for o in track])
    gains = {}
    for name in BEDS:
        G = np.array([dict(recipe(*key)).get(name, 0) for key in keys], dtype=np.float32)
        if np.any(G):
            gains[name] = G
    # synthesise beds chunk by chunk (20 s + 1 s equal-power overlap) so memory stays small
    print('synth beds…', flush=True)
    mix = np.zeros(N, dtype=np.float32)
    C = 20 * SR
    OV = SR
    fin = np.sqrt(np.linspace(0, 1, OV)).astype(np.float32)
    for k0 in range(0, N, C):
        L = min(C + OV, N - k0)
        seg = np.zeros(L, dtype=np.float32)
        tt = (k0 + np.arange(L)) / SR
        for name, G in gains.items():
            gg = np.interp(tt, tk, G).astype(np.float32)
            if gg.max() > 0.001:
                seg += BEDS[name](L).astype(np.float32) * gg
        if k0 > 0:
            seg[:OV] *= fin[: min(OV, L)]
        if k0 + C < N and L > C:
            seg[C:] *= fin[::-1][: L - C]
        mix[k0:k0 + L] += seg
        print(f'  {k0 / SR:.0f}s', end='', flush=True)

    # ------------------------------------------------ spot effects
    sec = lambda f: f / FPS
    # buses (from the env track: bus present + moving)
    bus_runs = []
    cur = None
    for o in track:
        if o['bus']:
            if cur and o['g'] - cur[1] <= 6 and o['shot'] == cur[2]:
                cur[1] = o['g']
                cur[3].append(o['bus'][0])
            else:
                cur = [o['g'], o['g'], o['shot'], [o['bus'][0]]]
                bus_runs.append(cur)
    for g0, g1, shot, xs in bus_runs:
        d = max(2.0, sec(g1 - g0) + 1.0)
        moving = abs(xs[-1] - xs[0]) > 50
        stopped = moving and len(xs) > 4 and abs(xs[-1] - xs[-3]) < 5
        horn = 0.6 if shot in (20, 38) else None
        brake = None
        if stopped:
            k = next((i for i in range(2, len(xs)) if abs(xs[i] - xs[i - 1]) < 5), len(xs) - 1)
            brake = max(0.2, k * 6 / FPS - 0.4)
        place(mix, bus_pass(d, -36 if moving else -40, horn_at=horn, brake_at=brake), sec(g0) * SR)

    # school bell — SH98 "এখনো সকাল নয়টায় আমাগো স্কুলের ঘণ্টা বাজে" (s286 @24815) and the remembered bell in SH102 (s297 @25638)
    place(mix, school_bell(3.0, -27), sec(24815 + 8) * SR)
    place(mix, school_bell(2.2, -33, soft=True), sec(25638 + 4) * SR)
    # SH49 page flips (dB(D26)+10, then every 36 frames)
    p0 = dmap['D26']['end_frame'] + 10
    for k in (1, 2):
        place(mix, page_flip(), sec(p0 + 36 * k) * SR)
    # pen on paper: SH02 register (dur 171: 15%→70%), SH31 essay words W02 (419–435), SH80 register
    place(mix, pen_scratch(sec(171 * 0.55), -44), sec(298 + 171 * 0.15) * SR)
    for w in range(419, 436):
        a, b = words[w]
        place(mix, pen_scratch(max(0.15, sec(b - a)), -45), sec(a) * SR)
    s80 = dmap['D49']['end_frame'] + 16
    place(mix, pen_scratch(sec(20312 - 30 - s80), -44), sec(s80) * SR)
    # kettle set down (s180 @15743)
    place(mix, metal_clank(-36), sec(15743 + 12) * SR)

    # ------------------------------------------------ ducking under the narration
    with wave.open(narr_path) as w:
        nsr = w.getframerate()
        nch = w.getnchannels()
        raw = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
    if nch > 1:
        raw = raw.reshape(-1, nch).mean(1)
    hop = int(nsr * 0.02)
    m = len(raw) // hop
    e = np.sqrt(np.mean(raw[: m * hop].reshape(m, hop) ** 2, axis=1))
    speech_rms = np.percentile(e[e > 0.01], 60) if np.any(e > 0.01) else 0.1
    active = (e > speech_rms * 0.25).astype(float)
    # attack 60 ms / release 450 ms
    g = np.zeros(m)
    for i in range(m):
        prev = g[i - 1] if i else 0
        k = 0.33 if active[i] > prev else 0.044
        g[i] = prev + (active[i] - prev) * k
    duck = 1 - (1 - db(-6)) * g  # up to −6 dB extra under the voice
    tc = (np.arange(m) + 0.5) * 0.02
    for k0 in range(0, N, 10 * SR):
        k1 = min(N, k0 + 10 * SR)
        mix[k0:k1] *= np.interp(np.arange(k0, k1) / SR, tc, duck).astype(np.float32)

    # overall: bed sits ~26 dB under the speech level; hard safety limiter
    target = 20 * np.log10(speech_rms) - 28  # v1.3: 5 dB lower than v1.2 (user: "sfx volume ektu komao")
    cur_db = 20 * np.log10(rms(mix))
    mix *= db(target - cur_db)
    peak = np.max(np.abs(mix))
    if peak > db(-12):
        mix *= db(-12) / peak
    print(f'speech rms {20*np.log10(speech_rms):.1f} dBFS, sfx rms {20*np.log10(rms(mix)):.1f} dBFS, peak {20*np.log10(np.max(np.abs(mix))):.1f} dBFS')

    with wave.open(out_path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        for k0 in range(0, N, 10 * SR):
            w.writeframes(np.clip(mix[k0:k0 + 10 * SR] * 32767, -32768, 32767).astype(np.int16).tobytes())


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
