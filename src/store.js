/**
 * Endless Player Progression & Luxury Shop Store:
 * - 30 Luxury & Exotic Cars (+ infinite Prestige editions once unlocked!)
 * - 32 Jewelry & Infinity Stone Ice sets (+ infinite Prestige editions!)
 * - 34 Streetwear & Royal Outfits (+ infinite Prestige editions!)
 * - 34 Designer Sneakers (+ infinite Prestige editions!)
 * - Balanced Casualty Milestones & Persistent Naira Wallet
 */

const STORE_KEY = 'pat_player_store_v2';

// ==================== 34 OUTFITS ====================
const BASE_OUTFITS = [
  ['lagos_green', 'Lagos 234 Green', 'Classic green & white street hoodie', 0, '#00a859', '#00753c', '#ffffff', '#ffd13b', 0x181d26],
  ['surulere_ash', 'Surulere Ash Hoodie', 'Clean heather grey Lagos runner fit', 1200, '#94a3b8', '#475569', '#0f172a', '#ffd13b', 0x1e293b],
  ['yaba_cobalt', 'Yaba Tech Blue', 'Electric royal blue tech-bro hoodie', 2200, '#2563eb', '#1d4ed8', '#ffffff', '#38bdf8', 0x0f172a],
  ['ibadan_cocoa', 'Ibadan Cocoa Drip', 'Warm terracotta brown Pace Setter fit', 3500, '#7c2d12', '#451a03', '#fef3c7', '#f59e0b', 0x1c1917],
  ['ph_aqua', 'Pitakwa Ocean Hoodie', 'Garden City sky-blue coastal drip', 5000, '#0284c7', '#0369a1', '#e0f2fe', '#38bdf8', 0x0c1926],
  ['agbada_gold', 'Royal White & Gold', 'Crisp ivory drip with gold trim', 6800, '#f8fafc', '#cbd5e1', '#ffd13b', '#b45309', 0xf1f5f9],
  ['lekki_black', 'Lekki Stealth Black', 'All-black obsidian + neon green trim', 9000, '#111318', '#07080b', '#19e07e', '#ffd13b', 0x0b0d12],
  ['eko_crimson', 'Eko Crimson Red', 'Bold red streetwear with gold 234', 11500, '#dc2626', '#991b1b', '#ffd13b', '#ffffff', 0x14161c],
  ['benin_coral', 'Benin Royal Tunic', 'Deep Edo crimson & heritage gold', 14500, '#991b1b', '#581c1c', '#facc15', '#fb923c', 0x1f1111],
  ['abuja_olive', 'Abuja Diplomatic Olive', 'Clean tactical olive & crisp white', 18000, '#3f6212', '#1a2e05', '#f8fafc', '#facc15', 0x1c1e16],
  ['oba_purple', 'Oba Royal Purple', 'Regal velvet purple & 24K gold', 22000, '#6d28d9', '#4c1d95', '#ffd13b', '#fef08a', 0x1e1b2e],
  ['vi_sand', 'VI Resort Linen', 'Victoria Island warm beige luxury fit', 27000, '#d6b892', '#a68763', '#ffffff', '#18181b', 0xe7dfd5],
  ['suya_ember', 'Suya Pepper Ember', 'Fiery orange-red Lagos night drip', 33000, '#ea580c', '#9a3412', '#fef08a', '#111827', 0x181312],
  ['super_eagles', 'Super Eagles 94 Retro', 'Iconic bright green/black Naija kit', 40000, '#16a34a', '#064e3b', '#111827', '#ffffff', 0x0b1a12],
  ['midnight_navy', 'Ikoyi Midnight Suit', 'Deep billionaire navy & silver stripe', 48000, '#1e3a8a', '#0f172a', '#e2e8f0', '#38bdf8', 0x0b1224],
  ['sakura_silk', 'Banana Island Rose', 'Dusty rose silk hoodie & cream joggers', 58000, '#db2777', '#831843', '#fbcfe8', '#ffd13b', 0x261320],
  ['emerald_velvet', 'Emerald Velvet Drip', 'Deep jeweler emerald & gold band', 70000, '#047857', '#064e3b', '#ffd13b', '#a7f3d0', 0x071f17],
  ['cyber_volt', 'Cyber Lagos Volt', 'High-voltage lime & carbon black', 85000, '#84cc16', '#3f6212', '#111827', '#bef264', 0x101410],
  ['mint_ice', 'Glacier Mint Parka', 'Frosty mint & silver ice trim', 102000, '#14b8a6', '#0f766e', '#f0fdfa', '#bae6fd', 0x132626],
  ['gold_desert', 'Sahara Sun Gold', 'Burnished amber gold streetwear', 122000, '#d97706', '#78350f', '#fef3c7', '#111827', 0x21180e],
  ['magenta_haze', 'Club Quilox Neon', 'Electric neon magenta nightlife drip', 145000, '#c026d3', '#701a75', '#38bdf8', '#fde047', 0x1a0e24],
  ['carbon_armor', 'Carbon Fiber Techwear', 'Matte carbon weave & red racing trim', 175000, '#27272a', '#09090b', '#ef4444', '#a1a1aa', 0x09090b],
  ['silver_chrome', 'Liquid Chrome Drip', 'Reflective mirror silver metallic fit', 210000, '#cbd5e1', '#64748b', '#ffffff', '#38bdf8', 0x334155],
  ['ruby_monarch', 'Ruby Monarch Robe', 'Gemstone ruby red & platinum trim', 255000, '#be123c', '#4c0519', '#f1f5f9', '#fda4af', 0x240a12],
  ['sapphire_king', 'Sapphire Sovereign', 'Deep ocean sapphire & 24K gold', 310000, '#1d4ed8', '#172554', '#ffd13b', '#93c5fd', 0x0d1a38],
  ['obsidian_gold', 'Odogwu Black & 24K', 'Jet black tailored silk + heavy gold', 375000, '#09090b', '#000000', '#ffd23c', '#f59e0b', 0x050507],
  ['diamond_white', 'VVS Diamond Agbada', 'Pure sparkling frost white & ice blue', 450000, '#ffffff', '#dbeafe', '#38bdf8', '#bae6fd', 0xeef6ff],
  ['magma_core', 'Volcanic Magma Drip', 'Glowing lava core & charred obsidian', 540000, '#7f1d1d', '#1c0a0a', '#ff5a1f', '#fde047', 0x140808],
  ['aurora_prism', 'Aurora Borealis Fit', 'Iridescent teal-violet shimmer hoodie', 650000, '#0ea5e9', '#4c1d95', '#34d399', '#f472b6', 0x111827],
  ['solid_24k', '24K Gold Foil Suit', 'Full gleaming solid gold luxury fit', 780000, '#f59e0b', '#92400e', '#fef08a', '#ffffff', 0x78350f],
  ['platinum_vault', 'Platinum Billionaire', 'Mirror platinum & sapphire trim', 950000, '#e2e8f0', '#94a3b8', '#1e40af', '#ffffff', 0x475569],
  ['cosmic_nebula', 'Cosmic Galaxy Hoodie', 'Deep space indigo & starlight gold', 1150000, '#312e81', '#0f0a24', '#c084fc', '#fde047', 0x0b081a],
  ['infinity_cloak', 'Infinity Stone Sovereign', 'Royal cosmic gold & 6-gem energy trim', 1450000, '#4c1d95', '#1e1b4b', '#ffd13b', '#38bdf8', 0x160d2b],
  ['celestial_god', 'Eko Celestial Legend', 'Radiant white-gold immortal streetwear', 1900000, '#fef9c3', '#ca8a04', '#ffffff', '#38bdf8', 0xfef3c7],
].map(([id, name, desc, price, hoodieHex, darkHex, bandHex, accentHex, pantsHex]) => ({
  id, name, desc, price, hoodieHex, darkHex, bandHex, accentHex, pantsHex,
}));

