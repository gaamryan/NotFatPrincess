import { MapId } from '../maps';
import { MountKind } from '../engine/mounts';

export interface WarpPairSpec {
  id: string;
  ax: number;
  az: number;
  bx: number;
  bz: number;
}

export interface SpringPadSpec {
  x: number;
  z: number;
  tx: number;
  tz: number;
}

export interface OutpostSpec {
  name: string;
  x: number;
  z: number;
  owner: 'blue' | 'red' | 'neutral';
  radius: number;
}

export interface CatapultSpec {
  team: 'blue' | 'red';
  x: number;
  z: number;
  built: boolean;
}

export interface MountSpawnSpec {
  kind: MountKind;
  x: number;
  z: number;
}

export type LandmarkKind = 'island' | 'mesa' | 'pillar' | 'arch' | 'ring' | 'dock' | 'monolith';

export interface LandmarkSpec {
  kind: LandmarkKind;
  x: number;
  y?: number;
  z: number;
  w: number;
  h: number;
  d: number;
  color: number;
  rotY?: number;
}

export interface LevelBlueprint {
  id: MapId;
  scale: number;
  subtitle: string;
  warps: WarpPairSpec[];
  springs: SpringPadSpec[];
  extraOutposts: OutpostSpec[];
  extraCatapults: CatapultSpec[];
  extraMounts: MountSpawnSpec[];
  landmarks: LandmarkSpec[];
}

/**
 * 15 genuinely unique handcrafted level blueprints — NO two levels share the same layout!
 */
