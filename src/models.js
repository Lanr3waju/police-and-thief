import * as THREE from 'three';
import {
  createBuildingFacadeTextures,
  createLaptopScreenTexture,
  createAnkaraTexture,
  createNairaNoteTexture,
  createThiefHoodieTexture,
  createNigeriaPlateTexture,
} from './textures.js';

const laptopScreenTex = createLaptopScreenTexture();
const nairaNoteTex = createNairaNoteTexture();
const thiefHoodieTex = createThiefHoodieTexture();

// Shared high-craft PBR & Physical Clearcoat Materials (enhanced by RoomEnvironment IBL!)
const MATS = {
  skinDark: new THREE.MeshStandardMaterial({ color: 0x5c3621, roughness: 0.48, metalness: 0.05 }),
  skinMid: new THREE.MeshStandardMaterial({ color: 0x73442a, roughness: 0.48, metalness: 0.05 }),
  skinDeep: new THREE.MeshStandardMaterial({ color: 0x482919, roughness: 0.5, metalness: 0.05 }),
  hairBlack: new THREE.MeshStandardMaterial({ color: 0x101114, roughness: 0.85 }),
  eyeWhite: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 }),
  eyeDark: new THREE.MeshStandardMaterial({ color: 0x140f0c, roughness: 0.15 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }),
  black: new THREE.MeshStandardMaterial({ color: 0x13151a, roughness: 0.45, metalness: 0.14 }),
  policeBlack: new THREE.MeshStandardMaterial({ color: 0x0d1018, roughness: 0.42, metalness: 0.18 }),
  policeVest: new THREE.MeshStandardMaterial({ color: 0x1b2232, roughness: 0.52, metalness: 0.14 }),
  policeReflect: new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    emissive: 0x60a5fa,
    emissiveIntensity: 0.5,
    roughness: 0.2,
    metalness: 0.8,
  }),
  policeBoot: new THREE.MeshPhysicalMaterial({
    color: 0x08090c,
    roughness: 0.2,
    metalness: 0.22,
    clearcoat: 0.7,
  }),
  sirenRed: new THREE.MeshStandardMaterial({
    color: 0xff2222,
    emissive: 0xff1111,
    emissiveIntensity: 2.6,
  }),
  sirenBlue: new THREE.MeshStandardMaterial({
    color: 0x2277ff,
    emissive: 0x1166ff,
    emissiveIntensity: 2.6,
  }),
  gold: new THREE.MeshPhysicalMaterial({
    color: 0xffd23c,
    roughness: 0.16,
    metalness: 0.94,
    clearcoat: 0.5,
  }),
  silver: new THREE.MeshStandardMaterial({ color: 0xdde3ec, roughness: 0.18, metalness: 0.9 }),
  chrome: new THREE.MeshPhysicalMaterial({
    color: 0xf5f9ff,
    roughness: 0.08,
    metalness: 0.96,
    clearcoat: 0.8,
  }),
  thiefHoodie: new THREE.MeshStandardMaterial({
    map: thiefHoodieTex,
    roughness: 0.55,
    metalness: 0.05,
  }),
  thiefHoodieSolid: new THREE.MeshStandardMaterial({ color: 0x00a859, roughness: 0.54, metalness: 0.05 }),
  thiefHoodieDark: new THREE.MeshStandardMaterial({ color: 0x00753c, roughness: 0.6 }),
  thiefPants: new THREE.MeshStandardMaterial({ color: 0x181d26, roughness: 0.62 }),
  thiefShoe: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32 }),
  thiefShoeAccent: new THREE.MeshStandardMaterial({ color: 0xffcf33, roughness: 0.3 }),
  thiefShoeRed: new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 }),
  laptopBody: new THREE.MeshPhysicalMaterial({
    color: 0xdde4ee,
    roughness: 0.18,
    metalness: 0.88,
    clearcoat: 0.5,
  }),
  laptopScreen: new THREE.MeshStandardMaterial({
    map: laptopScreenTex,
    emissive: 0x19e07e,
    emissiveMap: laptopScreenTex,
    emissiveIntensity: 1.45,
    roughness: 0.12,
  }),
  stickWood: new THREE.MeshPhysicalMaterial({
    color: 0x522e14,
    roughness: 0.35,
    metalness: 0.08,
    clearcoat: 0.4,
  }),
  danfoYellow: new THREE.MeshPhysicalMaterial({
    color: 0xf6b900,
    roughness: 0.22,
    metalness: 0.2,
    clearcoat: 0.85,
  }),
  danfoStripe: new THREE.MeshStandardMaterial({ color: 0x111215, roughness: 0.45 }),
  glassDark: new THREE.MeshPhysicalMaterial({
    color: 0x0c1724,
    roughness: 0.05,
    metalness: 0.85,
    clearcoat: 1.0,
  }),
  glassTint: new THREE.MeshPhysicalMaterial({
    color: 0x09131f,
    roughness: 0.04,
    metalness: 0.92,
    clearcoat: 1.0,
  }),
  gleBlack: new THREE.MeshPhysicalMaterial({
    color: 0x090b10,
    roughness: 0.08,
    metalness: 0.88,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  }),
  uberSilver: new THREE.MeshPhysicalMaterial({
    color: 0xedf2f8,
    roughness: 0.14,
    metalness: 0.78,
    clearcoat: 0.95,
  }),
  okadaRed: new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    roughness: 0.16,
    metalness: 0.6,
    clearcoat: 0.9,
  }),
  tire: new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.85 }),
  headlight: new THREE.MeshStandardMaterial({
    color: 0xfffce8,
    emissive: 0xfff2a6,
    emissiveIntensity: 2.3,
  }),
  taillight: new THREE.MeshStandardMaterial({
    color: 0xff2222,
    emissive: 0xff1111,
    emissiveIntensity: 2.1,
  }),
  hazardOrange: new THREE.MeshStandardMaterial({
    color: 0xff9900,
    emissive: 0xff7700,
    emissiveIntensity: 2.2,
  }),
  nairaNote: new THREE.MeshStandardMaterial({
    map: nairaNoteTex,
    emissive: 0x10b981,
    emissiveMap: nairaNoteTex,
    emissiveIntensity: 0.65,
    roughness: 0.3,
    side: THREE.DoubleSide,
  }),
  suyaMeat: new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.48 }),
  suyaSpice: new THREE.MeshStandardMaterial({
    color: 0xea580c,
    emissive: 0x9a3412,
    emissiveIntensity: 0.8,
    roughness: 0.6,
  }),
  ember: new THREE.MeshStandardMaterial({
    color: 0xff5a1f,
    emissive: 0xff3b00,
    emissiveIntensity: 2.6,
  }),
  garriYellow: new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.88 }),
  garriWhite: new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.9 }),
  plantain: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 }),
  puffpuff: new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.55 }),
  barrierYellow: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.36 }),
  barrierRed: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.36 }),
  concrete: new THREE.MeshStandardMaterial({ color: 0x8b929c, roughness: 0.86 }),
  steel: new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.42, metalness: 0.72 }),
  rustMetal: new THREE.MeshStandardMaterial({ color: 0x5c4a3f, roughness: 0.7, metalness: 0.45 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x7c5330, roughness: 0.78 }),
  leafGreen: new THREE.MeshStandardMaterial({ color: 0x1d853b, roughness: 0.6, side: THREE.DoubleSide }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x6b4c33, roughness: 0.9 }),
  wireBlack: new THREE.MeshBasicMaterial({ color: 0x111318 }),
  shadowDisc: new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  }),
};

// Cache city-specific building facade materials (created lazily per city for instant switching!)
const CITY_BUILDING_CACHE = new Map();
const ALL_BUILDING_MATS = [];

function getCityBuildingMaterials(cityConfig) {
  const key = cityConfig?.id || 'lagos';
  if (CITY_BUILDING_CACHE.has(key)) return CITY_BUILDING_CACHE.get(key);
  const count = 6;
  const mats = Array.from({ length: count }, (_, i) => {
    const { map, emissiveMap } = createBuildingFacadeTextures(i, cityConfig);
    const m = new THREE.MeshStandardMaterial({
      map,
      emissive: 0xffffff,
      emissiveMap,
      emissiveIntensity: 0.25,
      roughness: cityConfig?.modernGlass ? 0.25 : 0.82,
      metalness: cityConfig?.modernGlass ? 0.55 : 0.05,
    });
    ALL_BUILDING_MATS.push(m);
    return m;
  });
  CITY_BUILDING_CACHE.set(key, mats);
  return mats;
}

export function setBuildingEmissiveIntensity(intensity) {
  ALL_BUILDING_MATS.forEach((m) => {
    m.emissiveIntensity = intensity;
  });
}

const ANKARA_MATS = [
  ['#dc2626', '#fde047'],
  ['#2563eb', '#f97316'],
  ['#9333ea', '#38bdf8'],
  ['#059669', '#facc15'],
  ['#ea580c', '#ffffff'],
  ['#db2777', '#fef08a'],
].map(
  ([b, a]) =>
    new THREE.MeshStandardMaterial({
      map: createAnkaraTexture(b, a),
      roughness: 0.62,
    })
);

function enableShadows(obj) {
  obj.traverse((child) => {
    if (child.isMesh && child.material !== MATS.shadowDisc) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return obj;
}

function createContactShadow(radius = 0.55) {
  const disc = new THREE.Mesh(new THREE.CircleGeometry(radius, 18), MATS.shadowDisc);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.02;
  return disc;
}

function createSculptedTorsoGeometry(scaleX = 1.0, scaleZ = 0.68, height = 0.68) {
  const pts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.21, 0.02),
    new THREE.Vector2(0.22, 0.14),
    new THREE.Vector2(0.255, 0.34),
    new THREE.Vector2(0.305, 0.54),
    new THREE.Vector2(0.26, 0.64),
    new THREE.Vector2(0.11, height),
    new THREE.Vector2(0.01, height),
  ];
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.scale(scaleX, 1, scaleZ);
  geo.computeVertexNormals();
  return geo;
}

function createSculptedShoe(upperMat, soleMat, accentMat = null, isBoot = false) {
  const g = new THREE.Group();
  const h = isBoot ? 0.2 : 0.11;

  // Sculpted sneaker/boot toebox & vamp
  const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.17, 10, 18), upperMat);
  upper.rotation.x = Math.PI / 2;
  upper.scale.set(1.02, 1.0, 0.78);
  upper.position.set(0, 0.026, 0.058);
  g.add(upper);

  // Ankle collar & padded tongue
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.086, h, 16), upperMat);
  collar.position.set(0, h * 0.5, -0.02);
  g.add(collar);

  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.075, 0.03), accentMat || upperMat);
  tongue.position.set(0, 0.095, 0.04);
  tongue.rotation.x = 0.25;
  g.add(tongue);

  // Layered midsole & outsole tread
  const midsole = new THREE.Mesh(new THREE.CapsuleGeometry(0.094, 0.18, 8, 16), soleMat);
  midsole.rotation.x = Math.PI / 2;
  midsole.scale.set(1.06, 1.0, 0.38);
  midsole.position.set(0, -0.03, 0.058);
  g.add(midsole);

  const outsole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.024, 0.31), MATS.black);
  outsole.position.set(0, -0.055, 0.055);
  g.add(outsole);

  if (!isBoot) {
    // Crisp sneaker laces + side stripes + heel pull-tab
    for (let i = 0; i < 3; i++) {
      const lace = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.012, 0.018), MATS.white);
      lace.position.set(0, 0.076 - i * 0.012, 0.055 + i * 0.032);
      g.add(lace);
    }
    if (accentMat) {
      [-0.088, 0.088].forEach((x) => {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.035, 0.15), accentMat);
        stripe.position.set(x, 0.02, 0.045);
        g.add(stripe);
      });
      const tab = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.075, 0.028), accentMat);
      tab.position.set(0, 0.09, -0.096);
      g.add(tab);
    }
  } else {
    // Tactical police boot buckle strap & shin reinforcement
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.014, 8, 16), MATS.black);
    strap.rotation.x = Math.PI / 2;
    strap.position.set(0, 0.14, -0.015);
    g.add(strap);
  }
  return g;
}

/**
 * Expressive HD Stylized Head (Contoured cheekbones, bright eye catchlights, sculpted mouth, brows, nose & ears!)
 */
function createExpressiveHead(skinMat, options = {}) {
  const headGroup = new THREE.Group();

  // Contoured cranium + athletic tapered jawline
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.205, 28, 22), skinMat);
  cranium.scale.set(0.92, 1.08, 0.98);
  headGroup.add(cranium);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.15, 22, 16), skinMat);
  jaw.scale.set(0.82, 0.86, 0.92);
  jaw.position.set(0, -0.092, 0.042);
  headGroup.add(jaw);

  // Subtle sculpted cheekbones (blended smoothly into face contour)
  [-0.085, 0.085].forEach((x) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), skinMat);
    cheek.scale.set(0.9, 0.72, 0.8);
    cheek.position.set(x, -0.025, 0.132);
    headGroup.add(cheek);
  });

  // Ears (+ optional gold stud earring!)
  [-0.184, 0.184].forEach((x) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), skinMat);
    ear.scale.set(0.52, 1.15, 0.72);
    ear.position.set(x, -0.012, -0.01);
    headGroup.add(ear);

    if (options.earring && x < 0) {
      const stud = new THREE.Mesh(new THREE.OctahedronGeometry(0.018, 0), MATS.gold);
      stud.position.set(x - 0.015, -0.046, 0.0);
      headGroup.add(stud);
    }
  });

  // Sculpted nose bridge + nostrils tip
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.033, 14, 12), skinMat);
  nose.scale.set(0.92, 0.82, 1.16);
  nose.position.set(0, -0.026, 0.198);
  headGroup.add(nose);

  // Expressive Eyes (sclera + glossy iris + crisp white specular catchlight + sculpted brow!)
  [-0.068, 0.068].forEach((x) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 12), MATS.eyeWhite);
    sclera.scale.set(1.16, 0.82, 0.62);
    sclera.position.set(x, 0.032, 0.174);
    headGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 10), MATS.eyeDark);
    iris.position.set(x, 0.032, 0.194);
    headGroup.add(iris);

    // Bright eye catchlight brings character faces alive in HD!
    const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 6), MATS.eyeWhite);
    catchlight.position.set(x + 0.007, 0.039, 0.212);
    headGroup.add(catchlight);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.056, 6, 10), MATS.hairBlack);
    brow.rotation.z = Math.PI / 2 + (options.fierce ? (x < 0 ? -0.28 : 0.28) : x < 0 ? 0.08 : -0.08);
    brow.position.set(x, 0.08, 0.184);
    headGroup.add(brow);
  });

  // Mouth expression (confident runner smile vs stern police jaw)
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0x3b1f15, roughness: 0.55 });
  const mouth = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.056, 4, 8), mouthMat);
  mouth.rotation.z = Math.PI / 2 + (options.fierce ? 0 : 0.08);
  mouth.position.set(0, -0.095, 0.178);
  headGroup.add(mouth);

  // Optional stern mustache (for Nigerian policeman!)
  if (options.mustache) {
    const stache = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.102, 6, 10), MATS.hairBlack);
    stache.rotation.z = Math.PI / 2;
    stache.position.set(0, -0.068, 0.19);
    headGroup.add(stache);
  }

  return headGroup;
}

/**
 * REAL Anatomically Draped 3D Necklace / Cuban Link Chain!
 * Wraps cleanly AROUND the back of the neck, glides over both collarbones,
 * and drapes FLUSH against the hoodie chest in a sharp V-line (ZERO bag-handle loop!).
 */
function createDrapedNecklace(material, layerIdx = 0, isBeaded = false) {
  const g = new THREE.Group();
  const spread = layerIdx * 0.02;
  const drop = layerIdx * 0.068;

  // Closed 3D curve hugging neck -> collarbones -> draping cleanly OVER the upper hoodie chest in a sharp V!
  const pts = [
    new THREE.Vector3(0, 1.71, -0.105),
    new THREE.Vector3(0.112, 1.7, -0.025),
    new THREE.Vector3(0.132 + spread * 0.55, 1.65, 0.125 + layerIdx * 0.008),
    new THREE.Vector3(0.088 + spread * 0.45, 1.56 - drop * 0.42, 0.214 + layerIdx * 0.01),
    new THREE.Vector3(0, 1.46 - drop, 0.228 + layerIdx * 0.01),
    new THREE.Vector3(-(0.088 + spread * 0.45), 1.56 - drop * 0.42, 0.214 + layerIdx * 0.01),
    new THREE.Vector3(-(0.132 + spread * 0.55), 1.65, 0.125 + layerIdx * 0.008),
    new THREE.Vector3(-0.112, 1.7, -0.025),
  ];

  const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.45);

  // Smooth inner chain strand
  const coreRadius = isBeaded ? 0.008 : 0.009 + layerIdx * 0.0015;
  const core = new THREE.Mesh(new THREE.TubeGeometry(curve, 44, coreRadius, 8, true), material);
  g.add(core);

  // Individually sculpted interlocking Cuban links or royal coral beads seated cleanly along the neck/chest!
  const count = isBeaded ? 24 : 30;
  const linkGeo = isBeaded
    ? new THREE.SphereGeometry(0.017, 10, 8)
    : new THREE.BoxGeometry(0.022, 0.011, 0.015);
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < count; i++) {
    const t = i / count;
    const pos = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    const link = new THREE.Mesh(linkGeo, material);
    link.position.copy(pos);
    if (!isBeaded) {
      const m = new THREE.Matrix4().lookAt(pos, pos.clone().add(tangent), up);
      link.quaternion.setFromRotationMatrix(m);
      link.rotateZ(i % 2 === 0 ? 0.35 : -0.35);
    }
    g.add(link);
  }

  return g;
}

