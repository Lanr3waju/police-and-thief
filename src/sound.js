/**
 * Rich Lagos Audio & Nigerian Pidgin Voiceover Engine — ZERO BACKGROUND MUSIC!
 * Combines authentic Nigerian neural voiceover clips (/audio/*.mp3) with punchy,
 * compressor-mastered Web Audio SFX: rain downpour, thunder, Danfo horns,
 * GLE V8 engine rumble, Okada 2-stroke buzz, NEPA power clicks, footsteps,
 * police whistles, laptop clicks, cash bursts, suya sizzle & crashes.
 */

const VOICE_MANIFEST = {
  catch_am_intro: { file: '/audio/catch_am_intro.mp3', caption: "👮‍♂️ CATCH 'AM! CATCH 'AM! THIEF!" },
  catch_am_chase: { file: '/audio/catch_am_chase.mp3', caption: "👮‍♂️ CATCH 'AM! HOLD AM THERE!" },
  front_police: { file: '/audio/front_police.mp3', caption: '🚨 STOP THERE! BLOCK AM FOR FRONT!' },
  busted: { file: '/audio/busted.mp3', caption: '👮‍♂️ AHA! I DON CATCH YOU!' },
  buy_suya: { file: '/audio/buy_suya.mp3', caption: '🍖 BUY YOUR SUYA! HOT SUYA DEY!' },
  buy_garri: { file: '/audio/buy_garri.mp3', caption: '🥣 GET YOUR GARRI! SWEET IJEBU GARRI!' },
  buy_water_gala: { file: '/audio/buy_water_gala.mp3', caption: '💧 COLD PURE WATER! BUY YOUR GALA!' },
  buy_bole: { file: '/audio/buy_bole.mp3', caption: '🍌 BUY YOUR BOLE & FISH!' },
  buy_puffpuff: { file: '/audio/buy_puffpuff.mp3', caption: '🍩 HOT PUFF-PUFF! COME BUY!' },
  hawker_crash: { file: '/audio/hawker_crash.mp3', caption: '😱 AH! MY TRAY O! WATCH WHERE YOU DEY GO!' },
  danfo_conductor: { file: '/audio/danfo_conductor.mp3', caption: '🚌 OSHODI! IKEJA! ENTER WITH YOUR CHANGE!' },
  gle_boost: { file: '/audio/gle_boost.mp3', caption: '🖤 SEE GLE BENZ! BIG MAN DON ZOOM!' },
  uber_boost: { file: '/audio/uber_boost.mp3', caption: '🚖 YOUR UBER DON ARRIVE! ENTER QUICK!' },
  okada_boost: { file: '/audio/okada_boost.mp3', caption: '🏍️ OKADA EXPRESS! HOLD TIGHT O!' },
  rain_alert: { file: '/audio/rain_alert.mp3', caption: '🌧️ OMO! LAGOS RAIN DON START!' },
  nepa_off: { file: '/audio/nepa_off.mp3', caption: '💡 AH! NEPA DON TAKE LIGHT AGAIN O!' },
  nepa_on: { file: '/audio/nepa_on.mp3', caption: '⚡ UP NEPA! LIGHT DON COME BACK!' },
  shortcut_lucky: { file: '/audio/shortcut_lucky.mp3', caption: '⚡ SHARP GUY! SWEET SHORTCUT!' },
  shortcut_deadend: { file: '/audio/shortcut_deadend.mp3', caption: '🚫 AH! DEAD END! NO ROAD HERE!' },
  naira_rain: { file: '/audio/naira_rain.mp3', caption: '💸 MONEY DEY FALL! PACK YOUR NAIRA!' },
  // OYO / IBADAN (Yoruba)
  oyo_catch_am: { file: '/audio/oyo_catch_am.mp3', caption: "👮‍♂️ E GBA MI O! E MU OLE YEN! CATCH 'AM!" },
  oyo_amala: { file: '/audio/oyo_amala.mp3', caption: '🥣 E WA RA AMALA GBIGBONA! HOT AMALA & EWEDU!' },
  oyo_akara: { file: '/audio/oyo_akara.mp3', caption: '🍘 E WA RA AKARA ATI EKO! SWEET AKARA!' },
  oyo_micra: { file: '/audio/oyo_micra.mp3', caption: '🚗 CHALLENGE! MOKOLA! WOLE SINU MICRA!' },
  // ABUJA / FCT (Hausa)
  abuja_catch_am: { file: '/audio/abuja_catch_am.mp3', caption: "👮‍♂️ KAMA SHI! BARAWO! CATCH 'AM!" },
  abuja_kilishi: { file: '/audio/abuja_kilishi.mp3', caption: '🌶️ SAYI KILISHI! SWEET ABUJA KILISHI & SUYA!' },
  abuja_fura: { file: '/audio/abuja_fura.mp3', caption: '🥛 FURA DA NONO! COLD ZOBO DEY HERE!' },
  abuja_taxi: { file: '/audio/abuja_taxi.mp3', caption: '🚖 WUSE! GARKI! MAITAMA! ENTER ABUJA TAXI!' },
  // PORT HARCOURT (Pitakwa Pidgin)
  ph_catch_am: { file: '/audio/ph_catch_am.mp3', caption: '👮‍♂️ HOLD DAT BOY! PITAKWA NO DEY CARRY LAST!' },
  ph_bole: { file: '/audio/ph_bole.mp3', caption: '🔥 BUY ORIGINAL PH BOLE & ROASTED FISH!' },
  ph_peppersoup: { file: '/audio/ph_peppersoup.mp3', caption: '🍲 HOT CATFISH PEPPERSOUP FOR PITAKWA!' },
  ph_bus: { file: '/audio/ph_bus.mp3', caption: '🚌 RUMUOKORO! GARRISON! MILE 1! ENTER SHARP!' },
  // BENIN CITY / EDO STATE
  benin_catch_am: { file: '/audio/benin_catch_am.mp3', caption: "👮‍♂️ HOLD AM! CATCH THAT THIEF FOR RING ROAD!" },
  benin_banga: { file: '/audio/benin_banga.mp3', caption: '👑 BUY HOT BANGA & STARCH! SWEET BENIN FOOD!' },
  benin_yam: { file: '/audio/benin_yam.mp3', caption: '🍠 ROASTED YAM & RED PALM OIL! SWEET EDO FOOD!' },
  benin_bus: { file: '/audio/benin_bus.mp3', caption: '🚌 RING ROAD! USELU! UGBOWO! ENTER COMRADE BUS!' },
};