// ==================== 32 JEWELRY & INFINITY STONE ICE ====================
const BASE_JEWELRY = [
  ['classic_gold', 'Classic Gold Chain', 'Single Cuban link + gold wristwatch', 0, 'single', 0xffd23c, null, false],
  ['silver_rope', 'Sterling Silver Rope', 'Clean twisted silver chain & watch', 1500, 'single', 0xe2e8f0, null, false],
  ['rose_gold', 'Rose Gold Cuban', 'Warm 18K rose gold link & stud', 3000, 'single', 0xf4a28c, null, false],
  ['black_onyx', 'Black Onyx Chain', 'Stealth matte onyx chain + black watch', 5000, 'single', 0x1e293b, 0x94a3b8, false],
  ['double_silver', 'Double Silver Ice', 'Stacked twin silver chains + pendant', 7500, 'double', 0xe2e8f0, 0xbae6fd, false],
  ['iced_diamond', 'Iced-Out Diamonds', 'VVS diamond double chain & studs', 10500, 'double', 0xe0f2fe, 0x38bdf8, false],
  ['royal_coral', 'Chief Coral Beads', 'Iconic Nigerian red royal coral Ileke', 14000, 'coral', 0xc81e1e, 0xffd23c, false],
  ['double_24k', '24K Double Stack + Shades', 'Heavy double gold chains & gold shades', 18500, 'double', 0xffd23c, 0xfef08a, true],
  ['emerald_tennis', 'Emerald Tennis Ice', 'Glowing Colombian emerald chain & watch', 24000, 'double', 0x10b981, 0x6ee7b7, false],
  ['ruby_flush', 'Ruby Flame Pendant', 'Crimson ruby centerpiece + gold links', 31000, 'double', 0xffd23c, 0xf43f5e, false],
  ['sapphire_ice', 'Blue Sapphire Bustdown', 'Deep ocean sapphire & diamond links', 39000, 'double', 0xe0f2fe, 0x2563eb, true],
  ['amethyst_drip', 'Royal Amethyst Ice', 'Glowing violet crystal chain + studs', 49000, 'double', 0xd8b4fe, 0xa855f7, false],
  ['triple_gold', 'Triple 24K Odogwu Stack', 'Three massive stacked gold Cuban chains', 62000, 'triple', 0xffd23c, 0xfef08a, true],
  ['triple_vvs', 'Triple VVS Baguette Ice', 'Blinding triple diamond choker & chains', 78000, 'triple', 0xe0f2fe, 0x7dd3fc, true],
  ['chief_gold_coral', 'Oba Coral & Gold Crown', 'Double coral Ileke + heavy 24K medallion', 96000, 'coral', 0xdc2626, 0xffd23c, true],
  ['pink_diamond', 'Pink VVS Billionaire', 'Rare rose-diamond triple ice & shades', 118000, 'triple', 0xfbcfe8, 0xf472b6, true],
  ['black_diamond', 'Obsidian Black Diamond', 'Ultra-rare dark diamond chains & shades', 145000, 'triple', 0x334155, 0x38bdf8, true],
  ['neon_cyber_ice', 'Cyber Neon Diamond', 'Glowing electric cyan diamond stack', 178000, 'triple', 0x22d3ee, 0xa5f3fc, true],
  ['stone_power', '🟣 Power Stone Ice', 'Infinity Power Stone glowing purple gem!', 220000, 'stone', 0xc084fc, 0xa855f7, true],
  ['stone_space', '🔵 Space Stone Ice', 'Infinity Space Stone glowing blue gem!', 275000, 'stone', 0x38bdf8, 0x2563eb, true],
  ['stone_reality', '🔴 Reality Stone Ice', 'Infinity Reality Stone crimson energy!', 340000, 'stone', 0xf87171, 0xdc2626, true],
  ['stone_soul', '🟠 Soul Stone Ice', 'Infinity Soul Stone fiery orange aura!', 420000, 'stone', 0xfb923c, 0xea580c, true],
  ['stone_time', '🟢 Time Stone Amulet', 'Infinity Time Stone glowing emerald eye!', 520000, 'stone', 0x34d399, 0x059669, true],
  ['stone_mind', '🟡 Mind Stone Crown Ice', 'Infinity Mind Stone radiant gold gem!', 640000, 'stone', 0xfde047, 0xeab308, true],
  ['dual_cosmic', 'Twin Infinity Ice', 'Power + Space dual Infinity Stones!', 790000, 'infinity', 0xe0f2fe, 0xa855f7, true],
  ['tri_infinity', 'Tri-Stone Sovereign', '3 glowing Infinity Stones on platinum!', 960000, 'infinity', 0xf8fafc, 0x38bdf8, true],
  ['quad_infinity', 'Quad-Stone Mogul Ice', '4 Infinity Stones + diamond shades!', 1180000, 'infinity', 0xffd23c, 0x10b981, true],
  ['five_stone_vault', 'Five-Stone Vault Ice', '5 radiant Infinity Stones on 24K links!', 1450000, 'infinity', 0xffd23c, 0xf43f5e, true],
  ['full_infinity', '🌈 Full 6 Infinity Stones', 'All 6 glowing Infinity Stones + aura!', 1800000, 'infinity', 0xffd23c, 0xffffff, true],
  ['infinity_gauntlet_set', '✨ Infinity Gauntlet Drip', 'Full 6 Stones + glowing golden wrist ice!', 2300000, 'infinity', 0xffd23c, 0x38bdf8, true],
  ['vvs_infinity_diamond', '💎 VVS Infinity Billionaire', '100-carat diamonds fused with 6 Stones!', 3000000, 'infinity', 0xe0f2fe, 0xfef08a, true],
  ['celestial_odogwu', '👑 Celestial Eternity Ice', 'Mythic cosmic halo + all 6 Infinity Gems!', 4000000, 'infinity', 0xffffff, 0xffd23c, true],
].map(([id, name, desc, price, style, primaryColor, gemColor, shades]) => ({
  id, name, desc, price, style, primaryColor, gemColor, shades,
}));