export function makeSignTexture(text, bg = '#0f6a3b', fg = '#ffffff', subtext = '') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = fg;
  ctx.lineWidth = 18;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

  ctx.fillStyle = fg;
  ctx.font = 'bold 84px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, subtext ? 118 : 164);

  if (subtext) {
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(subtext, canvas.width / 2, 232);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 16;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * NEXT-LEVEL SCULPTED 3D Thief (Supports Shop Outfits, Jewelry, Sneakers & Glowing Laptop!)
 */
export function createThiefCharacter(cosmetics = null) {
  const char = cosmetics?.thiefChar || null;
  const outfit = cosmetics?.outfit || null;
  const jewelry = cosmetics?.jewelry || {
    id: 'classic_gold',
    style: 'single',
    primaryColor: 0xffd23c,
    gemColor: null,
    shades: false,
  };
  const sneaker = cosmetics?.sneaker || null;

  // Use character's iconic jersey/stage/Agbada colors for distinct characters, or equipped Shop outfit for Tunde "234"!
  const useCharFit = Boolean(char && char.outfitMode && char.outfitMode !== 'custom');
  const fitSource = useCharFit ? char : outfit;
  const jerseyNum = char?.jerseyNum || '234';
  const skinMat = char?.skin
    ? new THREE.MeshStandardMaterial({ color: char.skin, roughness: 0.48, metalness: 0.05 })
    : MATS.skinDark;

  const hoodieMat = fitSource
    ? new THREE.MeshStandardMaterial({
        map: createThiefHoodieTexture(fitSource, jerseyNum),
        roughness: char?.outfitMode === 'agbada' ? 0.38 : 0.52,
        metalness: (outfit?.price || 0) >= 200000 || char?.outfitMode === 'agbada' ? 0.25 : 0.06,
      })
    : MATS.thiefHoodie;
  const hoodieSolidMat = fitSource
    ? new THREE.MeshStandardMaterial({
        color: fitSource.hoodieHex || fitSource.primaryHex || '#00a859',
        roughness: 0.5,
        metalness: (outfit?.price || 0) >= 200000 ? 0.35 : 0.06,
      })
    : MATS.thiefHoodieSolid;
  const hoodieDarkMat = fitSource
    ? new THREE.MeshStandardMaterial({ color: fitSource.darkHex || '#00753c', roughness: 0.58 })
    : MATS.thiefHoodieDark;
  const pantsMat = fitSource
    ? new THREE.MeshStandardMaterial({ color: fitSource.pantsHex ?? 0x181d26, roughness: 0.6 })
    : MATS.thiefPants;
  const shoeUpperMat = sneaker
    ? new THREE.MeshStandardMaterial({
        color: sneaker.upper,
        roughness: sneaker.metallic ? 0.18 : 0.32,
        metalness: sneaker.metallic ? 0.85 : 0.08,
      })
    : MATS.thiefShoe;
  const shoeSoleMat = sneaker
    ? new THREE.MeshStandardMaterial({
        color: sneaker.sole,
        emissive: sneaker.price >= 170000 ? sneaker.sole : 0x000000,
        emissiveIntensity: sneaker.price >= 170000 ? 0.55 : 0,
        roughness: 0.28,
      })
    : MATS.thiefShoeAccent;
  const shoeAccentMat = sneaker
    ? new THREE.MeshStandardMaterial({ color: sneaker.accent, roughness: 0.32 })
    : MATS.thiefShoeRed;

  const primaryJewelMat = new THREE.MeshPhysicalMaterial({
    color: jewelry.primaryColor ?? 0xffd23c,
    emissive: jewelry.style === 'stone' || jewelry.style === 'infinity' ? (jewelry.primaryColor ?? 0xffd23c) : 0x000000,
    emissiveIntensity: jewelry.style === 'stone' || jewelry.style === 'infinity' ? 0.45 : 0,
    roughness: 0.12,
    metalness: 0.94,
    clearcoat: 0.9,
  });
  const gemMat = new THREE.MeshPhysicalMaterial({
    color: jewelry.gemColor ?? 0x38bdf8,
    emissive: jewelry.gemColor ?? 0x38bdf8,
    emissiveIntensity: 1.5,
    roughness: 0.05,
    metalness: 0.3,
    clearcoat: 1.0,
  });
  const coralMat = new THREE.MeshPhysicalMaterial({
    color: jewelry.primaryColor ?? 0xc81e1e,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.85,
  });

  const root = new THREE.Group();
  root.add(createContactShadow(0.58));

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 14), pantsMat);
  pelvis.scale.set(1.06, 0.72, 0.78);
  pelvis.position.y = 0.94;
  bodyPivot.add(pelvis);

  const torsoScaleX = char?.slim ? 0.92 : char?.outfitMode === 'agbada' ? 1.18 : 1.05;
  const torso = new THREE.Mesh(createSculptedTorsoGeometry(torsoScaleX, 0.69, 0.69), hoodieMat);
  torso.position.y = 1.02;
  bodyPivot.add(torso);

  // Character-specific outfit geometry flourishes (Agbada flowing wings, Stage fur collar, Footballer kit vs Street Hoodie!)
  if (char?.outfitMode === 'agbada') {
    // Flowing Royal Embroidered Nigerian Agbada Cape & Gold Chest Placket!
    const robeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 });
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.62, 18), robeMat);
    skirt.scale.set(1.15, 1, 0.72);
    skirt.position.set(0, 0.98, 0);
    bodyPivot.add(skirt);
    [-0.31, 0.31].forEach((sx) => {
      const drape = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.44, 10, 16), robeMat);
      drape.scale.set(1.02, 1.0, 0.82);
      drape.position.set(sx, 1.36, -0.01);
      drape.rotation.z = sx > 0 ? -0.22 : 0.22;
      bodyPivot.add(drape);
    });
    const embroidery = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.04, 0.4, 8), MATS.gold);
    embroidery.scale.set(1.0, 1.0, 0.25);
    embroidery.position.set(0, 1.41, 0.212);
    bodyPivot.add(embroidery);
  } else if (char?.outfitMode === 'stage_vest') {
    // Afro-Giant / Dancehall Don Fur-Trimmed Open Stage Collar!
    const furMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92 });
    const furCollar = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.068, 10, 22), furMat);
    furCollar.rotation.x = Math.PI / 2 + 0.22;
    furCollar.position.set(0, 1.66, -0.02);
    bodyPivot.add(furCollar);
  } else if (char?.outfitMode !== 'jersey') {
    // Hoodie ribbed waist hem, kangaroo pocket, hood collar & drawstrings
    const waistHem = new THREE.Mesh(new THREE.TorusGeometry(0.228, 0.036, 10, 24), hoodieDarkMat);
    waistHem.rotation.x = Math.PI / 2;
    waistHem.scale.set(1.06, 0.72, 1);
    waistHem.position.y = 1.05;
    bodyPivot.add(waistHem);

    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.16, 0.05), hoodieDarkMat);
    pouch.position.set(0, 1.18, 0.17);
    bodyPivot.add(pouch);

    const hoodCollar = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.044, 14, 26), hoodieDarkMat);
    hoodCollar.rotation.x = Math.PI / 2 + 0.25;
    hoodCollar.position.set(0, 1.67, -0.04);
    bodyPivot.add(hoodCollar);

    const backHood = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 14), hoodieDarkMat);
    backHood.scale.set(1.12, 0.72, 0.68);
    backHood.position.set(0, 1.61, -0.175);
    bodyPivot.add(backHood);

    [-0.052, 0.052].forEach((x) => {
      const string = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.21, 8), MATS.white);
      string.position.set(x, 1.53, 0.188);
      string.rotation.x = -0.14;
      bodyPivot.add(string);

      const aglet = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.025, 8), MATS.gold);
      aglet.position.set(x, 1.425, 0.202);
      bodyPivot.add(aglet);
    });
  } else {
    // Crisp athletic V-neck jersey collar trim for Striker / Winger / Playmaker!
    const jCollar = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.026, 10, 20), hoodieDarkMat);
    jCollar.rotation.x = Math.PI / 2 + 0.2;
    jCollar.position.set(0, 1.68, -0.01);
    bodyPivot.add(jCollar);
  }

  // REAL Anatomically Draped Jewelry & Infinity Stone Ice (wraps around neck & hugs chest flush!)
  const jStyle = jewelry.style || 'single';
  if (jStyle === 'coral') {
    bodyPivot.add(createDrapedNecklace(coralMat, 0, true));
    bodyPivot.add(createDrapedNecklace(coralMat, 1, true));
    if (jewelry.gemColor) {
      const med = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.016, 16), MATS.gold);
      med.rotation.x = Math.PI / 2 - 0.16;
      med.position.set(0, 1.38, 0.214);
      bodyPivot.add(med);
    }
  } else {
    const layers = jStyle === 'single' ? 1 : jStyle === 'double' ? 2 : 3;
    for (let l = 0; l < layers; l++) {
      bodyPivot.add(createDrapedNecklace(primaryJewelMat, l, false));
    }

    if (jStyle === 'infinity') {
      // ALL 6 GLOWING INFINITY STONES set flush along the lowest chain V-drape!
      const stoneColors = [0xa855f7, 0x3b82f6, 0xef4444, 0xf97316, 0x10b981, 0xfacc15];
      stoneColors.forEach((hex, idx) => {
        const u = (idx - 2.5) / 2.5; // -1 .. +1
        const sMat = new THREE.MeshPhysicalMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 1.9,
          roughness: 0.08,
          clearcoat: 1.0,
        });
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.026, 0), sMat);
        gem.scale.set(1.0, 1.15, 0.55);
        gem.position.set(u * 0.11, 1.34 + Math.abs(u) * 0.11, 0.218 - Math.abs(u) * 0.028);
        bodyPivot.add(gem);
      });
    } else if (jStyle === 'stone' || jewelry.gemColor) {
      // Flush flat-set VVS diamond / Infinity Stone medallion at the chain V-apex!
      const dropY = (layers - 1) * 0.068;
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.012, 16), primaryJewelMat);
      bezel.rotation.x = Math.PI / 2 - 0.16;
      bezel.position.set(0, 1.44 - dropY, 0.212 + (layers - 1) * 0.008);
      bodyPivot.add(bezel);

      const size = jStyle === 'stone' ? 0.038 : 0.028;
      const pendant = new THREE.Mesh(new THREE.OctahedronGeometry(size, 0), gemMat);
      pendant.scale.set(1.0, 1.15, 0.48);
      pendant.position.set(0, 1.44 - dropY, 0.22 + (layers - 1) * 0.008);
      bodyPivot.add(pendant);
    } else {
      // Subtle flush gold medallion charm on the classic single chain
      const charm = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.01, 16), primaryJewelMat);
      charm.rotation.x = Math.PI / 2 - 0.12;
      charm.position.set(0, 1.445, 0.232);
      bodyPivot.add(charm);
    }
  }

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.09, 0.16, 16), skinMat);
  neck.position.y = 1.74;
  bodyPivot.add(neck);

  const headGroup = createExpressiveHead(skinMat, { earring: true });
  headGroup.position.y = 1.97;
  bodyPivot.add(headGroup);

  // Character-specific facial features (Beard, Gold Hoops, Iconic Carbon Striker Face Mask, Shades!)
  if (char?.beard) {
    const beard = new THREE.Mesh(
      new THREE.SphereGeometry(0.158, 16, 12, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52),
      MATS.hairBlack
    );
    beard.scale.set(0.92, 0.88, 0.96);
    beard.position.set(0, -0.055, 0.045);
    headGroup.add(beard);
  }

  if (char?.hoops) {
    [-0.195, 0.195].forEach((x) => {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.009, 8, 18), MATS.gold);
      hoop.rotation.y = Math.PI / 2;
      hoop.position.set(x, -0.085, 0.0);
      headGroup.add(hoop);
    });
  }

  if (char?.faceMask) {
    // ICONIC SUPER STRIKER DARK CARBON PROTECTIVE FACE MASK!
    const maskMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f1218,
      roughness: 0.22,
      metalness: 0.65,
      clearcoat: 0.8,
    });
    const maskBridge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.205, 0.205, 0.1, 18, 1, true, -0.95, 1.9),
      maskMat
    );
    maskBridge.position.set(0, 0.025, 0.022);
    headGroup.add(maskBridge);
    // Crisp eye cutouts rimmed in subtle dark carbon
    [-0.07, 0.07].forEach((ex) => {
      const eyeRim = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.01, 8, 16), maskMat);
      eyeRim.position.set(ex, 0.032, 0.198);
      headGroup.add(eyeRim);
    });
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.204, 0.01, 6, 20), MATS.black);
    strap.rotation.x = Math.PI / 2;
    strap.position.set(0, 0.03, 0);
    headGroup.add(strap);
  }

  if (jStyle === 'double' || jStyle === 'triple' || jStyle === 'stone' || jStyle === 'infinity') {
    [-0.19, 0.19].forEach((x) => {
      const stud = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.022, 0),
        jewelry.gemColor ? gemMat : primaryJewelMat
      );
      stud.position.set(x, -0.046, 0.01);
      headGroup.add(stud);
    });
  }

  if (jewelry.shades || char?.shades) {
    const shadeMat = char?.neonVisor
      ? new THREE.MeshStandardMaterial({
          color: char.neonVisor,
          emissive: char.neonVisor,
          emissiveIntensity: 1.4,
          roughness: 0.1,
        })
      : char?.shades && !jewelry.shades
      ? MATS.glassTint
      : primaryJewelMat;
    const shades = new THREE.Mesh(
      new THREE.CylinderGeometry(0.194, 0.194, 0.072, 18, 1, true, -0.85, 1.7),
      shadeMat
    );
    shades.position.set(0, 0.034, 0.032);
    headGroup.add(shades);
  }

  // DISTINCTIVE 3D HAIRSTYLE / HEADGEAR FOR ALL 10 PLAYABLE CHARACTERS!
  const hStyle = char?.hairStyle || 'afro_twists';
  const hairMat =
    char?.hairColor && char.hairColor !== 0x101114
      ? new THREE.MeshStandardMaterial({ color: char.hairColor, roughness: 0.72 })
      : MATS.hairBlack;

  if (hStyle === 'bucket_hat') {
    // Designer Lagos Soundboy Bucket Hat!
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 });
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.215, 0.16, 20), hatMat);
    crown.position.set(0, 0.16, 0);
    headGroup.add(crown);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.315, 0.04, 22), hatMat);
    brim.position.set(0, 0.095, 0);
    brim.rotation.x = 0.08;
    headGroup.add(brim);
    const hatBand = new THREE.Mesh(new THREE.TorusGeometry(0.212, 0.014, 8, 20), MATS.gold);
    hatBand.rotation.x = Math.PI / 2;
    hatBand.position.y = 0.115;
    headGroup.add(hatBand);
  } else if (hStyle === 'fila_cap') {
    // Tall Royal Embroidered Nigerian Fila Cap (Chief Alhaji Boss!)
    const filaMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const fila = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.21, 0.24, 20), filaMat);
    fila.position.set(0, 0.2, -0.01);
    fila.rotation.z = -0.14;
    headGroup.add(fila);
    const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.018, 8, 20), MATS.gold);
    goldTrim.rotation.x = Math.PI / 2;
    goldTrim.position.set(0, 0.12, 0);
    headGroup.add(goldTrim);
  } else if (hStyle === 'long_locs' || hStyle === 'locs_gold' || hStyle === 'box_braids') {
    // Flowing Dreadlocks (Afro-Giant / Black Star 7) or Waist-Length Gold-Beaded Box Braids (Afro-Queen!)
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.206, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.48),
      MATS.hairBlack
    );
    cap.position.set(0, 0.05, -0.01);
    headGroup.add(cap);

    const strandCount = hStyle === 'box_braids' ? 14 : 12;
    const strandLen = hStyle === 'box_braids' ? 0.46 : hStyle === 'long_locs' ? 0.36 : 0.24;
    for (let i = 0; i < strandCount; i++) {
      const ang = -Math.PI * 0.85 + (i / (strandCount - 1)) * Math.PI * 1.7;
      const sx = Math.sin(ang) * 0.185;
      const sz = -Math.cos(ang) * 0.185;
      const loc = new THREE.Mesh(
        new THREE.CapsuleGeometry(hStyle === 'box_braids' ? 0.022 : 0.028, strandLen, 6, 8),
        MATS.hairBlack
      );
      loc.position.set(sx * 1.1, 0.1 - strandLen * 0.42, sz * 1.08);
      loc.rotation.z = -sx * 1.1;
      loc.rotation.x = sz * 0.6;
      headGroup.add(loc);
      if (hStyle === 'locs_gold' || hStyle === 'box_braids') {
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.032, 8), MATS.gold);
        cuff.position.set(sx * 1.18, 0.1 - strandLen * 0.82, sz * 1.12);
        headGroup.add(cuff);
      }
    }
  } else if (hStyle === 'blonde_fade' || hStyle === 'blonde_mohawk') {
    // Bleached Golden-Blonde Tapered Fade (Masked 9) or Bold Dancehall Crown Mohawk!
    const topH = hStyle === 'blonde_mohawk' ? 0.14 : 0.075;
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(hStyle === 'blonde_mohawk' ? 0.13 : 0.28, topH, 0.3),
      hairMat
    );
    crown.position.set(0, 0.19 + topH * 0.35, -0.01);
    headGroup.add(crown);
    const fadeSides = new THREE.Mesh(
      new THREE.SphereGeometry(0.203, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.44),
      MATS.hairBlack
    );
    fadeSides.scale.set(0.95, 1.06, 1.0);
    fadeSides.position.set(0, 0.055, -0.008);
    headGroup.add(fadeSides);
  } else if (hStyle === 'headphones') {
    // DJ Spin: Hair Fade + Glowing Cyan Over-Ear DJ Headphones!
    const fade = new THREE.Mesh(
      new THREE.SphereGeometry(0.204, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.44),
      MATS.hairBlack
    );
    fade.position.set(0, 0.055, -0.008);
    headGroup.add(fade);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.022, 8, 22, Math.PI), MATS.black);
    arch.position.set(0, 0.04, 0);
    headGroup.add(arch);
    const glowRingMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.8,
    });
    [-0.225, 0.225].forEach((hx) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.048, 16), MATS.black);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(hx, 0.01, 0);
      headGroup.add(cup);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.01, 6, 16), glowRingMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(hx + (hx > 0 ? 0.026 : -0.026), 0.01, 0);
      headGroup.add(ring);
    });
  } else if (hStyle === 'headband') {
    // El Maestro Playmaker: Sleek hair + white-gold athletic headband!
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.206, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.48),
      hairMat
    );
    hair.position.set(0, 0.058, -0.01);
    headGroup.add(hair);
    const hb = new THREE.Mesh(new THREE.TorusGeometry(0.198, 0.022, 8, 22), MATS.white);
    hb.rotation.x = Math.PI / 2 + 0.14;
    hb.position.set(0, 0.11, 0);
    headGroup.add(hb);
  } else {
    // Classic Tunde "234": Sculpted Lagos Tapered Afro-Fade + Textured Hair Twists on Crown!
    const fadeBase = new THREE.Mesh(
      new THREE.SphereGeometry(0.204, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.44),
      MATS.hairBlack
    );
    fadeBase.scale.set(0.95, 1.08, 1.01);
    fadeBase.position.set(0, 0.055, -0.008);
    headGroup.add(fadeBase);

    const twistOffsets = [
      [0, 0.23, 0.04],
      [-0.075, 0.22, 0.05],
      [0.075, 0.22, 0.05],
      [-0.12, 0.195, -0.01],
      [0.12, 0.195, -0.01],
      [-0.06, 0.235, -0.055],
      [0.06, 0.235, -0.055],
      [0, 0.225, -0.115],
    ];
    twistOffsets.forEach(([tx, ty, tz]) => {
      const twist = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), MATS.hairBlack);
      twist.scale.set(1.05, 0.78, 1.05);
      twist.position.set(tx, ty, tz);
      headGroup.add(twist);
    });
  }

  function buildArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * (char?.slim ? 0.29 : 0.315), 1.58, 0);
    bodyPivot.add(shoulder);

    const sleeveless = char?.outfitMode === 'stage_vest';
    const sleeveMat = sleeveless ? skinMat : hoodieSolidMat;

    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.106, 16, 12), sleeveMat);
    shoulder.add(deltoid);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.24, 8, 14), sleeveMat);
    upperArm.position.y = -0.15;
    shoulder.add(upperArm);

    if (!sleeveless) {
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.018, 8, 14), MATS.white);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.27;
      shoulder.add(cuff);
    }

    const elbow = new THREE.Group();
    elbow.position.y = -0.31;
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.23, 8, 14), skinMat);
    forearm.position.y = -0.14;
    elbow.add(forearm);

    if (side === -1) {
      const watchMat = jStyle === 'coral' ? coralMat : primaryJewelMat;
      const watch = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 8, 16), watchMat);
      watch.rotation.x = Math.PI / 2;
      watch.position.y = -0.25;
      elbow.add(watch);
      if (jStyle === 'stone' || jStyle === 'infinity') {
        const wGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), gemMat);
        wGem.position.set(0, -0.25, 0.078);
        elbow.add(wGem);
      }
    }

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.074, 12, 12), skinMat);
    hand.scale.set(0.86, 1.12, 0.86);
    hand.position.y = -0.3;
    elbow.add(hand);

    return { shoulder, elbow, hand };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Athletic Joggers + Equipped Shop Sneakers!
  function buildLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.135, 0.88, 0);
    bodyPivot.add(hip);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.106, 0.3, 8, 14), pantsMat);
    thigh.position.y = -0.21;
    hip.add(thigh);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.32, 0.04), MATS.white);
    stripe.position.set(side * 0.098, -0.21, 0);
    hip.add(stripe);

    const knee = new THREE.Group();
    knee.position.y = -0.43;
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.28, 8, 14), pantsMat);
    shin.position.y = -0.19;
    knee.add(shin);

    const shoe = createSculptedShoe(shoeUpperMat, shoeSoleMat, shoeAccentMat, false);
    shoe.position.set(0, -0.39, 0.02);
    knee.add(shoe);

    return { hip, knee };
  }

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Signature Character Handheld Prop (Glowing Laptop / Football / Gold Stage Mic / 24K VIP Briefcase!)
  const laptop = new THREE.Group();
  const lidPivot = new THREE.Group();
  const propKind = char?.prop || 'laptop';

  if (propKind === 'football') {
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.19, 1), MATS.white);
    laptop.add(ball);
    const panel = new THREE.Mesh(new THREE.DodecahedronGeometry(0.194, 0), MATS.gold);
    panel.scale.set(0.65, 0.65, 0.65);
    laptop.add(panel);
    laptop.add(lidPivot);
  } else if (propKind === 'mic') {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.28, 12), MATS.black);
    laptop.add(handle);
    const grille = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), MATS.gold);
    grille.position.y = 0.17;
    laptop.add(grille);
    laptop.rotation.z = -0.35;
    laptop.add(lidPivot);
  } else if (propKind === 'briefcase') {
    const caseBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.11), MATS.gold);
    laptop.add(caseBody);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.014, 8, 14, Math.PI), MATS.black);
    handle.position.y = 0.15;
    laptop.add(handle);
    laptop.add(lidPivot);
  } else {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.024, 0.3), MATS.laptopBody);
    laptop.add(base);

    const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.008, 0.18), MATS.black);
    keyboard.position.set(0, 0.014, 0.02);
    laptop.add(keyboard);

    lidPivot.position.set(0, 0.012, -0.145);
    lidPivot.rotation.x = -1.16;
    laptop.add(lidPivot);

    const lidBack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.29, 0.016), MATS.laptopBody);
    lidBack.position.y = 0.145;
    lidPivot.add(lidBack);

    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.25), MATS.laptopScreen);
    screen.position.set(0, 0.145, 0.01);
    lidPivot.add(screen);
  }

  laptop.position.set(0, 1.25, 0.44);
  bodyPivot.add(laptop);

  enableShadows(root);

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    laptop,
    laptopLid: lidPivot,
  };
}

