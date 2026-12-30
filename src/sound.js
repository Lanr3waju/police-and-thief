/**
 * ADAPTIVE GAMEPLAY-SITUATION AUDIO ENGINE — Powered by Real CC0 Freesound.org Recordings (ZERO MUSIC!)
 *
 * Dynamically adapts in real time to:
 * - Normal running -> soft wind, city street ambience, real asphalt footsteps
 * - Player runs faster -> stronger/brighter rushing wind + faster footstep playbackRate
 * - Collecting coins -> crisp real metallic coin clink
 * - Jumping -> short air swoosh (footsteps pause while airborne)
 * - Sliding -> gritty ground friction scrape
 * - Near-miss obstacle -> sharp stereo-panned pass-by whoosh
 * - Chaser gets closer -> louder heavy human breathing + heavier pursuing combat-boot footsteps
 * - Reaching a milestone -> deep impact + celebratory resonance
 * - Private Jet flight -> turbofan jet roar + high-altitude rushing wind
 * - Game Over -> SUDDEN dramatic environmental silence followed by a subtle weighty impact thud!
 */

const SFX_FILES = {
  footsteps_run: '/sfx/footsteps_run.mp3',
  footsteps_heavy: '/sfx/footsteps_heavy.mp3',
  breathing_heavy: '/sfx/breathing_heavy.mp3',
  wind_loop: '/sfx/wind_loop.mp3',
  city_ambience: '/sfx/city_ambience.mp3',
  rain_loop: '/sfx/rain_loop.mp3',
  coin_clink: '/sfx/coin_clink.mp3',
  jump_swoosh: '/sfx/jump_swoosh.mp3',
  slide_scrape: '/sfx/slide_scrape.mp3',
  nearmiss_whoosh: '/sfx/nearmiss_whoosh.mp3',
  milestone_impact: '/sfx/milestone_impact.mp3',
  gameover_thud: '/sfx/gameover_thud.mp3',
  jet_engine: '/sfx/jet_engine.mp3',
  police_whistle: '/sfx/police_whistle.mp3',
  car_horn: '/sfx/car_horn.mp3',
  crash_impact: '/sfx/crash_impact.mp3',
};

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
  oyo_catch_am: '/audio/oyo_catch_am.mp3',
  oyo_amala: '/audio/oyo_amala.mp3',
  oyo_akara: '/audio/oyo_akara.mp3',
  oyo_micra: '/audio/oyo_micra.mp3',
  abuja_catch_am: '/audio/abuja_catch_am.mp3',
  abuja_kilishi: '/audio/abuja_kilishi.mp3',
  abuja_fura: '/audio/abuja_fura.mp3',
  abuja_taxi: '/audio/abuja_taxi.mp3',
  ph_catch_am: '/audio/ph_catch_am.mp3',
  ph_bole: '/audio/ph_bole.mp3',
  ph_peppersoup: '/audio/ph_peppersoup.mp3',
  ph_bus: '/audio/ph_bus.mp3',
  benin_catch_am: '/audio/benin_catch_am.mp3',
  benin_banga: '/audio/benin_banga.mp3',
  benin_yam: '/audio/benin_yam.mp3',
  benin_bus: '/audio/benin_bus.mp3',
};

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.envBus = null;
    this.muted = false;
    this.calloutsMuted = false;

    this.sfxBuffers = new Map();
    this.voiceBuffers = new Map();
    this.loadingStarted = false;

    // Procedural noise backups (guarantees wind/rain/impacts ALWAYS work even before fetch finishes!)
    this.pinkBuffer = null;
    this.brownBuffer = null;
    this.whiteBuffer = null;

    // Continuous adaptive loop nodes
    this.loopsStarted = false;
    this.activeGameplay = false;
    this.loops = {};
    this.currentVoiceSource = null;
    this.lastVoiceTime = 0;

    // Vehicle engine loop
    this.engineNodes = [];
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.006;
      comp.release.value = 0.16;

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 1.0;
      this.master.connect(comp).connect(this.ctx.destination);

      // Dedicated environmental bus so Game Over can snap into SUDDEN SILENCE instantly!
      this.envBus = this.ctx.createGain();
      this.envBus.gain.value = 1.0;
      this.envBus.connect(this.master);

      this._createFallbackNoiseBuffers();
      this._preloadAllAssets();
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 1.0, this.ctx.currentTime, 0.03);
    }
    return this.muted;
  }

  toggleCalloutsMute() {
    this.calloutsMuted = !this.calloutsMuted;
    return this.calloutsMuted;
  }

  setCalloutsMuted(v) {
    this.calloutsMuted = Boolean(v);
    return this.calloutsMuted;
  }

  /**
   * 5 Lightweight Zero-KB Synthesized Web Audio Stingers for 1v1 Quick Callouts!
   * (No network fetch, <1ms latency on low-end Android & iOS, respects calloutsMuted!)
   */
  playCalloutStinger(id, isOpponent = false) {
    if (this.muted || (isOpponent && this.calloutsMuted)) return;
    this.unlock();
    if (!this.ctx || !this.master) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const t = this.ctx.currentTime;
    const bus = this.master;

    if (id === 'siren') {
      // 🚨 Short 0.5s hi-lo police siren chirp
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1800;
      osc.frequency.setValueAtTime(680, t);
      osc.frequency.linearRampToValueAtTime(1120, t + 0.14);
      osc.frequency.linearRampToValueAtTime(660, t + 0.28);
      osc.frequency.linearRampToValueAtTime(1080, t + 0.42);
      osc.frequency.linearRampToValueAtTime(760, t + 0.5);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.03);
      g.gain.setValueAtTime(0.16, t + 0.42);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.52);
      osc.connect(lp).connect(g).connect(bus);
      osc.start(t);
      osc.stop(t + 0.54);
    } else if (id === 'barrier') {
      // ⚠️ Urgent double warning beep
      [0, 0.14].forEach((offset, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(idx === 0 ? 880 : 1175, t + offset);
        g.gain.setValueAtTime(0.001, t + offset);
        g.gain.linearRampToValueAtTime(0.22, t + offset + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.11);
        osc.connect(g).connect(bus);
        osc.start(t + offset);
        osc.stop(t + offset + 0.12);
      });
    } else if (id === 'caught') {
      // 🔒 Crisp handcuff snap + confident brass fifth
      [523.25, 783.99].forEach((freq, idx) => {
        const start = t + idx * 0.09;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'square';
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1600;
        osc.frequency.setValueAtTime(freq, start);
        g.gain.setValueAtTime(0.001, start);
        g.gain.linearRampToValueAtTime(0.16, start + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, start + 0.19);
        osc.connect(lp).connect(g).connect(bus);
        osc.start(start);
        osc.stop(start + 0.21);
      });
    } else if (id === 'too_slow') {
      // 💨 Cheeky upward turbo zip
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(360, t);
      osc.frequency.exponentialRampToValueAtTime(1320, t + 0.18);
      osc.frequency.exponentialRampToValueAtTime(740, t + 0.3);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.24, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(g).connect(bus);
      osc.start(t);
      osc.stop(t + 0.34);
    } else if (id === 'gg') {
      // 🤝 Warm celebratory major triad chime
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const start = t + idx * 0.065;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        g.gain.setValueAtTime(0.001, start);
        g.gain.linearRampToValueAtTime(0.16, start + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
        osc.connect(g).connect(bus);
        osc.start(start);
        osc.stop(start + 0.26);
      });
    } else if (id === 'countdown_tick') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(g).connect(bus);
      osc.start(t);
      osc.stop(t + 0.16);
    } else if (id === 'countdown_go') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(988, t);
      osc.frequency.exponentialRampToValueAtTime(1318, t + 0.14);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.24, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(g).connect(bus);
      osc.start(t);
      osc.stop(t + 0.36);
    }
  }

  _createFallbackNoiseBuffers() {
    const sr = this.ctx.sampleRate;
    const len = sr * 3.0;

    const white = this.ctx.createBuffer(1, len, sr);
    const w = white.getChannelData(0);
    for (let i = 0; i < len; i++) w[i] = Math.random() * 2 - 1;
    this.whiteBuffer = white;

    const pink = this.ctx.createBuffer(1, len, sr);
    const p = pink.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const r = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + r * 0.0555179;
      b1 = 0.99332 * b1 + r * 0.0750759;
      b2 = 0.96900 * b2 + r * 0.1538520;
      b3 = 0.86650 * b3 + r * 0.3104856;
      b4 = 0.55000 * b4 + r * 0.5329522;
      b5 = -0.7616 * b5 - r * 0.0168980;
      p[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + r * 0.5362) * 0.12;
      b6 = r * 0.115926;
    }
    this.pinkBuffer = pink;

    const brown = this.ctx.createBuffer(1, len, sr);
    const br = brown.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      br[i] = last * 3.4;
    }
    this.brownBuffer = brown;
  }

  async _preloadAllAssets() {
    if (this.loadingStarted || !this.ctx) return;
    this.loadingStarted = true;

    const decodeInto = async (entries, targetMap) => {
      await Promise.allSettled(
        entries.map(async ([key, url]) => {
          try {
            const res = await fetch(url);
            if (!res.ok) return;
            const buf = await res.arrayBuffer();
            const decoded = await this.ctx.decodeAudioData(buf);
            targetMap.set(key, decoded);
          } catch {
            // Silently fall back to procedural buffer if unavailable
          }
        })
      );
    };

    // Prioritize CC0 Freesound SFX first so adaptive gameplay loops start immediately!
    await decodeInto(Object.entries(SFX_FILES), this.sfxBuffers);
    if (this.activeGameplay) {
      this._ensureAdaptiveLoops();
    }
    decodeInto(Object.entries(VOICE_FILES), this.voiceBuffers);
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

  _makeLoopChannel(name, buffer, filterType = 'lowpass', filterFreq = 2200, isFallback = false) {
    if (!this.ctx || !buffer) return;
    const existing = this.loops[name];
    if (existing) {
      if (existing.isFallback && !isFallback) {
        const now = this.ctx.currentTime;
        try {
          existing.gain.gain.setTargetAtTime(0.0, now, 0.08);
          setTimeout(() => {
            try {
              existing.src.stop();
            } catch {}
          }, 350);
        } catch {}
        delete this.loops[name];
      } else {
        return;
      }
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterFreq;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.0;

    src.connect(filter).connect(gain).connect(this.envBus);
    src.start(0);
    this.loops[name] = { src, filter, gain, isFallback };
  }

  _ensureAdaptiveLoops() {
    if (!this.ctx) return;
    // Wind loop (upgrades automatically from pink noise fallback to real Freesound CC0 wind_loop!)
    const windBuf = this.sfxBuffers.get('wind_loop');
    this._makeLoopChannel('wind', windBuf || this.pinkBuffer, 'bandpass', 650, !windBuf);
    // City street ambience (upgrades automatically to real Freesound CC0 city_ambience!)
    const cityBuf = this.sfxBuffers.get('city_ambience');
    this._makeLoopChannel('city', cityBuf || this.brownBuffer, 'lowpass', 2400, !cityBuf);
    // Running footsteps on asphalt/pavement (Freesound CC0!)
    if (this.sfxBuffers.has('footsteps_run')) {
      this._makeLoopChannel('footsteps', this.sfxBuffers.get('footsteps_run'), 'lowpass', 3800, false);
    }
    // Chaser heavy boots + heavy breathing (Freesound CC0!)
    if (this.sfxBuffers.has('footsteps_heavy')) {
      this._makeLoopChannel('chaserBoots', this.sfxBuffers.get('footsteps_heavy'), 'lowpass', 2600, false);
    }
    if (this.sfxBuffers.has('breathing_heavy')) {
      this._makeLoopChannel('breathing', this.sfxBuffers.get('breathing_heavy'), 'lowpass', 2800, false);
    }
    // Real tropical rain loop (upgrades automatically to real Freesound CC0 rain_loop!)
    const rainBuf = this.sfxBuffers.get('rain_loop');
    this._makeLoopChannel('rain', rainBuf || this.pinkBuffer, 'lowpass', 3200, !rainBuf);
    // Private Jet turbofan engine loop (Freesound CC0!)
    if (this.sfxBuffers.has('jet_engine')) {
      this._makeLoopChannel('jet', this.sfxBuffers.get('jet_engine'), 'lowpass', 2200, false);
    }
  }

  _playSample(key, { volume = 0.7, rate = 1.0, pan = 0, maxDur = 0, toMaster = false } = {}) {
    if (!this._ready()) return false;
    const buf = this.sfxBuffers.get(key);
    if (!buf) return false;

    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;

    const g = this.ctx.createGain();
    g.gain.value = volume;

    let dest = toMaster ? this.master : this.envBus;
    if (typeof this.ctx.createStereoPanner === 'function' && pan !== 0) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      src.connect(g).connect(p).connect(dest);
    } else {
      src.connect(g).connect(dest);
    }

    if (maxDur > 0 && buf.duration > maxDur) {
      g.gain.setValueAtTime(volume, now + maxDur * 0.7);
      g.gain.exponentialRampToValueAtTime(0.001, now + maxDur);
      src.start(now, 0, maxDur + 0.02);
    } else {
      src.start(now);
    }
    return true;
  }

  // ==================== REAL-TIME ADAPTIVE MIXER (CALLED EVERY FRAME!) ====================

  /**
   * Continuously adapts wind, footsteps, chaser breathing/boots, rain & jet engine to gameplay!
   */
  updateAdaptive({ speed, isGrounded, isSliding, isFlying, activePerk, policeDist, isRaining }) {
    if (!this.ctx || !this.activeGameplay || this.muted) return;
    this._ensureAdaptiveLoops();

    const now = this.ctx.currentTime;
    // Normalized acceleration factor: 0.0 at base speed (19.5) -> 1.0 at full sprint (38+)
    const speedRatio = Math.max(0, Math.min(1.2, (speed - 18) / 20));

    // 1. WIND: Soft at normal run, grows dramatically louder & brighter as you accelerate or fly!
    if (this.loops.wind) {
      const windVol = isFlying ? 0.58 : 0.1 + speedRatio * 0.36;
      const windFreq = isFlying ? 1900 : 520 + speedRatio * 1450;
      this.loops.wind.gain.gain.setTargetAtTime(windVol, now, 0.12);
      this.loops.wind.filter.frequency.setTargetAtTime(windFreq, now, 0.14);
    }

    // 2. CITY AMBIENCE: Present on the street, softens smoothly when flying sky-high in the Private Jet!
    if (this.loops.city) {
      const cityVol = isFlying ? 0.04 : 0.22 + speedRatio * 0.08;
      this.loops.city.gain.gain.setTargetAtTime(cityVol, now, 0.2);
    }

    // 3. RUNNING FOOTSTEPS: Speed up with acceleration! Mute when airborne, sliding, riding a vehicle, or flying!
    const onFoot = isGrounded && !isSliding && !isFlying && (!activePerk || activePerk === 'suya');
    if (this.loops.footsteps) {
      this.loops.footsteps.gain.gain.setTargetAtTime(onFoot ? 0.55 + speedRatio * 0.2 : 0.0, now, 0.06);
      this.loops.footsteps.src.playbackRate.setTargetAtTime(0.92 + speedRatio * 0.52, now, 0.1);
    }

    // 4. CHASER PROXIMITY (Police close behind -> louder heavy breathing + heavier pursuing boots!)
    const dangerProx =
      isFlying || activePerk ? 0 : Math.max(0, Math.min(1, (3.45 - policeDist) / 1.7));
    if (this.loops.breathing) {
      this.loops.breathing.gain.gain.setTargetAtTime(dangerProx * 0.65, now, 0.15);
    }
    if (this.loops.chaserBoots) {
      this.loops.chaserBoots.gain.gain.setTargetAtTime(dangerProx * 0.52, now, 0.12);
      this.loops.chaserBoots.src.playbackRate.setTargetAtTime(1.0 + speedRatio * 0.35, now, 0.12);
    }

    // 5. RAIN & JET ENGINE
    if (this.loops.rain) {
      this.loops.rain.gain.gain.setTargetAtTime(isRaining ? 0.48 : 0.0, now, 0.35);
    }
    if (this.loops.jet) {
      this.loops.jet.gain.gain.setTargetAtTime(isFlying ? 0.55 : 0.0, now, 0.25);
    }
  }

  setCityAmbience(active) {
    this.activeGameplay = active;
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (active) {
      this.envBus.gain.cancelScheduledValues(now);
      this.envBus.gain.setTargetAtTime(1.0, now, 0.15);
      this._ensureAdaptiveLoops();
    } else {
      Object.values(this.loops).forEach((l) => {
        l.gain.gain.setTargetAtTime(0.0, now, 0.15);
      });
    }
  }

  setRain(active) {
    if (this.loops.rain && this.ctx) {
      this.loops.rain.gain.gain.setTargetAtTime(active ? 0.48 : 0.0, this.ctx.currentTime, 0.35);
    }
  }

  setVehicleEngine(type) {
    this.engineNodes.forEach((n) => {
      try {
        n.stop();
      } catch {}
    });
    this.engineNodes = [];
    if (!type || type === 'private_jet' || !this._ready() || !this.brownBuffer) return;

    const now = this.ctx.currentTime;
    const roadSrc = this.ctx.createBufferSource();
    roadSrc.buffer = this.brownBuffer;
    roadSrc.loop = true;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = type === 'gle' ? 320 : type === 'okada' ? 520 : 240;
    const g = this.ctx.createGain();
    g.gain.value = type === 'gle' ? 0.28 : 0.2;
    roadSrc.connect(lp).connect(g).connect(this.envBus);
    roadSrc.start(now);
    this.engineNodes.push(roadSrc);
  }

  // ==================== ONE-SHOT GAMEPLAY SITUATION SOUNDS ====================

  playCoin(combo = 0) {
    const rate = 1.0 + Math.min(combo, 12) * 0.025;
    if (this._playSample('coin_clink', { volume: 0.55, rate, maxDur: 0.45 })) return;
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 1240 + Math.min(combo, 10) * 35;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g).connect(this.envBus);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playJump() {
    if (this._playSample('jump_swoosh', { volume: 0.62, rate: 1.15, maxDur: 0.45 })) return;
    if (!this._ready() || !this.pinkBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(420, now);
    bp.frequency.exponentialRampToValueAtTime(1400, now + 0.14);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(bp).connect(g).connect(this.envBus);
    src.start(now);
    src.stop(now + 0.18);
  }

  playSlide() {
    if (this._playSample('slide_scrape', { volume: 0.6, rate: 1.05, maxDur: 0.62 })) return;
    if (!this._ready() || !this.pinkBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1350, now);
    bp.frequency.exponentialRampToValueAtTime(420, now + 0.28);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    src.connect(bp).connect(g).connect(this.envBus);
    src.start(now);
    src.stop(now + 0.32);
  }

  playSwipe() {
    if (this._playSample('jump_swoosh', { volume: 0.36, rate: 1.45, maxDur: 0.22 })) return;
    this.playJump();
  }

  /**
   * Near-Miss Obstacle: Sharp stereo-panned high-velocity Doppler whoosh!
   */
  playNearMiss(pan = 0) {
    if (this._playSample('nearmiss_whoosh', { volume: 0.72, rate: 1.12, pan, maxDur: 0.5 })) return;
    if (!this._ready() || !this.pinkBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200, now);
    bp.frequency.exponentialRampToValueAtTime(320, now + 0.22);
    bp.Q.value = 1.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.45, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    src.connect(bp).connect(g).connect(this.envBus);
    src.start(now);
    src.stop(now + 0.26);
  }

  /**
   * Reaching a Milestone (distance milestone / T-junction district turn): Deep impact + celebratory chime!
   */
  playMilestone() {
    this._playSample('milestone_impact', { volume: 0.7, maxDur: 1.4, toMaster: true });
    if (!this._ready()) return;
    // Subtle celebratory harmonic chord flourish on top of the deep impact
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const t = now + 0.06 + i * 0.065;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(g).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  playFootstep(fast = false) {
    // Only fires procedural tap if real Freesound footsteps_run loop hasn't decoded yet
    if (this.loops.footsteps) return;
    if (!this._ready() || !this.pinkBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = fast ? 360 : 280;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    src.connect(lp).connect(g).connect(this.envBus);
    src.start(now);
    src.stop(now + 0.07);
  }

  playLaptopClick() {
    if (!this._ready() || !this.whiteBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.whiteBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2700 + Math.random() * 800;
    bp.Q.value = 2.0;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.35, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
    src.connect(bp).connect(g).connect(this.master);
    src.start(now);
    src.stop(now + 0.024);
  }

  playMoneyBurst() {
    if (!this._ready() || !this.whiteBuffer) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 7; i++) {
      const t = now + i * 0.045;
      const src = this.ctx.createBufferSource();
      src.buffer = this.whiteBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2500 + Math.random() * 1400;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.26, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      src.connect(bp).connect(g).connect(this.master);
      src.start(t);
      src.stop(t + 0.09);
    }
  }

  playPoliceWhistle(duration = 0.5) {
    if (this._playSample('police_whistle', { volume: 0.62, maxDur: duration + 0.25 })) return;
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2680, now);
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 32;
    const lg = this.ctx.createGain();
    lg.gain.value = 140;
    lfo.connect(lg).connect(osc.frequency);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g).connect(this.envBus);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + duration + 0.02);
    lfo.stop(now + duration + 0.02);
  }

  playDanfoHorn(pan = 0) {
    if (this._playSample('car_horn', { volume: 0.45, pan, maxDur: 0.8 })) return;
  }

  playPassingTraffic(pan = 0) {
    this._playSample('nearmiss_whoosh', { volume: 0.2, rate: 0.72, pan, maxDur: 0.7 });
  }

  playThunder() {
    if (!this._ready() || !this.brownBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.brownBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(200, now);
    lp.frequency.exponentialRampToValueAtTime(55, now + 2.1);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.75, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
    src.connect(lp).connect(g).connect(this.envBus);
    src.start(now);
    src.stop(now + 2.25);
  }

  playPowerOutage() {
    this._playSample('gameover_thud', { volume: 0.45, rate: 0.8, maxDur: 0.4 });
  }

  playSuyaEat() {
    this.playMilestone();
  }

  playVehicleStart(type) {
    if (type === 'private_jet') {
      this._playSample('jet_engine', { volume: 0.65, rate: 1.15, maxDur: 1.8 });
      return;
    }
    if (type === 'uber') {
      this.playDanfoHorn(0);
      return;
    }
    this._playSample('milestone_impact', { volume: 0.5, rate: 0.9, maxDur: 0.7 });
  }

  playCrash(heavy = true) {
    if (this._playSample('crash_impact', { volume: heavy ? 0.78 : 0.5, maxDur: 0.8 })) return;
    if (!this._ready() || !this.brownBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.brownBuffer;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(heavy ? 0.7 : 0.45, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    src.connect(g).connect(this.envBus);
    src.start(now);
    src.stop(now + 0.32);
  }

  playAlert() {
    this.playPoliceWhistle(0.32);
  }

  playShortcut(isLucky) {
    if (isLucky) this.playMilestone();
    else this.playCrash(false);
  }

  playRevive() {
    this.playMilestone();
    this.playJump();
  }

  playBatonThrow() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    // Fast spinning whip-whoosh!
    if (this.pinkBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.pinkBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 2.4;
      bp.frequency.setValueAtTime(1900, now);
      bp.frequency.exponentialRampToValueAtTime(520, now + 0.16);
      bp.frequency.exponentialRampToValueAtTime(1600, now + 0.28);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.42, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      src.connect(bp).connect(g).connect(this.envBus);
      src.start(now);
      src.stop(now + 0.32);
    }
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.22);
    const og = this.ctx.createGain();
    og.gain.setValueAtTime(0.18, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(og).connect(this.envBus);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playBatonHit(isArrest = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    // Heavy woody baton thwack!
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.16);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.38, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.22);
    if (isArrest) {
      this.playPoliceWhistle(0.55);
    }
  }

  playBatonWarn() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    [880, 1240].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.14, now + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.08);
      osc.connect(g).connect(this.master);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.09);
    });
  }

  playBatonDodge() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(740, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.15);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(g).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playPowerupPickup(type = 'magnet') {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const notes =
      type === 'sneakers'
        ? [440, 587.33, 880]
        : type === 'multiplier'
        ? [523.25, 659.25, 1046.5]
        : [392, 523.25, 783.99];
    notes.forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  playShieldActivate() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.24);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(g).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playShieldShatter() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    [980, 620, 310].forEach((freq, i) => {
      const t = now + i * 0.04;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.45, t + 0.16);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(g).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  playLetterPickup(completed = false) {
    if (!this._ready()) return;
    if (completed) {
      this.playMilestone();
      return;
    }
    const now = this.ctx.currentTime;
    [659.25, 880, 1174.66].forEach((freq, i) => {
      const t = now + i * 0.05;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      osc.connect(g).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.22);
    });
  }

  playVoice(key, priority = false, pan = 0) {
    const file = VOICE_FILES[key];
    if (!file || !this._ready()) return;
    const nowMs = performance.now();
    if (!priority && nowMs - this.lastVoiceTime < 9000) return;
    this.lastVoiceTime = nowMs;

    if (priority && this.currentVoiceSource) {
      try {
        this.currentVoiceSource.stop();
      } catch {}
    }

    const buf = this.voiceBuffers.get(key);
    if (buf && this.ctx) {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = priority ? 5200 : 3800;
      const g = this.ctx.createGain();
      g.gain.value = priority ? 0.9 : 0.6;
      src.connect(lp).connect(g);
      if (typeof this.ctx.createStereoPanner === 'function' && pan !== 0) {
        const p = this.ctx.createStereoPanner();
        p.pan.value = Math.max(-0.75, Math.min(0.75, pan));
        g.connect(p).connect(this.envBus);
      } else {
        g.connect(this.envBus);
      }
      src.start(0);
      this.currentVoiceSource = src;
    }
  }

  /**
   * GAME OVER ADAPTIVE SIGNATURE:
   * SUDDEN dramatic environmental silence (cuts wind, footsteps, breathing, city instantly!)
   * followed 150ms later by a subtle weighty impact thud!
   */
  playBusted() {
    this.activeGameplay = false;
    this.setVehicleEngine(null);
    if (this.currentVoiceSource) {
      try {
        this.currentVoiceSource.stop();
      } catch {}
    }

    if (this.ctx && this.envBus) {
      const now = this.ctx.currentTime;
      // SUDDEN ENVIRONMENTAL SILENCE!
      this.envBus.gain.cancelScheduledValues(now);
      this.envBus.gain.setTargetAtTime(0.0, now, 0.02);
      Object.values(this.loops).forEach((l) => {
        l.gain.gain.setTargetAtTime(0.0, now, 0.02);
      });
    }

    // Subtle weighty impact thud right after the sudden silence!
    setTimeout(() => {
      if (!this._playSample('gameover_thud', { volume: 0.65, maxDur: 0.9, toMaster: true })) {
        if (!this._ready() || !this.brownBuffer) return;
        const t = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.brownBuffer;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 140;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.55, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
        src.connect(lp).connect(g).connect(this.master);
        src.start(t);
        src.stop(t + 0.48);
      }
    }, 140);
  }
}