// ==================== 34 SNEAKERS ====================
const BASE_SNEAKERS = [
  ['white_gold', 'Classic White & Gold', 'Clean Lagos street runners', 0, 0xf8fafc, 0xffcf33, 0xe11d48, false],
  ['naija_neon', 'Naija Neon Green', 'Electric green & crisp white kicks', 1200, 0x10b981, 0xffffff, 0x064e3b, false],
  ['panda_dunk', 'Panda Black & White', 'Timeless monochrome low-tops', 2200, 0xf8fafc, 0x111318, 0x111318, false],
  ['bred_high', 'Bred Red & Black', 'Iconic crimson & jet-black high-tops', 3600, 0x14161a, 0xdc2626, 0xdc2626, false],
  ['royal_blue', 'Royal Blue Airs', 'Bold cobalt blue & ice white soles', 5200, 0x2563eb, 0xf8fafc, 0x1e3a8a, false],
  ['sunset_orange', 'Lagos Sunset Runners', 'Vibrant amber-orange street kicks', 7200, 0xf97316, 0xfef08a, 0x9a3412, false],
  ['cocoa_suede', 'Ibadan Cocoa Suede', 'Rich brown suede & cream midsole', 9600, 0x7c2d12, 0xfef3c7, 0xd97706, false],
  ['ph_sky', 'Pitakwa Sky Kicks', 'Breezy sky-blue & crisp white', 12500, 0x0ea5e9, 0xffffff, 0x0369a1, false],
  ['olive_travis', 'Abuja Olive Cactus', 'Reverse olive & sail luxury kicks', 16000, 0x4d7c0f, 0xfef9c3, 0x1a2e05, false],
  ['crimson_off', 'Benin Crimson Off-Track', 'Royal red & gold-lace runners', 20000, 0xb91c1c, 0xfacc15, 0x450a0a, false],
  ['purple_haze', 'Purple Haze Retro', 'Deep grape purple & white soles', 25000, 0x7c3aed, 0xffffff, 0xfde047, false],
  ['rose_gold_kicks', 'Lekki Rose Gold', 'Metallic blush rose & pearl midsole', 31000, 0xf472b6, 0xfdf2f8, 0xbe185d, true],
  ['stealth_triple', 'Triple Black Phantom', 'Pure matte obsidian night runners', 38000, 0x09090b, 0x18181b, 0x27272a, false],
  ['volt_flash', 'Electric Volt Sprint', 'Blinding highlighter neon green kicks', 46000, 0x84cc16, 0x111827, 0xecfccb, false],
  ['mint_glacier', 'Glacier Mint Ice', 'Cool icy turquoise & silver soles', 56000, 0x2dd4bf, 0xe0f2fe, 0x0f766e, false],
  ['gold_24k', '24K Solid Gold Kicks', 'Gleaming metallic gold statement shoes', 68000, 0xffd23c, 0x111318, 0xffffff, true],
  ['silver_bullet', 'Chrome Silver Bullets', 'Mirror chrome runners with red accent', 82000, 0xdbeafe, 0x64748b, 0xef4444, true],
  ['emerald_croc', 'Emerald Croc Highs', 'Deep emerald luxury leather + gold', 98000, 0x047857, 0xffd23c, 0xa7f3d0, true],
  ['ruby_crystal', 'Ruby Crystal Soles', 'Gemstone crimson metallic runners', 118000, 0xe11d48, 0xfda4af, 0xffffff, true],
  ['sapphire_glow', 'Sapphire Wave Kicks', 'Metallic deep sapphire & ice soles', 142000, 0x1d4ed8, 0x38bdf8, 0x93c5fd, true],
  ['magma_boost', 'Volcanic Magma Boost', 'Charcoal uppers + glowing lava soles', 170000, 0x1c1917, 0xff5a1f, 0xfde047, true],
  ['cyber_pink', 'Cyber Quilox Neon', 'Hot neon magenta & cyan glowing kicks', 205000, 0xd946ef, 0x22d3ee, 0xfef08a, true],
  ['carbon_racer', 'Carbon F1 Runners', 'Woven carbon fiber & yellow racing sole', 245000, 0x27272a, 0xfacc15, 0xef4444, true],
  ['pearl_luxury', 'Pearl Billionaire Lows', 'Iridescent white pearl & 24K gold', 295000, 0xffffff, 0xffd23c, 0x38bdf8, true],
  ['obsidian_gold_k', 'Odogwu Obsidian 24K', 'Jet black clearcoat + solid gold sole', 355000, 0x09090b, 0xffd23c, 0xffd23c, true],
  ['diamond_ice_k', 'VVS Diamond Runners', 'Sparkling ice-blue diamond-dusted kicks', 430000, 0xe0f2fe, 0x38bdf8, 0xffffff, true],
  ['power_stone_k', '🟣 Power Stone Kicks', 'Glowing purple Infinity energy soles', 520000, 0x581c87, 0xc084fc, 0xfef08a, true],
  ['space_stone_k', '🔵 Space Stone Kicks', 'Glowing sapphire Tesseract soles', 630000, 0x1e3a8a, 0x38bdf8, 0xe0f2fe, true],
  ['time_stone_k', '🟢 Time Stone Kicks', 'Radiant emerald Time-gem runners', 760000, 0x064e3b, 0x34d399, 0xffd23c, true],
  ['reality_stone_k', '🔴 Reality Stone Kicks', 'Blazing crimson Infinity runners', 920000, 0x7f1d1d, 0xff3b3b, 0xfde047, true],
  ['platinum_mirror', 'Liquid Platinum Kicks', 'Pure mirror platinum high-tops', 1120000, 0xf1f5f9, 0x94a3b8, 0x38bdf8, true],
  ['infinity_prism_k', '🌈 6-Stone Infinity Kicks', 'Prismatic gold & diamond Infinity shoes', 1380000, 0xffd23c, 0x38bdf8, 0xc084fc, true],
  ['galaxy_nebula_k', 'Cosmic Nebula Runners', 'Deep space violet & starlight gold', 1700000, 0x312e81, 0xf472b6, 0xfde047, true],
  ['celestial_wings', '👑 Celestial Legend Kicks', 'Radiant white-gold god-tier sneakers', 2150000, 0xfef9c3, 0xffffff, 0xffd23c, true],
].map(([id, name, desc, price, upper, sole, accent, metallic]) => ({
  id, name, desc, price, upper, sole, accent, metallic,
}));

