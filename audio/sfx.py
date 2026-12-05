# Every sound effect + ambience bed of the Halifax short as a cue list timed to
# the narration (timeline.py / words.json), rendered into one stereo SFX stem.
# Levels follow the user's standard mix: each EVENT has a "naive" level (LU relative
# to the voice stem, measured as the event's max momentary loudness) and is placed
# SFX_DB = -6 dB under it; ambience BEDS (integrated loudness) are not reduced.
# All sounds are original, synthesized in numpy/scipy (sfx_gen.py).
import math
import numpy as np
from dsp import (SR, ns, tt, rng, dbg, lp, hp, bp, peq, shelf, pan, st, place, fades, widen, make_ir, convolve_st,
                 momentary_max, integrated, colored, smooth_noise, modal)
import sfx_gen as G
import timeline as T

N = ns(T.DUR)
SFX_DB = -6.0


class Cue:
    def __init__(self, t, name, desc, gen, naive, kind="event", p=0.0, extra=0.0, lpf=None, send=0.12, group=None, cut=None):
        self.t, self.name, self.desc, self.gen, self.naive = t, name, desc, gen, naive
        self.kind, self.p, self.extra, self.lpf, self.send, self.cut = kind, p, extra, lpf, send, cut
        self.group = group or name
        self.applied = naive + (SFX_DB if kind == "event" else 0.0) + extra
        self.measured = None


def _cut(gen, dur, fin, fout):
    def g():
        x, a = gen()
        return fades(x, fin, fout), a
    return g


def _env(gen, dur, fin, fout):
    return _cut(gen, dur, fin, fout)


def _harbour(dur, r):
    n = ns(dur)
    x = G.breeze(dur, r, 0.9, 0.15, 850)
    x += st(bp(colored(n, r, 0.8), 150, 1500, 1) * 0.5 * (0.8 + 0.2 * smooth_noise(n, r, 0.3)))  # harbour water lap
    x += pan(G.bird_chirps(dur, r, 0.4, "sparrow") * 0.07, 0.5)
    x += pan(G.bird_chirps(dur, r, 0.25, "sparrow") * 0.05, -0.6)
    x += pan(G.flag_flutter(dur, r) * 0.25, 0.3)
    return x


def _winter(dur, r):
    n = ns(dur)
    x = G.breeze(dur, r, 0.25, 0.05, 500)
    x += st(lp(colored(n, r, 1.0), 300, 1) * 0.12)          # quiet winter air, faint room tone
    return x


def _murmur(dur, r, voices, early=False):
    n = ns(dur)
    out = np.zeros((2, n))
    for v in range(voices):
        kind = r.uniform()
        base, scale = ((r.uniform(95, 140), r.uniform(0.95, 1.05)) if kind < 0.45 else
                       (r.uniform(175, 235), r.uniform(1.12, 1.2)) if kind < 0.85 else (r.uniform(260, 330), r.uniform(1.25, 1.35)))
        y = G.babble(dur, r, base, scale, r.uniform(3.6, 4.8), r.uniform(0.55, 0.8), fmax=3400)
        y = lp(y, r.uniform(2200, 3600), 1) * r.uniform(0.3, 1.0)
        out += pan(y, r.uniform(-0.85, 0.85))
    if early:
        for k in range(4):
            h = G.hurrah(r, r.uniform(110, 230), r.uniform(1.0, 1.18))
            place(out, pan(lp(h, 3000, 1) * 0.5, r.uniform(-0.8, 0.8)), r.uniform(0.2, 1.6))
    return fades(out, 0.25, 0.8)


def _groans(r, parts):
    out = np.zeros((2, ns(0.9)))
    for tm, kd, g in parts:
        o = G.oof(r, kd, base=r.uniform(90, 125), scale=r.uniform(0.95, 1.05))
        place(out, pan(o * g, r.uniform(-0.6, 0.6)), tm)
    return out


