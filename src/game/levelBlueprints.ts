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

export interface LevelBlueprint {
  id: MapId;
  scale: number;
  subtitle: string;
  warps: WarpPairSpec[];
  springs: SpringPadSpec[];
  extraOutposts: OutpostSpec[];
  extraCatapults: CatapultSpec[];
  extraMounts: MountSpawnSpec[];
}

function defaultLargeWarps(s: number): WarpPairSpec[] {
  return [
    { id: 'w-diag-1', ax: -15.5 * s, az: -18 * s, bx: 15.5 * s, bz: 18 * s },
    { id: 'w-diag-2', ax: -15.5 * s, az: 18 * s, bx: 15.5 * s, bz: -18 * s },
    { id: 'w-flank-n', ax: -26 * s, az: -26 * s, bx: 0, bz: -28 * s },
    { id: 'w-flank-s', ax: 26 * s, az: 26 * s, bx: 0, bz: 28 * s },
  ];
}

function defaultLargeSprings(s: number): SpringPadSpec[] {
  return [
    { x: -18.5, z: 0, tx: -18.5 * s, tz: -18 * s },
    { x: 18.5, z: 0, tx: 18.5 * s, tz: 18 * s },
    { x: -12, z: 18 * s, tx: -12, tz: 0 },
    { x: 12, z: -18 * s, tx: 12, tz: 0 },
  ];
}

export function getLevelBlueprint(id: MapId): LevelBlueprint {
  if (id === 'meadow') {
    return {
      id,
      scale: 1.0,
      subtitle: 'Classic symmetric valley',
      warps: [],
      springs: [],
      extraOutposts: [],
      extraCatapults: [],
      extraMounts: [],
    };
  }

  const grand = id === 'volcano' || id === 'cyber' || id === 'mars' || id === 'twilight';
  const scale = grand ? 2.6 : 2.2;
  const s = 1.0; // Coordinates stay safely aligned with castle walls while outer terrain & zones stretch vastly!
  const mountKind: MountKind = id === 'cyber' || id === 'mars' ? 'hoverbike' : id === 'frost' ? 'llama' : 'pony';

  const base: LevelBlueprint = {
    id,
    scale,
    subtitle: grand ? 'Grand ~6.8× multi-zone battleground' : 'Expansive ~4.8× multi-zone arena',
    warps: defaultLargeWarps(s),
    springs: defaultLargeSprings(s),
    extraOutposts: [
      { name: 'NW Camp', x: -16.5, z: -22.5, owner: 'neutral', radius: 3.1 },
      { name: 'SW Camp', x: -16.5, z: 22.5, owner: 'neutral', radius: 3.1 },
      { name: 'NE Camp', x: 16.5, z: -22.5, owner: 'neutral', radius: 3.1 },
      { name: 'SE Camp', x: 16.5, z: 22.5, owner: 'neutral', radius: 3.1 },
    ],
    extraCatapults: [
      { team: 'blue', x: -17.5, z: 14.5, built: true },
      { team: 'red', x: 17.5, z: -14.5, built: true },
    ],
    extraMounts: [
      { kind: mountKind, x: -13, z: -20 },
      { kind: 'llama', x: -13, z: 20 },
      { kind: 'boar', x: 13, z: -20 },
      { kind: mountKind, x: 13, z: 20 },
      { kind: mountKind, x: -8, z: -13 },
      { kind: 'boar', x: 8, z: 13 },
      { kind: mountKind, x: -24, z: -15 },
      { kind: mountKind, x: 24, z: 15 },
    ],
  };

  // Hand-tuned extra outpost & catapult accents per biome archetype!
  if (grand) {
    base.extraOutposts.push(
      { name: 'North Spire', x: 0, z: -17.5, owner: 'neutral', radius: 3.3 },
      { name: 'South Spire', x: 0, z: 17.5, owner: 'neutral', radius: 3.3 }
    );
    base.extraCatapults.push(
      { team: 'blue', x: -14.5, z: -18.5, built: true },
      { team: 'red', x: 14.5, z: 18.5, built: true }
    );
  }

  return base;
}
