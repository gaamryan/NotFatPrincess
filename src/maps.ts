export type MapId =
  | 'meadow'
  | 'canyon'
  | 'frost'
  | 'sakura'
  | 'swamp'
  | 'autumn'
  | 'jungle'
  | 'twilight'
  | 'coral'
  | 'volcano'
  | 'cloud'
  | 'mushroom'
  | 'royal'
  | 'cyber'
  | 'mars';

export type FoliageKind = 'pine' | 'puff' | 'cactus' | 'mushroom';
export type AmbientParticleKind = 'firefly' | 'snow' | 'petal' | 'ember' | 'sparkle';
export type LayoutKind = 'classic' | 'islands' | 'caldera' | 'spires' | 'coast';

export interface MapTheme {
  id: MapId;
  name: string;
  emoji: string;
  skyColor: number;
  fogColor: number;
  groundBase: string;
  groundPatches: string[];
  bladeDark: string;
  bladeLight: string;
  roadColor: number;
  hillColors: number[];
  waterBase: string;
  waterRipple: string;
  riverBed: number;
  treeFoliage1: number;
  treeFoliage2: number;
  bushColor: number;
  foliageKind: FoliageKind;
  ambientKind: 'river' | 'wind' | 'frost';
  ambientFx: AmbientParticleKind;
  ambientColor: number;
  musicTranspose: number;
  sunColor: number;
  sunIntensity: number;
  hemiSky: number;
  hemiGround: number;
  description: string;
  layout?: LayoutKind;
}