def _fire_crackle(dur, r):
    """benzol fire: crackling pops + low roar. Rattle bursts over a whoosh bed."""
    n = ns(dur)
    x = st(G.whoosh(dur, r, 0.5, 150, 900, 1.0, 0.2, 0.1) * 0.7)
    for k in range(int(dur * 14)):
        t0 = r.uniform(0, max(0.1, dur - 0.15))
        c = G.rattle(0.12, r, density=60.0, heavy=False) * r.uniform(0.2, 0.6)
        place(x, pan(c, r.uniform(-0.7, 0.7)), t0)
    return fades(x, 0.15, 0.4)


def _explosion(r):
    """the Halifax blast: deep modal boom + timber tear + huge whoosh + splash body.
    ~3.5 s long; the limiter and the music dropout leave it room."""
    n = ns(3.5)
    x = np.zeros((2, n))
    boom = modal(1.6, [(38, 1.0, 0.35), (62, 0.85, 0.28), (110, 0.5, 0.18), (190, 0.25, 0.1)], r)
    place(x, st(boom) * 1.4, 0.0)
    place(x, st(G.whoosh(2.6, r, 0.5, 120, 1400, 1.0, 0.15, 0.08) * 1.1), 0.05)
    place(x, st(np.pad(G.timber_tear(r, 0.9) * 1.0, (0, ns(3.5) - ns(0.9)))), 0.02)
    place(x, st(G.wood_crack(r) * 0.9), 0.12)
    for k, (p, g, dt) in enumerate([(0.0, 1.0, 0.35), (-0.55, 0.7, 0.4), (0.5, 0.65, 0.45)]):
        s = G.splash_big(r)
        place(x, pan(lp(s, 9000, 1) * g, p), dt)
    return fades(x, 0.005, 0.8)


def _blast_wave(r):
    """blast wave rolling over the city: long low whoosh + rattling windows."""
    x = st(G.whoosh(3.0, r, 0.45, 90, 700, 1.0, 0.2, 0.08) * 0.9)
    rat = G.rattle(2.6, r, density=22.0, heavy=True) * 0.35
    x += st(np.pad(rat, (0, ns(3.0) - len(rat))))
    return fades(x, 0.1, 0.6)


def _telegraph(r, clicks=14):
    """dispatcher at his key: rapid Morse-like clinks, ~1.8 s."""
    out = np.zeros((2, ns(1.8)))
    t = 0.05
    for k in range(clicks):
        d = 0.05 if k % 3 else 0.14
        c = G.clink(r, r.uniform(1800, 2400), 0.09) * r.uniform(0.5, 0.9)
        place(out, pan(c, r.uniform(-0.2, 0.2)), t)
        t += d + r.uniform(0.02, 0.06)
        if t > 1.65:
            break
    return out


def _domino_click(r, n=4):
    """dominoes falling in a row: four wooden clicks, each a little lower."""
    out = np.zeros((2, ns(1.4)))
    for k in range(n):
        c = G.clink(r, 1500 - k * 180, 0.12) * (0.9 - k * 0.12)
        place(out, pan(c, -0.3 + k * 0.2), k * 0.32)
    th = modal(0.3, [(95, 1.0, 0.09), (180, 0.6, 0.05)], r) * 0.8
    place(out, st(th), (n - 1) * 0.32)
    return out