// ==================== 30 LUXURY & EXOTIC CARS ====================
const BASE_VEHICLES = [
  ['gle_black', 'Black Mercedes GLE', 'Glossy obsidian Lagos classic SUV', 0, 'MERCEDES-BENZ GLE', 'suv', 0x090b10, 0xf5f9ff, 0xf5f9ff, null],
  ['camry_muscle', 'Camry Muscle Sport', 'Silver Lagos highway cruiser', 2500, 'CAMRY SPORT', 'coupe', 0xcbd5e1, 0x1e293b, 0xe2e8f0, null],
  ['lexus_rx350', 'Lexus RX 350 Pearl', 'Clean ivory pearl Lekki SUV', 4800, 'LEXUS RX 350', 'suv', 0xf1f5f9, 0x94a3b8, 0xdbeafe, null],
  ['benz_c300', 'Mercedes C300 AMG', 'Sleek midnight blue AMG sedan', 7500, 'MERCEDES C300', 'coupe', 0x1e3a8a, 0xf5f9ff, 0xf5f9ff, null],
  ['gle_white_gold', 'Pearl White AMG GLE', 'White clearcoat GLE + 24K gold rims', 11000, 'AMG WHITE GLE', 'suv', 0xf8fafc, 0xffd23c, 0xffd23c, null],
  ['velar_copper', 'Range Rover Velar', 'Metallic burnt copper luxury SUV', 15500, 'RANGE ROVER VELAR', 'suv', 0xb45309, 0x111318, 0x111318, null],
  ['bmw_x6m', 'BMW X6 M Competition', 'Aggressive crimson M-Sport coupe SUV', 21000, 'BMW X6 M', 'suv', 0xb91c1c, 0x111318, 0xef4444, null],
  ['audi_rsq8', 'Audi RSQ8 Nardo Grey', 'Stealth Nardo grey twin-turbo SUV', 28000, 'AUDI RSQ8', 'suv', 0x64748b, 0x111318, 0xe2e8f0, null],
  ['porsche_cayenne', 'Porsche Cayenne Turbo GT', 'Blazing racing yellow luxury SUV', 36000, 'CAYENNE TURBO GT', 'suv', 0xeab308, 0x111318, 0x111318, null],
  ['range_autobio', 'Range Rover Autobiography', 'Ikoyi British racing green flagship', 46000, 'AUTOBIOGRAPHY', 'suv', 0x14532d, 0xf5f9ff, 0xffd23c, null],
  ['brabus_green', 'Emerald Brabus G-Wagon', 'Aggressive matte emerald G-Class SUV', 58000, 'BRABUS G-WAGON', 'gwagon', 0x065f46, 0x111318, 0x111318, 0x10b981],
  ['brabus_800', 'Matte Black Brabus 800', 'Murdered-out obsidian G800 + red trim', 74000, 'BRABUS 800', 'gwagon', 0x09090b, 0xdc2626, 0x111318, 0xef4444],
  ['maybach_gls', 'Maybach GLS 600 Two-Tone', 'Royal burgundy & champagne Maybach', 94000, 'MAYBACH GLS 600', 'rolls', 0x7f1d1d, 0xfef3c7, 0xffd23c, null],
  ['maserati_trofeo', 'Maserati Levante Trofeo', 'Italian azure blue luxury performance', 118000, 'MASERATI TROFEO', 'suv', 0x0284c7, 0xf5f9ff, 0xf5f9ff, 0x38bdf8],
  ['aston_dbx', 'Aston Martin DBX 707', 'Satin Aston emerald super-SUV', 145000, 'ASTON DBX 707', 'suv', 0x047857, 0xffd23c, 0x111318, null],
  ['bentley_bentayga', 'Bentley Bentayga Speed', 'Royal amethyst & chrome British SUV', 178000, 'BENTLEY SPEED', 'rolls', 0x581c87, 0xf5f9ff, 0xf5f9ff, null],
  ['lambo_urus', 'Lamborghini Urus S', 'Neon green Italian super-SUV', 218000, 'LAMBORGHINI URUS', 'suv', 0x65a30d, 0x111318, 0x111318, 0x84cc16],
  ['urraco_gold', 'Lamborghini Urraco', 'Iconic wedge yellow exotic supercar', 265000, 'LAMBORGHINI URRACO', 'supercar', 0xffb800, 0x111318, 0x111318, 0xffd23c],
  ['ferrari_puro', 'Ferrari Purosangue', 'Rosso Corsa Italian V12 super-SUV', 320000, 'FERRARI PUROSANGUE', 'suv', 0xdc2626, 0xffd23c, 0xe2e8f0, 0xef4444],
  ['cybertruck_eko', 'Tesla Cybertruck Eko', 'Bulletproof stainless steel wedge truck', 385000, 'CYBERTRUCK EKO', 'cybertruck', 0xcbd5e1, 0x111318, 0x111318, 0x38bdf8],
  ['mclaren_720s', 'McLaren 720S Papaya', 'Aerodynamic papaya orange hyper-coupe', 460000, 'MCLAREN 720S', 'supercar', 0xf97316, 0x111318, 0x111318, 0xfb923c],
  ['ferrari_sf90', 'Ferrari SF90 Stradale', 'Blazing scarlet hybrid Italian hypercar', 550000, 'FERRARI SF90', 'supercar', 0xe11d48, 0x111318, 0xffd23c, 0xff2222],
  ['lambo_svj', 'Aventador SVJ Viola', 'Metallic violet V12 wing supercar', 660000, 'AVENTADOR SVJ', 'supercar', 0x7c3aed, 0x111318, 0xffd23c, 0xc084fc],
  ['rolls_ghost', 'Rolls-Royce Black Badge', 'Stealth obsidian Ghost + neon trim', 790000, 'ROLLS BLACK BADGE', 'rolls', 0x0b0d12, 0x19e07e, 0x111318, 0x19e07e],
  ['cullinan_royal', 'Odogwu Rolls Cullinan', 'Midnight blue & silver chrome SUV', 950000, 'ROLLS CULLINAN', 'rolls', 0x172554, 0xf5f9ff, 0xf5f9ff, 0x38bdf8],
  ['rolls_spectre', 'Rolls-Royce Spectre Gold', 'Two-tone champagne gold electric coupe', 1150000, 'ROLLS SPECTRE', 'coupe', 0xd97706, 0xfef08a, 0xffd23c, 0xfde047],
  ['bugatti_chiron', 'Bugatti Chiron Super', 'French racing blue quad-turbo hypercar', 1400000, 'BUGATTI CHIRON', 'supercar', 0x1d4ed8, 0x0b0d12, 0xe2e8f0, 0x38bdf8],
  ['koenigsegg_jesko', 'Koenigsegg Jesko Ice', 'Pearl frost white & cyan mega-car', 1750000, 'KOENIGSEGG JESKO', 'supercar', 0xf8fafc, 0x06b6d4, 0x111318, 0x22d3ee],
  ['bugatti_gold24k', '24K Solid Gold Bugatti', 'Mirror-polished solid gold hypercar', 2250000, '24K GOLD BUGATTI', 'supercar', 0xffd23c, 0x111318, 0xffd23c, 0xfef08a],
  ['odogwu_diamond', '💎 Diamond Odogwu Hyper', 'Diamond-crystal cosmic glow hypercar', 3000000, 'DIAMOND HYPERCAR', 'supercar', 0xe0f2fe, 0x38bdf8, 0xffffff, 0x38bdf8],
].map(([id, name, desc, price, label, archetype, bodyColor, trimColor, rimColor, underglow]) => ({
  id, name, desc, price, label, archetype, bodyColor, trimColor, rimColor, underglow,
}));

