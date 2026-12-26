# Chimera Studio — Articulatory Vocal Synthesizer

**A zero-dependency browser-based vocal synthesizer, interactive sagittal vocal tract visualizer, and MIDI-to-singing pipeline built with the Web Audio API and HTML5 Canvas.**

Chimera Studio models the human voice using **source-filter acoustics** — pairing a custom 36-harmonic glottal pulse source with a morphing 4-formant (`F1`–`F4`) filterbank, nasal murmur branch, consonant articulation bursts, stereo chorus/reverb, and real-time anatomical visualization.

---

## Highlights

- **Real-Time Articulatory Vocal Engine** (`Web Audio API`)
  - Custom 36-harmonic LF-inspired glottal `PeriodicWave` with 3 oscillators (detuned unison + stereo choir mode)
  - Persistent **4-formant parallel bandpass filterbank** (`F1`–`F4`) with smooth exponential coarticulation and a **`260 Hz` nasal murmur branch**
  - **8 calibrated vowels** (`/ɑ/ AH`, `/æ/ AE`, `/ɛ/ EH`, `/i/ EE`, `/o/ OH`, `/u/ OO`, `/ʌ/ UH`, `/ɝ/ ER`) and **5 voice profiles** (`SOP`, `ALTO`, `TEN`, `BASS`, `CHOIR`)
  - **Consonant articulation synthesis** inferred directly from lyric text: fricatives (`s`, `z`, `sh`, `ch`, `f`, `v`, `th`), plosives (`p`, `b`, `t`, `d`, `k`, `g`), nasals (`m`, `n`), aspirate (`h`), and glides/liquids (`l`, `r`, `w`, `wh`, `y`)
  - **Expressive vocal cues**: delayed pitch-invariant vibrato (cents-based), subtle attack pitch scoop, shaped breathiness routed through the vowel formants, legato mode, damped stereo plate reverb (`1.85 s`), and master dynamics compression
- **Interactive HiDPI Visualizers** (`HTML5 Canvas 2D`)
  - **Sagittal Vocal Tract**: animated cranium, spine, nasal cavity, soft palate/velum (drops open for nasals with cyan airflow), lip rounding, tongue body + tip, epiglottis, glowing vocal folds, fricative mist particles, and **drag-to-sculpt** live formant control
  - **Pitch Roll**: scrolling melody timeline with upcoming song note previews, pitch grid labels, and a glowing live vibrato/glide contour
  - **Log-Frequency Formant Analyzer**: `2048`-point FFT rendered logarithmically (`80 Hz`–`6 kHz`) with peak hold and live `F1`–`F4` frequency markers
- **Playable Instrument & Song Studio**
  - Full **2-octave chromatic keyboard (`C3`–`C5`, 25 keys)** with pointer **drag-glissando** and QWERTY support
  - Drift-corrected playback with **Play / Pause / Resume / Loop**, **backing track audio sync** (`MP3`/`WAV`), **click-any-syllable jump**, tempo scaling, and inline **+ COMPOSE** lyric generator
  - Works offline even via `file://` thanks to embedded fallback songs, with safe `textContent` rendering for uploaded JSONs and automatic `ObjectURL` cleanup
- **Python MIDI-to-Song Converter** ([`tools/midi_to_song.py`](tools/midi_to_song.py))
  - Pairs `note_on` / `note_off` events using absolute ticks to preserve real note durations, auto-detects BPM from `set_tempo`, extracts top melody notes from chords, and infers vowels with an 8-vowel heuristic

---

## Quick Start

### 1. Run the Synth (Zero Build Step)

Clone the repository and open `index.html`, or serve it locally so song JSON files load via `fetch`:

```bash
git clone https://github.com/Pulak-9999/chimera-vocal-synth.git
cd chimera-vocal-synth
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

### 2. Convert a MIDI Melody + Lyrics (Optional)

```bash
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install mido