def cues():
    C = []
    R = rng(1917)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append

    # ------------------------------------------------ ambience beds (not reduced by the -6 dB event rule)
    add(Cue(0.0, "amb_harbour", "Halifax harbour morning air: breeze, water lap, gulls, flags (hook-setting-action)",
            _cut(lambda: (_harbour(28.289, rng(1)), 0.0), 28.289, 0.4, 0.5), -30, "bed", send=0.0))
    add(Cue(T.WATER, "amb_water", "water after the blast: rush, flow, lapping, settling debris (snap + deadpan)",
            _env(lambda: (G.water_bed(T.PROBLEM - T.WATER, rng(41), 1.0, 0.9), 0.0), T.PROBLEM - T.WATER, 0.35, 0.4),
            -19, "bed", send=0.0))
    add(Cue(T.SLEPT, "amb_winter", "quiet winter air: still, faint room tone (Boston callback)",
            _cut(lambda: (_winter(T.DUR - T.SLEPT, rng(52)), 0.0), T.DUR - T.SLEPT, 0.5, 0.05), -29, "bed", send=0.0))

    # ------------------------------------------------ crowd (setting + fire watch)
    add(Cue(T.HOOK_END, "crowd_murmur", "Halifax crowd on the shore: murmur of ~22 voices watching the ships",
            lambda: (_murmur(8.5, rng(21), 22, early=False), 0.0), -10, lpf=3600, send=0.35))
    add(Cue(T.DRIFT, "crowd_watch", "crowd gathers to watch the burning ship: murmur rises, a few gasps",
            lambda: (_murmur(3.6, rng(23), 26, early=False), 0.0), -9, lpf=3600, send=0.35))

    # ------------------------------------------------ the meeting + scrape (action)
    add(Cue(T.MEET, "ships_pass", "two ships pass in the narrow channel: low hull groan + water wash",
            lambda: (G.whoosh(2.2, rng(15), 0.2, 200, 1200, 0.9, 0.25, 0.12)
                     + st(G.creak(2.2, rng(16), 60, 120, G.TIMBER, [(0, 0), (0.4, 1), (0.8, 0.7), (1, 0.3)], 0.2, 0.05) * 0.8), 0.0),
            -11, send=0.12))
    add(Cue(T.SCRAPE_SENT, "scrape", "hulls scrape together, slow as walking: metal scream + timber tear",
            lambda: (G.creak(2.2, rng(17), 140, 220, G.CHAIN, [(0, 0.2), (0.5, 1), (1, 0.6)], 0.25, 0.05)
                     + np.pad(G.timber_tear(rng(18), 0.8) * 0.8, (0, ns(2.2) - ns(0.8))), 0.0),
            -7, send=0.15))
    for tm in (18.3, 18.9):
        add(Cue(tm, "metal_tick", "stressed metal ticking as the hulls grind past each other",
                (lambda r=rr(): (G.clink(r, r.uniform(1400, 2200), 0.12), 0.0)), -13, send=0.08, group="metal_tick"))

    # ------------------------------------------------ fire (tension)
    add(Cue(T.FIRE, "fire_ignites", "sparks set the benzol alight: crackle catches, roar builds",
            lambda: (_fire_crackle(3.4, rng(19)), 0.0), -8, send=0.15))
    add(Cue(T.ROW, "rowing", "the crew rows away: oar splashes, water lap, hurried breathing room",
            lambda: (st(G.whoosh(1.5, rng(20), 0.15, 250, 1000, 0.8, 0.2, 0.12))
                     + st(G.splash_big(rng(21)) * 0.35)[:, :ns(1.5)], 0.0), -12, send=0.12))
    add(Cue(T.FIRE + 4.5, "fire_roar", "the fire grows out of control: full roar + crackle",
            lambda: (_fire_crackle(3.2, rng(22)), 0.0), -7, send=0.15))

    # ------------------------------------------------ the snap: explosion, blast wave, tsunami
    add(Cue(T.WATER, "explosion", "THE BLAST: deep boom, timber tear, whoosh, splash body — biggest human-made explosion ever",
            lambda: (_explosion(rng(28)), 0.0), -1, send=0.2))
    add(Cue(T.BLAST + 1.2, "blast_wave", "blast wave rolling over the city: low whoosh + rattling windows",
            lambda: (_blast_wave(rng(29)), 0.0), -5, send=0.15))
    add(Cue(T.TSUNAMI, "tsunami", "the sixty-foot tsunami presses into the city: great water rush + splash",
            lambda: (G.whoosh(2.4, rng(30), 0.4, 140, 900, 1.0, 0.1, 0.1)
                     + st(G.splash_big(rng(31)) * 0.8)[:, :ns(2.4)], 0.0), -4, send=0.2))
    add(Cue(T.DEBRIS, "debris_settle", "debris and water settling after the blast: soft splashes, bubbles",
            lambda: (G.bubbles(2.0, rng(32), 90, 300, 2400, (0.008, 0.035)) * 0.7, 0.0), -12, send=0.2))

    # ------------------------------------------------ deadpan: dispatcher + groans
    add(Cue(T.TELEGRAPH, "telegraph", "the dispatcher stays at his key: rapid Morse-like clinks warning the train",
            lambda: (_telegraph(rng(33)), 0.0), -11, p=0.25, send=0.2))
    add(Cue(T.TELEGRAPH + 2.2, "telegraph2", "the key keeps tapping as the express train is warned to stop",
            lambda: (_telegraph(rng(34)), 0.0), -13, p=0.25, send=0.2))
    add(Cue(T.UNLUCKY + 0.2, "groans", "quiet groans from the water on 'Unluckily...'",
            lambda: (_groans(rng(35), [(0.0, "ugh", 1.0), (0.15, "ow", 0.6)]), 0.0), -14, lpf=5000, send=0.2, group="groans"))

    # ------------------------------------------------ dominoes analogy
    for k, tm in enumerate([T.DOMINOES + 0.15, T.DOMINOES + 1.1, T.DOMINOES + 2.1]):
        add(Cue(tm, "domino_click", f"dominoes falling in a row {k + 1}/3: wooden clicks, each a little lower",
                (lambda r=rr(): (_domino_click(r), 0.0)), -9, p=0.15 if k % 2 else -0.15,
                send=0.1, group="domino_click"))

    # ------------------------------------------------ consequence: red flag
    add(Cue(T.RED, "flag_flutter", "a red flag is run up the mast: canvas flutter + soft whoosh",
            lambda: (G.flag_flutter(1.6, rng(58)) * 1.4 + G.whoosh(1.6, rng(59), 0.12, 300, 1800, 0.8, 0.2, 0.15), 0.0),
            -12, send=0.12))

    # ------------------------------------------------ Boston callback
    add(Cue(T.TREE + 0.3, "final_chime", "soft triangle chime on the Christmas-tree thank-you",
            lambda: (G.clink(rng(63), 2600, 0.5) * 0.7, 0.0), -12, p=0.3, send=0.25))
    return C


