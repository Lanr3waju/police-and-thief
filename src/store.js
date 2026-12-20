/**
 * Persistent Player Progression Store:
 * - Saved Naira Wallet (spendable in Shop & Garage!)
 * - Casualties Tracker (Police smashed, Hawkers scattered, Vehicles wrecked, Stalls trashed)
 * - Casualty Milestone Targets with claimable Naira rewards!
 * - Cosmetics (Outfits, Jewelry, Sneakers, Luxury Vehicles incl. GLE / Urraco / Brabus / Cullinan, Custom Plate)
 * - Extra Lives (Revives)
 */

const STORE_KEY = 'pat_player_store_v1';

export const SHOP_CATALOG = {
  outfits: [
    {
      id: 'lagos_green',
      name: 'Lagos 234 Green',
      desc: 'Classic green & white street hoodie',
      price: 0,
      hoodieHex: '#00a859',
      darkHex: '#00753c',
      bandHex: '#ffffff',
      accentHex: '#ffd13b',
      pantsHex: 0x181d26,
    },
    {
      id: 'agbada_gold',
      name: 'Royal White & Gold',
      desc: 'Crisp Lagos ivory drip with gold trim',
      price: 3000,
      hoodieHex: '#f8fafc',
      darkHex: '#cbd5e1',
      bandHex: '#ffd13b',
      accentHex: '#b45309',
      pantsHex: 0xf1f5f9,
    },
    {
      id: 'lekki_black',
      name: 'Lekki Stealth Black',
      desc: 'All-black obsidian with neon green trim',
      price: 4500,
      hoodieHex: '#111318',
      darkHex: '#07080b',
      bandHex: '#19e07e',
      accentHex: '#ffd13b',
      pantsHex: 0x0b0d12,
    },
    {
      id: 'eko_crimson',
      name: 'Eko Crimson Red',
      desc: 'Bold red streetwear with gold 234 print',
      price: 6000,
      hoodieHex: '#dc2626',
      darkHex: '#991b1b',
      bandHex: '#ffd13b',
      accentHex: '#ffffff',
      pantsHex: 0x14161c,
    },
    {
      id: 'oba_purple',
      name: 'Oba Royal Purple',
      desc: 'Regal velvet purple & 24K gold trim',
      price: 9000,
      hoodieHex: '#6d28d9',
      darkHex: '#4c1d95',
      bandHex: '#ffd13b',
      accentHex: '#fef08a',
      pantsHex: 0x1e1b2e,
    },
  ],

  jewelry: [
    { id: 'classic_gold', name: 'Classic Gold Chain', desc: 'Single Cuban link + watch', price: 0 },
    { id: 'iced_diamond', name: 'Iced-Out Diamonds', desc: 'Diamond Cuban chain, studs & watch', price: 3500 },
    { id: 'double_24k', name: '24K Double Stack + Shades', desc: 'Heavy double gold chains & gold shades', price: 6500 },
    { id: 'royal_coral', name: 'Chief Coral Beads', desc: 'Iconic Nigerian red royal coral beads', price: 8000 },
  ],

  sneakers: [
    { id: 'white_gold', name: 'Classic White/Gold', desc: 'Clean street runners', price: 0, upper: 0xf8fafc, sole: 0xffcf33, accent: 0xe11d48 },
    { id: 'naija_neon', name: 'Naija Neon Green', desc: 'Electric green & white kicks', price: 2000, upper: 0x10b981, sole: 0xffffff, accent: 0x064e3b },
    { id: 'bred_high', name: 'Bred Red & Black', desc: 'Iconic red/black high-tops', price: 3500, upper: 0x14161a, sole: 0xdc2626, accent: 0xdc2626 },
    { id: 'gold_24k', name: '24K Solid Gold Kicks', desc: 'Pure metallic gold sneakers', price: 7000, upper: 0xffd23c, sole: 0x111318, accent: 0xffffff },
  ],

  vehicles: [
    { id: 'gle_black', name: 'Black Mercedes GLE', desc: 'Glossy obsidian Lagos classic', price: 0, label: 'MERCEDES-BENZ GLE' },
    { id: 'gle_white_gold', name: 'Pearl White AMG GLE', desc: 'White clearcoat GLE + gold rims', price: 5000, label: 'AMG WHITE GLE' },
    { id: 'brabus_green', name: 'Emerald Brabus G-Wagon', desc: 'Aggressive matte emerald luxury SUV', price: 8500, label: 'BRABUS G-WAGON' },
    { id: 'urraco_gold', name: 'Lamborghini Urraco', desc: 'Low-slung exotic yellow supercar', price: 12000, label: 'LAMBORGHINI URRACO' },
    { id: 'cullinan_royal', name: 'Odogwu Rolls Cullinan', desc: 'Midnight blue & silver chrome SUV', price: 18000, label: 'ROLLS CULLINAN' },
  ],
};