python tools/midi_to_song.py melody.mid lyrics.txt songs/my-song.json
# Optional BPM and MIDI track index overrides:
python tools/midi_to_song.py melody.mid lyrics.txt songs/my-song.json 116 1
```

Load the generated JSON using the **+ SONG JSON** button in the top transport bar.

---

## Controls & Shortcuts

| Input | Action |
|---|---|
| `A W S E D F T G Y H U J K O L` | Play chromatic notes (`C4`–`D5`) with hold/release |
| Mouse / touch drag on piano | Smooth legato glissando across keys |
| Drag inside vocal tract canvas | Live 2D formant sculpting (`X` = F2 front/back, `Y` = F1 jaw/height) |
| `1` – `8` | Switch vowels (`AH`, `AE`, `EH`, `EE`, `OH`, `OO`, `UH`, `ER`) |
| `Space` | Step through the active song syllable by syllable |
| Click any lyric chip | Jump directly to and sing that syllable |

---

## Architecture

```mermaid
flowchart LR
    subgraph Sources["Glottal & Noise Sources"]
        G1["3x Glottal PeriodicWave\n(36 Harmonics)"]
        LFO["Delayed Vibrato LFO\n(detune in cents)"]
        BR["Shaped Pink Breath Noise"]
        CN["Consonant Burst Gen\n(fricatives / plosives)"]
    end

    subgraph Tract["Vocal Tract Model"]
        FB["4-Formant Parallel\nBandpass Bank (F1-F4)"]
        NS["Nasal Murmur Filter\n(260 Hz, velum-gated)"]
    end

    subgraph FX["Studio Bus"]
        CH["Stereo Delay Chorus\n(CHOIR mode)"]
        RV["Damped Plate Reverb\n(1.85s IR)"]
        MC["Warmth LPF -> Compressor\n-> Master Gain"]
    end

    LFO --> G1
    G1 --> FB
    BR --> FB
    G1 --> NS
    FB --> CH
    FB --> RV
    FB --> MC
    NS --> MC
    CN --> RV
    CN --> MC
    CH --> MC
    RV --> MC
    MC --> AN["2048-pt FFT Analyser\n& Audio Output"]
```

---

## Song JSON Schema

Chimera loads simple, human-editable JSON song files:

```json
{
  "title": "Vocal Warmup Scale",
  "bpm": 100,
  "events": [
    { "lyric": "Do", "vowel": "o", "note": "C4", "dur": 0.75 },
    { "lyric": "Re", "vowel": "e", "note": "D4", "dur": 0.75 },
    { "lyric": "Mi", "vowel": "i", "note": "E4", "dur": 0.75 }
  ]
}
```

- `lyric`: Syllable string displayed in the UI and analyzed for onset consonants
- `vowel`: One of `a`, `ae`, `e`, `i`, `o`, `u`, `uh`, `er`
- `note`: Any chromatic pitch from `C0` to `B8` (supports `#` and `b`, e.g., `G#4`, `Bb3`)
- `dur`: Duration in beats

---

## Project Structure

```text
chimera-vocal-synth/
├── index.html               # Studio chassis layout & transport/engine controls
├── style.css                # Dark magenta/violet studio hardware styling
├── app.js                   # Web Audio synth engine, visualizers & playback
├── songs/
│   ├── get-lucky.json       # Chorus demo (116 BPM)
│   ├── moonlit-aria.json    # Legato + extended vowels & consonants demo (92 BPM)
│   └── simple-scale.json    # Do-Re-Mi warmup scale (100 BPM)
├── tools/
│   └── midi_to_song.py      # MIDI + lyrics text to Chimera JSON converter
├── docs/
│   ├── TECHNICAL_REPORT.md  # Full DSP, architecture & engineering report
│   └── RESUME_KIT.md        # GitHub metadata, resume bullets & interview notes
├── LICENSE
└── README.md
```

---

## Documentation

- [**Technical Report**](docs/TECHNICAL_REPORT.md) — Source-filter acoustics, formant calibration, DSP signal flow, consonant rules, timing architecture, engineering trade-offs, and roadmap
- [**Resume & GitHub Publishing Kit**](docs/RESUME_KIT.md) — Ready-to-use GitHub repo tagline/topics, tailored resume bullets, portfolio summary, and interview talking points

---

## License

Released under the [MIT License](LICENSE).
