# Halifax — voice notes

## Voice
- Voice: default (`avocado_v2:vdc_3756`, "Prudent Seed") — same voice as
  Vasa and Hindenburg, one steady tone, English.
- TTS: `/opt/hatch/bin/tts speak --voice default --format wav --speed 138`,
  script from `SCRIPT.md` used verbatim, numbers spelled out as spoken
  ("December sixth, nineteen seventeen", "nine oh four", "three thousand
  tonnes", "two thousand", "nine thousand").
- Speed: **138** (Vasa used 130 for 64.26 s; Hindenburg 135 for 69.08 s;
  138 gives 68.36 s for the 249-word script — inside the skill's 55–70 s
  range, 3.64 words/s).
- File: `voice/voice.wav` — 48 kHz, mono, 16-bit PCM, **68.365 s**,
  249 words, **3.64 words/s**. Raw TTS render kept as
  `voice_raw138.wav` (24 kHz).
- Exact spoken text: `voice/spoken_text.txt`. Script said 252 words;
  the spoken text counts 249 — words.json is built from spoken_text.txt,
  so it is internally exact.

## Word timings (`voice/words.json`)
- Method: **estimated timings, NOT real STT** (same as Vasa/Hindenburg —
  no Whisper model on this VM). `voice/make_words.py`: the script was
  re-synthesised sentence-by-sentence (20 sentences, same voice,
  speed 138), each sentence measured with ffprobe, words distributed
  inside each sentence proportional to (character length + 1) with
  0.04 s gaps between words.
- Cross-check: sentence durations summed to 74.310 s vs full voice
  68.365 s, so all timings were scaled by 0.9200 to sum **exactly**
  to 68.365 s. Sentence boundaries in `voice/sentences.json`.
- Verified: all 249 spoken-text words appear exactly once, in order;
  timings are monotonic; last word ends at 68.365 s.
- Honest caveat: within-sentence word boundaries are proportional
  estimates, not measured speech (±0.1–0.3 s). Sentence starts are the
  reliable anchors; SFX/music cues should be keyed to sentence starts.
  If exact per-word timing is ever needed, re-run with a real forced
  aligner/STT.

## Mix (`audio/mix.wav`) — NOT BUILT YET
- Build like Vasa (`~/workspace/vasa-short/audio/` scripts, adapted):
  original score + synthesised SFX, event table keyed to
  `voice/sentences.json` (scrape 17.16 s, fire 19.34 s, explosion
  28.29 s, blast wave ~32 s, dominoes analogy 51.64–55.95 s),
  music +3 dB, SFX −6 dB, voice unchanged, exactly 68.365 s, −14 LUFS.