/**
 * NEXT-LEVEL SCULPTED 3D Police Officer (Supports all 5 Playable Police Characters!)
 */
export function createPoliceCharacter(policeChar = null) {
  const uniformMat = policeChar?.uniformHex
    ? new THREE.MeshStandardMaterial({ color: policeChar.uniformHex, roughness: 0.42, metalness: 0.18 })
    : MATS.policeBlack;
  const vestMat = policeChar?.vestHex
    ? new THREE.MeshStandardMaterial({ color: policeChar.vestHex, roughness: 0.46, metalness: 0.14 })
    : MATS.policeVest;
  const accentMat = policeChar?.accentHex
    ? new THREE.MeshPhysicalMaterial({ color: policeChar.accentHex, roughness: 0.2, metalness: 0.78, clearcoat: 0.5 })
    : MATS.gold;
  const skinMat = policeChar?.skin
    ? new THREE.MeshStandardMaterial({ color: policeChar.skin, roughness: 0.48, metalness: 0.05 })
    : MATS.skinMid;
  const headgear = policeChar?.headgear || 'peaked_cap';

  const root = new THREE.Group();
  root.add(createContactShadow(0.62));

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.25, 18, 14), uniformMat);
  pelvis.scale.set(policeChar?.slim ? 0.96 : 1.08, 0.72, 0.8);
  pelvis.position.y = 0.96;
  bodyPivot.add(pelvis);

  // Tactical Utility Belt with Brass Buckle, Side Utility Pouches & Radio Holster!
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.248, 0.046, 12, 26), MATS.policeBoot);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(policeChar?.slim ? 0.96 : 1.08, 0.78, 1);
  belt.position.y = 1.07;
  bodyPivot.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.09, 0.042), accentMat);
  buckle.position.set(0, 1.07, 0.206);
  bodyPivot.add(buckle);

  [-0.24, 0.24].forEach((x) => {
    const beltPouch = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.11, 0.075), MATS.policeBoot);
    beltPouch.position.set(x, 1.05, 0.07);
    bodyPivot.add(beltPouch);
  });

  // Sculpted Uniform Torso + Collared Shirt!
  const torso = new THREE.Mesh(
    createSculptedTorsoGeometry(policeChar?.slim ? 1.0 : 1.16, 0.73, 0.71),
    uniformMat
  );
  torso.position.y = 1.04;
  bodyPivot.add(torso);

  const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.032, 10, 22), uniformMat);
  collarRing.rotation.x = Math.PI / 2 + 0.16;
  collarRing.position.set(0, 1.71, -0.01);
  bodyPivot.add(collarRing);

  // Modular Tactical Plate-Carrier Vest + Utility Chest Pouches + Reflective Strips + Gold 6-Point Badge!
  const vest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.28, 0.44, 24),
    vestMat
  );
  vest.scale.set(policeChar?.slim ? 0.98 : 1.13, 1, 0.75);
  vest.position.y = 1.43;
  bodyPivot.add(vest);

  [-0.12, 0.12].forEach((x) => {
    const chestPouch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.05), uniformMat);
    chestPouch.position.set(x, 1.38, 0.22);
    bodyPivot.add(chestPouch);
  });

  const reflectBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.314, 0.31, 0.052, 24),
    MATS.policeReflect
  );
  reflectBand.scale.set(policeChar?.slim ? 0.99 : 1.135, 1, 0.755);
  reflectBand.position.y = 1.29;
  bodyPivot.add(reflectBand);

  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.022, 6), accentMat);
  badge.rotation.x = Math.PI / 2;
  badge.position.set(-0.145, 1.54, 0.226);
  bodyPivot.add(badge);

  const nameplate = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.032, 0.015), MATS.chrome);
  nameplate.position.set(0.12, 1.52, 0.226);
  bodyPivot.add(nameplate);

  // Shoulder Motorola Walkie-Talkie Radio with Antenna & Gold Rank Epaulettes!
  const radio = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.14, 0.052), MATS.black);
  radio.position.set(0.195, 1.57, 0.195);
  bodyPivot.add(radio);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.23, 6), MATS.black);
  antenna.position.set(0.21, 1.74, 0.195);
  bodyPivot.add(antenna);

  [-0.258, 0.258].forEach((x) => {
    const ep = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.11, 6, 10), accentMat);
    ep.rotation.z = Math.PI / 2;
    ep.position.set(x, 1.705, 0);
    bodyPivot.add(ep);
  });

  // Neck & Fierce Expressive Sculpted Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.098, 0.15, 14), skinMat);
  neck.position.y = 1.79;
  bodyPivot.add(neck);

  const headGroup = createExpressiveHead(skinMat, {
    fierce: true,
    mustache: policeChar ? Boolean(policeChar.mustache) : true,
  });
  headGroup.position.y = 2.0;
  bodyPivot.add(headGroup);

  if (policeChar?.shades) {
    const shades = new THREE.Mesh(
      new THREE.CylinderGeometry(0.194, 0.194, 0.072, 18, 1, true, -0.85, 1.7),
      MATS.glassTint
    );
    shades.position.set(0, 0.034, 0.032);
    headGroup.add(shades);
  }

  // DISTINCTIVE 3D HEADGEAR FOR ALL 5 POLICE OFFICERS!
  if (headgear === 'riot_helmet') {
    // Mopol SWAT Tactical Ballistic Helmet + Tinted Riot Visor!
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.238, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.62),
      MATS.policeBoot
    );
    helmet.position.set(0, 0.06, -0.01);
    headGroup.add(helmet);
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.228, 0.228, 0.14, 18, 1, true, -1.0, 2.0),
      MATS.glassTint
    );
    visor.position.set(0, 0.02, 0.035);
    headGroup.add(visor);
  } else if (headgear === 'red_beret') {
    // Sgt. Kwame Accra Rapid Unit: Tilted Crimson Tactical Beret!
    const beretMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65 });
    const beret = new THREE.Mesh(new THREE.SphereGeometry(0.235, 18, 12), beretMat);
    beret.scale.set(1.08, 0.44, 1.05);
    beret.position.set(0.03, 0.165, -0.01);
    beret.rotation.z = -0.22;
    headGroup.add(beret);
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 0), MATS.gold);
    crest.position.set(-0.04, 0.16, 0.2);
    headGroup.add(crest);
  } else {
    // Peaked Officer Cap (Musa, Madam Ngozi + Back Bun, Commander Bello!)
    const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.208, 0.198, 0.08, 18), uniformMat);
    capBand.position.y = 0.125;
    headGroup.add(capBand);

    const capGoldBand = new THREE.Mesh(new THREE.TorusGeometry(0.202, 0.014, 8, 20), accentMat);
    capGoldBand.rotation.x = Math.PI / 2;
    capGoldBand.position.y = 0.1;
    headGroup.add(capGoldBand);

    const capCrown = new THREE.Mesh(new THREE.SphereGeometry(0.228, 18, 12), uniformMat);
    capCrown.scale.set(1.06, 0.45, 1.1);
    capCrown.position.set(0, 0.195, -0.01);
    headGroup.add(capCrown);

    const capVisor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.215, 0.215, 0.026, 16, 1, false, -0.9, 1.8),
      headgear === 'commissioner_cap' ? MATS.gold : MATS.policeBoot
    );
    capVisor.position.set(0, 0.095, 0.065);
    capVisor.rotation.x = 0.2;
    headGroup.add(capVisor);

    const capCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), accentMat);
    capCrest.position.set(0, 0.18, 0.205);
    headGroup.add(capCrest);

    if (headgear === 'female_cap') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), MATS.hairBlack);
      bun.position.set(0, 0.01, -0.22);
      headGroup.add(bun);
    }
  }

  // Muscular Arms
  function buildArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * (policeChar?.slim ? 0.31 : 0.345), 1.62, 0);
    bodyPivot.add(shoulder);

    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.114, 14, 12), uniformMat);
    shoulder.add(deltoid);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.24, 8, 12), uniformMat);
    upperArm.position.y = -0.15;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -0.31;
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.23, 8, 12), skinMat);
    forearm.position.y = -0.14;
    elbow.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 12), skinMat);
    hand.position.y = -0.3;
    elbow.add(hand);

    return { shoulder, elbow, hand };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Sculpted Turned-Wood / Tactical Baton Stick
  const stick = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.04, 0.96, 12),
    headgear === 'riot_helmet' ? MATS.policeBoot : MATS.stickWood
  );
  shaft.position.y = 0.36;
  stick.add(shaft);
  const tip = new THREE.Mesh(
    new THREE.SphereGeometry(0.03, 10, 10),
    headgear === 'riot_helmet' ? MATS.sirenBlue : headgear === 'commissioner_cap' ? MATS.gold : MATS.stickWood
  );
  tip.position.y = 0.84;
  stick.add(tip);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.24, 12), MATS.policeBoot);
  grip.position.y = -0.04;
  stick.add(grip);

  stick.position.set(0, -0.3, 0.05);
  stick.rotation.x = Math.PI * 0.36;
  rightArm.elbow.add(stick);

  // Legs + Sculpted Combat Boots
  function buildLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.148, 0.9, 0);
    bodyPivot.add(hip);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.114, 0.3, 8, 14), uniformMat);
    thigh.position.y = -0.21;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.43;
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.28, 8, 14), uniformMat);
    shin.position.y = -0.19;
    knee.add(shin);

    const boot = createSculptedShoe(MATS.policeBoot, MATS.black, null, true);
    boot.position.set(0, -0.39, 0.02);
    knee.add(boot);

    return { hip, knee };
  }

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  enableShadows(root);

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    stick,
  };
}

function createWheel(radius = 0.38, width = 0.24, rimMat = MATS.chrome) {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 24), MATS.tire);
  tire.rotation.z = Math.PI / 2;
  g.add(tire);
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.64, radius * 0.64, width + 0.02, 18),
    rimMat
  );
  rim.rotation.z = Math.PI / 2;
  g.add(rim);
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, width + 0.04, 12),
    MATS.black
  );
  hub.rotation.z = Math.PI / 2;
  g.add(hub);
  return g;
}