export const SHOP_CATALOG = {
  outfits: BASE_OUTFITS,
  jewelry: BASE_JEWELRY,
  sneakers: BASE_SNEAKERS,
  vehicles: BASE_VEHICLES,
};

export const EXTRA_LIFE_PRICE = 1800;
export const CUSTOM_PLATE_PRICE = 3000;

export const CASUALTY_MILESTONES = [
  { id: 'm_hawkers_5', title: 'Tray Scatterer', desc: 'Scatter 5 street hawker trays', stat: 'hawkersHit', target: 5, reward: 1200, icon: '🧺' },
  { id: 'm_police_5', title: 'Road Menace', desc: 'Smash 5 police officers with your car', stat: 'policeHit', target: 5, reward: 2000, icon: '👮‍♂️' },
  { id: 'm_vehicles_10', title: 'Traffic Bulldozer', desc: 'Wreck 10 buses, Micras, or Kekes', stat: 'vehiclesWrecked', target: 10, reward: 2800, icon: '🚌' },
  { id: 'm_stalls_10', title: 'Grill Crusher', desc: 'Trash 10 Suya grills or barriers', stat: 'stallsTrashed', target: 10, reward: 2200, icon: '🔥' },
  { id: 'm_hawkers_25', title: 'Market Tornado', desc: 'Scatter 25 hawker trays across Nigeria', stat: 'hawkersHit', target: 25, reward: 5500, icon: '🌪️' },
  { id: 'm_police_20', title: 'Most Wanted', desc: 'Smash 20 patrol officers with vehicles', stat: 'policeHit', target: 20, reward: 7500, icon: '🚨' },
  { id: 'm_total_60', title: 'Naija Chaos Legend', desc: 'Cause 60 total street casualties', stat: 'totalCasualties', target: 60, reward: 12000, icon: '👑' },
  { id: 'm_total_150', title: 'Odogwu Wrecker', desc: 'Cause 150 total street casualties', stat: 'totalCasualties', target: 150, reward: 25000, icon: '💥' },
];

