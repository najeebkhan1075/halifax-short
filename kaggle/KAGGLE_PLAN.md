# Halifax — Kaggle render plan (PREPARED ONLY — nothing created on Kaggle)

## Status
- Kaggle account: user signed in with Google, display name **Najeebkkk**,
  home page shows "Welcome, Najeebkkk!" (2026-12-05). No Kaggle API token
  was given to the agent; no notebook was created, nothing was uploaded.
- Project: `~/workspace/halifax-short/` — voice, words.json, shot plan,
  resilient render scripts are DONE (see NOTES.md). Two blockers remain
  before ANY render (local or Kaggle): audio mix + harbour world.
- GitHub owner for the project source (if cloning): **najeebkhan1075**.
  Halifax has NO GitHub repo yet (Hindenburg is the GitHub one).

## Kaggle free tier (from the 2026-12-05 research)
- **2× T4 GPU (16 GB each), 4 CPU, ~29 GB RAM, 20 GB saved disk.**
- **~30 GPU-hours/week**, resets Saturday 00:00 UTC.
- **12 h max per session**, interactive idle timeout ~20 min.
- **Save & Run All** runs the notebook in the background after the
  browser closes — this is the Kaggle way to run a long render.
- Phone verification required (already done at sign-in). No card needed.
- GPU is **not guaranteed** on every session; it can queue or be withheld
  after heavy use. A session can be cut off mid-render.

## How the project gets onto Kaggle (do this first)
Option A (recommended): push `halifax-short/` to a **public GitHub repo**
`najeebkhan1075/halifax-short` (same pattern as Hindenburg), then the
notebook `git clone`s it. One source of truth, no re-upload on every change.
Option B (fallback): upload the folder as a Kaggle Dataset and attach it
to the notebook as `/kaggle/input/halifax-short`. Re-upload on every change.
Do NOT use a private GitHub repo for this — Kaggle would need a token.

## Notebook — `kaggle/notebook.ipynb` (skeleton, NOT created on Kaggle)
Open Kaggle → + New Notebook → enable **Internet** in notebook settings
→ enable **GPU** (accelerator: GPU T4 x2) → paste the cells from
`notebook.ipynb` → **Save & Run All**. Do NOT run it interactively
cell-by-cell for hours; Save & Run All is the background mode.

What the cells do, in order:
1. **Check the box**: `nvidia-smi`, CPU/RAM, disk, GPU count.
2. **Install Node 20 + Chrome**: nodesource Node 20, `npm ci` in the
   project, `npx remotion browser ensure` (Chrome Headless Shell).
3. **Verify the GPU is really used**: `npx remotion gpu` and the Chrome
   renderer string. If it says SwiftShader, the GPU is NOT engaged —
   stop, do not burn quota on a CPU-speed render. This is the single
   most important check: a silent SwiftShader fallback is the known
   failure mode (Remotion docs).
4. **Bundle**: `node scripts/bundle-only.mjs` (writes SERVE_URL).
5. **Render in 50-frame chunks**: `render-frames.mjs` writes one JPEG
   per frame to `/kaggle/working/frames/cNN/` as soon as it renders,
   `progress.json` after every ≤10-frame batch. Only missing frames
   are rendered — a restart resumes from the last saved frame.
   42 chunks × 50 frames = 2051 frames (last chunk 1 frame).
6. **Encode + stitch**: ffmpeg each chunk's frames to a CRF 16 mp4,
   concat in frame order, mux `audio/mix.wav` with
   `-map 0:v:0 -map 1:a:0`, run `short_qa.py`.
7. **Output**: the final mp4 is a notebook output — download it from
   the notebook's Output panel. Also keep each chunk mp4 as it
   finishes, so a dead session still leaves finished chunks behind.

## Watchman on Kaggle (different from local — same job)
- There is NO 1-second watchdog process on Kaggle. The watchman here is:
  (a) `render-frames.mjs` itself — it never re-renders a saved frame;
  (b) `progress.json` after every batch — the notebook logs it, so a
  dead session's progress is visible; (c) Save & Run All — Kaggle
  retries/restarts the run; (d) the agent checks the notebook output
  and re-runs only the missing chunks.
- **Checkpoint caveat (honest):** frames in `/kaggle/working` are only
  kept as notebook output when a run finishes. If a session dies
  mid-render, those frames may NOT be there on the next session unless
  the previous run's output is attached as an input dataset. Mitigation:
  the whole GPU render is modelled at 1–3 h, well inside one 12 h
  session, so plan to finish in one session; encode + save each chunk
  mp4 as it completes (chunk mp4s are the durable unit, like Vasa's).

## Time estimates (modelled, UNTESTED — first run is a test)
- Kaggle GPU render: **~1–3 h if the T4 really engages** (3–10× per
  frame vs SwiftShader is the planning range, not a benchmark), **~4–5 h
  CPU-only** (4 CPU, ~30 s/frame). One render uses ~2–5 of the 30 weekly
  GPU-hours.
- Setup on Kaggle (Node/Chrome/bundle, first time): ~20–40 min.
- Total build: the two blockers (audio mix + harbour world + look
  checks) are the bulk of the work — like Vasa's ~10 h coordinator
  build. **Do NOT promise a finished video in 1–3 h total.**

## Risks (from the research)
- GPU not guaranteed / session cut off / 12 h cap — design is
  resumable chunks + per-frame save, never one long uncheckpointed run.
- Colab/Kaggle quotas are per person; **do NOT create multiple Kaggle
  accounts to multiply quota** — that is a ban risk.
- Kaggle notebooks are Jupyter, not Docker hosts: installing Node 20+,
  Chrome and getting `--gl=angle` onto the T4 is fiddly and may silently
  fall back to SwiftShader. Budget a **50-frame test** before committing
  the whole quota.
- Never assume one long session survives: chunks + frames are the
  durable units.