function createCarSilhouette(points2D, width, material) {
  const shape = new THREE.Shape();
  shape.moveTo(points2D[0][0], points2D[0][1]);
  for (let i = 1; i < points2D.length; i++) {
    shape.lineTo(points2D[i][0], points2D[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 4,
  });
  geo.center();
  geo.rotateY(Math.PI / 2);
  return new THREE.Mesh(geo, material);
}

/**
 * SCULPTED Upgradeable Luxury Boost Vehicle!
 * Renders all 30+ Shop Cars & Endless Prestige Editions across 6 distinct 3D body archetypes:
 * 'suv' | 'coupe' | 'gwagon' | 'rolls' | 'supercar' (Urraco/SF90/Chiron/Jesko!) | 'cybertruck'
 * + live Custom Nigerian License Plate & optional Neon Underglow!
 */
export function createGLE(vehicleSpec = null, plateText = 'EKO 234') {
  const spec =
    typeof vehicleSpec === 'object' && vehicleSpec
      ? vehicleSpec
      : {
          id: vehicleSpec || 'gle_black',
          archetype: 'suv',
          bodyColor: 0x090b10,
          trimColor: 0xf5f9ff,
          rimColor: 0xf5f9ff,
          underglow: null,
        };

  const g = new THREE.Group();
  g.add(createContactShadow(2.25));
  const plateTex = createNigeriaPlateTexture(plateText);

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: spec.bodyColor ?? 0x090b10,
    roughness: spec.archetype === 'cybertruck' ? 0.22 : 0.1,
    metalness: spec.archetype === 'cybertruck' ? 0.92 : 0.78,
    clearcoat: spec.archetype === 'cybertruck' ? 0.4 : 1.0,
    clearcoatRoughness: 0.06,
  });
  const trimMat = new THREE.MeshPhysicalMaterial({
    color: spec.trimColor ?? 0xf5f9ff,
    roughness: 0.16,
    metalness: 0.92,
    clearcoat: 0.7,
  });
  const rimMat = new THREE.MeshPhysicalMaterial({
    color: spec.rimColor ?? 0xf5f9ff,
    roughness: 0.16,
    metalness: 0.9,
  });

  // Glowing Neon Underglow for Exotic / Brabus / Hypercar / Prestige Rides!
  if (spec.underglow) {
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 4.5),
      new THREE.MeshBasicMaterial({
        color: spec.underglow,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
      })
    );
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.05;
    g.add(glow);
  }

  const arch = spec.archetype || 'suv';

  if (arch === 'supercar') {
    const body = createCarSilhouette(
      [
        [-2.28, 0.26],
        [-2.18, 0.56],
        [-0.95, 0.86],
        [-0.22, 1.24],
        [1.1, 1.18],
        [2.05, 0.92],
        [2.22, 0.44],
        [2.05, 0.26],
      ],
      1.98,
      bodyMat
    );
    body.position.y = 0.74;
    g.add(body);

    const glass = createCarSilhouette(
      [
        [-0.92, 0.86],
        [-0.22, 1.2],
        [1.02, 1.14],
        [1.45, 0.86],
      ],
      1.94,
      MATS.glassTint
    );
    glass.position.set(0, 1.02, 0.08);
    g.add(glass);

    // Carbon Rear Supercar Spoiler Wing
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 0.36), trimMat);
    wing.position.set(0, 1.28, 2.02);
    g.add(wing);
    [-0.7, 0.7].forEach((x) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.16), trimMat);
      strut.position.set(x, 1.1, 2.02);
      g.add(strut);
    });

    [-0.4, -0.22, 0.22, 0.4].forEach((x) => {
      const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.2, 10), MATS.chrome);
      ex.rotation.x = Math.PI / 2;
      ex.position.set(x, 0.42, 2.28);
      g.add(ex);
    });
    [-0.78, 0.78].forEach((x) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.14), MATS.headlight);
      hl.position.set(x, 0.56, -2.26);
      g.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.1), MATS.taillight);
      tl.position.set(x, 0.78, 2.24);
      g.add(tl);
    });

    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.26), new THREE.MeshBasicMaterial({ map: plateTex }));
    plate.position.set(0, 0.64, 2.26);
    g.add(plate);

    const wheels = [];
    [
      [-1.08, 0.38, -1.36],
      [1.08, 0.38, -1.36],
      [-1.08, 0.4, 1.36],
      [1.08, 0.4, 1.36],
    ].forEach(([x, y, z]) => {
      const w = createWheel(y, 0.28, rimMat);
      w.position.set(x, y, z);
      g.add(w);
      wheels.push(w);
    });
    g.userData.wheels = wheels;
    return enableShadows(g);
  }

  if (arch === 'cybertruck') {
    const body = createCarSilhouette(
      [
        [-2.25, 0.44],
        [-2.2, 1.02],
        [-0.1, 1.88], // iconic sharp Cybertruck apex!
        [2.22, 1.24],
        [2.25, 0.48],
      ],
      1.96,
      bodyMat
    );
    body.position.y = 1.15;
    g.add(body);

    // Full-width Cyber LED front & rear lightbars
    const frontBar = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.12, 0.1), MATS.headlight);
    frontBar.position.set(0, 1.0, -2.3);
    g.add(frontBar);
    const rearBar = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.12, 0.1), MATS.taillight);
    rearBar.position.set(0, 1.22, 2.3);
    g.add(rearBar);

    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.27), new THREE.MeshBasicMaterial({ map: plateTex }));
    plate.position.set(0, 0.72, 2.31);
    g.add(plate);

    const wheels = [];
    [
      [-1.1, 0.46, -1.4],
      [1.1, 0.46, -1.4],
      [-1.1, 0.46, 1.4],
      [1.1, 0.46, 1.4],
    ].forEach(([x, y, z]) => {
      const w = createWheel(0.46, 0.3, rimMat);
      w.position.set(x, y, z);
      g.add(w);
      wheels.push(w);
    });
    g.userData.wheels = wheels;
    return enableShadows(g);
  }

  const isBrabus = arch === 'gwagon';
  const isRolls = arch === 'rolls';
  const isCoupe = arch === 'coupe';

  const profile = isBrabus
    ? [
        [-2.18, 0.4],
        [-2.16, 1.15],
        [-1.12, 1.18],
        [-0.88, 1.96],
        [1.82, 1.96],
        [2.02, 1.15],
        [2.04, 0.42],
      ]
    : isCoupe
    ? [
        [-2.12, 0.32],
        [-2.08, 0.78],
        [-1.08, 0.92],
        [-0.4, 1.42],
        [0.95, 1.42],
        [1.62, 0.96],
        [2.1, 0.84],
        [2.06, 0.32],
      ]
    : [
        [-2.18, 0.38],
        [-2.14, 0.94],
        [-1.18, 1.1],
        [-0.55, 1.74],
        [1.36, 1.74],
        [2.0, 1.14],
        [2.14, 0.52],
        [1.96, 0.35],
      ];

  const body = createCarSilhouette(profile, isCoupe ? 1.8 : 1.9, bodyMat);
  body.position.y = isBrabus ? 1.18 : isCoupe ? 0.88 : 1.08;
  g.add(body);

  if (isRolls) {
    const silverHood = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.14, 1.45), trimMat);
    silverHood.position.set(0, 1.18, -1.42);
    g.add(silverHood);
    const spirit = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 8), trimMat);
    spirit.position.set(0, 1.35, -2.14);
    g.add(spirit);
  }

  if (isBrabus) {
    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.12, 0.14), MATS.headlight);
    ledBar.position.set(0, 2.1, -0.82);
    g.add(ledBar);
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.24, 18), MATS.black);
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0, 1.25, 2.24);
    g.add(spare);
  }

  const glass = createCarSilhouette(
    isCoupe
      ? [
          [-0.98, 0.94],
          [-0.38, 1.36],
          [0.9, 1.36],
          [1.48, 0.94],
        ]
      : [
          [-1.08, 1.14],
          [-0.52, 1.64],
          [1.28, 1.64],
          [1.82, 1.14],
        ],
    isCoupe ? 1.84 : 1.96,
    MATS.glassTint
  );
  glass.position.set(0, isBrabus ? 1.52 : isCoupe ? 1.16 : 1.38, isCoupe ? 0.2 : 0.34);
  g.add(glass);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.22, isRolls ? 0.56 : 0.34, 0.14), trimMat);
  grille.position.set(0, isCoupe ? 0.68 : 0.84, -2.26);
  g.add(grille);

  if (!isRolls && !isCoupe) {
    const starGroup = new THREE.Group();
    starGroup.position.set(0, 0.84, -2.35);
    starGroup.add(new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.022, 8, 22), trimMat));
    for (let i = 0; i < 3; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.135, 0.02), trimMat);
      const a = (i * Math.PI * 2) / 3;
      spoke.position.set(Math.sin(a) * 0.06, Math.cos(a) * 0.06, 0);
      spoke.rotation.z = -a;
      starGroup.add(spoke);
    }
    g.add(starGroup);
  }

  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.27),
    new THREE.MeshBasicMaterial({ map: plateTex })
  );
  plate.position.set(0, isCoupe ? 0.56 : 0.64, isBrabus ? 2.38 : 2.24);
  g.add(plate);

  [-0.76, 0.76].forEach((x) => {
    const hl = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.28, 6, 10), MATS.headlight);
    hl.rotation.z = Math.PI / 2;
    hl.position.set(x, isCoupe ? 0.72 : 0.9, -2.22);
    g.add(hl);

    const tl = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.38, 6, 10), MATS.taillight);
    tl.rotation.z = Math.PI / 2;
    tl.position.set(x, isCoupe ? 0.78 : 0.98, 2.22);
    g.add(tl);
  });

  const wRad = isCoupe ? 0.36 : 0.44;
  const wheels = [];
  [
    [-1.04, wRad, -1.32],
    [1.04, wRad, -1.32],
    [-1.04, wRad, 1.32],
    [1.04, wRad, 1.32],
  ].forEach(([x, y, z]) => {
    const w = createWheel(wRad, 0.26, rimMat);
    w.position.set(x, y, z);
    g.add(w);
    wheels.push(w);
  });

  g.userData.wheels = wheels;
  return enableShadows(g);
}

/**
 * SCULPTED Metallic Silver Lagos Uber Sedan (also shows Custom Nigerian Plate!)
 */
export function createUber(plateText = 'EKO 234') {
  const g = new THREE.Group();
  g.add(createContactShadow(2.0));

  const body = createCarSilhouette(
    [
      [-2.02, 0.32],
      [-1.98, 0.78],
      [-1.05, 0.92],
      [-0.45, 1.44],
      [0.85, 1.44],
      [1.52, 0.96],
      [2.0, 0.84],
      [1.98, 0.32],
    ],
    1.72,
    MATS.uberSilver
  );
  body.position.y = 0.88;
  g.add(body);

  const glass = createCarSilhouette(
    [
      [-0.95, 0.94],
      [-0.42, 1.38],
      [0.8, 1.38],
      [1.38, 0.94],
    ],
    1.78,
    MATS.glassDark
  );
  glass.position.set(0, 1.16, 0.2);
  g.add(glass);

  const uberTex = makeSignTexture('UBER', '#0b0d12', '#ffffff');
  const uberSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 0.24, 0.22),
    new THREE.MeshStandardMaterial({ map: uberTex, emissive: 0x60a5fa, emissiveIntensity: 0.75 })
  );
  uberSign.position.set(0, 1.62, 0.1);
  g.add(uberSign);

  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 0.24),
    new THREE.MeshBasicMaterial({ map: createNigeriaPlateTexture(plateText) })
  );
  plate.position.set(0, 0.56, 2.13);
  g.add(plate);

  [-0.68, 0.68].forEach((x) => {
    const hl = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.24, 6, 8), MATS.headlight);
    hl.rotation.z = Math.PI / 2;
    hl.position.set(x, 0.72, -2.08);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.28, 6, 8), MATS.taillight);
    tl.rotation.z = Math.PI / 2;
    tl.position.set(x, 0.76, 2.08);
    g.add(tl);
  });

  const wheels = [];
  [
    [-0.94, 0.35, -1.24],
    [0.94, 0.35, -1.24],
    [-0.94, 0.35, 1.24],
    [0.94, 0.35, 1.24],
  ].forEach(([x, y, z]) => {
    const w = createWheel(0.35, 0.22);
    w.position.set(x, y, z);
    g.add(w);
    wheels.push(w);
  });

  g.userData.wheels = wheels;
  return enableShadows(g);
}

/**
 * SCULPTED Lagos Okada Motorcycle (with optional helmeted rider for oncoming Okada Rush!)
 */
export function createOkada(withRider = false) {
  const g = new THREE.Group();

  const tank = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.38, 8, 14), MATS.okadaRed);
  tank.rotation.x = Math.PI / 2;
  tank.position.set(0, 0.96, -0.32);
  g.add(tank);

  const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.42, 12), MATS.silver);
  engine.rotation.z = Math.PI / 2;
  engine.position.set(0, 0.62, -0.08);
  g.add(engine);

  const seat = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.56, 8, 12), MATS.black);
  seat.rotation.x = Math.PI / 2;
  seat.scale.set(1.0, 1.0, 0.58);
  seat.position.set(0, 0.9, 0.28);
  g.add(seat);

  [-0.14, 0.14].forEach((x) => {
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 8), MATS.chrome);
    fork.position.set(x, 0.72, -0.68);
    fork.rotation.x = 0.24;
    g.add(fork);
  });

  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.88, 10), MATS.chrome);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.12, -0.72);
  g.add(handlebar);

  const headlamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), MATS.headlight);
  headlamp.position.set(0, 0.98, -0.92);
  g.add(headlamp);

  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.95, 10), MATS.chrome);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(0.22, 0.45, 0.35);
  g.add(exhaust);

  if (withRider) {
    const riderTorso = new THREE.Mesh(
      createSculptedTorsoGeometry(0.88, 0.64, 0.58),
      MATS.barrierYellow
    );
    riderTorso.position.set(0, 1.0, 0.14);
    riderTorso.rotation.x = -0.25;
    g.add(riderTorso);

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), MATS.black);
    helmet.position.set(0, 1.76, -0.02);
    g.add(helmet);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.11, 0.12), MATS.glassTint);
    visor.position.set(0, 1.76, -0.18);
    g.add(visor);
  }

  const wheels = [];
  [-0.78, 0.78].forEach((z) => {
    const w = createWheel(0.35, 0.14);
    w.position.set(0, 0.35, z);
    g.add(w);
    wheels.push(w);
  });

  g.userData.wheels = wheels;
  return enableShadows(g);
}

/**
 * SCULPTED Iconic Ibadan Brown & Cream Nissan Micra Taxi (Oyo State!)
 */
export function createMicra(cityConfig) {
  const g = new THREE.Group();
  const bodyColor = cityConfig?.vehicle?.bodyColor ?? 0x6b2714;
  const stripeColor = cityConfig?.vehicle?.stripeColor ?? 0xfef3c7;
  const routeSign = cityConfig?.vehicle?.routeSign || 'CHALLENGE • MOKOLA';

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: bodyColor,
    roughness: 0.24,
    metalness: 0.25,
    clearcoat: 0.85,
  });
  const creamMat = new THREE.MeshPhysicalMaterial({
    color: stripeColor,
    roughness: 0.28,
    metalness: 0.12,
    clearcoat: 0.65,
  });

  // Compact curved rounded Nissan Micra hatchback silhouette (faces +Z toward player!)
  const body = createCarSilhouette(
    [
      [-1.78, 0.34],
      [-1.75, 1.05], // rounded hatchback back
      [-1.12, 1.48], // cute curved Micra roof!
      [0.45, 1.5],
      [1.02, 0.96], // sloped compact hood
      [1.72, 0.82],
      [1.76, 0.34],
    ],
    1.56,
    bodyMat
  );
  body.position.y = 0.92;
  g.add(body);

  // Iconic Oyo cream/white side stripe & upper taxi roof cap!
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.15, 3.56), creamMat);
  stripe.position.y = 0.78;
  g.add(stripe);

  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.14, 1.65), creamMat);
  roofCap.position.set(0, 1.64, -0.32);
  g.add(roofCap);

  // Windshield + Side Windows
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.56, 0.1), MATS.glassDark);
  frontGlass.position.set(0, 1.32, 0.78);
  frontGlass.rotation.x = -0.52;
  g.add(frontGlass);

  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.44, 1.8), MATS.glassDark);
  sideGlass.position.set(0, 1.32, -0.25);
  g.add(sideGlass);

  // Illuminated Roof Taxi Sign ("CHALLENGE • MOKOLA")
  const signTex = makeSignTexture(routeSign, '#6b2714', '#fef08a');
  const roofSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.26, 0.22),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0x451a03, emissiveIntensity: 0.45 })
  );
  roofSign.position.set(0, 1.84, -0.15);
  g.add(roofSign);

  // Cute round Micra headlights + hazards
  const hazards = [];
  [-0.58, 0.58].forEach((x) => {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), MATS.headlight);
    hl.position.set(x, 0.78, 1.84);
    g.add(hl);

    const hz = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.08), MATS.hazardOrange);
    hz.position.set(x * 1.2, 0.92, 1.82);
    g.add(hz);
    hazards.push(hz);
  });
  g.userData.hazards = hazards;

  [
    [-0.9, 0.34, -1.1],
    [0.9, 0.34, -1.1],
    [-0.9, 0.34, 1.1],
    [0.9, 0.34, 1.1],
  ].forEach(([x, y, z]) => {
    const w = createWheel(0.34, 0.2);
    w.position.set(x, y, z);
    g.add(w);
  });

  return enableShadows(g);
}

