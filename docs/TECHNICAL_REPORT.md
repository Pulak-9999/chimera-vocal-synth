# Chimera Studio — Technical Report

**Project:** Chimera Studio v3.0 (Articulatory Formant Vocal Synthesizer)  
**Stack:** HTML5, CSS3, ES6+ JavaScript, Web Audio API, HTML5 Canvas 2D, Python 3 (`mido`)  
**Runtime Dependencies (Frontend):** None (zero-build, client-side application)

---

## 1. Executive Summary

Chimera Studio is a real-time, browser-based articulatory vocal synthesizer that combines **source-filter speech synthesis**, **text-driven consonant articulation**, and **interactive anatomical visualization**. Users can play melodies on a 2-octave chromatic keyboard with drag-glissando, sculpt vowel space directly inside an animated sagittal vocal tract diagram, synchronize sung lyrics with uploaded instrumental backing tracks, compose phrases inline, or import MIDI melodies via a companion Python converter.

The project demonstrates end-to-end engineering across **digital signal processing (DSP)**, **real-time graphics**, **human-computer interaction (HCI)**, **music information processing**, and **zero-dependency web architecture**.

---

## 2. Motivation & Problem Statement

Most lightweight web synthesizers either:
1. Rely on generic sawtooth/square oscillators with static lowpass filters (lacking vocal intelligibility and organic expression), or
2. Ship multi-megabyte neural TTS/singing models requiring server infrastructure, GPUs, or slow model downloads.

Chimera Studio bridges this gap by modeling human vocal acoustics analytically in pure Web Audio API: **instant startup, zero backend cost, sub-frame interactive feedback, and transparent visual mapping between acoustics (`F1`–`F4`) and vocal tract anatomy.**

---

## 3. Acoustic & DSP Architecture

### 3.1 Source-Filter Model

Chimera implements a Klatt-inspired parallel source-filter architecture:

1. **Glottal Source (`PeriodicWave`)**
   - Real human vocal folds produce a harmonic-rich pulse whose spectrum rolls off softly with frequency.
   - Instead of a harsh mathematical sawtooth wave, Chimera synthesizes a custom **36-harmonic `PeriodicWave`** with spectral amplitude:
     $$A_n = n^{-0.88} \cdot s(n), \quad s(n) = \begin{cases} 1 & n \le 14 \\ e^{-0.09(n-14)} & n > 14 \end{cases}$$
   - Three persistent oscillators run continuously:
     - `osc1` (center, gain `0.62`)
     - `osc2` (detuned `+4.5 cents`, gain `0.32`) for organic vocal warmth
     - `osc3` (detuned `-5.5 cents`, gain `0.36` in `CHOIR` mode only) for ensemble thickness

2. **Breath / Aspiration Source**
   - A 2-second looped **pink-weighted noise buffer** (3-stage leaky integrator blend) passes through a broad bandpass filter (`1800 Hz`, `Q = 0.7`) into the *same* formant filterbank as the glottal source.
   - Because aspiration is filtered by `F1`–`F4`, breathiness and `/h/` onsets naturally carry the acoustic color of the target vowel.

3. **Persistent 4-Formant Parallel Filterbank + Nasal Branch**
   - Four persistent `BiquadFilterNode` bandpass resonators (`F1`–`F4`) eliminate per-note node allocation and enable smooth **continuous coarticulation** (exponential frequency ramps and target-tracked `Q` values).
   - Relative formant gains are weighted realistically (`[1.0, 0.58, 0.24, 0.14]`) so `F1` and `F2` define vowel identity while `F3` and `F4` provide clarity and singer-formant brilliance.
   - A dedicated **nasal murmur branch** (`260 Hz`, `Q = 4.2`) mixes in proportionally when the velum opens during nasal consonants (`m`, `n`).

4. **Expressive Vocal Modulation**
   - **Delayed vibrato:** A persistent LFO drives oscillator `detune` (in cents rather than Hz, making vibrato depth pitch-invariant across all octaves). On each new articulation, vibrato swells smoothly from ~8% to 100% over `360 ms`, emulating natural vocal phrasing.
   - **Attack pitch scoop:** Notes start slightly flat (`-18 cents`) and resolve smoothly over `~60 ms` during re-articulated attacks.
   - **Formant & pitch scaling:** Five voice profiles scale formant center frequencies, pitch offset, vibrato rate, and chorus depth:

