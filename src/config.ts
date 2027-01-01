import { ClassSpec, HatClass, Team, UnitClass } from './types';

export const WORLD_HALF_W = 48;
export const WORLD_HALF_D = 32;
export const RIVER_HALF_W = 5.4;

export const TEAM_SIZE = 16;
export const THRONE_WIN_SECONDS = 30;
export const BASE_RESPAWN_SECONDS = 3.5;

export const HAT_UPGRADE_WOOD = 8;
export const HAT_UPGRADE_ORE = 6;

export const WEIGHT_DECAY_SECONDS = 30; // seconds per point decay when unfed
export const WEIGHT_MAX_TIER = 4;

export const WEIGHT_TIERS: Array<{
  tier: 0 | 1 | 2 | 3 | 4;
  label: string;
  requiredCarriers: number;
  speedMult: number;
  scaleXZ: number;
  scaleY: number;
}> = [
  { tier: 0, label: 'Slim', requiredCarriers: 1, speedMult: 0.94, scaleXZ: 1.0, scaleY: 1.0 },
  { tier: 1, label: 'Plump', requiredCarriers: 1, speedMult: 0.78, scaleXZ: 1.32, scaleY: 1.05 },
  { tier: 2, label: 'Chubby', requiredCarriers: 2, speedMult: 0.64, scaleXZ: 1.65, scaleY: 1.1 },
  { tier: 3, label: 'Chunky', requiredCarriers: 3, speedMult: 0.50, scaleXZ: 1.98, scaleY: 1.15 },
  { tier: 4, label: 'Royal Feast', requiredCarriers: 4, speedMult: 0.38, scaleXZ: 2.35, scaleY: 1.2 },
];

export const TEAM_COLORS: Record<
  Team,
  {
    primary: number;
    dark: number;
    light: number;
    css: string;
    cssDark: string;
    cssSoft: string;
    banner: string;
    roof: number;
  }
> = {
  blue: {
    primary: 0x2f88ff,
    dark: 0x1b4fa3,
    light: 0x72b7ff,
    css: '#2f88ff',
    cssDark: '#174896',
    cssSoft: '#d8ecff',
    banner: '#2a7df2',
    roof: 0x2d6fd6,
  },
  red: {
    primary: 0xef3e4a,
    dark: 0xa11d2b,
    light: 0xff8088,
    css: '#ef3e4a',
    cssDark: '#9d1b28',
    cssSoft: '#ffe0e3',
    banner: '#e03542',
    roof: 0xc9303b,
  },
};

export const HAT_CLASSES: HatClass[] = [
  'worker',
  'warrior',
  'ranger',
  'mage',
  'priest',
  'ninja',
  'pirate',
  'barbarian',
  'thief',
];

