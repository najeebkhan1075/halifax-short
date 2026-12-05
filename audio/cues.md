# Halifax - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,281,510 samples = 68.365 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-14.0 LUFS**, true peak **-1.2 dBTP**, LRA 3.2 LU, max momentary -8.3 LUFS, max short-term -12.0 LUFS
- Stems: voice -13.7 LUFS, music -24.4 LUFS, sfx -29.6 LUFS (voice gain +6.41 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.2 dBTP): max gain reduction 6.43 dB, active (>0.1 dB) on 17.35 % of samples, >0.5 dB on 8.69 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -14.0 LUFS
    Threshold: -24.2 LUFS
  Loudness range:
    LRA:         3.2 LU
    Threshold: -34.2 LUFS
    LRA low:   -15.9 LUFS
    LRA high:  -12.7 LUFS
  True peak:
    Peak:       -1.2 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| hook | 0.00-3.40 | -11.5 | -21.1 | -43.7 | -21.1 | 9.6 | 8.5 | 4.3 |
| setting | 3.40-12.01 | -13.3 | -23.8 | -30.6 | -23.0 | 9.7 | 8.8 | 4.2 |
| action | 12.01-19.34 | -13.3 | -23.3 | -35.3 | -24.3 | 11.0 | 12.7 | 7.2 |
| tension | 19.34-28.29 | -12.5 | -22.7 | -29.2 | -22.3 | 9.7 | 9.6 | 3.9 |
| snap+water (dropout) | 28.29-33.88 | -14.2 | -49.6 | -26.4 | -26.4 | 12.1 | 16.0 | 5.9 |
| masts | 33.88-43.43 | -14.7 | -26.7 | -30.4 | -25.2 | 10.5 | 9.6 | 5.6 |
| books | 43.43-55.95 | -13.9 | -25.4 | -30.5 | -25.1 | 11.2 | 10.5 | 3.7 |
| consequence | 55.95-61.64 | -15.4 | -25.9 | -37.3 | -25.8 | 10.4 | 11.9 | 5.4 |
| museum | 61.64-68.36 | -15.8 | -26.7 | -40.1 | -26.5 | 10.8 | 11.3 | 7.1 |

## Music map (original march, Bb major, 120 bpm: quarter note = footfall)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -9.5, setting -10.5, action -10.0, tension -10.0, masts -12.0, books -11.5, consequence -10.5, museum -11.0. Applied section gains (dB): hook -10.0, setting -8.1, action -7.7, tension -9.0, masts -9.4, books -8.5, consequence -9.3, museum -11.7, dropout -9.0.