export class SoundFX {
  constructor(onVoiceCaption = null) {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.noiseBuffer = null;
    this.pinkBuffer = null;
    this.onVoiceCaption = onVoiceCaption;

    // Decoded voiceover AudioBuffers + HTMLAudio fallback
    this.voiceBuffers = new Map();
    this.voiceLoading = false;
    this.currentVoiceSource = null;
    this.currentHtmlAudio = null;
    this.lastVoiceTime = 0;

    // Continuous ambient / weather / vehicle loops (NO music!)
    this.rainGain = null;
    this.rainSource = null;
    this.cityGain = null;
    this.citySource = null;
    this.engineOsc = null;
    this.engineGain = null;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      // Master compressor + punchy output gain
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.005;
      comp.release.value = 0.15;

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.95;
      this.master.connect(comp).connect(this.ctx.destination);

      this._createNoiseBuffers();
      this._initAmbientLoops();
      this._preloadVoices();
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.95, this.ctx.currentTime, 0.04);
    }
    if (this.muted && this.currentHtmlAudio) {
      this.currentHtmlAudio.pause();
    }
    return this.muted;
  }

  _createNoiseBuffers() {
    const sr = this.ctx.sampleRate;
    const len = sr * 2.5;

    // White noise buffer
    const white = this.ctx.createBuffer(1, len, sr);
    const wData = white.getChannelData(0);
    for (let i = 0; i < len; i++) {
      wData[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = white;

    // Pink noise buffer (rich rain & street ambience)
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
      pData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.12;
      b6 = w * 0.115926;
    }
    this.pinkBuffer = pink;
  }

  _initAmbientLoops() {
    if (!this.ctx || !this.pinkBuffer) return;

    // 1. Rain downpour loop (starts silent, fades in when raining!)
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = this.pinkBuffer;
    rainSrc.loop = true;

    const rainBp = this.ctx.createBiquadFilter();
    rainBp.type = 'bandpass';
    rainBp.frequency.value = 1350;
    rainBp.Q.value = 0.55;

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0;

    rainSrc.connect(rainBp).connect(this.rainGain).connect(this.master);
    rainSrc.start();
    this.rainSource = rainSrc;

    // 2. Lagos city/roadside bustle ambience (low busy street murmur, ZERO music)
    const citySrc = this.ctx.createBufferSource();
    citySrc.buffer = this.pinkBuffer;
    citySrc.loop = true;

    const cityLp = this.ctx.createBiquadFilter();
    cityLp.type = 'lowpass';
    cityLp.frequency.value = 460;

    this.cityGain = this.ctx.createGain();
    this.cityGain.gain.value = 0;

    citySrc.connect(cityLp).connect(this.cityGain).connect(this.master);
    citySrc.start();
    this.citySource = citySrc;
  }

  async _preloadVoices() {
    if (this.voiceLoading || !this.ctx) return;
    this.voiceLoading = true;
    const entries = Object.entries(VOICE_MANIFEST);
    await Promise.allSettled(
      entries.map(async ([key, info]) => {
        try {
          const res = await fetch(info.file);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          const decoded = await this.ctx.decodeAudioData(arr);
          this.voiceBuffers.set(key, decoded);
        } catch {
          // Will fallback to HTMLAudio element if decode fails
        }
      })
    );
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
   * Play an authentic Nigerian Pidgin voiceover clip!
   * @param {string} key - Key in VOICE_MANIFEST
   * @param {boolean} priority - If true, interrupts non-priority voices immediately
   */
  playVoice(key, priority = false) {
    const info = VOICE_MANIFEST[key];
    if (!info) return;

    const nowMs = performance.now();
    if (!priority && nowMs - this.lastVoiceTime < 2500) {
      return; // Avoid overlapping street vendors talking over each other
    }
    this.lastVoiceTime = nowMs;

    if (this.onVoiceCaption && info.caption) {
      this.onVoiceCaption(info.caption, priority);
    }

    if (!this._ready()) return;

    // Interrupt previous voice if priority
    if (priority) {
      try {
        if (this.currentVoiceSource) this.currentVoiceSource.stop();
      } catch {}
      if (this.currentHtmlAudio) {
        this.currentHtmlAudio.pause();
      }
    }

    const buf = this.voiceBuffers.get(key);
    if (buf && this.ctx) {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const g = this.ctx.createGain();
      g.gain.value = priority ? 1.35 : 1.05;
      src.connect(g).connect(this.master);
      src.start(0);
      this.currentVoiceSource = src;
    } else {
      // Fallback HTML5 Audio element (works even before decode completes!)
      try {
        const audio = new Audio(info.file);
        audio.volume = this.muted ? 0 : priority ? 1.0 : 0.85;
        audio.play().catch(() => {});
        this.currentHtmlAudio = audio;
      } catch {}
    }
  }

  // ==================== CONTINUOUS ENVIRONMENT & ENGINE ====================

  setCityAmbience(active) {
    if (!this.cityGain || !this.ctx) return;
    this.cityGain.gain.setTargetAtTime(active ? 0.22 : 0, this.ctx.currentTime, 0.4);
  }

  setRain(active) {
    if (!this.rainGain || !this.ctx) return;
    this.rainGain.gain.setTargetAtTime(active ? 0.65 : 0, this.ctx.currentTime, 0.5);
  }

  setVehicleEngine(type) {
    // Stop existing engine loop
    if (this.engineOsc) {
      try {
        this.engineOsc.stop();
      } catch {}
      this.engineOsc = null;
    }
    if (!type || !this._ready()) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    if (type === 'gle') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(72, now);
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      gain.gain.value = 0.22;
    } else if (type === 'uber') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(105, now);
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      gain.gain.value = 0.14;
    } else {
      // Okada snappy 2-stroke buzz
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165, now);
      filter.type = 'bandpass';
      filter.frequency.value = 520;
      gain.gain.value = 0.16;
    }

    osc.connect(filter).connect(gain).connect(this.master);
    osc.start(now);
    this.engineOsc = osc;
    this.engineGain = gain;
  }

  // ==================== PUNCHY LAGOS SOUND EFFECTS ====================

  playLaptopClick() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1250 + Math.random() * 400, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.035);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playMoneyBurst() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const notes = [880, 1175, 1397, 1760, 2217];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.05;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.32, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.24);
    });

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2600, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      src.connect(filter).connect(gain).connect(this.master);
      src.start(now);
      src.stop(now + 0.45);
    }
  }

  playPoliceWhistle(duration = 0.55) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2720, now);
    osc.frequency.linearRampToValueAtTime(2900, now + duration * 0.6);

    lfo.frequency.setValueAtTime(36, now);
    lfoGain.gain.setValueAtTime(190, now);
    lfo.connect(lfoGain).connect(osc.frequency);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.42, now + 0.03);
    gain.gain.setValueAtTime(0.36, now + duration - 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain).connect(this.master);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + duration + 0.02);
    lfo.stop(now + duration + 0.02);
  }

  playDanfoHorn() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    // Iconic dual-tone Lagos Danfo horn: PIIIP-PIIIP!
    [0, 0.22].forEach((offset) => {
      [392, 494].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + offset);
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1400;
        gain.gain.setValueAtTime(0.16, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.16);
        osc.connect(lp).connect(gain).connect(this.master);
        osc.start(now + offset);
        osc.stop(now + offset + 0.17);
      });
    });
  }

  playThunder() {
    if (!this._ready() || !this.pinkBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(240, now);
    lp.frequency.exponentialRampToValueAtTime(55, now + 1.6);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.95, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.7);
    src.connect(lp).connect(gain).connect(this.master);
    src.start(now);
    src.stop(now + 1.75);
  }

  playPowerOutage(restored = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    if (restored) {
      osc.frequency.setValueAtTime(90, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.25);
    } else {
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.45);
    }
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (restored ? 0.3 : 0.48));
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  playFootstep(fast = false) {
    if (!this._ready() || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(fast ? 520 : 380, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(now);
    src.stop(now + 0.065);
  }

  playSwipe() {
    if (!this._ready() || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.12);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(now);
    src.stop(now + 0.14);
  }

  playJump() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.17);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playSlide() {
    if (!this._ready() || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(450, now + 0.28);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(now);
    src.stop(now + 0.31);
  }

  playCoin(combo = 0) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const pitchBoost = Math.min(combo, 12) * 38;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1020 + pitchBoost, now);
    osc.frequency.setValueAtTime(1480 + pitchBoost, now + 0.045);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playSuyaEat() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(3000, now);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.35, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      src.connect(filter).connect(g).connect(this.master);
      src.start(now);
      src.stop(now + 0.28);
    }
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, now + 0.05);
    osc.frequency.exponentialRampToValueAtTime(1040, now + 0.28);
    gain.gain.setValueAtTime(0.22, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(gain).connect(this.master);
    osc.start(now + 0.05);
    osc.stop(now + 0.34);
  }

  playVehicleStart(type) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (type === 'gle') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(58, now);
      osc.frequency.exponentialRampToValueAtTime(175, now + 0.32);
      osc.frequency.exponentialRampToValueAtTime(112, now + 0.65);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
    } else if (type === 'uber') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      gain.gain.setValueAtTime(0.36, now);
      gain.gain.setValueAtTime(0.001, now + 0.12);
      gain.gain.setValueAtTime(0.36, now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(380, now + 0.26);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.5);
      gain.gain.setValueAtTime(0.34, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.54);
    }

    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.72);
  }

  playCrash(heavy = true) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(heavy ? 150 : 210, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + (heavy ? 0.36 : 0.22));
    gain.gain.setValueAtTime(heavy ? 0.58 : 0.38, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.38 : 0.24));
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.4);

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, now);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(heavy ? 0.48 : 0.3, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      src.connect(filter).connect(ng).connect(this.master);
      src.start(now);
      src.stop(now + 0.3);
    }
  }

  playAlert() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    [680, 920].forEach((freq, i) => {
      const t = now + i * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  playShortcut(isLucky) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const seq = isLucky ? [523, 659, 784, 1046] : [320, 240, 165];
    seq.forEach((f, i) => {
      const t = now + i * 0.075;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = isLucky ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.32, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  playBusted() {
    this.setVehicleEngine(null);
    this.setRain(false);
    this.setCityAmbience(false);
    this.playPoliceWhistle(0.65);
    this.playCrash(true);
    setTimeout(() => this.playVoice('busted', true), 280);
  }
}