export const CLASS_SPECS: Record<UnitClass, ClassSpec> = {
  villager: {
    id: 'villager',
    name: 'Villager',
    shortName: 'VIL',
    color: 0xf4e4c1,
    cssColor: '#f4e4c1',
    accentColor: 0x9b7653,
    maxHp: 75,
    speed: 10.6,
    attackCooldown: 0.34,
    chargeTime: 0.55,
    damage: 11,
    range: 2.0,
    knockback: 4.5,
    upgradeName: 'Grab a Hat!',
    secondaryName: 'Dodge Hop',
    description: 'Fast runner! Grab a Hat at the castle machine to unlock a class.',
    icon: '🧑',
  },
  worker: {
    id: 'worker',
    name: 'Worker',
    shortName: 'WRK',
    color: 0xf5a623,
    cssColor: '#f5a623',
    accentColor: 0x7c4f1d,
    maxHp: 110,
    speed: 9.8,
    attackCooldown: 0.42,
    chargeTime: 0.6,
    damage: 18,
    range: 2.4,
    knockback: 6.5,
    upgradeName: 'Bombs',
    secondaryName: 'Throw Bomb',
    description: 'Harvests Wood & Ore, builds/repairs structures, upgrades Hat Machines.',
    icon: '⚒️',
  },
  warrior: {
    id: 'warrior',
    name: 'Warrior',
    shortName: 'WAR',
    color: 0x8ea0b5,
    cssColor: '#8ea0b5',
    accentColor: 0xd9e4f0,
    maxHp: 185,
    speed: 8.9,
    attackCooldown: 0.46,
    chargeTime: 0.68,
    damage: 28,
    range: 2.85,
    knockback: 9.5,
    upgradeName: 'Heavy Sweep',
    secondaryName: 'Shield / Sweep',
    description: 'High-HP frontline tank with shield block and massive sweeping cleave.',
    icon: '⚔️',
  },
  ranger: {
    id: 'ranger',
    name: 'Ranger',
    shortName: 'RNG',
    color: 0x45b864,
    cssColor: '#45b864',
    accentColor: 0x246b37,
    maxHp: 115,
    speed: 10.2,
    attackCooldown: 0.44,
    chargeTime: 0.72,
    damage: 22,
    range: 19.5,
    knockback: 5.5,
    upgradeName: 'Shotgun Spread',
    secondaryName: '5-Arrow Fan',
    description: 'Fast bowman with piercing charge shots and shotgun arrow spread.',
    icon: '🏹',
  },
  mage: {
    id: 'mage',
    name: 'Mage',
    shortName: 'MAG',
    color: 0x9b5de5,
    cssColor: '#9b5de5',
    accentColor: 0xffd166,
    maxHp: 108,
    speed: 9.2,
    attackCooldown: 0.66,
    chargeTime: 0.85,
    damage: 32,
    range: 17.5,
    knockback: 10.5,
    upgradeName: 'Freezing Ice',
    secondaryName: 'Frost Nova',
    description: 'Explosive AoE fireballs! Upgraded unlocks chilling ice shards & nova.',
    icon: '🔥',
  },
  priest: {
    id: 'priest',
    name: 'Priest',
    shortName: 'PRI',
    color: 0x56cfe1,
    cssColor: '#56cfe1',
    accentColor: 0xfff3b0,
    maxHp: 120,
    speed: 9.5,
    attackCooldown: 0.5,
    chargeTime: 0.75,
    damage: 16,
    range: 11.5,
    knockback: 3.0,
    upgradeName: 'Health Drain',
    secondaryName: 'Drain Beam',
    description: 'Heals nearby teammates with radiant beams; upgraded drains enemy HP.',
    icon: '✨',
  },
  ninja: {
    id: 'ninja',
    name: 'Ninja',
    shortName: 'NIN',
    color: 0x2b2d42,
    cssColor: '#2b2d42',
    accentColor: 0xef233c,
    maxHp: 105,
    speed: 12.2,
    attackCooldown: 0.3,
    chargeTime: 0.48,
    damage: 27,
    range: 3.1,
    knockback: 7.5,
    upgradeName: 'Shuriken Fan',
    secondaryName: 'Throw Shurikens',
    description: 'Blazing-fast shadow assassin! Strikes with a katana & dashes through danger.',
    icon: '🥷',
  },
  pirate: {
    id: 'pirate',
    name: 'Pirate',
    shortName: 'PIR',
    color: 0x6f1d1b,
    cssColor: '#6f1d1b',
    accentColor: 0xffd166,
    maxHp: 145,
    speed: 9.3,
    attackCooldown: 0.48,
    chargeTime: 0.66,
    damage: 30,
    range: 3.2,
    knockback: 11.5,
    upgradeName: 'Blunderbuss',
    secondaryName: 'Cannon Blast',
    description: 'Rowdy sea-dog with a giant cutlass & explosive knockback cannon volley!',
    icon: '🏴‍☠️',
  },
  barbarian: {
    id: 'barbarian',
    name: 'Barbarian',
    shortName: 'BAR',
    color: 0xb5651d,
    cssColor: '#b5651d',
    accentColor: 0xff9f1c,
    maxHp: 215,
    speed: 9.0,
    attackCooldown: 0.52,
    chargeTime: 0.72,
    damage: 36,
    range: 3.4,
    knockback: 14.0,
    upgradeName: 'Whirlwind Axe',
    secondaryName: 'Spin Cleave',
    description: 'Colossal HP & massive double-sided two-handed battleaxe! Sends whole squads flying.',
    icon: '🪓',
  },
  thief: {
    id: 'thief',
    name: 'Thief',
    shortName: 'THF',
    color: 0x5e548e,
    cssColor: '#5e548e',
    accentColor: 0xffd166,
    maxHp: 98,
    speed: 12.6,
    attackCooldown: 0.28,
    chargeTime: 0.44,
    damage: 21,
    range: 2.5,
    knockback: 6.0,
    upgradeName: 'Backstab Crit',
    secondaryName: 'Quick Daggers',
    description: 'Fastest class in the realm! Ideal for snatching the princess & raiding cake.',
    icon: '🗝️',
  },
};

export const CASTLE_POSITIONS = {
  blue: {
    centerX: -37.5,
    gateX: -27.5,
    throne: { x: -42.5, z: -12.5 },
    dungeon: { x: -42.5, z: 12.5 },
    spawn: { x: -34.0, z: 0.0 },
    courtyardX: -33.5,
    catapult: { x: -23.0, z: -8.0 },
    ladder: { x: -27.5, z: -19.5 },
  },
  red: {
    centerX: 37.5,
    gateX: 27.5,
    throne: { x: 42.5, z: -12.5 },
    dungeon: { x: 42.5, z: 12.5 },
    spawn: { x: 34.0, z: 0.0 },
    courtyardX: 33.5,
    catapult: { x: 23.0, z: -8.0 },
    ladder: { x: 27.5, z: -19.5 },
  },
};

export const HAT_MACHINE_OFFSETS: Record<HatClass, { dx: number; dz: number }> = {
  worker: { dx: 1.5, dz: -12.0 },
  warrior: { dx: 1.5, dz: -6.0 },
  ranger: { dx: 1.5, dz: 0.0 },
  mage: { dx: 1.5, dz: 6.0 },
  priest: { dx: 1.5, dz: 12.0 },
  ninja: { dx: 4.2, dz: -9.0 },
  pirate: { dx: 4.2, dz: -3.0 },
  barbarian: { dx: 4.2, dz: 3.0 },
  thief: { dx: 4.2, dz: 9.0 },
};

export const BOT_NAMES_BLUE = [
  'Bramble', 'Pebble', 'Pippin', 'Barnaby', 'Clover', 'Thistle', 'Turnip', 'Milo',
  'Hazel', 'Waffle', 'Sprout', 'Toby', 'Biscuit', 'Nutmeg', 'Puddle', 'Cobalt',
];

export const BOT_NAMES_RED = [
  'Cinder', 'Ember', 'Radish', 'Crimson', 'Bram', 'Pepper', 'Chili', 'Ruben',
  'Poppy', 'Sparky', 'Briar', 'Garnet', 'Tomato', 'Berry', 'Ginger', 'Scarlet',
];

export const AI_ROLE_DISTRIBUTION: HatClass[] = [
  'worker', 'worker',
  'warrior', 'warrior', 'warrior',
  'ranger', 'ranger',
  'mage', 'mage',
  'priest', 'priest',
  'ninja', 'ninja',
  'pirate', 'barbarian', 'thief',
];