/**
 * SCULPTED City-Specific Transit Bus / Painted Taxi (Danfo, Abuja Green-White, PH Sky-Blue, Benin Red Comrade!)
 */
export function createDanfo(cityConfig = null) {
  if (cityConfig?.vehicle?.primaryKind === 'micra') {
    return createMicra(cityConfig);
  }
  if (cityConfig?.vehicle?.primaryKind === 'container') {
    return createShippingContainer(cityConfig);
  }

  const g = new THREE.Group();
  const bodyColor = cityConfig?.vehicle?.bodyColor ?? 0xf6b900;
  const stripeColor = cityConfig?.vehicle?.stripeColor ?? 0x111215;
  const stops = cityConfig?.busStops;
  const routeSign =
    stops && stops.length >= 2
      ? stops[Math.floor(Math.random() * stops.length)].slice(0, 18)
      : cityConfig?.vehicle?.routeSign || 'OSHODI • IKEJA';

  const bodyMat =
    bodyColor === 0xf6b900
      ? MATS.danfoYellow
      : new THREE.MeshPhysicalMaterial({
          color: bodyColor,
          roughness: 0.22,
          metalness: 0.22,
          clearcoat: 0.85,
        });
  const stripeMat =
    stripeColor === 0x111215
      ? MATS.danfoStripe
      : new THREE.MeshStandardMaterial({ color: stripeColor, roughness: 0.42 });

  const body = createCarSilhouette(
    [
      [-2.35, 0.42],
      [-2.35, 2.28],
      [-2.1, 2.42],
      [1.82, 2.42],
      [2.28, 1.65],
      [2.38, 1.12],
      [2.35, 0.42],
    ],
    1.95,
    bodyMat
  );
  body.position.y = 1.44;
  g.add(body);

  [0.88, 1.18].forEach((y) => {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.14, 4.92), stripeMat);
    stripe.position.y = y;
    g.add(stripe);
  });

  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 0.1), MATS.glassDark);
  frontGlass.position.set(0, 1.85, 2.26);
  frontGlass.rotation.x = -0.32;
  g.add(frontGlass);

  const destTex = makeSignTexture(routeSign, '#111111', '#ffd13b');
  const destSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.26),
    new THREE.MeshBasicMaterial({ map: destTex })
  );
  destSign.position.set(0, 2.24, 2.38);
  g.add(destSign);

  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.62, 3.4), MATS.glassDark);
  sideGlass.position.set(0, 1.82, -0.2);
  g.add(sideGlass);

  const hazards = [];
  [-0.76, 0.76].forEach((x) => {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), MATS.headlight);
    hl.scale.set(1.2, 0.8, 0.5);
    hl.position.set(x, 0.76, 2.48);
    g.add(hl);

    const hz = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.08), MATS.hazardOrange);
    hz.position.set(x * 1.18, 0.96, 2.46);
    g.add(hz);
    hazards.push(hz);
  });
  g.userData.hazards = hazards;

  [
    [-1.08, 0.42, -1.5],
    [1.08, 0.42, -1.5],
    [-1.08, 0.42, 1.5],
    [1.08, 0.42, 1.5],
  ].forEach(([x, y, z]) => {
    const w = createWheel(0.42, 0.24);
    w.position.set(x, y, z);
    g.add(w);
  });

  return enableShadows(g);
}

/**
 * Nigerian Police Patrol Hilux / Van with Flashing Red & Blue Siren Lightbar!
 */
export function createPolicePatrolVan() {
  const g = new THREE.Group();

  const body = createCarSilhouette(
    [
      [-2.25, 0.4],
      [-2.2, 1.05],
      [-1.1, 1.2],
      [-0.5, 1.85],
      [1.45, 1.85],
      [2.1, 1.18],
      [2.22, 0.42],
    ],
    1.88,
    MATS.policeBlack
  );
  body.position.y = 1.12;
  g.add(body);

  // White side patrol stripe + "POLICE" label
  const sideTex = makeSignTexture('LAGOS POLICE', '#0d1018', '#ffffff', 'PATROL');
  [-1.08, 1.08].forEach((x) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 0.52),
      new THREE.MeshBasicMaterial({ map: sideTex, side: THREE.DoubleSide })
    );
    panel.rotation.y = x > 0 ? Math.PI / 2 : -Math.PI / 2;
    panel.position.set(x, 1.0, 0);
    g.add(panel);
  });

  // Roof Flashing Red & Blue Siren Lightbar!
  const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.26), MATS.black);
  barBase.position.set(0, 2.02, 0.2);
  g.add(barBase);

  const redLight = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.24), MATS.sirenRed);
  redLight.position.set(-0.34, 2.12, 0.2);
  g.add(redLight);

  const blueLight = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.24), MATS.sirenBlue);
  blueLight.position.set(0.34, 2.12, 0.2);
  g.add(blueLight);

  g.userData.sirens = { red: redLight, blue: blueLight };

  [-0.74, 0.74].forEach((x) => {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), MATS.headlight);
    hl.position.set(x, 0.86, 2.34);
    g.add(hl);
  });

  [
    [-1.04, 0.42, -1.35],
    [1.04, 0.42, -1.35],
    [-1.04, 0.42, 1.35],
    [1.04, 0.42, 1.35],
  ].forEach(([x, y, z]) => {
    const w = createWheel(0.42, 0.24);
    w.position.set(x, y, z);
    g.add(w);
  });

  return enableShadows(g);
}

/**
 * SCULPTED City-Colored Keke Napep Tricycle
 */
export function createKeke(cityConfig = null) {
  const g = new THREE.Group();
  const bodyColor = cityConfig?.vehicle?.kekeColor ?? 0xf6b900;
  const bodyMat =
    bodyColor === 0xf6b900
      ? MATS.danfoYellow
      : new THREE.MeshPhysicalMaterial({ color: bodyColor, roughness: 0.26, clearcoat: 0.75 });

  const lower = createCarSilhouette(
    [
      [-1.12, 0.34],
      [-1.1, 1.15],
      [0.85, 1.15],
      [1.2, 0.78],
      [1.15, 0.34],
    ],
    1.35,
    bodyMat
  );
  lower.position.y = 0.76;
  g.add(lower);

  const canopy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.82, 1.95, 14, 1, false, 0, Math.PI),
    MATS.black
  );
  canopy.rotation.z = Math.PI / 2;
  canopy.rotation.y = Math.PI / 2;
  canopy.position.set(0, 1.24, -0.1);
  g.add(canopy);

  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.5, 0.08), MATS.glassDark);
  frontGlass.position.set(0, 1.48, 0.9);
  frontGlass.rotation.x = -0.18;
  g.add(frontGlass);

  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), MATS.headlight);
  hl.position.set(0, 0.74, 1.26);
  g.add(hl);

  const frontWheel = createWheel(0.32, 0.16);
  frontWheel.position.set(0, 0.32, 0.96);
  g.add(frontWheel);

  [-0.78, 0.78].forEach((x) => {
    const w = createWheel(0.32, 0.18);
    w.position.set(x, 0.32, -0.82);
    g.add(w);
  });

  return enableShadows(g);
}

/**
 * SCULPTED Street Hawker in Ankara Fabric carrying a loaded snack tray
 */
export function createHawker() {
  const g = new THREE.Group();
  g.add(createContactShadow(0.5));
  const ankara = ANKARA_MATS[Math.floor(Math.random() * ANKARA_MATS.length)];

  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.25, 0.84, 16), ankara);
  skirt.position.y = 0.44;
  g.add(skirt);

  const torso = new THREE.Mesh(createSculptedTorsoGeometry(0.92, 0.65, 0.6), ankara);
  torso.position.y = 0.84;
  g.add(torso);

  const head = createExpressiveHead(MATS.skinDark);
  head.position.y = 1.66;
  g.add(head);

  const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 8, 16), ankara);
  wrap.rotation.x = Math.PI / 2;
  wrap.position.y = 1.84;
  g.add(wrap);

  [-0.27, 0.27].forEach((x) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.46, 6, 10), MATS.skinDark);
    arm.position.set(x, 1.56, 0.04);
    arm.rotation.z = x > 0 ? 0.38 : -0.38;
    g.add(arm);
  });

  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.38, 0.12, 18), MATS.silver);
  tray.position.y = 1.94;
  g.add(tray);

  const itemColors = [0xff4d4d, 0x38bdf8, 0xfacc15, 0x4ade80];
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2;
    const bottle = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.07, 0.14, 6, 8),
      new THREE.MeshStandardMaterial({ color: itemColors[i % itemColors.length], roughness: 0.32 })
    );
    bottle.position.set(Math.cos(ang) * 0.24, 2.08, Math.sin(ang) * 0.24);
    g.add(bottle);
  }

  return enableShadows(g);
}

/**
 * Animated Lagos Sidewalk Bystander / Market Crowd Member!
 */
export function createBystander() {
  const g = new THREE.Group();
  const mat = ANKARA_MATS[Math.floor(Math.random() * ANKARA_MATS.length)];
  const skin = Math.random() < 0.5 ? MATS.skinDark : MATS.skinMid;

  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.85, 12), MATS.thiefPants);
  legs.position.y = 0.42;
  g.add(legs);

  const torso = new THREE.Mesh(createSculptedTorsoGeometry(0.92, 0.65, 0.62), mat);
  torso.position.y = 0.85;
  g.add(torso);

  const head = createExpressiveHead(skin);
  head.position.y = 1.66;
  g.add(head);

  const waveArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.42, 6, 8), skin);
  waveArm.position.set(0.32, 1.56, 0);
  waveArm.rotation.z = -2.4;
  g.add(waveArm);

  g.userData.waveArm = waveArm;
  g.userData.phase = Math.random() * Math.PI * 2;
  return g;
}

/**
 * Vibrant Lagos Roadside Street-Food Stall (Suya / Garri / Bole / Puff-Puff / Cold Water)
 * Each stall carries a voiceKey so passing near it triggers authentic Nigerian vendor shouts!
 */
export function createRoadsideStall(kind) {
  const g = new THREE.Group();

  // Table + wooden legs
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 1.2), MATS.wood);
  table.position.y = 0.92;
  g.add(table);

  [
    [-1.0, 0.46, -0.48],
    [1.0, 0.46, -0.48],
    [-1.0, 0.46, 0.48],
    [1.0, 0.46, 0.48],
  ].forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.92, 8), MATS.wood);
    leg.position.set(x, y, z);
    g.add(leg);
  });

  // Colorful Striped Market Umbrella
  const umbrellaColors = {
    suya: 0xdc2626,
    garri: 0x059669,
    bole: 0xd97706,
    puffpuff: 0x9333ea,
    water: 0x0284c7,
    amala: 0x7c2d12,
    akara: 0xea580c,
    kilishi: 0xb91c1c,
    fura: 0x15803d,
    peppersoup: 0x991b1b,
    banga: 0xc2410c,
    roasted_yam: 0xb45309,
    kelewele: 0xdc2626,
    waakye: 0xca8a04,
    fufu: 0x15803d,
    okpa: 0xea580c,
    abacha: 0x059669,
  };
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.75, 8), MATS.chrome);
  pole.position.set(0, 1.4, -0.2);
  g.add(pole);

  const umbrella = new THREE.Mesh(
    new THREE.ConeGeometry(1.75, 0.72, 10),
    new THREE.MeshStandardMaterial({ color: umbrellaColors[kind] || 0xf59e0b, roughness: 0.55 })
  );
  umbrella.position.set(0, 2.82, -0.2);
  g.add(umbrella);

  // Stall Signboard & Authentic Nigerian Regional Goods!
  let signTitle = 'HOT SUYA';
  let voiceKey = 'buy_suya';

  if (kind === 'suya') {
    signTitle = 'HOT SUYA 🔥';
    voiceKey = 'buy_suya';
    const embers = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 0.78), MATS.ember);
    embers.position.y = 1.05;
    g.add(embers);
    for (let i = -2; i <= 2; i++) {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.45, 6, 8), MATS.suyaMeat);
      m.rotation.x = Math.PI / 2;
      m.position.set(i * 0.28, 1.18, 0);
      g.add(m);
    }
  } else if (kind === 'amala') {
    signTitle = 'AMALA & EWEDU';
    voiceKey = 'oyo_amala';
    [-0.5, 0.5].forEach((x, idx) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.32, 0.42, 14), MATS.black);
      pot.position.set(x, 1.18, 0);
      g.add(pot);
      const food = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 12, 10),
        new THREE.MeshStandardMaterial({ color: idx === 0 ? 0x451a03 : 0x15803d, roughness: 0.4 })
      );
      food.scale.set(1, 0.5, 1);
      food.position.set(x, 1.38, 0);
      g.add(food);
    });
  } else if (kind === 'akara') {
    signTitle = 'HOT AKARA & EKO';
    voiceKey = 'oyo_akara';
    for (let i = 0; i < 8; i++) {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), MATS.plantain);
      ball.position.set(((i % 4) - 1.5) * 0.34, 1.1, (Math.floor(i / 4) - 0.5) * 0.3);
      g.add(ball);
    }
  } else if (kind === 'kilishi') {
    signTitle = 'ABUJA KILISHI 🌶️';
    voiceKey = 'abuja_kilishi';
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.62, 0.08, 16), MATS.wood);
    tray.position.y = 1.04;
    g.add(tray);
    for (let i = -2; i <= 2; i++) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.82), MATS.suyaSpice);
      strip.position.set(i * 0.25, 1.12, 0);
      g.add(strip);
    }
  } else if (kind === 'fura') {
    signTitle = 'FURA DA NONO';
    voiceKey = 'abuja_fura';
    [-0.52, 0, 0.52].forEach((x, idx) => {
      const calabash = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 12, 10),
        idx === 1 ? MATS.white : MATS.wood
      );
      calabash.position.set(x, 1.18, 0);
      g.add(calabash);
    });
  } else if (kind === 'peppersoup') {
    signTitle = 'PH PEPPERSOUP 🍲';
    voiceKey = 'ph_peppersoup';
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.44, 0.5, 16), MATS.silver);
    pot.position.y = 1.22;
    g.add(pot);
    const broth = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.06, 16), MATS.ember);
    broth.position.y = 1.46;
    g.add(broth);
  } else if (kind === 'banga') {
    signTitle = 'BANGA & STARCH';
    voiceKey = 'benin_banga';
    [-0.48, 0.48].forEach((x, idx) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.34, 0.4, 14), MATS.rustMetal);
      pot.position.set(x, 1.18, 0);
      g.add(pot);
      const top = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.36, 0.08, 14),
        idx === 0 ? MATS.suyaSpice : MATS.garriYellow
      );
      top.position.set(x, 1.38, 0);
      g.add(top);
    });
  } else if (kind === 'roasted_yam') {
    signTitle = 'ROASTED YAM & OIL';
    voiceKey = 'benin_yam';
    const embers = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.7), MATS.ember);
    embers.position.y = 1.04;
    g.add(embers);
    for (let i = -2; i <= 2; i++) {
      const yam = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.32, 6, 8), MATS.wood);
      yam.rotation.z = 0.5;
      yam.position.set(i * 0.28, 1.18, 0);
      g.add(yam);
    }
  } else if (kind === 'garri') {
    signTitle = 'IJEBU GARRI';
    voiceKey = 'buy_garri';
    [-0.55, 0.55].forEach((x, idx) => {
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.28, 0.34, 14), MATS.silver);
      bowl.position.set(x, 1.14, 0);
      g.add(bowl);
      const mound = new THREE.Mesh(
        new THREE.ConeGeometry(0.4, 0.28, 14),
        idx === 0 ? MATS.garriYellow : MATS.garriWhite
      );
      mound.position.set(x, 1.38, 0);
      g.add(mound);
    });
  } else if (kind === 'bole') {
    signTitle = 'PH BOLE & FISH';
    voiceKey = 'ph_bole';
    const embers = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.7), MATS.ember);
    embers.position.y = 1.04;
    g.add(embers);
    for (let i = -2; i <= 2; i++) {
      const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.34, 6, 8), MATS.plantain);
      p.rotation.z = 0.4;
      p.position.set(i * 0.28, 1.18, 0);
      g.add(p);
    }
  } else if (kind === 'kelewele') {
    signTitle = 'OSU KELEWELE 🔥';
    voiceKey = 'buy_bole';
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.55, 0.16, 16), MATS.black);
    pan.position.y = 1.06;
    g.add(pan);
    for (let i = 0; i < 9; i++) {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.16), MATS.plantain);
      cube.position.set(((i % 3) - 1) * 0.24, 1.18, (Math.floor(i / 3) - 1) * 0.22);
      g.add(cube);
    }
  } else if (kind === 'waakye') {
    signTitle = 'HOT WAAKYE 🇬🇭';
    voiceKey = 'buy_garri';
    [-0.5, 0.5].forEach((x, idx) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.42, 14), MATS.silver);
      pot.position.set(x, 1.18, 0);
      g.add(pot);
      const top = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.36, 0.08, 14),
        idx === 0 ? MATS.suyaMeat : MATS.garriYellow
      );
      top.position.set(x, 1.38, 0);
      g.add(top);
    });
  } else if (kind === 'fufu') {
    signTitle = 'FUFU & LIGHT SOUP';
    voiceKey = 'oyo_amala';
    [-0.48, 0.48].forEach((x, idx) => {
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.3, 0.36, 14), MATS.wood);
      bowl.position.set(x, 1.16, 0);
      g.add(bowl);
      const top = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 12, 10),
        idx === 0 ? MATS.garriWhite : MATS.suyaSpice
      );
      top.scale.set(1, 0.55, 1);
      top.position.set(x, 1.35, 0);
      g.add(top);
    });
  } else if (kind === 'okpa') {
    signTitle = 'HOT ENUGU OKPA';
    voiceKey = 'buy_suya';
    for (let i = -2; i <= 2; i++) {
      const wrap = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.24, 6, 8), MATS.plantain);
      wrap.rotation.z = Math.PI / 2;
      wrap.position.set(i * 0.34, 1.12, 0);
      g.add(wrap);
    }
  } else if (kind === 'abacha') {
    signTitle = 'ABACHA • 042';
    voiceKey = 'buy_water_gala';
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.58, 0.14, 16), MATS.silver);
    tray.position.y = 1.08;
    g.add(tray);
    const salad = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.32, 14), MATS.garriYellow);
    salad.position.y = 1.28;
    g.add(salad);
  } else if (kind === 'puffpuff') {
    signTitle = 'HOT PUFF-PUFF';
    voiceKey = 'buy_puffpuff';
    for (let i = 0; i < 9; i++) {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), MATS.puffpuff);
      ball.position.set(((i % 3) - 1) * 0.28, 1.1 + Math.floor(i / 3) * 0.12, ((i % 2) - 0.5) * 0.24);
      g.add(ball);
    }
  } else {
    signTitle = 'PURE WATER • GALA';
    voiceKey = 'buy_water_gala';
    for (let i = -2; i <= 2; i++) {
      const pack = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.24, 0.42),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x38bdf8 : 0xef4444, roughness: 0.35 })
      );
      pack.position.set(i * 0.38, 1.12, 0);
      g.add(pack);
    }
  }

  const signTex = makeSignTexture(signTitle, '#111827', '#fde047');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.46, 0.08),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0x422006, emissiveIntensity: 0.4 })
  );
  sign.position.set(0, 2.28, 0.55);
  g.add(sign);

  // Vendor standing behind the stall waving!
  const vendor = createBystander();
  vendor.position.set(0, 0, -0.95);
  g.add(vendor);

  g.userData.voiceKey = voiceKey;
  g.userData.stallKind = kind;
  g.userData.vendor = vendor;
  return g;
}

