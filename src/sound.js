/**
 * Organic Natural Nigerian Street Audio & Spatial Voiceover Engine — ZERO MUSIC, ZERO ROBOTIC BEEPS!
 *
 * Features:
 * - Multi-layered natural outdoor street ambience (distant traffic rumble, soft market crowd murmur,
 *   passing car wind whooshes, realistic distant bus/taxi horns)
 * - Natural tropical rain downpour + rolling multi-stage thunder
 * - Stereo-panned Nigerian voices with outdoor air EQ & subtle street slapback reflection
 * - Acoustic noise-sculpted physical SFX (real tactile laptop keys, paper Naira flutter,
 *   sneaker-on-asphalt footsteps, breathy police pea-whistle, muffled V8/Okada rumble, crashes)
 */

const VOICE_FILES = {
  catch_am_intro: '/audio/catch_am_intro.mp3',
  catch_am_chase: '/audio/catch_am_chase.mp3',
  front_police: '/audio/front_police.mp3',
  busted: '/audio/busted.mp3',
  buy_suya: '/audio/buy_suya.mp3',
  buy_garri: '/audio/buy_garri.mp3',
  buy_water_gala: '/audio/buy_water_gala.mp3',
  buy_bole: '/audio/buy_bole.mp3',
  buy_puffpuff: '/audio/buy_puffpuff.mp3',
  hawker_crash: '/audio/hawker_crash.mp3',
  danfo_conductor: '/audio/danfo_conductor.mp3',
  gle_boost: '/audio/gle_boost.mp3',
  uber_boost: '/audio/uber_boost.mp3',
  okada_boost: '/audio/okada_boost.mp3',
  rain_alert: '/audio/rain_alert.mp3',
  nepa_off: '/audio/nepa_off.mp3',
  nepa_on: '/audio/nepa_on.mp3',
  shortcut_lucky: '/audio/shortcut_lucky.mp3',
  shortcut_deadend: '/audio/shortcut_deadend.mp3',
  naira_rain: '/audio/naira_rain.mp3',
  // Oyo / Ibadan
  oyo_catch_am: '/audio/oyo_catch_am.mp3',
  oyo_amala: '/audio/oyo_amala.mp3',
  oyo_akara: '/audio/oyo_akara.mp3',
  oyo_micra: '/audio/oyo_micra.mp3',
  // Abuja / FCT
  abuja_catch_am: '/audio/abuja_catch_am.mp3',
  abuja_kilishi: '/audio/abuja_kilishi.mp3',
  abuja_fura: '/audio/abuja_fura.mp3',
  abuja_taxi: '/audio/abuja_taxi.mp3',
  // Port Harcourt
  ph_catch_am: '/audio/ph_catch_am.mp3',
  ph_bole: '/audio/ph_bole.mp3',
  ph_peppersoup: '/audio/ph_peppersoup.mp3',
  ph_bus: '/audio/ph_bus.mp3',
  // Benin / Edo
  benin_catch_am: '/audio/benin_catch_am.mp3',
  benin_banga: '/audio/benin_banga.mp3',
  benin_yam: '/audio/benin_yam.mp3',
  benin_bus: '/audio/benin_bus.mp3',
  // Background natural street crowd & acapella vocal loops (NO music!)
  crowd_murmur_1: '/audio/crowd_murmur_1.mp3',
  crowd_murmur_2: '/audio/crowd_murmur_2.mp3',
  acapella_chant: '/audio/acapella_chant.mp3',
};

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.streetBus = null;
    this.muted = false;

    this.whiteBuffer = null;
    this.pinkBuffer = null;
    this.brownBuffer = null;

    this.voiceBuffers = new Map();
    this.voiceLoading = false;
    this.currentVoiceSource = null;
    this.currentHtmlAudio = null;
    this.lastVoiceTime = 0;

    // Continuous natural environmental layers (NO music!)
    this.trafficGain = null;
    this.crowdGain = null;
    this.rainLowGain = null;
    this.rainPatterGain = null;
    this.bedBus = null;
    this.bedActive = false;
    this.bedSources = [];
    this.clapInterval = null;
    this.clapStep = 0;

    // Vehicle engine nodes
    this.engineNodes = [];
    this.footStepAlt = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 22;
      comp.ratio.value = 4.5;
      comp.attack.value = 0.008;
      comp.release.value = 0.18;

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.92;
      this.master.connect(comp).connect(this.ctx.destination);

      // Subtle open-air street reflection bus (makes shouts, horns & whistles sound truly outdoors!)
      this.streetBus = this.ctx.createGain();
      this.streetBus.gain.value = 1.0;

      const slapDelay = this.ctx.createDelay(0.25);
      slapDelay.delayTime.value = 0.092;
      const slapFilter = this.ctx.createBiquadFilter();
      slapFilter.type = 'lowpass';
      slapFilter.frequency.value = 2100;
      const slapGain = this.ctx.createGain();
      slapGain.gain.value = 0.14;

      this.streetBus.connect(this.master);
      this.streetBus.connect(slapDelay).connect(slapFilter).connect(slapGain).connect(this.master);

      // Dedicated duckable bus for living street crowd chatter + acapella pulse
      this.bedBus = this.ctx.createGain();
      this.bedBus.gain.value = 0.0;
      this.bedBus.connect(this.master);

      this._createNoiseBuffers();
      this._initNaturalAmbience();
      this._preloadVoices();
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.92, this.ctx.currentTime, 0.04);
    }
    if (this.muted && this.currentHtmlAudio) {
      this.currentHtmlAudio.pause();
    }
    return this.muted;
  }

  _createNoiseBuffers() {
    const sr = this.ctx.sampleRate;
    const len = sr * 4.0;

    // 1. White noise (crisp transients, paper, rain patter, gravel)
    const white = this.ctx.createBuffer(1, len, sr);
    const wData = white.getChannelData(0);
    for (let i = 0; i < len; i++) {
      wData[i] = Math.random() * 2 - 1;
    }
    this.whiteBuffer = white;

    // 2. Pink noise (rain, crowd murmur, wind)
    const pink = this.ctx.createBuffer(1, len, sr);
    const pData = pink.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      pData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }
    this.pinkBuffer = pink;

    // 3. Brown noise (warm rolling distant traffic, thunder, deep V8 air)
    const brown = this.ctx.createBuffer(1, len, sr);
    const brData = brown.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      brData[i] = last * 3.4;
    }
    this.brownBuffer = brown;
  }

  _initNaturalAmbience() {
    if (!this.ctx || !this.brownBuffer || !this.pinkBuffer) return;

    // A. Distant City Expressway Traffic Bed (organic slow swell like real moving vehicles)
    const trafficSrc = this.ctx.createBufferSource();
    trafficSrc.buffer = this.brownBuffer;
    trafficSrc.loop = true;

    const trafficLp = this.ctx.createBiquadFilter();
    trafficLp.type = 'lowpass';
    trafficLp.frequency.value = 240;

    // Gentle organic swell LFO
    const trafficLfo = this.ctx.createOscillator();
    const trafficLfoGain = this.ctx.createGain();
    trafficLfo.frequency.value = 0.14;
    trafficLfoGain.gain.value = 65;
    trafficLfo.connect(trafficLfoGain).connect(trafficLp.frequency);
    trafficLfo.start();

    this.trafficGain = this.ctx.createGain();
    this.trafficGain.gain.value = 0;
    trafficSrc.connect(trafficLp).connect(this.trafficGain).connect(this.master);
    trafficSrc.start();

    // B. Distant Bustling Outdoor Market / Crowd Murmur (warm vocal-band air)
    const crowdSrc = this.ctx.createBufferSource();
    crowdSrc.buffer = this.pinkBuffer;
    crowdSrc.loop = true;

    const crowdBp = this.ctx.createBiquadFilter();
    crowdBp.type = 'bandpass';
    crowdBp.frequency.value = 680;
    crowdBp.Q.value = 0.9;

    const crowdLfo = this.ctx.createOscillator();
    const crowdLfoGain = this.ctx.createGain();
    crowdLfo.frequency.value = 0.23;
    crowdLfoGain.gain.value = 180;
    crowdLfo.connect(crowdLfoGain).connect(crowdBp.frequency);
    crowdLfo.start();

    this.crowdGain = this.ctx.createGain();
    this.crowdGain.gain.value = 0;
    crowdSrc.connect(crowdBp).connect(this.crowdGain).connect(this.master);
    crowdSrc.start();

    // C. Natural Tropical Rain (Dual-layer: warm steady rain curtain + crisp roof/asphalt patter)
    const rainLowSrc = this.ctx.createBufferSource();
    rainLowSrc.buffer = this.pinkBuffer;
    rainLowSrc.loop = true;
    const rainLowFilter = this.ctx.createBiquadFilter();
    rainLowFilter.type = 'lowpass';
    rainLowFilter.frequency.value = 1800;
    this.rainLowGain = this.ctx.createGain();
    this.rainLowGain.gain.value = 0;
    rainLowSrc.connect(rainLowFilter).connect(this.rainLowGain).connect(this.master);
    rainLowSrc.start();

    const rainPatterSrc = this.ctx.createBufferSource();
    rainPatterSrc.buffer = this.whiteBuffer;
    rainPatterSrc.loop = true;
    const rainPatterBp = this.ctx.createBiquadFilter();
    rainPatterBp.type = 'bandpass';
    rainPatterBp.frequency.value = 4600;
    rainPatterBp.Q.value = 0.65;
    this.rainPatterGain = this.ctx.createGain();
    this.rainPatterGain.gain.value = 0;
    rainPatterSrc.connect(rainPatterBp).connect(this.rainPatterGain).connect(this.master);
    rainPatterSrc.start();
  }

  async _preloadVoices() {
    if (this.voiceLoading || !this.ctx) return;
    this.voiceLoading = true;
    const entries = Object.entries(VOICE_FILES);
    await Promise.allSettled(
      entries.map(async ([key, file]) => {
        try {
          const res = await fetch(file);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          const decoded = await this.ctx.decodeAudioData(arr);
          this.voiceBuffers.set(key, decoded);
        } catch {
          // Fallback to HTMLAudio if needed
        }
      })
    );
    if (this.bedActive && this.bedSources.length === 0) {
      this._startVocalCrowdBed();
    }
  }

  _startVocalCrowdBed() {
    if (!this.ctx || !this.bedBus || this.bedSources.length > 0) return;

    const layers = [
      { key: 'crowd_murmur_1', pan: -0.52, lpFreq: 1750, gain: 0.28, offset: 0 },
      { key: 'crowd_murmur_2', pan: 0.52, lpFreq: 1650, gain: 0.25, offset: 2.1 },
      { key: 'acapella_chant', pan: 0.0, lpFreq: 2100, gain: 0.22, offset: 0.6 },
    ];

    layers.forEach((l) => {
      const buf = this.voiceBuffers.get(l.key);
      if (!buf) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 180;

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = l.lpFreq;

      const g = this.ctx.createGain();
      g.gain.value = l.gain;

      src.connect(hp).connect(lp).connect(g);
      if (typeof this.ctx.createStereoPanner === 'function') {
        const p = this.ctx.createStereoPanner();
        p.pan.value = l.pan;
        g.connect(p).connect(this.bedBus);
      } else {
        g.connect(this.bedBus);
      }

      src.start(0, l.offset % Math.max(0.5, buf.duration - 0.1));
      this.bedSources.push(src);
    });
  }

  _playBodyClap(accent = false) {
    if (!this._ready() || !this.whiteBuffer || !this.bedBus) return;
    const now = this.ctx.currentTime;
    // Layered human hand-clap (3 micro-bursts 8ms apart — sounds like real outdoor street clapping!)
    [0, 0.009, 0.019].forEach((off, idx) => {
      const t = now + off;
      const src = this.ctx.createBufferSource();
      src.buffer = this.whiteBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1150 + idx * 220;
      bp.Q.value = 1.6;
      const g = this.ctx.createGain();
      const amp = (accent ? 0.14 : 0.08) * (idx === 2 ? 1.0 : 0.6);
      g.gain.setValueAtTime(amp, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      src.connect(bp).connect(g).connect(this.bedBus);
      src.start(t);
      src.stop(t + 0.06);
    });
  }

  _duckBed(durationSec = 1.8) {
    if (!this.ctx || !this.bedBus || !this.bedActive) return;
    const now = this.ctx.currentTime;
    this.bedBus.gain.cancelScheduledValues(now);
    this.bedBus.gain.setTargetAtTime(0.42, now, 0.08);
    this.bedBus.gain.setTargetAtTime(1.0, now + durationSec, 0.45);
  }

  _ready() {
    if (this.muted) return false;
    if (!this.ctx) this.unlock();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  /**
   * Play a natural spatialized outdoor Nigerian voiceover (zero screen subtitle!)
   * @param {string} key
   * @param {boolean} priority
   * @param {number} pan - Stereo pan (-0.7 left sidewalk, 0 center, +0.7 right sidewalk)
   */
  playVoice(key, priority = false, pan = 0) {
    const file = VOICE_FILES[key];
    if (!file || !this._ready()) return;

    const nowMs = performance.now();
    if (!priority && nowMs - this.lastVoiceTime < 3400) return;
    this.lastVoiceTime = nowMs;

    if (priority) {
      try {
        if (this.currentVoiceSource) this.currentVoiceSource.stop();
      } catch {}
      if (this.currentHtmlAudio) this.currentHtmlAudio.pause();
    }

    const buf = this.voiceBuffers.get(key);
    if (buf && this.ctx) {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      // Outdoor natural air EQ (removes dry studio close-mic harshness so it blends into the street!)
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 140;

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = priority ? 5600 : 4200; // Distant sidewalk stalls sound slightly softer & further

      const g = this.ctx.createGain();
      g.gain.value = priority ? 1.05 : 0.72;

      let tail = g;
      if (typeof this.ctx.createStereoPanner === 'function') {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-0.75, Math.min(0.75, pan));
        g.connect(panner);
        tail = panner;
      }

      src.connect(hp).connect(lp).connect(g);
      tail.connect(this.streetBus);
      src.start(0);
      this.currentVoiceSource = src;
      this._duckBed(Math.min(3.0, buf.duration * 0.85));
    } else {
      try {
        const audio = new Audio(file);
        audio.volume = this.muted ? 0 : priority ? 0.85 : 0.62;
        audio.play().catch(() => {});
        this.currentHtmlAudio = audio;
      } catch {}
    }
  }

  // ==================== CONTINUOUS NATURAL ENVIRONMENT ====================

  setCityAmbience(active) {
    this.bedActive = active;
    if (!this.ctx || !this.trafficGain || !this.crowdGain) return;
    const now = this.ctx.currentTime;
    this.trafficGain.gain.setTargetAtTime(active ? 0.24 : 0, now, 0.55);
    this.crowdGain.gain.setTargetAtTime(active ? 0.14 : 0, now, 0.65);

    if (this.bedBus) {
      this.bedBus.gain.setTargetAtTime(active ? 1.0 : 0.0, now, 0.5);
    }

    if (active) {
      this._startVocalCrowdBed();
      if (!this.clapInterval) {
        this.clapStep = 0;
        // Organic street acapella handclap pattern (1-2-rest-clap rhythm — zero instruments!)
        this.clapInterval = setInterval(() => {
          if (!this.bedActive || this.muted) return;
          const beat = this.clapStep % 4;
          if (beat === 1 || beat === 3) {
            this._playBodyClap(beat === 3);
          }
          this.clapStep++;
        }, 310);
      }
    } else if (this.clapInterval) {
      clearInterval(this.clapInterval);
      this.clapInterval = null;
    }
  }

  playRevive() {
    if (!this._ready()) return;
    this.playMoneyBurst();
    this.playJump();
  }

  setRain(active) {
    if (!this.ctx || !this.rainLowGain || !this.rainPatterGain) return;
    const now = this.ctx.currentTime;
    this.rainLowGain.gain.setTargetAtTime(active ? 0.42 : 0, now, 0.7);
    this.rainPatterGain.gain.setTargetAtTime(active ? 0.08 : 0, now, 0.7);
  }

  /**
   * Subtle natural passing car / breeze Doppler whoosh!
   */
  playPassingTraffic(pan = 0) {
    if (!this._ready() || !this.brownBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.brownBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(180, now);
    bp.frequency.exponentialRampToValueAtTime(520, now + 0.35);
    bp.frequency.exponentialRampToValueAtTime(140, now + 0.9);
    bp.Q.value = 1.2;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.35);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.92);

    src.connect(bp).connect(g);
    if (typeof this.ctx.createStereoPanner === 'function') {
      const p = this.ctx.createStereoPanner();
      p.pan.value = pan;
      g.connect(p).connect(this.master);
    } else {
      g.connect(this.master);
    }
    src.start(now);
    src.stop(now + 0.95);
  }

  /**
   * Natural muffled vehicle engine & road-tire roar (GLE V8, Uber sedan, Okada bike)
   */
  setVehicleEngine(type) {
    this.engineNodes.forEach((n) => {
      try {
        n.stop();
      } catch {}
    });
    this.engineNodes = [];
    if (!type || !this._ready() || !this.brownBuffer) return;

    const now = this.ctx.currentTime;

    // Layer 1: Filtered tire & wind road roar (makes vehicles feel physically grounded!)
    const roadSrc = this.ctx.createBufferSource();
    roadSrc.buffer = this.brownBuffer;
    roadSrc.loop = true;
    const roadLp = this.ctx.createBiquadFilter();
    roadLp.type = 'lowpass';
    roadLp.frequency.value = type === 'gle' ? 310 : type === 'okada' ? 520 : 240;
    const roadGain = this.ctx.createGain();
    roadGain.gain.value = type === 'gle' ? 0.28 : 0.2;
    roadSrc.connect(roadLp).connect(roadGain).connect(this.master);
    roadSrc.start(now);
    this.engineNodes.push(roadSrc);

    // Layer 2: Soft muffled cylinder thrum (heavily low-passed so it never sounds robotic!)
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = type === 'gle' ? 56 : type === 'okada' ? 118 : 74;
    const engLp = this.ctx.createBiquadFilter();
    engLp.type = 'lowpass';
    engLp.frequency.value = type === 'okada' ? 290 : 165;
    const engGain = this.ctx.createGain();
    engGain.gain.value = type === 'gle' ? 0.24 : type === 'okada' ? 0.16 : 0.11;
    osc.connect(engLp).connect(engGain).connect(this.master);
    osc.start(now);
    this.engineNodes.push(osc);
  }

  // ==================== ORGANIC PHYSICAL SOUND EFFECTS ====================

  /**
   * Realistic tactile laptop key-tap click (pure acoustic transient, zero beep!)
   */
  playLaptopClick() {
    if (!this._ready() || !this.whiteBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.whiteBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2600 + Math.random() * 900;
    bp.Q.value = 2.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
    src.connect(bp).connect(g).connect(this.master);
    src.start(now);
    src.stop(now + 0.022);
  }

  /**
   * Crisp paper Naira bill flutter cascade (sounds like fanning stacks of banknotes!)
   */
  playMoneyBurst() {
    if (!this._ready() || !this.whiteBuffer) return;
    const now = this.ctx.currentTime;
    // 7 staggered paper-bill snaps
    for (let i = 0; i < 7; i++) {
      const t = now + i * 0.048;
      const src = this.ctx.createBufferSource();
      src.buffer = this.whiteBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2400 + Math.random() * 1400;
      bp.Q.value = 1.4;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.24, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
      src.connect(bp).connect(g).connect(this.master);
      src.start(t);
      src.stop(t + 0.09);
    }
  }

  /**
   * Realistic airy brass Police Pea-Whistle with breath turbulence & street echo!
   */
  playPoliceWhistle(duration = 0.52) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;

    // Whistle tone with organic pea-trill AM + FM
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2680, now);
    osc.frequency.linearRampToValueAtTime(2840, now + duration * 0.55);
    osc.frequency.linearRampToValueAtTime(2620, now + duration);

    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 31 + Math.random() * 6;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 145;
    lfo.connect(lfoGain).connect(osc.frequency);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.26, now + 0.035);
    g.gain.setValueAtTime(0.24, now + duration - 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(g).connect(this.streetBus);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + duration + 0.02);
    lfo.stop(now + duration + 0.02);

    // Airy breath hiss layer (what makes a real whistle sound human instead of a sine beep!)
    if (this.whiteBuffer) {
      const air = this.ctx.createBufferSource();
      air.buffer = this.whiteBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 3100;
      bp.Q.value = 2.5;
      const ag = this.ctx.createGain();
      ag.gain.setValueAtTime(0.001, now);
      ag.gain.linearRampToValueAtTime(0.14, now + 0.04);
      ag.gain.exponentialRampToValueAtTime(0.001, now + duration);
      air.connect(bp).connect(ag).connect(this.streetBus);
      air.start(now);
      air.stop(now + duration + 0.02);
    }
  }

  /**
   * Natural distant brassy car/Danfo horn (bandpass-warmed dual-tone, outdoor reverb!)
   */
  playDanfoHorn(pan = 0) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const pips = Math.random() < 0.5 ? [0, 0.2] : [0];
    pips.forEach((offset) => {
      const t = now + offset;
      const mix = this.ctx.createGain();
      mix.gain.setValueAtTime(0.001, t);
      mix.gain.linearRampToValueAtTime(0.14, t + 0.025);
      mix.gain.setValueAtTime(0.13, t + 0.12);
      mix.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

      // Horn bell acoustic resonance filter (kills harsh digital buzz!)
      const bell = this.ctx.createBiquadFilter();
      bell.type = 'bandpass';
      bell.frequency.value = 880;
      bell.Q.value = 1.6;

      [370, 466].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t);
        osc.connect(bell);
        osc.start(t);
        osc.stop(t + 0.19);
      });

      bell.connect(mix);
      if (typeof this.ctx.createStereoPanner === 'function') {
        const p = this.ctx.createStereoPanner();
        p.pan.value = pan;
        mix.connect(p).connect(this.streetBus);
      } else {
        mix.connect(this.streetBus);
      }
    });
  }

  /**
   * Deep realistic rolling distant thunder
   */
  playThunder() {
    if (!this._ready() || !this.brownBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.brownBuffer;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(210, now);
    lp.frequency.exponentialRampToValueAtTime(62, now + 2.2);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.75, now + 0.14);
    g.gain.linearRampToValueAtTime(0.45, now + 0.55);
    g.gain.linearRampToValueAtTime(0.62, now + 0.85);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.35);

    src.connect(lp).connect(g).connect(this.master);
    src.start(now);
    src.stop(now + 2.4);
  }

  /**
   * Realistic NEPA transformer relay clunk + subtle power hum drop/return
   */
  playPowerOutage(restored = false) {
    if (!this._ready() || !this.whiteBuffer) return;
    const now = this.ctx.currentTime;
    // Heavy electrical breaker clunk
    const src = this.ctx.createBufferSource();
    src.buffer = this.whiteBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = restored ? 780 : 420;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.42, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    src.connect(bp).connect(g).connect(this.streetBus);
    src.start(now);
    src.stop(now + 0.15);
  }

  /**
   * Natural rubber sneaker-on-asphalt footstep (alternating left/right weight + grit scuff)
   */
  playFootstep(fast = false) {
    if (!this._ready() || !this.pinkBuffer) return;
    const now = this.ctx.currentTime;
    this.footStepAlt = !this.footStepAlt;

    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuffer;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = (fast ? 340 : 270) + (this.footStepAlt ? 25 : -20);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    src.connect(lp).connect(g).connect(this.master);
    src.start(now);
    src.stop(now + 0.07);
  }

  /**
   * Natural clothing / air rush when dodging lanes
   */
  playSwipe() {
    if (!this._ready() || !this.pinkBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(520, now);
    bp.frequency.exponentialRampToValueAtTime(1350, now + 0.1);
    bp.Q.value = 0.9;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    src.connect(bp).connect(g).connect(this.master);
    src.start(now);
    src.stop(now + 0.13);
  }

  /**
   * Natural athletic shoe push-off & upward air whoosh (zero cartoon sine boing!)
   */
  playJump() {
    if (!this._ready() || !this.pinkBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(360, now);
    bp.frequency.exponentialRampToValueAtTime(1100, now + 0.14);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.26, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(bp).connect(g).connect(this.master);
    src.start(now);
    src.stop(now + 0.17);
  }

  /**
   * Natural denim/sneaker slide scrape on asphalt
   */
  playSlide() {
    if (!this._ready() || !this.pinkBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1250, now);
    bp.frequency.exponentialRampToValueAtTime(420, now + 0.26);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.26, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    src.connect(bp).connect(g).connect(this.master);
    src.start(now);
    src.stop(now + 0.29);
  }

  /**
   * Subtle, pleasant acoustic coin clink / paper bill grab
   */
  playCoin(combo = 0) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const base = 1180 + Math.min(combo, 10) * 32;
    [base, base * 1.498].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(i === 0 ? 0.14 : 0.06, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + (i === 0 ? 0.14 : 0.09));
      osc.connect(g).connect(this.master);
      osc.start(now);
      osc.stop(now + 0.15);
    });
  }

  /**
   * Authentic hot street-grill sizzle + crisp bite
   */
  playSuyaEat() {
    if (!this._ready() || !this.whiteBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.whiteBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3400;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    src.connect(hp).connect(g).connect(this.master);
    src.start(now);
    src.stop(now + 0.36);
  }

  /**
   * Natural vehicle startup (muffled V8 deep ignition, Uber soft horn, Okada exhaust throttle)
   */
  playVehicleStart(type) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    if (type === 'uber') {
      this.playDanfoHorn(0);
      return;
    }
    if (this.brownBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.brownBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(type === 'gle' ? 160 : 280, now);
      lp.frequency.exponentialRampToValueAtTime(type === 'gle' ? 460 : 680, now + 0.32);
      lp.frequency.exponentialRampToValueAtTime(220, now + 0.65);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.01, now);
      g.gain.linearRampToValueAtTime(0.45, now + 0.14);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
      src.connect(lp).connect(g).connect(this.streetBus);
      src.start(now);
      src.stop(now + 0.7);
    }
  }

  /**
   * Physical impact thud + scattered tray/debris clatter
   */
  playCrash(heavy = true) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;

    if (this.brownBuffer) {
      const thud = this.ctx.createBufferSource();
      thud.buffer = this.brownBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(heavy ? 180 : 240, now);
      lp.frequency.exponentialRampToValueAtTime(48, now + 0.28);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(heavy ? 0.72 : 0.45, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      thud.connect(lp).connect(g).connect(this.streetBus);
      thud.start(now);
      thud.stop(now + 0.34);
    }

    if (this.whiteBuffer) {
      const clatter = this.ctx.createBufferSource();
      clatter.buffer = this.whiteBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1400;
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(heavy ? 0.34 : 0.22, now);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      clatter.connect(bp).connect(cg).connect(this.streetBus);
      clatter.start(now);
      clatter.stop(now + 0.26);
    }
  }

  /**
   * Natural distant police whistle alert (replaces robotic square-wave alert!)
   */
  playAlert() {
    this.playPoliceWhistle(0.28);
  }

  /**
   * Shortcut outcome audio (clean paper-money whoosh vs brake screech/thud — zero robot buzzer!)
   */
  playShortcut(isLucky) {
    if (isLucky) {
      this.playMoneyBurst();
    } else {
      this.playSlide();
      this.playCrash(false);
    }
  }

  playBusted() {
    this.setVehicleEngine(null);
    this.setRain(false);
    this.setCityAmbience(false);
    this.playPoliceWhistle(0.58);
    this.playCrash(true);
    setTimeout(() => this.playVoice('busted', true, 0), 320);
  }
}
