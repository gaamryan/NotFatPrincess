import { MapId } from '../maps';
import { RectObstacle, Team } from '../types';

export type GrayboxMapId = 'canyon' | 'frost' | 'sakura' | 'volcano' | 'royal' | 'coral' | 'cyber';

export interface GrayboxZone {
  x: number;
  z: number;
  halfW: number;
  halfD: number;
  y: number;
  kind: 'ground' | 'mesa' | 'bridge' | 'balcony' | 'vault' | 'peak' | 'water' | 'lava' | 'altar';
  color?: number;
}

export interface MovingPlatformSpec {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  y: number;
  axis: 'x' | 'z';
  range: number;
  speed: number;
  phase: number;
  color: number;
}

export interface TimedGateSpec {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  periodSec: number;
  color: number;
}

export interface GrayboxCastleSpec {
  team: Team;
  centerX: number;
  centerZ: number;
  spawnX: number;
  spawnZ: number;
  throneX: number;
  throneZ: number;
  throneY: number;
  dungeonX: number;
  dungeonZ: number;
  dungeonY: number;
  courtyardX: number;
  courtyardZ: number;
  walls: Array<{ x: number; z: number; w: number; h: number; d: number; y?: number }>;
  color: number;
  trimColor: number;
}

export interface GrayboxMapDef {
  id: GrayboxMapId;
  name: string;
  orientation: string;
  gimmickName: string;
  linearScale: number;
  castles: Record<Team, GrayboxCastleSpec>;
  zones: GrayboxZone[];
  movingPlatforms: MovingPlatformSpec[];
  timedGates: TimedGateSpec[];
  altar: { x: number; z: number; radius: number };
  obstacles: RectObstacle[];
}

function buildScaledGraybox(def: GrayboxMapDef): GrayboxMapDef {
  const s = def.linearScale;
  if (s === 1) return def;
  const scaleCastle = (c: GrayboxCastleSpec): GrayboxCastleSpec => ({
    ...c,
    centerX: c.centerX * s,
    centerZ: c.centerZ * s,
    spawnX: c.spawnX * s,
    spawnZ: c.spawnZ * s,
    throneX: c.throneX * s,
    throneZ: c.throneZ * s,
    dungeonX: c.dungeonX * s,
    dungeonZ: c.dungeonZ * s,
    courtyardX: c.courtyardX * s,
    courtyardZ: c.courtyardZ * s,
    walls: c.walls.map((w) => ({ ...w, x: w.x * s, z: w.z * s, w: w.w * s, d: w.d * s })),
  });
  return {
    ...def,
    castles: { blue: scaleCastle(def.castles.blue), red: scaleCastle(def.castles.red) },
    zones: def.zones.map((z) => ({ ...z, x: z.x * s, z: z.z * s, halfW: z.halfW * s, halfD: z.halfD * s })),
    movingPlatforms: def.movingPlatforms.map((m) => ({
      ...m,
      x: m.x * s,
      z: m.z * s,
      w: m.w * Math.min(1.6, s * 0.7),
      d: m.d * Math.min(1.6, s * 0.7),
      range: m.range * s,
    })),
    timedGates: def.timedGates.map((g) => ({ ...g, x: g.x * s, z: g.z * s, w: g.w * s, d: g.d })),
    altar: { x: def.altar.x * s, z: def.altar.z * s, radius: def.altar.radius * Math.min(1.8, s * 0.75) },
    obstacles: def.obstacles.map((o) => ({ ...o, x: o.x * s, z: o.z * s, halfW: o.halfW * s, halfD: o.halfD * s })),
  };
}

export function isGrayboxMap(id: MapId): id is GrayboxMapId {
  return (
    id === 'canyon' || id === 'frost' || id === 'sakura' ||
    id === 'volcano' || id === 'royal' || id === 'coral' || id === 'cyber'
  );
}