export function getLevelBlueprint(id: MapId): LevelBlueprint {
  switch (id) {
    case 'meadow':
      return {
        id,
        scale: 1.0,
        subtitle: 'Classic symmetric valley',
        warps: [],
        springs: [],
        extraOutposts: [],
        extraCatapults: [],
        extraMounts: [],
        landmarks: [],
      };

    case 'canyon':
      return {
        id,
        scale: 2.3,
        subtitle: 'Twin-mesa gorge with high bridges & catapult ridges',
        warps: [
          { id: 'c1', ax: -18, az: -20, bx: 18, bz: 20 },
          { id: 'c2', ax: -18, az: 20, bx: 18, bz: -20 },
          { id: 'c3', ax: -22, az: 0, bx: 0, bz: -24 },
        ],
        springs: [
          { x: -16, z: -8, tx: -6, tz: -18 },
          { x: 16, z: 8, tx: 6, tz: 18 },
        ],
        extraOutposts: [
          { name: 'Mesa North', x: -14, z: -22, owner: 'neutral', radius: 3.2 },
          { name: 'Mesa South', x: 14, z: 22, owner: 'neutral', radius: 3.2 },
          { name: 'Gorge Center', x: 0, z: -14, owner: 'neutral', radius: 3.1 },
          { name: 'Badlands Rim', x: 0, z: 14, owner: 'neutral', radius: 3.1 },
        ],
        extraCatapults: [
          { team: 'blue', x: -19, z: -13, built: true },
          { team: 'red', x: 19, z: 13, built: true },
        ],
        extraMounts: [
          { kind: 'boar', x: -14, z: -12 }, { kind: 'pony', x: 14, z: 12 },
          { kind: 'boar', x: -23, z: 14 }, { kind: 'pony', x: 23, z: -14 },
          { kind: 'llama', x: -9, z: 20 }, { kind: 'llama', x: 9, z: -20 },
        ],
        landmarks: [
          { kind: 'mesa', x: 0, z: -14, w: 9.5, h: 0.7, d: 8.5, color: 0xc97b42 },
          { kind: 'mesa', x: 0, z: 14, w: 9.5, h: 0.7, d: 8.5, color: 0xb86b35 },
          { kind: 'pillar', x: -11, z: -23, w: 2.2, h: 6.5, d: 2.2, color: 0xa65a28 },
          { kind: 'pillar', x: 11, z: 23, w: 2.2, h: 6.5, d: 2.2, color: 0xa65a28 },
          { kind: 'arch', x: 0, z: 0, w: 2.4, h: 5.5, d: 8.6, color: 0xd98a4e },
        ],
      };

    case 'frost':
      return {
        id,
        scale: 2.2,
        subtitle: 'Frozen coastal glacier with drifting iceberg forts',
        warps: [
          { id: 'f1', ax: -20, az: -22, bx: 20, bz: -22 },
          { id: 'f2', ax: -20, az: 22, bx: 20, bz: 22 },
        ],
        springs: [
          { x: -18, z: 12, tx: -10, tz: 0 },
          { x: 18, z: -12, tx: 10, tz: 0 },
          { x: -10, z: -20, tx: 0, tz: -26 },
          { x: 10, z: 20, tx: 0, tz: 26 },
        ],
        extraOutposts: [
          { name: 'West Glacier', x: -18, z: 22, owner: 'neutral', radius: 3.3 },
          { name: 'East Glacier', x: 18, z: -22, owner: 'neutral', radius: 3.3 },
          { name: 'Ice Shelf', x: -10, z: -18, owner: 'neutral', radius: 3.0 },
          { name: 'Snow Drift', x: 10, z: 18, owner: 'neutral', radius: 3.0 },
        ],
        extraCatapults: [
          { team: 'blue', x: -16, z: -18, built: true },
          { team: 'red', x: 16, z: 18, built: true },
        ],
        extraMounts: [
          { kind: 'llama', x: -12, z: -14 }, { kind: 'llama', x: 12, z: 14 },
          { kind: 'pony', x: -22, z: 12 }, { kind: 'pony', x: 22, z: -12 },
          { kind: 'llama', x: -15, z: 24 }, { kind: 'llama', x: 15, z: -24 },
        ],
        landmarks: [
          { kind: 'island', x: 0, z: 0, w: 12, h: 0.65, d: 10, color: 0xe3f6ff },
          { kind: 'dock', x: -14, z: -8, w: 6, h: 0.35, d: 2.8, color: 0x8d5524 },
          { kind: 'dock', x: 14, z: 8, w: 6, h: 0.35, d: 2.8, color: 0x8d5524 },
          { kind: 'monolith', x: -9, z: -24, w: 1.8, h: 5.5, d: 1.8, color: 0x90e0ef },
          { kind: 'monolith', x: 9, z: 24, w: 1.8, h: 5.5, d: 1.8, color: 0x90e0ef },
        ],
      };

    case 'sakura':
      return {
        id,
        scale: 2.2,
        subtitle: 'Tri-island cherry blossom shrine archipelago',
        warps: [
          { id: 's1', ax: -17, az: -15, bx: 17, bz: 15 },
          { id: 's2', ax: -17, az: 15, bx: 17, bz: -15 },
        ],
        springs: [
          { x: -12, z: -22, tx: 0, tz: -11 },
          { x: 12, z: 22, tx: 0, tz: 11 },
        ],
        extraOutposts: [
          { name: 'Blossom North', x: -17, z: -24, owner: 'neutral', radius: 3.1 },
          { name: 'Blossom South', x: 17, z: 24, owner: 'neutral', radius: 3.1 },
          { name: 'Petal Shrine', x: 0, z: -11, owner: 'neutral', radius: 3.2 },
          { name: 'Lantern Isle', x: 0, z: 11, owner: 'neutral', radius: 3.2 },
        ],
        extraCatapults: [
          { team: 'blue', x: -20, z: 16, built: true },
          { team: 'red', x: 20, z: -16, built: true },
        ],
        extraMounts: [
          { kind: 'pony', x: -15, z: -10 }, { kind: 'pony', x: 15, z: 10 },
          { kind: 'llama', x: -19, z: 22 }, { kind: 'llama', x: 19, z: -22 },
          { kind: 'pony', x: -8, z: 19 }, { kind: 'pony', x: 8, z: -19 },
        ],
        landmarks: [
          { kind: 'island', x: 0, z: -11, w: 7.5, h: 0.6, d: 7.5, color: 0x8cd46c },
          { kind: 'island', x: 0, z: 11, w: 7.5, h: 0.6, d: 7.5, color: 0x8cd46c },
          { kind: 'arch', x: -12, z: 0, w: 1.6, h: 4.8, d: 6.2, color: 0xe63946 },
          { kind: 'arch', x: 12, z: 0, w: 1.6, h: 4.8, d: 6.2, color: 0xe63946 },
        ],
      };

    case 'swamp':
      return {
        id,
        scale: 2.3,
        subtitle: 'Winding bayou boardwalks & glowing spore mounds',
        warps: [
          { id: 'sw1', ax: -21, az: -12, bx: 21, bz: 12 },
          { id: 'sw2', ax: -14, az: 24, bx: 14, bz: -24 },
          { id: 'sw3', ax: -14, az: -24, bx: 14, bz: 24 },
        ],
        springs: [
          { x: -18, z: 14, tx: -6, tz: 8 },
          { x: 18, z: -14, tx: 6, tz: -8 },
        ],
        extraOutposts: [
          { name: 'Bog West', x: -19, z: 21, owner: 'neutral', radius: 3.1 },
          { name: 'Bog East', x: 19, z: -21, owner: 'neutral', radius: 3.1 },
          { name: 'Frog Pond', x: -9, z: -20, owner: 'neutral', radius: 3.0 },
          { name: 'Toad Stool', x: 9, z: 20, owner: 'neutral', radius: 3.0 },
        ],
        extraCatapults: [
          { team: 'blue', x: -17, z: 10, built: true },
          { team: 'red', x: 17, z: -10, built: true },
        ],
        extraMounts: [
          { kind: 'boar', x: -15, z: 18 }, { kind: 'boar', x: 15, z: -18 },
          { kind: 'llama', x: -22, z: -16 }, { kind: 'llama', x: 22, z: 16 },
        ],
        landmarks: [
          { kind: 'dock', x: -10, z: -14, w: 8, h: 0.3, d: 3.2, color: 0x6c4223 },
          { kind: 'dock', x: 10, z: 14, w: 8, h: 0.3, d: 3.2, color: 0x6c4223 },
          { kind: 'island', x: 0, z: -16, w: 6.5, h: 0.5, d: 6.5, color: 0x4f7a48 },
          { kind: 'monolith', x: 0, z: 16, w: 2.2, h: 4.5, d: 2.2, color: 0x70e000 },
        ],
      };

    case 'autumn':
      return {
        id,
        scale: 2.2,
        subtitle: 'Harvest orchard lanes with diagonal ambush springs',
        warps: [
          { id: 'a1', ax: -22, az: 0, bx: 0, bz: -24 },
          { id: 'a2', ax: 22, az: 0, bx: 0, bz: 24 },
        ],
        springs: [
          { x: -18, z: -16, tx: -10, tz: -24 },
          { x: 18, z: 16, tx: 10, tz: 24 },
          { x: -18, z: 16, tx: -10, tz: 0 },
          { x: 18, z: -16, tx: 10, tz: 0 },
        ],
        extraOutposts: [
          { name: 'Orchard NW', x: -18, z: -22, owner: 'neutral', radius: 3.2 },
          { name: 'Orchard SE', x: 18, z: 22, owner: 'neutral', radius: 3.2 },
          { name: 'Maple Bend', x: -11, z: 19, owner: 'neutral', radius: 3.0 },
          { name: 'Cider Mill', x: 11, z: -19, owner: 'neutral', radius: 3.0 },
        ],
        extraCatapults: [
          { team: 'blue', x: -15, z: -14, built: true },
          { team: 'red', x: 15, z: 14, built: true },
        ],
        extraMounts: [
          { kind: 'pony', x: -16, z: 10 }, { kind: 'pony', x: 16, z: -10 },
          { kind: 'boar', x: -20, z: -20 }, { kind: 'boar', x: 20, z: 20 },
        ],
        landmarks: [
          { kind: 'arch', x: -16, z: 0, w: 1.8, h: 4.5, d: 5.5, color: 0x9c6644 },
          { kind: 'arch', x: 16, z: 0, w: 1.8, h: 4.5, d: 5.5, color: 0x9c6644 },
          { kind: 'ring', x: 0, z: 0, w: 11, h: 0.25, d: 11, color: 0xe85d04 },
        ],
      };

    case 'jungle':
      return {
        id,
        scale: 2.3,
        subtitle: 'Stepped temple ruins flanking a forked jade river',
        warps: [
          { id: 'j1', ax: -19, az: -19, bx: 19, bz: -19 },
          { id: 'j2', ax: -19, az: 19, bx: 19, bz: 19 },
          { id: 'j3', ax: -24, az: 0, bx: 0, bz: 22 },
        ],
        springs: [
          { x: -13, z: 0, tx: -13, tz: -18 },
          { x: 13, z: 0, tx: 13, tz: 18 },
        ],
        extraOutposts: [
          { name: 'Sun Temple', x: 0, z: -19, owner: 'neutral', radius: 3.3 },
          { name: 'Moon Temple', x: 0, z: 19, owner: 'neutral', radius: 3.3 },
          { name: 'Vine Camp', x: -19, z: -22, owner: 'neutral', radius: 3.0 },
          { name: 'Idol Camp', x: 19, z: 22, owner: 'neutral', radius: 3.0 },
        ],
        extraCatapults: [
          { team: 'blue', x: -16, z: -16, built: true },
          { team: 'red', x: 16, z: 16, built: true },
        ],
        extraMounts: [
          { kind: 'boar', x: -12, z: -14 }, { kind: 'boar', x: 12, z: 14 },
          { kind: 'llama', x: -21, z: 18 }, { kind: 'llama', x: 21, z: -18 },
        ],
        landmarks: [
          { kind: 'mesa', x: 0, z: -19, w: 9, h: 0.9, d: 8, color: 0xc2b280 },
          { kind: 'mesa', x: 0, z: 19, w: 9, h: 0.9, d: 8, color: 0xc2b280 },
          { kind: 'pillar', x: -14, z: -12, w: 2, h: 5.8, d: 2, color: 0xa39772 },
          { kind: 'pillar', x: 14, z: 12, w: 2, h: 5.8, d: 2, color: 0xa39772 },
        ],
      };

    case 'twilight':
      return {
        id,
        scale: 2.6,
        subtitle: 'Grand crystal hollow with 6 warp gates & twin spires',
        warps: [
          { id: 't1', ax: -22, az: -20, bx: 22, bz: 20 },
          { id: 't2', ax: -22, az: 20, bx: 22, bz: -20 },
          { id: 't3', ax: -14, az: 0, bx: 0, bz: -24 },
          { id: 't4', ax: 14, az: 0, bx: 0, bz: 24 },
        ],
        springs: [
          { x: -18, z: -10, tx: -8, tz: -20 },
          { x: 18, z: 10, tx: 8, tz: 20 },
        ],
        extraOutposts: [
          { name: 'North Spire', x: 0, z: -17.5, owner: 'neutral', radius: 3.3 },
          { name: 'South Spire', x: 0, z: 17.5, owner: 'neutral', radius: 3.3 },
          { name: 'Dusk NW', x: -18, z: -22, owner: 'neutral', radius: 3.1 },
          { name: 'Dusk SE', x: 18, z: 22, owner: 'neutral', radius: 3.1 },
          { name: 'Crystal W', x: -18, z: 22, owner: 'neutral', radius: 3.0 },
          { name: 'Crystal E', x: 18, z: -22, owner: 'neutral', radius: 3.0 },
        ],
        extraCatapults: [
          { team: 'blue', x: -17, z: 15, built: true },
          { team: 'blue', x: -14, z: -18, built: true },
          { team: 'red', x: 17, z: -15, built: true },
          { team: 'red', x: 14, z: 18, built: true },
        ],
        extraMounts: [
          { kind: 'pony', x: -14, z: -12 }, { kind: 'pony', x: 14, z: 12 },
          { kind: 'llama', x: -20, z: 18 }, { kind: 'llama', x: 20, z: -18 },
          { kind: 'boar', x: -10, z: 22 }, { kind: 'boar', x: 10, z: -22 },
        ],
        landmarks: [
          { kind: 'monolith', x: -11, z: -14, w: 2.2, h: 7.2, d: 2.2, color: 0xc77dff },
          { kind: 'monolith', x: 11, z: 14, w: 2.2, h: 7.2, d: 2.2, color: 0xc77dff },
          { kind: 'monolith', x: 11, z: -14, w: 1.9, h: 6.2, d: 1.9, color: 0x72efdd },
          { kind: 'monolith', x: -11, z: 14, w: 1.9, h: 6.2, d: 1.9, color: 0x72efdd },
          { kind: 'ring', x: 0, z: 0, w: 12.5, h: 0.25, d: 12.5, color: 0xe0aaff },
        ],
      };

    case 'coral':
      return {
        id,
        scale: 2.2,
        subtitle: 'Tropical lagoon sandbar with island dock crossings',
        warps: [
          { id: 'co1', ax: -20, az: -18, bx: 20, bz: 18 },
          { id: 'co2', ax: -20, az: 18, bx: 20, bz: -18 },
        ],
        springs: [
          { x: -15, z: -10, tx: -15, tz: 10 },
          { x: 15, z: 10, tx: 15, tz: -10 },
        ],
        extraOutposts: [
          { name: 'Shell Cove', x: -16, z: -22, owner: 'neutral', radius: 3.1 },
          { name: 'Pearl Cove', x: 16, z: 22, owner: 'neutral', radius: 3.1 },
          { name: 'Tiki Dock', x: -14, z: 20, owner: 'neutral', radius: 3.0 },
          { name: 'Surf Point', x: 14, z: -20, owner: 'neutral', radius: 3.0 },
        ],
        extraCatapults: [
          { team: 'blue', x: -18, z: -12, built: true },
          { team: 'red', x: 18, z: 12, built: true },
        ],
        extraMounts: [
          { kind: 'llama', x: -15, z: 14 }, { kind: 'llama', x: 15, z: -14 },
          { kind: 'pony', x: -22, z: -14 }, { kind: 'pony', x: 22, z: 14 },
        ],
        landmarks: [
          { kind: 'island', x: 0, z: 0, w: 13, h: 0.45, d: 9.5, color: 0xf4d58d },
          { kind: 'dock', x: -11, z: -18, w: 7, h: 0.3, d: 2.8, color: 0xb87943 },
          { kind: 'dock', x: 11, z: 18, w: 7, h: 0.3, d: 2.8, color: 0xb87943 },
        ],
      };

    case 'volcano':
      return {
        id,
        scale: 2.6,
        subtitle: 'Grand Obsidian Caldera with basalt causeways & lava warps',
        warps: [
          { id: 'v1', ax: -20, az: -20, bx: 20, bz: 20 },
          { id: 'v2', ax: -20, az: 20, bx: 20, bz: -20 },
          { id: 'v3', ax: -24, az: 0, bx: 0, bz: -18 },
          { id: 'v4', ax: 24, az: 0, bx: 0, bz: 18 },
        ],
        springs: [
          { x: -14, z: 16, tx: 0, tz: 16 },
          { x: 14, z: -16, tx: 0, tz: -16 },
        ],
        extraOutposts: [
          { name: 'Ash North', x: 0, z: -17.5, owner: 'neutral', radius: 3.3 },
          { name: 'Ash South', x: 0, z: 17.5, owner: 'neutral', radius: 3.3 },
          { name: 'Magma W', x: -17, z: -22, owner: 'neutral', radius: 3.1 },
          { name: 'Magma E', x: 17, z: 22, owner: 'neutral', radius: 3.1 },
          { name: 'Slag Rim W', x: -17, z: 22, owner: 'neutral', radius: 3.0 },
          { name: 'Slag Rim E', x: 17, z: -22, owner: 'neutral', radius: 3.0 },
        ],
        extraCatapults: [
          { team: 'blue', x: -18, z: 13, built: true },
          { team: 'blue', x: -14, z: -16, built: true },
          { team: 'red', x: 18, z: -13, built: true },
          { team: 'red', x: 14, z: 16, built: true },
        ],
        extraMounts: [
          { kind: 'boar', x: -15, z: -12 }, { kind: 'boar', x: 15, z: 12 },
          { kind: 'boar', x: -22, z: 16 }, { kind: 'boar', x: 22, z: -16 },
          { kind: 'pony', x: -11, z: 20 }, { kind: 'pony', x: 11, z: -20 },
        ],
        landmarks: [
          { kind: 'mesa', x: 0, z: 0, w: 10, h: 0.9, d: 10, color: 0x3b3133 },
          { kind: 'pillar', x: -13, z: -22, w: 2.6, h: 7.5, d: 2.6, color: 0x2e2426 },
          { kind: 'pillar', x: 13, z: 22, w: 2.6, h: 7.5, d: 2.6, color: 0x2e2426 },
          { kind: 'ring', x: 0, z: 0, w: 11, h: 0.35, d: 11, color: 0xff6d00 },
        ],
      };

    case 'cloud':
      return {
        id,
        scale: 2.3,
        subtitle: 'Floating marble sky-citadel connected by jump springs',
        warps: [
          { id: 'cl1', ax: -18, az: -18, bx: 18, bz: -18 },
          { id: 'cl2', ax: -18, az: 18, bx: 18, bz: 18 },
        ],
        springs: [
          { x: -19, z: 0, tx: -10, tz: -14 },
          { x: 19, z: 0, tx: 10, tz: 14 },
          { x: -10, z: 16, tx: 0, tz: 0 },
          { x: 10, z: -16, tx: 0, tz: 0 },
        ],
        extraOutposts: [
          { name: 'Nimbus N', x: -14, z: -22, owner: 'neutral', radius: 3.1 },
          { name: 'Nimbus S', x: 14, z: 22, owner: 'neutral', radius: 3.1 },
          { name: 'Halo West', x: -15, z: 18, owner: 'neutral', radius: 3.0 },
          { name: 'Halo East', x: 15, z: -18, owner: 'neutral', radius: 3.0 },
        ],
        extraCatapults: [
          { team: 'blue', x: -18, z: -12, built: true },
          { team: 'red', x: 18, z: 12, built: true },
        ],
        extraMounts: [
          { kind: 'pony', x: -14, z: 10 }, { kind: 'pony', x: 14, z: -10 },
          { kind: 'llama', x: -20, z: -20 }, { kind: 'llama', x: 20, z: 20 },
        ],
        landmarks: [
          { kind: 'ring', x: 0, z: 0, w: 12, h: 0.3, d: 12, color: 0xffd166 },
          { kind: 'arch', x: 0, z: -18, w: 2.2, h: 5.5, d: 7.5, color: 0xffffff },
          { kind: 'arch', x: 0, z: 18, w: 2.2, h: 5.5, d: 7.5, color: 0xffffff },
        ],
      };

    case 'mushroom':
      return {
        id,
        scale: 2.3,
        subtitle: 'Fairy-ring fungal glade with spore teleporters',
        warps: [
          { id: 'm1', ax: -14, az: -14, bx: 14, bz: 14 },
          { id: 'm2', ax: -14, az: 14, bx: 14, bz: -14 },
          { id: 'm3', ax: -22, az: 0, bx: 22, bz: 0 },
        ],
        springs: [
          { x: -16, z: -22, tx: 0, tz: -12 },
          { x: 16, z: 22, tx: 0, tz: 12 },
        ],
        extraOutposts: [
          { name: 'Spore Ring N', x: -13, z: -22, owner: 'neutral', radius: 3.1 },
          { name: 'Spore Ring S', x: 13, z: 22, owner: 'neutral', radius: 3.1 },
          { name: 'Truffle W', x: -18, z: 18, owner: 'neutral', radius: 3.0 },
          { name: 'Truffle E', x: 18, z: -18, owner: 'neutral', radius: 3.0 },
        ],
        extraCatapults: [
          { team: 'blue', x: -17, z: 14, built: true },
          { team: 'red', x: 17, z: -14, built: true },
        ],
        extraMounts: [
          { kind: 'llama', x: -16, z: -10 }, { kind: 'llama', x: 16, z: 10 },
          { kind: 'boar', x: -21, z: 20 }, { kind: 'boar', x: 21, z: -20 },
        ],
        landmarks: [
          { kind: 'ring', x: 0, z: -12, w: 8, h: 0.25, d: 8, color: 0xff5d8f },
          { kind: 'ring', x: 0, z: 12, w: 8, h: 0.25, d: 8, color: 0x80ffdb },
          { kind: 'monolith', x: -18, z: -10, w: 1.8, h: 4.8, d: 1.8, color: 0xc77dff },
          { kind: 'monolith', x: 18, z: 10, w: 1.8, h: 4.8, d: 1.8, color: 0xc77dff },
        ],
      };

    case 'royal':
      return {
        id,
        scale: 2.3,
        subtitle: 'Symmetrical palace labyrinth with golden arches',
        warps: [
          { id: 'r1', ax: -19, az: -18, bx: 19, bz: 18 },
          { id: 'r2', ax: -19, az: 18, bx: 19, bz: -18 },
        ],
        springs: [
          { x: -15, z: -20, tx: -15, tz: -6 },
          { x: 15, z: 20, tx: 15, tz: 6 },
        ],
        extraOutposts: [
          { name: 'Rose Garden', x: -16, z: -22, owner: 'neutral', radius: 3.1 },
          { name: 'Fountain S', x: 16, z: 22, owner: 'neutral', radius: 3.1 },
          { name: 'Maze West', x: -16, z: 22, owner: 'neutral', radius: 3.0 },
          { name: 'Maze East', x: 16, z: -22, owner: 'neutral', radius: 3.0 },
        ],
        extraCatapults: [
          { team: 'blue', x: -18, z: -14, built: true },
          { team: 'red', x: 18, z: 14, built: true },
        ],
        extraMounts: [
          { kind: 'pony', x: -15, z: 12 }, { kind: 'pony', x: 15, z: -12 },
          { kind: 'pony', x: -21, z: -16 }, { kind: 'pony', x: 21, z: 16 },
        ],
        landmarks: [
          { kind: 'arch', x: 0, z: 0, w: 2.6, h: 6.2, d: 9.2, color: 0xffd166 },
          { kind: 'ring', x: 0, z: 0, w: 12, h: 0.25, d: 12, color: 0xffd166 },
          { kind: 'pillar', x: -12, z: -12, w: 1.8, h: 5.0, d: 1.8, color: 0xf5ebd1 },
          { kind: 'pillar', x: 12, z: 12, w: 1.8, h: 5.0, d: 1.8, color: 0xf5ebd1 },
        ],
      };

    case 'cyber':
      return {
        id,
        scale: 2.6,
        subtitle: 'Grand Neon Grid with hoverbike highways & 8 teleporters',
        warps: [
          { id: 'cy1', ax: -21, az: -20, bx: 21, bz: 20 },
          { id: 'cy2', ax: -21, az: 20, bx: 21, bz: -20 },
          { id: 'cy3', ax: -24, az: 0, bx: 0, bz: -24 },
          { id: 'cy4', ax: 24, az: 0, bx: 0, bz: 24 },
        ],
        springs: [
          { x: -14, z: -16, tx: 0, tz: -16 },
          { x: 14, z: 16, tx: 0, tz: 16 },
        ],
        extraOutposts: [
          { name: 'Node Alpha', x: 0, z: -17.5, owner: 'neutral', radius: 3.3 },
          { name: 'Node Omega', x: 0, z: 17.5, owner: 'neutral', radius: 3.3 },
          { name: 'Core NW', x: -17, z: -22, owner: 'neutral', radius: 3.1 },
          { name: 'Core SE', x: 17, z: 22, owner: 'neutral', radius: 3.1 },
          { name: 'Relay SW', x: -17, z: 22, owner: 'neutral', radius: 3.0 },
          { name: 'Relay NE', x: 17, z: -22, owner: 'neutral', radius: 3.0 },
        ],
        extraCatapults: [
          { team: 'blue', x: -18, z: 14, built: true },
          { team: 'blue', x: -14, z: -18, built: true },
          { team: 'red', x: 18, z: -14, built: true },
          { team: 'red', x: 14, z: 18, built: true },
        ],
        extraMounts: [
          { kind: 'hoverbike', x: -14, z: -12 }, { kind: 'hoverbike', x: 14, z: 12 },
          { kind: 'hoverbike', x: -20, z: 18 }, { kind: 'hoverbike', x: 20, z: -18 },
          { kind: 'hoverbike', x: -10, z: 20 }, { kind: 'hoverbike', x: 10, z: -20 },
        ],
        landmarks: [
          { kind: 'ring', x: 0, z: 0, w: 13, h: 0.3, d: 13, color: 0x00f5d4 },
          { kind: 'monolith', x: -13, z: -18, w: 2.0, h: 7.5, d: 2.0, color: 0x00bbf9 },
          { kind: 'monolith', x: 13, z: 18, w: 2.0, h: 7.5, d: 2.0, color: 0xf15bb5 },
          { kind: 'arch', x: -14, z: 0, w: 1.8, h: 5.5, d: 7.0, color: 0x9b5de5 },
          { kind: 'arch', x: 14, z: 0, w: 1.8, h: 5.5, d: 7.0, color: 0x9b5de5 },
        ],
      };

    case 'mars':
      return {
        id,
        scale: 2.6,
        subtitle: 'Grand Martian Crater Base with plasma vents & hoverbikes',
        warps: [
          { id: 'ma1', ax: -20, az: -18, bx: 20, bz: -18 },
          { id: 'ma2', ax: -20, az: 18, bx: 20, bz: 18 },
          { id: 'ma3', ax: -24, az: 0, bx: 24, bz: 0 },
          { id: 'ma4', ax: -12, az: -24, bx: 12, bz: 24 },
        ],
        springs: [
          { x: -16, z: 0, tx: -16, tz: -18 },
          { x: 16, z: 0, tx: 16, tz: 18 },
        ],
        extraOutposts: [
          { name: 'Crater N', x: 0, z: -17.5, owner: 'neutral', radius: 3.3 },
          { name: 'Crater S', x: 0, z: 17.5, owner: 'neutral', radius: 3.3 },
          { name: 'Dome NW', x: -17, z: -22, owner: 'neutral', radius: 3.1 },
          { name: 'Dome SE', x: 17, z: 22, owner: 'neutral', radius: 3.1 },
          { name: 'Outpost SW', x: -17, z: 22, owner: 'neutral', radius: 3.0 },
          { name: 'Outpost NE', x: 17, z: -22, owner: 'neutral', radius: 3.0 },
        ],
        extraCatapults: [
          { team: 'blue', x: -18, z: -14, built: true },
          { team: 'blue', x: -14, z: 16, built: true },
          { team: 'red', x: 18, z: 14, built: true },
          { team: 'red', x: 14, z: -16, built: true },
        ],
        extraMounts: [
          { kind: 'hoverbike', x: -14, z: 12 }, { kind: 'hoverbike', x: 14, z: -12 },
          { kind: 'hoverbike', x: -20, z: -18 }, { kind: 'hoverbike', x: 20, z: 18 },
          { kind: 'hoverbike', x: -10, z: -20 }, { kind: 'hoverbike', x: 10, z: 20 },
        ],
        landmarks: [
          { kind: 'mesa', x: 0, z: 0, w: 11, h: 0.75, d: 11, color: 0x9e4c30 },
          { kind: 'ring', x: 0, z: 0, w: 12.8, h: 0.3, d: 12.8, color: 0x4cc9f0 },
          { kind: 'pillar', x: -11, z: -20, w: 2.5, h: 6.8, d: 2.5, color: 0x7d3922 },
          { kind: 'pillar', x: 11, z: 20, w: 2.5, h: 6.8, d: 2.5, color: 0x7d3922 },
        ],
      };
  }
}