export const MAP_THEMES: Record<MapId, MapTheme> = {
  meadow: {
    id: 'meadow', name: 'Meadow River', emoji: '🌿',
    skyColor: 0x88d4ff, fogColor: 0x9be0ff,
    groundBase: '#6ec94b', groundPatches: ['#7bd455', '#5db83f', '#66c246', '#85dc5c'],
    bladeDark: '#4ca332', bladeLight: '#96e86b', roadColor: 0xd9be8c,
    hillColors: [0x58b842, 0x67c74d, 0x4ca638],
    waterBase: '#29b6f6', waterRipple: '#4fc3f7', riverBed: 0xecd49a,
    treeFoliage1: 0x3ba847, treeFoliage2: 0x52c75a, bushColor: 0x45b049,
    foliageKind: 'puff', ambientKind: 'river', ambientFx: 'firefly', ambientColor: 0xfff3a1,
    musicTranspose: 1.0, sunColor: 0xfff4d6, sunIntensity: 1.9, hemiSky: 0xd9f2ff, hemiGround: 0x56a336,
    description: 'Bright storybook valley with sparkling river bridges.',
  },
  canyon: {
    id: 'canyon', name: 'Twin-Mesa Rift', emoji: '🏜️',
    skyColor: 0xffb37a, fogColor: 0xffc491,
    groundBase: '#e09f5a', groundPatches: ['#ebad6a', '#cf8d4a', '#d99652', '#f2ba79'],
    bladeDark: '#b36f32', bladeLight: '#f5cb8c', roadColor: 0xb87b48,
    hillColors: [0xc96f3a, 0xd97f45, 0xb55d2f],
    waterBase: '#ff6b35', waterRipple: '#ff9f1c', riverBed: 0x5c2c16,
    treeFoliage1: 0x588157, treeFoliage2: 0x76a348, bushColor: 0x8a9a5b,
    foliageKind: 'cactus', ambientKind: 'wind', ambientFx: 'ember', ambientColor: 0xffb703,
    musicTranspose: 0.94, sunColor: 0xffdfb0, sunIntensity: 2.05, hemiSky: 0xffd7b5, hemiGround: 0x9c5a2d,
    description: 'Warm sunset mesa with fiery magma gorge choke points!',
  },
  frost: {
    id: 'frost', name: 'Glacier Lock', emoji: '❄️',
    skyColor: 0xbbe6ff, fogColor: 0xd6f0ff,
    groundBase: '#e3f2fd', groundPatches: ['#edf7ff', '#cfe6f7', '#d8edfc', '#f5fbff'],
    bladeDark: '#9bc4e2', bladeLight: '#ffffff', roadColor: 0xb0c9de,
    hillColors: [0xc9e0f2, 0xdbeeff, 0xb3cfe6],
    waterBase: '#48cae4', waterRipple: '#90e0ef', riverBed: 0x7cb8d9,
    treeFoliage1: 0x2f7f7a, treeFoliage2: 0xe3f6ff, bushColor: 0xc2e0f4,
    foliageKind: 'pine', ambientKind: 'frost', ambientFx: 'snow', ambientColor: 0xffffff,
    musicTranspose: 1.12, sunColor: 0xf4faff, sunIntensity: 1.85, hemiSky: 0xe3f6ff, hemiGround: 0x8cb8d6,
    description: 'Crisp snowy alpine pass with frozen river crossings.',
  },
  sakura: {
    id: 'sakura', name: 'Pagoda Spiral', emoji: '🌸',
    skyColor: 0xffd6e7, fogColor: 0xffe5f0,
    groundBase: '#8cd46c', groundPatches: ['#99df79', '#7bc45c', '#ffd6e7', '#a6e887'],
    bladeDark: '#5ca342', bladeLight: '#ffc2dc', roadColor: 0xe8d4c5,
    hillColors: [0x75c45e, 0xffa6c9, 0x8bd672],
    waterBase: '#4db8ff', waterRipple: '#a6dcff', riverBed: 0xf5dce6,
    treeFoliage1: 0xff8fab, treeFoliage2: 0xffc2d4, bushColor: 0xff99b8,
    foliageKind: 'puff', ambientKind: 'river', ambientFx: 'petal', ambientColor: 0xffb3c6,
    musicTranspose: 1.06, sunColor: 0xfff0f5, sunIntensity: 1.9, hemiSky: 0xffe5f0, hemiGround: 0x6eb856,
    description: 'Falling cherry blossoms over a peaceful spring valley.',
  },
  swamp: {
    id: 'swamp', name: 'Sunken Causeway', emoji: '🐸',
    skyColor: 0x7aa39d, fogColor: 0x8cb5ad,
    groundBase: '#5d8a55', groundPatches: ['#6a9960', '#4f7a48', '#568250', '#77a86b'],
    bladeDark: '#3c6137', bladeLight: '#8ab87f', roadColor: 0x8c7b5c,
    hillColors: [0x466e40, 0x527f4b, 0x3a5c35],
    waterBase: '#388e7d', waterRipple: '#64b8a6', riverBed: 0x2b453c,
    treeFoliage1: 0x3f6e49, treeFoliage2: 0x70e000, bushColor: 0x4b7d53,
    foliageKind: 'mushroom', ambientKind: 'river', ambientFx: 'firefly', ambientColor: 0xccff33,
    musicTranspose: 0.89, sunColor: 0xe8f5e9, sunIntensity: 1.7, hemiSky: 0xb0d4cc, hemiGround: 0x3d5c3b,
    description: 'Mystic misty bayou dotted with glowing spores.',
  },
  autumn: {
    id: 'autumn', name: 'Harvest Keep', emoji: '🍁',
    skyColor: 0xffd2a6, fogColor: 0xffe0bd,
    groundBase: '#8fba4f', groundPatches: ['#a6c75d', '#d98a3b', '#9bbd55', '#e3a552'],
    bladeDark: '#698f32', bladeLight: '#f0b65b', roadColor: 0xc99c6b,
    hillColors: [0xd96b2b, 0xe89f38, 0xb85124],
    waterBase: '#3ca3d9', waterRipple: '#78c6ed', riverBed: 0x9c7b54,
    treeFoliage1: 0xe85d04, treeFoliage2: 0xffba08, bushColor: 0xdc2f02,
    foliageKind: 'puff', ambientKind: 'wind', ambientFx: 'petal', ambientColor: 0xff9f1c,
    musicTranspose: 0.98, sunColor: 0xffe4b5, sunIntensity: 2.0, hemiSky: 0xffe8cc, hemiGround: 0x7a9639,
    description: 'Vibrant crimson and golden harvest foliage!',
  },
  jungle: {
    id: 'jungle', name: 'Ziggurat Gorge', emoji: '🌴',
    skyColor: 0x6dd5fa, fogColor: 0x9be7ff,
    groundBase: '#38a350', groundPatches: ['#42b55c', '#2d8c42', '#34994a', '#52c76b'],
    bladeDark: '#217033', bladeLight: '#6ee084', roadColor: 0xc2b280,
    hillColors: [0x2a823f, 0x359c4d, 0x226932],
    waterBase: '#00a896', waterRipple: '#48cae4', riverBed: 0x1b5e57,
    treeFoliage1: 0x208b3a, treeFoliage2: 0x52b788, bushColor: 0x2d9e49,
    foliageKind: 'puff', ambientKind: 'river', ambientFx: 'firefly', ambientColor: 0x9ef01a,
    musicTranspose: 1.03, sunColor: 0xfff8d6, sunIntensity: 2.0, hemiSky: 0xc7f9cc, hemiGround: 0x2d6a4f,
    description: 'Lush rainforest temples with jade river crossings.',
  },
  twilight: {
    id: 'twilight', name: 'Eclipse Sanctum', emoji: '🌙',
    skyColor: 0x483d8b, fogColor: 0x6257a8,
    groundBase: '#4f5d75', groundPatches: ['#5c6b87', '#435066', '#677494', '#505c78'],
    bladeDark: '#364156', bladeLight: '#8e9aaf', roadColor: 0x8a8199,
    hillColors: [0x3d346b, 0x4c4182, 0x332b59],
    waterBase: '#9b5de5', waterRipple: '#c77dff', riverBed: 0x240046,
    treeFoliage1: 0x7b2cbf, treeFoliage2: 0xe0aaff, bushColor: 0x9d4edd,
    foliageKind: 'mushroom', ambientKind: 'wind', ambientFx: 'sparkle', ambientColor: 0xe0aaff,
    musicTranspose: 0.84, sunColor: 0xd8b4fe, sunIntensity: 1.65, hemiSky: 0x9381ff, hemiGround: 0x3d346b,
    description: 'Enchanted dusk realm illuminated by violet crystals.',
  },
  coral: {
    id: 'coral', name: 'Shipwreck Cove', emoji: '🏝️',
    skyColor: 0x64dfdf, fogColor: 0xa5f3fc,
    groundBase: '#f4d58d', groundPatches: ['#fae1a5', '#e8c474', '#f7da97', '#fce8b8'],
    bladeDark: '#c9a24f', bladeLight: '#fff3cc', roadColor: 0xe0b770,
    hillColors: [0x52b788, 0x40916c, 0xe8c474],
    waterBase: '#00b4d8', waterRipple: '#90e0ef', riverBed: 0xffe5b4,
    treeFoliage1: 0x2ec4b6, treeFoliage2: 0xff6b6b, bushColor: 0x38b000,
    foliageKind: 'cactus', ambientKind: 'river', ambientFx: 'sparkle', ambientColor: 0xfff8d6,
    musicTranspose: 1.09, sunColor: 0xffffff, sunIntensity: 2.05, hemiSky: 0xcaf0f8, hemiGround: 0xd4a373,
    description: 'Sunny golden beach lagoon with crystal turquoise tide!',
  },
  volcano: {
    id: 'volcano', name: 'Caldera Crucible', emoji: '🌋',
    skyColor: 0x5c3832, fogColor: 0x7d4436,
    groundBase: '#4a4347', groundPatches: ['#595055', '#3d373a', '#635652', '#473e42'],
    bladeDark: '#2e292b', bladeLight: '#806e69', roadColor: 0x6e5f5a,
    hillColors: [0x3b3133, 0x4d3c3b, 0x2e2426],
    waterBase: '#ff4800', waterRipple: '#ffbe0b', riverBed: 0x370617,
    treeFoliage1: 0x6b2737, treeFoliage2: 0xff7b00, bushColor: 0x524542,
    foliageKind: 'cactus', ambientKind: 'wind', ambientFx: 'ember', ambientColor: 0xff6d00,
    musicTranspose: 0.80, sunColor: 0xffb48f, sunIntensity: 1.85, hemiSky: 0xff9e7d, hemiGround: 0x3d2e2b,
    description: 'High-stakes volcanic fortress over blazing lava!',
  },
  cloud: {
    id: 'cloud', name: 'Aether Archipelago', emoji: '☁️',
    skyColor: 0xa0d8ff, fogColor: 0xdbf0ff,
    groundBase: '#eef7ff', groundPatches: ['#ffffff', '#dceeff', '#e6f2ff', '#f7fbff'],
    bladeDark: '#b8d7f2', bladeLight: '#ffffff', roadColor: 0xffdf99,
    hillColors: [0xdbeeff, 0xffffff, 0xc7e2fa],
    waterBase: '#66b3ff', waterRipple: '#c2e2ff', riverBed: 0x3385ff,
    treeFoliage1: 0x72efdd, treeFoliage2: 0xffd166, bushColor: 0x90e0ef,
    foliageKind: 'puff', ambientKind: 'frost', ambientFx: 'sparkle', ambientColor: 0xffd166,
    musicTranspose: 1.18, sunColor: 0xffffff, sunIntensity: 2.0, hemiSky: 0xeaf6ff, hemiGround: 0xc2e2ff,
    description: 'Bright marble-and-gold floating kingdom in the clouds!',
  },
  mushroom: {
    id: 'mushroom', name: 'Spore Hollow', emoji: '🍄',
    skyColor: 0x52b69a, fogColor: 0x76c893,
    groundBase: '#4da688', groundPatches: ['#5cb899', '#419176', '#67c4a5', '#52ad8e'],
    bladeDark: '#2e6e58', bladeLight: '#9ef0d2', roadColor: 0xd8c3d8,
    hillColors: [0x3d856d, 0xff5d8f, 0x4b997f],
    waterBase: '#4ea8de', waterRipple: '#80ffdb', riverBed: 0x2b5e57,
    treeFoliage1: 0xff4d6d, treeFoliage2: 0xfff3b0, bushColor: 0xc77dff,
    foliageKind: 'mushroom', ambientKind: 'river', ambientFx: 'firefly', ambientColor: 0x80ffdb,
    musicTranspose: 1.04, sunColor: 0xfff0f8, sunIntensity: 1.85, hemiSky: 0xc2f9e6, hemiGround: 0x377a63,
    description: 'Whimsical giant-mushroom forest glowing with fairy dust.',
  },
  royal: {
    id: 'royal', name: 'Canal Town', emoji: '👑',
    skyColor: 0x7ec8e3, fogColor: 0xb2e3f5,
    groundBase: '#5ec468', groundPatches: ['#6bd175', '#4eb058', '#78de82', '#57ba61'],
    bladeDark: '#36873e', bladeLight: '#9ef0a4', roadColor: 0xf5ebd1,
    hillColors: [0x45a34f, 0x54ba5f, 0x398c42],
    waterBase: '#2ec4b6', waterRipple: '#cbf3f0', riverBed: 0xd8e2dc,
    treeFoliage1: 0x2b9348, treeFoliage2: 0xffd166, bushColor: 0x2f9e44,
    foliageKind: 'pine', ambientKind: 'river', ambientFx: 'sparkle', ambientColor: 0xffe066,
    musicTranspose: 1.0, sunColor: 0xfff8e1, sunIntensity: 1.95, hemiSky: 0xdbf4ff, hemiGround: 0x40916c,
    description: 'Grand palace gardens with trimmed hedges & golden canals.',
  },
  cyber: {
    id: 'cyber', name: 'Neon Hex Matrix', emoji: '🛸',
    skyColor: 0x1e2245, fogColor: 0x2b3163,
    groundBase: '#2a2e52', groundPatches: ['#343966', '#232645', '#3c4273', '#2d3259'],
    bladeDark: '#1b1d36', bladeLight: '#00f5d4', roadColor: 0x3f467a,
    hillColors: [0x262a4d, 0x363b6e, 0x1d203d],
    waterBase: '#00bbf9', waterRipple: '#00f5d4', riverBed: 0x101326,
    treeFoliage1: 0x9b5de5, treeFoliage2: 0x00f5d4, bushColor: 0xf15bb5,
    foliageKind: 'mushroom', ambientKind: 'wind', ambientFx: 'sparkle', ambientColor: 0x00f5d4,
    musicTranspose: 1.15, sunColor: 0xb8f2ff, sunIntensity: 1.75, hemiSky: 0x9b5de5, hemiGround: 0x1e2245,
    description: 'Future sci-fi citadel with plasma river & UFO summons!',
  },
  mars: {
    id: 'mars', name: 'Ares Crater', emoji: '🚀',
    skyColor: 0xc46b4b, fogColor: 0xd9805d,
    groundBase: '#b85d3d', groundPatches: ['#c96a47', '#9e4c30', '#d17552', '#a85234'],
    bladeDark: '#7d3922', bladeLight: '#e8956f', roadColor: 0x7a6f75,
    hillColors: [0x99442a, 0xb05336, 0x823721],
    waterBase: '#4cc9f0', waterRipple: '#b5e2fa', riverBed: 0x4a2015,
    treeFoliage1: 0x4cc9f0, treeFoliage2: 0xf72585, bushColor: 0x6c757d,
    foliageKind: 'cactus', ambientKind: 'wind', ambientFx: 'ember', ambientColor: 0xffb703,
    musicTranspose: 0.87, sunColor: 0xffcfb3, sunIntensity: 2.0, hemiSky: 0xe8a58c, hemiGround: 0x6e311d,
    description: 'Futuristic Martian colony with alien plasma canal & UFO drops!',
  },
};

export function getMapLayout(id: MapId): LayoutKind {
  switch (id) {
    case 'meadow': return 'classic';
    case 'sakura':
    case 'swamp':
    case 'jungle':
    case 'mushroom': return 'islands';
    case 'canyon':
    case 'volcano':
    case 'mars': return 'caldera';
    case 'cloud':
    case 'twilight':
    case 'cyber': return 'spires';
    case 'frost':
    case 'coral':
    case 'royal':
    case 'autumn': return 'coast';
  }
}

export const MAP_ORDER: MapId[] = [
  'meadow', 'canyon', 'frost', 'sakura', 'swamp', 'autumn',
  'jungle', 'twilight', 'coral', 'volcano', 'cloud', 'mushroom', 'royal',
  'cyber', 'mars',
];
