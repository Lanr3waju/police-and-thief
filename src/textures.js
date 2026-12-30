import * as THREE from 'three';

/**
 * High-detail procedural City-Specific Road PBR Textures (Diffuse + Roughness/Bump)
 * Supports wet coastal asphalt (Lagos/PH/Accra), dusty Harmattan earth-tarmac (Kano — NOT beach sand!),
 * red laterite clay borders (Benin), brown-roof worn tarmac (Oyo), federal obsidian boulevard (Abuja),
 * coal-slate highland tarmac (Enugu), and Ashanti royal boulevard (Kumasi)!
 */
export function createAsphaltTextures(cityConfig = null) {
  const w = 1024;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2); // Crisp 4K-ready 1024x1024 procedural detail on existing 512 coordinate system!
  const vw = 512;
  const vh = 512;

  const style = cityConfig?.roadStyle || 'coastal_wet';
  const baseColor = cityConfig?.roadBase || '#1f2630';
  const shoulderColor = cityConfig?.roadShoulder || '#ffcb05';
  const edgeTint = cityConfig?.roadEdgeTint || 'rgba(0,0,0,0)';

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, vw, vh);

  // Crisp subtle tire-wear tracks in the 3 lanes
  const laneCenters = [vw * 0.21, vw * 0.5, vw * 0.79];
  laneCenters.forEach((cx) => {
    const grad = ctx.createLinearGradient(cx - 56, 0, cx + 56, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.28, style === 'kano_dusty_earth' || style === 'tamale_savannah' ? 'rgba(66,46,28,0.42)' : 'rgba(10,14,22,0.30)');
    grad.addColorStop(0.5, style === 'kano_dusty_earth' || style === 'tamale_savannah' ? 'rgba(148,116,80,0.22)' : 'rgba(56,66,82,0.14)');
    grad.addColorStop(0.72, style === 'kano_dusty_earth' || style === 'tamale_savannah' ? 'rgba(66,46,28,0.42)' : 'rgba(10,14,22,0.30)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - 56, 0, 112, vh);
  });

  // City-specific vibrant surface texture details!
  if (style === 'kano_dusty_earth' || style === 'tamale_savannah') {
    for (let i = 0; i < 18000; i++) {
      const x = Math.random() * vw;
      const y = Math.random() * vh;
      const r = (style === 'tamale_savannah' ? 96 : 74) + Math.floor(Math.random() * 44);
      const g = (style === 'tamale_savannah' ? 68 : 58) + Math.floor(Math.random() * 34);
      const b = (style === 'tamale_savannah' ? 42 : 44) + Math.floor(Math.random() * 24);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, y, 1.5, 1.5);
    }
    for (let i = 0; i < 12; i++) {
      const y0 = Math.random() * vh;
      const dGrad = ctx.createLinearGradient(0, y0, vw, y0 + 26);
      dGrad.addColorStop(0, 'rgba(196, 150, 96, 0.25)');
      dGrad.addColorStop(0.5, 'rgba(168, 126, 78, 0.12)');
      dGrad.addColorStop(1, 'rgba(196, 150, 96, 0.22)');
      ctx.fillStyle = dGrad;
      ctx.fillRect(0, y0, vw, 14 + Math.random() * 20);
    }
  } else if (style === 'benin_red_earth' || style === 'terracotta_worn') {
    for (let i = 0; i < 16000; i++) {
      const x = Math.random() * vw;
      const y = Math.random() * vh;
      const isEdge = x < 92 || x > vw - 92;
      if (isEdge && Math.random() < 0.65) {
        ctx.fillStyle = style === 'benin_red_earth' ? 'rgba(175, 56, 34, 0.56)' : 'rgba(148, 82, 44, 0.46)';
      } else {
        const v = 36 + Math.floor(Math.random() * 36);
        ctx.fillStyle = `rgb(${v + 10},${v + 2},${v - 2})`;
      }
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  } else if (style === 'federal_boulevard' || style === 'tema_port') {
    for (let i = 0; i < 14000; i++) {
      const x = Math.random() * vw;
      const y = Math.random() * vh;
      const v = 24 + Math.floor(Math.random() * 24);
      ctx.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  } else {
    for (let i = 0; i < 16000; i++) {
      const x = Math.random() * vw;
      const y = Math.random() * vh;
      const v = 28 + Math.floor(Math.random() * 40);
      ctx.fillStyle = `rgb(${v},${v + 3},${v + 8})`;
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  // City edge soil/water drainage strips along shoulders
  const leftEdge = ctx.createLinearGradient(0, 0, 74, 0);
  leftEdge.addColorStop(0, edgeTint);
  leftEdge.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = leftEdge;
  ctx.fillRect(0, 0, 74, vh);

  const rightEdge = ctx.createLinearGradient(vw, 0, vw - 74, 0);
  rightEdge.addColorStop(0, edgeTint);
  rightEdge.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rightEdge;
  ctx.fillRect(vw - 74, 0, 74, vh);

  // Subtle wet sky-tinted sheen patches painted onto coastal / harbour roads
  if (
    style === 'creek_slick' ||
    style === 'coastal_wet' ||
    style === 'accra_atlantic' ||
    style === 'cape_coast_turquoise' ||
    style === 'takoradi_harbour'
  ) {
    const patchCount = style === 'creek_slick' ? 6 : 3;
    for (let i = 0; i < patchCount; i++) {
      const px = 65 + Math.random() * (vw - 130);
      const py = Math.random() * vh;
      const rx = 28 + Math.random() * 42;
      const ry = 42 + Math.random() * 68;
      const pGrad = ctx.createRadialGradient(px, py, 4, px, py, Math.max(rx, ry));
      pGrad.addColorStop(0, style === 'cape_coast_turquoise' ? 'rgba(34, 211, 238, 0.34)' : 'rgba(56, 189, 248, 0.28)');
      pGrad.addColorStop(0.6, 'rgba(14, 116, 144, 0.16)');
      pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Crisp bright city-colored shoulder lines
  ctx.fillStyle = shoulderColor;
  ctx.fillRect(8, 0, 12, vh);
  ctx.fillRect(vw - 20, 0, 12, vh);

  // Razor-sharp bright reflective lane dividers
  ctx.fillStyle = style === 'kano_dusty_earth' ? 'rgba(255, 244, 214, 0.86)' : '#ffffff';
  const divX = [vw * 0.36, vw * 0.64];
  for (let y = 16; y < vh; y += 128) {
    divX.forEach((x) => {
      ctx.fillRect(x - 5.5, y, 11, 74);
    });
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 22);
  map.anisotropy = 16;
  map.colorSpace = THREE.SRGBColorSpace;

  // Matching higher-res grayscale bump texture for tactile HD road grit
  const bCanvas = document.createElement('canvas');
  bCanvas.width = 512;
  bCanvas.height = 512;
  const bCtx = bCanvas.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16000; i++) {
    const g = 70 + Math.floor(Math.random() * 118);
    bCtx.fillStyle = `rgb(${g},${g},${g})`;
    bCtx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 44);
  bumpMap.anisotropy = 16;

  return { map, bumpMap };
}

/**
 * City-specific Painted Concrete Curbs (Lagos Yellow-Black, Oyo Brown-Cream, Abuja Green-White, PH Blue-White, Benin Red-Gold!)
 */
export function createCurbTexture(colors = ['#facc15', '#16181d']) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? colors[0] : colors[1];
    ctx.fillRect(i * 64, 0, 64, 64);
  }
  for (let i = 0; i < 1000; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 64, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(60, 1);
  tex.anisotropy = 16;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * City-specific Sidewalk Earth / Paving Texture (Benin red earth, PH lush green, Abuja crisp paving, Ibadan brown earth!)
 */
export function createSidewalkTexture(colors = ['#9e8978', '#917b69']) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(40,30,22,0.22)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      ctx.fillStyle = (x / 32 + y / 32) % 2 === 0 ? colors[0] : colors[1];
      ctx.fillRect(x, y, 32, 32);
      ctx.strokeRect(x, y, 32, 32);
    }
  }
  for (let i = 0; i < 2000; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 36);
  tex.anisotropy = 16;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * High-Detail Lagos Building Facade (Diffuse + Glowing Emissive Map for Neon Signs & Lit Windows!)
 */
const SHOP_NAMES = [
  { name: 'MAMA PUT • JOLOF', bg: '#c81e1e', fg: '#fef08a' },
  { name: 'POS • INSTANT CASH', bg: '#059669', fg: '#ffffff' },
  { name: 'LAGOS SUPERMART', bg: '#1d4ed8', fg: '#fde047' },
  { name: 'VIP BARBING SALON', bg: '#0f172a', fg: '#38bdf8' },
  { name: 'HOT SUYA & GRILL', bg: '#ea580c', fg: '#fef08a' },
  { name: '24/7 PHARMACY', bg: '#16a34a', fg: '#ffffff' },
  { name: 'COMPUTER VILLAGE', bg: '#7c3aed', fg: '#fde047' },
  { name: 'BALOGUN PLAZA', bg: '#b45309', fg: '#fef3c7' },
  { name: 'CHILLED DRINKS', bg: '#0284c7', fg: '#ffffff' },
  { name: 'GARRI & PROVISIONS', bg: '#b91c1c', fg: '#ffffff' },
];

const WALL_COLORS = ['#f0d6b0', '#e5b88f', '#c7e0c6', '#f7dc88', '#e0a088', '#d2dde8', '#f5e6ca', '#e8c4a2'];

export function createBuildingFacadeTextures(seed = 0, cityConfig = null) {
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = 1024;
  diffCanvas.height = 1024;
  const ctx = diffCanvas.getContext('2d');
  ctx.scale(2, 2); // Razor-sharp 4K-ready 1024x1024 storefront & window graphics!

  const emCanvas = document.createElement('canvas');
  emCanvas.width = 1024;
  emCanvas.height = 1024;
  const eCtx = emCanvas.getContext('2d');
  eCtx.scale(2, 2);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, 512, 512);

  const wallPalette = cityConfig?.wallColors || WALL_COLORS;
  const shopList = cityConfig?.shops || SHOP_NAMES;
  const isModernGlass = Boolean(cityConfig?.modernGlass);

  const wall = wallPalette[seed % wallPalette.length];
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle plaster & weathering (or sleek reflective glass panels for Abuja!)
  if (isModernGlass) {
    const gg = ctx.createLinearGradient(0, 0, 512, 360);
    gg.addColorStop(0, '#1e3a5f');
    gg.addColorStop(0.5, '#3b82c4');
    gg.addColorStop(1, '#1e293b');
    ctx.fillStyle = gg;
    ctx.fillRect(16, 16, 480, 330);
  } else {
    for (let i = 0; i < 3200; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.045)';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
    }
  }

  // Architectural floor cornices & balcony ledges
  for (let y = 124; y < 380; y += 110) {
    ctx.fillStyle = isModernGlass ? 'rgba(226,232,240,0.55)' : 'rgba(0,0,0,0.16)';
    ctx.fillRect(0, y, 512, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(0, y - 3, 512, 3);
  }

  // Upper floor windows, railings, AC compressors & warm glowing interiors
  for (let row = 0; row < 3; row++) {
    const wy = 32 + row * 110;
    for (let col = 0; col < 3; col++) {
      const wx = 38 + col * 160;
      const isLit = (row + col + seed) % 2 === 0;

      ctx.fillStyle = isModernGlass ? '#cbd5e1' : '#283548';
      ctx.fillRect(wx - 6, wy - 6, 108, 76);

      if (isLit) {
        const g = ctx.createLinearGradient(wx, wy, wx, wy + 64);
        g.addColorStop(0, '#ffe89e');
        g.addColorStop(1, '#f59e0b');
        ctx.fillStyle = g;
        ctx.fillRect(wx, wy, 96, 64);

        eCtx.fillStyle = '#ffcf70';
        eCtx.fillRect(wx + 2, wy + 2, 92, 60);
      } else {
        const g = ctx.createLinearGradient(wx, wy, wx + 96, wy + 64);
        g.addColorStop(0, '#1e3a5f');
        g.addColorStop(0.5, '#3b73ad');
        g.addColorStop(1, '#122236');
        ctx.fillStyle = g;
        ctx.fillRect(wx, wy, 96, 64);
      }

      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(wx + 46, wy, 4, 64);
      ctx.fillRect(wx, wy + 30, 96, 4);

      if (!isModernGlass) {
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(wx - 10, wy + 54, 116, 4);
        for (let rx = wx - 8; rx <= wx + 104; rx += 12) {
          ctx.fillRect(rx, wy + 54, 2, 20);
        }
        if ((row * 3 + col + seed) % 3 === 0) {
          ctx.fillStyle = '#e5e7eb';
          ctx.fillRect(wx + 104, wy + 20, 34, 24);
          ctx.fillStyle = '#334155';
          ctx.beginPath();
          ctx.arc(wx + 121, wy + 32, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // Glowing Neon Ground-Floor City Shop Signboard
  const shop = shopList[seed % shopList.length];
  ctx.fillStyle = shop.bg;
  ctx.fillRect(14, 356, 484, 62);
  ctx.strokeStyle = shop.fg;
  ctx.lineWidth = 5;
  ctx.strokeRect(19, 361, 474, 52);

  ctx.fillStyle = shop.fg;
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(shop.name, 256, 388);

  // Light up shop sign in emissive map so it shines at sunset & NEPA blackout!
  eCtx.fillStyle = shop.bg;
  eCtx.fillRect(14, 356, 484, 62);
  eCtx.fillStyle = shop.fg;
  eCtx.font = 'bold 34px sans-serif';
  eCtx.textAlign = 'center';
  eCtx.textBaseline = 'middle';
  eCtx.fillText(shop.name, 256, 388);

  // Open bustling shopfront doorway with warm interior glow
  ctx.fillStyle = '#2d3748';
  ctx.fillRect(28, 424, 456, 88);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(60, 434, 150, 74);
  ctx.fillRect(300, 434, 150, 74);
  eCtx.fillStyle = '#d97706';
  eCtx.fillRect(60, 434, 150, 74);
  eCtx.fillRect(300, 434, 150, 74);

  const map = new THREE.CanvasTexture(diffCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 8;

  return { map, emissiveMap };
}

/**
 * Nigerian ₦1,000 Naira Note Texture for floating & bursting cash!
 */
export function createNairaNoteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 256, 128);
  grad.addColorStop(0, '#10b981');
  grad.addColorStop(0.5, '#059669');
  grad.addColorStop(1, '#34d399');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 240, 112);

  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('₦1000', 128, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Glowing Laptop Screen Texture (Cash Transfer Alert UI!)
 */
export function createLaptopScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#031a10';
  ctx.fillRect(0, 0, 256, 160);

  ctx.fillStyle = 'rgba(25, 224, 126, 0.16)';
  for (let y = 0; y < 160; y += 8) {
    ctx.fillRect(0, y, 256, 3);
  }

  ctx.fillStyle = '#19e07e';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('> CREDIT ALERT!', 14, 36);
  ctx.fillStyle = '#ffd13b';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText('₦1,500,000', 12, 92);
  ctx.fillStyle = '#7dffbe';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('LAGOS PAY ▓▓▓▓▓', 14, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Streetwear Jersey / Hoodie Texture ("234" print + fabric weave, supports any Shop Outfit!)
 */
export function createThiefHoodieTexture(outfit = null, jerseyNum = '234') {
  const bg = outfit?.hoodieHex || outfit?.primaryHex || '#00a859';
  const band = outfit?.bandHex || '#ffffff';
  const accent = outfit?.accentHex || '#ffd13b';
  const isLightBg = bg === '#f8fafc' || bg === '#ffffff' || bg === '#fef9c3';
  const isDarkBg = bg === '#111318' || bg === '#111827' || bg === '#18181b' || bg === '#0f172a' || bg === '#09090b';
  const numColor = isDarkBg ? '#ffd13b' : isLightBg ? '#1e3a8a' : '#fef08a';

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let y = 0; y < 256; y += 4) ctx.fillRect(0, y, 256, 1);

  ctx.fillStyle = band;
  ctx.fillRect(0, 74, 256, 34);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 108, 256, 8);
  ctx.fillRect(0, 66, 256, 8);

  ctx.fillStyle = numColor;
  ctx.font = 'bold 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(jerseyNum || '234'), 128, 168);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Authentic Nigerian Custom License Plate Texture (Green NIGERIA bar + Blue Custom Plate Text!)
 */
export function createNigeriaPlateTexture(plateText = 'EKO 234') {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 110;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 320, 110);

  ctx.strokeStyle = '#008751';
  ctx.lineWidth = 7;
  ctx.strokeRect(4, 4, 312, 102);

  // Top Nigerian green header
  ctx.fillStyle = '#008751';
  ctx.fillRect(8, 8, 304, 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FEDERAL REPUBLIC OF NIGERIA', 160, 21);

  // Bold custom plate text
  ctx.fillStyle = '#0f2b7a';
  const clean = (plateText || 'EKO 234').toUpperCase().slice(0, 10);
  ctx.font = clean.length > 7 ? 'bold 42px sans-serif' : 'bold 50px sans-serif';
  ctx.fillText(clean, 160, 71);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Patterned Ankara Fabric Texture for Street Hawkers & Lagos Crowd
 */
export function createAnkaraTexture(baseHex, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  for (let y = 16; y < 128; y += 32) {
    for (let x = 16; x < 128; x += 32) {
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffd13b';
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Rich Golden-Hour Lagos Sky Dome Shader with volumetric clouds, sun halo, Rain & NEPA Blackout Night mode!
 */
export function createLagosSkyDome() {
  const uniforms = {
    uTopColor: { value: new THREE.Color(0x1668c4) },
    uHorizonColor: { value: new THREE.Color(0xffc978) },
    uSunColor: { value: new THREE.Color(0xfff5c0) },
    uSunDir: { value: new THREE.Vector3(0.28, 0.22, -0.93).normalize() },
    uRainMix: { value: 0.0 },
    uNightMix: { value: 0.0 },
    uTime: { value: 0.0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uRainMix;
      uniform float uNightMix;
      uniform float uTime;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y * 1.35 + 0.08, 0.0, 1.0);

        // Warm tropical Lagos golden sky
        vec3 sunny = mix(uHorizonColor, uTopColor, pow(h, 0.6));

        // Soft drifting clouds
        vec2 cloudUv = dir.xz / (max(dir.y, 0.08) + 0.22) * 1.4 + vec2(uTime * 0.015, uTime * 0.008);
        float c = noise(cloudUv * 2.2) * 0.6 + noise(cloudUv * 4.5) * 0.4;
        float cloudMask = smoothstep(0.52, 0.82, c) * smoothstep(0.02, 0.25, dir.y);
        sunny = mix(sunny, vec3(1.0, 0.94, 0.84), cloudMask * 0.48);

        // Glowing Lagos sun & golden atmospheric halo
        float sunAmt = max(dot(dir, uSunDir), 0.0);
        sunny += uSunColor * pow(sunAmt, 12.0) * 0.55;
        sunny += vec3(1.0, 0.98, 0.92) * smoothstep(0.995, 0.999, sunAmt) * 1.1;

        // Stormy Rain Sky
        vec3 stormy = mix(vec3(0.24, 0.30, 0.37), vec3(0.10, 0.14, 0.20), pow(h, 0.65));
        stormy = mix(stormy, vec3(0.18, 0.22, 0.28), cloudMask * 0.6);

        // NEPA Blackout Dramatic Lagos Night Sky
        vec3 night = mix(vec3(0.08, 0.09, 0.18), vec3(0.02, 0.03, 0.07), pow(h, 0.55));

        vec3 col = mix(sunny, stormy, uRainMix);
        col = mix(col, night, uNightMix);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(175, 32, 20), mat);
  dome.userData.uniforms = uniforms;
  return dome;
}