// Endless Prestige Generator — guarantees players ALWAYS have a new higher-tier item to chase!
const PRESTIGE_PALETTES = [
  { tag: 'Cosmic Gold', hex: '#ffd23c', num: 0xffd23c, accent: '#38bdf8', accentNum: 0x38bdf8 },
  { tag: 'Astral Diamond', hex: '#e0f2fe', num: 0xe0f2fe, accent: '#c084fc', accentNum: 0xc084fc },
  { tag: 'Solar Magma', hex: '#ff5a1f', num: 0xff5a1f, accent: '#fde047', accentNum: 0xfde047 },
  { tag: 'Emerald Matrix', hex: '#10b981', num: 0x10b981, accent: '#fef08a', accentNum: 0xfef08a },
  { tag: 'Void Amethyst', hex: '#7c3aed', num: 0x7c3aed, accent: '#22d3ee', accentNum: 0x22d3ee },
  { tag: 'Crimson Nova', hex: '#e11d48', num: 0xe11d48, accent: '#ffd23c', accentNum: 0xffd23c },
];

function buildPrestigeItem(category, tier) {
  const pal = PRESTIGE_PALETTES[(tier - 1) % PRESTIGE_PALETTES.length];
  const basePrice = category === 'vehicles' ? 4000000 : category === 'jewelry' ? 5200000 : 2800000;
  const price = Math.round(basePrice * Math.pow(1.42, tier - 1) / 50000) * 50000;

  if (category === 'vehicles') {
    const archs = ['supercar', 'rolls', 'gwagon', 'cybertruck'];
    const arch = archs[(tier - 1) % archs.length];
    return {
      id: `prestige_car_${tier}`,
      name: `∞ ${pal.tag} Odogwu Mk.${tier}`,
      desc: `Endless Prestige Tier ${tier} bespoke hyper-ride`,
      price,
      label: `ODOGWU MK.${tier}`,
      archetype: arch,
      bodyColor: pal.num,
      trimColor: pal.accentNum,
      rimColor: 0xffd23c,
      underglow: pal.accentNum,
    };
  }
  if (category === 'jewelry') {
    return {
      id: `prestige_ice_${tier}`,
      name: `∞ ${pal.tag} Infinity Vault Mk.${tier}`,
      desc: `Endless Prestige Tier ${tier} multi-carat Infinity Stone ice`,
      price,
      style: 'infinity',
      primaryColor: pal.num,
      gemColor: pal.accentNum,
      shades: true,
    };
  }
  if (category === 'sneakers') {
    return {
      id: `prestige_kicks_${tier}`,
      name: `∞ ${pal.tag} Legend Kicks Mk.${tier}`,
      desc: `Endless Prestige Tier ${tier} holographic kicks`,
      price,
      upper: pal.num,
      sole: pal.accentNum,
      accent: 0xffffff,
      metallic: true,
    };
  }
  return {
    id: `prestige_fit_${tier}`,
    name: `∞ ${pal.tag} Sovereign Drip Mk.${tier}`,
    desc: `Endless Prestige Tier ${tier} limited Lagos billionaire fit`,
    price,
    hoodieHex: pal.hex,
    darkHex: '#0f172a',
    bandHex: pal.accent,
    accentHex: '#ffffff',
    pantsHex: 0x0b0d12,
  };
}