/**
 * Giant Towering City Expressway Gantry spanning all 3 lanes!
 * Placed WAY UP HIGH (bottom sign at y=13.0m) so it NEVER blocks your view even when jumping off bus roofs!
 */
export function createExpresswayGantry(text, subtext = 'EKO FOR SHOW • LAGOS', bgHex = '#045d32') {
  const g = new THREE.Group();

  [-6.4, 6.4].forEach((x) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 15.6, 14), MATS.steel);
    pillar.position.set(x, 7.8, 0);
    g.add(pillar);
  });

  const beam = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.56, 0.65), MATS.steel);
  beam.position.set(0, 15.1, 0);
  g.add(beam);

  const signTex = makeSignTexture(text, bgHex, '#ffffff', subtext);
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 1.95, 0.24),
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissive: 0x111827,
      emissiveMap: signTex,
      emissiveIntensity: 0.32,
      roughness: 0.38,
    })
  );
  board.position.set(0, 14.0, 0.28);
  g.add(board);

  [-3.4, 0, 3.4].forEach((x) => {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), MATS.headlight);
    lamp.position.set(x, 12.85, 0.38);
    g.add(lamp);
  });

  return g;
}

/**
 * Authentic Local City Bus-Stop Shelter & Route Board (Displays each city's real local bus stops!)
 */
export function createBusStopSign(stopName, cityConfig = null) {
  const g = new THREE.Group();
  const bg = cityConfig?.gantryBg || '#045d32';
  const accentHex = cityConfig?.vehicle?.bodyColor ?? 0xf6b900;
  const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.4, metalness: 0.25 });

  // Shelter posts & cantilevered shade roof
  [-1.2, 1.2].forEach((z) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 3.0, 10), MATS.steel);
    post.position.set(0, 1.5, z);
    g.add(post);
  });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.14, 3.0), accentMat);
  roof.position.set(0.3, 3.05, 0);
  roof.rotation.z = -0.08;
  g.add(roof);

  // Bench inside shelter
  const bench = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 2.2), MATS.concrete);
  bench.position.set(-0.1, 0.55, 0);
  g.add(bench);

  // Crisp HD Bus Stop Sign facing the oncoming runner!
  const signTex = makeSignTexture(stopName, bg, '#fef08a', `${cityConfig?.shortLabel || 'LAGOS'} BUS STOP`);
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.85, 0.14),
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissive: 0x0f172a,
      emissiveMap: signTex,
      emissiveIntensity: 0.35,
      roughness: 0.35,
    })
  );
  board.position.set(0.2, 3.65, 0);
  g.add(board);

  return enableShadows(g);
}

/**
 * Dynamic Shimmering Road Water Puddle (for coastal Lagos, rain-slicked Port Harcourt & Atlantic Accra!)
 */
export function createRoadPuddle(cityConfig = null) {
  const isPH = cityConfig?.id === 'portharcourt';
  const mat = new THREE.MeshPhysicalMaterial({
    color: isPH ? 0x164e63 : 0x1e3a5f,
    roughness: 0.04,
    metalness: 0.32,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(1.35, 22), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.scale.set(1.0 + Math.random() * 0.45, 1.35 + Math.random() * 0.75, 1);
  mesh.position.y = 0.025;
  return mesh;
}

/**
 * 5 Iconic 3D Nigerian City Skyline Landmarks!
 * (National Theatre Lagos, Cocoa House Ibadan, Zuma Rock Abuja, PH Refinery Flare, Benin Bronze Monument!)
 */
export function createCityLandmark(landmarkId) {
  const g = new THREE.Group();

  if (landmarkId === 'zuma_rock') {
    // ABUJA: Towering Zuma/Aso Rock + Gleaming Gold-Domed Abuja National Mosque (Green/White/Gold matching Abuja Taxis!)
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x4b4642, roughness: 0.92, metalness: 0.05 });
    const main = new THREE.Mesh(new THREE.DodecahedronGeometry(26, 2), rockMat);
    main.scale.set(1.45, 1.35, 0.85);
    main.position.set(-22, 16, -104);
    g.add(main);

    const mosqueBase = new THREE.Mesh(new THREE.BoxGeometry(18, 12, 14), MATS.white);
    mosqueBase.position.set(24, 6, -90);
    g.add(mosqueBase);
    const greenTrim = new THREE.Mesh(
      new THREE.BoxGeometry(18.6, 2.2, 14.6),
      new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.4 })
    );
    greenTrim.position.set(24, 11.5, -90);
    g.add(greenTrim);
    const goldDome = new THREE.Mesh(new THREE.SphereGeometry(7.2, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), MATS.gold);
    goldDome.position.set(24, 12.2, -90);
    g.add(goldDome);
    [-8, 8].forEach((mx) => {
      const minaret = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 24, 12), MATS.white);
      minaret.position.set(24 + mx, 12, -90);
      g.add(minaret);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.8, 10), MATS.gold);
      spire.position.set(24 + mx, 25.5, -90);
      g.add(spire);
    });
  } else if (landmarkId === 'cocoa_house') {
    // OYO (IBADAN): Towering Heritage Cocoa House Skyscraper + Brown Roof Hills!
    const towerMat = new THREE.MeshStandardMaterial({ color: 0xe7d3b8, roughness: 0.72 });
    const bandMat = new THREE.MeshStandardMaterial({ color: 0x6b2714, roughness: 0.65 });
    const tower = new THREE.Mesh(new THREE.BoxGeometry(14, 42, 10), towerMat);
    tower.position.set(26, 21, -86);
    g.add(tower);
    for (let y = 6; y <= 38; y += 5) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(14.6, 1.4, 10.6), bandMat);
      band.position.set(26, y, -86);
      g.add(band);
    }
    const signTex = makeSignTexture('COCOA HOUSE', '#6b2714', '#fef08a', 'IBADAN • OYO');
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 2.8),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    sign.position.set(26, 37, -80.4);
    g.add(sign);
  } else if (landmarkId === 'ph_refinery') {
    // PORT HARCOURT: Iconic Rivers Sky-Blue Civic & Energy Towers + Glowing Orange Gas Flare!
    const phBlueMat = new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.5, clearcoat: 0.6 });
    [-1, 1].forEach((side) => {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.9, 34, 14), phBlueMat);
      stack.position.set(side * 24, 17, -90);
      g.add(stack);
      const flare = new THREE.Mesh(new THREE.ConeGeometry(2.8, 8.0, 10), MATS.ember);
      flare.position.set(side * 24, 37.5, -90);
      g.add(flare);
    });
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 12, 22), MATS.uberSilver);
    tank.position.set(-24, 6, -78);
    g.add(tank);
    const blueRing = new THREE.Mesh(new THREE.CylinderGeometry(8.7, 8.7, 2.4, 22), phBlueMat);
    blueRing.position.set(-24, 8, -78);
    g.add(blueRing);
  } else if (landmarkId === 'benin_bronze') {
    // BENIN CITY (EDO): Monumental Royal Benin Bronze Crown & Red-Clay Heritage Pillar!
    const clayMat = new THREE.MeshStandardMaterial({ color: 0x8c2d19, roughness: 0.85 });
    const bronzeMat = new THREE.MeshPhysicalMaterial({
      color: 0xb87333,
      roughness: 0.28,
      metalness: 0.9,
      clearcoat: 0.5,
    });
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(7, 9, 14, 16), clayMat);
    pedestal.position.set(22, 7, -86);
    g.add(pedestal);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.8, 12, 18), bronzeMat);
    head.position.set(22, 20, -86);
    g.add(head);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(5.6, 9, 14), MATS.gold);
    crown.position.set(22, 30, -86);
    g.add(crown);
  } else if (landmarkId === 'black_star_gate') {
    // ACCRA, GHANA: Monumental Black Star Independence Arch!
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf1ece1, roughness: 0.72 });
    [-10, 10].forEach((x) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(6, 22, 6), stoneMat);
      col.position.set(24 + x, 11, -92);
      g.add(col);
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(28, 6.5, 7), stoneMat);
    lintel.position.set(24, 24, -92);
    g.add(lintel);
    // Iconic Giant Black Star on top!
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(4.2, 0), MATS.black);
    star.scale.set(1.15, 1.15, 0.35);
    star.position.set(24, 31.5, -92);
    g.add(star);
    const signTex = makeSignTexture('BLACK STAR • ACCRA', '#b91c1c', '#facc15', 'FREEDOM & JUSTICE');
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(20, 4.2), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(24, 24, -88.3);
    g.add(sign);
  } else if (landmarkId === 'golden_stool') {
    // KUMASI, GHANA: Monumental Royal Ashanti Golden Stool!
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(7, 9, 14, 16), new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.75 }));
    ped.position.set(24, 7, -90);
    g.add(ped);
    const kenteBand = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 8.2, 3.5, 16), MATS.gold);
    kenteBand.position.set(24, 11, -90);
    g.add(kenteBand);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.2, 10, 14), MATS.gold);
    pillar.position.set(24, 19, -90);
    g.add(pillar);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(15, 2.8, 7), MATS.gold);
    seat.position.set(24, 25, -90);
    g.add(seat);
  } else if (landmarkId === 'kano_gate') {
    // KANO, NIGERIA: Ancient Hausa Ochre Tubali City Wall & Kofar Nassarawa Archway (Ochre + Indigo matching Kano Bus!)
    const adobeMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.92 });
    const indigoMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.65 });
    [-11, 11].forEach((x) => {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 5.4, 24, 12), adobeMat);
      tower.position.set(24 + x, 12, -92);
      g.add(tower);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(3.6, 6.5, 10), adobeMat);
      spire.position.set(24 + x, 27, -92);
      g.add(spire);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 2.5, 12), indigoMat);
      band.position.set(24 + x, 19, -92);
      g.add(band);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(24, 7.5, 6), adobeMat);
    bridge.position.set(24, 18, -92);
    g.add(bridge);
    const signTex = makeSignTexture('KOFAR NASSARAWA', '#1e3a8a', '#fef08a', 'ANCIENT KANO');
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(18, 4), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(24, 18, -88.8);
    g.add(sign);
  } else if (landmarkId === 'milliken_hill') {
    // ENUGU, NIGERIA: Rolling Emerald Milliken Hills & Coal-Slate 042 Arch!
    const hillMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.88 });
    const coalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.3 });
    const h1 = new THREE.Mesh(new THREE.DodecahedronGeometry(27, 2), hillMat);
    h1.scale.set(1.6, 0.95, 0.9);
    h1.position.set(24, 11, -104);
    g.add(h1);
    const h2 = new THREE.Mesh(new THREE.DodecahedronGeometry(21, 2), hillMat);
    h2.scale.set(1.4, 0.85, 0.8);
    h2.position.set(-18, 9, -110);
    g.add(h2);
    const coalPillar = new THREE.Mesh(new THREE.BoxGeometry(16, 16, 5), coalMat);
    coalPillar.position.set(24, 8, -88);
    g.add(coalPillar);
    const signTex = makeSignTexture('ENUGU • COAL CITY', '#1e293b', '#10b981', 'MILLIKEN HILL • 042');
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.8), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(24, 12, -85.3);
    g.add(sign);
  } else if (landmarkId === 'cape_coast_castle') {
    // CAPE COAST, GHANA: Iconic Whitewashed Atlantic Fortress Ramparts & Ocean Bay!
    const fortMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
    const mainWall = new THREE.Mesh(new THREE.BoxGeometry(34, 15, 10), fortMat);
    mainWall.position.set(22, 7.5, -92);
    g.add(mainWall);
    [-14, 0, 14].forEach((bx) => {
      const bastion = new THREE.Mesh(new THREE.BoxGeometry(8, 21, 11), fortMat);
      bastion.position.set(22 + bx, 10.5, -92);
      g.add(bastion);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.4, 11.5), trimMat);
      cap.position.set(22 + bx, 21.4, -92);
      g.add(cap);
    });
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 12, 8), MATS.steel);
    flagPole.position.set(22, 27, -92);
    g.add(flagPole);
    const signTex = makeSignTexture('CAPE COAST CASTLE', '#0369a1', '#fef08a', 'CENTRAL • GHANA 🇬🇭');
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(20, 4.2), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(22, 12, -86.6);
    g.add(sign);
  } else if (landmarkId === 'takoradi_harbour') {
    // TAKORADI (TAADI), GHANA: Western Oil-City Harbour Cranes & Carnival Arch!
    const craneOrange = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35, metalness: 0.45 });
    const craneBlue = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.45 });
    [-12, 10].forEach((cx, idx) => {
      const mat = idx === 0 ? craneOrange : craneBlue;
      const tower = new THREE.Mesh(new THREE.BoxGeometry(3.2, 32, 3.2), mat);
      tower.position.set(22 + cx, 16, -92);
      g.add(tower);
      const boom = new THREE.Mesh(new THREE.BoxGeometry(18, 2.2, 2.2), mat);
      boom.position.set(22 + cx - 4, 30, -92);
      boom.rotation.z = 0.24;
      g.add(boom);
    });
    const signTex = makeSignTexture('TAKORADI HARBOUR', '#ea580c', '#fef08a', 'TAADI • OIL CITY 🇬🇭');
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(18, 4), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(22, 11, -86.5);
    g.add(sign);
  } else if (landmarkId === 'tamale_mosque') {
    // TAMALE, GHANA: Northern Savannah Golden-White Central Mosque & Minarets!
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.6 });
    const domeMat = new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.45, clearcoat: 0.7 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(24, 13, 14), wallMat);
    base.position.set(22, 6.5, -92);
    g.add(base);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(7.8, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), domeMat);
    dome.position.set(22, 13, -92);
    g.add(dome);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(1.1, 4.2, 10), MATS.gold);
    finial.position.set(22, 22.5, -92);
    g.add(finial);
    [-11, 11].forEach((mx) => {
      const minaret = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.7, 27, 12), wallMat);
      minaret.position.set(22 + mx, 13.5, -92);
      g.add(minaret);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.8, 4.5, 10), MATS.gold);
      cap.position.set(22 + mx, 28.5, -92);
      g.add(cap);
    });
    const signTex = makeSignTexture('TAMALE CENTRAL', '#b45309', '#fef08a', 'NORTHERN SAVANNAH 🇬🇭');
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(18, 3.8), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(22, 8.5, -84.6);
    g.add(sign);
  } else if (landmarkId === 'tema_port_cranes') {
    // TEMA, GHANA: Giant Harbour STS Port Cranes + Stacked Colorful Shipping Containers!
    const craneBlue = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.5 });
    const craneGold = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.4 });
    [-10, 10].forEach((cx) => {
      const leg1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 34, 2.4), craneBlue);
      leg1.position.set(22 + cx, 17, -92);
      g.add(leg1);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(22, 2.5, 2.5), craneGold);
      arm.position.set(22 + cx - 5, 33, -92);
      g.add(arm);
    });
    [0xe11d48, 0x2563eb, 0x059669, 0xea580c].forEach((col, i) => {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(9.5, 4.2, 4.6),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.42, metalness: 0.35 })
      );
      box.position.set(16 + (i % 2) * 11, 2.1 + Math.floor(i / 2) * 4.3, -86);
      g.add(box);
    });
    const signTex = makeSignTexture('TEMA PORT • 0°', '#0284c7', '#fef08a', 'HARBOUR CONTAINER YARD 🇬🇭');
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(18, 4), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(22, 22, -88.5);
    g.add(sign);
  } else {
    // LAGOS: Iconic National Theatre Fluted Crown Dome with Eko Golden-Yellow Rim matching Lagos Danfos!
    const domeMat = new THREE.MeshStandardMaterial({ color: 0xded9ce, roughness: 0.65 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(18, 13, 12, 24), domeMat);
    base.position.set(24, 6, -92);
    g.add(base);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(20, 17, 5, 24), MATS.danfoYellow);
    crown.position.set(24, 14, -92);
    g.add(crown);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(15, 19, 3.5, 24), MATS.white);
    cap.position.set(24, 18, -92);
    g.add(cap);
  }

  return g;
}

