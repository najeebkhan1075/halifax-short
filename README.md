# Halifax — cartoon 3D short (2K vertical, Remotion + three.js)

Same cartoon-3D-short style and quality as the bridge video and Vasa:
2K 1440x2560, 30 fps, h264 CRF 16, no captions, English steady voice,
music +3 dB / SFX −6 dB. Story: the Halifax Explosion, 6 December 1917 —
Mont-Blanc vs Imo, ~2.9 kilotons of TNT, at least 1,782 killed, ~9,000
injured, ~60-ft tsunami. Script and facts: `SCRIPT.md`.

## Status (2026-12-05, prepared — NOT finished)

Ready:
- Script (approved queue item #10, after Vasa and Hindenburg), facts +
  sources, analogy (a row of dominoes).
- Voice: `voice/voice.wav` 68.365 s, 48 kHz mono, 249 words, 3.64 words/s,
  TTS speed 138, same voice as Vasa (`avocado_v2:vdc_3756`). Raw 24 kHz
  render kept as `voice_raw138.wav`.
- Word timings: `voice/words.json` (249 words, 20 sentences, estimated
  timings by sentence re-synthesis, same method as Vasa — see
  `voice/make_words.py`). Shot boundaries in `story.ts` / `shots.json`
  are re-timed to these sentence starts. TOTAL 2051 frames = 68.4 s.
- Shot plan: `remotion/src/videos/halifax/story.ts` (10 shots, ship
  physics, camera keys, DOF, kicks, `fireAt()` / `blastAt()`) and
  `shots.json`.
- Resilient render: `remotion/scripts/render-frames.mjs` (per-frame JPEGs,
  resume from last saved frame, ≤10-frame sub-batches) and
  `run-chunks-frames.sh` (42 × 50-frame chunks, verified skip of finished
  chunks — the Vasa ffprobe bug is fixed here).
- Kaggle plan: `kaggle/KAGGLE_PLAN.md` + `kaggle/notebook.ipynb`
  (13 cells) — 2× T4, 30 GPU-h/week, 12 h sessions, Save & Run All.
  Kaggle account signed in (display name Najeebkkk). NO notebook was
  created on Kaggle, nothing uploaded.

NOT ready — do NOT run the render until these two are done:
1. **Audio mix** `audio/mix.wav` does not exist. Build it the Vasa way:
   copy `~/workspace/vasa-short/audio/` scripts, adapt the event timeline
   to the Halifax sentences (`voice/sentences.json`), synthesise SFX +
   original score, mix music +3 dB / SFX −6 dB / voice unchanged to
   exactly 68.365 s, −14 LUFS. The stitch job and `mux_qa.sh` both fail
   loudly without it.
2. **Harbour world**: `remotion/src/videos/halifax/world.ts`,
   `build.ts`, `cast.ts` are still the Vasa ship/harbour copies. The
   coordinator build must redesign them: Mont-Blanc + Imo in a narrow
   channel, pier, crowd, explosion fireball + blast wave + tsunami,
   dominoes kid (shot 8), red-flag ship (shot 9), Boston tree
   (shot 10). Then: stills at 0.5 scale, look checks vs the bridge
   values, `npx tsc --noEmit` clean, a 5-frame test render.

## Kaggle — ready to run (after the two blockers)

Kaggle account: signed in with Google, display name **Najeebkkk**.
Read `kaggle/KAGGLE_PLAN.md` first. Short version:
1. Push this folder to a public GitHub repo `najeebkhan1075/halifax-short`
   (recommended clone source), or upload it as a Kaggle Dataset.
2. Kaggle → New Notebook → enable **Internet** + **GPU (T4 x2)** →
   paste the cells from `kaggle/notebook.ipynb` → **Save & Run All**.
3. First verify the GPU with `npx remotion gpu` — if it says
   SwiftShader, STOP, do not burn quota. Then run a **50-frame test**
   before the full render.
4. Download the final mp4 from the notebook's Output panel.

## Time — honest numbers

- Kaggle render itself (modelled, UNTESTED): **~1–3 h if the T4 really
  engages, ~4–5 h CPU-only**. One render uses ~2–5 of the 30 weekly
  GPU-hours. Setup on Kaggle adds ~20–40 min the first time.
- The render is NOT the whole video: the two blockers above (audio
  mix + harbour world + look checks) are the bulk of the remaining
  build, like the Vasa build was. Do NOT promise a finished video in
  1–3 h total.
- Local fallback (if Kaggle is not used): `run-chunks-frames.sh` with a
  bundle from `remotion/scripts/bundle-only.mjs`, launched as a
  systemd service — at Vasa's measured ~30 s/frame, 2051 frames is
  ~17 h locally, but a stop now loses at most ~10 frames.

## Local layout

- `SCRIPT.md` — facts, analogy, script, video rules
- `voice/` — voice.wav, words.json, sentences.json, spoken_text.txt
- `audio/` — mix.wav goes here (NOT built yet)
- `remotion/` — Remotion project (HalifaxShort, 1080x1920, 2051 f)
- `shots.json` — 10 shots + flash + xfades for QA
- `kaggle/` — KAGGLE_PLAN.md + notebook.ipynb (Kaggle render)
- `NOTES.md` — full build notes and status

Vasa is still rendering locally (PID 3976, chunk c02) — this project
was prepared without touching it: no local render was started here.
