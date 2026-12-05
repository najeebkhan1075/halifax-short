// Halifax timeline — adapted from the Vasa story.ts camera grammar.
// Shot boundaries RE-TIMED 2026-12-05 to voice/words.json (249 words,
// 68.365 s, 20 sentences, TTS speed 138, same estimated-timing method as
// Vasa/Hindenburg): cuts land on the last word of the outgoing sentence,
// 0-3 f before the next sentence where the crossfade allows.
// TOTAL 2051 f = 68.4 s at 30 fps.
// Beats (words.json sentence starts, seconds): hook 0-3.40, setting
// 3.40-12.01, collision 12.01-19.34, fire 19.34-28.29, snap (explosion)
// 28.29-33.88, deadpan 33.88-43.43, chain explanation 43.43-51.64,
// dominoes analogy 51.64-55.95, consequence 55.95-61.64, callback 61.64-68.36.
// Boundaries (f): 102, 360, 580, 848, 1016, 1302, 1549, 1678, 1849.
// Every visual reaction lands 0-3 frames before its word (LEAD in cast.ts).
export const FPS = 30;
export const TOTAL = 2051;
export const D0 = 6.0; // field / ground top (m)
export const PARK: V3 = [70, D0, -75]; // analogy lawn (kept from the bridge world)
export const BOOKS_AT: V3 = [74, D0, -68]; // dominoes-analogy spot: open lawn, clear of the swing frame, sand pit and park bushes
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- ship physics (tau = story time in seconds) ----------------
// The Mont-Blanc steams +x through the Halifax harbour channel (z = 0),
// from x = -60 toward the pier at x = -10, meeting the Imo coming the
// other way. Kept names from the Vasa template so world.ts / cast.ts
// contracts survive the rename:
//   shipX = horizontal position, heelDeg = list angle after the scrape,
//   sinkY = how far the ship has settled / drifted, pitchDeg = bow lift
//   as the fire takes hold.
export const SHIP_LEN = 60, DECK_Y = 8, MAST_H = 40, SHIP_Z = 0;
export const SNAP = 28.29, DROP0 = 19.34, DROP1 = 28.29; // snap (explosion) / benzol fire appears / ship gone
export const shipX = (tau: number) => lin([[-10, -60], [12.0, -60], [24.4, -25], [28.29, -10], [70, -10]], tau);
export const imoX = (tau: number) => 70 - tau * 6.4; // Imo steams -x from the right, meets the Mont-Blanc near x -42 at the scrape (17.16 s)
export const heelDeg = (tau: number) =>
  lin([[0, 0], [17.16, 0], [19.34, 4], [24.41, 8], [28.29, 0], [70, 0]], tau);