| Profile | Formant Scale | Pitch Offset | Chorus Mix | Vibrato Rate |
|---|---:|---:|---:|---:|
| `SOPRANO` | `1.18×` | `0 st` | `0.00` | `5.9 Hz` |
| `ALTO` | `1.04×` | `0 st` | `0.00` | `5.5 Hz` |
| `TENOR` | `0.92×` | `-5 st` | `0.00` | `5.2 Hz` |
| `BASS` | `0.79×` | `-12 st` | `0.00` | `4.7 Hz` |
| `CHOIR` | `1.00×` | `0 st` | `0.52` | `5.1 Hz` |

5. **Master Effects & Dynamics Bus**
   - **Stereo Chorus (CHOIR mode):** Dual modulated `DelayNode` lines (`18 ms` / `25 ms` base delays modulated at `0.48 Hz` and `0.62 Hz`).
   - **Damped Stereo Plate Reverb:** Procedural `1.85 s` decorrelated stereo impulse response with one-pole smoothing and `14 ms` pre-delay fade-in, passed through a `3400 Hz` lowpass damping filter so tails sound warm rather than fizzy.
   - **Warmth & Protection:** `5600 Hz` lowpass warmth filter → `DynamicsCompressorNode` (`-14 dB` threshold, `18 dB` knee, `4.5:1` ratio) → master gain → `2048`-point FFT `AnalyserNode`.

### 3.2 Vowel Formant Calibration

Mean adult formant values (Hz) and bandwidths (Hz) used as the base table prior to profile/slider scaling (inspired by Peterson–Barney / Hillenbrand vowel measurements):

| Key | IPA / Label | `F1` | `F2` | `F3` | `F4` |
|---|---|---:|---:|---:|---:|
| `a` | `/ɑ/ AH` | 730 | 1090 | 2440 | 3400 |
| `ae` | `/æ/ AE` | 660 | 1720 | 2410 | 3380 |
| `e` | `/ɛ/ EH` | 530 | 1840 | 2480 | 3420 |
| `i` | `/i/ EE` | 280 | 2290 | 3010 | 3550 |
| `o` | `/o/ OH` | 520 | 860 | 2410 | 3300 |
| `u` | `/u/ OO` | 310 | 870 | 2240 | 3250 |
| `uh` | `/ʌ/ UH` | 620 | 1220 | 2490 | 3400 |
| `er` | `/ɝ/ ER` | 490 | 1350 | 1690 | 3200 |

### 3.3 Consonant Articulation Model

Before singing each syllable, `analyzeConsonant(lyric)` parses onset graphemes and pairs **audio synthesis** with **sagittal tract motion**:

| Class | Onsets | Acoustic Strategy | Visual Articulation |
|---|---|---|---|
| **Fricatives** | `sh/ch`, `th`, `s/z`, `f/v` | Bandpass-filtered noise bursts (`2900`–`6100 Hz`, `Q = 1.3`–`3.0`) | Tongue tip lift + turbulent cyan particle mist at teeth/lips |
| **Plosives** | `t/d`, `p/b`, `k/g` | Short sharp transient bursts (`40`–`45 ms`, `950`–`3500 Hz`) | Lip closure (`p/b`), alveolar tip lift (`t/d`), velar raise (`k/g`) |
| **Nasals** | `m`, `n` | Activates `260 Hz` nasal murmur branch before ramping to vowel | Drops soft palate/velum + draws cyan nasal airflow ribbon |
| **Aspirate** | `h` | Brief pre-vowel swell of shaped breath gain through vowel formants | Soft airflow turbulence |
| **Glides/Liquids** | `w/wh`, `y`, `l`, `r` | Coarticulated formant ramp from intermediate vowel (`u`, `i`, `o`, `er`) | Smooth tongue/lip glide into target vowel |

---

## 4. Real-Time Visualization System

All three canvases dynamically scale to `devicePixelRatio` (capped at `2×`) for sharp rendering on HiDPI displays.

1. **Interactive Sagittal Vocal Tract**
   - Exponential smoothing (`lerp`) interpolates 9 anatomical parameters (`jaw`, `lip`, `round`, `tx`, `ty`, `tip`, `velum`, `air`, `fric`) at 60 FPS.
   - Direct pointer dragging inside the mouth cavity maps normalized `(x, y)` coordinates continuously onto `(F2, F1)` space (`760–2440 Hz` and `240–840 Hz`), turning the anatomical diagram itself into an expressive 2D X/Y vocal pad.

2. **Scrolling Pitch Roll**
   - Displays upcoming song notes ahead of the playhead (right half) and sung history behind it (left half).
   - Samples the instantaneous vibrato-modulated pitch each frame to draw a continuous glowing pitch contour alongside discrete reference pitch lines (`C3`–`C5`).