Rides (music only, dB): 3.00-3.40 s -3.0, 27.50-28.20 s -4.0, 67.00-68.00 s -3.0 - so quiet sentence-final words stay on top and the band blooms in the gaps after them.

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | hook: theme A1-A2 tutti, 7 whistlers, tuba/after-beats/snare; snare fill 2.6-3.35 |
| 4.00 | 120 | setting: theme A1-A2 light (glock + fife, tuba on 1/3, horns on 2/4, light snare) |
| 8.00 | 240 | full band: theme A3-A4 (cymbal) under the two ships in the channel |
| 12.50 | 375 | action: theme A5-A6 light as Mont-Blanc meets Imo, then the scrape |
| 19.50 | 585 | tension: F7 pedal, tuba eighths, snare drive as the benzol catches fire |
| 23.50 | 705 | chromatic climb F7 - F#dim7 - Gm - G#dim7, glock ticking 16ths, snare roll crescendo |
| 28.29 | 849 | DEAD STOP on the explosion - music silent through the blast and the deadpan |
| 33.88 | 1016 | warm return: pad Bb - Eb/Bb - Bb - F7, soft low brass, vibes on 'Luckily, the crew warned...' |
| 44.00 | 1320 | chain: music-box theme A1-A4 over the benzol-picric-TNT chain |
| 52.50 | 1575 | music-box theme A5-A6 under the dominoes analogy |
| 56.50 | 1695 | consequence: march returns soft, 6 whistlers, theme A1-A2 under the red flag |
| 62.00 | 1860 | callback: relaxed swung version, laid-back vibes melody, walking pizzicato bass, brushes |
| 67.30 | 2019 | final Bb chord on the Christmas tree, rings out, faded to silence at 68.36 |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -13.7 LUFS integrated).

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_harbour (bed, integrated) | Halifax harbour morning air: breeze, water lap, gulls, flags (hook-setting-action) | -30 | -30.0 | -43.7 | +0.00 |
| 2 | 3.402 | 102.1 | crowd_murmur | Halifax crowd on the shore: murmur of ~22 voices watching the ships | -10 | -16.0 | -29.8 | +0.00 |
| 3 | 12.009 | 360.3 | ships_pass | two ships pass in the narrow channel: low hull groan + water wash | -11 | -17.0 | -30.7 | +0.00 |
| 4 | 17.160 | 514.8 | scrape | hulls scrape together, slow as walking: metal scream + timber tear | -7 | -13.0 | -26.7 | +0.00 |
| 5 | 18.300 | 549.0 | metal_tick | stressed metal ticking as the hulls grind past each other | -13 | -19.0 | -32.7 | +0.00 |
| 6 | 18.900 | 567.0 | metal_tick | stressed metal ticking as the hulls grind past each other | -13 | -19.0 | -32.7 | +0.00 |
| 7 | 19.336 | 580.1 | fire_ignites | sparks set the benzol alight: crackle catches, roar builds | -8 | -14.0 | -27.7 | +0.00 |
| 8 | 23.181 | 695.4 | rowing | the crew rows away: oar splashes, water lap, hurried breathing room | -12 | -18.0 | -31.7 | +0.00 |
| 9 | 23.836 | 715.1 | fire_roar | the fire grows out of control: full roar + crackle | -7 | -13.0 | -26.7 | +0.00 |
| 10 | 24.609 | 738.3 | crowd_watch | crowd gathers to watch the burning ship: murmur rises, a few gasps | -9 | -15.0 | -28.8 | +0.00 |
| 11 | 28.289 | 848.7 | amb_water (bed, integrated) | water after the blast: rush, flow, lapping, settling debris (snap + deadpan) | -19 | -19.0 | -32.7 | +0.00 |
| 12 | 28.289 | 848.7 | explosion | THE BLAST: deep boom, timber tear, whoosh, splash body — biggest human-made explosion ever | -1 | -7.0 | -20.7 | +0.00 |
| 13 | 32.022 | 960.7 | blast_wave | blast wave rolling over the city: low whoosh + rattling windows | -5 | -11.0 | -24.7 | +0.00 |
| 14 | 32.500 | 975.0 | tsunami | the sixty-foot tsunami presses into the city: great water rush + splash | -4 | -10.0 | -23.7 | +0.00 |
| 15 | 34.500 | 1035.0 | debris_settle | debris and water settling after the blast: soft splashes, bubbles | -12 | -18.0 | -31.7 | +0.00 |
| 16 | 37.824 | 1134.7 | telegraph | the dispatcher stays at his key: rapid Morse-like clinks warning the train | -11 | -17.0 | -30.7 | +0.25 |
| 17 | 39.827 | 1194.8 | groans | quiet groans from the water on 'Unluckily...' | -14 | -20.0 | -34.0 | +0.00 |
| 18 | 40.024 | 1200.7 | telegraph2 | the key keeps tapping as the express train is warned to stop | -13 | -19.0 | -32.7 | +0.25 |
| 19 | 52.861 | 1585.8 | domino_click | dominoes falling in a row 1/3: wooden clicks, each a little lower | -9 | -15.0 | -28.7 | -0.15 |
| 20 | 53.811 | 1614.3 | domino_click | dominoes falling in a row 2/3: wooden clicks, each a little lower | -9 | -15.0 | -28.7 | +0.15 |
| 21 | 54.811 | 1644.3 | domino_click | dominoes falling in a row 3/3: wooden clicks, each a little lower | -9 | -15.0 | -28.7 | -0.15 |
| 22 | 58.385 | 1751.5 | flag_flutter | a red flag is run up the mast: canvas flutter + soft whoosh | -12 | -18.0 | -31.7 | +0.00 |
| 23 | 61.640 | 1849.2 | amb_winter (bed, integrated) | quiet winter air: still, faint room tone (Boston callback) | -29 | -29.0 | -42.7 | +0.00 |
| 24 | 63.743 | 1912.3 | final_chime | soft triangle chime on the Christmas-tree thank-you | -12 | -18.0 | -31.7 | +0.30 |