// heel keyed to words.json: scrape at 17.16 s, fire at 19.34 s, list grows
// as the burning ship drifts to the pier 24.41 s, gone at the explosion 28.29 s.
export const sinkY = (tau: number) => 6 * smooth((tau - 19.34) / 8.95); // ship settles as the fire grows (19.34 s -> 28.29 s)
export const pitchDeg = (tau: number) => 3 * smooth((tau - 19.34) / 8.95); // bow lifts slightly with the fire
export type ShipPose = { x: number; heel: number; sink: number; pitch: number };
export const shipAt = (tau: number): ShipPose => ({
  x: shipX(tau), heel: (heelDeg(tau) * Math.PI) / 180, sink: sinkY(tau), pitch: (pitchDeg(tau) * Math.PI) / 180,
});
// Fire front: 0 = no fire, 1 = whole deck burning (19.34 s -> 28.29 s).
export const fireAt = (tau: number) => smooth((tau - DROP0) / (DROP1 - DROP0));
// Explosion: 0 before the blast, 1 after (28.29 s); blast wave follows.
export const blastAt = (tau: number) => smooth((tau - SNAP) / 1.5);

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd = "shore" | "crew" | "water" | "bank" | "tourists" | "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; towns?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 102, light: "day", crowd: "shore", tau: (t) => 28.29 + t * 0.4, towns: true }, // hook: flash-forward, fireball over the harbour (tau 28.29: the explosion)
  { id: 2, a: 102, b: 360, light: "day", crowd: "shore", tau: (t) => t, towns: true },   // setting: Halifax harbour 1917, Mont-Blanc in the channel
  { id: 3, a: 360, b: 580, light: "day", crowd: "crew", tau: (t) => t },                  // collision: Mont-Blanc meets Imo, they scrape, slow as walking
  { id: 4, a: 580, b: 848, light: "day", crowd: "crew", tau: (t) => t },                  // fire: benzol alight, crew rows away, ship drifts to the pier, crowd watches
  { id: 5, a: 848, b: 1016, light: "day", crowd: "crew", tau: (t) => t },                 // snap: the explosion — biggest human-made blast ever seen
  { id: 6, a: 1016, b: 1302, light: "day", crowd: "water", tau: (t) => t },               // deadpan: aftermath, dispatcher at his telegraph, train stopped
  { id: 7, a: 1302, b: 1549, light: "day", crowd: "water", tau: (t) => t },               // explanation: the chain — benzol, picric acid, TNT
  { id: 8, a: 1549, b: 1678, light: "golden", crowd: "none", tau: (t) => t },             // dominoes analogy: a row of dominoes in the park
  { id: 9, a: 1678, b: 1849, light: "day", crowd: "bank", tau: (t) => t },                // consequence: red flag on explosive cargo, kept from crowded harbours
  { id: 10, a: 1849, b: TOTAL, light: "golden", crowd: "tourists", tau: (t) => t, towns: true }, // callback: Boston's Christmas tree from Nova Scotia
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 2: 8, 6: 6, 8: 8, 9: 8, 10: 8 };
export const FLASH_AT = 102;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

/** world.ts / cast.ts read this per shot+frame (kept name BridgeState so the
 *  template's world/cast contracts survive the rename). */
export type BridgeState = ShipPose & { sunk: boolean };
export const bridgeState = (id: number, t: number): BridgeState => {
  const tau = SHOTS[id - 1].tau(t);
  const p = shipAt(tau);
  if (id === 10) return { x: -10, heel: 0, sink: 0, pitch: 0, sunk: false }; // callback: harbour in a golden sky, tree going to Boston
  if (id === 8 || id === 9) return { x: -10, heel: 0, sink: 32, pitch: 0, sunk: true }; // park / harbour office: ship off-screen, wrecked
  return { ...p, sunk: tau >= DROP1 };
};
export const halifaxState = bridgeState;

// ---------------- camera ----------------
// Same grammar as the bridge template: smootherstep glides 18-40 f, cuts on big
// jumps, holds creep (push-in 0.15-0.35 %/f, ~0.6 %/f punch), rolls 4-4.6 deg,
// impact kicks decaying over 7 f. Airship position is tracked via shipAt(tau).
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const SX = (id: number, f: number) => shipAt(SHOTS[id - 1].tau(T(f))).x;
const SY = (id: number, f: number) => 10 - shipAt(SHOTS[id - 1].tau(T(f))).sink; // ship rides the water (deck ~10 m)
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });

// shot 1 (hook, flash-forward explosion): wide 3/4 of the burning ship, fireball over the harbour
const S1a = (f: number) => dolly([-70, 30, -50], [-10, 25, 0], pushK(f, 0, 0.0025), { fov: 44 });
const S1b = (f: number) => dolly([-78, 28, -56], [-10, 22, 0], pushK(f, 40, 0.001), { fov: 40, roll: -0.04 });
// shot 2 (Halifax harbour aerial): zoom pushes over the water, Mont-Blanc coming in below
const S2a = (f: number) => zoom([28, 30, -48], [-30, 20, 0], 44, pushK(f, 102, 0.002));
const S2b = (f: number) => zoom([16, 24, -40], [-28, 22, 0], 42, pushK(f, 200, 0.002));
const S2c = (f: number) => zoom([6, 20, -32], [-24, 24, 0], 40, pushK(f, 280, 0.0015, 0.006, 35));
// shot 3 (collision CU): higher and further back than the Vasa grammar —
// a sail-less freighter's hull alone fills a low close frame with brown
// (f500 still, 2026-12-05). Aim at the MIDPOINT between the two ships so
// both hulls read in depth (Mont-Blanc in front, Imo behind), with the
// masts above them. Aim at local x -12 on the Mont-Blanc: the funnel sits
// at local x +4 and landed dead-centre in frame as a black slab when the
// look point was x+4 (still2 f500, 2026-12-05).
const S3a = (f: number) => { const mx = (SX(3, f) + imoX(T(f))) / 2; return dolly([mx - 24, 24, -46], [mx, 10, -4], pushK(f, 360, 0.0025), { fov: 44 }); };
const S3b = (f: number) => { const mx = (SX(3, f) + imoX(T(f))) / 2; return dolly([mx - 16, 20, -34], [mx, 10, -4], pushK(f, 470, 0.002), { fov: 42 }); };
// shot 4 (fire on deck): side view, closer as the fire spreads and the crew rows away.
// Aim at the burning benzol barrels (local x -16..-6), NOT at the ship's
// centre: the funnel at local x +4 would sit dead-centre as a black slab.
const S4a = (f: number) => { const x = SX(4, f); return dolly([x - 26, 20, -28], [x - 10, 14, 0], pushK(f, 580, 0.002)); };
const S4b = (f: number) => { const x = SX(4, f); return dolly([x - 18, 16, -20], [x - 10, 13, 0], pushK(f, 680, 0.0015, 0.006, 30), { fov: 38, roll: -0.035 }); };
// shot 5 (explosion): pulled well back — the fireball must read as a ball
// over the harbour, not swallow the camera (still2 f900 was a flat orange
// wash: camera 27 m away, ball radius 20 m). Roll as the blast wave hits.
const S5a = (f: number) => { const x = SX(5, f); return dolly([x - 38, 26, -40], [x, 14, 0], pushK(f, 848, 0.002), { fov: 40 }); };
const S5b = (f: number) => { const x = SX(5, f); return dolly([x - 24, 16, -26], [x, 12, 0], pushK(f, 920, 0.002), { fov: 36, roll: 0.04 }); };
// shot 6 (aftermath): aerial down to ground level, flattened harbour
const S6a = (f: number) => { const x = SX(6, f); return dolly([x - 16, 30, -36], [x, 8, 0], pushK(f, 1016, 0.0025), { fov: 42 }); };
const S6b = (f: number) => { const x = SX(6, f); return dolly([x - 20, 3, -26], [x, 4, 0], pushK(f, 1120, 0.002), { fov: 44, roll: -0.04 }); };
// shot 7 (chain explanation): low, at face height of the people walking away
const S7a = (f: number) => { const x = SX(7, f); return dolly([x - 20, 4, -26], [x, 6, 0], pushK(f, 1302, 0.0018), { fov: 40, roll: -0.03 }); };
const S7b = (f: number) => { const x = SX(7, f); return dolly([x - 15, 3.5, -20], [x, 6.5, 0], pushK(f, 1420, 0.0018), { fov: 37, roll: 0.04 }); };
// shot 8 (dominoes analogy): park, kid with dominoes — same lawn as the bridge swing
const S8a = (f: number) => dolly([BOOKS_AT[0] + 0.55, D0 + 1.4, BOOKS_AT[2] - 5.5], [BOOKS_AT[0] + 0.55, D0 + 1.75, BOOKS_AT[2]], pushK(f, 1549, 0.001), { fov: 40 });
const S8b = (f: number) => dolly([BOOKS_AT[0] - 1.2, D0 + 1.7, BOOKS_AT[2] - 6.5], [BOOKS_AT[0] + 0.4, D0 + 1.95, BOOKS_AT[2]], pushK(f, 1600, 0.0015), { fov: 42 });
// shot 9 (consequence): dazed crew on the pier, then the officer at the sign
const S9a = (f: number) => dolly([-4.7, D0 + 1.5, -40.4], [-4.6, D0 + 0.85, -33], pushK(f, 1678, 0.002), { fov: 42 });
const S9b = (f: number) => zoom([1.3, D0 + 1.6, -36.6], [2.9, D0 + 1.3, -31.2], 42, pushK(f, 1780, 0.0025, 0.004, 24));
// shot 10 (callback, golden): wide over the harbour, a Christmas tree going to Boston
const S10a = (f: number) => zoom([30, 20, -48], [-10, 25, 0], 40, pushK(f, 1849, 0.0016));
const S10b = (f: number) => dolly([-2, D0 + 4, -42], [-10, 25, 0], pushK(f, 1980, 0.0025), { fov: 40 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 40, dur: 37, s: S1b },
  ],
  2: [
    { f: 102, s: S2a },
    { f: 200, dur: 18, s: S2b },
    { f: 280, dur: 18, s: S2c },
  ],
  3: [
    { f: 360, s: S3a },
    { f: 470, dur: 30, s: S3b },
  ],
  4: [
    { f: 580, s: S4a },
    { f: 680, dur: 20, s: S4b },
    { f: 700, dur: 20, s: rolled(S4b, 0.035) },
  ],
  5: [
    { f: 848, s: S5a },
    { f: 920, dur: 18, s: S5b },
  ],
  6: [
    { f: 1016, s: S6a },
    { f: 1120, cut: true, s: S6b },
  ],
  7: [
    { f: 1302, s: S7a },
    { f: 1420, dur: 18, s: S7b },
  ],
  8: [
    { f: 1549, s: S8a },
    { f: 1600, dur: 28, s: S8b },
  ],
  9: [
    { f: 1678, s: S9a },
    { f: 1780, cut: true, s: S9b },
  ],
  10: [
    { f: 1849, s: S10a },
    { f: 1980, cut: true, s: S10b },
  ],
};