/**
 * Overhead Sagging NEPA Electric Cables + Colorful Market Bunting (RAISED HIGH above bus-roof jumps!)
 */
export function createOverheadWiresAndBunting(withFlags = true) {
  const g = new THREE.Group();

  // Two sagging NEPA cables placed high at y=12.6..13.0m so they NEVER obstruct bus-roof views!
  [12.6, 13.0].forEach((y) => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-6.1, y, 0),
      new THREE.Vector3(0, y - 0.75, 0),
      new THREE.Vector3(6.1, y, 0)
    );
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.025, 5, false), MATS.wireBlack);
    g.add(tube);
  });

  if (withFlags) {
    const flagColors = [0x00a859, 0xfacc15, 0xef4444, 0xffffff, 0x2563eb];
    for (let i = -5; i <= 5; i++) {
      const t = (i + 5) / 10;
      const x = -5.0 + t * 10.0;
      const sag = Math.sin(t * Math.PI) * 0.72;
      const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.48, 3),
        new THREE.MeshBasicMaterial({ color: flagColors[Math.abs(i) % flagColors.length], side: THREE.DoubleSide })
      );
      flag.rotation.z = Math.PI;
      flag.position.set(x, 12.35 - sag, 0);
      g.add(flag);
    }
  }

  return g;
}

/**
 * Road Obstacle: Smoky Street Suya Grill Stand
 */
export function createSuyaStand() {
  const g = new THREE.Group();

  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 1.65, 16, 1, false, 0, Math.PI),
    MATS.rustMetal
  );
  drum.rotation.z = Math.PI / 2;
  drum.rotation.x = Math.PI;
  drum.position.y = 1.02;
  g.add(drum);

  [
    [-0.72, 0.46, -0.32],
    [0.72, 0.46, -0.32],
    [-0.72, 0.46, 0.32],
    [0.72, 0.46, 0.32],
  ].forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.92, 8), MATS.black);
    leg.position.set(x, y, z);
    g.add(leg);
  });

  const embers = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 0.72), MATS.ember);
  embers.position.y = 1.04;
  g.add(embers);

  for (let i = -2; i <= 2; i++) {
    const meat = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.46, 6, 8), MATS.suyaMeat);
    meat.rotation.x = Math.PI / 2;
    meat.position.set(i * 0.26, 1.14, 0);
    g.add(meat);
  }

  return enableShadows(g);
}

export function createSuyaPickup() {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.18, 8), MATS.wood);
  stick.rotation.z = 0.5;
  g.add(stick);

  for (let i = -1; i <= 1; i++) {
    const chunk = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.18, 1),
      i === 0 ? MATS.suyaSpice : MATS.suyaMeat
    );
    chunk.position.set(i * -0.14, i * 0.24, 0);
    g.add(chunk);
  }

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.048, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0xff7b24, emissive: 0xff5a1f, emissiveIntensity: 1.6 })
  );
  g.add(ring);

  return g;
}

export function createRoadBarrier() {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.42, 0.22), MATS.barrierYellow);
  board.position.y = 0.76;
  g.add(board);

  for (let i = -2; i <= 2; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 0.24), MATS.black);
    stripe.position.set(i * 0.42, 0.76, 0);
    g.add(stripe);
  }

  [-0.85, 0.85].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.96, 10), MATS.barrierRed);
    leg.position.set(x, 0.48, 0);
    g.add(leg);
  });

  // Glowing warning beacon on top!
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), MATS.hazardOrange);
  beacon.position.set(0, 1.05, 0);
  g.add(beacon);

  return enableShadows(g);
}

export function createOverheadCanopy() {
  const g = new THREE.Group();

  [-1.08, 1.08].forEach((x) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.75, 10), MATS.rustMetal);
    pole.position.set(x, 1.38, 0);
    g.add(pole);
  });

  const bannerTex = makeSignTexture('SLIDE UNDER!', '#d92626', '#ffd13b', 'LAGOS MARKET');
  const banner = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 1.15, 0.35),
    new THREE.MeshStandardMaterial({ map: bannerTex, emissive: 0x450a0a, emissiveIntensity: 0.45 })
  );
  banner.position.y = 1.98;
  g.add(banner);

  return enableShadows(g);
}

export function createOpenGutter() {
  const g = new THREE.Group();
  const hole = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.08, 1.4),
    new THREE.MeshStandardMaterial({ color: 0x06141d, roughness: 0.12, metalness: 0.6 })
  );
  hole.position.y = 0.04;
  g.add(hole);

  const rim = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.14, 1.56), MATS.concrete);
  rim.position.y = 0.02;
  g.add(rim);

  return g;
}

export function createNairaCoin(isBigNote = false) {
  const g = new THREE.Group();
  if (isBigNote) {
    const note = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.4, 0.05), MATS.nairaNote);
    g.add(note);
  } else {
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.09, 22), MATS.gold);
    coin.rotation.x = Math.PI / 2;
    g.add(coin);
  }
  return g;
}

export function createVehiclePickup(type) {
  const g = new THREE.Group();
  const color =
    type === 'private_jet'
      ? 0x22d3ee
      : type === 'gle'
      ? 0xffd13b
      : type === 'uber'
      ? 0x38bdf8
      : 0xff4b4b;
  const label =
    type === 'private_jet'
      ? 'PRIVATE JET ✈️'
      : type === 'gle'
      ? 'GLE BENZ'
      : type === 'uber'
      ? 'UBER'
      : 'OKADA BIKE';

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.08, 12, 28),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.8 })
  );
  ring.position.y = 1.05;
  g.add(ring);

  const signTex = makeSignTexture(label, '#09120e', '#ffd13b', type === 'private_jet' ? 'FLY SKY HIGH' : 'PICKUP');
  const badge = new THREE.Mesh(
    new THREE.BoxGeometry(1.32, 0.44, 0.14),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: color, emissiveIntensity: 0.5 })
  );
  badge.position.y = 1.05;
  g.add(badge);

  return g;
}

/**
 * SCULPTED 3D Stunt Street Ramp leading smoothly onto Danfo / Tro-Tro / Micra / City Bus Roofs!
 * Length = 6.0 (z: +3.0 low entrance -> -3.0 top plateau at targetHeight)!
 */
export function createBusRamp(targetHeight = 2.52) {
  const g = new THREE.Group();
  const halfLen = 3.0;
  const topH = targetHeight;

  // Wedge profile with a subtle flat top lip (-3.0 to -2.55) so climbing into Bus 1 roof looks & feels seamless!
  const shape = new THREE.Shape();
  shape.moveTo(-halfLen, 0);
  shape.lineTo(halfLen, 0);
  shape.lineTo(-halfLen + 0.45, topH);
  shape.lineTo(-halfLen, topH);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: 2.15, bevelEnabled: false });
  geo.translate(0, 0, -1.075);
  geo.rotateY(-Math.PI / 2);

  const body = new THREE.Mesh(geo, MATS.steel);
  g.add(body);

  // Glowing yellow-black chevron ramp surface on the incline!
  const runLen = halfLen * 2 - 0.45;
  const slopeLen = Math.hypot(runLen, topH);
  const slopeAngle = Math.atan2(topH, runLen);
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 256, 512);
  ctx.strokeStyle = '#ffd13b';
  ctx.lineWidth = 28;
  for (let y = 55; y < 500; y += 105) {
    ctx.beginPath();
    ctx.moveTo(32, y + 55);
    ctx.lineTo(128, y);
    ctx.lineTo(224, y + 55);
    ctx.stroke();
  }
  const deckTex = new THREE.CanvasTexture(canvas);
  deckTex.colorSpace = THREE.SRGBColorSpace;

  const deck = new THREE.Mesh(
    new THREE.PlaneGeometry(2.08, slopeLen),
    new THREE.MeshStandardMaterial({
      map: deckTex,
      emissive: 0x422006,
      emissiveMap: deckTex,
      emissiveIntensity: 0.52,
      roughness: 0.48,
    })
  );
  deck.position.set(0, topH * 0.5 + 0.025, 0.225);
  deck.rotation.x = -Math.PI / 2 + slopeAngle;
  g.add(deck);

  // Bright yellow safety side-rails along the ramp edges so it pops clearly in traffic!
  [-1.08, 1.08].forEach((x) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, slopeLen), MATS.gold);
    rail.position.set(x, topH * 0.5 + 0.08, 0.225);
    rail.rotation.x = slopeAngle;
    g.add(rail);
  });

  // Flat top transition plate meeting the bus roof edge cleanly
  const topLip = new THREE.Mesh(
    new THREE.BoxGeometry(2.14, 0.08, 0.52),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
  );
  topLip.position.set(0, topH - 0.01, -halfLen + 0.25);
  g.add(topLip);

  return enableShadows(g);
}

/**
 * SCULPTED 3D Odogwu Private Jet (Flying Sky Boost Perk!)
 * Glossy Pearl White & 24K Gold Gulfstream Jet with Swept Wings & Glowing Jet Flames!
 */
export function createPrivateJet(plateText = 'EKO 234') {
  const g = new THREE.Group();

  const whiteMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.1,
    metalness: 0.25,
    clearcoat: 1.0,
  });
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
  });

  // Sleek Cylindrical Fuselage (flies forward along -Z)
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 3.6, 12, 20), whiteMat);
  hull.rotation.x = Math.PI / 2;
  g.add(hull);

  // Gold Luxury Stripe along both sides
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.99, 0.14, 3.5), MATS.gold);
  g.add(stripe);

  // Tinted Cockpit Windshield
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), MATS.glassTint);
  cockpit.scale.set(0.92, 0.72, 1.35);
  cockpit.position.set(0, 0.18, -1.55);
  g.add(cockpit);

  // Swept Delta Main Wings + Gold Winglets
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 1.05), whiteMat);
    wing.position.set(side * 1.45, -0.1, 0.25);
    wing.rotation.y = side * -0.34;
    g.add(wing);

    const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.45), MATS.gold);
    winglet.position.set(side * 2.66, 0.12, 0.65);
    winglet.rotation.z = side * -0.22;
    g.add(winglet);

    // Rear Twin Turbofan Engines + Glowing Afterburner Cones!
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 1.0, 14), MATS.chrome);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(side * 0.68, 0.12, 1.35);
    g.add(pod);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 10), flameMat);
    flame.rotation.x = Math.PI / 2;
    flame.position.set(side * 0.68, 0.12, 2.28);
    g.add(flame);
  });

  // Tall Vertical Tail Fin + Horizontal Stabilizer
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 0.95), MATS.thiefHoodieSolid);
  tail.position.set(0, 0.78, 1.75);
  tail.rotation.x = -0.3;
  g.add(tail);

  const hStab = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.48), whiteMat);
  hStab.position.set(0, 1.32, 1.95);
  g.add(hStab);

  // Custom tail plate badge on rear wing
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.85, 0.26),
    new THREE.MeshBasicMaterial({ map: createNigeriaPlateTexture(plateText), side: THREE.DoubleSide })
  );
  plate.position.set(0, 0.45, 2.24);
  g.add(plate);

  return enableShadows(g);
}

/**
 * COMPLETE 3-LANE POLICE BLOCKADE + FULL 3-LANE INTERSECTING T-JUNCTION SIDE ROAD!
 * Includes a large 3D advance highway billboard 32 units ahead ("SWIPE RIGHT/LEFT TO TURN").
 */
export function createTJunctionBlockade(turnSide, cityConfig) {
  const g = new THREE.Group();

  // 1. FULL 3-LANE INTERSECTING BRANCH ROAD stretching 42 units to turnSide (-1 left / +1 right)!
  const branchRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(44, 10.6),
    new THREE.MeshStandardMaterial({ color: 0x24272c, roughness: 0.86 })
  );
  branchRoad.rotation.x = -Math.PI / 2;
  branchRoad.position.set(turnSide * 22, 0.03, 5.5);
  g.add(branchRoad);

  // Branch road white dashed lane dividers & curbs
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  for (let x = 6; x < 40; x += 6) {
    [-1.6, 1.6].forEach((zOff) => {
      const d = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.18), dashMat);
      d.rotation.x = -Math.PI / 2;
      d.position.set(turnSide * x, 0.05, 5.5 + zOff);
      g.add(d);
    });
  }

  // Glowing golden turn chevrons painted right on the intersection asphalt!
  const arrowCanvas = document.createElement('canvas');
  arrowCanvas.width = 256;
  arrowCanvas.height = 256;
  const actx = arrowCanvas.getContext('2d');
  actx.strokeStyle = '#ffd13b';
  actx.lineWidth = 26;
  actx.beginPath();
  if (turnSide > 0) {
    actx.moveTo(40, 128);
    actx.lineTo(205, 128);
    actx.moveTo(145, 68);
    actx.lineTo(208, 128);
    actx.lineTo(145, 188);
  } else {
    actx.moveTo(216, 128);
    actx.lineTo(51, 128);
    actx.moveTo(111, 68);
    actx.lineTo(48, 128);
    actx.lineTo(111, 188);
  }
  actx.stroke();
  const arrowTex = new THREE.CanvasTexture(arrowCanvas);
  const roadArrow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 5.5),
    new THREE.MeshBasicMaterial({ map: arrowTex, transparent: true })
  );
  roadArrow.rotation.x = -Math.PI / 2;
  roadArrow.position.set(0, 0.06, 6.5);
  g.add(roadArrow);

  // 2. COMPLETE IMPASSABLE 3-LANE POLICE BLOCKADE straight ahead (z = -1.5)!
  const van1 = createPolicePatrolVan();
  van1.position.set(-2.3, 0, -1.8);
  van1.rotation.y = 0.55;
  g.add(van1);

  const van2 = createPolicePatrolVan();
  van2.position.set(2.3, 0, -1.8);
  van2.rotation.y = -0.55;
  g.add(van2);

  [-3.2, 0, 3.2].forEach((x) => {
    const bar = createRoadBarrier();
    bar.position.set(x, 0, 0.6);
    g.add(bar);
  });

  // Giant Red Overhead Blockade Warning Banner right above the blockade
  const blockSign = createExpresswayGantry(
    'POLICE BLOCKADE • TURN!',
    turnSide > 0 ? 'SWIPE RIGHT → NEW DISTRICT' : '← SWIPE LEFT • NEW DISTRICT',
    '#b91c1c'
  );
  blockSign.position.set(0, 0, 0.5);
  g.add(blockSign);

  // 3. LARGE ADVANCE 3D HIGHWAY JUNCTION BILLBOARD 30 units AHEAD so player has plenty of reaction time!
  const bbGroup = new THREE.Group();
  bbGroup.position.set(turnSide * 5.6, 0, 30);

  const bbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 5.2, 10), MATS.steel);
  bbPole.position.set(0, 2.6, 0);
  bbGroup.add(bbPole);

  const bbCanvas = document.createElement('canvas');
  bbCanvas.width = 512;
  bbCanvas.height = 240;
  const ctx = bbCanvas.getContext('2d');
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(0, 0, 512, 240);
  ctx.strokeStyle = '#ffd13b';
  ctx.lineWidth = 14;
  ctx.strokeRect(8, 8, 496, 224);

  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 38px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('T-JUNCTION BLOCKADE!', 256, 72);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText(turnSide > 0 ? 'SWIPE RIGHT →' : '← SWIPE LEFT', 256, 158);

  const bbTex = new THREE.CanvasTexture(bbCanvas);
  bbTex.colorSpace = THREE.SRGBColorSpace;
  const bbMesh = new THREE.Mesh(
    new THREE.BoxGeometry(5.0, 2.2, 0.28),
    new THREE.MeshStandardMaterial({
      map: bbTex,
      emissive: 0x450a0a,
      emissiveMap: bbTex,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    })
  );
  bbMesh.position.set(turnSide < 0 ? 1.2 : -1.2, 4.7, 0);
  bbGroup.add(bbMesh);
  g.add(bbGroup);

  g.userData.sirensList = [van1.userData.sirens, van2.userData.sirens].filter(Boolean);
  return g;
}

