# Chimera Studio — GitHub & Resume Publishing Kit

Everything below is ready to copy-paste when publishing to GitHub, updating your resume, or sharing on LinkedIn/portfolios.

---

## 1. GitHub Repository Metadata

- **Suggested Repo Name:** `chimera-vocal-synth`
- **Short Description (About box):**
  > Real-time browser-based articulatory vocal synthesizer with a 4-formant Web Audio DSP engine, interactive sagittal vocal tract visualizer, chromatic drag-glissando keyboard, and Python MIDI-to-singing converter.
- **Suggested Topics / Tags:**
  `web-audio-api` `synthesizer` `vocal-synth` `dsp` `formant-synthesis` `html5-canvas` `javascript` `midi` `python` `music-tech` `audio-visualization`
- **Optional Live Demo:** Enable **GitHub Pages** (`Settings → Pages → Branch: main / root`). Because Chimera Studio has zero build step and zero runtime dependencies, it deploys straight from the repo root!

---

## 2. First-Time Git Push Commands

```bash
cd /Users/pulakjain/Desktop/chimera-vocal-synth.
# Optional: rename the folder to remove the trailing dot first if you prefer

git init -b main
git add .
git commit -m "feat: Chimera Studio v3.0 articulatory vocal synthesizer"
git remote add origin https://github.com/Pulak-9999/chimera-vocal-synth.git
git push -u origin main
```

> Before pushing, update `[Your Name]` in `LICENSE` and `<your-username>` in `README.md`.

---

## 3. Resume Bullets (Copy-Paste Options)

### Option A — Full Software Engineering / Frontend Focus (3 bullets)
**Chimera Studio — Articulatory Vocal Synthesizer** | *JavaScript, Web Audio API, HTML5 Canvas, Python*
- Built a zero-dependency, browser-based vocal synthesizer modeling human source-filter acoustics with a custom 36-harmonic glottal `PeriodicWave`, persistent 4-formant (`F1`–`F4`) bandpass filterbank, `260 Hz` nasal murmur branch, and stereo chorus/reverb effects.
- Engineered three 60 FPS HiDPI Canvas visualizers — an interactive drag-to-sculpt sagittal vocal tract, scrolling pitch-roll melody preview with live vibrato contour, and `2048`-point logarithmic FFT formant analyzer with peak hold.
- Developed a playable 2-octave (`C3`–`C5`) chromatic keyboard with drag-glissando, drift-corrected song playback with backing-track sync, inline lyric composition, and a Python MIDI-to-JSON converter using `mido` to extract true note durations and melody lines.

### Option B — Audio / DSP & Creative Tech Focus (3 bullets)
**Chimera Studio — Real-Time Formant Vocal Synth** | *Web Audio API, DSP, Canvas 2D, Python (`mido`)*
- Designed a Klatt-inspired parallel formant synthesizer featuring 8 calibrated vowels, 5 voice profiles (`SOP`–`BASS` + `CHOIR`), delayed cents-based vibrato, breathiness routed through vowel formants, and a `5.6 kHz` warmth + compressor master bus.
- Implemented lyric-driven consonant articulation (fricatives, plosives, nasals, aspirates, and glides/liquids) coupling filtered noise bursts and smooth formant ramps with real-time anatomical velum, tongue, jaw, and lip animation.
- Built a Python MIDI preprocessing pipeline (`tools/midi_to_song.py`) resolving `note_on`/`note_off` pairs via absolute tick tracking, auto-detecting BPM from `set_tempo`, isolating top-line melodies from chords, and applying an 8-vowel heuristic.

### Option C — Compact (2 lines, tight one-page resume)
**Chimera Studio — Articulatory Vocal Synth** (*Web Audio API, JS, Canvas, Python*)
- Engineered a zero-dependency browser vocal synth using a 36-harmonic glottal source, 4-formant filterbank, consonant burst synthesis, stereo choir/reverb, and interactive HiDPI vocal tract + `2048`-pt log-FFT visualizers.
- Added a 2-octave drag-glissando keyboard, drift-corrected backing-track playback, inline lyric composer, and a Python `mido` pipeline converting MIDI melodies + lyrics into playable song JSONs.

---

## 4. Portfolio / LinkedIn Project Blurb

> I built **Chimera Studio**, a zero-dependency vocal synthesizer that runs entirely in the browser using the Web Audio API and HTML5 Canvas.
>
> Instead of playing back static audio samples or heavy ML models, Chimera synthesizes singing voices analytically using **source-filter acoustics** — combining a custom 36-harmonic glottal pulse wave with a morphing 4-formant (`F1`–`F4`) filterbank, nasal murmur branch, lyric-driven consonant bursts, delayed vibrato, stereo choir chorus, and damped plate reverb.
>
> You can play it like an instrument on a 2-octave chromatic keyboard with drag-glissando, **drag directly inside the animated sagittal vocal tract** to sculpt vowels in real time, watch live `F1`–`F4` peaks on a `2048`-pt logarithmic spectrum analyzer, or import your own MIDI melodies via the bundled Python converter.
>
> Tech: Vanilla JavaScript (ES6+), Web Audio API, HTML5 Canvas 2D, CSS3, Python (`mido`).  
> Code: `<github-url>` | Live Demo: `<github-pages-url>`

---

## 5. High-Signal Interview Talking Points

1. **Why persistent filter nodes instead of spawning filters per note?**
   Reusing 4 persistent `BiquadFilterNode`s lets vowel formants morph continuously across notes (true coarticulation and legato), avoids audio glitches/GC churn, and mirrors a physical vocal tract whose cavities deform continuously rather than resetting every syllable.
2. **Why drive vibrato through `detune` (cents) instead of `frequency` (Hz)?**
   A fixed Hz modulation sounds wildly wider on low notes (`C3`) than high notes (`C5`). Driving `detune` in cents keeps vibrato musically consistent across the entire keyboard and voice profiles.
3. **Why upgrade the FFT from `512` to `2048` and render logarithmically?**
   At `44.1 kHz`, a `512`-point FFT has `~86 Hz` bins — too coarse to separate low `F1` peaks (`280–730 Hz`). A `2048`-point FFT gives `~21.5 Hz` resolution, and log-scaling allocates visual space proportionally to human pitch and formant perception.
4. **How did you fix MIDI note duration extraction?**
   In MIDI files, `msg.time` is delta-time *since the previous event*, not note length. Tracking `abs_tick` with a per-pitch stack pairs `note_on` events with their matching `note_off` (or velocity-0 `note_on`) to compute true beat durations and isolate melody notes in chords.
5. **Security & reliability choices:**
   Rendering custom uploaded JSON lyrics with `textContent` prevents XSS, revoking old `ObjectURL`s prevents memory leaks on repeated audio uploads, cancelling stale coarticulation timers keeps fast playing clean, and embedding fallback songs keeps the app usable offline even via `file://`.