// impact kicks: scrape + fire + explosion + blast wave; flip sign
// every frame, decay over 7 f. Times in story seconds from words.json:
// scrape "together," 17.16, fire "alight." 19.34, explosion "seen." 28.29,
// wave after the blast ~32.0.
const KICKS: [number, number][] = [[17.16, 0.6], [19.34, 0.8], [28.29, 1.6], [32.0, 0.8]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field + foreground framing ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const shipEyes = (id: number) => (f: number): V3 => [SX(id, f), SY(id, f), 0];
export const DOF: Dof[] = [
  { f: 0, cInf: 10, focus: shipEyes(1) },
  { f: 40, dur: 37, cInf: 10, focus: shipEyes(1) },
  { f: 102, cInf: 0 }, // Halifax harbour (establishing)
  { f: 360, cInf: 14, focus: shipEyes(3) }, // collision / ships CU
  { f: 580, cInf: 10, focus: shipEyes(4) },
  { f: 848, cInf: 0 }, // explosion: wide, kept readable
  { f: 1016, cInf: 16, focus: (f) => [SX(6, f), 6, 0] }, // aftermath, people on the pier
  { f: 1302, cInf: 12, focus: (f) => [SX(7, f), 6, 0] }, // chain explanation
  { f: 1549, cInf: 7 }, // dominoes: focus = look (kid + dominoes)
  { f: 1678, cInf: 8 }, // pier, dazed crew
  { f: 1780, cInf: 12, focus: () => [3.35, D0 + 1.6, -31.55] }, // officer at the sign
  { f: 1849, cInf: 0 }, // callback wide, kept sharp
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  { a: 1016, b: 1120, kit: "cart", pos: [-3.8, D0, -38.0], s: 0.85, yaw: 0.6 },
];