export function createShortcutGate(side) {
  const g = new THREE.Group();

  const post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.6, 10), MATS.concrete);
  post1.position.set(0, 1.8, -1.6);
  g.add(post1);

  const post2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.6, 10), MATS.concrete);
  post2.position.set(0, 1.8, 1.6);
  g.add(post2);

  const top = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, 3.6), MATS.black);
  top.position.set(0, 3.45, 0);
  g.add(top);

  const signTex = makeSignTexture(
    'SHORTCUT',
    '#0a2e1a',
    '#ffd13b',
    side < 0 ? '← SWIPE LEFT' : 'SWIPE RIGHT →'
  );
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.9),
    new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide })
  );
  sign.position.set(side < 0 ? 0.32 : -0.32, 3.45, 0);
  sign.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
  g.add(sign);

  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 3.1),
    new THREE.MeshBasicMaterial({
      color: 0xffd13b,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
    })
  );
  glow.position.set(0, 1.55, 0);
  glow.rotation.y = Math.PI / 2;
  g.add(glow);

  // Advance In-World 3D Roadside Billboard 26 units AHEAD of the alley!
  // Tells the player cleanly inside the 3D world with zero screen overlay clutter!
  const bbGroup = new THREE.Group();
  bbGroup.position.set(side * 1.15, 0, 26);

  const bbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 4.6, 10), MATS.steel);
  bbPole.position.set(0, 2.3, 0);
  bbGroup.add(bbPole);

  const bbFrame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.9, 0.24), MATS.black);
  bbFrame.position.set(side < 0 ? 0.9 : -0.9, 4.35, 0);
  bbGroup.add(bbFrame);

  const bbCanvas = document.createElement('canvas');
  bbCanvas.width = 512;
  bbCanvas.height = 220;
  const ctx = bbCanvas.getContext('2d');
  ctx.fillStyle = '#0b3b22';
  ctx.fillRect(0, 0, 512, 220);
  ctx.strokeStyle = '#ffd13b';
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, 496, 204);

  ctx.fillStyle = '#ffd13b';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SHORTCUT UP AHEAD', 256, 74);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(side < 0 ? '← SWIPE LEFT TO FOLLOW' : 'SWIPE RIGHT TO FOLLOW →', 256, 146);

  const bbTex = new THREE.CanvasTexture(bbCanvas);
  bbTex.colorSpace = THREE.SRGBColorSpace;
  const bbFace = new THREE.Mesh(
    new THREE.PlaneGeometry(4.15, 1.68),
    new THREE.MeshStandardMaterial({
      map: bbTex,
      emissive: 0x0a2e1a,
      emissiveMap: bbTex,
      emissiveIntensity: 0.35,
      roughness: 0.35,
    })
  );
  bbFace.position.set(side < 0 ? 0.9 : -0.9, 4.35, 0.14);
  bbGroup.add(bbFace);

  // Subtle top billboard spotlights
  [-1.1, 1.1].forEach((ox) => {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), MATS.headlight);
    bulb.position.set((side < 0 ? 0.9 : -0.9) + ox, 5.4, 0.25);
    bbGroup.add(bulb);
  });

  g.add(bbGroup);
  return g;
}

export function createLagosBuilding(cityConfig = null) {
  const g = new THREE.Group();

  const bStyle = cityConfig?.buildingStyle || 'lagos';
  const isAbuja = Boolean(cityConfig?.modernGlass);
  const isOyo = bStyle === 'brown_roofs';
  const isKano = bStyle === 'hausa_tubali';
  const isKumasi = bStyle === 'ashanti_kente';

  const w = 4.8 + Math.random() * 2.8;
  const h = (isAbuja ? 8.8 : isKano ? 5.2 : 5.8) + Math.random() * (isAbuja ? 8.8 : 5.8);
  const d = 5.0 + Math.random() * 2.8;

  const facades = getCityBuildingMaterials(cityConfig);
  const facadeMat = facades[Math.floor(Math.random() * facades.length)];
  const building = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), facadeMat);
  building.position.y = h / 2;
  g.add(building);

  const roofMat = new THREE.MeshStandardMaterial({
    color: cityConfig?.roofColor ?? 0x5c4a3f,
    roughness: isOyo || isKano ? 0.88 : 0.62,
    metalness: isOyo ? 0.42 : 0.28,
  });

  if (isOyo) {
    // Iconic Ibadan Pitched Rusty-Brown Corrugated Roof ("City of Brown Roofs"!)
    const pitched = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 2.5, 4), roofMat);
    pitched.rotation.y = Math.PI / 4;
    pitched.position.y = h + 1.22;
    g.add(pitched);
  } else if (isKano) {
    // Authentic Northern Hausa Tubali parapet + corner horn pinnacles ("zankwaye")!
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.55, d + 0.35), roofMat);
    parapet.position.y = h + 0.28;
    g.add(parapet);
    [
      [-w * 0.46, -d * 0.46],
      [w * 0.46, -d * 0.46],
      [-w * 0.46, d * 0.46],
      [w * 0.46, d * 0.46],
    ].forEach(([px, pz]) => {
      const pinnacle = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.35, 6), roofMat);
      pinnacle.position.set(px, h + 1.15, pz);
      g.add(pinnacle);
    });
  } else {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, 0.4, d + 0.45), roofMat);
    roof.position.y = h + 0.2;
    g.add(roof);
  }

  // Kumasi Royal Ashanti Kente Gold-Green-Red Trim Band!
  if (isKumasi) {
    const kente = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.38, d + 0.14), MATS.gold);
    kente.position.y = h - 0.5;
    g.add(kente);
  }

  const awningColors = cityConfig?.awningColors || [0x00a859, 0xd92626, 0x2563eb, 0xf59e0b, 0x9333ea];
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.2, 0.22, 1.4),
    new THREE.MeshStandardMaterial({
      color: awningColors[Math.floor(Math.random() * awningColors.length)],
      roughness: 0.48,
    })
  );
  awning.position.set(0, 2.35, d / 2 + 0.55);
  awning.rotation.x = 0.24;
  g.add(awning);

  return g;
}

export function createPalmTree() {
  const g = new THREE.Group();

  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27 - i * 0.02, 0.3 - i * 0.02, 1.15, 10),
      MATS.trunk
    );
    seg.position.set(Math.sin(i * 0.22) * 0.28, 0.55 + i * 1.05, 0);
    seg.rotation.z = -Math.cos(i * 0.22) * 0.07;
    g.add(seg);
  }

  const crownPos = new THREE.Vector3(Math.sin(1.1) * 0.28, 6.45, 0);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const frondPivot = new THREE.Group();
    frondPivot.position.copy(crownPos);
    frondPivot.rotation.y = ang;

    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.65, 5), MATS.leafGreen);
    leaf.scale.set(1.0, 1.0, 0.16);
    leaf.rotation.x = Math.PI * 0.62;
    leaf.position.set(0, 0.05, 1.25);
    frondPivot.add(leaf);
    g.add(frondPivot);
  }

  return g;
}

export function createElectricPole() {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 13.4, 12), MATS.concrete);
  pole.position.y = 6.7;
  g.add(pole);

  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.16), MATS.rustMetal);
  crossbar.position.y = 12.6;
  g.add(crossbar);

  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), MATS.headlight);
  lamp.position.set(0.95, 12.42, 0);
  g.add(lamp);

  return g;
}

/**
 * Glowing Roadside Police Baton Pickup (collect to gain +1 throwable Baton, up to max 3!)
 */
export function createBatonPickup() {
  const g = new THREE.Group();

  const aura = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.065, 10, 28),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  aura.rotation.x = Math.PI / 2;
  aura.position.y = 0.08;
  g.add(aura);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.045, 10, 24),
    new THREE.MeshBasicMaterial({ color: 0xffd13b })
  );
  ring.position.y = 0.92;
  g.add(ring);

  const baton = createThrownBaton();
  baton.position.set(0, 0.92, 0);
  baton.rotation.set(0.45, 0, -0.55);
  baton.scale.setScalar(1.22);
  g.add(baton);

  return g;
}

/**
 * High-Visibility Spinning 3D Police Baton Projectile (wood/ebony shaft + brass tip + glowing motion ring)
 */
export function createThrownBaton() {
  const g = new THREE.Group();

  const shaftMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.35,
    metalness: 0.35,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.28,
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.92, 12), shaftMat);
  g.add(shaft);

  const brassTip = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.064, 0.14, 12), MATS.gold);
  brassTip.position.y = 0.44;
  g.add(brassTip);

  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.058, 0.24, 12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 })
  );
  grip.position.y = -0.34;
  g.add(grip);

  const sideHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.24, 10), shaftMat);
  sideHandle.rotation.z = Math.PI / 2;
  sideHandle.position.set(0.12, -0.18, 0);
  g.add(sideHandle);

  const trailRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.44, 0.032, 8, 22),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
  );
  trailRing.rotation.y = Math.PI / 2;
  g.add(trailRing);

  return g;
}

/**
 * Colorful Corrugated 3D Tema Harbour Shipping Container (Subway Surfers Rooftop Parkour!)
 * Cycles vibrant crimson, cobalt, emerald, tangerine & royal violet with walkable yellow-trimmed roof!
 */
const CONTAINER_COLORS = [0xe11d48, 0x2563eb, 0x059669, 0xea580c, 0x7c3aed];
let containerColorIdx = 0;

export function createShippingContainer(cityConfig = null) {
  const g = new THREE.Group();
  const col = CONTAINER_COLORS[containerColorIdx++ % CONTAINER_COLORS.length];
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: col,
    roughness: 0.34,
    metalness: 0.38,
    clearcoat: 0.45,
  });
  const ribMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(col).multiplyScalar(0.82),
    roughness: 0.42,
    metalness: 0.42,
  });

  // Main cargo box (walkable top at y = 2.52!)
  const box = new THREE.Mesh(new THREE.BoxGeometry(2.14, 2.5, 4.96), bodyMat);
  box.position.y = 1.25;
  g.add(box);

  // Corrugated steel vertical ribs along both sides for crisp 4K detail
  for (let z = -2.1; z <= 2.1; z += 0.42) {
    const ribL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.16, 0.16), ribMat);
    ribL.position.set(-1.08, 1.25, z);
    g.add(ribL);
    const ribR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.16, 0.16), ribMat);
    ribR.position.set(1.08, 1.25, z);
    g.add(ribR);
  }

  // Heavy steel roof-edge safety rails & non-slip walkway stripes (makes container roof jump targets crystal clear!)
  [-0.96, 0.96].forEach((rx) => {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 4.98), MATS.danfoYellow);
    trim.position.set(rx, 2.51, 0);
    g.add(trim);
  });

  // Front cargo doors & locking rods
  const doorLine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.26, 0.08), MATS.black);
  doorLine.position.set(0, 1.25, 2.49);
  g.add(doorLine);
  [-0.36, 0.36].forEach((lx) => {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.22, 8), MATS.steel);
    bar.position.set(lx, 1.25, 2.52);
    g.add(bar);
  });

  const signText = cityConfig?.vehicle?.routeSign || 'TEMA PORT • GH';
  const stencilTex = makeSignTexture(signText, '#0f172a', '#fde047');
  const stencil = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.42),
    new THREE.MeshBasicMaterial({ map: stencilTex })
  );
  stencil.position.set(0, 2.02, 2.51);
  g.add(stencil);

  return enableShadows(g);
}

/**
 * SUBWAY SURFERS POWER-UP 1: 🧲 Glowing Naira Magnet Pickup
 */
export function createMagnetPickup() {
  const g = new THREE.Group();

  const floorRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.06, 10, 28),
    new THREE.MeshBasicMaterial({ color: 0x06b6d4 })
  );
  floorRing.rotation.x = Math.PI / 2;
  floorRing.position.y = 0.08;
  g.add(floorRing);

  const magGroup = new THREE.Group();
  magGroup.position.y = 1.05;

  const redMat = new THREE.MeshPhysicalMaterial({
    color: 0xef4444,
    roughness: 0.2,
    metalness: 0.45,
    clearcoat: 0.9,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.45,
  });
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.2,
    metalness: 0.85,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.35,
  });

  // U-shape horseshoe arc + 2 arms + silver magnetic poles
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.11, 12, 24, Math.PI), redMat);
  arc.rotation.z = Math.PI;
  arc.position.y = -0.14;
  magGroup.add(arc);

  [-0.32, 0.32].forEach((x) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.36, 12), redMat);
    arm.position.set(x, 0.04, 0);
    magGroup.add(arm);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.18, 12), tipMat);
    tip.position.set(x, 0.28, 0);
    magGroup.add(tip);
  });

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.036, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8 })
  );
  magGroup.add(halo);
  g.add(magGroup);

  return g;
}

/**
 * SUBWAY SURFERS POWER-UP 2: 👟 Glowing Super Sneakers Pickup (High-Jump onto Bus Roofs!)
 */
export function createSneakersPickup() {
  const g = new THREE.Group();

  const floorRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.06, 10, 28),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  floorRing.rotation.x = Math.PI / 2;
  floorRing.position.y = 0.08;
  g.add(floorRing);

  const neonMat = new THREE.MeshPhysicalMaterial({
    color: 0x22c55e,
    roughness: 0.22,
    metalness: 0.25,
    clearcoat: 0.85,
    emissive: 0x14532d,
    emissiveIntensity: 0.45,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    roughness: 0.3,
    emissive: 0xca8a04,
    emissiveIntensity: 0.35,
  });

  const pair = new THREE.Group();
  pair.position.y = 1.02;
  [-0.24, 0.24].forEach((x, idx) => {
    const shoe = new THREE.Group();
    shoe.position.set(x, idx === 0 ? 0.06 : -0.06, 0);
    shoe.rotation.x = -0.25;
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.62), soleMat);
    sole.position.y = -0.1;
    shoe.add(sole);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.48), neonMat);
    upper.position.set(0, 0.08, -0.04);
    shoe.add(upper);
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 4), MATS.gold);
    wing.rotation.z = idx === 0 ? 1.15 : -1.15;
    wing.position.set(idx === 0 ? -0.22 : 0.22, 0.14, -0.12);
    shoe.add(wing);
    pair.add(shoe);
  });

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.036, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.85 })
  );
  pair.add(halo);
  g.add(pair);

  return g;
}

/**
 * SUBWAY SURFERS POWER-UP 3: ⚡ Radiant 2× Multiplier Pickup
 */
export function createMultiplierPickup() {
  const g = new THREE.Group();

  const floorRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.06, 10, 28),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 })
  );
  floorRing.rotation.x = Math.PI / 2;
  floorRing.position.y = 0.08;
  g.add(floorRing);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 120);
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(0.65, '#f59e0b');
  grad.addColorStop(1, '#b45309');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 228, 228);
  ctx.fillStyle = '#090f18';
  ctx.font = '900 132px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('2X', 128, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: 0xf59e0b,
    emissiveMap: tex,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.35,
  });

  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.76, 0.24), mat);
  badge.position.y = 1.08;
  g.add(badge);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.64, 0.04, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xfde047 })
  );
  halo.position.y = 1.08;
  g.add(halo);

  return g;
}

/**
 * SUBWAY SURFERS DAILY CITY LETTER HUNT: Floating Golden 3D Letter Cube (L-A-G-O-S, T-E-M-A, A-C-C-R-A...)
 */
export function createLetterPickup(char = 'L') {
  const g = new THREE.Group();
  const letter = String(char || 'A').slice(0, 1).toUpperCase();

  const floorRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.055, 10, 26),
    new THREE.MeshBasicMaterial({ color: 0x19e07e })
  );
  floorRing.rotation.x = Math.PI / 2;
  floorRing.position.y = 0.08;
  g.add(floorRing);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#10b981');
  grad.addColorStop(1, '#047857');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#ffd13b';
  ctx.lineWidth = 18;
  ctx.strokeRect(12, 12, 232, 232);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 154px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 128, 138);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const cubeMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: 0x10b981,
    emissiveMap: tex,
    emissiveIntensity: 0.42,
    roughness: 0.25,
    metalness: 0.3,
  });

  const cube = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.74, 0.74), cubeMat);
  cube.position.y = 1.12;
  g.add(cube);

  return g;
}

/**
 * SUBWAY SURFERS HOVERBOARD EQUIVALENT: 🛡️ Double-Tap Street Shield Forcefield Aura!
 * Translucent glowing emerald-gold protective dome + twin spinning energy rings around the runner!
 */
export function createStreetShieldAura() {
  const g = new THREE.Group();

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.18, 24, 18),
    new THREE.MeshBasicMaterial({
      color: 0x19e07e,
      transparent: true,
      opacity: 0.18,
      wireframe: false,
      depthWrite: false,
    })
  );
  dome.position.y = 1.05;
  g.add(dome);

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.055, 10, 36),
    new THREE.MeshBasicMaterial({ color: 0xffd13b, transparent: true, opacity: 0.92 })
  );
  ring1.rotation.x = Math.PI / 2;
  ring1.position.y = 0.22;
  g.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.06, 0.045, 10, 36),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
  );
  ring2.position.y = 1.05;
  ring2.rotation.x = Math.PI * 0.35;
  g.add(ring2);

  g.userData.ring1 = ring1;
  g.userData.ring2 = ring2;
  g.userData.dome = dome;
  return g;
}
