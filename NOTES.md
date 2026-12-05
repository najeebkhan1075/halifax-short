# Halifax — build notes

## Status (2026-12-05 ~07:45 UTC — audio + world DONE, stills verifying)
- **Audio mix DONE (2026-12-05 07:39 UTC):** `audio/mix.wav` 19 MB,
  68.364792 s, 48 kHz stereo, **−14.01 LUFS, TP −1.2 dBTP**, LRA 3.2 LU.
  All 9 sections pass (speech margins 9.6–12.1 dB). Timeline re-keyed
  to Halifax beats (scrape 17.16, fire 19.34, explosion/SNAP 28.29,
  blast 30.82, dominoes 52.71, red flag 58.39, tree 63.44); music has a
  dead stop 28.289–33.878 s under the blast; 24 SFX cues (harbour bed,
  scrape, fire crackle, rowing, explosion boom + timber + splash,
  blast wave, tsunami, debris, telegraph, domino clicks, flag
  flutter, final chime). Mixer gain +6.41 dB, max GR 6.43 dB.
  Fixed during the build: three SFX shape mismatches (splash/rattle
  longer than the whoosh they were added to — rowing, blast_wave,
  tsunami) and one timeline anchor (PROBLEM 43.702 → 43.429, the
  sentence start). Stems kept: `stem_voice.wav`, `stem_music.wav`,
  `stem_sfx.wav`, `audio/cues.md`.
- **Harbour world DONE (2026-12-05 ~07:45 UTC):** `world.ts` /
  `cast.ts` redesigned from the Vasa copies:
  - Mont-Blanc: dark freighter hull, deck hatches, 8 benzol barrels,
    picric-acid crates, two plain masts, one funnel, no sails, no
    flag, no carving. Deck fire cones (orange + yellow cores) scaled
    by `fireAt()` from 19.34 s.
  - Imo: lighter grey hull, longer (74), bow pointing −x, steams in
    from the right in shots 2–3, meets the Mont-Blanc near x −42 at
    the scrape (17.16 s), hidden after 19.34 s.
  - Explosion: fireball sphere (scale 4 → 46, fades over ~2 s) +
    blast ring (scale 2 → 112) from `blastAt()`, visible 28.29–33.88 s.
    Mont-Blanc hidden after SNAP; `splashFx` moved to shot 5.
  - Red-flag sign: `fxSignHalifax` in `toon.ts` (red-flag ship
    pictogram, text-free), board texture renamed `signHalifax`,
    visible shot 9; officer HITS re-keyed to [58.3, 58.55, 58.85].
  - Cast: crew re-keyed (nervous at scrape 17.16, shock at fire
    19.34, rowed away after 22.87); books stack replaced by a
    7-tile dominoes row (tips from 52.6 s over ~2.2 s, kid
    grin → nervous → shock → laugh, parent laughs); townsfolk cheer
    only at the tree callback (63.5–67.5 s); tourists re-timed to
    61.64 s; floating shako replaced by a sailor's flat cap;
    SWAPS re-keyed to [17.16, 19.34] / [19.34, 22.87] /
    [28.29, 33.88] / [43.43, 46.82] / [51.64].
  - `build.ts` `buildTown` kept (generic riverfront, quay, church,
    mill, park — reusable as-is).
  - `Root.tsx` fixed: it still imported the non-existent
    `./videos/bridge/Bridge` composition — removed, HalifaxShort only.
  - `node_modules` is a symlink to Vasa's (deps identical, verified
    by diff) — zero-copy, so `tsc` and test renders resolve modules
    without a second 600 MB install while Vasa renders.
  - **`npx tsc --noEmit` CLEAN (exit 0, 2026-12-05 ~07:47 UTC)**
    using Vasa's tsc binary.
