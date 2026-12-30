import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  EffectComposer,
  RenderPass,
  EffectPass,
  BloomEffect,
  SMAAEffect,
  SMAAPreset,
  ToneMappingEffect,
  ToneMappingMode,
  BrightnessContrastEffect,
  HueSaturationEffect,
} from 'postprocessing';
import {
  createThiefCharacter,
  createPoliceCharacter,
  createGLE,
  createUber,
  createOkada,
  createPrivateJet,
  createBusRamp,
  createTJunctionBlockade,
  createDanfo,
  createPolicePatrolVan,
  createKeke,
  createHawker,
  createBystander,
  createRoadsideStall,
  createExpresswayGantry,
  createBusStopSign,
  createRoadPuddle,
  createCityLandmark,
  createOverheadWiresAndBunting,
  createSuyaStand,
  createSuyaPickup,
  createRoadBarrier,
  createOverheadCanopy,
  createOpenGutter,
  createNairaCoin,
  createVehiclePickup,
  createBatonPickup,
  createThrownBaton,
  createMagnetPickup,
  createSneakersPickup,
  createMultiplierPickup,
  createLetterPickup,
  createStreetShieldAura,
  createShortcutGate,
  createLagosBuilding,
  createPalmTree,
  createElectricPole,
  setBuildingEmissiveIntensity,
} from './models.js';
import { SoundFX } from './sound.js';
import {
  createAsphaltTextures,
  createCurbTexture,
  createSidewalkTexture,
  createLagosSkyDome,
  createNairaNoteTexture,
} from './textures.js';
import { getCityConfig } from './cities.js';
import { THIEF_CHARACTERS } from './store.js';
import { createSeededRng } from './prng.js';

const LANE_X = [-2.8, 0, 2.8];

function getCityRandomEvents(city) {
  return [
    { id: 'GO_SLOW', title: city.eventLabels.trafficTitle, sub: city.eventLabels.trafficSub, type: 'danger', voice: city.voices.traffic },
    { id: 'FRONT_POLICE', title: 'POLICE AMBUSH AHEAD!', sub: 'Black-on-black patrol in front — dodge or jump!', type: 'danger', voice: 'front_police' },
    { id: 'OKADA_RUSH', title: 'OKADA RUSH!', sub: 'Oncoming bikes speeding down the lanes!', type: 'danger', voice: 'okada_boost' },
    { id: 'HAWKER_CROSS', title: 'TRAFFIC HAWKERS!', sub: 'Pure water & Gala hawkers crossing the road!', type: 'normal', voice: 'buy_water_gala' },
    { id: 'NAIRA_RAIN', title: 'NAIRA RAIN!', sub: '₦1,000 notes flying everywhere — grab them!', type: 'good', voice: 'naira_rain' },
    { id: 'SUYA_FEST', title: city.eventLabels.foodTitle, sub: city.eventLabels.foodSub, type: 'good', voice: city.voices.foodEvent },
    { id: 'MARKET_BUSTLE', title: city.eventLabels.marketTitle, sub: city.eventLabels.marketSub, type: 'normal', voice: city.voices.marketEvent },
    { id: 'LAGOS_RAIN', title: `${city.shortLabel} DOWNPOUR!`, sub: 'Heavy rain, thunder & slick wet roads!', type: 'normal', voice: 'rain_alert' },
    { id: 'NEPA_BLACKOUT', title: 'NEPA TOOK LIGHT!', sub: 'Blackout! Follow headlights & neon signs!', type: 'danger', voice: 'nepa_off' },
    { id: 'CHECKPOINT', title: 'POLICE CHECKPOINT!', sub: 'Patrol van sirens, barriers & front officers!', type: 'danger', voice: 'front_police' },
  ];
}

