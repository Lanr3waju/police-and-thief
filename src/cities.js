/**
 * 5 Distinct Nigerian Cities:
 * Each city defines its own skyline/sky palette, iconic transport (Danfo, Brown Micra,
 * Abuja Green-White Taxi, Port Harcourt Sky-Blue Bus, Benin Red Comrade Bus),
 * signature street foods, local language voiceovers, architecture/roofs, curbs, and 3D landmarks!
 */

export const NIGERIAN_CITIES = {
  lagos: {
    id: 'lagos',
    name: 'Lagos',
    shortLabel: 'LAGOS',
    emoji: '🌊',
    stateTag: 'EKO FOR SHOW',
    cardSubtitle: 'Yellow Danfo • Suya • Pidgin',
    languageTag: 'Lagos Pidgin',
    skyTop: 0x1668c4,
    skyHorizon: 0xffc978,
    fogColor: 0xf7c988,
    curbColors: ['#facc15', '#16181d'],
    sidewalkColors: ['#9e8978', '#917b69'],
    wallColors: ['#f0d6b0', '#e5b88f', '#c7e0c6', '#f7dc88', '#e0a088', '#d2dde8'],
    roofColor: 0x5c4a3f,
    awningColors: [0x00a859, 0xd92626, 0x2563eb, 0xf59e0b, 0x9333ea],
    modernGlass: false,
    vehicle: {
      primaryKind: 'danfo', // Yellow Danfo minibus
      name: 'Yellow Danfo',
      bodyColor: 0xf6b900,
      stripeColor: 0x111215,
      kekeColor: 0xf6b900,
      kekeStripe: 0x111215,
      routeSign: 'OSHODI • IKEJA',
      crashReason: 'Smashed straight into a yellow Danfo!',
    },
    landmark: 'national_theatre',
    foodPerk: {
      name: 'SPICY LAGOS SUYA',
      tag: 'PEPPER BOOST',
      toast: '🔥 EAT SUYA! +₦300 BOOST!',
      voice: 'buy_suya',
    },
    stalls: ['suya', 'garri', 'bole', 'puffpuff', 'water'],
    shops: [
      { name: 'MAMA PUT • JOLLOF', bg: '#c81e1e', fg: '#fef08a' },
      { name: 'POS • INSTANT CASH', bg: '#059669', fg: '#ffffff' },
      { name: 'COMPUTER VILLAGE', bg: '#7c3aed', fg: '#fde047' },
      { name: 'BALOGUN PLAZA', bg: '#b45309', fg: '#fef3c7' },
      { name: 'HOT SUYA & GRILL', bg: '#ea580c', fg: '#fef08a' },
      { name: 'LAGOS SUPERMART', bg: '#1d4ed8', fg: '#fde047' },
    ],
    gantries: [
      ['WELCOME TO LAGOS', 'EKO FOR SHOW • KEEP RUNNING'],
      ['IKEJA → OSHODI → LEKKI', 'LAGOS EXPRESSWAY'],
      ['THIRD MAINLAND BRIDGE', 'WATCH FOR GO-SLOW'],
      ['BALOGUN MARKET AHEAD', 'BUSY STREET ZONE'],
    ],
    gantryBg: '#045d32',
    zones: [
      'IKEJA EXPRESSWAY',
      'OJUELEGBA UNDERBRIDGE',
      'YABA MARKET ROAD',
      'SURULERE STADIUM',
      'THIRD MAINLAND LINK',
      'LEKKI PHASE 1',
      'VICTORIA ISLAND',
      'BALOGUN MARKET',
    ],
    voices: {
      introCatch: 'catch_am_intro',
      chaseCatch: 'catch_am_chase',
      traffic: 'danfo_conductor',
      foodEvent: 'buy_suya',
      marketEvent: 'buy_garri',
    },
    eventLabels: {
      trafficTitle: 'LAGOS GO-SLOW!',
      trafficSub: 'Yellow Danfo & Keke jam — weave fast!',
      foodTitle: 'SUYA NIGHT!',
      foodSub: 'Grab hot Lagos Suya for a pepper boost!',
      marketTitle: 'BALOGUN MARKET RUSH!',
      marketSub: 'Garri, Gala & busy Lagos hawkers!',
    },
  },

  oyo: {
    id: 'oyo',
    name: 'Oyo (Ibadan)',
    shortLabel: 'OYO',
    emoji: '🏛️',
    stateTag: 'PACE SETTER • BROWN ROOFS',
    cardSubtitle: 'Brown Micra • Amala • Yoruba',
    languageTag: 'Yoruba / Ibadan',
    skyTop: 0x2672b5,
    skyHorizon: 0xf4b678,
    fogColor: 0xeeb982,
    curbColors: ['#7c2d12', '#fef3c7'], // Deep Oyo Maroon-Brown & Cream curbs!
    sidewalkColors: ['#a66946', '#945b3b'], // Warm Ibadan red-brown earth
    wallColors: ['#e8c8a2', '#deb088', '#e5c19c', '#d8a67d', '#f0d8b6', '#cfa07a'],
    roofColor: 0x6e2c14, // Iconic Ibadan rust-brown roofs!
    awningColors: [0x7c2d12, 0xd97706, 0x059669, 0xb91c1c, 0xca8a04],
    modernGlass: false,
    vehicle: {
      primaryKind: 'micra', // Iconic Ibadan Brown & White Nissan Micra taxi!
      name: 'Ibadan Brown Micra',
      bodyColor: 0x6b2714, // Classic Ibadan Oyo maroon-brown!
      stripeColor: 0xfef3c7, // Classic cream/white stripe & roof!
      kekeColor: 0x7c2d12,
      kekeStripe: 0xfef3c7,
      routeSign: 'CHALLENGE • MOKOLA',
      crashReason: 'Smashed straight into a brown Ibadan Micra!',
    },
    landmark: 'cocoa_house',
    foodPerk: {
      name: 'HOT AMALA & EWEDU',
      tag: 'IBADAN POWER',
      toast: '🥣 HOT AMALA & EWEDU! +₦300!',
      voice: 'oyo_amala',
    },
    stalls: ['amala', 'akara', 'suya', 'garri', 'water'],
    shops: [
      { name: 'AMALA SKY • EWEDU', bg: '#7c2d12', fg: '#fef08a' },
      { name: 'DUGBE COCOA PLAZA', bg: '#92400e', fg: '#ffffff' },
      { name: 'BODIJA FOODSTUFF', bg: '#15803d', fg: '#fef08a' },
      { name: 'AKARA & EKO SPOT', bg: '#b45309', fg: '#ffffff' },
      { name: 'UI GATE BOOKSHOP', bg: '#1d4ed8', fg: '#fef08a' },
      { name: 'CHALLENGE MICRA PARK', bg: '#581c1c', fg: '#fde047' },
    ],
    gantries: [
      ['WELCOME TO OYO STATE', 'IBADAN • PACE SETTER'],
      ['COCOA HOUSE • DUGBE', 'CITY OF BROWN ROOFS'],
      ['CHALLENGE → MOKOLA → UI', 'MIND THE BROWN MICRA'],
      ['BODIJA MARKET ROAD', 'AMALA & EWEDU ZONE'],
    ],
    gantryBg: '#6b2714',
    zones: [
      'RING ROAD IBADAN',
      'DUGBE COCOA HOUSE',
      'MOKOLA ROUNDABOUT',
      'BODIJA MARKET',
      'UI GATE • AGBOWO',
      'CHALLENGE EXPRESS',
      'AKOBO ESTATE',
      'MAPO HALL HILL',
    ],
    voices: {
      introCatch: 'oyo_catch_am',
      chaseCatch: 'oyo_catch_am',
      traffic: 'oyo_micra',
      foodEvent: 'oyo_amala',
      marketEvent: 'oyo_akara',
    },
    eventLabels: {
      trafficTitle: 'MICRA RUSH HOUR!',
      trafficSub: 'Brown Ibadan Micras clogging Mokola!',
      foodTitle: 'AMALA SKY FEAST!',
      foodSub: 'Grab hot Amala & Ewedu for Ibadan speed!',
      marketTitle: 'BODIJA MARKET RUSH!',
      marketSub: 'Akara, Eko & bustling Ibadan traders!',
    },
  },

  abuja: {
    id: 'abuja',
    name: 'Abuja (FCT)',
    shortLabel: 'ABUJA',
    emoji: '🏔️',
    stateTag: 'CENTRE OF UNITY',
    cardSubtitle: 'Green Taxi • Kilishi • Hausa',
    languageTag: 'Hausa / Abuja',
    skyTop: 0x1678d6,
    skyHorizon: 0xfadca0,
    fogColor: 0xf2d59e,
    curbColors: ['#16a34a', '#f8fafc'], // Clean Green & White FCT curbs!
    sidewalkColors: ['#aeb5bc', '#9fa8b0'], // Clean modern concrete paving
    wallColors: ['#e2e8f0', '#cbd5e1', '#f1f5f9', '#dbeafe', '#e7e5e4', '#d6e4f0'],
    roofColor: 0x334155,
    awningColors: [0x15803d, 0x0284c7, 0x0f766e, 0x1d4ed8, 0xd97706],
    modernGlass: true, // Sleek modern glass Abuja skyscrapers!
    vehicle: {
      primaryKind: 'abuja_bus', // Green & White Abuja Taxi / FCT Metro Bus
      name: 'Abuja Green-White Taxi',
      bodyColor: 0xf8fafc, // Crisp white body
      stripeColor: 0x009e49, // Iconic Abuja emerald green stripe!
      kekeColor: 0x009e49,
      kekeStripe: 0xf8fafc,
      routeSign: 'WUSE • GARKI',
      crashReason: 'Crashed into an Abuja green-and-white taxi!',
    },
    landmark: 'zuma_rock',
    foodPerk: {
      name: 'SPICY ABUJA KILISHI',
      tag: 'NORTHERN FIRE',
      toast: '🌶️ ABUJA KILISHI! +₦300 BOOST!',
      voice: 'abuja_kilishi',
    },
    stalls: ['kilishi', 'fura', 'suya', 'water', 'puffpuff'],
    shops: [
      { name: 'WUSE II LOUNGE', bg: '#065f46', fg: '#fef08a' },
      { name: 'ABUJA KILISHI & SUYA', bg: '#b45309', fg: '#ffffff' },
      { name: 'FURA DA NONO BAR', bg: '#047857', fg: '#ffffff' },
      { name: 'JABI LAKE MALL', bg: '#1e3a8a', fg: '#38bdf8' },
      { name: 'MAITAMA PLAZA', bg: '#0f172a', fg: '#fde047' },
      { name: 'GARKI TELECOM', bg: '#0369a1', fg: '#ffffff' },
    ],
    gantries: [
      ['ABUJA CITY GATE', 'FCT • CENTRE OF UNITY'],
      ['WUSE II → MAITAMA', 'CAPITAL EXPRESSWAY'],
      ['ZUMA ROCK OVERLOOK', 'SULEJA • KUBWA LINK'],
      ['GARKI • CENTRAL AREA', 'KEEP MOVING'],
    ],
    gantryBg: '#065f46',
    zones: [
      'ABUJA CITY GATE',
      'WUSE II ADETOKUNBO',
      'MAITAMA BOULEVARD',
      'GARKI AREA 11',
      'GWARINPA ESTATE',
      'ASOKORO HILLS',
      'JABI LAKEFRONT',
      'CENTRAL BUSINESS DISTRICT',
    ],
    voices: {
      introCatch: 'abuja_catch_am',
      chaseCatch: 'abuja_catch_am',
      traffic: 'abuja_taxi',
      foodEvent: 'abuja_kilishi',
      marketEvent: 'abuja_fura',
    },
    eventLabels: {
      trafficTitle: 'WUSE II GRIDLOCK!',
      trafficSub: 'Abuja green-white taxis filling the lanes!',
      foodTitle: 'KILISHI & SUYA NIGHT!',
      foodSub: 'Grab spicy Abuja Kilishi for blazing speed!',
      marketTitle: 'WUSE MARKET BUSTLE!',
      marketSub: 'Fura da Nono & chilled Zobo everywhere!',
    },
  },

  portharcourt: {
    id: 'portharcourt',
    name: 'Port Harcourt',
    shortLabel: 'PH CITY',
    emoji: '🌴',
    stateTag: 'GARDEN CITY • PITAKWA',
    cardSubtitle: 'Blue Bus • Bole & Fish • Pitakwa',
    languageTag: 'Pitakwa Pidgin',
    skyTop: 0x0e7cc4,
    skyHorizon: 0xb6e8d8,
    fogColor: 0xbce3d8,
    curbColors: ['#0284c7', '#f8fafc'], // Crisp Rivers Sky-Blue & White curbs!
    sidewalkColors: ['#5f7d58', '#4f6b49'], // Lush Garden City green verges!
    wallColors: ['#e0f2fe', '#dcfce7', '#fef9c3', '#e2e8f0', '#fae8ff', '#d1fae5'],
    roofColor: 0x1e3a5f,
    awningColors: [0x0284c7, 0x059669, 0x2563eb, 0xea580c, 0x16a34a],
    modernGlass: false,
    vehicle: {
      primaryKind: 'ph_bus', // Port Harcourt Sky-Blue & White Taxi / Bus!
      name: 'PH Blue-White Bus',
      bodyColor: 0x0ea5e9, // Iconic Port Harcourt Sky Blue!
      stripeColor: 0xf8fafc, // Crisp white stripes!
      kekeColor: 0x0ea5e9,
      kekeStripe: 0xf8fafc,
      routeSign: 'MILE 1 • RUMUOKORO',
      crashReason: 'Smashed into a Port Harcourt sky-blue bus!',
    },
    landmark: 'ph_refinery',
    foodPerk: {
      name: 'PH BOLE & ROASTED FISH',
      tag: 'PITAKWA FIRE',
      toast: '🔥 ORIGINAL PH BOLE & FISH! +₦300!',
      voice: 'ph_bole',
    },
    stalls: ['bole', 'peppersoup', 'suya', 'garri', 'water'],
    shops: [
      { name: 'PH BOLE & FISH KING', bg: '#c2410c', fg: '#fef08a' },
      { name: 'NEW GRA LOUNGE', bg: '#0369a1', fg: '#ffffff' },
      { name: 'RIVERS PEPPERSOUP', bg: '#b91c1c', fg: '#fef08a' },
      { name: 'MILE 1 MARKET', bg: '#047857', fg: '#ffffff' },
      { name: 'WATERLINES PLAZA', bg: '#1d4ed8', fg: '#fde047' },
      { name: 'TRANS-AMADI ENERGY', bg: '#0f172a', fg: '#38bdf8' },
    ],
    gantries: [
      ['WELCOME TO PORT HARCOURT', 'GARDEN CITY • PITAKWA'],
      ['GARRISON → RUMUOKORO', 'ABA ROAD EXPRESSWAY'],
      ['NEW GRA • WATERLINES', 'BOLE & FISH CAPITAL'],
      ['MILE 1 FLYOVER AHEAD', 'PITAKWA NO DEY CARRY LAST'],
    ],
    gantryBg: '#0369a1',
    zones: [
      'ABA ROAD EXPRESS',
      'GARRISON JUNCTION',
      'WATERLINES FLYOVER',
      'NEW GRA PHASE 2',
      'RUMUOKORO ROUNDABOUT',
      'MILE 1 MARKET',
      'TRANS-AMADI INDUSTRIAL',
      'CHOBA UNI-PORT GATE',
    ],
    voices: {
      introCatch: 'ph_catch_am',
      chaseCatch: 'ph_catch_am',
      traffic: 'ph_bus',
      foodEvent: 'ph_bole',
      marketEvent: 'ph_peppersoup',
    },
    eventLabels: {
      trafficTitle: 'GARRISON GO-SLOW!',
      trafficSub: 'Sky-blue Pitakwa buses jamming Aba Road!',
      foodTitle: 'BOLE & FISH FESTIVAL!',
      foodSub: 'Grab PH Bole & Roasted Fish for fiery speed!',
      marketTitle: 'MILE 1 MARKET RUSH!',
      marketSub: 'Peppersoup, Bole & bustling Garden City crowds!',
    },
  },

  benin: {
    id: 'benin',
    name: 'Benin (Edo)',
    shortLabel: 'BENIN',
    emoji: '👑',
    stateTag: 'EDO STATE • HEARTBEAT',
    cardSubtitle: 'Red Comrade Bus • Banga • Edo',
    languageTag: 'Edo / Benin',
    skyTop: 0x245aa6,
    skyHorizon: 0xf59d56,
    fogColor: 0xeaa66c,
    curbColors: ['#b91c1c', '#facc15'], // Royal Benin Crimson & Gold curbs!
    sidewalkColors: ['#9e462c', '#8a3b24'], // Iconic rich Benin Red Earth!
    wallColors: ['#e8b99a', '#dba27e', '#f2cca8', '#d48f6e', '#ecc498', '#c9886b'],
    roofColor: 0x6b2816,
    awningColors: [0xb91c1c, 0xd97706, 0xca8a04, 0x15803d, 0x991b1b],
    modernGlass: false,
    vehicle: {
      primaryKind: 'edo_bus', // Iconic Benin Red & Yellow Comrade Bus!
      name: 'Benin Red Comrade Bus',
      bodyColor: 0xc81e1e, // Iconic Edo / Benin Crimson Red!
      stripeColor: 0xfacc15, // Royal Gold-Yellow stripe!
      kekeColor: 0xc81e1e,
      kekeStripe: 0xfacc15,
      routeSign: 'RING ROAD • USELU',
      crashReason: 'Smashed straight into a Benin Red Comrade Bus!',
    },
    landmark: 'benin_bronze',
    foodPerk: {
      name: 'EDO BANGA & STARCH',
      tag: 'ROYAL BOOST',
      toast: '👑 HOT BANGA & STARCH! +₦300!',
      voice: 'benin_banga',
    },
    stalls: ['banga', 'roasted_yam', 'suya', 'bole', 'water'],
    shops: [
      { name: 'RING ROAD BRONZE ART', bg: '#92400e', fg: '#fde047' },
      { name: 'EDO BANGA & STARCH', bg: '#b91c1c', fg: '#fef08a' },
      { name: 'USELU SUPERMARKET', bg: '#991b1b', fg: '#ffffff' },
      { name: 'SAPELE ROAD PLAZA', bg: '#b45309', fg: '#ffffff' },
      { name: 'UNIBEN TECH HUB', bg: '#1e3a8a', fg: '#fde047' },
      { name: 'NEW BENIN FASHION', bg: '#7c2d12', fg: '#fef08a' },
    ],
    gantries: [
      ['WELCOME TO BENIN CITY', 'EDO STATE • HEARTBEAT OF NIGERIA'],
      ["KING'S SQUARE • RING ROAD", 'ROYAL BRONZE HERITAGE'],
      ['SAPELE ROAD → USELU', 'MIND THE COMRADE BUS'],
      ['UGBOWO • UNIBEN GATE', 'EDO NO DEY CARRY LAST'],
    ],
    gantryBg: '#991b1b',
    zones: [
      "KING'S SQUARE RING ROAD",
      'SAPELE ROAD EXPRESS',
      'USELU MARKET ROAD',
      'UGBOWO • UNIBEN GATE',
      'MISSION ROAD HERITAGE',
      'AIRPORT ROAD GRA',
      'NEW BENIN MARKET',
      'IKPOBA HILL SLOPE',
    ],
    voices: {
      introCatch: 'benin_catch_am',
      chaseCatch: 'benin_catch_am',
      traffic: 'benin_bus',
      foodEvent: 'benin_banga',
      marketEvent: 'benin_yam',
    },
    eventLabels: {
      trafficTitle: 'RING ROAD GO-SLOW!',
      trafficSub: 'Red Comrade Buses packing King’s Square!',
      foodTitle: 'ROYAL BANGA FEAST!',
      foodSub: 'Grab hot Edo Banga & Starch for royal speed!',
      marketTitle: 'NEW BENIN MARKET RUSH!',
      marketSub: 'Roasted Yam, Red Oil & Benin traders!',
    },
  },
};

export const CITY_ORDER = ['lagos', 'oyo', 'abuja', 'portharcourt', 'benin'];

export function getCityConfig(cityId) {
  return NIGERIAN_CITIES[cityId] || NIGERIAN_CITIES.lagos;
}