export const EXTRA_LIFE_PRICE = 1500;
export const CUSTOM_PLATE_PRICE = 2500;

export const CASUALTY_MILESTONES = [
  {
    id: 'm_hawkers_5',
    title: 'Tray Scatterer',
    desc: 'Collide with 5 street hawkers & scatter their trays',
    stat: 'hawkersHit',
    target: 5,
    reward: 2500,
    icon: '🧺',
  },
  {
    id: 'm_police_5',
    title: 'GLE Menace',
    desc: 'Smash 5 police officers with your vehicle',
    stat: 'policeHit',
    target: 5,
    reward: 4000,
    icon: '👮‍♂️',
  },
  {
    id: 'm_vehicles_10',
    title: 'Road Bulldozer',
    desc: 'Wreck 10 buses, Micras, or Kekes',
    stat: 'vehiclesWrecked',
    target: 10,
    reward: 5000,
    icon: '🚌',
  },
  {
    id: 'm_stalls_8',
    title: 'Grill Crusher',
    desc: 'Trash 8 Suya grills or street barriers',
    stat: 'stallsTrashed',
    target: 8,
    reward: 3500,
    icon: '🔥',
  },
  {
    id: 'm_hawkers_20',
    title: 'Market Tornado',
    desc: 'Scatter 20 hawker trays across Nigeria',
    stat: 'hawkersHit',
    target: 20,
    reward: 8000,
    icon: '🌪️',
  },
  {
    id: 'm_total_40',
    title: 'Naija Chaos Legend',
    desc: 'Cause 40 total street casualties',
    stat: 'totalCasualties',
    target: 40,
    reward: 12000,
    icon: '👑',
  },
];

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
      const raw = localStorage.getItem(STORE_KEY);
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
    } catch {
      // Ignore quota errors
    }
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
      (m) =>
        !this.data.claimedMilestones.includes(m.id) &&
        this.getStatValue(m.stat) >= m.target
    ).length;
  }

  claimMilestone(id) {
    const m = CASUALTY_MILESTONES.find((x) => x.id === id);
    if (!m) return { ok: false };
    if (this.data.claimedMilestones.includes(id)) return { ok: false };
    if (this.getStatValue(m.stat) < m.target) return { ok: false };
    this.data.claimedMilestones.push(id);
    this.data.wallet += m.reward;
    this._save();
    return { ok: true, reward: m.reward };
  }

  buyOrEquip(category, itemId) {
    const list = SHOP_CATALOG[category];
    if (!list) return { ok: false, error: 'Invalid category' };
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
    if (clean.length < 2) {
      return { ok: false, error: 'Enter 2–10 letters/numbers!' };
    }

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
    const outfit =
      SHOP_CATALOG.outfits.find((x) => x.id === this.data.equipped.outfit) ||
      SHOP_CATALOG.outfits[0];
    const jewelry =
      SHOP_CATALOG.jewelry.find((x) => x.id === this.data.equipped.jewelry) ||
      SHOP_CATALOG.jewelry[0];
    const sneaker =
      SHOP_CATALOG.sneakers.find((x) => x.id === this.data.equipped.sneaker) ||
      SHOP_CATALOG.sneakers[0];
    const vehicle =
      SHOP_CATALOG.vehicles.find((x) => x.id === this.data.equipped.vehicle) ||
      SHOP_CATALOG.vehicles[0];

    return {
      outfit,
      jewelry,
      sneaker,
      vehicle,
      plateText: this.data.plateText || 'EKO 234',
    };
  }
}