export class LagosRunnerGame {
  constructor(canvas, ui, initialCityId = 'lagos', store = null) {
    this.canvas = canvas;
    this.ui = ui;
    this.store = store;
    this.city = getCityConfig(initialCityId);
    this.sfx = new SoundFX();
    this.invincibleTimer = 0;
    this.previewVehicleMode = false;

    this.state = 'IDLE'; // IDLE | INTRO | PLAYING | PAUSED | GAMEOVER
    this.introTimer = 0;
    this.introStage = 0;
    this.elapsed = 0;

    // Runner state
    this.lane = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.playerVy = 0;
    this.isGrounded = true;
    this.isSliding = false;
    this.slideTimer = 0;
    this.jumpBuffer = 0;
    this.coyoteTimer = 0;
    this.onRamp = false;
    this.rampGraceTimer = 0;
    this.policeY = 0;
    this.runCycle = 0;
    this.footstepTimer = 0;
    this.dustTimer = 0;

    // Progression & difficulty
    this.distance = 0;
    this.runDuration = 0;
    this.naira = 0;
    this.coinCombo = 0;
    this.coinComboTimer = 0;
    this.baseSpeed = 16.8;
    this.currentSpeed = 16.8;
    this.heatLevel = 1;
    this.perksUsed = 0;
    this.nextMilestoneDist = 260;
    this.zoneIndex = 0;
    this.roadPuddles = [];
    this.cityAtmoPoints = null;

    // Dual-Role (Thief vs Police Pursuit Mode) & Balanced Character/Gear Micro-Perks!
    this.role = this.store ? this.store.getRole() : 'thief';
    this.bonuses = this.store
      ? this.store.getActiveStatBonuses(this.role)
      : {
          speedMult: 1,
          jumpMult: 1,
          laneSnapMult: 1,
          nairaMult: 1,
          vehicleRateMult: 1,
          perkDurMult: 1,
          magnetBonus: 0,
          stumbleShield: 0,
        };
    this.stumbleShieldLeft = this.bonuses.stumbleShield || 0;
    this.suspectLane = 1;
    this.suspectX = 0;
    this.suspectY = 0;
    this.suspectVy = 0;
    this.suspectDist = 8.5;
    this.suspectCycle = 0;
    this.suspectDecisionCd = 0;
    this.suspectPerk = null;
    this.suspectPerkTimer = 0;
    this.suspectUberShield = false;
    this.suspectSliding = false;
    this.suspectSlideTimer = 0;
    this.suspectStumbleTimer = 0;
    this.suspectStumbleCount = 0;
    this.suspectOnRamp = false;
    this.suspectRampGraceTimer = 0;
    this.suspectGrounded = true;
    this.suspectDustTimer = 0;
    this.suspectCharPerks = this.store?.getEquippedSpecs()?.thiefChar?.perks || {};
    this.copStumbleTimer = 0;
    this.thiefStumbleTimer = 0;
    this.arrestsInRun = 0;

    // Policeman Baton Throw Superpower (Starts with 1 baton; earn more via roadside pickups up to 3!)
    this.batonAmmo = 1;
    this.batonMaxAmmo = 3;
    this.batonCooldown = 0;
    this.batonThrowAnimTimer = 0;
    this.thrownBatons = [];
    this.incomingBaton = null;

    // 1v1 Multiplayer & Deterministic Shared-Seed State
    this.matchMode = 'solo'; // 'solo' | '1v1_human' | '1v1_bot'
    this.matchInfo = null;
    this.seededRng = null;
    this.obstacleIndex = 0;
    this.lastCountdownNum = -1;
    this.next1v1JunctionDist = 360;
    this.rival1v1State = { distance: 0, lane: 1, isAlive: true, crashBurstDone: false, stumbledUntil: 0 };

    // Police chaser state
    this.policeDist = 3.2;
    this.policeX = 0;
    this.policeCycle = 0;
    this.policeShoutTimer = 8;

    // Active Vehicle / Suya Perk + Subway Surfers Utility Power-Ups & Double-Tap Street Shield!
    this.activePerk = null;
    this.perkTimer = 0;
    this.perkDuration = 1;
    this.uberShield = false;
    this.magnetTimer = 0;
    this.magnetDur = 1;
    this.sneakersTimer = 0;
    this.sneakersDur = 1;
    this.mult2xTimer = 0;
    this.mult2xDur = 1;
    this.streetShieldTimer = 0;
    this.streetShieldDur = 1;
    this.shieldAuraMesh = null;

    // Subway Surfers Run Telemetry (Missions, Score Multiplier, Daily City Letter Hunt & Input Buffering!)
    this.effectiveScore = 0;
    this.runJumps = 0;
    this.runSlides = 0;
    this.runRamps = 0;
    this.runPowerups = 0;
    this.runNearMisses = 0;
    this.countedRampObs = new Set();
    this.nextLetterDist = 175;
    this.swipeBuffer = null;
    this._slowFrameAccum = 0;
    this._dprDowngraded = false;

    // Random Events, Weather & NEPA Blackout
    this.eventTimer = 8.5;
    this.activeEvent = null;
    this.activeEventTimer = 0;
    this.isRaining = false;
    this.isBlackout = false;
    this.lightningTimer = 4;
    this.lightningFlash = 0;
    this.hornTimer = 5;
    this.whooshTimer = 3.5;

    // Shortcut state
    this.shortcutTimer = 22;
    this.activeShortcut = null;
    this.junctionTimer = 34;
    this.activeJunction = null;
    this.turnCamYaw = 0;
    this.skyCoinTimer = 0;
    this.nextAudioMilestone = 250;

    // Camera shake
    this.shakeTime = 0;
    this.shakeIntensity = 0;

    // Pools / Lists
    this.obstacles = [];
    this.pickups = [];
    this.particles = [];
    this.scenery = [];
    this.gantries = [];
    this.bystanders = [];
    this.stalls = [];
    this.landmarkMesh = null;
    this.curbMeshes = [];
    this.sidewalkMeshes = [];
    this.distSinceLastWave = 14;
    this.lastSafeLane = 1;
    this.lastWaveNeededJump = false;

    this.nairaParticleMat = new THREE.MeshBasicMaterial({
      map: createNairaNoteTexture(),
      side: THREE.DoubleSide,
    });

    this.bestDist = parseInt(localStorage.getItem('pat_best_dist') || '0', 10);
    this.bestNaira = parseInt(localStorage.getItem('pat_best_naira') || '0', 10);
    this.ui.updateBestScores(this.bestDist, this.bestNaira);

    this._initScene();
    this._initActors();
    this._initWorld();
    this._initRain();

    this.clock = new THREE.Clock();
    this._bindResize();
    this._animate();
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.sunnyFog = new THREE.Color(0xf7c988);
    this.rainFog = new THREE.Color(0x364654);
    this.nightFog = new THREE.Color(0x0c1122);
    this.scene.fog = new THREE.FogExp2(0xf7c988, 0.0098);

    this.skyDome = createLagosSkyDome();
    this.scene.add(this.skyDome);

    this.camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 240);
    this.camera.position.set(1.45, 2.0, 3.15);
    this.camera.lookAt(0, 1.38, 0);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false, // Handled cleanly in HDR HalfFloat by pmndrs/postprocessing 4x MSAA + SMAA HIGH!
      powerPreference: 'high-performance',
      stencil: false,
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    // Crisp 4K-ready Retina DPI (up to 3.0) with automatic budget-phone FPS fallback!
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3.0));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.NoToneMapping;

    // REAL Image-Based HDR Reflections (RoomEnvironment PMREM) for glossy GLE, chrome, gold, puddles & clearcoat!
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.96;
    pmrem.dispose();

    // 4K Vibrant HD Post-Processing Pipeline (pmndrs/postprocessing):
    // HDR HalfFloat + MSAA + SMAA HIGH + Mipmap Bloom + ACES Filmic + Toybox Vibrance & Crisp Contrast!
    const isSmallMobile = window.innerWidth < 640;
    this.composer = new EffectComposer(this.renderer, {
      frameBufferType: THREE.HalfFloatType,
      multisampling: isSmallMobile ? 2 : 4,
    });
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    const smaaEffect = new SMAAEffect({ preset: SMAAPreset.HIGH });
    const bloomEffect = new BloomEffect({
      mipmapBlur: true,
      luminanceThreshold: 0.88,
      intensity: 0.4,
      radius: 0.56,
    });
    const toneMappingEffect = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
    const vibranceEffect = new HueSaturationEffect({ hue: 0, saturation: 0.24 });
    const contrastEffect = new BrightnessContrastEffect({ brightness: 0.028, contrast: 0.11 });

    this.composer.addPass(
      new EffectPass(this.camera, smaaEffect, bloomEffect, toneMappingEffect, vibranceEffect, contrastEffect)
    );

    // Crisp Vibrant West African Daylight + Hemisphere + Rim Light + Police Siren Dynamic Light!
    this.hemiLight = new THREE.HemisphereLight(0xfff4d6, 0x375245, 1.08);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1cc, 1.7);
    this.sunLight.position.set(14, 24, 12);
    this.sunLight.castShadow = true;
    const shadowRes = isSmallMobile ? 1024 : 2048;
    this.sunLight.shadow.mapSize.set(shadowRes, shadowRes);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 85;
    const d = 22;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0004;
    this.scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight(0x7cc8ff, 0.72);
    this.rimLight.position.set(-12, 10, -16);
    this.scene.add(this.rimLight);

    // Dynamic Player Headlight / Laptop Glow Light (shines bright during NEPA Blackout!)
    this.playerGlowLight = new THREE.PointLight(0xffe9b0, 0, 18);
    this.playerGlowLight.position.set(0, 1.8, -1.5);
    this.scene.add(this.playerGlowLight);

    // Dynamic Police Red/Blue Siren Strobe Light behind runner!
    this.policeSirenLight = new THREE.PointLight(0xff2222, 0, 14);
    this.policeSirenLight.position.set(0, 2.2, 3.2);
    this.scene.add(this.policeSirenLight);

    // Solid HD Studio Lobby Stage (replaces noisy street behind Start Screen with crisp spotlight & pedestal!)
    this._buildLobbyStudioStage();
  }

  _buildLobbyStudioStage() {
    this.lobbyStage = new THREE.Group();

    // Subtle crisp role-colored glow ring on the sunlit street right under the character's sneakers
    this.lobbyRingMat = new THREE.MeshBasicMaterial({
      color: 0x19e07e,
      transparent: true,
      opacity: 0.78,
      fog: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.12, 1.24, 64), this.lobbyRingMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.025;
    this.lobbyStage.add(ring);

    // Bright warm daylight front-face fill lights so the character's face & drip pop clearly against the sunny street!
    this.lobbyKeyLight = new THREE.PointLight(0xfff6e8, 4.2, 14);
    this.lobbyKeyLight.position.set(0.75, 2.18, 3.15);
    this.lobbyStage.add(this.lobbyKeyLight);

    this.lobbyFaceFill = new THREE.PointLight(0xfff3de, 2.4, 12);
    this.lobbyFaceFill.position.set(-1.1, 1.78, 2.85);
    this.lobbyStage.add(this.lobbyFaceFill);

    this.lobbyRimLight = new THREE.PointLight(0x19e07e, 2.2, 11);
    this.lobbyRimLight.position.set(-1.5, 2.35, -1.85);
    this.lobbyStage.add(this.lobbyRimLight);

    this.scene.add(this.lobbyStage);
    this._setLobbyStageActive(true);
  }

  _setLobbyStageActive(active) {
    if (!this.lobbyStage) return;
    const isLobby = Boolean(active);
    this.lobbyStage.visible = isLobby;

    // Keep the vibrant sunlit city street, sky, buildings, stalls & landmarks visible behind the character!
    if (this.skyDome) this.skyDome.visible = true;
    if (this.roadMesh) this.roadMesh.visible = true;
    if (this.landmarkMesh) this.landmarkMesh.visible = true;
    if (this.cityAtmoPoints) this.cityAtmoPoints.visible = true;
    if (this.curbMeshes) this.curbMeshes.forEach((m) => (m.visible = true));
    if (this.sidewalkMeshes) this.sidewalkMeshes.forEach((m) => (m.visible = true));
    if (this.scenery) this.scenery.forEach((m) => (m.visible = true));
    if (this.gantries) this.gantries.forEach((m) => (m.visible = true));
    if (this.roadPuddles) this.roadPuddles.forEach((p) => { if (p.mesh) p.mesh.visible = true; });

    if (isLobby) {
      const isPolice = this.role === 'police';
      if (this.lobbyRingMat) this.lobbyRingMat.color.setHex(isPolice ? 0x3b82f6 : 0x19e07e);
      if (this.lobbyRimLight) this.lobbyRimLight.color.setHex(isPolice ? 0x38bdf8 : 0x19e07e);
      if (this.hemiLight) this.hemiLight.intensity = 1.32;
      if (this.sunLight) this.sunLight.intensity = 1.88;
      if (this.scene.fog && typeof this.scene.fog.density === 'number') {
        this.scene.fog.density = 0.0038;
      }
    } else {
      if (this.hemiLight) this.hemiLight.intensity = 1.08;
      if (this.sunLight) this.sunLight.intensity = 1.7;
      if (this.scene.fog && typeof this.scene.fog.density === 'number') {
        this.scene.fog.density =
          this.city?.id === 'kano' ? 0.0096 : this.city?.id === 'enugu' ? 0.0068 : 0.0046;
      }
    }
  }

  _activePlayerRig() {
    return this.role === 'police' ? this.police : this.thief;
  }

  _mountRoleActors() {
    this.playerGroup.remove(this.thief.root);
    if (this.suspectGroup) this.suspectGroup.remove(this.thief.root);
    this.scene.remove(this.thief.root);
    this.playerGroup.remove(this.police.root);
    this.scene.remove(this.police.root);

    if (this.role === 'police') {
      this.police.root.position.set(0, 0, 0);
      this.police.root.rotation.y = this.state === 'IDLE' ? 0 : Math.PI;
      this.police.root.visible = !this.previewVehicleMode;
      this.playerGroup.add(this.police.root);

      this.thief.root.position.set(0, 0, 0);
      this.thief.root.rotation.y = Math.PI;
      this.thief.root.visible = true;
      if (this.suspectGroup) {
        this.suspectGroup.add(this.thief.root);
        this.suspectGroup.position.set(this.suspectX, this.suspectY, -this.suspectDist);
        this.suspectGroup.rotation.set(0, 0, 0);
        this.suspectGroup.visible = this.state !== 'IDLE';
      } else {
        this.thief.root.position.set(0, 0, -this.suspectDist);
        this.thief.root.visible = this.state !== 'IDLE';
        this.scene.add(this.thief.root);
      }
    } else {
      if (this.suspectGroup) this.suspectGroup.visible = false;
      this.thief.root.position.set(0, 0, 0);
      this.thief.root.rotation.y = this.state === 'IDLE' ? 0 : Math.PI;
      this.thief.root.visible = !this.previewVehicleMode;
      this.playerGroup.add(this.thief.root);

      this.police.root.position.set(-4.5, 0, 1.8);
      this.police.root.rotation.y = Math.PI;
      this.police.root.visible = this.state === 'PLAYING';
      this.scene.add(this.police.root);
    }
  }

  setRole(role) {
    this.role = role === 'police' ? 'police' : 'thief';
    if (this.store) {
      this.store.setRole(this.role);
      this.bonuses = this.store.getActiveStatBonuses(this.role);
    }
    if (this.state === 'IDLE') {
      this._mountRoleActors();
      this._setLobbyStageActive(true);
    } else {
      this.returnToMenu();
    }
  }

  _initActors() {
    this.playerGroup = new THREE.Group();
    this.scene.add(this.playerGroup);

    this.suspectGroup = new THREE.Group();
    this.suspectGroup.visible = false;
    this.scene.add(this.suspectGroup);

    const specs = this.store ? this.store.getEquippedSpecs() : null;
    this.thief = createThiefCharacter(specs);
    this.police = createPoliceCharacter(specs?.policeChar || null);

    this.vehicleMeshes = {
      gle: createGLE(specs?.vehicle || null, specs?.plateText || 'EKO 234'),
      uber: createUber(specs?.plateText || 'EKO 234'),
      okada: createOkada(false),
      private_jet: createPrivateJet(specs?.plateText || 'EKO 234'),
    };
    Object.values(this.vehicleMeshes).forEach((m) => {
      m.visible = false;
      this.playerGroup.add(m);
    });

    // Dedicated symmetric 3D vehicles & Private Jet for the fleeing AI Thief in Police Pursuit Mode!
    this.suspectVehicleMeshes = {
      gle: createGLE(null, 'RUN 419'),
      uber: createUber('EKO RUN'),
      okada: createOkada(false),
      private_jet: createPrivateJet('JAPA 01'),
    };
    Object.values(this.suspectVehicleMeshes).forEach((m) => {
      m.visible = false;
      this.suspectGroup.add(m);
    });

    // Double-Tap Street Shield Forcefield Aura (Hoverboard equivalent!)
    this.shieldAuraMesh = createStreetShieldAura();
    this.shieldAuraMesh.visible = false;
    this.playerGroup.add(this.shieldAuraMesh);

    this._mountRoleActors();
  }

  /**
   * Live-rebuild 3D Thief, 3D Police Officer & Luxury Vehicle from equipped Shop cosmetics/characters!
   */
  applyCosmetics(showVehiclePreview = false, overrideSpecs = null, previewRoleOverride = null) {
    if (!this.store && !overrideSpecs) return;
    const specs = overrideSpecs || this.store.getEquippedSpecs();
    if (this.store) {
      this.bonuses = this.store.getActiveStatBonuses(this.role);
    }

    this.playerGroup.remove(this.thief.root);
    if (this.suspectGroup) this.suspectGroup.remove(this.thief.root);
    this.scene.remove(this.thief.root);
    this.playerGroup.remove(this.police.root);
    this.scene.remove(this.police.root);

    this.thief = createThiefCharacter(specs);
    this.police = createPoliceCharacter(specs.policeChar || null);

    const prevRole = this.role;
    if (previewRoleOverride) this.role = previewRoleOverride;
    this._mountRoleActors();
    if (previewRoleOverride) {
      if (this.state === 'IDLE') {
        this.thief.root.visible = !showVehiclePreview && previewRoleOverride === 'thief';
        this.police.root.visible = !showVehiclePreview && previewRoleOverride === 'police';
      }
      this.role = prevRole;
    }

    const gleVis = this.vehicleMeshes.gle.visible;
    const uberVis = this.vehicleMeshes.uber.visible;
    const jetVis = this.vehicleMeshes.private_jet.visible;
    this.playerGroup.remove(this.vehicleMeshes.gle);
    this.playerGroup.remove(this.vehicleMeshes.uber);
    this.playerGroup.remove(this.vehicleMeshes.private_jet);

    this.vehicleMeshes.gle = createGLE(specs.vehicle, specs.plateText);
    this.vehicleMeshes.gle.visible = gleVis;
    this.playerGroup.add(this.vehicleMeshes.gle);

    this.vehicleMeshes.uber = createUber(specs.plateText);
    this.vehicleMeshes.uber.visible = uberVis;
    this.playerGroup.add(this.vehicleMeshes.uber);

    this.vehicleMeshes.private_jet = createPrivateJet(specs.plateText);
    this.vehicleMeshes.private_jet.visible = jetVis;
    this.playerGroup.add(this.vehicleMeshes.private_jet);

    if (this.state === 'IDLE') {
      this.setGaragePreview(showVehiclePreview, previewRoleOverride);
    }
  }

  /**
   * Toggle between previewing your customized Runner/Officer vs your customized Luxury Vehicle on the menu!
   */
  setGaragePreview(showCar, previewRoleOverride = null) {
    if (this.state !== 'IDLE') return;
    this.previewVehicleMode = Boolean(showCar);
    const activePreviewRole = previewRoleOverride || this.role;
    if (!showCar) {
      if (activePreviewRole === 'police') {
        this.police.root.position.set(0, 0, 0);
        this.police.root.rotation.y = 0;
        if (this.suspectGroup) this.suspectGroup.visible = false;
      } else {
        this.thief.root.position.set(0, 0, 0);
        this.thief.root.rotation.y = 0;
        if (this.suspectGroup && this.thief.root.parent === this.suspectGroup) {
          this.suspectGroup.position.set(0, 0, 0);
          this.suspectGroup.rotation.set(0, 0, 0);
          this.suspectGroup.visible = true;
        }
      }
    } else if (this.suspectGroup) {
      this.suspectGroup.visible = false;
    }
    this.thief.root.visible = !showCar && activePreviewRole === 'thief';
    this.police.root.visible = !showCar && activePreviewRole === 'police';
    this.vehicleMeshes.gle.visible = Boolean(showCar);
    this.vehicleMeshes.gle.rotation.y = showCar ? Math.PI * 0.78 : 0;
  }

  _initWorld() {
    // High-detail City-Specific PBR Road (rebuilt dynamically for wet coastal, Kano dusty Harmattan, Benin red earth, Abuja black boulevard!)
    const { map, bumpMap } = createAsphaltTextures(this.city);
    this.roadTexture = map;
    this.roadBump = bumpMap;
    this.roadMat = new THREE.MeshStandardMaterial({
      map: this.roadTexture,
      bumpMap: this.roadBump,
      bumpScale: 0.045,
      roughness: this.city.roadRoughness ?? 0.78,
      metalness: 0.1,
    });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 240), this.roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.z = -90;
    road.receiveShadow = true;
    this.roadMesh = road;
    this.scene.add(road);

    // City-Specific Curbs & Sidewalks (updated dynamically when switching cities!)
    this.curbTexture = createCurbTexture(this.city.curbColors);
    this.curbMat = new THREE.MeshStandardMaterial({ map: this.curbTexture, roughness: 0.82 });
    this.sidewalkTexture = createSidewalkTexture(this.city.sidewalkColors);
    this.sidewalkMat = new THREE.MeshStandardMaterial({
      map: this.sidewalkTexture,
      roughness: 0.9,
    });

    [-5.5, 5.5].forEach((x) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.28, 240), this.curbMat);
      curb.position.set(x, 0.14, -90);
      curb.receiveShadow = true;
      this.scene.add(curb);
      this.curbMeshes.push(curb);
    });

    [-18, 18].forEach((x) => {
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(24, 240), this.sidewalkMat);
      ground.rotation.x = -Math.PI / 2;
      ground.position.set(x, -0.02, -90);
      ground.receiveShadow = true;
      this.scene.add(ground);
      this.sidewalkMeshes.push(ground);
    });

    this._buildCityEnvironment();
  }

  _buildCityEnvironment() {
    // Clear existing city scenery, gantries, puddles, atmosphere & landmark
    this.scenery.forEach((s) => this.scene.remove(s));
    this.scenery = [];
    this.gantries.forEach((g) => this.scene.remove(g));
    this.gantries = [];
    this.roadPuddles.forEach((p) => this.scene.remove(p.mesh));
    this.roadPuddles = [];
    if (this.cityAtmoPoints) {
      this.scene.remove(this.cityAtmoPoints);
      this.cityAtmoPoints = null;
    }
    this.bystanders = [];
    this.stalls = [];
    if (this.landmarkMesh) {
      this.scene.remove(this.landmarkMesh);
      this.landmarkMesh = null;
    }

    // Apply city sky dome palette & crisp lighter horizon fog (retains Harmattan haze in Kano!)
    this.sunnyFog = new THREE.Color(this.city.fogColor);
    this.scene.fog.color.copy(this.sunnyFog);
    this.scene.fog.density = this.city.id === 'kano' ? 0.0096 : this.city.id === 'enugu' ? 0.0068 : 0.0046;
    const skyU = this.skyDome.userData.uniforms;
    skyU.uTopColor.value.setHex(this.city.skyTop);
    skyU.uHorizonColor.value.setHex(this.city.skyHorizon);

    // Apply city-specific Road PBR surface (Kano dusty earth, Benin red clay, PH slick creek, Abuja black boulevard!)
    const { map: roadMap, bumpMap: roadBump } = createAsphaltTextures(this.city);
    this.roadTexture = roadMap;
    this.roadBump = roadBump;
    this.roadMat.map = this.roadTexture;
    this.roadMat.bumpMap = this.roadBump;
    this.roadMat.roughness = this.city.roadRoughness ?? 0.78;
    this.roadMat.needsUpdate = true;

    // Apply city curb & sidewalk textures
    this.curbTexture = createCurbTexture(this.city.curbColors);
    this.curbMat.map = this.curbTexture;
    this.curbMat.needsUpdate = true;

    this.sidewalkTexture = createSidewalkTexture(this.city.sidewalkColors);
    this.sidewalkMat.map = this.sidewalkTexture;
    this.sidewalkMat.needsUpdate = true;

    // Spawn dynamic reflective Road Water Puddles in coastal/creek cities (Lagos, Port Harcourt, Accra!)
    if (this.city.surfaceFx === 'water') {
      const puddleCount = this.city.id === 'portharcourt' ? 10 : 6;
      for (let i = 0; i < puddleCount; i++) {
        const mesh = createRoadPuddle(this.city);
        const lane = Math.floor(Math.random() * 3);
        const z = -12 - i * (150 / puddleCount) - Math.random() * 8;
        mesh.position.set(LANE_X[lane] + (Math.random() - 0.5) * 0.5, 0.028, z);
        this.scene.add(mesh);
        this.roadPuddles.push({ mesh, x: mesh.position.x, z, splashed: false });
      }
    }

    // Spawn City-Specific Dynamic Atmosphere (Kano Harmattan swirling dust, Benin red-clay motes, Enugu hill mist, Kumasi golden pollen!)
    if (this.city.atmosphere) {
      const atmo = this.city.atmosphere;
      const count = atmo.count || 120;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 26;
        positions[i * 3 + 1] = 0.25 + Math.random() * (atmo.type === 'harmattan' ? 6.5 : 9.5);
        positions[i * 3 + 2] = -Math.random() * 56 + 10;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      // Soft radial alpha-blended dust/mist sprite (zero hard square pixels!)
      const pCanvas = document.createElement('canvas');
      pCanvas.width = 64;
      pCanvas.height = 64;
      const pCtx = pCanvas.getContext('2d');
      const pGrad = pCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
      pGrad.addColorStop(0, 'rgba(255,255,255,0.95)');
      pGrad.addColorStop(0.45, 'rgba(255,255,255,0.45)');
      pGrad.addColorStop(1, 'rgba(255,255,255,0)');
      pCtx.fillStyle = pGrad;
      pCtx.fillRect(0, 0, 64, 64);
      const pTex = new THREE.CanvasTexture(pCanvas);

      const mat = new THREE.PointsMaterial({
        color: atmo.color,
        map: pTex,
        size: atmo.type === 'harmattan' ? 0.85 : 0.48,
        transparent: true,
        opacity: atmo.opacity ?? 0.35,
        depthWrite: false,
      });
      this.cityAtmoPoints = new THREE.Points(geo, mat);
      this.scene.add(this.cityAtmoPoints);
    }

    // Build city buildings, authentic Bus-Stop shelters, regional food stalls, crowds & high NEPA wires
    for (let i = 0; i < 16; i++) {
      this._spawnSceneryRow(12 - i * 10.5, i);
    }

    // Build city-specific Overhead Expressway Gantries
    for (let i = 0; i < 3; i++) {
      const [title, sub] = this.city.gantries[i % this.city.gantries.length];
      const gantry = createExpresswayGantry(title, sub, this.city.gantryBg);
      gantry.position.z = -28 - i * 56;
      this.scene.add(gantry);
      this.gantries.push(gantry);
    }

    // Add iconic 3D City Skyline Landmark (Zuma Rock, Cocoa House, National Theatre, PH Refinery, Benin Bronze!)
    this.landmarkMesh = createCityLandmark(this.city.landmark);
    this.scene.add(this.landmarkMesh);

    this.ui.setZone(this.city.zones[0]);
    if (this.ui.setCityHUD) this.ui.setCityHUD(this.city);
    if (this.state === 'IDLE') this._setLobbyStageActive(true);
  }

  /**
   * Live-switch active Nigerian city! Rebuilds skyline, buildings, curbs, vehicles, stalls & voiceovers!
   */
  setCity(cityId) {
    this.city = getCityConfig(cityId);
    this._buildCityEnvironment();
    // Preview city feel cleanly if returning to start menu
    if (this.state === 'GAMEOVER') {
      this.returnToMenu();
    }
  }

  returnToMenu() {
    this.matchMode = 'solo';
    this.matchInfo = null;
    this.seededRng = null;
    this._resetRunState();
    this.state = 'IDLE';
    this.sfx.setCityAmbience(false);
    this.sfx.setRain(false);
    this.sfx.setVehicleEngine(null);
    this._mountRoleActors();
    this.thief.laptop.position.set(0, 1.25, 0.44);
    this.thief.laptop.rotation.set(0, 0, 0);
    this.thief.laptop.scale.setScalar(1);
    this.camera.position.set(0.35, 1.66, 3.92);
    this.camera.lookAt(0, 0.94, 0);
    this._setLobbyStageActive(true);
    if (this.ui.showStartMenu) this.ui.showStartMenu();
  }

  _spawnSceneryRow(z, index) {
    const rowGroup = new THREE.Group();
    rowGroup.position.z = z;
    const stallKinds = this.city.stalls;

    [-1, 1].forEach((side) => {
      const b = createLagosBuilding(this.city);
      b.position.set(side * (10.8 + Math.random() * 1.1), 0, 0);
      b.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      rowGroup.add(b);

      if (index % 4 === 1 && side === (index % 8 === 1 ? 1 : -1) && this.city.busStops?.length) {
        // Authentic City-Specific Bus Stop Shelter with Real Local Bus Stop Name!
        const stopName = this.city.busStops[Math.floor(index / 4) % this.city.busStops.length];
        const busStop = createBusStopSign(stopName, this.city);
        busStop.position.set(side * 6.85, 0, 0);
        busStop.rotation.y = side < 0 ? 0 : Math.PI;
        rowGroup.add(busStop);
      } else if ((index + (side > 0 ? 1 : 0)) % 2 === 0) {
        const kind = stallKinds[(index * 3 + (side > 0 ? 2 : 0)) % stallKinds.length];
        const stall = createRoadsideStall(kind);
        stall.position.set(side * 7.2, 0, (Math.random() - 0.5) * 2.5);
        stall.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
        rowGroup.add(stall);
        this.stalls.push({
          mesh: stall,
          parentRow: rowGroup,
          voiceKey: stall.userData.voiceKey,
          kind,
          side,
          spoken: false,
        });
        if (stall.userData.vendor) this.bystanders.push(stall.userData.vendor);
      } else {
        const person = createBystander();
        person.position.set(side * 6.5, 0, (Math.random() - 0.5) * 3.5);
        person.rotation.y = side < 0 ? Math.PI * 0.45 : -Math.PI * 0.45;
        rowGroup.add(person);
        this.bystanders.push(person);
      }

      if (index % 2 === 0) {
        const pole = createElectricPole();
        pole.position.set(side * 6.05, 0, 3.6);
        rowGroup.add(pole);
      } else {
        const palm = createPalmTree();
        palm.position.set(side * 7.0, 0, -3.5);
        rowGroup.add(palm);
      }
    });

    if (index % 2 === 0) {
      const overhead = createOverheadWiresAndBunting(index % 4 === 0);
      overhead.position.z = 3.6;
      rowGroup.add(overhead);
    }

    this.scene.add(rowGroup);
    this.scenery.push(rowGroup);
  }

  _initRain() {
    const count = 650;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 1] = Math.random() * 18;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 44 - 10;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xd8f0ff,
      size: 0.18,
      transparent: true,
      opacity: 0.82,
    });
    this.rainPoints = new THREE.Points(geo, mat);
    this.rainPoints.visible = false;
    this.scene.add(this.rainPoints);
  }

  _bindResize() {
    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.composer.setSize(w, h);
    });
  }

  // ==================== PUBLIC CONTROLS ====================

  unlockAudio() {
    this.sfx.unlock();
  }

  is1v1() {
    return this.matchMode !== 'solo';
  }

  _rand() {
    return this.seededRng ? this.seededRng() : Math.random();
  }

  /**
   * Launch a deterministic 1v1 Match (Human or Bot) on a shared `seed` with server-synced 3-2-1-GO!
   */
  start1v1Match(matchPayload) {
    this.sfx.unlock();
    this.setGaragePreview(false);
    this.matchMode = matchPayload.isBot ? '1v1_bot' : '1v1_human';
    this.matchInfo = matchPayload;
    this.role = matchPayload.myRole === 'police' ? 'police' : 'thief';
    if (this.store) {
      this.store.setRole(this.role);
      this.bonuses = this.store.getActiveStatBonuses(this.role);
    }
    if (matchPayload.city && this.city.id !== matchPayload.city) {
      this.city = getCityConfig(matchPayload.city);
      this._buildCityEnvironment();
    }

    this._resetRunState();
    this.seededRng = createSeededRng(matchPayload.seed);
    this.obstacleIndex = 0;
    this.lastCountdownNum = 4;
    this.next1v1JunctionDist = 360;
    this.nextMilestoneDist = 300;
    this.batonAmmo = 1;
    this.batonCooldown = 0;

    // Keep BOTH Police & Thief 3D actors visibly chasing on screen in 1v1 (human AND bot fallback — reuses existing rigs!)
    this._mountRoleActors();
    this.rival1v1State = { distance: 0, lane: 1, isAlive: true, crashBurstDone: false, stumbledUntil: 0 };
    this.thief.laptop.position.set(-0.32, 1.15, 0.08);
    this.thief.laptop.rotation.set(0.1, Math.PI / 2, 0.25);
    this.thief.laptop.scale.setScalar(0.75);
    if (this.role === 'police') {
      this.police.root.visible = true;
      this.police.root.rotation.y = Math.PI;
      this.suspectDist = 7.6;
      this.suspectLane = 1;
      this.suspectX = 0;
      this.suspectY = 0;
      this.suspectVy = 0;
      if (this.suspectGroup) {
        this.suspectGroup.visible = true;
        this.suspectGroup.position.set(0, 0, -this.suspectDist);
        this.suspectGroup.rotation.set(0, 0, 0);
      }
      this.thief.root.visible = true;
      this.thief.root.rotation.y = Math.PI;
    } else {
      this.thief.root.visible = true;
      this.thief.root.rotation.y = Math.PI;
      this.policeDist = 3.2;
      this.policeX = 0;
      this.policeY = 0;
      this.police.root.visible = true;
      this.police.root.rotation.y = Math.PI;
      this.police.root.position.set(0, 0, this.policeDist);
    }

    this._setLobbyStageActive(false);
    this.camera.position.set(0, 5.4, 8.7);
    this.camera.lookAt(0, 1.35, -9.5);
    this.state = 'COUNTDOWN';
    this.ui.enterGameplayUI({ is1v1: true, matchInfo: matchPayload });
    if (this.ui.update1v1Countdown) this.ui.update1v1Countdown(3, matchPayload);
  }

  /**
   * Sync incoming 1v1 opponent tick ({ distance, lane, isAlive }) into the live 3D rival actor!
   */
  set1v1OpponentState(oppState) {
    if (!oppState) return;
    const prevAlive = this.rival1v1State?.isAlive !== false;
    const nextAlive = oppState.isAlive !== false;
    const alreadyBurst = Boolean(this.rival1v1State?.crashBurstDone);
    this.rival1v1State = {
      distance: Number(oppState.distance) || 0,
      lane: Math.max(0, Math.min(2, Number(oppState.lane ?? 1))),
      isAlive: nextAlive,
      crashBurstDone: alreadyBurst,
      stumbledUntil: this.rival1v1State?.stumbledUntil || 0,
    };
    if (prevAlive && !nextAlive && !alreadyBurst && this.is1v1()) {
      this.rival1v1State.crashBurstDone = true;
      const rx = this.role === 'police' ? this.suspectX : this.policeX;
      const ry = this.role === 'police' ? this.suspectY + 1.0 : this.policeY + 1.0;
      const rz = this.role === 'police' ? -this.suspectDist : this.policeDist;
      this._spawnCrashScatter(new THREE.Vector3(rx, ry, rz), 0xff3b3b, 26);
      this.sfx.playCrash(false);
    }
  }

  /**
   * Authoritative 1v1 end handler called by main.js when server/bot resolves match_end!
   */
  end1v1Match(resultPayload) {
    this.state = 'GAMEOVER';
    this.sfx.setCityAmbience(false);
    this.sfx.setRain(false);
    this.sfx.setVehicleEngine(null);
    if (this.role === 'police' && this.suspectGroup) {
      this.suspectGroup.visible = true;
      if (resultPayload?.outcome === 'win') {
        this.suspectGroup.position.set(this.suspectX, this.suspectY, -2.4);
      }
    } else if (this.role === 'thief' && this.police?.root) {
      this.police.root.visible = true;
      if (resultPayload?.outcome === 'loss') {
        this.police.root.position.set(this.playerX + 0.45, 0, 1.15);
      }
    }
    if (resultPayload?.outcome === 'win') {
      this.sfx.playMilestone();
      this.sfx.playCalloutStinger('gg', false);
    } else if (resultPayload?.outcome === 'draw') {
      this.sfx.playMilestone();
    } else {
      this.sfx.playBusted();
    }
    if (this.store && this.naira > 0) {
      const bonus = resultPayload?.outcome === 'win' ? 500 : resultPayload?.outcome === 'draw' ? 200 : 0;
      this.store.addMoney(this.naira + bonus);
    }
  }

  exit1v1ToMenu() {
    this.matchMode = 'solo';
    this.matchInfo = null;
    this.seededRng = null;
    this.returnToMenu();
  }

  /**
   * POLICEMAN BATON THROW SUPERPOWER (Solo Police + 1v1 Police):
   * Launches a spinning 3D baton straight down the Police's current lane!
   * - 1st hit stumbles the Thief (~4.6s) without immediately busting them.
   * - 2nd hit while still stumbling (or hitting a light obstacle while stumbling) arrests/crashes them!
   */
  throwBaton() {
    if (this.state !== 'PLAYING') return { ok: false };
    if (this.role !== 'police') return { ok: false };
    if (this.batonAmmo <= 0 || this.batonCooldown > 0) return { ok: false };
    if (this.activePerk === 'private_jet') return { ok: false };

    this.batonAmmo--;
    this.batonCooldown = 1.4;
    this.batonThrowAnimTimer = 0.28;
    this.sfx.playBatonThrow();
    this.ui.updateBatonHUD?.(this.batonAmmo, this.batonCooldown, false);

    const mesh = createThrownBaton();
    const x = LANE_X[this.lane];
    const y = this.playerY + 1.28;
    mesh.position.set(x, y, -0.7);
    this.scene.add(mesh);

    this.thrownBatons.push({
      mesh,
      lane: this.lane,
      x,
      y,
      z: -0.7,
      is1v1Shot: this.is1v1(),
      resolved: false,
    });

    if (this.is1v1()) {
      this.ui.on1v1BatonThrow?.({
        lane: this.lane,
        distance: Math.floor(this.distance),
      });
    }
    return { ok: true, ammo: this.batonAmmo, cooldown: this.batonCooldown };
  }

  /**
   * THIEF 1v1 COUNTERPLAY: Incoming Police Baton flies from behind down `lane` over 0.78s!
   * Swipe out of that lane (or jump) in time to dodge; stay in lane to get stumbled (1st hit) or arrested (2nd hit while stumbling)!
   */
  receiveIncomingBaton({ lane }) {
    if (this.state !== 'PLAYING' || !this.is1v1() || this.role !== 'thief') return;
    if (this.incomingBaton?.mesh) {
      this.scene.remove(this.incomingBaton.mesh);
    }
    const targetLane = Math.max(0, Math.min(2, Number(lane ?? 1)));
    const mesh = createThrownBaton();
    mesh.position.set(LANE_X[targetLane], 1.28, 7.6);
    this.scene.add(mesh);

    this.incomingBaton = {
      lane: targetLane,
      timeLeft: 0.78,
      totalTime: 0.78,
      mesh,
    };
    this.sfx.playBatonWarn();
    this.ui.showBatonWarning?.(targetLane, 0.78);
  }

  /**
   * Live 3D feedback on the Police screen when their thrown baton (or a light obstacle) stumbles/arrests the 1v1 Thief!
   */
  apply1v1RivalBatonFeedback({ result, isObstacleStumble = false }) {
    if (!this.is1v1() || this.role !== 'police') return;
    const rx = this.suspectX;
    const ry = this.suspectY + 1.25;
    const rz = -this.suspectDist;

    if (result === 'stumbled') {
      this.rival1v1State.stumbledUntil = Date.now() + 4600;
      this._spawnCrashScatter(new THREE.Vector3(rx, ry, rz), 0x38bdf8, 22);
      if (!isObstacleStumble) this.sfx.playBatonHit(false);
    } else if (result === 'arrested') {
      this._spawnCrashScatter(new THREE.Vector3(rx, ry, rz), 0xffd13b, 32);
      this.sfx.playBatonHit(true);
    } else if (result === 'blocked') {
      this._spawnCrashScatter(new THREE.Vector3(rx, ry, rz), 0xffcf33, 14);
      this.sfx.playNearMiss(0);
    } else if (result === 'dodged') {
      this.sfx.playNearMiss(0);
    }
  }

  _trigger1v1Crash(reason, obstacleIndex = 0) {
    if (this.state !== 'PLAYING') return;
    this.state = 'RESOLVING';
    this.sfx.playCrash(true);
    this._triggerShake(0.45, 0.48);
    this._spawnCrashScatter(new THREE.Vector3(this.playerX, 1.1, 0), 0xff3b3b, 26);
    this.sfx.setCityAmbience(false);
    this.sfx.setVehicleEngine(null);
    this.ui.on1v1LocalCrash?.({
      distance: Math.floor(this.distance),
      naira: this.naira,
      obstacleIndex: obstacleIndex || this.obstacleIndex,
      reason,
      durationSeconds: Math.round(this.runDuration),
      heatLevel: this.heatLevel,
      perksUsed: this.perksUsed,
    });
  }

  startIntro() {
    if (this.state !== 'IDLE') return;
    this.matchMode = 'solo';
    this.matchInfo = null;
    this.seededRng = null;
    this.setGaragePreview(false);
    this._setLobbyStageActive(false);
    this.sfx.unlock();
    this.state = 'INTRO';
    this.introTimer = 0;
    this.introStage = 0;
    this.ui.hideStartPrompt();
    this.sfx.playLaptopClick();
  }

  restartImmediate() {
    this.matchMode = 'solo';
    this.matchInfo = null;
    this.seededRng = null;
    this.sfx.unlock();
    this._resetRunState();
    this._setLobbyStageActive(false);
    this.state = 'PLAYING';
    this._mountRoleActors();
    this.thief.root.rotation.y = Math.PI;
    this.thief.laptop.position.set(-0.32, 1.15, 0.08);
    this.thief.laptop.rotation.set(0.1, Math.PI / 2, 0.25);
    this.thief.laptop.scale.setScalar(0.75);
    this.police.root.visible = true;
    this.police.root.rotation.y = Math.PI;
    this.thief.root.visible = true;
    if (this.role === 'police') {
      this.thief.root.position.set(0, 0, -this.suspectDist);
    } else {
      this.police.root.position.set(0, 0, this.policeDist);
    }
    this.camera.position.set(0, 5.4, 8.7);
    this.camera.lookAt(0, 1.35, -9.5);
    this.ui.enterGameplayUI({ is1v1: false });
    if (this.ui.updateArrestsHUD) this.ui.updateArrestsHUD(this.arrestsInRun, this.role === 'police');
    this.ui.updateBatonHUD?.(this.role === 'police' ? this.batonAmmo : -1, 0, false);
    this.sfx.setCityAmbience(true);
    this.sfx.playPoliceWhistle(0.45);
    this.sfx.playVoice(this.city.voices.introCatch, true);
  }

  togglePause() {
    // Auto-pause / pausing is strictly disabled during live 1v1 matches!
    if (this.is1v1()) return;
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
      this.sfx.setCityAmbience(false);
      this.sfx.setRain(false);
      this.sfx.setVehicleEngine(null);
      this.ui.setPaused(true);
    } else if (this.state === 'PAUSED') {
      this.state = 'PLAYING';
      this.clock.getDelta();
      this.sfx.setCityAmbience(true);
      if (this.isRaining) this.sfx.setRain(true);
      if (this.activePerk && this.activePerk !== 'suya') this.sfx.setVehicleEngine(this.activePerk);
      this.ui.setPaused(false);
    }
  }

  toggleMute() {
    this.sfx.unlock();
    return this.sfx.toggleMute();
  }

  swipeLeft() {
    if (this.state !== 'PLAYING') return;
    // T-Junction Left Turn check (speed-scaled approach window so Heat 4–5 turns stay crisp!)
    const jWindow = -32 - Math.max(0, (this.currentSpeed - 24) * 0.65);
    if (
      this.activeJunction &&
      !this.activeJunction.turned &&
      this.activeJunction.turnSide === -1 &&
      this.activeJunction.z > jWindow &&
      this.activeJunction.z < 4.5
    ) {
      this._executeTJunctionTurn();
      return;
    }
    if (
      this.activeShortcut &&
      !this.activeShortcut.triggered &&
      this.activeShortcut.side === -1 &&
      this.lane === 0 &&
      this.activeShortcut.z > -16 - Math.max(0, (this.currentSpeed - 24) * 0.35) &&
      this.activeShortcut.z < 4
    ) {
      this._triggerShortcut(this.activeShortcut);
      return;
    }
    if (this.lane > 0) {
      this.lane--;
      this.sfx.playSwipe();
    } else if (this.activeShortcut && !this.activeShortcut.triggered && this.activeShortcut.side === -1) {
      this.swipeBuffer = { dir: -1, timer: 0.16 };
    }
  }

  swipeRight() {
    if (this.state !== 'PLAYING') return;
    // T-Junction Right Turn check (speed-scaled approach window so Heat 4–5 turns stay crisp!)
    const jWindow = -32 - Math.max(0, (this.currentSpeed - 24) * 0.65);
    if (
      this.activeJunction &&
      !this.activeJunction.turned &&
      this.activeJunction.turnSide === 1 &&
      this.activeJunction.z > jWindow &&
      this.activeJunction.z < 4.5
    ) {
      this._executeTJunctionTurn();
      return;
    }
    if (
      this.activeShortcut &&
      !this.activeShortcut.triggered &&
      this.activeShortcut.side === 1 &&
      this.lane === 2 &&
      this.activeShortcut.z > -16 - Math.max(0, (this.currentSpeed - 24) * 0.35) &&
      this.activeShortcut.z < 4
    ) {
      this._triggerShortcut(this.activeShortcut);
      return;
    }
    if (this.lane < 2) {
      this.lane++;
      this.sfx.playSwipe();
    } else if (this.activeShortcut && !this.activeShortcut.triggered && this.activeShortcut.side === 1) {
      this.swipeBuffer = { dir: 1, timer: 0.16 };
    }
  }

  /**
   * SUBWAY SURFERS HOVERBOARD EQUIVALENT: Double-Tap Street Shield (Solo mode only!)
   * Consumes 1 Street Shield from inventory to grant a glowing emerald-gold aura that absorbs 1 fatal crash!
   */
  activateStreetShield() {
    if (this.state !== 'PLAYING' || this.is1v1()) return { ok: false };
    if (this.streetShieldTimer > 0) return { ok: false, reason: 'already_active' };
    if (!this.store || !this.store.consumeStreetShield()) {
      return { ok: false, reason: 'empty' };
    }
    const dur = this.store.getPowerupDuration('shield');
    this.streetShieldDur = dur;
    this.streetShieldTimer = dur;
    if (this.shieldAuraMesh) this.shieldAuraMesh.visible = true;
    this.sfx.playShieldActivate();
    this._spawnCrashScatter(new THREE.Vector3(this.playerX, this.playerY + 1.1, 0), 0x19e07e, 18);
    this.ui.updateShieldHUD?.(this.store.data.streetShields, this.streetShieldTimer, this.streetShieldDur);
    return { ok: true, remaining: this.store.data.streetShields };
  }

  jump() {
    if (this.state !== 'PLAYING') return;
    if (this.activePerk === 'gle' || this.activePerk === 'uber' || this.activePerk === 'private_jet') return;
    if (this.isGrounded || this.coyoteTimer > 0) {
      this._doJump();
    } else {
      this.jumpBuffer = 0.2;
    }
  }

  slide() {
    if (this.state !== 'PLAYING') return;
    if (this.activePerk === 'gle' || this.activePerk === 'uber' || this.activePerk === 'private_jet') return;
    const speedScale = Math.pow(Math.max(1, this.currentSpeed / 17.5), 0.72);
    if (!this.isGrounded) {
      this.playerVy = -34 * speedScale;
    }
    this.isSliding = true;
    this.slideTimer = Math.max(0.36, 0.62 * (20 / Math.max(20, this.currentSpeed)));
    this.runSlides++;
    this.sfx.playSlide();
  }

  _doJump() {
    this.isGrounded = false;
    this.isSliding = false;
    this.slideTimer = 0;
    this.coyoteTimer = 0;
    const speedScale = Math.pow(Math.max(1, this.currentSpeed / 17.5), 0.72);
    const jumpBonus = Math.sqrt(this.bonuses?.jumpMult || 1);
    // Super Sneakers Power-Up boosts vertical vault cleanly onto 2.52m Danfo & Container roofs!
    const sneakersBoost = this.sneakersTimer > 0 ? 1.36 : 1.0;
    this.playerVy = 15.0 * speedScale * jumpBonus * sneakersBoost;
    this.jumpBuffer = 0;
    this.runJumps++;
    this.sfx.playJump();
  }

  // ==================== RESET ====================

  _resetRunState() {
    this.obstacles.forEach((o) => this.scene.remove(o.mesh));
    this.obstacles = [];
    this.pickups.forEach((p) => this.scene.remove(p.mesh));
    this.pickups = [];
    this.particles.forEach((pt) => this.scene.remove(pt.mesh));
    this.particles = [];
    if (this.activeShortcut) {
      this.scene.remove(this.activeShortcut.mesh);
      this.activeShortcut = null;
    }
    if (this.activeJunction) {
      this.scene.remove(this.activeJunction.mesh);
      this.activeJunction = null;
    }

    this.lane = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.playerVy = 0;
    this.isGrounded = true;
    this.isSliding = false;
    this.slideTimer = 0;
    this.jumpBuffer = 0;
    this.coyoteTimer = 0;
    this.onRamp = false;
    this.rampGraceTimer = 0;
    this.policeY = 0;

    this.distance = 0;
    this.runDuration = 0;
    this.naira = 0;
    this.coinCombo = 0;
    if (this.store) {
      this.role = this.store.getRole();
      this.bonuses = this.store.getActiveStatBonuses(this.role);
    }
    this.stumbleShieldLeft = this.bonuses?.stumbleShield || 0;
    this.suspectLane = 1;
    this.suspectX = 0;
    this.suspectY = 0;
    this.suspectVy = 0;
    this.suspectDist = 8.5;
    this.suspectCycle = 0;
    this.suspectDecisionCd = 0;
    this.suspectSliding = false;
    this.suspectSlideTimer = 0;
    this.suspectStumbleTimer = 0;
    this.suspectStumbleCount = 0;
    this.suspectOnRamp = false;
    this.suspectRampGraceTimer = 0;
    this.suspectGrounded = true;
    this.suspectDustTimer = 0;
    this.suspectCharPerks = this.store?.getEquippedSpecs()?.thiefChar?.perks || {};
    this.copStumbleTimer = 0;
    this.thiefStumbleTimer = 0;
    this.arrestsInRun = 0;
    this.batonAmmo = 1;
    this.batonCooldown = 0;
    this.batonThrowAnimTimer = 0;
    this.thrownBatons.forEach((b) => this.scene.remove(b.mesh));
    this.thrownBatons = [];
    if (this.incomingBaton?.mesh) {
      this.scene.remove(this.incomingBaton.mesh);
    }
    this.incomingBaton = null;
    this.ui.showBatonWarning?.(-1, 0);
    this.ui.updateBatonHUD?.(this.role === 'police' ? this.batonAmmo : -1, 0, false);
    this.obstacleIndex = 0;
    this.lastCountdownNum = -1;
    this.next1v1JunctionDist = 360;
    this.rival1v1State = { distance: 0, lane: 1, isAlive: true, crashBurstDone: false, stumbledUntil: 0 };
    this._endSuspectPerk();
    if (this.suspectGroup) {
      this.suspectGroup.position.set(0, 0, -this.suspectDist);
      this.suspectGroup.rotation.set(0, 0, 0);
    }

    this.baseSpeed = this.is1v1() ? 17.2 : 17.2 * (this.bonuses?.speedMult || 1);
    this.currentSpeed = this.baseSpeed;
    this.heatLevel = 1;
    this.ui.setHeat(1);
    this.perksUsed = 0;
    this.nextMilestoneDist = this.is1v1() ? 300 : Math.round(280 / (this.bonuses?.vehicleRateMult || 1));
    this.zoneIndex = 0;

    this.policeDist = 3.6;
    this.policeX = 0;
    this.policeShoutTimer = 8;

    this.invincibleTimer = 0;
    this.previewVehicleMode = false;
    this.vehicleMeshes.gle.rotation.y = 0;
    this._endPerk();
    this.magnetTimer = 0;
    this.sneakersTimer = 0;
    this.mult2xTimer = 0;
    this.streetShieldTimer = 0;
    if (this.shieldAuraMesh) this.shieldAuraMesh.visible = false;
    this.effectiveScore = 0;
    this.runJumps = 0;
    this.runSlides = 0;
    this.runRamps = 0;
    this.runPowerups = 0;
    this.runNearMisses = 0;
    this.countedRampObs.clear();
    this.nextLetterDist = 175;
    this.swipeBuffer = null;
    this.ui.updateUtilityPowerupsHUD?.({ magnet: 0, sneakers: 0, mult2x: 0 });
    this.ui.updateShieldHUD?.(this.store?.data?.streetShields || 0, 0, 1);
    this.eventTimer = 8.5;
    this.activeEvent = null;
    this.activeEventTimer = 0;
    this.isRaining = false;
    this.isBlackout = false;
    this.rainPoints.visible = false;
    this.sfx.setRain(false);
    this.shortcutTimer = 22;
    this.junctionTimer = 34;
    this.turnCamYaw = 0;
    this.skyCoinTimer = 0;
    this.nextAudioMilestone = 250;
    this.distSinceLastWave = 14;
    this.lastSafeLane = 1;
    this.lastWaveNeededJump = false;

    this.playerGroup.position.set(0, 0, 0);
    this.playerGroup.rotation.set(0, 0, 0);
    this.thief.root.visible = true;
    this.thief.bodyPivot.scale.set(1, 1, 1);
    this.thief.bodyPivot.position.set(0, 0, 0);

    this.ui.setZone(this.city.zones[0]);
    this.ui.setVignette('');
    this.ui.setSpeedLines(false);
  }

  // ==================== PARTICLES (MONEY, SMOKE, DUST, CRASHES) ====================

  _spawnMoneyBurst(origin, count = 36) {
    const geo = new THREE.PlaneGeometry(0.46, 0.23);
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, this.nairaParticleMat);
      mesh.position.copy(origin);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vx: (Math.random() - 0.5) * 6.0,
        vy: 3.4 + Math.random() * 5.8,
        vz: (Math.random() - 0.5) * 5.0,
        rotSpeed: (Math.random() - 0.5) * 11,
        gravity: -6.2,
        life: 1.5 + Math.random() * 0.9,
      });
    }
  }

  _spawnCrashScatter(origin, color = 0xffcf33, count = 20) {
    const geo = new THREE.DodecahedronGeometry(0.16, 0);
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.4 });
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(origin);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vx: (Math.random() - 0.5) * 10,
        vy: 3.2 + Math.random() * 6.5,
        vz: (Math.random() - 0.5) * 10,
        rotSpeed: (Math.random() - 0.5) * 14,
        gravity: -18,
        life: 0.85 + Math.random() * 0.5,
      });
    }
  }

  _spawnDustPuff(origin, color = 0xd6bfa2) {
    const geo = new THREE.SphereGeometry(0.14, 7, 7);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(origin);
    this.scene.add(mesh);
    this.particles.push({
      mesh,
      vx: (Math.random() - 0.5) * 1.4,
      vy: 0.8 + Math.random() * 1.1,
      vz: 4.5,
      rotSpeed: 2,
      gravity: 0.5,
      life: 0.36,
      grow: true,
    });
  }

  // ==================== SPAWNING ====================

  /**
   * GUARANTEED-SOLVABLE, FAIRLY ESCALATING WAVE GENERATOR:
   * - Never spawns an impossible 3-lane barrier/vehicle wall!
   * - Picks a reachable safeLane within 1 swipe of lastSafeLane on every wave.
   * - Never spawns empty cash-only highways (every Naira drop sits beside real hazards!).
   */
  _spawnWave() {
    // Pause ground wave spawning when a T-Junction blockade is right ahead so the intersection stays clean!
    if (this.activeJunction && !this.activeJunction.turned && this.activeJunction.z < 5) {
      return;
    }

    // Scale spawn sightline cleanly with speed so skilled players always have ~3s of readable track at Heat 4–5!
    const spawnZ = -108 - Math.max(0, (this.currentSpeed - 24) * 1.45);
    const is1v1 = this.is1v1();
    const heat = this.heatLevel;

    // Pick a guaranteed reachable escape lane within ±1 swipe (strictly seeded in 1v1!)
    const candidates = [0, 1, 2].filter((l) => Math.abs(l - this.lastSafeLane) <= 1);
    const safeLane = candidates[Math.floor(this._rand() * candidates.length)];
    const otherLanes = [0, 1, 2].filter((l) => l !== safeLane);
    let thisWaveNeededJump = false;

    // Guaranteed milestone vehicle perk (strictly deterministic & symmetric in 1v1!)
    if (this.distance >= this.nextMilestoneDist) {
      if (is1v1) {
        this.nextMilestoneDist += 320;
      } else {
        const baseStep = this.role === 'police' ? 270 : 340;
        this.nextMilestoneDist += Math.round(baseStep / (this.bonuses?.vehicleRateMult || 1));
      }
      const types = ['private_jet', 'gle', 'uber', 'okada'];
      const chosen = types[Math.floor(this._rand() * types.length)];
      this._spawnPickup(chosen, safeLane, spawnZ);
    }

    // ELEVATED RAMP + DANFO BUS-ROOF PARKOUR CHAIN (slightly rarer at Heat 4–5 so high-speed street reflex dominates!)
    const canRamp = is1v1 ? true : !this.activeEvent && this.activePerk !== 'private_jet';
    const rampChance = heat >= 4 ? 0.16 : 0.24;
    if (canRamp && this._rand() < rampChance) {
      const isMicra = this.city.vehicle.primaryKind === 'micra';
      const busHalfZ = isMicra ? 1.85 : 2.48;
      const roofH = isMicra ? 1.8 : 2.52;
      const rampHalfZ = 3.0;
      const rampLane = safeLane;

      // 1. Stunt Ramp leading seamlessly onto a bumper-to-bumper 2-Bus Elevated Runway (Bus 1A + Bus 1B)
      this._spawnObstacle('ramp', rampLane, spawnZ);
      const bus1AZ = spawnZ - (rampHalfZ + busHalfZ - 0.35);
      const bus1BZ = bus1AZ - (busHalfZ * 2 + 0.18);
      this._spawnObstacle('danfo', rampLane, bus1AZ);
      this._spawnObstacle('danfo', rampLane, bus1BZ);

      // Ascending guide coins up the ramp + coins along Bus 1 runway!
      this._spawnSingleCoin(rampLane, spawnZ + 0.8, roofH * 0.48 + 0.85, false);
      this._spawnSingleCoin(rampLane, spawnZ - 1.2, roofH * 0.88 + 0.85, false);
      this._spawnCoinLine(rampLane, bus1AZ + 0.9, 4, false, roofH + 0.95);

      // 2. Speed-scaled jumpable roof-to-roof gap onto Bus 2A + Bus 2B (same lane or adjacent ±1 lane!)
      const gap1 = Math.min(11.5, Math.max(6.0, this.baseSpeed * 0.36));
      const bus1BackZ = bus1BZ - busHalfZ;
      const adjacentLanes = rampLane === 1 ? [0, 2] : [1];
      const bus2Lane =
        this._rand() < 0.5
          ? rampLane
          : adjacentLanes[Math.floor(this._rand() * adjacentLanes.length)];

      // Visual jumping arc of coins over the gap so the jump spot is 100% intuitive!
      const midGapZ = bus1BackZ - gap1 * 0.5;
      const midGapLane = this._rand() < 0.5 ? rampLane : bus2Lane;
      this._spawnSingleCoin(midGapLane, midGapZ + 1.4, roofH + 1.9, false);
      this._spawnSingleCoin(bus2Lane, midGapZ, roofH + 2.35, true);
      this._spawnSingleCoin(bus2Lane, midGapZ - 1.4, roofH + 1.85, false);

      const bus2AZ = bus1BackZ - gap1 - busHalfZ;
      const bus2BZ = bus2AZ - (busHalfZ * 2 + 0.18);
      this._spawnObstacle('danfo', bus2Lane, bus2AZ);
      this._spawnObstacle('danfo', bus2Lane, bus2BZ);
      this._spawnCoinLine(bus2Lane, bus2AZ + 0.9, 4, true, roofH + 0.95);

      // ~40% of chains: park an adjacent staggered bus beside Bus 2B so players can swipe roof-to-roof sideways too (keeping 3rd lane open!)
      let sideBusLane = -1;
      if (this._rand() < 0.4) {
        const adjSide = bus2Lane === 1 ? [0, 2] : [1];
        sideBusLane = adjSide[Math.floor(this._rand() * adjSide.length)];
        this._spawnObstacle('danfo', sideBusLane, bus2BZ - busHalfZ * 0.5);
        this._spawnCoinLine(sideBusLane, bus2BZ, 3, false, roofH + 0.95);
      }

      let chainEndZ = sideBusLane >= 0 ? bus2BZ - busHalfZ * 1.5 : bus2BZ - busHalfZ;
      let finalLane = bus2Lane;

      // 3. Optional 3rd elevated bus section (either roof-to-roof jump OR adjacent lane bus roof!)
      if (this._rand() < 0.55) {
        const gap2 = Math.min(11.5, Math.max(6.0, this.baseSpeed * 0.36));
        const adj2 = bus2Lane === 1 ? [0, 2] : [1];
        const bus3Lane =
          this._rand() < 0.55 ? bus2Lane : adj2[Math.floor(this._rand() * adj2.length)];
        const midGap2Z = chainEndZ - gap2 * 0.5;
        this._spawnSingleCoin(bus3Lane, midGap2Z, roofH + 2.3, true);

        const bus3AZ = chainEndZ - gap2 - busHalfZ;
        const bus3BZ = bus3AZ - (busHalfZ * 2 + 0.18);
        this._spawnObstacle('danfo', bus3Lane, bus3AZ);
        this._spawnObstacle('danfo', bus3Lane, bus3BZ);
        this._spawnCoinLine(bus3Lane, bus3AZ + 0.8, 4, false, roofH + 0.95);
        chainEndZ = bus3BZ - busHalfZ;
        finalLane = bus3Lane;
      }

      // Street hazard in an unused side lane below so the street stays lively
      const sideLane = otherLanes.find((l) => l !== bus2Lane && l !== finalLane) ?? otherLanes[0];
      if (sideLane !== rampLane) {
        this._spawnObstacle(this._rand() < 0.5 ? 'keke' : 'hawker', sideLane, bus1AZ - 1.5);
      }

      // Reserve exact clear landing space after the full elevated bus chain!
      const totalChainLen = spawnZ - chainEndZ;
      this.distSinceLastWave = -(totalChainLen + 8);
      this.lastSafeLane = finalLane;
      this.lastWaveNeededJump = false;
      return;
    }

    if (!is1v1 && this.activeEvent === 'GO_SLOW') {
      // 2 lanes jammed with buses/kekes, 1 guaranteed open weave lane!
      otherLanes.forEach((l) => {
        this._spawnObstacle(this._rand() < 0.65 ? 'danfo' : 'keke', l, spawnZ);
      });
      if (this._rand() < 0.5) this._spawnCoinLine(safeLane, spawnZ, 3);
      this.lastSafeLane = safeLane;
      this.lastWaveNeededJump = false;
      return;
    }

    if (!is1v1 && this.activeEvent === 'FRONT_POLICE') {
      this._spawnObstacle('front_police', otherLanes[0], spawnZ);
      if (this.heatLevel >= 2 && this._rand() < 0.65) {
        this._spawnObstacle('barrier', otherLanes[1], spawnZ - 1.5);
      }
      if (this._rand() < 0.45) this._spawnCoinLine(safeLane, spawnZ, 3);
      this.lastSafeLane = safeLane;
      this.lastWaveNeededJump = false;
      return;
    }

    if (!is1v1 && this.activeEvent === 'OKADA_RUSH') {
      // At most 1–2 lanes get oncoming Okadas, safeLane ALWAYS stays clear!
      this._spawnObstacle('oncoming_okada', otherLanes[0], spawnZ - 10);
      if (this.heatLevel >= 3 && this._rand() < 0.5) {
        this._spawnObstacle('oncoming_okada', otherLanes[1], spawnZ - 16);
      }
      this.lastSafeLane = safeLane;
      this.lastWaveNeededJump = false;
      return;
    }

    if (!is1v1 && (this.activeEvent === 'HAWKER_CROSS' || this.activeEvent === 'MARKET_BUSTLE')) {
      // Crossing hawker intercepts you while another lane has a real obstacle!
      this._spawnObstacle('crossing_hawker', otherLanes[0], spawnZ);
      this._spawnObstacle(this._rand() < 0.5 ? 'suya_stand' : 'keke', otherLanes[1], spawnZ - 2);
      if (this._rand() < 0.35) this._spawnPickup('suya', safeLane, spawnZ - 4);
      this.lastSafeLane = safeLane;
      this.lastWaveNeededJump = false;
      return;
    }

    if (!is1v1 && this.activeEvent === 'NAIRA_RAIN') {
      // Risk-reward cash drop: ALWAYS paired with real obstacles — NEVER an empty free-money road!
      this._spawnObstacle(this._rand() < 0.5 ? 'danfo' : 'hawker', otherLanes[0], spawnZ);
      this._spawnObstacle(this._rand() < 0.5 ? 'barrier' : 'keke', otherLanes[1], spawnZ - 2);
      this._spawnCoinLine(safeLane, spawnZ, 4, true);
      this.lastSafeLane = safeLane;
      this.lastWaveNeededJump = false;
      return;
    }

    if (!is1v1 && this.activeEvent === 'SUYA_FEST') {
      this._spawnPickup('suya', safeLane, spawnZ);
      this._spawnObstacle('suya_stand', otherLanes[0], spawnZ);
      if (this._rand() < 0.6) this._spawnObstacle('hawker', otherLanes[1], spawnZ - 2);
      this.lastSafeLane = safeLane;
      this.lastWaveNeededJump = false;
      return;
    }

    if (!is1v1 && this.activeEvent === 'CHECKPOINT') {
      // Fair solvable checkpoint: Patrol Van + Front Officer on 2 lanes, and safeLane is either clear OR a single jumpable barrier (never back-to-back jump wall!)
      this._spawnObstacle('patrol_van', otherLanes[0], spawnZ);
      this._spawnObstacle('front_police', otherLanes[1], spawnZ + 1.5);
      if (!this.lastWaveNeededJump && this._rand() < 0.65) {
        this._spawnObstacle('barrier', safeLane, spawnZ + 1.5);
        thisWaveNeededJump = true;
      }
      this.lastSafeLane = safeLane;
      this.lastWaveNeededJump = thisWaveNeededJump;
      return;
    }

    // HEAT 3–5 SEEDED HIGH-INTENSITY SURPRISE WAVES (runs identically in BOTH Solo AND deterministic 1v1!)
    // Always preserves a mathematically solvable safeLane (clear or single jump/slide when !lastWaveNeededJump).
    const surpriseChance = heat === 3 ? 0.18 : heat === 4 ? 0.26 : heat >= 5 ? 0.34 : 0;
    if (surpriseChance > 0 && this._rand() < surpriseChance) {
      const sType = this._rand();
      if (sType < 0.36) {
        // ONCOMING OKADA BLITZ: speeding okada(s) zooming down blocked lanes!
        this._spawnObstacle('oncoming_okada', otherLanes[0], spawnZ - 14);
        if (heat >= 4 && this._rand() < 0.65) {
          this._spawnObstacle('oncoming_okada', otherLanes[1], spawnZ - 21);
        } else {
          this._spawnObstacle(this._rand() < 0.5 ? 'front_police' : 'danfo', otherLanes[1], spawnZ - 2);
        }
        if (heat >= 4 && !this.lastWaveNeededJump && this._rand() < (heat >= 5 ? 0.55 : 0.38)) {
          this._spawnObstacle(this._rand() < 0.55 ? 'barrier' : 'overhead', safeLane, spawnZ);
          thisWaveNeededJump = true;
        } else if (this._rand() < 0.4) {
          this._spawnCoinLine(safeLane, spawnZ, 3, heat >= 4);
        }
      } else if (sType < 0.70) {
        // POLICE AMBUSH CHECKPOINT: Patrol Van + Sprinting Front Officer + optional single jump/slide escape!
        this._spawnObstacle('patrol_van', otherLanes[0], spawnZ);
        this._spawnObstacle('front_police', otherLanes[1], spawnZ - 2.5);
        if (!this.lastWaveNeededJump && this._rand() < (heat >= 5 ? 0.72 : heat === 4 ? 0.58 : 0.42)) {
          const escapeKind = this._rand() < 0.5 ? 'barrier' : 'overhead';
          this._spawnObstacle(escapeKind, safeLane, spawnZ + 0.8);
          thisWaveNeededJump = true;
        }
      } else {
        // STREET CHAOS INTERCEPT: Active crossing hawker + fast traffic + jump/slide pressure!
        this._spawnObstacle('crossing_hawker', otherLanes[0], spawnZ);
        this._spawnObstacle(this._rand() < 0.55 ? 'oncoming_okada' : 'keke', otherLanes[1], spawnZ - (heat >= 4 ? 12 : 3));
        if (!this.lastWaveNeededJump && this._rand() < (heat >= 5 ? 0.55 : 0.35)) {
          this._spawnObstacle(this._rand() < 0.5 ? 'gutter' : 'overhead', safeLane, spawnZ - 1);
          thisWaveNeededJump = true;
        } else if (this._rand() < 0.35) {
          this._spawnPickup('suya', safeLane, spawnZ - 3);
        }
      }
      this.lastSafeLane = safeLane;
      this.lastWaveNeededJump = thisWaveNeededJump;
      return;
    }

    // Standard Heat 1–5 escalating street wave (strictly symmetric & seeded in 1v1!)
    // Heat 1: Fair | Heat 2: Step-up | Heat 3: Brisk + surprises | Heat 4: Difficult | Heat 5: Very Difficult (never impossible!)
    const isCop = !is1v1 && this.role === 'police';
    const twoLaneChances = [0.30, 0.56, 0.74, 0.88, 0.96];
    const baseTwoChance = twoLaneChances[Math.min(4, Math.max(0, heat - 1))] + (isCop && heat <= 2 ? 0.04 : 0);
    const blockTwoLanes = this._rand() < Math.min(0.97, baseTwoChance);
    const lanesToBlock = blockTwoLanes ? otherLanes : [otherLanes[0]];

    const pool =
      heat === 1
        ? ['danfo', 'keke', 'hawker', 'suya_stand', 'barrier', 'overhead', 'gutter']
        : heat === 2
        ? ['danfo', 'keke', 'hawker', 'crossing_hawker', 'suya_stand', 'barrier', 'overhead', 'gutter', 'front_police']
        : heat === 3
        ? ['danfo', 'keke', 'crossing_hawker', 'suya_stand', 'barrier', 'overhead', 'gutter', 'front_police', 'patrol_van', 'oncoming_okada']
        : ['danfo', 'keke', 'crossing_hawker', 'front_police', 'front_police', 'patrol_van', 'oncoming_okada', 'oncoming_okada', 'barrier', 'overhead', 'gutter'];

    lanesToBlock.forEach((l, idx) => {
      const kind = pool[Math.floor(this._rand() * pool.length)];
      const stagger = idx * (heat >= 4 ? 1.2 + this._rand() * 1.8 : 1.6);
      // Spawn speeding oncoming Okadas further back so their extra velocity lands cleanly in wave rhythm!
      const extraLead = kind === 'oncoming_okada' ? 14 : 0;
      this._spawnObstacle(kind, l, spawnZ - stagger - extraLead);
    });

    // Safe-lane jump/slide action hazard (guaranteed single clean action, NEVER back-to-back jump walls!)
    const safeHazardChances = [0, 0.14, 0.32, 0.48, 0.60];
    const safeHazardProb = safeHazardChances[Math.min(4, Math.max(0, heat - 1))];
    if (safeHazardProb > 0 && !this.lastWaveNeededJump && this._rand() < safeHazardProb) {
      const rHaz = this._rand();
      const fairType = rHaz < 0.42 ? 'barrier' : rHaz < 0.78 ? 'overhead' : 'gutter';
      this._spawnObstacle(fairType, safeLane, spawnZ);
      // SUBWAY SURFERS COIN GUIDE ARC: Golden coin parabola over jumpable hazards teaches jump timing visually!
      if (fairType === 'barrier' || fairType === 'gutter') {
        this._spawnJumpCoinArc(safeLane, spawnZ, 5, 2.45);
      } else {
        // Low ground guide coins right under slideable overhead canopies!
        this._spawnCoinLine(safeLane, spawnZ + 2.2, 3, false, 0.62);
      }
      thisWaveNeededJump = true;
    } else {
      // Strictly identical PRNG consumption for both Police & Thief in 1v1!
      const roll = this._rand();
      const heatPerkScale = heat >= 5 ? 0.78 : heat === 4 ? 0.88 : 1.0;
      const baseVehRate = (is1v1 ? 0.068 : isCop ? 0.092 : 0.062) * heatPerkScale;
      const vehCap = is1v1 ? 0.068 : isCop ? 0.15 : 0.115;
      const vehThreshold = is1v1 ? baseVehRate : Math.min(vehCap, baseVehRate * (this.bonuses?.vehicleRateMult || 1));
      const foodChance = (is1v1 ? 0.065 : isCop ? 0.08 : 0.06) * heatPerkScale;
      const powerupChance = 0.095 * heatPerkScale; // Subway Surfers Magnet / Super Sneakers / 2× Multiplier!
      const batonChance = is1v1 || isCop ? 0.12 : 0;

      // Solo Daily City Letter Hunt spawn every ~210m until today's city word is complete!
      let spawnedLetter = false;
      if (!is1v1 && this.store && this.distance >= this.nextLetterDist) {
        const dl = this.store.getDailyLetterState(this.city.id);
        const alreadyOnTrack = this.pickups.some((p) => p.type === 'letter');
        if (!dl.claimed && dl.collectedCount < dl.word.length && !alreadyOnTrack) {
          this._spawnPickup('letter', safeLane, spawnZ, { letterChar: dl.word[dl.collectedCount] });
          this.nextLetterDist = this.distance + 210;
          spawnedLetter = true;
        }
      }

      if (!spawnedLetter) {
        if (roll < vehThreshold) {
          const v = ['private_jet', 'gle', 'uber', 'okada'][Math.floor(this._rand() * 4)];
          this._spawnPickup(v, safeLane, spawnZ);
        } else if (roll < vehThreshold + foodChance) {
          this._spawnPickup('suya', safeLane, spawnZ);
        } else if (roll < vehThreshold + foodChance + powerupChance) {
          const pType = ['magnet', 'sneakers', 'multiplier'][Math.floor(this._rand() * 3)];
          this._spawnPickup(pType, safeLane, spawnZ);
        } else if (roll < vehThreshold + foodChance + powerupChance + batonChance) {
          // Roadside Baton pickup for Police ONLY (in 1v1 Thief gets a single deterministic Naira coin with 0 extra PRNG calls!)
          if (this.role === 'police') {
            this._spawnPickup('baton', safeLane, spawnZ);
          } else {
            this._spawnSingleCoin(safeLane, spawnZ, 1.08, false);
          }
        } else if (roll < 0.68) {
          // Diagonal Coin Weave Ribbon when safe lane shifts, or crisp straight coin line!
          if (safeLane !== this.lastSafeLane && this._rand() < 0.55) {
            this._spawnDiagonalCoinRibbon(this.lastSafeLane, safeLane, spawnZ + 4.4);
          } else {
            this._spawnCoinLine(safeLane, spawnZ, 3 + Math.floor(this._rand() * 3), heat >= 4);
          }
        }
      }
    }

    this.lastSafeLane = safeLane;
    this.lastWaveNeededJump = thisWaveNeededJump;
  }

  _spawnObstacle(kind, lane, z) {
    let mesh;
    let height = 1.6;
    let halfZ = 1.2;
    let halfX = 0.85;
    let jumpable = false;
    let slideable = false;
    let heavy = false;
    let extraSpeed = 0;
    let crossDir = 0;
    let policeRig = null;
    let roofTop = false;

    switch (kind) {
      case 'ramp': {
        const isMicra = this.city.vehicle.primaryKind === 'micra';
        const rampH = isMicra ? 1.8 : 2.52;
        mesh = createBusRamp(rampH);
        height = rampH;
        halfZ = 3.0;
        halfX = 1.08;
        roofTop = true;
        break;
      }
      case 'danfo': {
        const isMicra = this.city.vehicle.primaryKind === 'micra';
        mesh = createDanfo(this.city);
        height = isMicra ? 1.8 : 2.52;
        halfZ = isMicra ? 1.85 : 2.48;
        halfX = isMicra ? 0.94 : 1.06;
        heavy = true;
        roofTop = true;
        break;
      }
      case 'patrol_van':
        mesh = createPolicePatrolVan();
        height = 2.2;
        halfZ = 2.25;
        halfX = 1.0;
        heavy = true;
        roofTop = true;
        break;
      case 'keke':
        mesh = createKeke(this.city);
        height = 1.9;
        halfZ = 1.25;
        halfX = 0.85;
        heavy = true;
        break;
      case 'hawker':
        mesh = createHawker();
        height = 2.0;
        halfZ = 0.65;
        halfX = 0.65;
        break;
      case 'crossing_hawker':
        mesh = createHawker();
        height = 2.0;
        halfZ = 0.65;
        halfX = 0.65;
        crossDir = lane === 0 ? 1 : -1;
        break;
      case 'suya_stand':
        mesh = createSuyaStand();
        height = 1.1;
        halfZ = 0.6;
        halfX = 0.85;
        jumpable = true;
        break;
      case 'barrier':
        mesh = createRoadBarrier();
        height = 1.0;
        halfZ = 0.45;
        halfX = 0.98;
        jumpable = true;
        break;
      case 'gutter':
        mesh = createOpenGutter();
        height = 0.45;
        halfZ = 0.8;
        halfX = 1.0;
        jumpable = true;
        break;
      case 'overhead':
        mesh = createOverheadCanopy();
        height = 2.6;
        halfZ = 0.5;
        halfX = 1.05;
        slideable = true;
        break;
      case 'front_police':
        policeRig = createPoliceCharacter();
        mesh = policeRig.root;
        mesh.rotation.y = 0;
        height = 1.9;
        halfZ = 0.65;
        halfX = 0.72;
        jumpable = true;
        heavy = true;
        extraSpeed = 3.2 + this.heatLevel * 1.1;
        this.sfx.playAlert();
        break;
      case 'oncoming_okada':
        mesh = createOkada(true);
        mesh.rotation.y = Math.PI;
        height = 1.6;
        halfZ = 1.05;
        halfX = 0.62;
        heavy = true;
        extraSpeed = 10.5 + this.heatLevel * 2.2;
        break;
      default:
        mesh = createRoadBarrier();
        jumpable = true;
    }

    mesh.position.set(LANE_X[lane], 0, z);
    this.scene.add(mesh);
    this.obstacleIndex++;
    this.obstacles.push({
      obstacleIndex: this.obstacleIndex,
      kind,
      mesh,
      lane,
      z,
      height,
      halfZ,
      halfX,
      jumpable,
      slideable,
      heavy,
      extraSpeed,
      crossDir,
      policeRig,
      roofTop,
      nearMissed: false,
      hit: false,
    });
  }

  _spawnSingleCoin(lane, z, yHeight = 1.08, isNote = false) {
    const mesh = createNairaCoin(isNote);
    mesh.position.set(LANE_X[lane], yHeight, z);
    this.scene.add(mesh);
    this.pickups.push({
      type: isNote ? 'note' : 'coin',
      mesh,
      z,
      x: LANE_X[lane],
      y: yHeight,
      collected: false,
    });
  }

  _spawnCoinLine(lane, startZ, count, bigNotes = false, yHeight = 1.08) {
    for (let i = 0; i < count; i++) {
      const isNote = bigNotes ? this._rand() < 0.45 : this._rand() < 0.12;
      const mesh = createNairaCoin(isNote);
      mesh.position.set(LANE_X[lane], yHeight, startZ - i * 2.2);
      this.scene.add(mesh);
      this.pickups.push({
        type: isNote ? 'note' : 'coin',
        mesh,
        z: startZ - i * 2.2,
        x: LANE_X[lane],
        y: yHeight,
        collected: false,
      });
    }
  }

  /**
   * SUBWAY SURFERS COIN ARC: Smooth parabola guiding the player's eye right over a jumpable hazard!
   */
  _spawnJumpCoinArc(lane, centerZ, count = 5, peakY = 2.45) {
    const span = 7.6;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1); // 0..1
      const z = centerZ + span * 0.5 - t * span;
      const arc = Math.sin(t * Math.PI);
      const y = 1.05 + arc * (peakY - 1.05);
      const isNote = i === Math.floor(count / 2);
      this._spawnSingleCoin(lane, z, y, isNote);
    }
  }

  /**
   * SUBWAY SURFERS DIAGONAL WEAVE RIBBON: Leads smoothly from previous lane into new safeLane!
   */
  _spawnDiagonalCoinRibbon(fromLane, toLane, startZ) {
    const count = 4;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const x = THREE.MathUtils.lerp(LANE_X[fromLane], LANE_X[toLane], t);
      const z = startZ - i * 2.1;
      const isNote = i === count - 1;
      const mesh = createNairaCoin(isNote);
      mesh.position.set(x, 1.08, z);
      this.scene.add(mesh);
      this.pickups.push({
        type: isNote ? 'note' : 'coin',
        mesh,
        z,
        x,
        y: 1.08,
        collected: false,
      });
    }
  }

  _spawnPickup(type, lane, z, extra = null) {
    let mesh;
    let y = 0.1;
    if (type === 'suya') {
      mesh = createSuyaPickup();
      y = 1.18;
    } else if (type === 'baton') {
      mesh = createBatonPickup();
    } else if (type === 'magnet') {
      mesh = createMagnetPickup();
    } else if (type === 'sneakers') {
      mesh = createSneakersPickup();
    } else if (type === 'multiplier') {
      mesh = createMultiplierPickup();
    } else if (type === 'letter') {
      mesh = createLetterPickup(extra?.letterChar || 'A');
    } else {
      mesh = createVehiclePickup(type);
    }
    mesh.position.set(LANE_X[lane], y, z);
    this.scene.add(mesh);
    this.pickups.push({
      type,
      letterChar: extra?.letterChar || null,
      mesh,
      z,
      x: LANE_X[lane],
      y: 1.1,
      collected: false,
    });
  }

  _spawnTJunction() {
    if (this.activeJunction || this.activeShortcut || this.activePerk === 'private_jet') return;
    const turnSide = this._rand() < 0.5 ? -1 : 1;
    const mesh = createTJunctionBlockade(turnSide, this.city);
    mesh.position.set(0, 0, -138);
    this.scene.add(mesh);
    this.activeJunction = {
      mesh,
      turnSide,
      z: -138,
      turned: false,
      suspectDecided: false,
      suspectWillTurn: false,
      suspectTurnedCorner: false,
      suspectTurnProgress: 0,
    };
    this.sfx.playPoliceWhistle(0.45);
  }

  _executeTJunctionTurn() {
    const j = this.activeJunction;
    if (!j || j.turned) return;
    j.turned = true;

    // Cinematic 90-degree turn swing into another district of the same city!
    this.turnCamYaw = -j.turnSide * 0.55;
    this.naira += 150;
    if (this.role === 'police') {
      this.suspectDist = Math.max(3.5, this.suspectDist - 1.5);
    } else {
      this.policeDist = Math.min(12, this.policeDist + 2.8);
    }
    this.sfx.playMilestone();
    this.sfx.playSwipe();
    this._spawnDustPuff(new THREE.Vector3(this.playerX, 0.3, 0), 0xffd13b);

    // Advance immediately into the next district of the current city!
    this.zoneIndex = (this.zoneIndex + 1) % this.city.zones.length;
    this.ui.setZone(this.city.zones[this.zoneIndex]);

    // Remove the roadblock and clear immediate street obstacles for the fresh turned avenue!
    this.scene.remove(j.mesh);
    this.activeJunction = null;
    this.obstacles.forEach((o) => {
      if (o.z > -45) {
        o.hit = true;
        o.mesh.visible = false;
      }
    });
    this.lane = 1;
    if (this.role === 'police') {
      this.suspectLane = 1;
      this.suspectX = 0;
      if (this.suspectGroup) {
        this.suspectGroup.visible = true;
        this.suspectGroup.position.set(0, this.suspectY, -this.suspectDist);
        this.suspectGroup.rotation.set(0, 0, 0);
      }
    }
  }

  _spawnShortcutGate() {
    if (this.activeShortcut) return;
    const side = Math.random() < 0.5 ? -1 : 1;
    const mesh = createShortcutGate(side);
    // Spawn slightly further so player reads the in-world 3D "SHORTCUT UP AHEAD" billboard cleanly first!
    mesh.position.set(side * 4.75, 0, -124);
    this.scene.add(mesh);
    this.activeShortcut = { mesh, side, z: -124, triggered: false };
  }

  // ==================== PERKS, SHORTCUTS & EVENTS ====================

  _activatePerk(type) {
    this._endPerk();
    this.activePerk = type;
    this.perksUsed++;
    const heatDurScale = this.heatLevel >= 5 ? 0.8 : this.heatLevel === 4 ? 0.9 : 1.0;
    const durMult = (this.is1v1() ? 1 : this.bonuses?.perkDurMult || 1) * heatDurScale;
    const activeRig = this._activePlayerRig();
    const isCop = this.role === 'police';

    if (type === 'private_jet') {
      this.perkDuration = 8.5 * durMult;
      this.perkTimer = this.perkDuration;
      activeRig.root.visible = false;
      this.vehicleMeshes.private_jet.visible = true;
      if (!isCop) this.policeDist = 18;
      this.skyCoinTimer = 0.1;
      this.ui.showPerk(isCop ? 'POLICE PURSUIT JET ✈️' : 'ODOGWU PRIVATE JET ✈️', isCop ? 'AIR PURSUIT' : 'SKY FLIGHT');
      this.ui.setVignette('boost');
      this.ui.setSpeedLines(true);
      this.sfx.playVehicleStart('private_jet');
      this.sfx.playMilestone();
    } else if (type === 'gle') {
      const specs = this.store ? this.store.getEquippedSpecs() : null;
      this.perkDuration = 7.5 * durMult;
      this.perkTimer = this.perkDuration;
      activeRig.root.visible = false;
      this.vehicleMeshes.gle.rotation.y = 0;
      this.vehicleMeshes.gle.visible = true;
      if (!isCop) this.policeDist = Math.min(18, this.policeDist + 10);
      this.ui.showPerk(isCop ? 'PURSUIT INTERCEPTOR 🚔' : specs?.vehicle?.label || 'MERCEDES-BENZ GLE', isCop ? 'RAMMING' : 'SMASH');
      this.ui.setVignette('boost');
      this.ui.setSpeedLines(true);
      this.sfx.playVehicleStart('gle');
      this.sfx.setVehicleEngine('gle');
      this.sfx.playVoice('gle_boost', true, 0);
    } else if (type === 'uber') {
      this.perkDuration = 6.5 * durMult;
      this.perkTimer = this.perkDuration;
      this.uberShield = true;
      activeRig.root.visible = false;
      this.vehicleMeshes.uber.visible = true;
      if (!isCop) this.policeDist = Math.min(16, this.policeDist + 8);
      this.ui.showPerk(isCop ? 'UNDERCOVER SEDAN' : 'UBER', 'SHIELD');
      this.ui.setVignette('boost');
      this.ui.setSpeedLines(true);
      this.sfx.playVehicleStart('uber');
      this.sfx.setVehicleEngine('uber');
      this.sfx.playVoice('uber_boost', true, 0);
    } else if (type === 'okada') {
      this.perkDuration = 6.5 * durMult;
      this.perkTimer = this.perkDuration;
      activeRig.root.visible = true;
      this.vehicleMeshes.okada.visible = true;
      if (!isCop) this.policeDist = Math.min(15, this.policeDist + 7);
      this.ui.showPerk(isCop ? 'POLICE PURSUIT BIKE' : 'OKADA BIKE', 'TURBO');
      this.ui.setVignette('boost');
      this.ui.setSpeedLines(true);
      this.sfx.playVehicleStart('okada');
      this.sfx.setVehicleEngine('okada');
      this.sfx.playVoice('okada_boost', true, 0);
    } else if (type === 'suya') {
      this.perkDuration = 4.5 * durMult;
      this.perkTimer = this.perkDuration;
      this.naira += Math.round(120 * (this.bonuses?.nairaMult || 1));
      if (!isCop) this.policeDist = Math.min(14, this.policeDist + 3.5);
      this.ui.showPerk(this.city.foodPerk.name, this.city.foodPerk.tag);
      this.ui.setVignette('suya');
      this.ui.setSpeedLines(true);
      this.sfx.playSuyaEat();
      this.sfx.playVoice(this.city.foodPerk.voice, false, 0);
    }
  }

  _endPerk() {
    const wasJet = this.activePerk === 'private_jet';
    this.activePerk = null;
    this.perkTimer = 0;
    this.uberShield = false;
    this.sfx.setVehicleEngine(null);
    this._activePlayerRig().root.visible = true;
    Object.values(this.vehicleMeshes).forEach((m) => (m.visible = false));
    this.ui.hidePerk();
    this.ui.setSpeedLines(false);
    this.ui.setVignette('');

    if (wasJet) {
      this.isGrounded = false;
      this.playerVy = -4;
      this.invincibleTimer = 2.0;
      if (this.role !== 'police') this.policeDist = 6.2;
      this.obstacles.forEach((o) => {
        if (o.z > -42) {
          o.hit = true;
          o.mesh.visible = false;
        }
      });
    }
  }

  _activateSuspectPerk(type) {
    this._endSuspectPerk();
    this.suspectPerk = type;
    this.suspectStumbleTimer = 0;
    const durMult = 1 + (this.suspectCharPerks?.perkDur || 0);
    const burstOrigin = new THREE.Vector3(this.suspectX, this.suspectY + 1.4, -this.suspectDist);

    if (type === 'private_jet') {
      this.suspectPerkTimer = 7.4 * durMult;
      this.thief.root.visible = false;
      if (this.suspectVehicleMeshes) this.suspectVehicleMeshes.private_jet.visible = true;
      this._spawnCrashScatter(burstOrigin, 0x38bdf8, 18);
      this.sfx.playVehicleStart('private_jet');
    } else if (type === 'gle') {
      this.suspectPerkTimer = 6.8 * durMult;
      this.thief.root.visible = false;
      if (this.suspectVehicleMeshes) this.suspectVehicleMeshes.gle.visible = true;
      this._spawnCrashScatter(burstOrigin, 0xffd13b, 18);
      this.sfx.playVehicleStart('gle');
      this.sfx.playVoice('gle_boost', false, 0);
    } else if (type === 'uber') {
      this.suspectPerkTimer = 6.2 * durMult;
      this.suspectUberShield = true;
      this.thief.root.visible = false;
      if (this.suspectVehicleMeshes) this.suspectVehicleMeshes.uber.visible = true;
      this._spawnCrashScatter(burstOrigin, 0x94a3b8, 14);
      this.sfx.playVehicleStart('uber');
    } else if (type === 'okada') {
      this.suspectPerkTimer = 6.0 * durMult;
      this.thief.root.visible = true;
      if (this.suspectVehicleMeshes) this.suspectVehicleMeshes.okada.visible = true;
      this._spawnCrashScatter(burstOrigin, 0xf97316, 14);
      this.sfx.playVehicleStart('okada');
    } else if (type === 'suya') {
      this.suspectPerkTimer = 4.6 * durMult;
      this._spawnCrashScatter(burstOrigin, 0xff5a1f, 20);
      this.sfx.playSuyaEat();
    }
  }

  _endSuspectPerk() {
    const wasJet = this.suspectPerk === 'private_jet';
    this.suspectPerk = null;
    this.suspectPerkTimer = 0;
    this.suspectUberShield = false;
    if (this.suspectVehicleMeshes) {
      Object.values(this.suspectVehicleMeshes).forEach((m) => (m.visible = false));
    }
    if (this.thief) {
      this.thief.root.visible = true;
      this.thief.bodyPivot.position.y = 0;
      this.thief.bodyPivot.scale.set(1, 1, 1);
    }
    if (wasJet) {
      this.suspectVy = -3.5;
      const zPos = -this.suspectDist;
      this.obstacles.forEach((o) => {
        if (Math.abs(o.z - zPos) < 12) {
          o.hit = true;
          o.mesh.visible = false;
        }
      });
    }
  }

  _triggerShortcut(sc) {
    sc.triggered = true;
    const isLucky = Math.random() < 0.6;
    this.sfx.playShortcut(isLucky);

    if (isLucky) {
      this.distance += 100;
      this.naira += 400;
      if (this.role === 'police') {
        this.suspectDist = Math.max(2.2, this.suspectDist - 5.5);
      } else {
        this.policeDist = Math.min(17, this.policeDist + 9);
      }
      this._spawnMoneyBurst(new THREE.Vector3(this.playerX, 1.8, 0), 34);
      this.obstacles.forEach((o) => {
        if (o.z > -40) {
          o.hit = true;
          o.mesh.visible = false;
        }
      });
      this.sfx.playVoice('shortcut_lucky', true, 0);
    } else {
      this._triggerShake(0.45, 0.45);
      if (this.role === 'police') {
        this.suspectDist = Math.min(26, this.suspectDist + 4.5);
      } else {
        this.policeDist = Math.max(1.85, this.policeDist - 4.5);
      }
      this._spawnCrashScatter(new THREE.Vector3(this.playerX, 1.2, 0), 0xff4444, 20);
      this.sfx.playVoice('shortcut_deadend', true, 0);
    }
  }

  _triggerRandomEvent() {
    const events = getCityRandomEvents(this.city);
    const ev = events[Math.floor(Math.random() * events.length)];
    this.activeEvent = ev.id;
    this.activeEventTimer = ev.id === 'LAGOS_RAIN' || ev.id === 'NEPA_BLACKOUT' ? 12.5 : 8.5;

    if (ev.id === 'LAGOS_RAIN') {
      this.isRaining = true;
      this.rainPoints.visible = true;
      this.sfx.setRain(true);
      this.sfx.playThunder();
      this.lightningFlash = 0.85;
    } else if (ev.id === 'NEPA_BLACKOUT') {
      this.isBlackout = true;
      this.sfx.playPowerOutage(false);
    } else if (ev.id === 'GO_SLOW') {
      this.sfx.playDanfoHorn((Math.random() - 0.5) * 0.8);
    } else if (ev.id === 'FRONT_POLICE' || ev.id === 'CHECKPOINT') {
      this.sfx.playPoliceWhistle(0.42);
    }

    // Natural voice & world reaction — ZERO intrusive text overlay!
    if (ev.voice) {
      this.sfx.playVoice(ev.voice, false, (Math.random() - 0.5) * 0.7);
    }
  }

  _triggerShake(duration, intensity) {
    this.shakeTime = Math.max(this.shakeTime, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  // ==================== COLLISION & BUSTED ====================

  _recordObstacleCasualty(obs) {
    if (!this.store) return;
    if (obs.kind === 'front_police') {
      this.store.recordCasualty('police');
    } else if (obs.kind === 'hawker' || obs.kind === 'crossing_hawker') {
      this.store.recordCasualty('hawker');
    } else if (
      obs.kind === 'danfo' ||
      obs.kind === 'keke' ||
      obs.kind === 'oncoming_okada' ||
      obs.kind === 'patrol_van'
    ) {
      this.store.recordCasualty('vehicle');
    } else if (obs.kind === 'suya_stand' || obs.kind === 'barrier' || obs.kind === 'overhead') {
      this.store.recordCasualty('stall');
    }
  }

  _tryExtraLifeRevive() {
    if (!this.store || !this.store.consumeExtraLife()) return false;
    this.invincibleTimer = 2.4;
    this.policeDist = 7.5;
    if (this.role === 'police') {
      this.copStumbleTimer = 0;
      this.suspectDist = Math.min(this.suspectDist, 9.5);
    }
    this._triggerShake(0.35, 0.35);
    this._spawnMoneyBurst(new THREE.Vector3(this.playerX, 1.5, 0), 22);
    this.obstacles.forEach((o) => {
      if (o.z > -38) {
        o.hit = true;
        o.mesh.visible = false;
      }
    });
    this.sfx.playRevive();
    if (this.ui.updateLivesHUD) this.ui.updateLivesHUD(this.store.data.extraLives);
    return true;
  }

  _handleObstacleHit(obs) {
    obs.hit = true;
    if (this.invincibleTimer > 0) return;

    this._recordObstacleCasualty(obs);

    if (this.activePerk === 'gle') {
      this.sfx.playCrash(false);
      this._triggerShake(0.22, 0.28);
      this._spawnCrashScatter(obs.mesh.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xffcf33, 20);
      obs.mesh.visible = false;
      this.naira += 75;
      if (obs.kind === 'hawker' || obs.kind === 'crossing_hawker') {
        this.sfx.playVoice('hawker_crash', false, 0);
      }
      return;
    }

    if (this.activePerk === 'uber' && this.uberShield) {
      this.uberShield = false;
      this.sfx.playCrash(false);
      this._triggerShake(0.28, 0.32);
      this._spawnCrashScatter(obs.mesh.position.clone().add(new THREE.Vector3(0, 1, 0)), 0x38bdf8, 18);
      obs.mesh.visible = false;
      this._endPerk();
      return;
    }

    // SUBWAY SURFERS STREET SHIELD (Solo Double-Tap Forcefield): Shatters on impact & blasts road clear!
    if (!this.is1v1() && this.streetShieldTimer > 0) {
      this.streetShieldTimer = 0;
      if (this.shieldAuraMesh) this.shieldAuraMesh.visible = false;
      this.invincibleTimer = 1.75;
      this.sfx.playShieldShatter();
      this._triggerShake(0.36, 0.42);
      this._spawnCrashScatter(new THREE.Vector3(this.playerX, this.playerY + 1.1, 0), 0x19e07e, 30);
      this._spawnCrashScatter(obs.mesh.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xffd13b, 18);
      this.obstacles.forEach((o) => {
        if (o.z > -38) {
          o.hit = true;
          o.mesh.visible = false;
        }
      });
      this.ui.updateShieldHUD?.(this.store?.data?.streetShields || 0, 0, 1);
      return;
    }

    // In 1v1 Multiplayer: Unified Stumble + Baton Combo Rule!
    // - Heavy obstacles (Danfo, Keke, Patrol Van, Oncoming Okada, Front Police) = Instant Crash!
    // - Light obstacles (Hawker, Suya Stand, Barrier, Gutter, Overhead):
    //   1st hit while healthy = 4.6s Stumble (exposes Thief to a single finishing Baton strike OR 2nd obstacle crash!)
    //   2nd hit while ALREADY stumbling (from a Baton OR another light hit) = Instant Crash!
    if (this.is1v1()) {
      const isCop1v1 = this.role === 'police';
      const crashLabel =
        obs.kind === 'danfo'
          ? this.city.vehicle.name
          : obs.kind === 'hawker' || obs.kind === 'crossing_hawker'
          ? 'a street hawker'
          : obs.kind === 'suya_stand'
          ? 'a Suya grill'
          : obs.kind === 'keke'
          ? 'a Keke Napep'
          : obs.kind === 'barrier'
          ? 'a road barrier'
          : obs.kind === 'overhead'
          ? 'an overhead canopy'
          : obs.kind === 'gutter'
          ? 'an open gutter'
          : 'an obstacle';

      const alreadyStumbling = isCop1v1 ? this.copStumbleTimer > 0 : this.thiefStumbleTimer > 0;
      if (obs.heavy || alreadyStumbling) {
        const r = alreadyStumbling && !obs.heavy
          ? `Crashed into ${crashLabel} while stumbling!`
          : `You crashed into ${crashLabel}!`;
        this._trigger1v1Crash(r, obs.obstacleIndex || this.obstacleIndex);
        return;
      }

      // 1st Light Hit while healthy -> 4.6s Stumble State!
      this.sfx.playCrash(false);
      this._triggerShake(0.32, 0.34);
      this._spawnCrashScatter(obs.mesh.position.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xffc800, 20);
      obs.mesh.visible = false;
      if (isCop1v1) {
        this.copStumbleTimer = 4.6;
      } else {
        this.thiefStumbleTimer = 4.6;
        this.ui.on1v1PlayerStumbled?.({ role: 'thief', reason: crashLabel });
      }
      return;
    }

    // Inspector Tobi "Mopol SWAT" Stumble Shield absorbs 1 light hit!
    if (!obs.heavy && this.stumbleShieldLeft > 0) {
      this.stumbleShieldLeft--;
      this.sfx.playCrash(false);
      this._triggerShake(0.24, 0.28);
      this._spawnCrashScatter(obs.mesh.position.clone().add(new THREE.Vector3(0, 1, 0)), 0x38bdf8, 18);
      obs.mesh.visible = false;
      if (this.role === 'police') this.suspectDist = Math.min(26, this.suspectDist + 1.6);
      return;
    }

    const isCop = this.role === 'police';
    // Symmetric 2-stumble rule: heavy crash OR 2nd light stumble while still rattled loses the chase!
    if (obs.heavy || (!isCop && this.policeDist <= 2.05) || (isCop && this.copStumbleTimer > 0)) {
      if (this._tryExtraLifeRevive()) return;

      let reason = isCop
        ? `Suspect escaped! You crashed in ${this.city.name}!`
        : `Caught by the ${this.city.name} Patrol!`;
      if (obs.kind === 'front_police') reason = isCop ? 'Collided with another patrol unit — suspect fled!' : 'Ambushed by a policeman in front!';
      else if (obs.kind === 'patrol_van') reason = isCop ? 'Clipped a patrol van — suspect got away!' : `Blocked by the ${this.city.name} Police Patrol Van!`;
      else if (obs.kind === 'danfo') reason = isCop ? `Crashed into traffic — suspect escaped!` : this.city.vehicle.crashReason;
      else if (obs.kind === 'keke') reason = isCop ? 'Blocked by a Keke Napep — suspect fled!' : 'Crashed into a Keke Napep!';
      else if (obs.kind === 'oncoming_okada') reason = isCop ? 'Clipped by an Okada — suspect escaped!' : 'Clipped by an oncoming Okada bike!';
      else if (obs.kind === 'hawker' || obs.kind === 'crossing_hawker')
        reason = isCop ? 'Bumped into a street hawker — suspect got away!' : 'Crashed into a street hawker — police caught up!';
      else if (obs.kind === 'suya_stand') reason = isCop ? 'Tripped on a Suya grill — suspect fled!' : 'Tripped on a hot Suya grill — busted!';
      this._gameOver(reason);
      return;
    }

    this.sfx.playCrash(false);
    this._triggerShake(0.32, 0.36);
    const scatterColor =
      obs.kind === 'hawker' || obs.kind === 'crossing_hawker'
        ? 0x38bdf8
        : obs.kind === 'suya_stand'
        ? 0xff5a1f
        : 0xffc800;
    this._spawnCrashScatter(obs.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), scatterColor, 22);
    obs.mesh.visible = false;

    if (isCop) {
      this.suspectDist = Math.min(28, this.suspectDist + 4.2);
      this.copStumbleTimer = 5.5;
      this.sfx.playPoliceWhistle(0.45);
      if (obs.kind === 'hawker' || obs.kind === 'crossing_hawker') {
        this.sfx.playVoice('hawker_crash', false, 0);
      }
    } else {
      this.policeDist = 1.75;
      this.sfx.playPoliceWhistle(0.45);
      if (obs.kind === 'hawker' || obs.kind === 'crossing_hawker') {
        this.sfx.playVoice('hawker_crash', true, 0);
      } else {
        this.sfx.playVoice(this.city.voices.chaseCatch, true, 0);
      }
    }
  }

  /**
   * POLICE PURSUIT ARREST! Triggered when the fleeing AI Thief crashes/double-stumbles OR you catch up to them!
   */
  _onSuspectArrested(caughtByCrash = false) {
    this.arrestsInRun++;
    if (this.store) this.store.recordArrest();

    const bounty = Math.round((caughtByCrash ? 500 : 750) * (this.bonuses?.nairaMult || 1));
    this.naira += bounty;
    this.invincibleTimer = 1.6;
    this.copStumbleTimer = 0;
    this._triggerShake(0.32, 0.35);
    this._spawnMoneyBurst(new THREE.Vector3(this.suspectX, this.suspectY + 1.4, -this.suspectDist), 36);
    this.sfx.playPoliceWhistle(0.55);
    this.sfx.playMilestone();
    this.sfx.playVoice('busted', true, 0);

    if (this.ui.updateArrestsHUD) {
      this.ui.updateArrestsHUD(this.arrestsInRun, true);
    }

    this.obstacles.forEach((o) => {
      if (o.z > -38 && o.z < 6) {
        o.hit = true;
        o.mesh.visible = false;
      }
    });

    this._endSuspectPerk();
    const nextChar = THIEF_CHARACTERS[Math.floor(Math.random() * THIEF_CHARACTERS.length)];
    this.suspectCharPerks = nextChar.perks || {};
    const baseSpecs = this.store ? this.store.getEquippedSpecs() : {};
    if (this.suspectGroup) this.suspectGroup.remove(this.thief.root);
    this.scene.remove(this.thief.root);
    this.thief = createThiefCharacter({ ...baseSpecs, thiefChar: nextChar });
    this.thief.root.position.set(0, 0, 0);
    this.thief.root.rotation.y = Math.PI;
    this.thief.laptop.position.set(-0.32, 1.15, 0.08);
    this.thief.laptop.rotation.set(0.1, Math.PI / 2, 0.25);
    this.thief.laptop.scale.setScalar(0.75);
    this.suspectLane = 1;
    this.suspectX = 0;
    this.suspectY = 0;
    this.suspectVy = 0;
    this.suspectDist = 10.5;
    this.suspectSliding = false;
    this.suspectSlideTimer = 0;
    this.suspectStumbleTimer = 0;
    this.suspectStumbleCount = 0;
    this.suspectOnRamp = false;
    this.suspectRampGraceTimer = 0;
    this.suspectGrounded = true;
    if (this.suspectGroup) {
      this.suspectGroup.add(this.thief.root);
      this.suspectGroup.position.set(0, 0, -this.suspectDist);
      this.suspectGroup.rotation.set(0, 0, 0);
      this.suspectGroup.visible = true;
    } else {
      this.thief.root.position.set(0, 0, -this.suspectDist);
      this.scene.add(this.thief.root);
    }
  }

  /**
   * SYMMETRIC AI SUSPECT RUNNER (Police Pursuit Mode)
   * Faces the EXACT SAME obstacles, hunts & uses GLE / Uber / Okada / Private Jet / Spicy Food perks,
   * pulls away when boosted, stumbles on 1st light hit (shrinking gap), and gets arrested on heavy crash or 2nd stumble!
   */
  _updateAISuspect(dt, isFlying) {
    const zPos = -this.suspectDist;
    const suspectFlying = this.suspectPerk === 'private_jet';
    const suspectInGLE = this.suspectPerk === 'gle';
    const suspectInVehicle =
      suspectFlying || suspectInGLE || this.suspectPerk === 'uber' || this.suspectPerk === 'okada';

    if (this.suspectPerk) {
      this.suspectPerkTimer -= dt;
      if (this.suspectPerkTimer <= 0) this._endSuspectPerk();
    }
    if (this.suspectStumbleTimer > 0) {
      this.suspectStumbleTimer -= dt;
      if (this.suspectStumbleTimer <= 0 && this.suspectDist >= 7.5) {
        this.suspectStumbleCount = 0;
      }
    }
    if (this.suspectSliding) {
      this.suspectSlideTimer -= dt;
      if (this.suspectSlideTimer <= 0) this.suspectSliding = false;
    }
    if (this.suspectRampGraceTimer > 0) this.suspectRampGraceTimer -= dt;
    this.suspectOnRamp = false;

    // 0. Police T-Junction Barricade Interaction: Thief MUST turn down the side street OR get stopped/arrested by the roadblock!
    let suspectTurnOffsetX = 0;
    let suspectTurnYaw = 0;
    if (this.activeJunction && !this.activeJunction.turned) {
      const j = this.activeJunction;
      if (j.suspectTurnedCorner) {
        // Thief already cornered down the side street — wait around the corner for the Policeman to turn!
        if (this.suspectGroup) this.suspectGroup.visible = false;
        return;
      }
      if (!suspectFlying) {
        const jDist = zPos - j.z; // positive while barricade is ahead of Thief
        if (jDist <= 22 && !j.suspectDecided) {
          j.suspectDecided = true;
          // Higher panic/capture chance when Cop is hot on his tail or Thief just stumbled!
          const failChance = this.suspectDist < 5.5 || this.suspectStumbleTimer > 0 ? 0.46 : 0.32;
          j.suspectWillTurn = Math.random() > failChance;
        }
        if (j.suspectDecided) {
          if (j.suspectWillTurn) {
            if (jDist <= 18) {
              this.suspectLane = j.turnSide < 0 ? 0 : 2;
              this.suspectDecisionCd = 0.2;
            }
            if (jDist <= 4.2) {
              // Visibly swerve & turn around the corner onto the side avenue (never ghosting through the barricade!)
              j.suspectTurnProgress += dt * 4.2;
              suspectTurnOffsetX = j.turnSide * j.suspectTurnProgress * 4.6;
              suspectTurnYaw = j.turnSide * Math.min(Math.PI * 0.48, j.suspectTurnProgress * 1.6);
              if (jDist <= 0.4) {
                j.suspectTurnedCorner = true;
                if (this.suspectGroup) {
                  this.suspectGroup.visible = false;
                  this.suspectGroup.rotation.y = 0;
                }
                return;
              }
            }
          } else if (jDist <= 1.2) {
            // Thief FAILED to turn -> STOPPED & ARRESTED by the Police Barricade!
            this._spawnCrashScatter(new THREE.Vector3(this.suspectX, 1.3, j.z), 0x38bdf8, 28);
            this._spawnCrashScatter(new THREE.Vector3(this.suspectX, 1.5, j.z), 0xff3b3b, 18);
            this.scene.remove(j.mesh);
            this.activeJunction = null;
            this._onSuspectArrested(true);
            return;
          }
        }
      }
    }

    this.suspectDecisionCd -= dt;

    // 1. Scan obstacles ahead on suspect's lane (skip when flying, in GLE, or safely climbing/running on Ramp + Bus Roofs!)
    let dangerInLane = null;
    if (!suspectFlying && !suspectInGLE) {
      for (const o of this.obstacles) {
        if (o.hit || o.kind === 'ramp') continue;
        const distAhead = zPos - o.z;
        if (distAhead > -0.8 && distAhead < 16.5 && Math.abs(o.mesh.position.x - this.suspectX) < o.halfX + 0.62) {
          // Do NOT panic-swerve away from a Bus when approaching its Ramp or already running on top of Bus roofs!
          if (o.roofTop) {
            if (this.suspectY >= o.height - 1.15 || this.suspectRampGraceTimer > 0) continue;
            const hasRampInFront = this.obstacles.some(
              (r) =>
                !r.hit &&
                r.kind === 'ramp' &&
                r.lane === o.lane &&
                r.z > o.z &&
                r.z < o.z + 14 &&
                zPos - r.z > -r.halfZ - 0.6
            );
            if (hasRampInFront) continue;
          }
          if (!dangerInLane || distAhead < dangerInLane.distAhead) {
            dangerInLane = { o, distAhead };
          }
        }
      }
    }

    if (dangerInLane && this.suspectDecisionCd <= 0) {
      // Competitive AI: sharper dodging at Heat 4–5 so high-heat Solo Police chases stay intense!
      const baseSlip = this.heatLevel >= 5 ? 0.028 : this.heatLevel === 4 ? 0.036 : 0.044;
      const pressureSlip = this.suspectDist < 4.2 ? baseSlip + 0.045 : baseSlip;
      if (Math.random() > pressureSlip) {
        const obs = dangerInLane.o;
        if (obs.slideable && !suspectInVehicle && this.suspectY <= 0.15 && dangerInLane.distAhead < 7.6) {
          this.suspectSliding = true;
          this.suspectSlideTimer = 0.62;
          this.suspectDecisionCd = 0.3;
        } else if (obs.jumpable && !suspectInVehicle && this.suspectY <= 0.15 && dangerInLane.distAhead < 7.2) {
          const speedScale = Math.pow(Math.max(1, this.currentSpeed / 17.5), 0.72);
          this.suspectVy = 15.0 * speedScale * Math.sqrt(1 + (this.suspectCharPerks?.jump || 0));
          this.suspectDecisionCd = 0.28;
        } else {
          const options = [0, 1, 2].filter((l) => l !== this.suspectLane);
          let bestLane = options[0];
          let bestClear = -999;
          for (const l of options) {
            let minD = 40;
            for (const o2 of this.obstacles) {
              if (o2.hit || o2.kind === 'ramp') continue;
              const d2 = zPos - o2.z;
              if (d2 > -2 && d2 < 18 && o2.lane === l) minD = Math.min(minD, d2);
            }
            if (minD > bestClear) {
              bestClear = minD;
              bestLane = l;
            }
          }
          this.suspectLane = bestLane;
          this.suspectDecisionCd = 0.22;
        }
      } else {
        this.suspectDecisionCd = 0.22;
      }
    } else if (!dangerInLane && this.suspectDecisionCd <= 0 && (!this.suspectPerk || this.suspectPerk === 'suya')) {
      // 2. Actively race for road perks (GLE, Private Jet, Uber, Okada, Spicy Street Food) when safe!
      let targetPerkLane = -1;
      let closestPerkD = 22;
      for (const p of this.pickups) {
        if (p.collected || p.type === 'coin' || p.type === 'note') continue;
        const dAhead = zPos - p.z;
        if (dAhead > 1.5 && dAhead < closestPerkD) {
          const pLane = p.x < -1.2 ? 0 : p.x > 1.2 ? 2 : 1;
          let blocked = false;
          for (const o2 of this.obstacles) {
            if (o2.hit || o2.kind === 'ramp') continue;
            const od = zPos - o2.z;
            if (od > -1 && od < dAhead + 5 && o2.lane === pLane) {
              blocked = true;
              break;
            }
          }
          if (!blocked) {
            closestPerkD = dAhead;
            targetPerkLane = pLane;
          }
        }
      }
      if (targetPerkLane >= 0 && targetPerkLane !== this.suspectLane) {
        // ~60% hunt instinct so both Thief and Cop regularly contest & snag perks!
        const huntChance = 0.56 + (this.suspectCharPerks?.vehicleRate || 0) * 0.45;
        if (Math.random() < huntChance) {
          this.suspectLane = targetPerkLane;
        }
        this.suspectDecisionCd = 0.38;
      }
    }

    const prevSuspectX = this.suspectX;
    const suspectAgility = (this.suspectPerk === 'okada' || suspectFlying ? 14 : 11.2) * (1 + (this.suspectCharPerks?.agility || 0));
    this.suspectX = THREE.MathUtils.lerp(this.suspectX, LANE_X[this.suspectLane], 1 - Math.exp(-suspectAgility * dt));
    const suspectLatVel = (this.suspectX - prevSuspectX) / Math.max(dt, 0.001);

    // 3. Vertical elevation: Private Jet Sky Flight OR Full Ramp + Bus-to-Bus Roof Parkour (matching player physics!)
    if (suspectFlying) {
      this.suspectY = THREE.MathUtils.lerp(this.suspectY, 6.8 + Math.sin(this.elapsed * 4 + 1) * 0.22, dt * 4.5);
      this.suspectVy = 0;
      this.suspectSliding = false;
    } else {
      let sSupportY = 0;
      for (const o of this.obstacles) {
        if (o.hit || !o.roofTop) continue;
        if (Math.abs(o.mesh.position.x - this.suspectX) > o.halfX + 0.55) continue;
        const relZ = o.z - zPos;
        if (o.kind === 'ramp' && Math.abs(relZ) <= o.halfZ + 0.55) {
          const prog = THREE.MathUtils.clamp((relZ + o.halfZ) / (o.halfZ * 1.85), 0, 1);
          const rampY = prog * o.height;
          if (this.suspectVy <= 4.5 && this.suspectY <= rampY + 0.95) {
            sSupportY = Math.max(sSupportY, rampY);
            this.suspectOnRamp = true;
            if (prog >= 0.35) this.suspectRampGraceTimer = 0.34;
          }
        } else if (o.kind !== 'ramp' && relZ >= -o.halfZ - 0.45 && relZ <= o.halfZ + 0.6) {
          if (
            this.suspectVy <= 5.0 &&
            (this.suspectY >= o.height - 1.15 ||
              (this.suspectOnRamp && this.suspectY >= o.height * 0.4) ||
              this.suspectRampGraceTimer > 0)
          ) {
            sSupportY = Math.max(sSupportY, o.height);
          }
        }
      }

      // Roof-to-Roof Bus Jump: when stepping off the back of a Danfo roof (while grounded!) with another bus ahead, vault ONCE across the gap!
      if (this.suspectGrounded && this.suspectY >= 1.35 && sSupportY < this.suspectY - 0.35 && this.suspectVy <= 0) {
        let nextRoofBus = null;
        let bestAhead = 18;
        for (const o of this.obstacles) {
          if (o.hit || !o.roofTop || o.kind === 'ramp') continue;
          const dAhead = zPos - (o.z + o.halfZ);
          if (dAhead > 0.3 && dAhead < bestAhead) {
            bestAhead = dAhead;
            nextRoofBus = o;
          }
        }
        if (nextRoofBus) {
          const speedScale = Math.pow(Math.max(1, this.currentSpeed / 17.5), 0.72);
          this.suspectVy = 15.0 * speedScale;
          this.suspectGrounded = false;
          this.suspectLane = nextRoofBus.lane;
          this.suspectRampGraceTimer = 0.3;
        }
      }

      if (this.suspectY > sSupportY + 0.05 || this.suspectVy > 0) {
        this.suspectGrounded = false;
        const speedScale = Math.pow(Math.max(1, this.currentSpeed / 17.5), 0.72);
        this.suspectVy -= 38 * speedScale * speedScale * dt;
        this.suspectY += this.suspectVy * dt;
        if (this.suspectY <= sSupportY) {
          this.suspectY = sSupportY;
          this.suspectVy = 0;
          this.suspectGrounded = true;
        }
      } else {
        this.suspectY = sSupportY;
        this.suspectGrounded = true;
      }
    }

    // 4. Symmetric Relative Speed & Gap Math (Thief perks pull away; Cop perks & Thief stumbles reel him in!)
    const perkBonusOf = (perk) => {
      if (perk === 'private_jet') return 13.5;
      if (perk === 'gle') return 10.0;
      if (perk === 'okada') return 8.0;
      if (perk === 'uber') return 6.5;
      if (perk === 'suya') return 5.5;
      return 0;
    };
    const copSpdBonus = perkBonusOf(this.activePerk);
    const thiefSpdBonus = perkBonusOf(this.suspectPerk);
    const perkDelta = copSpdBonus - thiefSpdBonus; // >0 = Cop faster, <0 = Thief faster!

    let gapVelocity = 0; // negative = Cop closes gap, positive = Thief pulls away!
    if (Math.abs(perkDelta) > 0.1) {
      gapVelocity = -perkDelta * 0.36;
    } else if (this.suspectStumbleTimer > 0) {
      // Thief stumbled & slowed down -> Cop closes rapidly!
      gapVelocity = -2.45;
    } else if (this.copStumbleTimer > 3.2) {
      // Cop just stumbled -> Thief gains brief separation!
      gapVelocity = 0.85;
    } else {
      // Subtle competitive foot-chase pace based on Officer vs Runner speed stats
      const thiefSpeedMult = 1 + (this.suspectCharPerks?.speed || 0);
      const copSpeedMult = this.bonuses?.speedMult || 1;
      gapVelocity = -0.22 * (copSpeedMult / thiefSpeedMult);
    }
    this.suspectDist = THREE.MathUtils.clamp(this.suspectDist + gapVelocity * dt, 1.2, 28.0);

    // 5. Symmetric Obstacle Collisions for the AI Thief (GLE smashes, Uber shield blocks 1 hit, light stumble shrinks gap, 2nd stumble or heavy crash arrests!)
    if (!suspectFlying) {
      const suspectHalfX = suspectInGLE ? 0.92 : 0.38;
      for (const o of this.obstacles) {
        if (o.hit || o.kind === 'ramp') continue;
        if (Math.abs(o.z - zPos) < o.halfZ + 0.34) {
          const dx = Math.abs(o.mesh.position.x - this.suspectX);
          if (dx < o.halfX + suspectHalfX) {
            const clearedJump = o.jumpable && this.suspectY > 1.0;
            const clearedSlide = o.slideable && this.suspectSliding;
            const onRoof =
              o.roofTop &&
              (this.suspectY >= o.height - 1.15 ||
                (this.suspectOnRamp && this.suspectY >= o.height * 0.4) ||
                this.suspectRampGraceTimer > 0);
            if (!clearedJump && !clearedSlide && !onRoof) {
              o.hit = true;
              o.mesh.visible = false;

              if (suspectInGLE) {
                // Thief's GLE smashes straight through the obstacle!
                this._spawnCrashScatter(o.mesh.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xffcf33, 18);
                this.sfx.playCrash(false);
                continue;
              }

              if (this.suspectPerk === 'uber' && this.suspectUberShield) {
                // Thief's Uber shield absorbs the hit and drops him back on foot!
                this.suspectUberShield = false;
                this._endSuspectPerk();
                this._spawnCrashScatter(o.mesh.position.clone().add(new THREE.Vector3(0, 1, 0)), 0x38bdf8, 18);
                this.sfx.playCrash(false);
                this.suspectDist = Math.max(2.2, this.suspectDist - 2.4);
                continue;
              }

              // Light obstacle (hawker, food vendor, suya stand, barrier): 1st hit stumbles & shrinks gap; 2nd hit or already close -> ARRESTED!
              if (!o.heavy && this.suspectDist > 3.6 && this.suspectStumbleCount === 0) {
                if (this.suspectPerk === 'okada') this._endSuspectPerk();
                this.suspectStumbleCount = 1;
                this.suspectStumbleTimer = 2.6;
                this.suspectDist = Math.max(2.1, this.suspectDist - 4.2);
                const col =
                  o.kind === 'hawker' || o.kind === 'crossing_hawker'
                    ? 0x38bdf8
                    : o.kind === 'suya_stand'
                    ? 0xff5a1f
                    : 0xffc800;
                this._spawnCrashScatter(o.mesh.position.clone().add(new THREE.Vector3(0, 1.1, 0)), col, 20);
                this.sfx.playCrash(false);
                if (o.kind === 'hawker' || o.kind === 'crossing_hawker') {
                  this.sfx.playVoice('hawker_crash', false, 0);
                }
                continue;
              }

              // Heavy crash OR 2nd stumble while rattled OR hit right in front of the Cop -> BUSTED!
              this._onSuspectArrested(true);
              return;
            }
          }
        }
      }
    }

    // 6. Direct Tackle Arrest if Cop closes gap on the same altitude band!
    if (Math.abs(this.playerY - this.suspectY) < 2.2 && this.suspectDist <= 1.65) {
      this._onSuspectArrested(false);
      return;
    }

    // 7. Visuals, Vehicle Wheel Spin, Pepper Sparks & Stumble Wobble on suspectGroup!
    if (this.suspectGroup) {
      this.suspectGroup.visible = true;
      this.suspectGroup.position.set(this.suspectX + suspectTurnOffsetX, this.suspectY, -this.suspectDist);
      this.suspectGroup.rotation.y = suspectTurnYaw;
      const wobble = this.suspectStumbleTimer > 0 ? Math.sin(this.elapsed * 28) * 0.16 : 0;
      const lean = THREE.MathUtils.clamp(suspectLatVel * (suspectFlying ? -0.05 : -0.025), -0.4, 0.4);
      this.suspectGroup.rotation.z = lean + wobble;
    }

    this.suspectDustTimer -= dt;
    if (this.suspectDustTimer <= 0 && (this.suspectPerk === 'suya' || suspectInVehicle)) {
      this.suspectDustTimer = 0.08;
      const pCol =
        this.suspectPerk === 'suya'
          ? 0xff5a1f
          : suspectFlying
          ? 0xbae6fd
          : 0xe2e8f0;
      this._spawnDustPuff(
        new THREE.Vector3(this.suspectX, this.suspectY + (suspectFlying ? 0.4 : 0.18), -this.suspectDist + 1.5),
        pCol
      );
    }

    if (suspectFlying && this.suspectVehicleMeshes) {
      this.suspectVehicleMeshes.private_jet.rotation.x = Math.sin(this.elapsed * 3.2) * 0.04;
    } else if ((suspectInGLE || this.suspectPerk === 'uber') && this.suspectVehicleMeshes) {
      const wheels = this.suspectVehicleMeshes[this.suspectPerk]?.userData?.wheels || [];
      wheels.forEach((w) => (w.rotation.x -= dt * this.currentSpeed * 0.95));
    } else if (this.suspectPerk === 'okada' && this.suspectVehicleMeshes) {
      const wheels = this.suspectVehicleMeshes.okada.userData.wheels || [];
      wheels.forEach((w) => (w.rotation.x -= dt * this.currentSpeed * 1.15));
      this.thief.root.visible = true;
      this.thief.bodyPivot.position.y = 0.25;
      this.thief.bodyPivot.scale.set(1, 1, 1);
    } else {
      this.thief.root.visible = true;
      this.thief.root.rotation.y = Math.PI;
      const runRate = this.suspectPerk === 'suya' ? this.currentSpeed * 0.65 : this.suspectStumbleTimer > 0 ? this.currentSpeed * 0.3 : this.currentSpeed * 0.48;
      this._animateThief(dt, runRate, true);
    }
  }

  /**
   * Live 3D Rival Actor in 1v1 Multiplayer (Human OR Bot Fallback):
   * - Police player ALWAYS sees the 3D Thief fleeing, dodging & climbing Danfo roofs ahead in frame!
   * - Thief player ALWAYS sees the 3D Police officer chasing right behind with flashing siren lights!
   * Strictly read-only on `this.obstacles` and NEVER touches `this._rand()`, preserving 100% shared-seed determinism.
   */
  _update1v1RivalActor(dt, isFlying) {
    const rival = this.rival1v1State || { distance: this.distance, lane: 1, isAlive: true };
    const gap = (rival.distance || 0) - this.distance; // >0 = rival ahead, <0 = local player ahead

    if (this.role === 'police') {
      // Visual gap keeps the fleeing Thief prominent & clearly in frame ahead of the Police at all times (3.4m..12.2m)!
      const rivalStumbling = (rival.stumbledUntil || 0) > Date.now();
      const targetDist = !rival.isAlive
        ? 2.0
        : rivalStumbling
        ? THREE.MathUtils.clamp(5.2 + gap * 0.12, 2.8, 9.2)
        : THREE.MathUtils.clamp(7.0 + gap * 0.14, 3.4, 12.2);
      this.suspectDist = THREE.MathUtils.lerp(this.suspectDist, targetDist, Math.min(1, dt * 3.8));
      const zPos = -this.suspectDist;

      if (this.suspectSlideTimer > 0) {
        this.suspectSlideTimer -= dt;
        if (this.suspectSlideTimer <= 0) this.suspectSliding = false;
      }
      if (this.suspectRampGraceTimer > 0) {
        this.suspectRampGraceTimer = Math.max(0, this.suspectRampGraceTimer - dt);
      }
      this.suspectOnRamp = false;
      this.suspectDecisionCd -= dt;

      // Scan obstacles purely read-only so the 3D Thief dodges, jumps, slides & climbs Danfo roofs naturally!
      let dangerInLane = null;
      if (rival.isAlive) {
        for (const o of this.obstacles) {
          if (o.hit || o.kind === 'ramp') continue;
          const distAhead = zPos - o.z;
          if (distAhead > -0.8 && distAhead < 16.0 && Math.abs(o.mesh.position.x - this.suspectX) < o.halfX + 0.62) {
            if (o.roofTop) {
              if (this.suspectY >= o.height - 1.15 || this.suspectRampGraceTimer > 0) continue;
              const hasRampInFront = this.obstacles.some(
                (r) =>
                  !r.hit &&
                  r.kind === 'ramp' &&
                  r.lane === o.lane &&
                  r.z > o.z &&
                  r.z < o.z + 14 &&
                  zPos - r.z > -r.halfZ - 0.6
              );
              if (hasRampInFront) continue;
            }
            if (!dangerInLane || distAhead < dangerInLane.distAhead) {
              dangerInLane = { o, distAhead };
            }
          }
        }
      }

      if (dangerInLane && this.suspectDecisionCd <= 0) {
        const obs = dangerInLane.o;
        if (obs.slideable && this.suspectY <= 0.15 && dangerInLane.distAhead < 7.6) {
          this.suspectSliding = true;
          this.suspectSlideTimer = 0.6;
          this.suspectDecisionCd = 0.28;
        } else if (obs.jumpable && this.suspectY <= 0.15 && dangerInLane.distAhead < 7.2) {
          const speedScale = Math.pow(Math.max(1, this.currentSpeed / 17.5), 0.72);
          this.suspectVy = 15.0 * speedScale;
          this.suspectDecisionCd = 0.26;
        } else {
          const options = [0, 1, 2].filter((l) => l !== this.suspectLane);
          let bestLane = options[0];
          let bestClear = -999;
          for (const l of options) {
            let minD = 40;
            for (const o2 of this.obstacles) {
              if (o2.hit || o2.kind === 'ramp') continue;
              const d2 = zPos - o2.z;
              if (d2 > -2 && d2 < 18 && o2.lane === l) minD = Math.min(minD, d2);
            }
            if (minD > bestClear) {
              bestClear = minD;
              bestLane = l;
            }
          }
          this.suspectLane = bestLane;
          this.suspectDecisionCd = 0.22;
        }
      } else if (!dangerInLane && this.suspectDecisionCd <= 0 && rival.isAlive) {
        // Blend smoothly toward rival's live lane when that lane is clear ahead
        const desiredLane = rival.lane;
        if (desiredLane !== this.suspectLane) {
          let laneClear = true;
          for (const o2 of this.obstacles) {
            if (o2.hit || o2.kind === 'ramp') continue;
            const d2 = zPos - o2.z;
            if (d2 > -2 && d2 < 15 && o2.lane === desiredLane) {
              laneClear = false;
              break;
            }
          }
          if (laneClear) {
            this.suspectLane = desiredLane;
            this.suspectDecisionCd = 0.28;
          }
        }
      }

      const prevX = this.suspectX;
      this.suspectX = THREE.MathUtils.lerp(this.suspectX, LANE_X[this.suspectLane], 1 - Math.exp(-11.5 * dt));
      const latVel = (this.suspectX - prevX) / Math.max(dt, 0.001);

      // Ramp & Danfo bus roof support + roof-to-roof jumps
      let sSupportY = 0;
      for (const o of this.obstacles) {
        if (o.hit || !o.roofTop) continue;
        if (Math.abs(o.mesh.position.x - this.suspectX) > o.halfX + 0.55) continue;
        const relZ = o.z - zPos;
        if (o.kind === 'ramp' && Math.abs(relZ) <= o.halfZ + 0.55) {
          const prog = THREE.MathUtils.clamp((relZ + o.halfZ) / (o.halfZ * 1.85), 0, 1);
          const rampY = prog * o.height;
          if (this.suspectVy <= 4.5 && this.suspectY <= rampY + 0.95) {
            sSupportY = Math.max(sSupportY, rampY);
            this.suspectOnRamp = true;
            if (prog >= 0.35) this.suspectRampGraceTimer = 0.34;
          }
        } else if (o.kind !== 'ramp' && relZ >= -o.halfZ - 0.45 && relZ <= o.halfZ + 0.6) {
          if (
            this.suspectVy <= 5.0 &&
            (this.suspectY >= o.height - 1.15 ||
              (this.suspectOnRamp && this.suspectY >= o.height * 0.4) ||
              this.suspectRampGraceTimer > 0)
          ) {
            sSupportY = Math.max(sSupportY, o.height);
          }
        }
      }

      if (this.suspectGrounded && this.suspectY >= 1.35 && sSupportY < this.suspectY - 0.35 && this.suspectVy <= 0) {
        let nextRoofBus = null;
        let bestAhead = 18;
        for (const o of this.obstacles) {
          if (o.hit || !o.roofTop || o.kind === 'ramp') continue;
          const dAhead = zPos - (o.z + o.halfZ);
          if (dAhead > 0.3 && dAhead < bestAhead) {
            bestAhead = dAhead;
            nextRoofBus = o;
          }
        }
        if (nextRoofBus) {
          const speedScale = Math.pow(Math.max(1, this.currentSpeed / 17.5), 0.72);
          this.suspectVy = 15.0 * speedScale;
          this.suspectGrounded = false;
          this.suspectLane = nextRoofBus.lane;
          this.suspectRampGraceTimer = 0.3;
        }
      }

      if (this.suspectY > sSupportY + 0.05 || this.suspectVy > 0) {
        this.suspectGrounded = false;
        const speedScale = Math.pow(Math.max(1, this.currentSpeed / 17.5), 0.72);
        this.suspectVy -= 38 * speedScale * speedScale * dt;
        this.suspectY += this.suspectVy * dt;
        if (this.suspectY <= sSupportY) {
          this.suspectY = sSupportY;
          this.suspectVy = 0;
          this.suspectGrounded = true;
        }
      } else {
        this.suspectY = sSupportY;
        this.suspectGrounded = true;
      }

      if (this.suspectGroup) {
        this.suspectGroup.visible = true;
        this.suspectGroup.position.set(this.suspectX, this.suspectY, zPos);
        this.suspectGroup.rotation.y = 0;
        const rWobble = rivalStumbling ? Math.sin(this.elapsed * 28) * 0.18 : 0;
        this.suspectGroup.rotation.z = THREE.MathUtils.clamp(latVel * -0.025, -0.35, 0.35) + rWobble;
      }
      this.thief.root.visible = true;
      this.thief.root.rotation.y = Math.PI;
      this._animateThief(dt, rival.isAlive ? this.currentSpeed * 0.48 : this.currentSpeed * 0.16, true);

      this.policeSirenLight.intensity = this.suspectDist <= 5.5 || this.isBlackout ? 3.2 : 1.5;
      this.policeSirenLight.color.setHex(Math.floor(this.elapsed * 9) % 2 === 0 ? 0xff2222 : 0x2277ff);
      this.policeSirenLight.position.set(this.playerX, this.playerY + 2.2, 0.5);
    } else {
      // Thief player ALWAYS sees the 3D Police officer chasing right behind in frame (1.9m..4.9m)!
      const targetPoliceDist = rival.isAlive
        ? THREE.MathUtils.clamp(3.1 - gap * 0.075, 1.9, 4.9)
        : 7.4;
      this.policeDist = THREE.MathUtils.lerp(this.policeDist, targetPoliceDist, Math.min(1, dt * 3.8));
      const targetX = isFlying
        ? this.playerX
        : THREE.MathUtils.lerp(this.playerX, LANE_X[rival.lane], 0.48);
      this.policeX = THREE.MathUtils.lerp(this.policeX, targetX, Math.min(1, dt * 7.2));

      let targetPoliceY = 0;
      if (!isFlying) {
        for (const o of this.obstacles) {
          if (o.hit || !o.roofTop) continue;
          if (Math.abs(o.mesh.position.x - this.policeX) > o.halfX + 0.55) continue;
          const relZ = o.z - this.policeDist;
          if (o.kind === 'ramp' && Math.abs(relZ) <= o.halfZ + 0.45) {
            const pProg = THREE.MathUtils.clamp((relZ + o.halfZ) / (o.halfZ * 1.85), 0, 1);
            targetPoliceY = Math.max(targetPoliceY, pProg * o.height);
          } else if (o.kind !== 'ramp' && Math.abs(relZ) <= o.halfZ + 0.55) {
            targetPoliceY = Math.max(targetPoliceY, o.height);
          }
        }
      }
      this.policeY = THREE.MathUtils.lerp(this.policeY, targetPoliceY, Math.min(1, dt * 12));
      this.police.root.visible = true;
      this.police.root.rotation.y = Math.PI;
      this.police.root.position.set(this.policeX, this.policeY, this.policeDist);
      this._animatePolice(dt, rival.isAlive ? this.currentSpeed * 0.48 : this.currentSpeed * 0.14);

      const isClose = rival.isAlive && this.policeDist <= 2.65 && !this.activePerk;
      this.policeSirenLight.intensity = rival.isAlive ? (isClose || this.isBlackout ? 3.5 : 1.6) : 0;
      this.policeSirenLight.color.setHex(Math.floor(this.elapsed * 9) % 2 === 0 ? 0xff2222 : 0x2277ff);
      this.policeSirenLight.position.set(this.policeX, this.policeY + 2.2, this.policeDist);
    }
  }

  _gameOver(reason) {
    this.state = 'GAMEOVER';
    this.sfx.playBusted();
    this._triggerShake(0.52, 0.58);
    this._spawnCrashScatter(new THREE.Vector3(this.playerX, 1.1, 0), 0xff3b3b, 26);

    if (this.role === 'thief') {
      this.police.root.position.set(this.playerX + 0.5, 0, 1.1);
    } else if (this.suspectGroup) {
      this.suspectGroup.position.set(this.suspectX, this.suspectY, -Math.max(24, this.suspectDist + 6));
    }

    if (this.store && this.naira > 0) {
      this.store.addMoney(this.naira);
    }

    const finalDist = Math.floor(this.distance);
    let missionResult = null;
    if (this.store) {
      missionResult = this.store.recordRunMissions({
        jumps: this.runJumps,
        slides: this.runSlides,
        ramps: this.runRamps,
        powerups: this.runPowerups,
        nearMisses: this.runNearMisses,
        nairaRun: this.naira,
        distanceRun: finalDist,
        distanceTotal: finalDist,
      });
    }

    let isNewRecord = false;
    if (finalDist > this.bestDist) {
      this.bestDist = finalDist;
      localStorage.setItem('pat_best_dist', String(this.bestDist));
      isNewRecord = true;
    }
    if (this.naira > this.bestNaira) {
      this.bestNaira = this.naira;
      localStorage.setItem('pat_best_naira', String(this.bestNaira));
    }

    this.ui.updateBestScores(this.bestDist, this.bestNaira);
    this.ui.showGameOver({
      distance: finalDist,
      naira: this.naira,
      score: Math.floor(this.effectiveScore),
      scoreMultiplier: this.store?.data?.scoreMultiplier || 1,
      nearMisses: this.runNearMisses,
      missionResult,
      bestDist: this.bestDist,
      perksUsed: this.perksUsed,
      heatLevel: this.heatLevel,
      durationSeconds: Math.round(this.runDuration),
      cityId: this.city.id,
      role: this.role,
      arrests: this.arrestsInRun,
      reason,
      isNewRecord,
    });
  }

  // ==================== UPDATE LOOP ====================

  _updateIntro(dt) {
    this.introTimer += dt;
    const t = this.introTimer;

    // Police Pursuit Mode snappy 1.35s launch!
    if (this.role === 'police') {
      if (this.introStage < 10) {
        this.introStage = 10;
        this._mountRoleActors();
        this.thief.root.visible = true;
        if (this.suspectGroup) {
          this.suspectGroup.visible = true;
          this.suspectGroup.position.set(0, 0, -2.5);
        }
        this.thief.root.rotation.y = Math.PI;
        this.thief.laptop.position.set(-0.32, 1.15, 0.08);
        this.thief.laptop.scale.setScalar(0.75);
        this._spawnMoneyBurst(new THREE.Vector3(0, 1.5, -2.5), 28);
        this.sfx.playPoliceWhistle(0.5);
        this.sfx.playVoice(this.city.voices.introCatch, true, 0);
      }
      if (t < 1.35) {
        const p = Math.min(1, t / 1.35);
        this.police.root.rotation.y = THREE.MathUtils.lerp(0, Math.PI, Math.min(1, p * 1.4));
        if (this.suspectGroup) this.suspectGroup.position.z = THREE.MathUtils.lerp(-2.5, -8.5, p);
        this._animatePolice(dt, 14);
        this._animateThief(dt, 14, true);
        this.camera.position.lerp(new THREE.Vector3(0, 5.4, 8.7), dt * 4.5);
        this.camera.lookAt(0, 1.35, -9.5);
        return;
      }
      this.police.root.rotation.y = Math.PI;
      this.suspectDist = 8.5;
      this.state = 'PLAYING';
      this.sfx.setCityAmbience(true);
      this.ui.enterGameplayUI();
      if (this.ui.updateArrestsHUD) this.ui.updateArrestsHUD(0, true);
      this.ui.updateBatonHUD?.(this.batonAmmo, 0, false);
      return;
    }

    if (t < 0.85) {
      this.thief.rightArm.shoulder.rotation.x = -0.85 + Math.sin(t * 36) * 0.14;
      this.thief.leftArm.shoulder.rotation.x = -0.82 + Math.cos(t * 32) * 0.12;
      if (Math.floor(t * 9) > this.introStage) {
        this.introStage = Math.floor(t * 9);
        this.sfx.playLaptopClick();
      }
      this.camera.position.lerp(new THREE.Vector3(1.12, 1.85, 2.5), dt * 4);
      this.camera.lookAt(0, 1.38, 0.15);
      return;
    }

    if (this.introStage < 20) {
      this.introStage = 20;
      this._spawnMoneyBurst(new THREE.Vector3(0, 1.5, 0.45), 42);
      this.sfx.playMoneyBurst();
    }

    if (t < 1.55) {
      this.thief.headGroup.rotation.x = -0.22;
      this.camera.position.lerp(new THREE.Vector3(0.4, 2.15, 3.7), dt * 3.5);
      this.camera.lookAt(0, 1.52, 0);
      return;
    }

    // Policeman storms into frame shouting in local city language (no text overlay!)
    if (this.introStage < 30) {
      this.introStage = 30;
      this.police.root.visible = true;
      this.police.root.position.set(-4.2, 0, 1.6);
      this.police.root.rotation.y = Math.PI / 2;
      this.sfx.playPoliceWhistle(0.5);
      this.sfx.playVoice(this.city.voices.introCatch, true, -0.35);
    }

    if (t < 2.75) {
      const p = (t - 1.55) / 1.2;
      this.police.root.position.x = THREE.MathUtils.lerp(-4.2, -0.35, Math.min(1, p * 1.1));
      this.police.root.position.z = THREE.MathUtils.lerp(1.6, 3.2, p);
      this.police.root.rotation.y = THREE.MathUtils.lerp(Math.PI / 2, Math.PI, p);
      this._animatePolice(dt, 14);

      this.thief.root.rotation.y = THREE.MathUtils.lerp(0, Math.PI, Math.min(1, p * 1.4));
      this.thief.laptop.position.lerp(new THREE.Vector3(-0.32, 1.15, 0.08), dt * 6);
      this.thief.laptop.scale.lerp(new THREE.Vector3(0.75, 0.75, 0.75), dt * 6);
      this._animateThief(dt, 10);

      this.camera.position.lerp(new THREE.Vector3(0, 5.4, 8.7), dt * 3.2);
      this.camera.lookAt(0, 1.35, -9.5);
      return;
    }

    this.thief.root.rotation.y = Math.PI;
    this.thief.laptop.position.set(-0.32, 1.15, 0.08);
    this.thief.laptop.rotation.set(0.1, Math.PI / 2, 0.25);
    this.thief.laptop.scale.setScalar(0.75);
    this.police.root.rotation.y = Math.PI;
    this.policeDist = 3.6;
    this.state = 'PLAYING';
    this.sfx.setCityAmbience(true);
    this.ui.enterGameplayUI();
    if (this.ui.updateArrestsHUD) this.ui.updateArrestsHUD(0, false);
  }

  _updateCountdown(dt) {
    if (!this.matchInfo) return;
    const msLeft = this.matchInfo.startAt - Date.now();
    this.skyDome.userData.uniforms.uTime.value = this.elapsed;

    // Ready-stance bounce for BOTH Police & Thief lined up on the starting grid during 3-2-1-GO!
    const bounce = Math.abs(Math.sin(this.elapsed * 8)) * 0.06;
    const activeRig = this._activePlayerRig();
    if (activeRig) {
      activeRig.bodyPivot.position.y = bounce;
    }
    if (this.role === 'police') {
      if (this.suspectGroup) {
        this.suspectGroup.visible = true;
        this.suspectGroup.position.set(0, 0, -this.suspectDist);
      }
      this.thief.root.visible = true;
      this.thief.bodyPivot.position.y = Math.abs(Math.sin(this.elapsed * 8 + 1.1)) * 0.06;
      this.policeSirenLight.intensity = 1.6;
      this.policeSirenLight.color.setHex(Math.floor(this.elapsed * 8) % 2 === 0 ? 0xff2222 : 0x2277ff);
      this.policeSirenLight.position.set(0, 2.2, 0.5);
    } else {
      this.police.root.visible = true;
      this.police.root.position.set(0, 0, this.policeDist);
      this.police.bodyPivot.position.y = Math.abs(Math.sin(this.elapsed * 8 + 1.1)) * 0.06;
      this.policeSirenLight.intensity = 1.6;
      this.policeSirenLight.color.setHex(Math.floor(this.elapsed * 8) % 2 === 0 ? 0xff2222 : 0x2277ff);
      this.policeSirenLight.position.set(0, 2.2, this.policeDist);
    }
    this.camera.position.lerp(new THREE.Vector3(0, 5.4, 8.7), dt * 6);
    this.camera.lookAt(0, 1.35, -9.5);

    if (msLeft > 0) {
      const num = Math.min(3, Math.ceil(msLeft / 1000));
      if (num !== this.lastCountdownNum) {
        this.lastCountdownNum = num;
        this.sfx.playCalloutStinger('countdown_tick', false);
        this.ui.update1v1Countdown?.(num, this.matchInfo);
      }
      return;
    }

    this.lastCountdownNum = 0;
    this.sfx.playCalloutStinger('countdown_go', false);
    this.sfx.playPoliceWhistle(0.42);
    this.ui.update1v1Countdown?.(0, this.matchInfo);
    this.state = 'PLAYING';
    this.sfx.setCityAmbience(true);
  }

  _computeHeatLevel(dist) {
    if (dist < 260) return 1;
    if (dist < 580) return 2;
    if (dist < 950) return 3;
    if (dist < 1400) return 4;
    return 5;
  }

  /**
   * Piecewise-smooth Heat 1–5 velocity curve (shared by Solo & symmetric 1v1):
   * - Heat 1 (0–260m):      17.2 -> 20.4 (Fair warm-up)
   * - Heat 2 (260–580m):    20.4 -> 24.8 (Noticeable fair step-up)
   * - Heat 3 (580–950m):    24.8 -> 31.4 (Pace surges + random surprises)
   * - Heat 4 (950–1,400m):  31.4 -> 39.2 (Difficult — sharp reflexes needed)
   * - Heat 5 (1,400m+):     39.2 -> 49.5 (Very difficult elite endurance ceiling!)
   */
  _computeTargetBaseSpeed(dist) {
    if (dist < 260) return 17.2 + (dist / 260) * 3.2;
    if (dist < 580) return 20.4 + ((dist - 260) / 320) * 4.4;
    if (dist < 950) return 24.8 + ((dist - 580) / 370) * 6.6;
    if (dist < 1400) return 31.4 + ((dist - 950) / 450) * 7.8;
    return 39.2 + Math.min(10.3, (dist - 1400) * 0.0048);
  }

  _updatePlaying(dt) {
    const is1v1 = this.is1v1();
    // 1. Heat 1–5 escalating pace curve (strictly symmetric in 1v1 for fair Police vs Thief races!)
    const rawPace = this._computeTargetBaseSpeed(this.distance);
    if (is1v1) {
      this.baseSpeed = rawPace;
    } else {
      const rolePace = this.role === 'police' ? 1.05 : 1.0;
      this.baseSpeed = Math.min(52.0, rawPace * rolePace * (this.bonuses?.speedMult || 1));
    }
    let perkSpeedBonus = 0;
    if (this.activePerk === 'private_jet') perkSpeedBonus = 13.5;
    else if (this.activePerk === 'gle') perkSpeedBonus = 10.0;
    else if (this.activePerk === 'okada') perkSpeedBonus = 8.0;
    else if (this.activePerk === 'uber') perkSpeedBonus = 6.5;
    else if (this.activePerk === 'suya') perkSpeedBonus = 5.5;

    // Tick stumble & baton cooldown timers cleanly
    if (this.batonCooldown > 0) {
      this.batonCooldown = Math.max(0, this.batonCooldown - dt);
      if (this.role === 'police') {
        this.ui.updateBatonHUD?.(this.batonAmmo, this.batonCooldown, false);
      }
    }
    if (this.batonThrowAnimTimer > 0) {
      this.batonThrowAnimTimer = Math.max(0, this.batonThrowAnimTimer - dt);
    }
    if (this.thiefStumbleTimer > 0) {
      this.thiefStumbleTimer = Math.max(0, this.thiefStumbleTimer - dt);
    }
    if (is1v1 && this.copStumbleTimer > 0) {
      this.copStumbleTimer = Math.max(0, this.copStumbleTimer - dt);
    }

    // Brief pace dip right after getting hit by a baton or light obstacle (recovers cleanly as stumble fades!)
    const activeStumble = this.role === 'police' ? this.copStumbleTimer : this.thiefStumbleTimer;
    const stumbleSlowMult = activeStumble > 3.0 ? 0.84 : activeStumble > 1.5 ? 0.92 : 1.0;

    this.currentSpeed = (this.baseSpeed + perkSpeedBonus) * stumbleSlowMult;
    this.runDuration += dt;
    const dz = this.currentSpeed * dt;
    this.distance += dz * 0.62;
    const baseMult = this.is1v1() ? 1 : this.store?.data?.scoreMultiplier || 1;
    const activeScoreMult = baseMult * (this.mult2xTimer > 0 ? 2 : 1);
    this.effectiveScore += dz * 0.62 * 10 * activeScoreMult;

    // Tick Subway Surfers Utility Power-Up timers & Street Shield Aura animation!
    let utilChanged = false;
    if (this.magnetTimer > 0) {
      this.magnetTimer = Math.max(0, this.magnetTimer - dt);
      utilChanged = true;
    }
    if (this.sneakersTimer > 0) {
      this.sneakersTimer = Math.max(0, this.sneakersTimer - dt);
      utilChanged = true;
    }
    if (this.mult2xTimer > 0) {
      this.mult2xTimer = Math.max(0, this.mult2xTimer - dt);
      utilChanged = true;
    }
    if (utilChanged) {
      this.ui.updateUtilityPowerupsHUD?.({
        magnet: this.magnetTimer > 0 ? this.magnetTimer / this.magnetDur : 0,
        sneakers: this.sneakersTimer > 0 ? this.sneakersTimer / this.sneakersDur : 0,
        mult2x: this.mult2xTimer > 0 ? this.mult2xTimer / this.mult2xDur : 0,
        magnetSec: Math.ceil(this.magnetTimer),
        sneakersSec: Math.ceil(this.sneakersTimer),
        mult2xSec: Math.ceil(this.mult2xTimer),
      });
    }
    if (this.streetShieldTimer > 0) {
      this.streetShieldTimer = Math.max(0, this.streetShieldTimer - dt);
      if (this.shieldAuraMesh) {
        this.shieldAuraMesh.visible = true;
        if (this.shieldAuraMesh.userData.ring1) {
          this.shieldAuraMesh.userData.ring1.rotation.z += dt * 4.2;
        }
        if (this.shieldAuraMesh.userData.ring2) {
          this.shieldAuraMesh.userData.ring2.rotation.y -= dt * 5.0;
          this.shieldAuraMesh.userData.ring2.rotation.x += dt * 2.1;
        }
        if (this.shieldAuraMesh.userData.dome) {
          const blink = this.streetShieldTimer < 3.0 ? (Math.floor(this.elapsed * 12) % 2 === 0 ? 0.28 : 0.06) : 0.18;
          this.shieldAuraMesh.userData.dome.material.opacity = blink;
        }
      }
      this.ui.updateShieldHUD?.(this.store?.data?.streetShields || 0, this.streetShieldTimer, this.streetShieldDur);
      if (this.streetShieldTimer <= 0 && this.shieldAuraMesh) {
        this.shieldAuraMesh.visible = false;
      }
    }

    // Consume buffered shortcut swipe if now inside approach window!
    if (this.swipeBuffer) {
      this.swipeBuffer.timer -= dt;
      if (
        this.activeShortcut &&
        !this.activeShortcut.triggered &&
        this.activeShortcut.side === this.swipeBuffer.dir &&
        ((this.swipeBuffer.dir === -1 && this.lane === 0) || (this.swipeBuffer.dir === 1 && this.lane === 2)) &&
        this.activeShortcut.z > -16 - Math.max(0, (this.currentSpeed - 24) * 0.35) &&
        this.activeShortcut.z < 4
      ) {
        this._triggerShortcut(this.activeShortcut);
        this.swipeBuffer = null;
      } else if (this.swipeBuffer.timer <= 0) {
        this.swipeBuffer = null;
      }
    }

    // Adaptive Audio Milestone celebration every 250m!
    if (this.distance >= this.nextAudioMilestone) {
      this.nextAudioMilestone += 250;
      this.sfx.playMilestone();
    }

    const newHeat = this._computeHeatLevel(this.distance);
    if (newHeat !== this.heatLevel) {
      this.heatLevel = newHeat;
      this.ui.setHeat(this.heatLevel);
      if (newHeat >= 3) {
        this.sfx.playAlert();
      }
    }

    const zIdx = Math.floor(this.distance / 220) % this.city.zones.length;
    if (zIdx !== this.zoneIndex) {
      this.zoneIndex = zIdx;
      this.ui.setZone(this.city.zones[zIdx]);
    }

    if (this.activePerk) {
      this.perkTimer -= dt;
      this.ui.updatePerkProgress(Math.max(0, this.perkTimer / this.perkDuration));
      if (this.perkTimer <= 0) this._endPerk();
    }

    if (this.invincibleTimer > 0) {
      this.invincibleTimer -= dt;
      const inClosedVehicle =
        this.activePerk === 'gle' ||
        this.activePerk === 'uber' ||
        this.activePerk === 'private_jet';
      const activeRig = this._activePlayerRig();
      activeRig.root.visible = inClosedVehicle
        ? false
        : Math.floor(this.elapsed * 18) % 2 === 0;
      if (this.invincibleTimer <= 0 && !inClosedVehicle) {
        activeRig.root.visible = true;
      }
    }

    if (this.coinComboTimer > 0) {
      this.coinComboTimer -= dt;
      if (this.coinComboTimer <= 0) this.coinCombo = 0;
    }

    // Periodic natural distant horns & passing-car wind whooshes (organic street life, NO music!)
    this.hornTimer -= dt;
    if (this.hornTimer <= 0) {
      this.sfx.playDanfoHorn((Math.random() - 0.5) * 1.1);
      this.hornTimer = 7 + Math.random() * 9;
    }
    this.whooshTimer -= dt;
    if (this.whooshTimer <= 0) {
      this.sfx.playPassingTraffic((Math.random() - 0.5) * 1.2);
      this.whooshTimer = 3.5 + Math.random() * 4.5;
    }

    // 1.5 Advance ALL obstacle positions FIRST so ramp climbing, bus-roof support & collisions use the EXACT SAME frame Z!
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.z += (this.currentSpeed + o.extraSpeed) * dt;
      o.mesh.position.z = o.z;

      // SMART HAWKER INTERCEPTION: Crossing hawkers scale aggression smoothly with Heat 1–5!
      if (o.crossDir !== 0 && o.z > -42 && o.z < -5.2) {
        const diffX = this.playerX - o.mesh.position.x;
        const hawkerCrossSpeed = 1.8 + this.heatLevel * 0.52;
        const step = Math.sign(diffX) * Math.min(Math.abs(diffX), hawkerCrossSpeed * dt);
        o.mesh.position.x = THREE.MathUtils.clamp(o.mesh.position.x + step, -3.1, 3.1);
      }

      if (o.policeRig) {
        o.policeRig.rightArm.shoulder.rotation.x = -1.9 + Math.sin(this.distance * 0.9) * 0.55;
      }

      if (o.mesh.userData.sirens) {
        const blink = Math.floor(this.elapsed * 10) % 2 === 0;
        o.mesh.userData.sirens.red.visible = blink;
        o.mesh.userData.sirens.blue.visible = !blink;
      }

      if (o.mesh.userData.hazards) {
        const hzOn = Math.floor(this.elapsed * 4) % 2 === 0;
        o.mesh.userData.hazards.forEach((h) => (h.visible = hzOn));
      }
    }

    // 2. Player lateral movement (speed-scaled crisp agility so skilled reflexes shine at Heat 4–5!)
    const targetX = LANE_X[this.lane];
    const isFlying = this.activePerk === 'private_jet';
    const speedAgilityBoost = 1 + Math.max(0, (this.currentSpeed - 20) * 0.028);
    const laneSnap =
      (this.activePerk === 'okada' || isFlying ? 18 : 15.0) *
      speedAgilityBoost *
      (is1v1 ? 1 : this.bonuses?.laneSnapMult || 1);
    const prevX = this.playerX;
    this.playerX = THREE.MathUtils.lerp(this.playerX, targetX, 1 - Math.exp(-laneSnap * dt));
    const lateralVel = (this.playerX - prevX) / Math.max(dt, 0.001);

    if (this.jumpBuffer > 0) this.jumpBuffer -= dt;
    if (this.rampGraceTimer > 0) this.rampGraceTimer -= dt;
    this.onRamp = false;

    if (isFlying) {
      // Smooth Private Jet high-altitude flight + continuous free sky coins & notes!
      this.playerY = THREE.MathUtils.lerp(this.playerY, 6.8 + Math.sin(this.elapsed * 4) * 0.22, dt * 4.5);
      this.playerVy = 0;
      this.isGrounded = false;
      this.isSliding = false;
      this.coyoteTimer = 0;

      this.skyCoinTimer -= dt;
      if (this.skyCoinTimer <= 0) {
        this.skyCoinTimer = 0.42;
        const skyLane = Math.floor(this._rand() * 3);
        this._spawnCoinLine(skyLane, -62, 4, this._rand() < 0.45, 7.0);
      }
    } else {
      // Compute dynamic ground / ramp / Danfo bus-roof elevation under the runner using CURRENT-frame o.z!
      let supportY = 0;
      for (const o of this.obstacles) {
        if (o.hit || !o.roofTop) continue;
        if (Math.abs(o.mesh.position.x - this.playerX) > o.halfX + 0.48) continue;

        if (o.kind === 'ramp' && Math.abs(o.z) <= o.halfZ + 0.55) {
          // Correct incline direction: entrance hits player at o.z = -halfZ (y=0), top reaches bus roof at o.z = +halfZ (y=o.height)!
          const progress = THREE.MathUtils.clamp((o.z + o.halfZ) / (o.halfZ * 1.85), 0, 1);
          const rampY = progress * o.height;
          if (this.playerVy <= 4.0 && this.playerY <= rampY + 0.85) {
            supportY = Math.max(supportY, rampY);
            this.onRamp = true;
            if (progress >= 0.45) {
              this.rampGraceTimer = 0.24;
              if (!this.countedRampObs.has(o.obstacleIndex)) {
                this.countedRampObs.add(o.obstacleIndex);
                this.runRamps++;
              }
            }
          }
        } else if (o.kind !== 'ramp' && o.z >= -o.halfZ - 0.35 && o.z <= o.halfZ + 0.55) {
          // Standing, transitioning from ramp, or landing cleanly on top of a Danfo / Micra / Bus / Patrol Van roof!
          if (
            this.playerVy <= 4.5 &&
            (this.playerY >= o.height - 0.95 || (this.onRamp && this.playerY >= o.height * 0.45) || this.rampGraceTimer > 0)
          ) {
            supportY = Math.max(supportY, o.height);
          }
        }
      }

      if (this.playerY > supportY + 0.06 || !this.isGrounded) {
        const speedScale = Math.pow(Math.max(1, this.currentSpeed / 17.5), 0.72);
        this.playerVy -= 38 * speedScale * speedScale * dt;
        this.playerY += this.playerVy * dt;
        if (this.coyoteTimer > 0) this.coyoteTimer -= dt;
        if (this.playerY <= supportY) {
          this.playerY = supportY;
          this.playerVy = 0;
          this.isGrounded = true;
          this.coyoteTimer = 0.14;
          this._spawnDustPuff(new THREE.Vector3(this.playerX, supportY + 0.12, 0.2));
          if (this.jumpBuffer > 0) this._doJump();
        }
      } else {
        // Track rising ramp smoothly, stay locked on bus roofs, or step off edge naturally with Coyote Time!
        if (supportY < this.playerY - 0.35) {
          this.isGrounded = false;
          this.coyoteTimer = 0.14;
        } else {
          this.playerY = supportY;
          this.isGrounded = true;
          this.coyoteTimer = 0.14;
        }
      }
    }

    if (this.isSliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) this.isSliding = false;
    }

    this.playerGroup.position.set(this.playerX, this.playerY, 0);
    const leanFactor = isFlying ? -0.055 : this.activePerk === 'okada' ? -0.048 : -0.022;
    const stumbleWobble = activeStumble > 0 ? Math.sin(this.elapsed * 26) * 0.14 : 0;
    this.playerGroup.rotation.z = THREE.MathUtils.clamp(lateralVel * leanFactor, -0.45, 0.45) + stumbleWobble;
    if (is1v1 && !this.activePerk) {
      this.ui.setVignette(activeStumble > 0 ? 'danger' : '');
    }

    // Feed live gameplay state into Adaptive Audio Engine every frame!
    this.sfx.updateAdaptive({
      speed: this.currentSpeed,
      isGrounded: this.isGrounded,
      isSliding: this.isSliding,
      isFlying,
      activePerk: this.activePerk,
      policeDist: this.role === 'police' ? Math.max(1.5, this.suspectDist * 0.65) : this.policeDist,
      isRaining: this.isRaining,
    });

    // Running dust / Kano Harmattan earth plumes / vehicle exhaust puffs!
    this.dustTimer -= dt;
    if (this.dustTimer <= 0 && this.isGrounded) {
      this.dustTimer = this.activePerk ? 0.07 : this.city.surfaceFx === 'dust' ? 0.11 : 0.16;
      const puffColor =
        this.activePerk === 'suya'
          ? 0xff7b24
          : this.activePerk
          ? 0xdddddd
          : this.city.dustColor ?? 0xd8c3a5;
      this._spawnDustPuff(
        new THREE.Vector3(this.playerX, this.playerY + 0.15, this.activePerk ? 1.8 : 0.3),
        puffColor
      );
    }

    if (this.activePerk === 'private_jet') {
      // Jet flies cleanly with subtle wing pitch
      this.vehicleMeshes.private_jet.rotation.x = Math.sin(this.elapsed * 3) * 0.04;
    } else if (this.activePerk === 'gle' || this.activePerk === 'uber') {
      const wheels = this.vehicleMeshes[this.activePerk].userData.wheels || [];
      wheels.forEach((w) => (w.rotation.x -= dt * this.currentSpeed * 0.9));
    } else if (this.activePerk === 'okada') {
      const wheels = this.vehicleMeshes.okada.userData.wheels || [];
      wheels.forEach((w) => (w.rotation.x -= dt * this.currentSpeed * 1.1));
      const activeRig = this._activePlayerRig();
      activeRig.bodyPivot.position.y = 0.25;
      activeRig.bodyPivot.scale.set(1, 1, 1);
    } else {
      if (this.role === 'police') {
        if (this.isSliding) {
          this.police.bodyPivot.scale.set(1, 0.54, 1);
          this.police.bodyPivot.position.y = -0.14;
        } else {
          this.police.bodyPivot.scale.set(1, 1, 1);
          this.police.bodyPivot.position.y = 0;
          this._animatePolice(dt, this.currentSpeed * 0.48);
        }
      } else {
        this._animateThief(dt, this.currentSpeed * 0.45, false);
      }
      if (this.isGrounded && !this.isSliding) {
        this.footstepTimer -= dt;
        if (this.footstepTimer <= 0) {
          this.sfx.playFootstep(this.currentSpeed > 28);
          this.footstepTimer = Math.max(0.16, 4.5 / this.currentSpeed);
        }
      }
    }

      // Update Thrown 3D Batons (Police Throw -> Flies forward down lane, stumbles/arrests AI Suspect in Solo!)
      this._updateThrownBatons(dt);
      // Update Incoming 1v1 Police Baton (Thief Counterplay -> 0.78s flight from behind!)
      this._updateIncomingBaton(dt, isFlying);
      if (this.state !== 'PLAYING') return;

      // 3. Rival Counterpart: Live 3D rival chase in 1v1 (both Human & Bot fallback!) + Solo Police/Thief chase!
    if (is1v1) {
      this.ui.on1v1StateTick?.({
        distance: this.distance,
        lane: this.lane,
        isAlive: true,
      });
      this._update1v1RivalActor(dt, isFlying);
    } else if (this.role === 'police') {
      if (this.copStumbleTimer > 0) this.copStumbleTimer = Math.max(0, this.copStumbleTimer - dt);
      this._updateAISuspect(dt, isFlying);
      if (!this.activePerk) {
        this.ui.setVignette(this.copStumbleTimer > 0 ? 'danger' : this.suspectDist <= 3.0 ? 'boost' : '');
      }
      this.policeSirenLight.intensity = this.suspectDist <= 4.5 || this.isBlackout ? 3.2 : 1.2;
      this.policeSirenLight.color.setHex(Math.floor(this.elapsed * 9) % 2 === 0 ? 0xff2222 : 0x2277ff);
      this.policeSirenLight.position.set(this.playerX, this.playerY + 2.2, 0.5);
    } else {
      if (!this.activePerk) {
        const targetPoliceDist = Math.max(2.15, 3.6 - this.heatLevel * 0.28);
        const creepRate = this.policeDist < 2.35 ? 0.14 : 0.36 + this.heatLevel * 0.11;
        if (this.policeDist > targetPoliceDist) {
          this.policeDist = Math.max(targetPoliceDist, this.policeDist - creepRate * dt);
        } else {
          this.policeDist = Math.min(targetPoliceDist, this.policeDist + 0.18 * dt);
        }
      }
      this.policeX = THREE.MathUtils.lerp(this.policeX, this.playerX, Math.min(1, dt * 6.5));
      let targetPoliceY = 0;
      if (!isFlying) {
        for (const o of this.obstacles) {
          if (o.hit || !o.roofTop) continue;
          if (Math.abs(o.mesh.position.x - this.policeX) > o.halfX + 0.55) continue;
          const relZ = o.z - this.policeDist;
          if (o.kind === 'ramp' && Math.abs(relZ) <= o.halfZ + 0.45) {
            const pProg = THREE.MathUtils.clamp((relZ + o.halfZ) / (o.halfZ * 1.85), 0, 1);
            targetPoliceY = Math.max(targetPoliceY, pProg * o.height);
          } else if (o.kind !== 'ramp' && Math.abs(relZ) <= o.halfZ + 0.55) {
            targetPoliceY = Math.max(targetPoliceY, o.height);
          }
        }
      }
      this.policeY = THREE.MathUtils.lerp(this.policeY, targetPoliceY, Math.min(1, dt * 12));
      this.police.root.position.set(this.policeX, this.policeY, this.policeDist);
      this._animatePolice(dt, this.currentSpeed * 0.48);

      const isDanger = this.policeDist <= 2.1 && !this.activePerk;
      if (!this.activePerk) {
        this.ui.setVignette(isDanger ? 'danger' : '');
      }

      this.policeShoutTimer -= dt;
      if (this.policeShoutTimer <= 0 && !this.activePerk) {
        this.sfx.playVoice(this.city.voices.chaseCatch, false);
        this.policeShoutTimer = 11 + Math.random() * 8;
      }

      const showSiren = isDanger || this.isBlackout;
      this.policeSirenLight.intensity = showSiren ? 3.5 : 0;
      this.policeSirenLight.color.setHex(Math.floor(this.elapsed * 9) % 2 === 0 ? 0xff2222 : 0x2277ff);
      this.policeSirenLight.position.set(this.policeX, 2.2, this.policeDist);
    }

    // 4. Scroll PBR Road, Curbs, Sidewalks, Busy Scenery, Gantries & Stall Proximity Shouts!
    this.roadTexture.offset.y += dz * 0.092;
    this.roadBump.offset.y += dz * 0.184;
    this.curbTexture.offset.x -= dz * 0.25;
    this.sidewalkTexture.offset.y += dz * 0.15;

    for (const sc of this.scenery) {
      sc.position.z += dz;
      if (sc.position.z > 20) {
        sc.position.z -= 168;
      }
    }

    for (const gantry of this.gantries) {
      gantry.position.z += dz;
      if (gantry.position.z > 18) gantry.position.z -= 168;
    }

    // Animate waving sidewalk crowd & trigger authentic Nigerian stall shouts as you pass!
    for (const person of this.bystanders) {
      if (person.userData.waveArm) {
        person.userData.waveArm.rotation.z =
          -2.4 + Math.sin(this.elapsed * 7 + person.userData.phase) * 0.45;
      }
    }

    for (const st of this.stalls) {
      const worldZ = st.parentRow.position.z + st.mesh.position.z;
      if (worldZ < -30) st.spoken = false;
      if (!st.spoken && worldZ > -10 && worldZ < 2) {
        st.spoken = true;
        if (Math.random() < 0.45) {
          // Pan vendor voice naturally to left or right sidewalk!
          this.sfx.playVoice(st.voiceKey, false, (st.side || 1) * 0.65);
        }
      }
      // Rising glowing smoke / embers from roadside grills & steaming pots!
      if (
        (st.kind === 'suya' ||
          st.kind === 'bole' ||
          st.kind === 'amala' ||
          st.kind === 'roasted_yam' ||
          st.kind === 'peppersoup') &&
        worldZ > -45 &&
        worldZ < 6 &&
        Math.random() < 0.09
      ) {
        const wp = new THREE.Vector3();
        st.mesh.getWorldPosition(wp);
        this._spawnDustPuff(new THREE.Vector3(wp.x, 1.45, wp.z), 0xe2e8f0);
      }
    }

    // 5. Random Events, Rain, Lightning & NEPA Blackout Lighting (disabled in 1v1 so obstacle PRNG stays 100% deterministic!)
    if (!is1v1) {
      if (this.activeEvent) {
        this.activeEventTimer -= dt;
        if (this.activeEventTimer <= 0) {
          if (this.activeEvent === 'LAGOS_RAIN') {
            this.isRaining = false;
            this.rainPoints.visible = false;
            this.sfx.setRain(false);
          } else if (this.activeEvent === 'NEPA_BLACKOUT') {
            this.isBlackout = false;
            this.sfx.playPowerOutage(true);
            this.sfx.playVoice('nepa_on', true, 0);
          }
          this.activeEvent = null;
        }
      } else {
        this.eventTimer -= dt;
        if (this.eventTimer <= 0) {
          this._triggerRandomEvent();
          this.eventTimer = Math.max(5.5, 12.0 - this.heatLevel * 1.35) + Math.random() * 2.8;
        }
      }
    }

    // Dynamic Sky, Fog, Wet Reflective Asphalt & NEPA Blackout lighting transitions
    const skyU = this.skyDome.userData.uniforms;
    skyU.uTime.value = this.elapsed;
    skyU.uRainMix.value = THREE.MathUtils.lerp(skyU.uRainMix.value, this.isRaining ? 1.0 : 0.0, dt * 2.0);
    skyU.uNightMix.value = THREE.MathUtils.lerp(skyU.uNightMix.value, this.isBlackout ? 1.0 : 0.0, dt * 2.5);

    const targetFog = this.isBlackout ? this.nightFog : this.isRaining ? this.rainFog : this.sunnyFog;
    this.scene.fog.color.lerp(targetFog, dt * 2.0);

    // Scroll dynamic Road Water Puddles & trigger sparkling water splashes underfoot!
    for (const pud of this.roadPuddles) {
      pud.z += dz;
      if (pud.z > 16) {
        pud.z -= 160;
        const lane = Math.floor(Math.random() * 3);
        pud.x = LANE_X[lane] + (Math.random() - 0.5) * 0.45;
        pud.mesh.position.x = pud.x;
        pud.splashed = false;
      }
      pud.mesh.position.z = pud.z;
      if (!pud.splashed && this.playerY < 0.25 && Math.abs(pud.z) < 1.3 && Math.abs(pud.x - this.playerX) < 1.35) {
        pud.splashed = true;
        for (let k = 0; k < 5; k++) {
          this._spawnDustPuff(
            new THREE.Vector3(this.playerX + (Math.random() - 0.5) * 0.5, 0.22, 0.1),
            0x7dd3fc
          );
        }
      }
    }

    // Animate City-Specific Atmosphere (Kano Harmattan blowing dust, Benin red-clay haze, Enugu hill mist!)
    if (this.cityAtmoPoints && this.city.atmosphere) {
      const atmo = this.city.atmosphere;
      const pos = this.cityAtmoPoints.geometry.attributes.position.array;
      const vx = atmo.speedX || 1.8;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += vx * dt;
        pos[i + 2] += dz * 0.52;
        if (pos[i] > 13) pos[i] = -13;
        if (pos[i + 2] > 12) pos[i + 2] = -46;
      }
      this.cityAtmoPoints.geometry.attributes.position.needsUpdate = true;
    }

    // Asphalt turns extra glossy reflective during Rain, otherwise respects each city's natural surface roughness!
    const baseRoadRough = this.city.roadRoughness ?? 0.78;
    const targetRoughness = this.isRaining ? 0.16 : baseRoadRough;
    this.roadMat.roughness = THREE.MathUtils.lerp(this.roadMat.roughness, targetRoughness, dt * 1.6);

    // Sun & Neon Building Emissive during NEPA Blackout / Lightning!
    if (this.isRaining) {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningFlash = 1.0;
        this.sfx.playThunder();
        this.lightningTimer = 4.5 + Math.random() * 5;
      }
    }
    this.lightningFlash = Math.max(0, this.lightningFlash - dt * 3.2);

    const targetSun = this.isBlackout ? 0.24 : this.isRaining ? 0.78 : 1.7;
    this.sunLight.intensity = THREE.MathUtils.lerp(this.sunLight.intensity, targetSun, dt * 2.5) + this.lightningFlash * 3.5;
    this.hemiLight.intensity = THREE.MathUtils.lerp(this.hemiLight.intensity, this.isBlackout ? 0.34 : 1.08, dt * 2.5);
    this.playerGlowLight.intensity = THREE.MathUtils.lerp(this.playerGlowLight.intensity, this.isBlackout ? 4.2 : 0.0, dt * 3.0);
    this.playerGlowLight.position.set(this.playerX, 1.7, -1.6);
    setBuildingEmissiveIntensity(this.isBlackout ? 1.4 : 0.25);

    if (this.isRaining) {
      const pos = this.rainPoints.geometry.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i + 1] -= 30 * dt;
        pos[i + 2] += dz * 0.65;
        if (pos[i + 1] < 0) pos[i + 1] = 18;
        if (pos[i + 2] > 12) pos[i + 2] = -32;
      }
      this.rainPoints.geometry.attributes.position.needsUpdate = true;
    }

    // 6. Shortcut gates (Solo only) & T-Junction Complete Police Blockades (distance-seeded in 1v1!)
    if (!is1v1) {
      this.shortcutTimer -= dt;
      if (this.shortcutTimer <= 0 && !this.activeShortcut && !this.activeJunction && !isFlying) {
        this._spawnShortcutGate();
        this.shortcutTimer = 28 + Math.random() * 14;
      }
    }

    if (this.activeShortcut) {
      this.activeShortcut.z += dz;
      this.activeShortcut.mesh.position.z = this.activeShortcut.z;
      if (this.activeShortcut.z > 16) {
        this.scene.remove(this.activeShortcut.mesh);
        this.activeShortcut = null;
      }
    }

    // T-Junction Complete 3-Lane Police Blockade (distance-synced in 1v1 so both players hit identical turns!)
    if (is1v1) {
      if (this.distance >= this.next1v1JunctionDist && !this.activeJunction && !isFlying) {
        this.next1v1JunctionDist += 380;
        this._spawnTJunction();
      }
    } else {
      this.junctionTimer -= dt;
      if (this.junctionTimer <= 0 && !this.activeJunction && !this.activeShortcut && !isFlying) {
        this._spawnTJunction();
        this.junctionTimer = Math.max(20, 36 - this.heatLevel * 3.2) + Math.random() * 10;
      }
    }

    if (this.activeJunction) {
      this.activeJunction.z += dz;
      this.activeJunction.mesh.position.z = this.activeJunction.z;

      // Flash blockade patrol van roof sirens
      if (this.activeJunction.mesh.userData.sirensList) {
        const blink = Math.floor(this.elapsed * 10) % 2 === 0;
        this.activeJunction.mesh.userData.sirensList.forEach((s) => {
          s.red.visible = blink;
          s.blue.visible = !blink;
        });
      }

      // If player fails to swipe-turn before hitting the blockade (and isn't flying above in Jet!)
      if (!this.activeJunction.turned && this.activeJunction.z >= 1.2) {
        if (isFlying || this.invincibleTimer > 0) {
          this.activeJunction.turned = true;
          if (!is1v1 && this.role === 'police' && this.suspectGroup) {
            this.suspectGroup.visible = true;
            this.suspectGroup.rotation.set(0, 0, 0);
          }
        } else if (is1v1) {
          const dirWord = this.activeJunction.turnSide < 0 ? 'LEFT' : 'RIGHT';
          this._trigger1v1Crash(`Missed the ${dirWord} turn at the Police Barricade!`, this.obstacleIndex);
          return;
        } else if (!is1v1 && this.streetShieldTimer > 0) {
          // Double-tap Street Shield shatters cleanly through the barricade!
          this.streetShieldTimer = 0;
          if (this.shieldAuraMesh) this.shieldAuraMesh.visible = false;
          this.invincibleTimer = 1.75;
          this.sfx.playShieldShatter();
          this._triggerShake(0.36, 0.42);
          this._spawnCrashScatter(new THREE.Vector3(this.playerX, 1.2, 0), 0x19e07e, 28);
          this.scene.remove(this.activeJunction.mesh);
          this.activeJunction = null;
          this.ui.updateShieldHUD?.(this.store?.data?.streetShields || 0, 0, 1);
          if (this.role === 'police' && this.suspectGroup) {
            this.suspectGroup.visible = true;
            this.suspectGroup.rotation.set(0, 0, 0);
          }
        } else if (this._tryExtraLifeRevive()) {
          this.scene.remove(this.activeJunction.mesh);
          this.activeJunction = null;
          if (this.role === 'police' && this.suspectGroup) {
            this.suspectGroup.visible = true;
            this.suspectGroup.rotation.set(0, 0, 0);
          }
        } else {
          const dirWord = this.activeJunction.turnSide < 0 ? 'LEFT' : 'RIGHT';
          const msg =
            this.role === 'police'
              ? `Missed the ${dirWord} turn at the Police Barricade — suspect escaped down the side street!`
              : 'Cornered at the Police T-Junction Blockade! Swipe to turn!';
          this._gameOver(msg);
          return;
        }
      }

      if (this.activeJunction && this.activeJunction.z > 22) {
        this.scene.remove(this.activeJunction.mesh);
        this.activeJunction = null;
        if (!is1v1 && this.role === 'police' && this.suspectGroup) {
          this.suspectGroup.visible = true;
          this.suspectGroup.rotation.set(0, 0, 0);
        }
      }
    }

    // 7. Distance-based wave spawning (strictly identical gap in 1v1; guaranteed >18u jump-landing clearance!)
    // Because speed surges from 17.2 (Heat 1) to 49.5 (Heat 5), time-between-waves drops from ~1.45s to ~0.38s!
    this.distSinceLastWave += dz;
    const heatGaps = [25.5, 22.8, 21.0, 20.0, 19.6];
    let minWaveGap = heatGaps[Math.min(4, Math.max(0, this.heatLevel - 1))];
    if (this.heatLevel >= 5) {
      minWaveGap = Math.max(18.6, 19.6 - Math.max(0, this.distance - 1400) * 0.0005);
    }
    if (!is1v1 && this.role === 'police' && this.heatLevel <= 3) {
      minWaveGap -= 0.7;
    }
    if (this.distSinceLastWave >= minWaveGap) {
      this.distSinceLastWave = 0;
      this._spawnWave();
    }

    // 8. Check obstacle collisions, near-misses & cleanup (positions already advanced at Step 1.5!)
    const playerHalfX = this.activePerk === 'gle' ? 0.92 : 0.38;
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];

      // Collision check (skip ramps & skip buses when safely on/stepping onto their roof or flying in Private Jet!)
      if (!o.hit && o.kind !== 'ramp' && !isFlying && Math.abs(o.z) < o.halfZ + 0.34) {
        const dx = Math.abs(o.mesh.position.x - this.playerX);
        if (dx < o.halfX + playerHalfX) {
          const clearedByJump = o.jumpable && this.playerY > 1.05;
          const clearedBySlide = o.slideable && this.isSliding;
          const safelyOnRoof =
            o.roofTop &&
            (this.playerY >= o.height - 0.95 ||
              (this.onRamp && this.playerY >= o.height * 0.45) ||
              this.rampGraceTimer > 0);
          if (!clearedByJump && !clearedBySlide && !safelyOnRoof) {
            this._handleObstacleHit(o);
            if (this.state !== 'PLAYING') return;
          }
        }
      }

      // NEAR-MISS OBSTACLE DETECTOR -> Sharp Doppler whoosh + Subway-style +₦25 Near-Miss Bonus!
      if (!o.hit && !o.nearMissed && o.kind !== 'ramp' && !isFlying && o.z > 0.45 && o.z < 3.2) {
        const dx = Math.abs(o.mesh.position.x - this.playerX);
        if (dx < o.halfX + 1.55 && this.playerY < o.height - 0.2) {
          o.nearMissed = true;
          const pan = o.mesh.position.x > this.playerX ? 0.65 : -0.65;
          this.sfx.playNearMiss(pan);
          const nmBonus = Math.round(25 * (this.bonuses?.nairaMult || 1) * (this.mult2xTimer > 0 ? 2 : 1));
          this.naira += nmBonus;
          this.runNearMisses++;
          this.ui.showNearMiss?.(nmBonus, this.runNearMisses);
        }
      }

      if (o.z > 16) {
        this.scene.remove(o.mesh);
        this.obstacles.splice(i, 1);
      }
    }

    // 9. Update pickups (in Police Mode, BOTH the fleeing AI Thief and the Policeman contest road perks!)
    const suspectZPos = -this.suspectDist;
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.z += dz;
      p.mesh.position.z = p.z;
      p.mesh.rotation.y += dt * 3.4;

      // SUBWAY SURFERS NAIRA MAGNET: Vacuums coins & notes across ALL 3 lanes straight to the runner!
      if (this.magnetTimer > 0 && !p.collected && (p.type === 'coin' || p.type === 'note') && p.z > -26 && p.z < 2.2) {
        const pull = Math.min(1, dt * 13.5);
        p.x = THREE.MathUtils.lerp(p.x, this.playerX, pull);
        p.y = THREE.MathUtils.lerp(p.y ?? 1.1, this.playerY + 1.05, pull);
        p.z = THREE.MathUtils.lerp(p.z, 0, pull * 0.85);
        p.mesh.position.set(p.x, p.y, p.z);
      }

      // AI Thief steals road vehicle/food perks in Solo Police mode only (NEVER steals Batons, Letters or Utility Power-Ups!)
      if (
        !is1v1 &&
        this.role === 'police' &&
        !p.collected &&
        p.type !== 'coin' &&
        p.type !== 'note' &&
        p.type !== 'baton' &&
        p.type !== 'letter' &&
        p.type !== 'magnet' &&
        p.type !== 'sneakers' &&
        p.type !== 'multiplier' &&
        Math.abs(p.z - suspectZPos) < 1.65 &&
        Math.abs(p.x - this.suspectX) < 1.38 &&
        Math.abs((p.y ?? 1.1) - (this.suspectY + 1.0)) < 2.2
      ) {
        p.collected = true;
        this.scene.remove(p.mesh);
        this.pickups.splice(i, 1);
        this._activateSuspectPerk(p.type);
        continue;
      }

      const dy = Math.abs((p.y ?? 1.1) - (this.playerY + 1.0));
      const magnetExtra = this.magnetTimer > 0 && (p.type === 'coin' || p.type === 'note') ? 1.1 : 0;
      const pickupRadiusX = 1.25 + (this.bonuses?.magnetBonus || 0) + magnetExtra;
      if (!p.collected && Math.abs(p.z) < 1.35 + (this.bonuses?.magnetBonus || 0) * 0.5 + magnetExtra * 0.6 && Math.abs(p.x - this.playerX) < pickupRadiusX && dy < 1.75) {
        p.collected = true;
        this.scene.remove(p.mesh);
        this.pickups.splice(i, 1);

        if (p.type === 'coin' || p.type === 'note') {
          const baseVal = p.type === 'note' ? 100 : 25;
          const mult2x = this.mult2xTimer > 0 ? 2 : 1;
          const val = Math.round(baseVal * (this.bonuses?.nairaMult || 1) * mult2x);
          this.naira += val;
          this.coinCombo++;
          this.coinComboTimer = 1.2;
          this.sfx.playCoin(this.coinCombo);
        } else if (p.type === 'magnet' || p.type === 'sneakers' || p.type === 'multiplier') {
          this.runPowerups++;
          const dur = this.is1v1() ? 8.5 : this.store?.getPowerupDuration(p.type) || 9.0;
          if (p.type === 'magnet') {
            this.magnetDur = dur;
            this.magnetTimer = dur;
            this._spawnCrashScatter(new THREE.Vector3(this.playerX, this.playerY + 1.1, 0), 0x06b6d4, 16);
          } else if (p.type === 'sneakers') {
            this.sneakersDur = dur;
            this.sneakersTimer = dur;
            this._spawnCrashScatter(new THREE.Vector3(this.playerX, this.playerY + 0.5, 0), 0x22c55e, 16);
          } else {
            this.mult2xDur = dur;
            this.mult2xTimer = dur;
            this._spawnCrashScatter(new THREE.Vector3(this.playerX, this.playerY + 1.2, 0), 0xfacc15, 16);
          }
          this.sfx.playPowerupPickup(p.type);
          this.ui.updateUtilityPowerupsHUD?.({
            magnet: this.magnetTimer > 0 ? this.magnetTimer / this.magnetDur : 0,
            sneakers: this.sneakersTimer > 0 ? this.sneakersTimer / this.sneakersDur : 0,
            mult2x: this.mult2xTimer > 0 ? this.mult2xTimer / this.mult2xDur : 0,
            magnetSec: Math.ceil(this.magnetTimer),
            sneakersSec: Math.ceil(this.sneakersTimer),
            mult2xSec: Math.ceil(this.mult2xTimer),
          });
        } else if (p.type === 'letter') {
          if (this.store) {
            const res = this.store.collectNextDailyLetter(this.city.id);
            if (res.ok) {
              this.sfx.playLetterPickup(res.completed);
              this._spawnMoneyBurst(new THREE.Vector3(this.playerX, this.playerY + 1.4, 0), res.completed ? 36 : 14);
              this.ui.onDailyLetterCollected?.(res);
            }
          }
        } else if (p.type === 'baton') {
          if (this.batonAmmo < this.batonMaxAmmo) {
            this.batonAmmo++;
          } else {
            this.naira += 100;
          }
          this._spawnCrashScatter(new THREE.Vector3(this.playerX, this.playerY + 1.1, -0.3), 0x38bdf8, 12);
          this.sfx.playCoin(8);
          this.ui.updateBatonHUD?.(this.batonAmmo, this.batonCooldown, true);
        } else {
          this.runPowerups++;
          this._activatePerk(p.type);
        }
        continue;
      }

      if (p.z > 14) {
        this.scene.remove(p.mesh);
        this.pickups.splice(i, 1);
      }
    }

    // 10. Dynamic Fluid Camera Follow (exponential spring damping for silky 60/120Hz fluidity!)
    const targetFov = isFlying ? 71 : this.activePerk ? 66 : 58 + Math.max(0, this.currentSpeed - 16.8) * 0.24;
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, 1 - Math.exp(-5 * dt));
    this.camera.updateProjectionMatrix();

    this.turnCamYaw = THREE.MathUtils.lerp(this.turnCamYaw, 0, 1 - Math.exp(-5 * dt));

    let camX = this.playerX * 0.45 + Math.sin(this.turnCamYaw) * 6.5;
    let camY = isFlying ? 10.6 : 5.4 + this.playerY * 0.85;
    let camZ = isFlying ? 10.6 : this.activePerk === 'gle' ? 9.6 : 8.7;

    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      camX += (Math.random() - 0.5) * this.shakeIntensity;
      camY += (Math.random() - 0.5) * this.shakeIntensity;
    }

    this.camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 1 - Math.exp(-10 * dt));
    this.camera.lookAt(
      this.playerX * 0.35 - Math.sin(this.turnCamYaw) * 5.0,
      isFlying ? 6.2 : 1.35 + this.playerY * 0.72,
      -9.5
    );

    this.ui.updateStats(Math.floor(this.distance), this.naira, Math.floor(this.effectiveScore), activeScoreMult);
  }

  _animateThief(dt, rate, isAISuspect = false) {
    this.runCycle += dt * rate;
    const s = Math.sin(this.runCycle);

    if ((!isAISuspect && this.isSliding) || (isAISuspect && this.suspectSliding)) {
      this.thief.bodyPivot.scale.set(1, 0.52, 1);
      this.thief.bodyPivot.position.y = -0.15;
      return;
    }

    this.thief.bodyPivot.scale.set(1, 1, 1);
    const airborne = isAISuspect ? this.suspectY > 0.25 && this.suspectVy !== 0 : !this.isGrounded;
    if (airborne) {
      this.thief.bodyPivot.position.y = 0;
      this.thief.leftLeg.hip.rotation.x = -0.7;
      this.thief.rightLeg.hip.rotation.x = 0.5;
      this.thief.rightArm.shoulder.rotation.x = -1.1;
      this.thief.leftArm.shoulder.rotation.x = -0.4;
      return;
    }

    this.thief.bodyPivot.position.y = Math.abs(s) * 0.12;
    this.thief.leftLeg.hip.rotation.x = s * 0.92;
    this.thief.rightLeg.hip.rotation.x = -s * 0.92;
    this.thief.leftLeg.knee.rotation.x = Math.max(0, -s * 0.85);
    this.thief.rightLeg.knee.rotation.x = Math.max(0, s * 0.85);

    this.thief.rightArm.shoulder.rotation.x = s * 0.85;
    this.thief.leftArm.shoulder.rotation.x = -0.35 + s * 0.15;
  }

  _updateThrownBatons(dt) {
    for (let i = this.thrownBatons.length - 1; i >= 0; i--) {
      const b = this.thrownBatons[i];
      b.z -= 38 * dt;
      b.mesh.position.set(b.x, b.y, b.z);
      b.mesh.rotation.x -= dt * 22;

      if (!b.is1v1Shot && !b.resolved && this.role === 'police') {
        const suspectZ = -this.suspectDist;
        if (b.z <= suspectZ + 0.95 && b.z >= suspectZ - 1.8) {
          const dx = Math.abs(b.x - this.suspectX);
          const dy = Math.abs(b.y - (this.suspectY + 1.1));
          if (dx < 1.35 && dy < 2.0 && this.suspectPerk !== 'private_jet') {
            b.resolved = true;
            this.scene.remove(b.mesh);
            this.thrownBatons.splice(i, 1);

            if (this.suspectPerk === 'gle') {
              // Metallic bounce off GLE roof!
              this._spawnCrashScatter(new THREE.Vector3(this.suspectX, this.suspectY + 1.4, suspectZ), 0xffd13b, 16);
              this.sfx.playNearMiss(0);
              continue;
            }
            if (this.suspectPerk === 'uber' && this.suspectUberShield) {
              this.suspectUberShield = false;
              this._endSuspectPerk();
              this._spawnCrashScatter(new THREE.Vector3(this.suspectX, this.suspectY + 1.3, suspectZ), 0x38bdf8, 18);
              this.sfx.playBatonHit(false);
              continue;
            }
            if (this.suspectStumbleTimer > 0) {
              // 2ND BATON HIT WHILE STUMBLING -> INSTANT ARREST!
              this.sfx.playBatonHit(true);
              this._onSuspectArrested(true);
              return;
            }
            // 1ST BATON HIT -> STUMBLE STATE (4.6s) + shrink chase gap!
            this.suspectStumbleTimer = 4.6;
            this.suspectStumbleCount = 1;
            this.suspectDist = Math.max(2.3, this.suspectDist - 2.8);
            this._triggerShake(0.22, 0.24);
            this._spawnCrashScatter(new THREE.Vector3(this.suspectX, this.suspectY + 1.25, suspectZ), 0x38bdf8, 22);
            this.sfx.playBatonHit(false);
            this.sfx.playVoice(this.city.voices.chaseCatch, false, 0);
            continue;
          }
        }
      }

      if (b.z < -26) {
        this.scene.remove(b.mesh);
        this.thrownBatons.splice(i, 1);
      }
    }
  }

  _updateIncomingBaton(dt, isFlying) {
    if (!this.incomingBaton) return;
    const inc = this.incomingBaton;
    inc.timeLeft -= dt;
    const progress = THREE.MathUtils.clamp(1 - inc.timeLeft / inc.totalTime, 0, 1);
    if (inc.mesh) {
      inc.mesh.position.set(LANE_X[inc.lane], 1.25, THREE.MathUtils.lerp(7.6, -0.4, progress));
      inc.mesh.rotation.x -= dt * 24;
    }

    if (inc.timeLeft <= 0) {
      if (inc.mesh) this.scene.remove(inc.mesh);
      this.incomingBaton = null;
      this.ui.showBatonWarning?.(-1, 0);

      // Protected by Private Jet or GLE -> Blocked/Dodged cleanly!
      if (isFlying || this.activePerk === 'gle') {
        if (this.activePerk === 'gle') {
          this._spawnCrashScatter(new THREE.Vector3(this.playerX, 1.4, 0), 0xffd13b, 16);
        }
        this.sfx.playBatonDodge();
        this.ui.on1v1BatonResult?.({ result: 'blocked', lane: inc.lane });
        return;
      }

      // Reflex Counterplay: Swiped out of the targeted lane OR jumped high over it -> DODGED!
      const inTargetLane = Math.abs(this.playerX - LANE_X[inc.lane]) < 1.25;
      const jumpedOver = this.playerY > 1.2;
      if (!inTargetLane || jumpedOver) {
        this.sfx.playBatonDodge();
        this.ui.on1v1BatonResult?.({ result: 'dodged', lane: inc.lane });
        return;
      }

      // Uber Shield absorbs 1 baton hit cleanly!
      if (this.activePerk === 'uber' && this.uberShield) {
        this.uberShield = false;
        this._endPerk();
        this._spawnCrashScatter(new THREE.Vector3(this.playerX, 1.3, 0), 0x38bdf8, 18);
        this.sfx.playBatonHit(false);
        this.ui.on1v1BatonResult?.({ result: 'blocked', lane: inc.lane });
        return;
      }

      // DIRECT BATON HIT ON THIEF!
      if (this.thiefStumbleTimer > 0) {
        // ALREADY STUMBLING -> DOUBLE-STRIKE ARREST!
        this.sfx.playBatonHit(true);
        this.ui.on1v1BatonResult?.({ result: 'arrested', lane: inc.lane });
        this._trigger1v1Crash('Caught by a double Police baton strike!', this.obstacleIndex);
      } else {
        // 1ST BATON HIT -> 4.6s STUMBLE!
        this.thiefStumbleTimer = 4.6;
        this.sfx.playBatonHit(false);
        this._triggerShake(0.32, 0.36);
        this._spawnCrashScatter(new THREE.Vector3(this.playerX, this.playerY + 1.25, 0), 0x38bdf8, 22);
        this.ui.on1v1BatonResult?.({ result: 'stumbled', lane: inc.lane });
      }
    }
  }

  _animatePolice(dt, rate) {
    this.policeCycle += dt * rate;
    const s = Math.sin(this.policeCycle);
    this.police.bodyPivot.position.y = Math.abs(s) * 0.12;
    this.police.leftLeg.hip.rotation.x = s * 0.95;
    this.police.rightLeg.hip.rotation.x = -s * 0.95;
    this.police.leftLeg.knee.rotation.x = Math.max(0, -s * 0.85);
    this.police.rightLeg.knee.rotation.x = Math.max(0, s * 0.85);
    this.police.leftArm.shoulder.rotation.x = -s * 0.85;
    this.police.rightArm.shoulder.rotation.x =
      this.batonThrowAnimTimer > 0
        ? -2.85 + (0.28 - this.batonThrowAnimTimer) * 7.5
        : -1.75 + Math.sin(this.policeCycle * 1.1) * 0.48;
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.vy += pt.gravity * dt;
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y += pt.vy * dt;
      pt.mesh.position.z += pt.vz * dt;
      pt.mesh.rotation.x += pt.rotSpeed * dt;
      pt.mesh.rotation.y += pt.rotSpeed * 0.7 * dt;
      if (pt.grow) {
        pt.mesh.scale.multiplyScalar(1 + dt * 2.5);
      }
      if (pt.life <= 0) {
        this.scene.remove(pt.mesh);
        this.particles.splice(i, 1);
      }
    }
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);
    this.elapsed += dt;

    // Automatic dynamic-FPS safeguard: steps down ultra-high DPR cleanly if a budget phone dips under ~32 FPS for 3s!
    if (this.state === 'PLAYING' && !this._dprDowngraded && this.renderer.getPixelRatio() > 1.55) {
      if (rawDt > 0.032) {
        this._slowFrameAccum += rawDt;
        if (this._slowFrameAccum >= 3.0) {
          this._dprDowngraded = true;
          this.renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
          this.composer.setSize(window.innerWidth, window.innerHeight);
        }
      } else {
        this._slowFrameAccum = Math.max(0, this._slowFrameAccum - rawDt * 0.5);
      }
    }

    if (this.state === 'IDLE') {
      const t = this.elapsed * 2;
      const isPortrait = this.camera.aspect < 0.75;
      if (this.previewVehicleMode) {
        this.vehicleMeshes.gle.rotation.y += dt * 0.55;
        const targetPos = isPortrait
          ? new THREE.Vector3(2.8, 2.05, 5.45)
          : new THREE.Vector3(2.8, 2.25, 4.7);
        this.camera.position.lerp(targetPos, dt * 4);
        this.camera.lookAt(0, isPortrait ? 0.35 : 0.95, 0);
      } else {
        if (this.police.root.visible) {
          this.police.bodyPivot.position.y = Math.sin(t) * 0.03;
          this.police.rightArm.shoulder.rotation.x = -0.65 + Math.sin(t * 2.5) * 0.08;
          this.police.leftArm.shoulder.rotation.x = -0.25;
        } else {
          this.thief.bodyPivot.position.y = Math.sin(t) * 0.03;
          this.thief.rightArm.shoulder.rotation.x = -0.78 + Math.sin(t * 3) * 0.06;
          this.thief.leftArm.shoulder.rotation.x = -0.78;
        }
        // Frame the brightly-lit HD character clearly in front of the sunlit street between title plaque & command deck!
        const targetCam = isPortrait
          ? new THREE.Vector3(Math.sin(t * 0.35) * 0.28 + 0.32, 1.66, 3.92)
          : new THREE.Vector3(Math.sin(t * 0.35) * 0.38 + 0.62, 1.78, 3.55);
        this.camera.position.lerp(targetCam, dt * 4);
        this.camera.lookAt(0, isPortrait ? 0.94 : 1.06, 0);
      }
    } else if (this.state === 'INTRO') {
      this._updateIntro(dt);
    } else if (this.state === 'COUNTDOWN') {
      this._updateCountdown(dt);
    } else if (this.state === 'PLAYING') {
      this._updatePlaying(dt);
    }

    if (this.state !== 'PAUSED') {
      this._updateParticles(dt);
    }

    this.composer.render();
  }
}