function defaultState() {
  return {
    wallet: 0,
    extraLives: 0,
    customPlateUnlocked: false,
    plateText: 'EKO 234',
    owned: {
      outfits: ['lagos_green'],
      jewelry: ['classic_gold'],
      sneakers: ['white_gold'],
      vehicles: ['gle_black'],
    },
    equipped: {
      outfit: 'lagos_green',
      jewelry: 'classic_gold',
      sneaker: 'white_gold',
      vehicle: 'gle_black',
    },
    casualties: {
      policeHit: 0,
      hawkersHit: 0,
      vehiclesWrecked: 0,
      stallsTrashed: 0,
    },
    claimedMilestones: [],
  };
}

export class PlayerStore {
  constructor() {
    this.data = this._load();
  }

  _load() {
    const def = defaultState();
    try {
      // Seamlessly migrate v1 save if present
      const raw = localStorage.getItem(STORE_KEY) || localStorage.getItem('pat_player_store_v1');
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      return {
        ...def,
        ...parsed,
        owned: { ...def.owned, ...(parsed.owned || {}) },
        equipped: { ...def.equipped, ...(parsed.equipped || {}) },
        casualties: { ...def.casualties, ...(parsed.casualties || {}) },
        claimedMilestones: Array.isArray(parsed.claimedMilestones) ? parsed.claimedMilestones : [],
      };
    } catch {
      return def;
    }
  }