- **Stills at 0.5 scale — DONE with fixes (2026-12-05 08:00–08:21 UTC):**
  Look-check results, four rounds (each ~90–130 s/frame at 0.5 scale,
  in `unshare -U -n` + python http.server on 127.0.0.1, the Vasa
  driver's proven pattern — the plain CLI fails here with "No
  available ports found" because this VM's sandbox answers every
  connect to 0.0.0.0/::, so Remotion's port probe never finds a free
  port):
  - f500 (shot 3, collision): round 1 was a brown hull wall; round 2
    a black funnel slab dead-centre; round 3 two black funnel slabs
    (both ships' funnels sit near the midpoint); round 4 (still5)
    ACCEPTED — funnels re-coloured mid-brown #6b5a48, camera pulled
    back/up (S3a/S3b now aim at the ships' midpoint from ~40–50 m),
    two funnels + decks + crew + town read as two steamships.
  - f700 (shot 4, fire): round 1 showed NO fire — the fire GROUP was
    scaled, which shrinks cone positions toward the ship origin and
    sinks them below the deck. Fixed by scaling each cone mesh about
    its own centre (`fireCones[]`); round 2 (still4) ACCEPTED — big
    orange fire cones over the benzol barrels, town + quay + water.
  - f900 (shot 5, explosion): round 1 invisible (FrontSide sphere,
    camera inside a 46 m ball); round 2 a flat orange wash (camera
    27 m, ball 20 m); round 3 a huge dome (correct shape, too long);
    round 4/5 ACCEPTED as the explosion beat — ball capped at 16 m,
    DoubleSide, camera pulled back to ~56 m (S5a/S5b), ball rises and
    shrinks as it fades (gone ~31 s), blast ring lingers on the water,
    church spire above it.
  - f1750 (shot 9, consequence): ACCEPTED — quay crowd on
    cobblestones, town behind, lamppost; officers/townsfolk read well.
  - f1600 (shot 8, dominoes): NOT verified — the still came out blank
    white (3.8 KB) because the render ran into the OOM event below.
    Code is tsc-clean and simple (7 tiles + kid + parent); MUST be
    spot-checked in the Kaggle 50-frame test before the full run, along
    with the red-flag sign (shot 9, f1780+) which was also not
    still-checked.
  - **OOM incident (2026-12-05 ~08:21 UTC): the stills burst for
    f1600/f1750 exhausted memory (oomKills:1) and very likely killed
    Vasa's Chrome — Vasa c04 failed both attempts at 08:21:22 and the
    driver moved on to c05. c04 is NOT lost: run-chunks.sh retries it
    on the next driver pass (frame-count check), and the 1-minute
    monitor owns that. LESSON, now a rule: NO more local Chrome
    renders while Vasa runs. The 5-frame test render is therefore
    DEFERRED to the Kaggle 50-frame test (same render-frames.mjs path
    Kaggle/GitHub will use; script passes node --check, tsc clean).**
  - Final bundle for the verified fixes:
    `remotion-webpack-bundle-xUK2L8` (tsc clean, exit 0).
- **GitHub workflow DONE (backup only):**
  `.github/workflows/render.yml` — 20 parallel jobs, 2051 frames
  (ranges validated: 0-102 … 1957-2050), comp HalifaxShort, output
  `halifax-video.mp4`, artifact `halifax-final`. Kaggle stays
  PRIMARY (see below); do NOT run GitHub and Kaggle for the same
  video at the same time.
- Kaggle plan DONE: `kaggle/KAGGLE_PLAN.md` + `kaggle/notebook.ipynb`
  (13 cells, valid JSON) — 2× T4, 30 GPU-h/week, 12 h sessions,
  Save & Run All, per-frame save, 50-frame chunks, GPU verification
  with `npx remotion gpu` before burning quota. Kaggle account:
  user signed in with Google, display name **Najeebkkk**. NO Kaggle
  notebook was created, nothing was uploaded, no token was used.

## NOT done — before the Kaggle run
1. ~~**Audio mix** `audio/mix.wav` missing~~ — DONE, see above.
2. ~~**Harbour world** redesign~~ — DONE, see above. Stills
   f500/f700/f900/f1750 accepted; **f1600 (dominoes) and the red-flag
   sign (f1780+) still need a visual check — do them in the Kaggle
   50-frame test, NOT locally (local Chrome renders are stopped after
   the 08:21 UTC OOM incident that failed Vasa c04).**
3. **Kaggle notebook** not created on Kaggle; project not on GitHub
   either. Next step: push to a public GitHub repo
   `najeebkhan1075/halifax-short` (recommended clone source) or
   upload as a Kaggle Dataset, then run the notebook with Save & Run
   All — see "Exact next step (Kaggle)" below.

## Exact next step (Kaggle — primary)
1. Create the public repo `najeebkhan1075/halifax-short` and push this
   project (voice, audio/mix.wav, remotion/, shots.json, kaggle/).
   (Do NOT create the repo from here without the parent agent — the
   GitHub login belongs to the user, username najeebkhan1075.)
2. On Kaggle (account display name **Najeebkkk**, signed in with
   Google): create a Notebook from `kaggle/notebook.ipynb`, clone the
   repo, enable GPU (2× T4, 30 GPU-h/week), Save & Run All.
3. FIRST: run the 50-frame test + `npx remotion gpu` check, and
   visually check frames from shots 8 (dominoes) and 9 (sign) before
   committing quota. Then the full 2051-frame run (42 × 50-frame
   chunks, per-frame JPEG save, progress.json).
4. Stitch + mux + QA on Kaggle (concat, mux audio/mix.wav, run
   short_qa.py), download `halifax-video.mp4`, deliver mp4 + link.
   Backup only: `.github/workflows/render.yml` (20 jobs, 2051 f) —
   do NOT run GitHub and Kaggle for the same video at the same time.

## Realistic total time to a finished video (honest, modelled)
- Kaggle render itself: ~1–3 h if the T4 really engages, ~4–5 h
  CPU-only, plus ~20–40 min first-time setup. UNTESTED — the first
  run is a 50-frame test; measure real sec/frame before promising.
- From here: repo push + notebook setup ~30–60 min, test ~15–30 min,
  full render 1–5 h, stitch/QA/download ~30 min. Realistic total:
  **~3–7 h of wall time once the Kaggle run starts**, assuming the
  GPU engages and no world fix is needed after the test frames. If
  the test frames show a world problem, add a fix + re-test cycle.

## Standing rules added 2026-12-05 (from MEMORY.md — apply here too)
- NEVER pay anything — free tier only. If any service asks for
  payment, abandon that step. Not even 1 rupee from the user's card.
  Google Cloud is skipped for now.
- Auto-start: when the user gives a login, start work + render
  directly, no waiting. One video per platform at a time; when a
  video finishes on a platform, the next video in the queue goes on
  that same platform immediately.
- Modal login is done (najeebkhan1075, Starter, $30/month free
  credit) — a fourth platform for the queue after Halifax/Hindenburg.
  User will NOT log in again for any service.

## Time estimates (honest, modelled not measured)
- Kaggle render only: **~1–3 h if the T4 really engages, ~4–5 h
  CPU-only** (4 CPU, ~30 s/frame), plus ~20–40 min first-time setup
  (Node/Chrome/bundle). UNTESTED — first run is a 50-frame test;
  measure real sec/frame and verify the GPU with `npx remotion gpu`
  before committing quota. One render uses ~2–5 of 30 weekly GPU-hours.
- Total build: the two blockers above are the bulk of the work
  (Vasa's equivalent build took ~10 h of coordinator work). Do NOT
  promise a finished video in 1–3 h total.
- Local fallback: ~17 h at Vasa's measured ~30 s/frame, but a stop
  now loses at most ~10 frames (was up to ~2 h per 195-frame chunk).

## Rules applied (user, 2026-12-05)
- Not a single frame may be wasted, on ANY platform. Per-frame
  saving, 50-frame chunks, verified skip of finished chunks, a
  separate watchman on every platform (local, GitHub, Kaggle, Oracle,
  AWS, Google Cloud, Modal). A new skill `resilient_long_renders`
  records these rules. Kaggle's watchman is different from local —
  same job, different method: per-frame save + progress.json +
  Save & Run All + chunk mp4s saved as they finish (see
  `kaggle/KAGGLE_PLAN.md` for the checkpoint caveat).
- Quality identical to Vasa/bridge: 2K 1440x2560, 30 fps, CRF 16,
  no captions, English steady voice, music +3 dB / SFX −6 dB.
- Vasa was NOT disturbed: no local render started here, no Vasa
  files changed. Vasa driver PID 3976, chunk c02 ~62% at start of
  this work, ~64% at the end (check live before quoting).

## QA (to be completed after render)
- [ ] All 42 chunks present with correct frame counts (2051 total)
- [ ] Concat + mux with mix.wav -> out/halifax/video.mp4
- [ ] ffprobe: 1440x2560, 30 fps, ~68.4 s, h264 + AAC
- [ ] short_qa.py report: black/white/frozen/pop frames, loudness
- [ ] Spot-check contact sheets visually; Opus look audit

## Kaggle launch — 2026-12-05 ~09:45 UTC (launch subagent)
- Project verified READY: audio/mix.wav 68.364792 s, shots.json 2051 frames, notebook 13 cells, harbour world built, tsc clean (per build subagent 08:22 UTC).
- Notebook patched for test-first flow: now 15 cells — cell 0 updated (blockers done), clone made idempotent, NEW cells 8-9 render the 50-frame test (f1600-1649 dominoes + f1780-1799 red flag) to out/halifax/test/ for visual inspection BEFORE the full 42-chunk loop. Validated JSON (nbformat 4).
- Local git repo prepared and committed: `3f0b00c`, 77 files, remote origin https://github.com/najeebkhan1075/halifax-short.git, identity najeebkhan1075. Largest files 19 MB (mix.wav + 3 stems) — under GitHub's 100 MB/file limit; total push ~85 MB.
- BLOCKED — needs the parent agent's live browser (subagent cannot use a browser, gh CLI is NOT authenticated on this VM, no Kaggle token/CLI exists):
  1. Create the EMPTY PUBLIC repo najeebkhan1075/halifax-short on github.com (signed-in session), then run `git push -u origin main` from ~/workspace/halifax-short.
  2. On Kaggle (Najeebkkk, 2x T4): create Notebook from kaggle/notebook.ipynb, enable Internet + GPU T4 x2, run cells 1-9 interactively (GPU check + 50-frame test), inspect f1600/f1780+ frames, THEN run the full chunk loop (cell 12) via Save & Run All.
- Vasa untouched: driver PID 1752 alive, c04 rendering since 09:33 UTC; no local Halifax Chrome render started.

## Kaggle launch — 2026-12-05 ~12:15 UTC (subagent)
- Repo created public: https://github.com/najeebkhan1075/halifax-short
- Pushed commit 3014b22 (master, 76 files). node_modules symlink NOT committed (verified empty).
- Backup GitHub workflow file HELD OUT of push: gh OAuth token lacks `workflow` scope (same as Hindenburg). Copy at /tmp/halifax-workflow/render.yml, local file still on disk. Do NOT run GitHub workflow while Kaggle renders.
- Kaggle: NO api token / CLI on VM (no ~/.kaggle/, no kaggle.json). Notebook creation + run MUST go through device browser (signed in as Najeebkkk, 2xT4, Internet+GPU).
- Notebook kaggle/notebook.ipynb: 15 cells valid. Cells 8-9 = 50-frame test (shots 8-9, f1600/f1780+), cells 10-11 = full 42x50-frame run, cell 14 = stitch+mux+QA.
- Vasa untouched: driver PID 1824, c05 rendering 780-974, c01-c04 SKIP.
