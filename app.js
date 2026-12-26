/* Chimera Studio v3.0 — Articulatory Formant Vocal Synthesizer */
(() => {
  'use strict';

  // --- Built-in Song Fallbacks (so file:// works offline too) ---
  const FALLBACK_SONGS = {
    'songs/get-lucky.json': {
      title: 'Get Lucky (Chorus Demo)',
      bpm: 116,
      events: [
        { lyric: "We've", vowel: 'i', note: 'B3', dur: 0.5 },
        { lyric: 'come', vowel: 'a', note: 'D4', dur: 0.5 },
        { lyric: 'too', vowel: 'u', note: 'F#4', dur: 0.5 },
        { lyric: 'far', vowel: 'a', note: 'E4', dur: 1.0 },
        { lyric: 'to', vowel: 'u', note: 'D4', dur: 0.5 },
        { lyric: 'give', vowel: 'i', note: 'E4', dur: 0.5 },
        { lyric: 'up', vowel: 'a', note: 'F#4', dur: 0.5 },
        { lyric: 'who', vowel: 'u', note: 'A4', dur: 0.5 },
        { lyric: 'we', vowel: 'i', note: 'F#4', dur: 0.5 },
        { lyric: 'are', vowel: 'a', note: 'E4', dur: 1.0 },
        { lyric: "We're", vowel: 'e', note: 'B3', dur: 0.5 },
        { lyric: 'up', vowel: 'a', note: 'D4', dur: 0.5 },
        { lyric: 'all', vowel: 'o', note: 'F#4', dur: 0.5 },
        { lyric: 'night', vowel: 'a', note: 'E4', dur: 0.75 },
        { lyric: 'to', vowel: 'u', note: 'D4', dur: 0.5 },
        { lyric: 'get', vowel: 'e', note: 'E4', dur: 0.5 },
        { lyric: 'luck-', vowel: 'a', note: 'F#4', dur: 0.5 },
        { lyric: 'y', vowel: 'i', note: 'E4', dur: 1.25 }
      ]
    },
    'songs/moonlit-aria.json': {
      title: 'Moonlit Aria (Legato Demo)',
      bpm: 92,
      events: [
        { lyric: 'Soft', vowel: 'o', note: 'E4', dur: 1.0 },
        { lyric: 'moon-', vowel: 'u', note: 'G#4', dur: 0.75 },
        { lyric: 'light', vowel: 'a', note: 'B4', dur: 1.25 },
        { lyric: 'falls', vowel: 'o', note: 'A4', dur: 0.75 },
        { lyric: 'through', vowel: 'u', note: 'G#4', dur: 0.75 },
        { lyric: 'si-', vowel: 'a', note: 'F#4', dur: 0.75 },
        { lyric: 'lent', vowel: 'e', note: 'E4', dur: 1.5 },
        { lyric: 'When', vowel: 'e', note: 'C#4', dur: 0.75 },
        { lyric: 'sha-', vowel: 'ae', note: 'E4', dur: 0.75 },
        { lyric: 'dows', vowel: 'o', note: 'G#4', dur: 1.0 },
        { lyric: 'breathe', vowel: 'i', note: 'B4', dur: 1.25 },
        { lyric: 'and', vowel: 'ae', note: 'A4', dur: 0.5 },
        { lyric: 'drift', vowel: 'i', note: 'F#4', dur: 0.75 },
        { lyric: 'a-', vowel: 'uh', note: 'G#4', dur: 0.5 },
        { lyric: 'way', vowel: 'e', note: 'E4', dur: 2.0 },
        { lyric: 'Hear', vowel: 'i', note: 'B4', dur: 1.0 },
        { lyric: 'our', vowel: 'er', note: 'A4', dur: 0.75 },
        { lyric: 'voi-', vowel: 'o', note: 'G#4', dur: 0.75 },
        { lyric: 'ces', vowel: 'e', note: 'F#4', dur: 0.75 },
        { lyric: 'rise', vowel: 'a', note: 'B4', dur: 1.5 },
        { lyric: 'ton-', vowel: 'uh', note: 'A4', dur: 0.5 },
        { lyric: 'ight', vowel: 'a', note: 'G#4', dur: 1.0 },
        { lyric: 'oh', vowel: 'o', note: 'F#4', dur: 0.75 },
        { lyric: 'ah', vowel: 'a', note: 'E4', dur: 2.0 }
      ]
    },
    'songs/simple-scale.json': {
      title: 'Vocal Warmup Scale',
      bpm: 100,
      events: [
        { lyric: 'Do', vowel: 'o', note: 'C4', dur: 0.75 },
        { lyric: 'Re', vowel: 'e', note: 'D4', dur: 0.75 },
        { lyric: 'Mi', vowel: 'i', note: 'E4', dur: 0.75 },
        { lyric: 'Fa', vowel: 'a', note: 'F4', dur: 0.75 },
        { lyric: 'Sol', vowel: 'o', note: 'G4', dur: 0.75 },
        { lyric: 'La', vowel: 'a', note: 'A4', dur: 0.75 },
        { lyric: 'Ti', vowel: 'i', note: 'B4', dur: 0.75 },
        { lyric: 'Do!', vowel: 'o', note: 'C5', dur: 1.5 }
      ]
    }
  };

  // --- Music Theory & Full Chromatic Note Parser ---
  const SEMITONE_MAP = {
    C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5,
    'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11
  };
  const MIDI_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

  function noteToMidi(note) {
    if (typeof note !== 'string') return 60;
    const m = note.trim().match(/^([A-Ga-g])([#b]?)(-?\d)$/);
    if (!m) return 60;
    const key = m[1].toUpperCase() + (m[2] || '');
    const semi = SEMITONE_MAP[key];
    if (semi === undefined) return 60;
    return (parseInt(m[3], 10) + 1) * 12 + semi;
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function noteToFreq(note) {
    return midiToFreq(noteToMidi(note));
  }

  function midiToLabel(midi) {
    return `${MIDI_NAMES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
  }

  // --- Expanded Vowel Table (F1-F4 Hz + Articulator Targets) ---
  // Calibrated from Hillenbrand / Peterson-Barney mean adult formant values
  const VOWELS = {
    a:  { label: '/ɑ/ AH', f: [730, 1090, 2440, 3400], bw: [75, 95, 130, 190],  jaw: 0.90, lip: 0.80, round: 0.12, tx: 0.28, ty: 0.80, tip: 0.10, velum: 0.0 },
    ae: { label: '/æ/ AE', f: [660, 1720, 2410, 3380], bw: [70, 95, 135, 190],  jaw: 0.78, lip: 0.76, round: 0.06, tx: 0.70, ty: 0.65, tip: 0.18, velum: 0.0 },
    e:  { label: '/ɛ/ EH', f: [530, 1840, 2480, 3420], bw: [65, 90, 130, 190],  jaw: 0.54, lip: 0.56, round: 0.08, tx: 0.74, ty: 0.42, tip: 0.26, velum: 0.0 },
    i:  { label: '/i/ EE', f: [280, 2290, 3010, 3550], bw: [55, 95, 145, 200],  jaw: 0.22, lip: 0.34, round: 0.02, tx: 0.90, ty: 0.16, tip: 0.32, velum: 0.0 },
    o:  { label: '/o/ OH', f: [520,  860, 2410, 3300], bw: [65, 85, 130, 185],  jaw: 0.58, lip: 0.36, round: 0.78, tx: 0.20, ty: 0.48, tip: 0.08, velum: 0.0 },
    u:  { label: '/u/ OO', f: [310,  870, 2240, 3250], bw: [55, 80, 125, 180],  jaw: 0.26, lip: 0.20, round: 0.95, tx: 0.16, ty: 0.20, tip: 0.06, velum: 0.0 },
    uh: { label: '/ʌ/ UH', f: [620, 1220, 2490, 3400], bw: [70, 95, 135, 190],  jaw: 0.62, lip: 0.58, round: 0.18, tx: 0.45, ty: 0.58, tip: 0.14, velum: 0.0 },
    er: { label: '/ɝ/ ER', f: [490, 1350, 1690, 3200], bw: [70, 95, 120, 180],  jaw: 0.42, lip: 0.40, round: 0.48, tx: 0.52, ty: 0.40, tip: 0.72, velum: 0.0 }
  };

  const FORMANT_GAINS = [1.0, 0.58, 0.24, 0.14];
  const VOWEL_KEYS = ['a', 'ae', 'e', 'i', 'o', 'u', 'uh', 'er'];

  // Voice profiles: formant scale, octave offset (semitones), chorus mix
  const PROFILES = {
    soprano: { formantScale: 1.18, semiOffset: 0,   chorus: 0.0,  vibRate: 5.9, gain: 0.95 },
    alto:    { formantScale: 1.04, semiOffset: 0,   chorus: 0.0,  vibRate: 5.5, gain: 1.00 },
    tenor:   { formantScale: 0.92, semiOffset: -5,  chorus: 0.0,  vibRate: 5.2, gain: 1.05 },
    bass:    { formantScale: 0.79, semiOffset: -12, chorus: 0.0,  vibRate: 4.7, gain: 1.12 },
    choir:   { formantScale: 1.00, semiOffset: 0,   chorus: 0.52, vibRate: 5.1, gain: 0.92 }
  };

  // --- Piano Layout (Full 2-Octave Chromatic C3–C5) ---
  const KEY_MAP = {
    a: 'C4', w: 'C#4', s: 'D4', e: 'D#4', d: 'E4', f: 'F4', t: 'F#4',
    g: 'G4', y: 'G#4', h: 'A4', u: 'A#4', j: 'B4', k: 'C5', o: 'C#5', l: 'D5'
  };
  const NOTE_TO_KEY = {};
  Object.entries(KEY_MAP).forEach(([k, n]) => { NOTE_TO_KEY[n] = k.toUpperCase(); });

  const PIANO_NOTES = [];
  for (let midi = 48; midi <= 72; midi++) { // C3 to C5
    const name = midiToLabel(midi);
    PIANO_NOTES.push({
      midi,
      note: name,
      freq: midiToFreq(midi),
      isBlack: name.includes('#'),
      key: NOTE_TO_KEY[name] || ''
    });
  }

  // --- DOM References ---
  const songSelect = document.getElementById('song-select');
  const jsonUpload = document.getElementById('json-upload');
  const audioUpload = document.getElementById('audio-upload');
  const backingAudio = document.getElementById('backing-audio');
  const trackNameEl = document.getElementById('track-name');
  const playBtn = document.getElementById('play-btn');
  const stopBtn = document.getElementById('stop-btn');
  const loopBtn = document.getElementById('loop-btn');
  const statusTextEl = document.getElementById('status-text');
  const statusLedEl = document.getElementById('status-led');
  const lyricsStrip = document.getElementById('lyrics-strip');
  const songProgressFill = document.getElementById('song-progress-fill');
  const composeToggle = document.getElementById('compose-toggle');
  const composeDrawer = document.getElementById('compose-drawer');
  const composeInput = document.getElementById('compose-input');
  const composeApply = document.getElementById('compose-apply');
  const activePhonemeEl = document.getElementById('active-phoneme');
  const formantReadoutEl = document.getElementById('formant-readout');
  const noteReadoutEl = document.getElementById('note-readout');
  const pianoEl = document.getElementById('piano');
  const legatoBtn = document.getElementById('legato-btn');
  const consonantBtn = document.getElementById('consonant-btn');

  const vibSlider = document.getElementById('vib-slider');
  const glideSlider = document.getElementById('glide-slider');
  const breathSlider = document.getElementById('breath-slider');
  const formantSlider = document.getElementById('formant-slider');
  const revSlider = document.getElementById('rev-slider');
  const tempoSlider = document.getElementById('tempo-slider');
  const vvolSlider = document.getElementById('vvol-slider');
  const tvolSlider = document.getElementById('tvol-slider');

  const tractCanvas = document.getElementById('tract-canvas');
  const pitchCanvas = document.getElementById('pitch-canvas');
  const specCanvas = document.getElementById('spectrum-canvas');

  // --- App State ---
  let activeVowel = 'a';
  let activeProfile = 'alto';
  let currentSong = null;
  let songIndex = 0;
  let isPlaying = false;
  let isLooping = false;
  let legatoMode = true;
  let consonantMode = true;
  let playTimer = null;
  let releaseTimer = null;
  let formantTimer = null;
  let articulatorTimer = null;
  let backingObjectUrl = null;
  let activeNoteHeld = null;
  let currentSongStartMs = 0;
  let currentSongOffsets = []; // beat offsets for each event
  let totalSongBeats = 0;
  let currentFreq = 261.63;
  let currentNoteLabel = '—';
  let currentFormants = [...VOWELS.a.f];
  let activeConsonantTag = '';
  let pitchTrace = [];   // continuous live contour { time, freq, amp }
  let noteBars = [];     // discrete sung notes { time, durMs, freq, label }
  let fricParticles = [];

  const pose = { jaw: 0.3, lip: 0.3, round: 0.15, tx: 0.5, ty: 0.5, tip: 0.15, velum: 0, air: 0, fric: 0 };
  const target = { ...pose };

  // --- Web Audio Graph (Persistent Articulatory Voice) ---
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioCtx();

  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  analyser.smoothingTimeConstant = 0.78;
  const freqData = new Uint8Array(analyser.frequencyBinCount);
  const peakHold = new Float32Array(analyser.frequencyBinCount);

  // Master Chain: Warmth LPF -> Compressor -> Master Gain -> Analyser -> Output
  const warmthFilter = ctx.createBiquadFilter();
  warmthFilter.type = 'lowpass';
  warmthFilter.frequency.value = 5600;
  warmthFilter.Q.value = 0.6;

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -14;
  compressor.knee.value = 18;
  compressor.ratio.value = 4.5;
  compressor.attack.value = 0.006;
  compressor.release.value = 0.16;

  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.82;

  const dryGain = ctx.createGain();
  dryGain.gain.value = 0.86;

  // Stereo Damped Studio Plate Reverb
  const reverbNode = ctx.createConvolver();
  const reverbDamp = ctx.createBiquadFilter();
  reverbDamp.type = 'lowpass';
  reverbDamp.frequency.value = 3400;
  const reverbGain = ctx.createGain();
  reverbGain.gain.value = 0.25;

  function buildReverbImpulse(duration = 1.85, decay = 2.5) {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * duration);
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        const white = Math.random() * 2 - 1;
        // One-pole smoothing for silky tail rather than fizzy noise
        prev = prev * 0.42 + white * 0.58;
        // Subtle pre-delay fade-in
        const attack = i < rate * 0.014 ? i / (rate * 0.014) : 1;
        data[i] = prev * env * attack * 0.8;
      }
    }
    return buf;
  }
  reverbNode.buffer = buildReverbImpulse();

  // Stereo Choir Chorus
  const chorusMix = ctx.createGain();
  chorusMix.gain.value = 0.0;
  const delayL = ctx.createDelay(0.08);
  const delayR = ctx.createDelay(0.08);
  delayL.delayTime.value = 0.018;
  delayR.delayTime.value = 0.025;
  const chorusLfoL = ctx.createOscillator();
  const chorusLfoR = ctx.createOscillator();
  const chorusDepthL = ctx.createGain();
  const chorusDepthR = ctx.createGain();
  chorusLfoL.frequency.value = 0.48;
  chorusLfoR.frequency.value = 0.62;
  chorusDepthL.gain.value = 0.0042;
  chorusDepthR.gain.value = 0.0048;
  chorusLfoL.connect(chorusDepthL).connect(delayL.delayTime);
  chorusLfoR.connect(chorusDepthR).connect(delayR.delayTime);
  chorusLfoL.start();
  chorusLfoR.start();

  // Wire Output Chain
  dryGain.connect(warmthFilter);
  delayL.connect(chorusMix);
  delayR.connect(chorusMix);
  chorusMix.connect(warmthFilter);
  reverbNode.connect(reverbDamp).connect(reverbGain).connect(warmthFilter);
  warmthFilter.connect(compressor).connect(masterGain).connect(analyser).connect(ctx.destination);

  // --- Custom Glottal Pulse PeriodicWave ---
  function createGlottalWave() {
    const harmonics = 36;
    const real = new Float32Array(harmonics + 1);
    const imag = new Float32Array(harmonics + 1);
    for (let n = 1; n <= harmonics; n++) {
      // Smooth LF-inspired harmonic rolloff for rich, non-buzzy singing tone
      const tilt = Math.pow(n, -0.88);
      const softCap = n > 14 ? Math.exp(-(n - 14) * 0.09) : 1;
      imag[n] = tilt * softCap;
    }
    return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
  }
  const glottalWave = createGlottalWave();

  // --- Persistent Glottal + Breath Sources ---
  const sourceMix = ctx.createGain();
  sourceMix.gain.value = 0.72;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const osc3 = ctx.createOscillator();
  osc1.setPeriodicWave(glottalWave);
  osc2.setPeriodicWave(glottalWave);
  osc3.setPeriodicWave(glottalWave);
  osc1.frequency.value = 261.63;
  osc2.frequency.value = 261.63;
  osc3.frequency.value = 261.63;
  osc2.detune.value = 4.5;
  osc3.detune.value = -5.5;

  const osc1Gain = ctx.createGain();
  const osc2Gain = ctx.createGain();
  const osc3Gain = ctx.createGain();
  osc1Gain.gain.value = 0.62;
  osc2Gain.gain.value = 0.32;
  osc3Gain.gain.value = 0.0; // lifts in choir mode

  osc1.connect(osc1Gain).connect(sourceMix);
  osc2.connect(osc2Gain).connect(sourceMix);
  osc3.connect(osc3Gain).connect(sourceMix);

  // Delayed Vibrato LFO (drives detune in cents for pitch-invariant vibrato)
  const vibLfo = ctx.createOscillator();
  vibLfo.frequency.value = 5.5;
  const vibEnvGain = ctx.createGain();
  vibEnvGain.gain.value = 0;
  vibLfo.connect(vibEnvGain);
  vibEnvGain.connect(osc1.detune);
  vibEnvGain.connect(osc2.detune);
  vibEnvGain.connect(osc3.detune);

  // Shared Pink-ish Noise Buffer (for breath & consonants)
  const noiseBuffer = (() => {
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      d[i] = (b0 + b1 + b2 + white * 0.32) * 0.8;
    }
    return buf;
  })();

  const breathSrc = ctx.createBufferSource();
  breathSrc.buffer = noiseBuffer;
  breathSrc.loop = true;
  const breathHp = ctx.createBiquadFilter();
  breathHp.type = 'bandpass';
  breathHp.frequency.value = 1800;
  breathHp.Q.value = 0.7;
  const breathGain = ctx.createGain();
  breathGain.gain.value = 0.07;
  breathSrc.connect(breathHp).connect(breathGain).connect(sourceMix);

  // --- Persistent 4-Formant Parallel Filterbank + Nasal Branch ---
  const voiceEnv = ctx.createGain();
  voiceEnv.gain.value = 0.0001;

  const profileGain = ctx.createGain();
  profileGain.gain.value = 1.0;

  const formantFilters = VOWELS.a.f.map((freq, i) => {
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = Math.max(3, Math.min(20, freq / VOWELS.a.bw[i]));
    const g = ctx.createGain();
    g.gain.value = FORMANT_GAINS[i];
    sourceMix.connect(bp);
    bp.connect(g).connect(voiceEnv);
    return bp;
  });

  // Nasal murmur filter (~260 Hz) activated when velum opens
  const nasalFilter = ctx.createBiquadFilter();
  nasalFilter.type = 'bandpass';
  nasalFilter.frequency.value = 260;
  nasalFilter.Q.value = 4.2;
  const nasalGain = ctx.createGain();
  nasalGain.gain.value = 0.0;
  sourceMix.connect(nasalFilter).connect(nasalGain).connect(voiceEnv);

  // Route voiceEnv to dry, chorus, and reverb
  voiceEnv.connect(profileGain);
  profileGain.connect(dryGain);
  profileGain.connect(delayL);
  profileGain.connect(delayR);
  profileGain.connect(reverbNode);

  // Start persistent oscillators (silent until voiceEnv opens)
  osc1.start();
  osc2.start();
  osc3.start();
  vibLfo.start();
  breathSrc.start();

  // --- Utility: Scaled Formants for Profile + Formant Shift Slider ---
  function getFormantScale() {
    const profile = PROFILES[activeProfile] || PROFILES.alto;
    const shiftPct = parseFloat(formantSlider.value) / 100; // -0.3 to +0.3
    return profile.formantScale * (1 + shiftPct);
  }

  function applyFormants(fArr, bwArr, rampSec = 0.055, nasalAmt = 0) {
    const now = ctx.currentTime;
    const scale = getFormantScale();
    const scaled = fArr.map((f, i) => Math.max(180, Math.min(4800, f * scale)));
    currentFormants = scaled;

    formantFilters.forEach((bp, i) => {
      const targetF = scaled[i];
      const bw = (bwArr ? bwArr[i] : VOWELS.a.bw[i]) * (0.9 + scale * 0.1);
      const q = Math.max(3, Math.min(22, targetF / bw));
      bp.frequency.cancelScheduledValues(now);
      bp.frequency.setValueAtTime(Math.max(180, bp.frequency.value), now);
      bp.frequency.exponentialRampToValueAtTime(targetF, now + Math.max(0.012, rampSec));
      bp.Q.setTargetAtTime(q, now, Math.max(0.015, rampSec * 0.5));
    });

    nasalGain.gain.cancelScheduledValues(now);
    nasalGain.gain.setTargetAtTime(nasalAmt * 0.9, now, 0.025);

    formantReadoutEl.textContent =
      `F1: ${Math.round(scaled[0])} | F2: ${Math.round(scaled[1])} | F3: ${Math.round(scaled[2])} | F4: ${Math.round(scaled[3])} Hz`;
  }

  // --- Consonant Articulation Analyzer & Burst Synthesizer ---
  function analyzeConsonant(lyric) {
    if (!lyric || !consonantMode) return null;
    const clean = lyric.toLowerCase().replace(/[^a-z']/g, '');
    if (!clean) return null;

    if (clean.startsWith('sh') || clean.startsWith('ch')) {
      return { tag: '/ʃ/', type: 'fricative', freq: 2900, q: 2.0, dur: 0.095, gain: 0.24, tip: 0.72, fric: 1.0 };
    }
    if (clean.startsWith('th')) {
      return { tag: '/θ/', type: 'fricative', freq: 4900, q: 1.4, dur: 0.085, gain: 0.15, tip: 0.85, fric: 0.8 };
    }
    if (clean.startsWith('wh')) {
      return { tag: '/w/', type: 'glide', from: 'u', dur: 0.08, tip: 0.12 };
    }
    const ch = clean[0];
    switch (ch) {
      case 's': case 'z':
        return { tag: ch === 'z' ? '/z/' : '/s/', type: 'fricative', freq: 6100, q: 3.0, dur: 0.085, gain: ch === 'z' ? 0.14 : 0.21, tip: 0.82, fric: 1.0 };
      case 'f': case 'v':
        return { tag: ch === 'v' ? '/v/' : '/f/', type: 'fricative', freq: 4300, q: 1.3, dur: 0.075, gain: ch === 'v' ? 0.12 : 0.18, tip: 0.25, fric: 0.75 };
      case 't': case 'd':
        return { tag: ch === 'd' ? '/d/' : '/t/', type: 'plosive', freq: 3500, q: 1.8, dur: 0.042, gain: ch === 'd' ? 0.16 : 0.22, tip: 0.94, fric: 0.5 };
      case 'p': case 'b':
        return { tag: ch === 'b' ? '/b/' : '/p/', type: 'plosive', freq: 950, q: 1.4, dur: 0.04, gain: ch === 'b' ? 0.16 : 0.22, tip: 0.15, fric: 0.45, lipClose: true };
      case 'k': case 'g':
        return { tag: ch === 'g' ? '/g/' : '/k/', type: 'plosive', freq: 1950, q: 2.2, dur: 0.045, gain: ch === 'g' ? 0.15 : 0.22, tip: 0.22, velar: true, fric: 0.45 };
      case 'h':
        return { tag: '/h/', type: 'aspirate', dur: 0.075, gain: 0.28, fric: 0.65 };
      case 'm':
        return { tag: '/m/', type: 'nasal', dur: 0.095, velum: 0.92, lipClose: true, tip: 0.12 };
      case 'n':
        return { tag: '/n/', type: 'nasal', dur: 0.09, velum: 0.92, tip: 0.92 };
      case 'l':
        return { tag: '/l/', type: 'glide', from: 'o', dur: 0.075, tip: 0.92 };
      case 'r':
        return { tag: '/r/', type: 'glide', from: 'er', dur: 0.085, tip: 0.78 };
      case 'w':
        return { tag: '/w/', type: 'glide', from: 'u', dur: 0.085, tip: 0.08 };
      case 'y':
        return { tag: '/j/', type: 'glide', from: 'i', dur: 0.075, tip: 0.34 };
      default:
        return null;
    }
  }

  function triggerConsonantBurst(c) {
    if (!c) return;
    const now = ctx.currentTime;
    if (c.type === 'fricative' || c.type === 'plosive') {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = c.freq;
      filt.Q.value = c.q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(c.gain * 0.55, now + (c.type === 'plosive' ? 0.006 : 0.018));
      g.gain.exponentialRampToValueAtTime(0.0001, now + c.dur);
      src.connect(filt).connect(g);
      g.connect(dryGain);
      g.connect(reverbNode);
      src.start(now, Math.random() * 1.2, c.dur + 0.02);
    } else if (c.type === 'aspirate') {
      // Breathy H puff directly through the vowel's formant filterbank!
      breathGain.gain.cancelScheduledValues(now);
      breathGain.gain.setValueAtTime(Math.max(0.02, parseFloat(breathSlider.value) / 220), now);
      breathGain.gain.linearRampToValueAtTime(0.45, now + 0.022);
      breathGain.gain.exponentialRampToValueAtTime(Math.max(0.005, parseFloat(breathSlider.value) / 220), now + c.dur + 0.06);
    }
  }

  // --- Core Voice Trigger ---
  function triggerVoice(vowelKey, rawFreq, options = {}) {
    const {
      durationSec = 0.55,
      noteLabel = '—',
      lyric = '',
      hold = false,
      rearticulate = true
    } = options;

    if (ctx.state === 'suspended') ctx.resume();

    const v = VOWELS[vowelKey] || VOWELS.a;
    const profile = PROFILES[activeProfile] || PROFILES.alto;
    const freq = rawFreq * Math.pow(2, profile.semiOffset / 12);
    const now = ctx.currentTime;
    const glideSec = parseFloat(glideSlider.value) / 1000;
    const cons = rearticulate ? analyzeConsonant(lyric) : null;

    // Articulator Pose Targets
    target.jaw = cons && cons.lipClose ? 0.14 : v.jaw;
    target.lip = cons && cons.lipClose ? 0.08 : v.lip;
    target.round = v.round;
    target.tx = cons && cons.velar ? 0.24 : v.tx;
    target.ty = cons && cons.velar ? 0.22 : v.ty;
    target.tip = cons && cons.tip !== undefined ? cons.tip : v.tip;
    target.velum = cons && cons.velum ? cons.velum : v.velum;
    target.air = 1;
    target.fric = cons && cons.fric ? cons.fric : 0;

    // Relax consonant articulators back to pure vowel after onset
    clearTimeout(articulatorTimer);
    if (cons) {
      activeConsonantTag = `${cons.tag} → `;
      articulatorTimer = setTimeout(() => {
        target.jaw = v.jaw;
        target.lip = v.lip;
        target.tx = v.tx;
        target.ty = v.ty;
        target.tip = v.tip;
        target.velum = v.velum;
        target.fric = 0;
      }, Math.min(95, Math.max(48, cons.dur * 1000)));
    } else {
      activeConsonantTag = '';
    }

    activePhonemeEl.textContent = cons ? `${cons.tag} ${v.label.split(' ')[1]}` : v.label;
    noteReadoutEl.textContent = `NOTE: ${noteLabel} | ${Math.round(freq)} Hz`;

    // Record for Pitch Roll
    const nowMs = performance.now();
    noteBars.push({ time: nowMs, durMs: hold ? 480 : durationSec * 1000, freq, label: noteLabel });
    if (noteBars.length > 64) noteBars.shift();

    // Highlight piano key
    highlightPianoKey(noteLabel, hold ? 0 : Math.min(480, durationSec * 920));

    // Pitch Glide + Subtle Vocal Scoop on Attack
    const scoop = legatoMode && !rearticulate ? 0 : -18;
    const prevFreq = currentFreq;
    currentFreq = freq;
    currentNoteLabel = noteLabel;

    [osc1, osc2, osc3].forEach((osc) => {
      osc.frequency.cancelScheduledValues(now);
      osc.frequency.setValueAtTime(Math.max(55, prevFreq), now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(55, freq), now + glideSec);
      if (scoop !== 0 && rearticulate) {
        const baseDetune = osc === osc2 ? 4.5 : (osc === osc3 ? -5.5 : 0);
        osc.detune.cancelScheduledValues(now);
        osc.detune.setValueAtTime(baseDetune + scoop, now);
        osc.detune.linearRampToValueAtTime(baseDetune, now + Math.min(0.06, glideSec + 0.03));
      }
    });

    // Delayed Human Vibrato Envelope
    const vibMaxCents = (parseFloat(vibSlider.value) / 100) * 28;
    vibLfo.frequency.setTargetAtTime(profile.vibRate, now, 0.04);
    vibEnvGain.gain.cancelScheduledValues(now);
    if (!legatoMode || rearticulate) {
      vibEnvGain.gain.setValueAtTime(vibMaxCents * 0.08, now);
      vibEnvGain.gain.linearRampToValueAtTime(vibMaxCents * 0.14, now + 0.12);
      vibEnvGain.gain.linearRampToValueAtTime(vibMaxCents, now + 0.36);
    } else {
      vibEnvGain.gain.setTargetAtTime(vibMaxCents * 0.8, now, 0.08);
    }

    // Formant Coarticulation (glide consonant starts from intermediate vowel!)
    clearTimeout(formantTimer);
    if (cons && cons.type === 'glide' && VOWELS[cons.from]) {
      applyFormants(VOWELS[cons.from].f, VOWELS[cons.from].bw, 0.015, cons.velum || 0);
      formantTimer = setTimeout(() => applyFormants(v.f, v.bw, Math.max(0.065, glideSec * 1.25), 0), 32);
    } else if (cons && cons.type === 'nasal') {
      applyFormants(v.f, v.bw, 0.035, 0.9);
      formantTimer = setTimeout(() => applyFormants(v.f, v.bw, 0.085, 0.0), 75);
    } else {
      applyFormants(v.f, v.bw, legatoMode ? Math.max(0.045, glideSec * 0.9) : 0.025, 0);
    }

    // Fire Consonant Noise Burst
    if (cons) triggerConsonantBurst(cons);

    // Amplitude Envelope
    const isSmoothLegato = legatoMode && voiceEnv.gain.value > 0.06 && (!cons || cons.type === 'glide');
    voiceEnv.gain.cancelScheduledValues(now);
    if (isSmoothLegato) {
      voiceEnv.gain.setTargetAtTime(0.46, now, 0.028);
    } else {
      voiceEnv.gain.setValueAtTime(Math.max(0.0001, voiceEnv.gain.value), now);
      voiceEnv.gain.linearRampToValueAtTime(0.50, now + 0.032);
      voiceEnv.gain.setTargetAtTime(0.40, now + 0.045, 0.08);
    }

    // Release handling (skipped if held via keyboard/drag)
    clearTimeout(releaseTimer);
    if (!hold) {
      const holdMs = Math.max(60, durationSec * (legatoMode ? 960 : 820));
      releaseTimer = setTimeout(() => releaseVoice(legatoMode ? 0.14 : 0.075), holdMs);
    }
  }

  function releaseVoice(fadeSec = 0.11) {
    clearTimeout(formantTimer);
    clearTimeout(articulatorTimer);
    const now = ctx.currentTime;
    voiceEnv.gain.cancelScheduledValues(now);
    voiceEnv.gain.setTargetAtTime(0.0001, now, fadeSec / 3.2);
    vibEnvGain.gain.cancelScheduledValues(now);
    vibEnvGain.gain.setTargetAtTime(0, now, 0.06);
    nasalGain.gain.setTargetAtTime(0, now, 0.04);
    target.air = 0;
    target.fric = 0;
    target.velum = 0;
    clearActivePianoKeys();
  }

  // Live sculpting (when dragging inside the sagittal vocal tract!)
  function sculptFormantsLive(normX, normY) {
    if (ctx.state === 'suspended') ctx.resume();
    clearTimeout(formantTimer);
    clearTimeout(articulatorTimer);
    const tx = Math.max(0.08, Math.min(0.95, normX));
    const ty = Math.max(0.10, Math.min(0.92, normY));
    const f1 = 240 + ty * 600;       // low mouth open = high F1
    const f2 = 760 + tx * 1680;      // front tongue = high F2
    const f3 = 2250 + tx * 700;
    const f4 = 3250 + tx * 320;

    target.tx = tx;
    target.ty = ty;
    target.jaw = Math.max(0.15, Math.min(0.95, ty));
    target.lip = Math.max(0.18, Math.min(0.88, ty * 0.8 + tx * 0.2));
    target.round = Math.max(0, Math.min(0.95, (1 - tx) * 0.9));
    target.tip = 0.12 + tx * 0.3;
    target.air = 1;

    activePhonemeEl.textContent = 'SCULPT';
    applyFormants([f1, f2, f3, f4], [70, 95, 130, 190], 0.03, 0);

    const now = ctx.currentTime;
    if (voiceEnv.gain.value < 0.1) {
      voiceEnv.gain.cancelScheduledValues(now);
      voiceEnv.gain.setValueAtTime(Math.max(0.0001, voiceEnv.gain.value), now);
      voiceEnv.gain.linearRampToValueAtTime(0.42, now + 0.04);
      const profile = PROFILES[activeProfile] || PROFILES.alto;
      vibEnvGain.gain.setTargetAtTime((parseFloat(vibSlider.value) / 100) * 20, now, 0.2);
      vibLfo.frequency.setTargetAtTime(profile.vibRate, now, 0.05);
    }
  }

  // --- Controls Wiring ---
  function syncSliders() {
    document.getElementById('val-vib').textContent = `${vibSlider.value}%`;
    document.getElementById('val-glide').textContent = `${glideSlider.value}ms`;
    document.getElementById('val-breath').textContent = `${breathSlider.value}%`;
    const fmt = parseInt(formantSlider.value, 10);
    document.getElementById('val-formant').textContent = `${fmt > 0 ? '+' : ''}${fmt}%`;
    document.getElementById('val-rev').textContent = `${revSlider.value}%`;
    document.getElementById('val-tempo').textContent = `${tempoSlider.value}%`;
    document.getElementById('val-vvol').textContent = `${vvolSlider.value}%`;
    document.getElementById('val-tvol').textContent = `${tvolSlider.value}%`;

    reverbGain.gain.setTargetAtTime((parseFloat(revSlider.value) / 100) * 0.65, ctx.currentTime, 0.03);
    breathGain.gain.setTargetAtTime((parseFloat(breathSlider.value) / 100) * 0.36, ctx.currentTime, 0.03);
    masterGain.gain.setTargetAtTime((parseFloat(vvolSlider.value) / 100) * 1.15, ctx.currentTime, 0.02);
    backingAudio.volume = parseFloat(tvolSlider.value) / 100;
  }

  [vibSlider, glideSlider, breathSlider, formantSlider, revSlider, tempoSlider, vvolSlider, tvolSlider]
    .forEach((s) => s.addEventListener('input', () => {
      syncSliders();
      if (s === formantSlider) {
        const v = VOWELS[activeVowel] || VOWELS.a;
        applyFormants(v.f, v.bw, 0.03, 0);
      }
    }));
  syncSliders();

  // Voice Profile Chips
  function setProfile(name) {
    if (!PROFILES[name]) return;
    activeProfile = name;
    document.querySelectorAll('.p-chip').forEach((c) => c.classList.toggle('active', c.dataset.profile === name));
    const p = PROFILES[name];
    const now = ctx.currentTime;
    profileGain.gain.setTargetAtTime(p.gain, now, 0.04);
    chorusMix.gain.setTargetAtTime(p.chorus, now, 0.08);
    osc3Gain.gain.setTargetAtTime(name === 'choir' ? 0.36 : 0.0, now, 0.08);
    vibLfo.frequency.setTargetAtTime(p.vibRate, now, 0.05);
    const v = VOWELS[activeVowel] || VOWELS.a;
    applyFormants(v.f, v.bw, 0.05, 0);
  }
  document.querySelectorAll('.p-chip').forEach((chip) => {
    chip.addEventListener('click', () => setProfile(chip.dataset.profile));
  });

  // Vowel Chips
  function setVowel(key) {
    if (!VOWELS[key]) return;
    activeVowel = key;
    document.querySelectorAll('.v-chip').forEach((c) => c.classList.toggle('active', c.dataset.v === key));
    const v = VOWELS[key];
    target.jaw = v.jaw; target.lip = v.lip; target.round = v.round;
    target.tx = v.tx; target.ty = v.ty; target.tip = v.tip;
    activePhonemeEl.textContent = v.label;
    applyFormants(v.f, v.bw, 0.05, 0);
  }
  document.querySelectorAll('.v-chip').forEach((chip) => {
    chip.addEventListener('click', () => setVowel(chip.dataset.v));
  });

  // Toggle buttons
  legatoBtn.addEventListener('click', () => {
    legatoMode = !legatoMode;
    legatoBtn.classList.toggle('active', legatoMode);
  });
  consonantBtn.addEventListener('click', () => {
    consonantMode = !consonantMode;
    consonantBtn.classList.toggle('active', consonantMode);
  });
  loopBtn.addEventListener('click', () => {
    isLooping = !isLooping;
    loopBtn.classList.toggle('active', isLooping);
  });

  // --- Build Full 2-Octave Chromatic Piano Keyboard ---
  const keyEls = new Map();
  function buildPiano() {
    pianoEl.innerHTML = '';
    const whitesWrap = document.createElement('div');
    whitesWrap.className = 'piano-whites';
    const whiteNotes = PIANO_NOTES.filter((n) => !n.isBlack);
    const whiteWidthPct = 100 / whiteNotes.length;

    let whiteIdx = 0;
    PIANO_NOTES.forEach((n) => {
      const el = document.createElement('div');
      el.dataset.note = n.note;
      const label = document.createElement('span');
      label.textContent = n.note.replace(/\d/, (d) => (n.note.startsWith('C') ? d : ''));
      el.appendChild(label);
      if (n.key) {
        const small = document.createElement('small');
        small.textContent = n.key;
        el.appendChild(small);
      }

      if (!n.isBlack) {
        el.className = 'key-white';
        whitesWrap.appendChild(el);
        whiteIdx++;
      } else {
        el.className = 'key-black';
        el.style.width = `${whiteWidthPct * 0.62}%`;
        el.style.left = `${whiteIdx * whiteWidthPct}%`;
        pianoEl.appendChild(el);
      }
      keyEls.set(n.note, el);
    });
    pianoEl.insertBefore(whitesWrap, pianoEl.firstChild);

    // Pointer drag-glissando!
    let dragging = false;
    let lastDraggedNote = null;

    function hitNote(ev) {
      const targetEl = document.elementFromPoint(ev.clientX, ev.clientY);
      const keyEl = targetEl && targetEl.closest('[data-note]');
      if (!keyEl) return null;
      return PIANO_NOTES.find((n) => n.note === keyEl.dataset.note) || null;
    }

    pianoEl.addEventListener('pointerdown', (ev) => {
      const n = hitNote(ev);
      if (!n) return;
      ev.preventDefault();
      pianoEl.setPointerCapture(ev.pointerId);
      dragging = true;
      lastDraggedNote = n.note;
      activeNoteHeld = n.note;
      triggerVoice(activeVowel, n.freq, { noteLabel: n.note, hold: true, rearticulate: true });
    });

    pianoEl.addEventListener('pointermove', (ev) => {
      if (!dragging) return;
      const n = hitNote(ev);
      if (!n || n.note === lastDraggedNote) return;
      clearActivePianoKeys();
      lastDraggedNote = n.note;
      activeNoteHeld = n.note;
      triggerVoice(activeVowel, n.freq, { noteLabel: n.note, hold: true, rearticulate: false });
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      lastDraggedNote = null;
      activeNoteHeld = null;
      releaseVoice(0.14);
    };
    pianoEl.addEventListener('pointerup', endDrag);
    pianoEl.addEventListener('pointercancel', endDrag);
  }
  buildPiano();

  function clearActivePianoKeys() {
    keyEls.forEach((el) => el.classList.remove('active'));
  }

  function highlightPianoKey(noteLabel, autoOffMs = 0) {
    const el = keyEls.get(noteLabel);
    if (!el) return;
    el.classList.add('active');
    if (autoOffMs > 0) {
      setTimeout(() => {
        if (activeNoteHeld !== noteLabel) el.classList.remove('active');
      }, autoOffMs);
    }
  }

  // --- Interactive Drag Inside Vocal Tract Canvas ---
  let sculpting = false;
  function sculptFromPointer(ev) {
    const rect = tractCanvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) / rect.width;
    const y = (ev.clientY - rect.top) / rect.height;
    // Map mouth cavity region cleanly (0.35..0.72 X, 0.42..0.70 Y)
    const normX = (x - 0.32) / 0.38;
    const normY = (y - 0.40) / 0.30;
    sculptFormantsLive(normX, normY);
  }
  tractCanvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    tractCanvas.setPointerCapture(ev.pointerId);
    sculpting = true;
    sculptFromPointer(ev);
  });
  tractCanvas.addEventListener('pointermove', (ev) => {
    if (sculpting) sculptFromPointer(ev);
  });
  const stopSculpt = () => {
    if (!sculpting) return;
    sculpting = false;
    releaseVoice(0.14);
  };
  tractCanvas.addEventListener('pointerup', stopSculpt);
  tractCanvas.addEventListener('pointercancel', stopSculpt);

  // --- Song Loader, Lyrics, Quick Compose & Precision Playback ---
  function computeSongOffsets(song) {
    let beat = 0;
    currentSongOffsets = (song.events || []).map((ev) => {
      const start = beat;
      beat += ev.dur || 0.5;
      return start;
    });
    totalSongBeats = Math.max(0.01, beat);
  }

  function renderLyrics() {
    lyricsStrip.innerHTML = '';
    if (!currentSong || !Array.isArray(currentSong.events)) return;

    currentSong.events.forEach((ev, i) => {
      const span = document.createElement('span');
      const isCurr = i === songIndex;
      const isDone = i < songIndex;
      span.className = isCurr ? 'lyric-word current' : (isDone ? 'lyric-word done' : 'lyric-word');
      span.textContent = ev.lyric || 'la'; // safe: prevents HTML injection from JSON
      span.title = `${ev.note || 'C4'} · /${ev.vowel || 'a'}/ · click to jump`;
      span.addEventListener('click', () => {
        songIndex = i;
        if (isPlaying) {
          scheduleNext(true);
        } else {
          playSyllableAt(i, false);
        }
      });
      lyricsStrip.appendChild(span);
    });

    const pct = totalSongBeats > 0 && currentSongOffsets[songIndex] !== undefined
      ? (currentSongOffsets[songIndex] / totalSongBeats) * 100
      : (songIndex >= (currentSong.events.length) ? 100 : 0);
    songProgressFill.style.width = `${Math.min(100, pct)}%`;
  }

  function setSong(song, label = 'SONG LOADED') {
    stopSong(true);
    currentSong = song;
    songIndex = 0;
    computeSongOffsets(song);
    renderLyrics();
    statusTextEl.textContent = label;
  }

  async function loadSongFromPath(path) {
    try {
      const res = await fetch(path);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const song = await res.json();
      setSong(song, 'SONG LOADED');
    } catch {
      if (FALLBACK_SONGS[path]) {
        setSong(structuredClone(FALLBACK_SONGS[path]), 'BUILT-IN READY');
      } else {
        statusTextEl.textContent = 'LOAD ERROR';
      }
    }
  }

  function getBeatSec() {
    const baseBpm = (currentSong && currentSong.bpm) || 110;
    const tempoMul = parseFloat(tempoSlider.value) / 100;
    return 60 / Math.max(30, baseBpm * tempoMul);
  }

  function playSyllableAt(idx, autoAdvance = true) {
    if (!currentSong || !currentSong.events || currentSong.events.length === 0) return 0;
    const ev = currentSong.events[idx];
    const beatSec = getBeatSec();
    const durSec = (ev.dur || 0.5) * beatSec;
    const freq = noteToFreq(ev.note || 'C4');

    songIndex = idx;
    renderLyrics();
    setVowelHighlightOnly(ev.vowel || 'a');
    triggerVoice(ev.vowel || 'a', freq, {
      durationSec: durSec,
      noteLabel: ev.note || 'C4',
      lyric: ev.lyric || '',
      hold: false,
      rearticulate: true
    });

    const total = currentSong.events.length;
    statusTextEl.textContent = `${isPlaying ? 'PLAY' : 'STEP'} ${String(idx + 1).padStart(2, '0')}/${String(total).padStart(2, '0')}`;
    if (autoAdvance) songIndex = idx + 1;
    return durSec * 1000;
  }

  function setVowelHighlightOnly(key) {
    if (!VOWELS[key]) return;
    activeVowel = key;
    document.querySelectorAll('.v-chip').forEach((c) => c.classList.toggle('active', c.dataset.v === key));
  }

  let nextExpectedMs = 0;
  function scheduleNext(resetAnchor = false) {
    clearTimeout(playTimer);
    if (!isPlaying || !currentSong || !currentSong.events) return;

    if (songIndex >= currentSong.events.length) {
      if (isLooping) {
        songIndex = 0;
        if (backingAudio.src) backingAudio.currentTime = 0;
        resetAnchor = true;
      } else {
        stopSong(false);
        statusTextEl.textContent = 'FINISHED';
        songProgressFill.style.width = '100%';
        return;
      }
    }

    const nowMs = performance.now();
    if (resetAnchor || songIndex === 0) {
      currentSongStartMs = nowMs - (currentSongOffsets[songIndex] || 0) * getBeatSec() * 1000;
      nextExpectedMs = nowMs;
    }

    const durMs = playSyllableAt(songIndex, true);
    nextExpectedMs += durMs;
    const driftFixDelay = Math.max(18, nextExpectedMs - performance.now());
    playTimer = setTimeout(() => scheduleNext(false), driftFixDelay);
  }

  function togglePlayPause() {
    if (!currentSong) return;
    if (ctx.state === 'suspended') ctx.resume();

    if (isPlaying) {
      // Pause
      isPlaying = false;
      clearTimeout(playTimer);
      playTimer = null;
      backingAudio.pause();
      releaseVoice(0.09);
      playBtn.textContent = '▶ PLAY';
      statusTextEl.textContent = 'PAUSED';
      statusLedEl.classList.remove('playing');
      return;
    }

    // Play / Resume
    if (songIndex >= currentSong.events.length) songIndex = 0;
    isPlaying = true;
    playBtn.textContent = '❚❚ PAUSE';
    statusLedEl.classList.add('playing');
    if (backingAudio.src) {
      const targetTime = (currentSongOffsets[songIndex] || 0) * getBeatSec();
      backingAudio.currentTime = targetTime;
      backingAudio.playbackRate = parseFloat(tempoSlider.value) / 100;
      backingAudio.play().catch(() => {});
    }
    scheduleNext(true);
  }

  function stopSong(resetIdx = true) {
    isPlaying = false;
    clearTimeout(playTimer);
    playTimer = null;
    backingAudio.pause();
    if (resetIdx) {
      songIndex = 0;
      backingAudio.currentTime = 0;
    }
    releaseVoice(0.09);
    playBtn.textContent = '▶ PLAY';
    statusLedEl.classList.remove('playing');
    if (resetIdx) renderLyrics();
  }

  songSelect.addEventListener('change', (e) => loadSongFromPath(e.target.value));
  playBtn.addEventListener('click', togglePlayPause);
  stopBtn.addEventListener('click', () => {
    stopSong(true);
    statusTextEl.textContent = 'STOPPED';
  });

  // Upload custom song JSON
  jsonUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || !Array.isArray(parsed.events) || parsed.events.length === 0) {
          throw new Error('Missing events array');
        }
        setSong(parsed, 'CUSTOM JSON');
      } catch {
        statusTextEl.textContent = 'BAD JSON';
      }
    };
    reader.readAsText(file);
  });

  // Upload backing audio track (with ObjectURL cleanup!)
  audioUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (backingObjectUrl) URL.revokeObjectURL(backingObjectUrl);
    backingObjectUrl = URL.createObjectURL(file);
    backingAudio.src = backingObjectUrl;
    trackNameEl.textContent = file.name.length > 24 ? `${file.name.slice(0, 22)}…` : file.name;
  });

  // Quick Compose Lyric-to-Song Generator
  function guessVowelFromSyllable(text) {
    const w = text.toLowerCase();
    if (/ee|ea|ie|y$/.test(w)) return 'i';
    if (/oo|ue|ew|ou/.test(w)) return 'u';
    if (/er|ir|ur|or$/.test(w)) return 'er';
    if (/oh|oa|ow|aw|all/.test(w)) return 'o';
    if (/ae|a[^aeiou]/.test(w) && /and|cat|sha|at|an/.test(w)) return 'ae';
    if (/uh|un|up|of/.test(w)) return 'uh';
    if (/e/.test(w)) return 'e';
    if (/i/.test(w)) return 'i';
    if (/o/.test(w)) return 'o';
    if (/u/.test(w)) return 'u';
    return 'a';
  }

  composeToggle.addEventListener('click', () => {
    composeDrawer.hidden = !composeDrawer.hidden;
    if (!composeDrawer.hidden) composeInput.focus();
  });

  function applyQuickCompose() {
    const raw = composeInput.value.trim();
    if (!raw) return;
    const parts = raw.split(/\s+/).filter(Boolean);
    const melody = ['E4', 'G#4', 'B4', 'A4', 'G#4', 'F#4', 'E4', 'C#4'];
    const events = parts.map((syl, i) => ({
      lyric: syl,
      vowel: guessVowelFromSyllable(syl),
      note: melody[i % melody.length],
      dur: i === parts.length - 1 ? 1.5 : 0.75
    }));
    setSong({ title: 'Quick Compose', bpm: 100, events }, 'COMPOSED');
    togglePlayPause();
  }
  composeApply.addEventListener('click', applyQuickCompose);
  composeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') applyQuickCompose();
  });

  // --- QWERTY Keyboard Controls ---
  const heldKeys = new Set();
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.repeat) return;

    if (e.code === 'Space') {
      e.preventDefault();
      if (isPlaying) stopSong(false);
      if (!currentSong || !currentSong.events.length) return;
      if (songIndex >= currentSong.events.length) songIndex = 0;
      playSyllableAt(songIndex, true);
      return;
    }

    // Number keys 1-8 switch vowels instantly
    const digit = parseInt(e.key, 10);
    if (digit >= 1 && digit <= 8) {
      setVowel(VOWEL_KEYS[digit - 1]);
      return;
    }

    const noteName = KEY_MAP[e.key.toLowerCase()];
    if (noteName) {
      heldKeys.add(noteName);
      activeNoteHeld = noteName;
      triggerVoice(activeVowel, noteToFreq(noteName), {
        noteLabel: noteName,
        hold: true,
        rearticulate: heldKeys.size === 1
      });
    }
  });

  window.addEventListener('keyup', (e) => {
    const noteName = KEY_MAP[e.key.toLowerCase()];
    if (!noteName) return;
    heldKeys.delete(noteName);
    const el = keyEls.get(noteName);
    if (el) el.classList.remove('active');
    if (heldKeys.size === 0) {
      activeNoteHeld = null;
      releaseVoice(0.14);
    }
  });

  // --- HiDPI Canvas Sizing ---
  function setupCanvas(canvas, aspectH) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cssW = Math.max(200, Math.round(canvas.clientWidth || canvas.width));
    const cssH = Math.round(aspectH);
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.height = `${cssH}px`;
    }
    const c = canvas.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c, w: cssW, h: cssH };
  }

  function lerp(a, b, t) { return a + (b - a) * t; }

  // --- Visualizer 1: Anatomical Interactive Sagittal Vocal Tract ---
  function drawVocalTract() {
    const { c: tctx, w, h } = setupCanvas(tractCanvas, 420);
    const sx = w / 460;
    const sy = h / 440;

    pose.jaw = lerp(pose.jaw, target.jaw, 0.17);
    pose.lip = lerp(pose.lip, target.lip, 0.17);
    pose.round = lerp(pose.round, target.round, 0.15);
    pose.tx = lerp(pose.tx, target.tx, 0.17);
    pose.ty = lerp(pose.ty, target.ty, 0.17);
    pose.tip = lerp(pose.tip, target.tip, 0.22);
    pose.velum = lerp(pose.velum, target.velum, 0.20);
    pose.air = lerp(pose.air, target.air, 0.12);
    pose.fric = lerp(pose.fric, target.fric, 0.20);

    document.getElementById('stat-jaw').textContent = `${Math.round(pose.jaw * 100)}%`;
    document.getElementById('stat-lip').textContent = `${Math.round(pose.lip * 100)}%`;
    document.getElementById('stat-tx').textContent = `${Math.round(pose.tx * 100)}%`;
    document.getElementById('stat-ty').textContent = `${Math.round(pose.ty * 100)}%`;
    document.getElementById('stat-velum').textContent = `${Math.round(pose.velum * 100)}%`;

    // Drive LED pulse from energy
    statusLedEl.classList.toggle('active', pose.air > 0.35);

    tctx.clearRect(0, 0, w, h);
    tctx.save();
    tctx.scale(sx, sy);

    // Subtle background grid
    tctx.strokeStyle = 'rgba(185, 43, 158, 0.08)';
    tctx.lineWidth = 1;
    for (let i = 0; i < 460; i += 28) {
      tctx.beginPath(); tctx.moveTo(i, 0); tctx.lineTo(i, 440); tctx.stroke();
      tctx.beginPath(); tctx.moveTo(0, i); tctx.lineTo(460, i); tctx.stroke();
    }

    const jawDrop = pose.jaw * 38;
    const lipGap = pose.lip * 28;
    const lipProtrude = pose.round * 14;
    const velumDrop = pose.velum * 18;

    // Head Silhouette
    const headGrad = tctx.createLinearGradient(80, 40, 360, 420);
    headGrad.addColorStop(0, '#2e153c');
    headGrad.addColorStop(0.65, '#190a24');
    headGrad.addColorStop(1, '#100617');
    tctx.fillStyle = headGrad;
    tctx.strokeStyle = '#a844ba';
    tctx.lineWidth = 2.4;
    tctx.beginPath();
    tctx.moveTo(96, 425);
    tctx.lineTo(96, 132);
    tctx.quadraticCurveTo(96, 38, 214, 42);
    tctx.quadraticCurveTo(306, 46, 316, 128);
    tctx.lineTo(352, 182); // nose bridge/tip
    tctx.lineTo(322, 196);
    tctx.lineTo(326 + lipProtrude * 0.7, 216); // upper lip
    tctx.lineTo(308 + lipProtrude * 0.3, 224);
    tctx.lineTo(322 + lipProtrude * 0.7, 232 + lipGap); // lower lip
    tctx.lineTo(306, 266 + jawDrop); // chin
    tctx.quadraticCurveTo(222, 332 + jawDrop, 198, 425); // neck/throat
    tctx.closePath();
    tctx.fill();
    tctx.stroke();

    // Subtle Cervical Spine hint
    tctx.strokeStyle = 'rgba(180, 130, 210, 0.16)';
    tctx.lineWidth = 2;
    for (let v = 0; v < 5; v++) {
      const y = 265 + v * 30;
      tctx.beginPath();
      tctx.roundRect(122, y, 18, 17, 4);
      tctx.stroke();
    }

    // Nasal Cavity
    tctx.fillStyle = pose.velum > 0.25 ? 'rgba(43, 210, 255, 0.16)' : '#0c0412';
    tctx.strokeStyle = pose.velum > 0.25 ? '#2bd2ff' : '#6f2e82';
    tctx.lineWidth = 1.8;
    tctx.beginPath();
    tctx.moveTo(176, 174);
    tctx.quadraticCurveTo(234, 122, 312, 172);
    tctx.lineTo(300, 185);
    tctx.quadraticCurveTo(236, 166, 176, 192);
    tctx.closePath();
    tctx.fill();
    tctx.stroke();

    // Pharynx / Oral Airway Cavity
    tctx.fillStyle = '#09030e';
    tctx.beginPath();
    tctx.moveTo(152, 415);
    tctx.lineTo(152, 190);
    tctx.quadraticCurveTo(156, 174, 184, 176);
    tctx.quadraticCurveTo(240, 166, 304, 214);
    tctx.lineTo(308 + lipProtrude * 0.2, 232 + lipGap);
    tctx.lineTo(270, 294 + jawDrop * 0.72);
    tctx.quadraticCurveTo(200, 310 + jawDrop * 0.4, 188, 415);
    tctx.closePath();
    tctx.fill();

    // Hard Palate
    tctx.strokeStyle = '#ff5c9c';
    tctx.lineWidth = 4;
    tctx.lineCap = 'round';
    tctx.beginPath();
    tctx.moveTo(214, 188);
    tctx.quadraticCurveTo(256, 176, 300, 214);
    tctx.stroke();

    // Animated Soft Palate / Velum (drops to open nasal passage!)
    tctx.strokeStyle = pose.velum > 0.2 ? '#2bd2ff' : '#d946ef';
    tctx.lineWidth = 4;
    tctx.beginPath();
    tctx.moveTo(214, 188);
    tctx.quadraticCurveTo(192, 196 + velumDrop * 0.6, 172, 206 + velumDrop);
    tctx.stroke();

    // Upper & Lower Teeth
    tctx.fillStyle = '#efe0fa';
    tctx.beginPath();
    tctx.roundRect(291, 212, 7, 11, 2);
    tctx.roundRect(288, 224 + lipGap * 0.85, 7, 10, 2);
    tctx.fill();

    // Epiglottis
    tctx.strokeStyle = '#9c52b5';
    tctx.lineWidth = 3;
    tctx.beginPath();
    tctx.moveTo(186, 326);
    tctx.quadraticCurveTo(178, 305, 173, 292);
    tctx.stroke();

    // Sculpted Animated Tongue (Body + Tip)
    const tx = 186 + pose.tx * 94;
    const ty = 196 + pose.ty * 58 + jawDrop * 0.3;
    const tipX = 278 + (pose.tip > 0.7 ? 12 : 4);
    const tipY = 236 - pose.tip * 40 + jawDrop * 0.35;

    const tongueGrad = tctx.createLinearGradient(168, 200, 292, 310);
    tongueGrad.addColorStop(0, 'rgba(255, 42, 109, 0.82)');
    tongueGrad.addColorStop(1, 'rgba(127, 43, 255, 0.65)');
    tctx.fillStyle = tongueGrad;
    tctx.strokeStyle = '#ff6aa8';
    tctx.lineWidth = 2.4;
    tctx.beginPath();
    tctx.moveTo(172, 308 + jawDrop * 0.38);
    tctx.quadraticCurveTo(tx, ty, tipX, tipY);
    tctx.quadraticCurveTo(286, 250 + jawDrop * 0.45, 268, 292 + jawDrop * 0.65);
    tctx.closePath();
    tctx.fill();
    tctx.stroke();

    // Interactive Sculpt Reticle inside mouth cavity
    const reticleX = 180 + pose.tx * 102;
    const reticleY = 198 + pose.ty * 62;
    tctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    tctx.lineWidth = 1.2;
    tctx.beginPath();
    tctx.arc(reticleX, reticleY, sculpting ? 9 : 6, 0, Math.PI * 2);
    tctx.stroke();
    tctx.fillStyle = '#fff';
    tctx.beginPath();
    tctx.arc(reticleX, reticleY, 2.2, 0, Math.PI * 2);
    tctx.fill();

    // Glottis / Vocal Folds Glow
    const t = performance.now();
    const glow = Math.max(0.18, pose.air);
    const foldW = 9 + (pose.air > 0.05 ? Math.sin(t * 0.05) * 3.5 : 0);
    const glottisGrad = tctx.createRadialGradient(170, 355, 1, 170, 355, 22);
    glottisGrad.addColorStop(0, `rgba(255, 70, 140, ${glow * 0.92})`);
    glottisGrad.addColorStop(1, 'rgba(255, 42, 109, 0)');
    tctx.fillStyle = glottisGrad;
    tctx.beginPath();
    tctx.arc(170, 355, 22, 0, Math.PI * 2);
    tctx.fill();
    tctx.fillStyle = `rgba(255, 180, 210, ${glow})`;
    tctx.beginPath();
    tctx.ellipse(170, 355, foldW, 4.2, 0, 0, Math.PI * 2);
    tctx.fill();

    // Airflow Ribbons & Nasal Wave
    if (pose.air > 0.06) {
      const colors = ['#ff2a6d', '#d946ef', '#7f2bff', '#2bd2ff'];
      const phase = t * 0.01;
      colors.forEach((col, i) => {
        tctx.strokeStyle = col;
        tctx.globalAlpha = pose.air * 0.7;
        tctx.lineWidth = 2;
        tctx.beginPath();
        const y0 = 216 + lipGap * 0.42 + (i - 1.5) * 7.5;
        const x0 = 318 + lipProtrude * 0.55;
        tctx.moveTo(x0, y0);
        tctx.quadraticCurveTo(x0 + 48, y0 + Math.sin(phase + i * 1.1) * (8 + pose.air * 5), 446, y0 + (i - 1.5) * 11);
        tctx.stroke();
      });

      // Nasal airflow mist when velum opens
      if (pose.velum > 0.25) {
        tctx.strokeStyle = '#2bd2ff';
        tctx.globalAlpha = pose.velum * 0.65;
        tctx.lineWidth = 1.8;
        tctx.beginPath();
        tctx.moveTo(328, 178);
        tctx.quadraticCurveTo(368, 162 + Math.sin(phase * 1.4) * 5, 420, 152);
        tctx.stroke();
      }
      tctx.globalAlpha = 1;
    }

    // Turbulent Fricative / Consonant Particles at teeth/lips
    if (pose.fric > 0.15) {
      for (let i = 0; i < 3; i++) {
        fricParticles.push({
          x: 300 + Math.random() * 14,
          y: 218 + (Math.random() - 0.5) * 16,
          vx: 2.2 + Math.random() * 2.8,
          vy: (Math.random() - 0.5) * 1.8,
          life: 1.0
        });
      }
    }
    fricParticles = fricParticles.filter((p) => p.life > 0.04);
    fricParticles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life *= 0.88;
      tctx.fillStyle = `rgba(43, 210, 255, ${p.life * 0.85})`;
      tctx.beginPath();
      tctx.arc(p.x, p.y, 1.8 + (1 - p.life) * 2, 0, Math.PI * 2);
      tctx.fill();
    });

    // Subtle Anatomical Callout Labels
    tctx.fillStyle = 'rgba(200, 170, 220, 0.55)';
    tctx.font = '600 9px ui-monospace, SFMono-Regular, monospace';
    tctx.fillText('NASAL', 216, 134);
    tctx.fillText('PALATE', 240, 168);
    tctx.fillText('VELUM', 152, 200);
    tctx.fillText('TONGUE', 194, 286 + jawDrop * 0.3);
    tctx.fillText('LARYNX', 108, 360);

    tctx.restore();
  }

  // --- Visualizer 2: Pitch Roll (Upcoming Song Preview + Live Vibrato Contour) ---
  function drawPitchRoll() {
    const { c: pctx, w, h } = setupCanvas(pitchCanvas, 128);
    pctx.clearRect(0, 0, w, h);

    const minMidi = 48; // C3
    const maxMidi = 76; // E5
    const midiToY = (m) => h - 10 - ((m - minMidi) / (maxMidi - minMidi)) * (h - 20);

    // Pitch Grid & Labels
    [48, 55, 60, 67, 72].forEach((m) => {
      const y = midiToY(m);
      pctx.strokeStyle = m === 60 ? 'rgba(255, 42, 109, 0.25)' : 'rgba(120, 70, 150, 0.16)';
      pctx.lineWidth = 1;
      pctx.beginPath(); pctx.moveTo(0, y); pctx.lineTo(w, y); pctx.stroke();
      pctx.fillStyle = 'rgba(180, 145, 205, 0.55)';
      pctx.font = '600 9px ui-monospace, SFMono-Regular, monospace';
      pctx.fillText(midiToLabel(m), 5, y - 3);
    });

    const playheadX = w * 0.52;
    const windowMs = 6000;
    const now = performance.now();

    // Draw upcoming song notes (right of playhead!)
    if (currentSong && Array.isArray(currentSong.events)) {
      const beatSec = getBeatSec();
      const elapsedBeats = isPlaying
        ? (now - currentSongStartMs) / 1000 / beatSec
        : (currentSongOffsets[songIndex] || 0);

      currentSong.events.forEach((ev, i) => {
        const startMs = (currentSongOffsets[i] - elapsedBeats) * beatSec * 1000;
        const durMs = (ev.dur || 0.5) * beatSec * 1000;
        const x1 = playheadX + (startMs / (windowMs / 2)) * (w - playheadX);
        const bw = Math.max(8, (durMs / (windowMs / 2)) * (w - playheadX) - 2);
        if (x1 + bw < 0 || x1 > w) return;
        const m = noteToMidi(ev.note || 'C4') + ((PROFILES[activeProfile] && PROFILES[activeProfile].semiOffset) || 0);
        const y = midiToY(Math.max(minMidi, Math.min(maxMidi, m)));
        const isCurrent = i === songIndex - (isPlaying ? 1 : 0);
        pctx.fillStyle = isCurrent ? 'rgba(255, 42, 109, 0.45)' : 'rgba(127, 43, 255, 0.24)';
        pctx.strokeStyle = isCurrent ? '#ff5da2' : 'rgba(190, 110, 255, 0.55)';
        pctx.lineWidth = 1.2;
        pctx.beginPath();
        pctx.roundRect(x1, y - 5, bw, 10, 3);
        pctx.fill();
        pctx.stroke();
        if (bw > 24 && ev.lyric) {
          pctx.fillStyle = isCurrent ? '#fff' : 'rgba(240, 220, 255, 0.72)';
          pctx.font = '600 9px ui-sans-serif, system-ui, sans-serif';
          pctx.fillText(ev.lyric, x1 + 4, y + 3);
        }
      });
    }

    // Playhead line
    pctx.strokeStyle = 'rgba(43, 210, 255, 0.55)';
    pctx.lineWidth = 1.5;
    pctx.beginPath(); pctx.moveTo(playheadX, 0); pctx.lineTo(playheadX, h); pctx.stroke();

    // Sample live instantaneous frequency for smooth contour line
    if (pose.air > 0.08) {
      const vibCents = (Math.sin(now * 0.001 * Math.PI * 2 * (PROFILES[activeProfile].vibRate)) * vibEnvGain.gain.value);
      const instFreq = currentFreq * Math.pow(2, vibCents / 1200);
      pitchTrace.push({ time: now, freq: instFreq, amp: pose.air });
    } else {
      pitchTrace.push({ time: now, freq: null, amp: 0 });
    }
    pitchTrace = pitchTrace.filter((p) => now - p.time < windowMs * 0.6);

    // Draw continuous glowing pitch contour
    pctx.lineWidth = 2.6;
    pctx.strokeStyle = '#ff4d94';
    pctx.shadowColor = '#ff2a6d';
    pctx.shadowBlur = 8;
    pctx.beginPath();
    let drawing = false;
    pitchTrace.forEach((pt) => {
      if (!pt.freq) { drawing = false; return; }
      const age = now - pt.time;
      const x = playheadX - (age / (windowMs / 2)) * playheadX;
      const m = 69 + 12 * Math.log2(pt.freq / 440);
      const y = midiToY(Math.max(minMidi, Math.min(maxMidi, m)));
      if (!drawing) { pctx.moveTo(x, y); drawing = true; }
      else pctx.lineTo(x, y);
    });
    pctx.stroke();
    pctx.shadowBlur = 0;

    // Active playhead dot
    if (pose.air > 0.1) {
      const m = 69 + 12 * Math.log2(currentFreq / 440);
      const y = midiToY(Math.max(minMidi, Math.min(maxMidi, m)));
      pctx.fillStyle = '#fff';
      pctx.shadowColor = '#2bd2ff';
      pctx.shadowBlur = 12;
      pctx.beginPath(); pctx.arc(playheadX, y, 4.2, 0, Math.PI * 2); pctx.fill();
      pctx.shadowBlur = 0;
    }
  }

  // --- Visualizer 3: Log-Frequency Formant Spectrum Analyzer ---
  function drawSpectrum() {
    const { c: sctx, w, h } = setupCanvas(specCanvas, 132);
    sctx.clearRect(0, 0, w, h);

    analyser.getByteFrequencyData(freqData);
    const minF = 80;
    const maxF = 6000;
    const nyquist = ctx.sampleRate / 2;
    const freqToX = (f) => ((Math.log10(Math.max(minF, Math.min(maxF, f))) - Math.log10(minF)) /
      (Math.log10(maxF) - Math.log10(minF))) * w;

    // Grid lines
    sctx.strokeStyle = 'rgba(130, 80, 165, 0.16)';
    sctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach((r) => {
      const y = h - r * (h - 16);
      sctx.beginPath(); sctx.moveTo(0, y); sctx.lineTo(w, y); sctx.stroke();
    });

    const ticks = [100, 250, 500, 1000, 2000, 4000];
    sctx.font = '600 9px ui-monospace, SFMono-Regular, monospace';
    ticks.forEach((tf) => {
      const x = freqToX(tf);
      sctx.strokeStyle = 'rgba(130, 80, 165, 0.18)';
      sctx.beginPath(); sctx.moveTo(x, 0); sctx.lineTo(x, h); sctx.stroke();
      sctx.fillStyle = 'rgba(180, 145, 205, 0.52)';
      sctx.fillText(tf >= 1000 ? `${tf / 1000}k` : `${tf}`, x + 3, h - 4);
    });

    // Build smooth spectrum curve & peak hold
    const grad = sctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, 'rgba(255, 42, 109, 0.85)');
    grad.addColorStop(0.42, 'rgba(185, 43, 158, 0.8)');
    grad.addColorStop(0.75, 'rgba(127, 43, 255, 0.8)');
    grad.addColorStop(1, 'rgba(43, 210, 255, 0.85)');

    sctx.beginPath();
    sctx.moveTo(0, h);
    const binCount = freqData.length;
    const peakPts = [];
    for (let i = 1; i < binCount; i++) {
      const f = (i / binCount) * nyquist;
      if (f < minF || f > maxF) continue;
      const val = freqData[i] / 255;
      peakHold[i] = Math.max(val, peakHold[i] * 0.965);
      const x = freqToX(f);
      const y = h - 14 - val * (h - 24);
      sctx.lineTo(x, y);
      peakPts.push([x, h - 14 - peakHold[i] * (h - 24)]);
    }
    sctx.lineTo(w, h);
    sctx.closePath();
    sctx.fillStyle = grad;
    sctx.globalAlpha = 0.34;
    sctx.fill();
    sctx.globalAlpha = 1;

    // Bright spectrum outline
    sctx.beginPath();
    let started = false;
    for (let i = 1; i < binCount; i++) {
      const f = (i / binCount) * nyquist;
      if (f < minF || f > maxF) continue;
      const x = freqToX(f);
      const y = h - 14 - (freqData[i] / 255) * (h - 24);
      if (!started) { sctx.moveTo(x, y); started = true; } else sctx.lineTo(x, y);
    }
    sctx.strokeStyle = '#ff72b0';
    sctx.lineWidth = 1.8;
    sctx.stroke();

    // Peak hold trace
    if (peakPts.length > 2) {
      sctx.beginPath();
      peakPts.forEach(([x, y], idx) => (idx === 0 ? sctx.moveTo(x, y) : sctx.lineTo(x, y)));
      sctx.strokeStyle = 'rgba(43, 210, 255, 0.38)';
      sctx.lineWidth = 1;
      sctx.stroke();
    }

    // Live Formant Target Markers (F1 - F4)
    const fColors = ['#ff2a6d', '#e879f9', '#8b5cf6', '#2bd2ff'];
    currentFormants.forEach((fVal, i) => {
      const x = freqToX(fVal);
      sctx.strokeStyle = fColors[i];
      sctx.globalAlpha = 0.72;
      sctx.setLineDash([3, 3]);
      sctx.lineWidth = 1.2;
      sctx.beginPath(); sctx.moveTo(x, 12); sctx.lineTo(x, h - 14); sctx.stroke();
      sctx.setLineDash([]);
      sctx.globalAlpha = 1;
      sctx.fillStyle = fColors[i];
      sctx.font = '700 9px ui-monospace, SFMono-Regular, monospace';
      sctx.fillText(`F${i + 1}`, x + 3, 12);
    });
  }

  function animate() {
    drawVocalTract();
    drawPitchRoll();
    drawSpectrum();
    requestAnimationFrame(animate);
  }

  // Boot
  setProfile('alto');
  setVowel('a');
  loadSongFromPath(songSelect.value);
  animate();
})();