  _save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(this.data));
    } catch {}
  }

  /**
   * Returns base catalog items + dynamically generated Endless Prestige tiers so the shop NEVER runs out!
   */
  getCategoryItems(category) {
    const base = SHOP_CATALOG[category] || [];
    const ownedList = this.data.owned[category] || [];

    // Find highest owned prestige tier in this category
    let maxPrestigeOwned = 0;
    ownedList.forEach((id) => {
      const m = /^prestige_[a-z]+_(\d+)$/.exec(id);
      if (m) maxPrestigeOwned = Math.max(maxPrestigeOwned, parseInt(m[1], 10));
    });

    // Always generate at least 3 endless prestige items beyond the player's highest owned tier!
    const extraCount = maxPrestigeOwned + 3;
    const extras = [];
    for (let t = 1; t <= extraCount; t++) {
      extras.push(buildPrestigeItem(category, t));
    }
    return [...base, ...extras];
  }

  findItem(category, itemId) {
    return this.getCategoryItems(category).find((x) => x.id === itemId) || SHOP_CATALOG[category][0];
  }

  addMoney(amount) {
    if (!amount || amount <= 0) return;
    this.data.wallet += Math.floor(amount);
    this._save();
  }

  recordCasualty(type) {
    if (type === 'police') this.data.casualties.policeHit++;
    else if (type === 'hawker') this.data.casualties.hawkersHit++;
    else if (type === 'vehicle') this.data.casualties.vehiclesWrecked++;
    else if (type === 'stall') this.data.casualties.stallsTrashed++;
    this._save();
  }

  getTotalCasualties() {
    const c = this.data.casualties;
    return c.policeHit + c.hawkersHit + c.vehiclesWrecked + c.stallsTrashed;
  }

  getStatValue(statKey) {
    if (statKey === 'totalCasualties') return this.getTotalCasualties();
    return this.data.casualties[statKey] || 0;
  }

  getUnclaimedMilestoneCount() {
    return CASUALTY_MILESTONES.filter(
      (m) => !this.data.claimedMilestones.includes(m.id) && this.getStatValue(m.stat) >= m.target
    ).length;
  }

  claimMilestone(id) {
    const m = CASUALTY_MILESTONES.find((x) => x.id === id);
    if (!m || this.data.claimedMilestones.includes(id) || this.getStatValue(m.stat) < m.target) {
      return { ok: false };
    }
    this.data.claimedMilestones.push(id);
    this.data.wallet += m.reward;
    this._save();
    return { ok: true, reward: m.reward };
  }

  buyOrEquip(category, itemId) {
    const list = this.getCategoryItems(category);
    const item = list.find((i) => i.id === itemId);
    if (!item) return { ok: false, error: 'Item not found' };

    const equipKey =
      category === 'outfits'
        ? 'outfit'
        : category === 'jewelry'
        ? 'jewelry'
        : category === 'sneakers'
        ? 'sneaker'
        : 'vehicle';

    const ownedList = this.data.owned[category];
    if (ownedList.includes(itemId)) {
      this.data.equipped[equipKey] = itemId;
      this._save();
      return { ok: true, action: 'equipped', item };
    }

    if (this.data.wallet < item.price) {
      return { ok: false, error: `Need ₦${(item.price - this.data.wallet).toLocaleString()} more!` };
    }

    this.data.wallet -= item.price;
    ownedList.push(itemId);
    this.data.equipped[equipKey] = itemId;
    this._save();
    return { ok: true, action: 'bought', item };
  }

  buyExtraLife() {
    if (this.data.wallet < EXTRA_LIFE_PRICE) {
      return { ok: false, error: `Need ₦${(EXTRA_LIFE_PRICE - this.data.wallet).toLocaleString()} more!` };
    }
    this.data.wallet -= EXTRA_LIFE_PRICE;
    this.data.extraLives++;
    this._save();
    return { ok: true, lives: this.data.extraLives };
  }

  consumeExtraLife() {
    if (this.data.extraLives <= 0) return false;
    this.data.extraLives--;
    this._save();
    return true;
  }

  saveCustomPlate(rawText) {
    const clean = rawText
      .toUpperCase()
      .replace(/[^A-Z0-9 -]/g, '')
      .trim()
      .slice(0, 10);
    if (clean.length < 2) return { ok: false, error: 'Enter 2–10 letters/numbers!' };

    if (!this.data.customPlateUnlocked) {
      if (this.data.wallet < CUSTOM_PLATE_PRICE) {
        return {
          ok: false,
          error: `Need ₦${(CUSTOM_PLATE_PRICE - this.data.wallet).toLocaleString()} more to unlock custom plates!`,
        };
      }
      this.data.wallet -= CUSTOM_PLATE_PRICE;
      this.data.customPlateUnlocked = true;
    }

    this.data.plateText = clean;
    this._save();
    return { ok: true, plateText: clean };
  }

  getEquippedSpecs() {
    return {
      outfit: this.findItem('outfits', this.data.equipped.outfit),
      jewelry: this.findItem('jewelry', this.data.equipped.jewelry),
      sneaker: this.findItem('sneakers', this.data.equipped.sneaker),
      vehicle: this.findItem('vehicles', this.data.equipped.vehicle),
      plateText: this.data.plateText || 'EKO 234',
    };
  }
}