export const GRAYBOX_MAPS: Record<GrayboxMapId, GrayboxMapDef> = {
  // 1. TWIN-MESA RIFT — Diagonal NW <-> SE Split-Tower Cliff Keeps! (2.6x linear = ~6.8x area!)
  canyon: buildScaledGraybox({
    id: 'canyon',
    name: 'Twin-Mesa Rift',
    orientation: 'NW ↔ SE Diagonal',
    gimmickName: 'Destructible Shortcut Walls',
    linearScale: 2.6,
    castles: {
      blue: {
        team: 'blue',
        centerX: -32, centerZ: -20,
        spawnX: -31, spawnZ: -19,
        throneX: -37, throneZ: -24, throneY: 3.2,
        dungeonX: -26, dungeonZ: -16, dungeonY: 3.2, // High exposed balcony!
        courtyardX: -32, courtyardZ: -20,
        walls: [
          { x: -41, z: -20, w: 2, h: 6.5, d: 18, y: 3.2 },
          { x: -32, z: -29, w: 18, h: 6.5, d: 2, y: 3.2 },
          // Twin split towers leaving central catwalk gap
          { x: -23, z: -26, w: 5, h: 8, d: 5, y: 3.2 },
          { x: -38, z: -12, w: 5, h: 8, d: 5, y: 3.2 },
        ],
        color: 0xc98a55,
        trimColor: 0x2f88ff,
      },
      red: {
        team: 'red',
        centerX: 32, centerZ: 20,
        spawnX: 31, spawnZ: 19,
        throneX: 37, throneZ: 24, throneY: 3.2,
        dungeonX: 26, dungeonZ: 16, dungeonY: 3.2, // High exposed balcony!
        courtyardX: 32, courtyardZ: 20,
        walls: [
          { x: 41, z: 20, w: 2, h: 6.5, d: 18, y: 3.2 },
          { x: 32, z: 29, w: 18, h: 6.5, d: 2, y: 3.2 },
          { x: 23, z: 26, w: 5, h: 8, d: 5, y: 3.2 },
          { x: 38, z: 12, w: 5, h: 8, d: 5, y: 3.2 },
        ],
        color: 0xc98a55,
        trimColor: 0xef3e4a,
      },
    },
    zones: [
      { x: -32, z: -20, halfW: 11, halfD: 11, y: 3.2, kind: 'mesa', color: 0xe6b88a },
      { x: 32, z: 20, halfW: 11, halfD: 11, y: 3.2, kind: 'mesa', color: 0xe6b88a },
      // High sniper ridges overlooking the rift
      { x: -16, z: 18, halfW: 7, halfD: 6, y: 3.8, kind: 'mesa', color: 0xd99b66 },
      { x: 16, z: -18, halfW: 7, halfD: 6, y: 3.8, kind: 'mesa', color: 0xd99b66 },
      // Central 18x18 low rift Summon Altar!
      { x: 0, z: 0, halfW: 9.5, halfD: 9.5, y: 0.15, kind: 'altar', color: 0x8f563b },
      // Stepped mid bridge ramps
      { x: -14, z: -6, halfW: 7, halfD: 3.5, y: 1.5, kind: 'bridge', color: 0xb87943 },
      { x: 14, z: 6, halfW: 7, halfD: 3.5, y: 1.5, kind: 'bridge', color: 0xb87943 },
    ],
    movingPlatforms: [],
    timedGates: [],
    altar: { x: 0, z: 0, radius: 8.5 },
    obstacles: [
      { id: 'gb-c-bw1', x: -41, z: -20, halfW: 1.1, halfD: 9, kind: 'wall' },
      { id: 'gb-c-bw2', x: -32, z: -29, halfW: 9, halfD: 1.1, kind: 'wall' },
      { id: 'gb-c-rw1', x: 41, z: 20, halfW: 1.1, halfD: 9, kind: 'wall' },
      { id: 'gb-c-rw2', x: 32, z: 29, halfW: 9, halfD: 1.1, kind: 'wall' },
    ],
  }),

  // 2. GLACIER LOCK — 90° Rotated NORTH vs SOUTH Sunken Harbor Bunkers! (2.3x linear = ~5.3x area!)
  frost: buildScaledGraybox({
    id: 'frost',
    name: 'Glacier Lock',
    orientation: 'NORTH ↔ SOUTH',
    gimmickName: 'Timed Ice Floodgates',
    linearScale: 2.3,
    castles: {
      blue: {
        team: 'blue',
        centerX: 0, centerZ: -25,
        spawnX: 0, spawnZ: -24,
        throneX: -12, throneZ: -27, throneY: 0.4,
        dungeonX: 12, dungeonZ: -27, dungeonY: 0.0, // Sunken vault!
        courtyardX: 0, courtyardZ: -24,
        walls: [
          { x: 0, z: -31, w: 34, h: 5.5, d: 2 },
          { x: -17, z: -25, w: 2, h: 5.5, d: 13 },
          { x: 17, z: -25, w: 2, h: 5.5, d: 13 },
          // Front sea-wall with center lock opening
          { x: -11, z: -18, w: 12, h: 4.5, d: 2 },
          { x: 11, z: -18, w: 12, h: 4.5, d: 2 },
        ],
        color: 0xcbe4f5,
        trimColor: 0x2f88ff,
      },
      red: {
        team: 'red',
        centerX: 0, centerZ: 25,
        spawnX: 0, spawnZ: 24,
        throneX: 12, throneZ: 27, throneY: 0.4,
        dungeonX: -12, dungeonZ: 27, dungeonY: 0.0, // Sunken vault!
        courtyardX: 0, courtyardZ: 24,
        walls: [
          { x: 0, z: 31, w: 34, h: 5.5, d: 2 },
          { x: -17, z: 25, w: 2, h: 5.5, d: 13 },
          { x: 17, z: 25, w: 2, h: 5.5, d: 13 },
          { x: -11, z: 18, w: 12, h: 4.5, d: 2 },
          { x: 11, z: 18, w: 12, h: 4.5, d: 2 },
        ],
        color: 0xcbe4f5,
        trimColor: 0xef3e4a,
      },
    },
    zones: [
      // Frozen harbor basin stretching EAST-WEST across the middle!
      { x: 0, z: 0, halfW: 46, halfD: 11, y: 0.05, kind: 'water', color: 0x48cae4 },
      // Elevated central Lighthouse Island (Summon Altar!)
      { x: 0, z: 0, halfW: 8.5, halfD: 8.5, y: 1.6, kind: 'altar', color: 0xeaf6ff },
      // Curved twin outer coastal causeways
      { x: -24, z: 0, halfW: 5.5, halfD: 18, y: 0.5, kind: 'bridge', color: 0x9ec5de },
      { x: 24, z: 0, halfW: 5.5, halfD: 18, y: 0.5, kind: 'bridge', color: 0x9ec5de },
    ],
    movingPlatforms: [],
    timedGates: [
      { id: 'ice-lock-n', x: 0, z: -18, w: 10, d: 2.2, h: 4.8, periodSec: 20, color: 0x72efdd },
      { id: 'ice-lock-s', x: 0, z: 18, w: 10, d: 2.2, h: 4.8, periodSec: 20, color: 0x72efdd },
    ],
    altar: { x: 0, z: 0, radius: 7.5 },
    obstacles: [
      { id: 'gb-f-bw1', x: 0, z: -31, halfW: 17, halfD: 1.1, kind: 'wall' },
      { id: 'gb-f-bw2', x: -17, z: -25, halfW: 1.1, halfD: 6.5, kind: 'wall' },
      { id: 'gb-f-bw3', x: 17, z: -25, halfW: 1.1, halfD: 6.5, kind: 'wall' },
      { id: 'gb-f-rw1', x: 0, z: 31, halfW: 17, halfD: 1.1, kind: 'wall' },
      { id: 'gb-f-rw2', x: -17, z: 25, halfW: 1.1, halfD: 6.5, kind: 'wall' },
      { id: 'gb-f-rw3', x: 17, z: 25, halfW: 1.1, halfD: 6.5, kind: 'wall' },
    ],
  }),

  // 3. PAGODA SPIRAL — Opposite-Corner SW <-> NE Open Tiered Courtyard Fortresses! (2.0x linear = 4.0x area!)
  sakura: buildScaledGraybox({
    id: 'sakura',
    name: 'Pagoda Spiral',
    orientation: 'SW ↔ NE Concentric Ring',
    gimmickName: 'Elevated Shrine Spiral Peak',
    linearScale: 2.0,
    castles: {
      blue: {
        team: 'blue',
        centerX: -32, centerZ: 18,
        spawnX: -32, spawnZ: 18,
        throneX: -37, throneZ: 23, throneY: 1.2,
        dungeonX: -24, dungeonZ: 11, dungeonY: 0.4, // Exposed side-wing pavilion!
        courtyardX: -32, courtyardZ: 18,
        walls: [
          // Open low courtyard walls with 4 wide entry points
          { x: -39, z: 23, w: 8, h: 3.6, d: 1.6 },
          { x: -39, z: 12, w: 1.6, h: 3.6, d: 9 },
        ],
        color: 0xf5dce6,
        trimColor: 0x2f88ff,
      },
      red: {
        team: 'red',
        centerX: 32, centerZ: -18,
        spawnX: 32, spawnZ: -18,
        throneX: 37, throneZ: -23, throneY: 1.2,
        dungeonX: 24, dungeonZ: -11, dungeonY: 0.4, // Exposed side-wing pavilion!
        courtyardX: 32, courtyardZ: -18,
        walls: [
          { x: 39, z: -23, w: 8, h: 3.6, d: 1.6 },
          { x: 39, z: -12, w: 1.6, h: 3.6, d: 9 },
        ],
        color: 0xf5dce6,
        trimColor: 0xef3e4a,
      },
    },
    zones: [
      // Tiered concentric circular Shrine Peak dead center!
      { x: 0, z: 0, halfW: 14, halfD: 14, y: 0.8, kind: 'mesa', color: 0x99df79 },
      { x: 0, z: 0, halfW: 9, halfD: 9, y: 2.2, kind: 'mesa', color: 0xffd6e7 },
      { x: 0, z: 0, halfW: 4.8, halfD: 4.8, y: 3.8, kind: 'peak', color: 0xffe5f0 },
      // Outer Summon Altar quadrants
      { x: -24, z: -18, halfW: 7, halfD: 7, y: 0.2, kind: 'altar', color: 0xa6e887 },
      { x: 24, z: 18, halfW: 7, halfD: 7, y: 0.2, kind: 'altar', color: 0xa6e887 },
    ],
    movingPlatforms: [],
    timedGates: [],
    altar: { x: 0, z: 0, radius: 7.0 },
    obstacles: [],
  }),

  // 4. CALDERA CRUCIBLE — Tri-Lane Volcanic Crater with MOVING Basalt Ferry Platforms! (3.1x linear = ~9.6x area!)
  volcano: buildScaledGraybox({
    id: 'volcano',
    name: 'Caldera Crucible',
    orientation: 'Tri-Lane Crater Basin',
    gimmickName: 'Moving Basalt Ferry Platforms',
    linearScale: 3.1,
    castles: {
      blue: {
        team: 'blue',
        centerX: -36, centerZ: 0,
        spawnX: -36, spawnZ: 0,
        throneX: -41, throneZ: 0, throneY: 2.4,
        dungeonX: -31, dungeonZ: 0, dungeonY: 4.0, // High central suspended cage!
        courtyardX: -36, courtyardZ: 0,
        walls: [
          // Triangular armored bastion walls
          { x: -43, z: 0, w: 2.2, h: 7.5, d: 22 },
          { x: -34, z: -12, w: 18, h: 6.5, d: 2.2 },
          { x: -34, z: 12, w: 18, h: 6.5, d: 2.2 },
        ],
        color: 0x473e42,
        trimColor: 0x2f88ff,
      },
      red: {
        team: 'red',
        centerX: 36, centerZ: 0,
        spawnX: 36, spawnZ: 0,
        throneX: 41, throneZ: 0, throneY: 2.4,
        dungeonX: 31, dungeonZ: 0, dungeonY: 4.0, // High central suspended cage!
        courtyardX: 36, courtyardZ: 0,
        walls: [
          { x: 43, z: 0, w: 2.2, h: 7.5, d: 22 },
          { x: 34, z: -12, w: 18, h: 6.5, d: 2.2 },
          { x: 34, z: 12, w: 18, h: 6.5, d: 2.2 },
        ],
        color: 0x473e42,
        trimColor: 0xef3e4a,
      },
    },
    zones: [
      // Giant central lava lake chasm!
      { x: 0, z: 0, halfW: 21, halfD: 30, y: 0.04, kind: 'lava', color: 0xff4800 },
      // Central Crater Summon Arena island
      { x: 0, z: 0, halfW: 8.5, halfD: 8.5, y: 0.85, kind: 'altar', color: 0x595055 },
      // Narrow volcanic causeway spokes
      { x: -16, z: 0, halfW: 9, halfD: 3.6, y: 0.65, kind: 'bridge', color: 0x3b3133 },
      { x: 16, z: 0, halfW: 9, halfD: 3.6, y: 0.65, kind: 'bridge', color: 0x3b3133 },
    ],
    movingPlatforms: [
      { id: 'ferry-north', x: 0, z: -16, w: 8.5, d: 5.5, y: 0.6, axis: 'x', range: 16, speed: 0.55, phase: 0, color: 0x6e5f5a },
      { id: 'ferry-south', x: 0, z: 16, w: 8.5, d: 5.5, y: 0.6, axis: 'x', range: 16, speed: 0.55, phase: Math.PI, color: 0x6e5f5a },
    ],
    timedGates: [],
    altar: { x: 0, z: 0, radius: 7.5 },
    obstacles: [
      { id: 'gb-v-bw1', x: -43, z: 0, halfW: 1.2, halfD: 11, kind: 'wall' },
      { id: 'gb-v-bw2', x: -34, z: -12, halfW: 9, halfD: 1.2, kind: 'wall' },
      { id: 'gb-v-bw3', x: -34, z: 12, halfW: 9, halfD: 1.2, kind: 'wall' },
      { id: 'gb-v-rw1', x: 43, z: 0, halfW: 1.2, halfD: 11, kind: 'wall' },
      { id: 'gb-v-rw2', x: 34, z: -12, halfW: 9, halfD: 1.2, kind: 'wall' },
      { id: 'gb-v-rw3', x: 34, z: 12, halfW: 9, halfD: 1.2, kind: 'wall' },
    ],
  }),

  // 5. CANAL TOWN (Royal Gardens) — Multi-house colorful village flanking a sunken canal!
  royal: buildScaledGraybox({
    id: 'royal',
    name: 'Canal Town',
    orientation: 'Sunken Canal Plaza',
    gimmickName: 'Twin Town-Square Canal Bridges',
    linearScale: 2.2,
    castles: {
      blue: {
        team: 'blue', centerX: -34, centerZ: -6, spawnX: -34, spawnZ: -6,
        throneX: -40, throneZ: -12, throneY: 1.2, dungeonX: -28, dungeonZ: 2, dungeonY: 0.4,
        courtyardX: -34, courtyardZ: -6,
        walls: [{ x: -42, z: -6, w: 2, h: 5.5, d: 20 }, { x: -34, z: -16, w: 16, h: 5, d: 2 }],
        color: 0xe8d7b7, trimColor: 0x2f88ff,
      },
      red: {
        team: 'red', centerX: 34, centerZ: -6, spawnX: 34, spawnZ: -6,
        throneX: 40, throneZ: -12, throneY: 1.2, dungeonX: 28, dungeonZ: 2, dungeonY: 0.4,
        courtyardX: 34, courtyardZ: -6,
        walls: [{ x: 42, z: -6, w: 2, h: 5.5, d: 20 }, { x: 34, z: -16, w: 16, h: 5, d: 2 }],
        color: 0xe8d7b7, trimColor: 0xef3e4a,
      },
    },
    zones: [
      { x: 0, z: 10, halfW: 36, halfD: 8, y: 0.05, kind: 'water', color: 0x2ec4b6 },
      { x: 0, z: -4, halfW: 16, halfD: 10, y: 0.65, kind: 'mesa', color: 0xdcc8a2 },
      { x: -12, z: 10, halfW: 5, halfD: 10, y: 0.55, kind: 'bridge', color: 0xb87943 },
      { x: 12, z: 10, halfW: 5, halfD: 10, y: 0.55, kind: 'bridge', color: 0xb87943 },
    ],
    movingPlatforms: [],
    timedGates: [],
    altar: { x: 0, z: -4, radius: 7.5 },
    obstacles: [],
  }),

  // 6. SHIPWRECK COVE (Coral Coast) — Twin Pirate-Ship Bases over Crescent Lagoon!
  coral: buildScaledGraybox({
    id: 'coral',
    name: 'Shipwreck Cove',
    orientation: 'Crescent Pirate Lagoon',
    gimmickName: 'Twin Pirate-Ship Bases & Sandbar',
    linearScale: 2.3,
    castles: {
      blue: {
        team: 'blue', centerX: -32, centerZ: -8, spawnX: -32, spawnZ: -8,
        throneX: -37, throneZ: -14, throneY: 1.8, dungeonX: -27, dungeonZ: -2, dungeonY: 1.2,
        courtyardX: -32, courtyardZ: -8,
        walls: [{ x: -39, z: -8, w: 2, h: 4.5, d: 18 }],
        color: 0x8d5524, trimColor: 0x2f88ff,
      },
      red: {
        team: 'red', centerX: 32, centerZ: -8, spawnX: 32, spawnZ: -8,
        throneX: 37, throneZ: -14, throneY: 1.8, dungeonX: 27, dungeonZ: -2, dungeonY: 1.2,
        courtyardX: 32, courtyardZ: -8,
        walls: [{ x: 39, z: -8, w: 2, h: 4.5, d: 18 }],
        color: 0x8d5524, trimColor: 0xef3e4a,
      },
    },
    zones: [
      { x: 0, z: 0, halfW: 44, halfD: 26, y: 0.04, kind: 'water', color: 0x00b4d8 },
      { x: -32, z: -8, halfW: 9, halfD: 12, y: 1.2, kind: 'bridge', color: 0x9c6644 },
      { x: 32, z: -8, halfW: 9, halfD: 12, y: 1.2, kind: 'bridge', color: 0x9c6644 },
      { x: 0, z: 6, halfW: 11, halfD: 8, y: 0.65, kind: 'mesa', color: 0xf4d58d },
      { x: 0, z: -12, halfW: 8.5, halfD: 7.5, y: 0.85, kind: 'altar', color: 0x52b788 },
    ],
    movingPlatforms: [
      { id: 'raft-west', x: -16, z: 6, w: 7, d: 5, y: 0.45, axis: 'z', range: 12, speed: 0.65, phase: 0, color: 0xb87943 },
      { id: 'raft-east', x: 16, z: 6, w: 7, d: 5, y: 0.45, axis: 'z', range: 12, speed: 0.65, phase: Math.PI, color: 0xb87943 },
    ],
    timedGates: [],
    altar: { x: 0, z: -12, radius: 6.5 },
    obstacles: [],
  }),

  // 7. NEON HEX MATRIX (Cyber) — Sci-Fi Floating Reactor Grid with Energy Barriers!
  cyber: buildScaledGraybox({
    id: 'cyber',
    name: 'Neon Hex Matrix',
    orientation: 'Floating Reactor Grid',
    gimmickName: 'Timed Energy Barrier Gates',
    linearScale: 2.8,
    castles: {
      blue: {
        team: 'blue', centerX: -34, centerZ: 0, spawnX: -34, spawnZ: 0,
        throneX: -40, throneZ: 0, throneY: 1.8, dungeonX: -28, dungeonZ: 0, dungeonY: 1.0,
        courtyardX: -34, courtyardZ: 0,
        walls: [{ x: -42, z: 0, w: 2, h: 6, d: 18 }],
        color: 0x3b3f73, trimColor: 0x00f5d4,
      },
      red: {
        team: 'red', centerX: 34, centerZ: 0, spawnX: 34, spawnZ: 0,
        throneX: 40, throneZ: 0, throneY: 1.8, dungeonX: 28, dungeonZ: 0, dungeonY: 1.0,
        courtyardX: 34, courtyardZ: 0,
        walls: [{ x: 42, z: 0, w: 2, h: 6, d: 18 }],
        color: 0x3b3f73, trimColor: 0xf15bb5,
      },
    },
    zones: [
      { x: 0, z: 0, halfW: 26, halfD: 26, y: 0.04, kind: 'water', color: 0x00bbf9 },
      { x: 0, z: 0, halfW: 10, halfD: 10, y: 1.2, kind: 'altar', color: 0x2d3259 },
      { x: -16, z: 0, halfW: 8, halfD: 4, y: 1.0, kind: 'bridge', color: 0x4cc9f0 },
      { x: 16, z: 0, halfW: 8, halfD: 4, y: 1.0, kind: 'bridge', color: 0xf72585 },
    ],
    movingPlatforms: [],
    timedGates: [
      { id: 'cyber-gate-w', x: -14, z: 0, w: 1.8, d: 8.5, h: 4.5, periodSec: 18, color: 0x00f5d4 },
      { id: 'cyber-gate-e', x: 14, z: 0, w: 1.8, d: 8.5, h: 4.5, periodSec: 18, color: 0xf15bb5 },
    ],
    altar: { x: 0, z: 0, radius: 8.0 },
    obstacles: [],
  }),
};

export function getGrayboxElevation(id: MapId, x: number, z: number): number {
  if (!isGrayboxMap(id)) return 0;
  const gb = GRAYBOX_MAPS[id];
  let bestY = 0;
  for (const zn of gb.zones) {
    if (zn.kind === 'water' || zn.kind === 'lava') continue;
    if (Math.abs(x - zn.x) <= zn.halfW && Math.abs(z - zn.z) <= zn.halfD) {
      if (zn.y > bestY) bestY = zn.y;
    }
  }
  return bestY;
}