3. **Logarithmic Formant Spectrum Analyzer**
   - Uses `analyser.fftSize = 2048` (`1024` frequency bins, `~21.5 Hz` bin width at `44.1 kHz` — a `4×` improvement over the earlier `512`-point FFT).
   - Renders logarithmically from `80 Hz` to `6000 Hz` to match human pitch/timbre perception, with decaying peak-hold envelope and dashed vertical overlays marking live scaled `F1`–`F4` center frequencies.

---

## 5. Playback Engine & MIDI Conversion Pipeline

### 5.1 Drift-Corrected Song Scheduler
- Song events store relative durations in beats (`dur`). Precomputing beat offsets (`currentSongOffsets`) enables:
  - Constant-time seeking when clicking any lyric chip
  - Accurate progress bar tracking and pitch-roll lookahead
  - Synchronized backing track positioning and `playbackRate` adjustment when changing the tempo slider
- Scheduling compares `performance.now()` against `nextExpectedMs` to compensate for `setTimeout` jitter over long sequences.

### 5.2 MIDI-to-Song Converter (`tools/midi_to_song.py`)
Key improvements made to handle real-world MIDI files reliably:
- Accumulates **absolute tick timestamps** and maintains a per-pitch active-note stack to compute true `note_on` → `note_off` (or zero-velocity `note_on`) durations instead of using raw delta times.
- Extracts BPM automatically from MIDI `set_tempo` meta messages (with optional CLI override).
- Sorts chronologically and selects the **highest simultaneous pitch** so polyphonic piano/chord MIDI tracks cleanly reduce to a singable melody line.
- Infers vowels across all 8 Chimera vowel keys using regex digraph rules (`ee/ea/ie`, `oo/ue/ou`, `er/ir/ur`, `oh/oa/ow`, etc.).

---

## 6. Reliability, Security & UX Engineering

- **Offline / `file://` resilience:** Embedded `FALLBACK_SONGS` load seamlessly when `fetch()` is blocked by browser `file://` CORS restrictions.
- **XSS prevention:** Uploaded custom JSON lyrics are inserted via `textContent` rather than `innerHTML`.
- **Memory hygiene:** Previous backing-track `ObjectURL` handles are released with `URL.revokeObjectURL` whenever a user loads a new audio file.
- **Concurrency safety:** Formant coarticulation and articulator relaxation timers (`formantTimer`, `articulatorTimer`) are explicitly cancelled on re-trigger, release, and live sculpting so fast runs never snap back to stale vowel targets.
- **Input ergonomics:** Global keyboard shortcuts (`Space`, `1–8`, piano keys) are suppressed whenever focus is inside text inputs or selectors.

---

## 7. Known Limitations & Future Roadmap

| Area | Current Limitation | Proposed Enhancement |
|---|---|---|
| **Audio Synthesis** | Parallel filterbank omits explicit nasal antiformants (zeros) | Hybrid cascade/parallel Klatt topology with adjustable `FNP`/`FNZ` zeros |
| **Consonants** | Heuristic analyzes leading onset consonant only (ignores codas/clusters like `st`, `nt`) | Lightweight grapheme-to-phoneme (G2P) lookup dictionary (e.g., CMUdict subset) |
| **Scheduling** | `setTimeout` drift-corrected loop works well visually but is main-thread bound | `AudioContext.currentTime` lookahead scheduler (Chris Wilson pattern) for sample-accurate timing |
| **MIDI Import** | Drops rests and forces contiguous syllable durations | Preserve explicit `rest` events and track multi-tempo maps |
| **Export** | Live playback only | Render offline via `OfflineAudioContext` to export downloadable `.wav` vocal stems |
| **Accessibility / Testing** | Manual browser audio checks | Automated headless Playwright smoke tests & ARIA keyboard navigation |

---

## 8. Key Engineering Takeaways

- Replacing per-note Web Audio filter allocation with a **persistent, parameter-ramped filterbank** dramatically improves vocal realism (smooth coarticulation) while keeping GC pressure low.
- Pairing **DSP telemetry directly with anatomical visuals** (`F1`/`F2` ↔ jaw/tongue, velum ↔ `260 Hz` nasal branch, fricative energy ↔ particle emission) makes an otherwise opaque acoustic model intuitive to explore and play.
- Building with **zero frontend dependencies** keeps the entire studio under ~75 KB of source code, immediately runnable anywhere with a modern browser.