# ================================================================ render
def render(v_ref, on_event=None):
    """v_ref = integrated loudness of the voice stem (stereo). Returns (stereo stem, cue list with measured levels)."""
    C = cues()
    out = np.zeros((2, N))
    send = np.zeros(N)
    for c in C:
        x, anchor = c.gen()
        x = np.asarray(x, float)
        x = pan(x, c.p) if x.ndim == 1 else x
        if c.cut is not None:
            k = ns(c.cut - (c.t - anchor))
            if 0 < k < x.shape[1]:
                x = fades(x[:, :k], 0.0, 0.02)
        tgt = v_ref + c.applied
        cur = momentary_max(x) if c.kind == "event" else integrated(x)
        if np.isfinite(cur):
            x = x * dbg(tgt - cur)
        if c.lpf:
            x = lp(x, c.lpf, 1)
        c.measured = momentary_max(x) - v_ref if c.kind == "event" else integrated(x) - v_ref
        t0 = c.t - anchor
        place(out, x, t0)
        if on_event:
            on_event(c, x, t0)
        if c.send > 0:
            G._place_mono(send, c.send * x.mean(0), t0)
    harbour = make_ir(1.1, 77, pre=0.01, hf=1.6, early=[(0.09, 0.45, -0.5), (0.14, 0.3, 0.6), (0.23, 0.2, -0.2)])
    out += 0.55 * convolve_st(send, harbour)
    out = hp(out, 25, 2)
    end = ns(T.DUR - 0.12)
    out[:, end:] *= np.linspace(1, 0, N - end)[None, :] ** 2
    return out, C
