export type SummonKind =
  | 'golem'
  | 'ufo'
  | 'dragon'
  | 'yeti'
  | 'duck'
  | 'mech'
  | 'cloud'
  | 'boar'
  | 'airship'
  | 'disco'
  | 'chicken'
  | 'titan';

export interface SummonDef {
  kind: SummonKind;
  name: string;
  emoji: string;
  primaryColor: number;
  accentColor: number;
  flying: boolean;
  hp: number;
  speed: number;
  damage: number;
  line: string;
}

/**
 * 12 Total Team Summons (Cake Golem + UFO + 10 hilarious giants!)
 */
export const SUMMON_CATALOG: SummonDef[] = [
  { kind: 'golem', name: 'Cake Golem', emoji: '🗿', primaryColor: 0xffe194, accentColor: 0xff8fab, flying: false, hp: 440, speed: 3.6, damage: 28, line: 'FEE FI FO FROSTING!' },
  { kind: 'ufo', name: 'UFO Abductor', emoji: '🛸', primaryColor: 0xcbd5e1, accentColor: 0x00f5d4, flying: true, hp: 420, speed: 5.4, damage: 26, line: 'BEAM ME UP?! 🛸' },
  { kind: 'dragon', name: 'Fire Dragon', emoji: '🐉', primaryColor: 0xe63946, accentColor: 0xffb703, flying: true, hp: 480, speed: 5.0, damage: 34, line: 'ROASTED ROYALTY! 🔥' },
  { kind: 'yeti', name: 'Frost Yeti', emoji: '🦍', primaryColor: 0xe0f7ff, accentColor: 0x48cae4, flying: false, hp: 500, speed: 3.8, damage: 30, line: 'SNOWBALL SMASH! ❄️' },
  { kind: 'duck', name: 'Giant Rubber Duck', emoji: '🦆', primaryColor: 0xffd166, accentColor: 0xff9f1c, flying: false, hp: 420, speed: 4.3, damage: 24, line: 'QUACK OF DOOM! 🦆' },
  { kind: 'mech', name: 'Siege Mech', emoji: '🤖', primaryColor: 0x72efdd, accentColor: 0x3a86ff, flying: false, hp: 520, speed: 3.5, damage: 32, line: 'BONK PROTOCOL ENGAGED!' },
  { kind: 'cloud', name: 'Thunder Cloud', emoji: '⛈️', primaryColor: 0x6c757d, accentColor: 0xffe066, flying: true, hp: 380, speed: 5.6, damage: 29, line: 'ZAP! BAD WEATHER!' },
  { kind: 'boar', name: 'Stampede Boar', emoji: '🐗', primaryColor: 0x8d5524, accentColor: 0xf4e4c1, flying: false, hp: 450, speed: 5.5, damage: 27, line: 'CHOO CHOO OINK!' },
  { kind: 'airship', name: 'Pirate Airship', emoji: '🏴‍☠️', primaryColor: 0x6c4223, accentColor: 0xff595e, flying: true, hp: 490, speed: 4.2, damage: 33, line: 'YARR! CANNONBALLS!' },
  { kind: 'disco', name: 'Disco Golem', emoji: '🪩', primaryColor: 0xc77dff, accentColor: 0x00f5d4, flying: false, hp: 430, speed: 4.0, damage: 26, line: 'BOOGIE DOWN, FOES!' },
  { kind: 'chicken', name: 'Mega Chicken', emoji: '🐔', primaryColor: 0xffffff, accentColor: 0xe63946, flying: false, hp: 410, speed: 4.9, damage: 25, line: 'MEGA BAWK!! 🐔' },
  { kind: 'titan', name: 'Royal Titan', emoji: '🛡️', primaryColor: 0xffd166, accentColor: 0x2f88ff, flying: false, hp: 560, speed: 3.3, damage: 36, line: 'KNEEL BEFORE CAKE!' },
];

export function pickSummon(isSciFi: boolean): SummonDef {
  if (isSciFi && Math.random() < 0.55) {
    return SUMMON_CATALOG[Math.random() < 0.5 ? 1 : 5]; // UFO or Siege Mech
  }
  return SUMMON_CATALOG[Math.floor(Math.random() * SUMMON_CATALOG.length)];
}
