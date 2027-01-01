import {
  AI_ROLE_DISTRIBUTION,
  BOT_NAMES_BLUE,
  BOT_NAMES_RED,
  CASTLE_POSITIONS,
  CLASS_SPECS,
  HAT_CLASSES,
  HAT_MACHINE_OFFSETS,
  TEAM_SIZE,
} from '../config';
import {
  CakeSlice,
  CakeSpawner,
  HatClass,
  HatMachine,
  MatchState,
  Outpost,
  Princess,
  RectObstacle,
  ResourceNode,
  Structure,
  Team,
  Unit,
} from '../types';

import { MapId } from '../maps';
import { getLevelBlueprint } from './levelBlueprints';
import { GRAYBOX_MAPS, isGrayboxMap } from './grayboxMaps';

export function createInitialMatchState(
  mapScale = 1.0,
  mapId: MapId = 'meadow',
  teamSize = TEAM_SIZE,
  healthMultiplier = 1.0
): MatchState {
  const bp = getLevelBlueprint(mapId);
  const gb = isGrayboxMap(mapId) ? GRAYBOX_MAPS[mapId] : null;
  mapScale = gb ? gb.linearScale : bp.scale;
  let nextId = 1;

  const makeHatLevels = (): Record<HatClass, 1 | 2> => ({
    worker: 1,
    warrior: 1,
    ranger: 1,
    mage: 1,
    priest: 1,
    ninja: 1,
    pirate: 1,
    barbarian: 1,
    thief: 1,
  });

  // Hat Machines inside both castles (uses TRUE custom Graybox coordinates when active!)
  const hatMachines: HatMachine[] = [];
  for (const team of ['blue', 'red'] as Team[]) {
    const c = CASTLE_POSITIONS[team];
    const dir = team === 'blue' ? 1 : -1;
    const baseCx = gb ? gb.castles[team].courtyardX : c.courtyardX;
    const baseCz = gb ? gb.castles[team].courtyardZ : 0;
    for (let idx = 0; idx < HAT_CLASSES.length; idx++) {
      const hatClass = HAT_CLASSES[idx];
      const off = HAT_MACHINE_OFFSETS[hatClass];
      hatMachines.push({
        id: `hm-${team}-${hatClass}`,
        team,
        hatClass,
        x: gb ? baseCx + (idx - 2) * 3.8 : baseCx + dir * off.dx,
        z: gb ? baseCz + (team === 'blue' ? 4.2 : -4.2) : off.dz,
        level: 1,
        upgradeProgress: 0,
        radius: 1.9,
        pulseTimer: Math.random() * 6,
      });
    }
  }

  // Symmetric Resource Nodes (Wood groves & Ore crystal veins)
  const resourceNodes: ResourceNode[] = [];
  const addNode = (id: string, kind: 'wood' | 'ore', x: number, z: number) => {
    resourceNodes.push({
      id,
      kind,
      x,
      z,
      hp: kind === 'wood' ? 60 : 80,
      maxHp: kind === 'wood' ? 60 : 80,
      regenTimer: 0,
      depleted: false,
      shakeTimer: 0,
      radius: 1.65,
    });
  };
  const ns = gb ? gb.linearScale : 1.0;
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'b' : 'r';
    // Home wood groves (scaled outward across massive Graybox arenas!)
    addNode(`wood-${side}-1`, 'wood', s * 21 * ns, -24 * ns);
    addNode(`wood-${side}-2`, 'wood', s * 16 * ns, -22 * ns);
    addNode(`wood-${side}-3`, 'wood', s * 21 * ns, 24 * ns);
    addNode(`wood-${side}-4`, 'wood', s * 16 * ns, 22 * ns);
    addNode(`wood-${side}-5`, 'wood', s * 12 * ns, -8 * ns);
    addNode(`wood-${side}-6`, 'wood', s * 10 * ns, 26 * ns);
    addNode(`wood-${side}-7`, 'wood', s * 10 * ns, -27 * ns);
    // Home & river ore veins
    addNode(`ore-${side}-1`, 'ore', s * 20 * ns, -14 * ns);
    addNode(`ore-${side}-2`, 'ore', s * 14 * ns, 11 * ns);
    addNode(`ore-${side}-3`, 'ore', s * 19 * ns, 14 * ns);
    addNode(`ore-${side}-4`, 'ore', s * 24 * ns, -27 * ns);
    addNode(`ore-${side}-5`, 'ore', s * 24 * ns, 27 * ns);
    if (mapScale > 1.2) {
      addNode(`wood-${side}-8`, 'wood', s * 25 * ns, -9 * ns);
      addNode(`wood-${side}-9`, 'wood', s * 25 * ns, 9 * ns);
      addNode(`ore-${side}-6`, 'ore', s * 11 * ns, -18 * ns);
      addNode(`ore-${side}-7`, 'ore', s * 11 * ns, 18 * ns);
    }
  }

  // Structures: Gates, Bridges, Ladders, Catapults
  const structures: Structure[] = [
    // Castle front gates (start intact!)
    {
      id: 'gate-blue',
      kind: 'gate',
      team: 'blue',
      x: CASTLE_POSITIONS.blue.gateX,
      z: 0,
      width: 2.0,
      depth: 8.6,
      hp: 420,
      maxHp: 420,
      built: true,
      buildProgress: 1,
      woodCost: 6,
      oreCost: 2,
      cooldown: 0,
      shakeTimer: 0,
      hitFlash: 0,
    },
    {
      id: 'gate-red',
      kind: 'gate',
      team: 'red',
      x: CASTLE_POSITIONS.red.gateX,
      z: 0,
      width: 2.0,
      depth: 8.6,
      hp: 420,
      maxHp: 420,
      built: true,
      buildProgress: 1,
      woodCost: 6,
      oreCost: 2,
      cooldown: 0,
      shakeTimer: 0,
      hitFlash: 0,
    },
    // Center bridge (starts built, destructible & repairable!)
    {
      id: 'bridge-center',
      kind: 'bridge',
      team: 'neutral',
      side: 'center',
      x: 0,
      z: 0,
      width: 11.4,
      depth: 7.4,
      hp: 360,
      maxHp: 360,
      built: true,
      buildProgress: 1,
      woodCost: 6,
      oreCost: 0,
      cooldown: 0,
      shakeTimer: 0,
      hitFlash: 0,
    },
    // North & South buildable flank bridges
    {
      id: 'bridge-north',
      kind: 'bridge',
      team: 'neutral',
      side: 'north',
      x: 0,
      z: -18,
      width: 11.4,
      depth: 5.4,
      hp: 0,
      maxHp: 280,
      built: false,
      buildProgress: 0,
      woodCost: 6,
      oreCost: 0,
      cooldown: 0,
      shakeTimer: 0,
      hitFlash: 0,
    },
    {
      id: 'bridge-south',
      kind: 'bridge',
      team: 'neutral',
      side: 'south',
      x: 0,
      z: 18,
      width: 11.4,
      depth: 5.4,
      hp: 0,
      maxHp: 280,
      built: false,
      buildProgress: 0,
      woodCost: 6,
      oreCost: 0,
      cooldown: 0,
      shakeTimer: 0,
      hitFlash: 0,
    },
    // Flank wall siege ladders (start unbuilt!)
    {
      id: 'ladder-blue',
      kind: 'ladder',
      team: 'neutral',
      x: CASTLE_POSITIONS.blue.ladder.x,
      z: CASTLE_POSITIONS.blue.ladder.z + 5.8,
      width: 3.4,
      depth: 3.0,
      hp: 0,
      maxHp: 180,
      built: false,
      buildProgress: 0,
      woodCost: 5,
      oreCost: 2,
      cooldown: 0,
      shakeTimer: 0,
      hitFlash: 0,
    },
    {
      id: 'ladder-red',
      kind: 'ladder',
      team: 'neutral',
      x: CASTLE_POSITIONS.red.ladder.x,
      z: CASTLE_POSITIONS.red.ladder.z + 5.8,
      width: 3.4,
      depth: 3.0,
      hp: 0,
      maxHp: 180,
      built: false,
      buildProgress: 0,
      woodCost: 5,
      oreCost: 2,
      cooldown: 0,
      shakeTimer: 0,
      hitFlash: 0,
    },
    // Castle siege catapults (buildable outside gates)
    {
      id: 'catapult-blue',
      kind: 'catapult',
      team: 'blue',
      x: CASTLE_POSITIONS.blue.catapult.x,
      z: CASTLE_POSITIONS.blue.catapult.z,
      width: 3.6,
      depth: 2.8,
      hp: 0,
      maxHp: 240,
      built: false,
      buildProgress: 0,
      woodCost: 6,
      oreCost: 5,
      cooldown: 0,
      shakeTimer: 0,
      hitFlash: 0,
      targetX: 24,
      targetZ: 0,
    },
    {
      id: 'catapult-red',
      kind: 'catapult',
      team: 'red',
      x: CASTLE_POSITIONS.red.catapult.x,
      z: CASTLE_POSITIONS.red.catapult.z,
      width: 3.6,
      depth: 2.8,
      hp: 0,
      maxHp: 240,
      built: false,
      buildProgress: 0,
      woodCost: 6,
      oreCost: 5,
      cooldown: 0,
      shakeTimer: 0,
      hitFlash: 0,
      targetX: -24,
      targetZ: 0,
    },
    // Buildable defensive Snap Traps protecting bridge & gate choke points!
    {
      id: 'trap-blue-mid', kind: 'trap', team: 'blue',
      x: -10.5, z: 0, width: 2.8, depth: 2.8,
      hp: 0, maxHp: 90, built: false, buildProgress: 0,
      woodCost: 3, oreCost: 2, cooldown: 0, shakeTimer: 0, hitFlash: 0,
    },
    {
      id: 'trap-red-mid', kind: 'trap', team: 'red',
      x: 10.5, z: 0, width: 2.8, depth: 2.8,
      hp: 0, maxHp: 90, built: false, buildProgress: 0,
      woodCost: 3, oreCost: 2, cooldown: 0, shakeTimer: 0, hitFlash: 0,
    },
    {
      id: 'trap-blue-north', kind: 'trap', team: 'blue',
      x: -12.0, z: -18, width: 2.8, depth: 2.8,
      hp: 0, maxHp: 90, built: false, buildProgress: 0,
      woodCost: 3, oreCost: 2, cooldown: 0, shakeTimer: 0, hitFlash: 0,
    },
    {
      id: 'trap-red-south', kind: 'trap', team: 'red',
      x: 12.0, z: 18, width: 2.8, depth: 2.8,
      hp: 0, maxHp: 90, built: false, buildProgress: 0,
      woodCost: 3, oreCost: 2, cooldown: 0, shakeTimer: 0, hitFlash: 0,
    },
  ];

  if (bp.extraCatapults.length > 0) {
    bp.extraCatapults.forEach((c, idx) => {
      structures.push({
        id: `catapult-extra-${idx}`,
        kind: 'catapult',
        team: c.team,
        x: c.x,
        z: c.z,
        width: 3.6,
        depth: 2.8,
        hp: c.built ? 240 : 0,
        maxHp: 240,
        built: c.built,
        buildProgress: c.built ? 1 : 0,
        woodCost: 6,
        oreCost: 5,
        cooldown: 0,
        shakeTimer: 0,
        hitFlash: 0,
        targetX: c.team === 'blue' ? 24 : -24,
        targetZ: 0,
      });
    });
  }

  // Destructible Shortcut Walls on Twin-Mesa Rift (canyon) — smash open to unlock fast gorge flanks!
  if (mapId === 'canyon' && gb) {
    const s = gb.linearScale;
    const shortcuts: Array<{ id: string; x: number; z: number; w: number; d: number }> = [
      { id: 'shortcut-canyon-n', x: -12 * s, z: -14 * s, w: 2.2, d: 7.5 },
      { id: 'shortcut-canyon-s', x: 12 * s, z: 14 * s, w: 2.2, d: 7.5 },
    ];
    for (const sc of shortcuts) {
      structures.push({
        id: sc.id,
        kind: 'gate',
        team: 'neutral',
        x: sc.x,
        z: sc.z,
        width: sc.w,
        depth: sc.d,
        hp: 180,
        maxHp: 180,
        built: true,
        buildProgress: 1,
        woodCost: 4,
        oreCost: 1,
        cooldown: 0,
        shakeTimer: 0,
        hitFlash: 0,
      });
    }
  }

  // Captureable Outpost Flags (4 classic, 8–10 on custom larger blueprints!)
  const outposts: Outpost[] = [
    {
      id: 'outpost-north',
      name: 'North Hill',
      x: 0,
      z: -26.5,
      radius: 4.1,
      owner: 'neutral',
      captureValue: 0,
      contesting: false,
      bannerHeight: 0.25,
    },
    {
      id: 'outpost-south',
      name: 'South Knoll',
      x: 0,
      z: 26.5,
      radius: 4.1,
      owner: 'neutral',
      captureValue: 0,
      contesting: false,
      bannerHeight: 0.25,
    },
    {
      id: 'outpost-west',
      name: 'West Watch',
      x: -14.5,
      z: -12.0,
      radius: 3.4,
      owner: 'blue',
      captureValue: 1,
      contesting: false,
      bannerHeight: 0.9,
    },
    {
      id: 'outpost-east',
      name: 'East Watch',
      x: 14.5,
      z: 12.0,
      radius: 3.4,
      owner: 'red',
      captureValue: -1,
      contesting: false,
      bannerHeight: 0.9,
    },
  ];
  if (bp.extraOutposts.length > 0) {
    bp.extraOutposts.forEach((op, idx) => {
      outposts.push({
        id: `outpost-extra-${idx}`,
        name: op.name,
        x: op.x,
        z: op.z,
        radius: op.radius,
        owner: op.owner,
        captureValue: op.owner === 'blue' ? 1 : op.owner === 'red' ? -1 : 0,
        contesting: false,
        bannerHeight: op.owner === 'neutral' ? 0.25 : 0.9,
      });
    });
  }

  // Cake spawners & initial slices!
  const cakeSpawners: CakeSpawner[] = [
    { id: 'cake-blue-dungeon', x: -37.2, z: 14.5, timer: 0, interval: 14, sliceId: null },
    { id: 'cake-red-dungeon', x: 37.2, z: 14.5, timer: 0, interval: 14, sliceId: null },
    { id: 'cake-blue-meadow', x: -16.5, z: -2.0, timer: 0, interval: 18, sliceId: null },
    { id: 'cake-red-meadow', x: 16.5, z: 2.0, timer: 0, interval: 18, sliceId: null },
    { id: 'cake-mid-north', x: -11.5, z: -18.0, timer: 0, interval: 22, sliceId: null },
    { id: 'cake-mid-south', x: 11.5, z: 18.0, timer: 0, interval: 22, sliceId: null },
    { id: 'cake-center-top', x: 0, z: -9.5, timer: 0, interval: 26, sliceId: null },
    { id: 'cake-center-bot', x: 0, z: 9.5, timer: 0, interval: 26, sliceId: null },
  ];
  if (mapScale > 1.2) {
    cakeSpawners.push(
      { id: 'cake-nw', x: -21, z: -18, timer: 0, interval: 20, sliceId: null },
      { id: 'cake-sw', x: -21, z: 18, timer: 0, interval: 20, sliceId: null },
      { id: 'cake-ne', x: 21, z: -18, timer: 0, interval: 20, sliceId: null },
      { id: 'cake-se', x: 21, z: 18, timer: 0, interval: 20, sliceId: null }
    );
  }
  const cakeSlices: CakeSlice[] = [];
  for (const sp of cakeSpawners) {
    const id = nextId++;
    sp.sliceId = id;
    cakeSlices.push({
      id,
      x: sp.x,
      y: 0.15,
      z: sp.z,
      vx: 0,
      vy: 0,
      vz: 0,
      spawnerId: sp.id,
      carrierId: null,
      rotY: Math.random() * Math.PI * 2,
      bobPhase: Math.random() * Math.PI * 2,
    });
  }

  // Princesses (uses TRUE custom Graybox Throne & Dungeon coordinates — High Balcony / Sunken Vault / Side Pavilion / Suspended Cage!)
  const makePrincess = (team: Team): Princess => {
    const enemyTeam: Team = team === 'blue' ? 'red' : 'blue';
    const home = gb
      ? { x: gb.castles[team].throneX, z: gb.castles[team].throneZ }
      : CASTLE_POSITIONS[team].throne;
    const enemy = gb
      ? { x: gb.castles[enemyTeam].dungeonX, z: gb.castles[enemyTeam].dungeonZ }
      : CASTLE_POSITIONS[enemyTeam].dungeon;
    return {
      team,
      x: enemy.x,
      y: gb ? gb.castles[enemyTeam].dungeonY : 0,
      z: enemy.z,
      vx: 0,
      vy: 0,
      vz: 0,
      facing: team === 'blue' ? Math.PI / 2 : -Math.PI / 2,
      weightPoints: 0.2,
      weightTier: 0,
      decayTimer: 0,
      carrierIds: [],
      homeThroneX: home.x,
      homeThroneZ: home.z,
      enemyDungeonX: enemy.x,
      enemyDungeonZ: enemy.z,
      onOwnThrone: false,
      inEnemyDungeon: true,
      feedFlash: 0,
      eatAnim: 0,
      cryTimer: 0,
      bobPhase: Math.random() * Math.PI * 2,
    };
  };

  // Static collision obstacles (custom Graybox walls when active!)
  const obstacles: RectObstacle[] = gb
    ? [...gb.obstacles]
    : [
    // Blue walls
    { id: 'w-b-back', x: -47.2, z: 0, halfW: 1.3, halfD: 21, kind: 'wall' },
    { id: 'w-b-n', x: -37.5, z: -19.8, halfW: 10.6, halfD: 1.25, kind: 'wall' },
    { id: 'w-b-s', x: -37.5, z: 19.8, halfW: 10.6, halfD: 1.25, kind: 'wall' },
    { id: 'w-b-fn', x: -27.5, z: -12.0, halfW: 1.25, halfD: 7.3, kind: 'wall' },
    { id: 'w-b-fs', x: -27.5, z: 12.0, halfW: 1.25, halfD: 7.3, kind: 'wall' },
    // Red walls
    { id: 'w-r-back', x: 47.2, z: 0, halfW: 1.3, halfD: 21, kind: 'wall' },
    { id: 'w-r-n', x: 37.5, z: -19.8, halfW: 10.6, halfD: 1.25, kind: 'wall' },
    { id: 'w-r-s', x: 37.5, z: 19.8, halfW: 10.6, halfD: 1.25, kind: 'wall' },
    { id: 'w-r-fn', x: 27.5, z: -12.0, halfW: 1.25, halfD: 7.3, kind: 'wall' },
    { id: 'w-r-fs', x: 27.5, z: 12.0, halfW: 1.25, halfD: 7.3, kind: 'wall' },
    // Dynamic gates
    { id: 'obs-gate-blue', x: -27.5, z: 0, halfW: 1.2, halfD: 4.35, kind: 'gate', blocksTeam: 'red', structureId: 'gate-blue' },
    { id: 'obs-gate-red', x: 27.5, z: 0, halfW: 1.2, halfD: 4.35, kind: 'gate', blocksTeam: 'blue', structureId: 'gate-red' },
  ];

  // 16v16 Units (Player is Blue Warrior-ready or Villager right near Hat Machines!)
  const units: Unit[] = [];
  let playerId = 0;

  for (const team of ['blue', 'red'] as Team[]) {
    const names = team === 'blue' ? BOT_NAMES_BLUE : BOT_NAMES_RED;
    const sp = gb
      ? { x: gb.castles[team].spawnX, z: gb.castles[team].spawnZ }
      : CASTLE_POSITIONS[team].spawn;
    const dir = team === 'blue' ? 1 : -1;

    for (let i = 0; i < teamSize; i++) {
      const id = nextId++;
      const isPlayer = team === 'blue' && i === 0;
      if (isPlayer) playerId = id;

      const role = AI_ROLE_DISTRIBUTION[i % AI_ROLE_DISTRIBUTION.length];
      // Bots start with their role hats so the diorama battle is immediately vibrant!
      // Player starts as a fast Villager right in front of the Hat Machines for classic Fat Princess onboarding, OR can grab any hat in 1 second!
      const startClass = isPlayer ? 'warrior' : role;
      const spec = CLASS_SPECS[startClass];

      const row = Math.floor(i / 4);
      const col = i % 4;
      const sx = isPlayer ? sp.x + 5.5 : sp.x + (row - 1.2) * 2.1 * dir;
      const sz = isPlayer ? 0 : (col - 1.5) * 3.1;

      units.push({
        id,
        name: isPlayer ? 'You' : names[i % names.length],
        team,
        isPlayer,
        localPlayerSlot: isPlayer ? 1 : null,
        pendingRespawnClass: null,
        unitClass: startClass,
        hasUpgrade: false,
        useSecondary: false,
        x: sx,
        y: 0,
        z: sz,
        vx: 0,
        vy: 0,
        vz: 0,
        facing: team === 'blue' ? Math.PI / 2 : -Math.PI / 2,
        hp: Math.round(spec.maxHp * healthMultiplier),
        maxHp: Math.round(spec.maxHp * healthMultiplier),
        alive: true,
        respawnTimer: 0,
        attackCooldown: 0,
        attackAnim: 0,
        attackType: 'primary',
        charging: false,
        chargeRatio: 0,
        blocking: false,
        dodgeCooldown: 0,
        dodgeTimer: 0,
        abilityCooldown: 0,
        polymorphTimer: 0,
        carryingPrincessTeam: null,
        carryingCakeId: null,
        stunTimer: 0,
        slowTimer: 0,
        burnTimer: 0,
        burnTick: 0,
        hitFlash: 0,
        healFlash: 0,
        squash: 1,
        walkPhase: Math.random() * Math.PI * 2,
        invulnTimer: 0,
        kills: 0,
        deaths: 0,
        cakesFed: 0,
        rescues: 0,
        gathered: 0,
        healingDone: 0,
        aiState: 'idle',
        aiTimer: Math.random() * 0.6,
        aiTargetX: 0,
        aiTargetZ: 0,
        aiTargetId: null,
        aiRole: role,
        beamTargetId: null,
        beamKind: null,
        beamTimer: 0,
      });
    }
  }

  return {
    phase: 'title',
    winner: null,
    elapsed: 0,
    teams: {
      blue: {
        team: 'blue',
        wood: 10,
        ore: 6,
        throneHoldTimer: 0,
        kills: 0,
        cakesFed: 0,
        relics: 0,
        hatLevels: makeHatLevels(),
      },
      red: {
        team: 'red',
        wood: 10,
        ore: 6,
        throneHoldTimer: 0,
        kills: 0,
        cakesFed: 0,
        relics: 0,
        hatLevels: makeHatLevels(),
      },
    },
    units,
    playerId,
    princesses: {
      blue: makePrincess('blue'),
      red: makePrincess('red'),
    },
    resourceNodes,
    hatMachines,
    droppedHats: [],
    cakeSlices,
    cakeSpawners,
    structures,
    outposts,
    projectiles: [],
    floatingTexts: [],
    aoeRings: [],
    killFeed: [],
    obstacles,
    screenShake: 0,
    hitstop: 0,
    nextId,
    bannerMessage: '',
    bannerTeam: 'neutral',
    bannerTimer: 0,
    alarmCooldown: 0,
    paused: false,
    playerCombo: 0,
    playerComboTimer: 0,
    mapId,
    speechBubbles: [],
    powerUps: [
      { id: nextId++, kind: 'relic', x: 0, z: -6, bobPhase: 0.4 },
      { id: nextId++, kind: 'speed', x: -16, z: 12, bobPhase: 1.5 },
      { id: nextId++, kind: 'fury', x: 16, z: -12, bobPhase: 2.3 },
      { id: nextId++, kind: 'golden_cake', x: 0, z: 19, bobPhase: 3.1 },
    ],
    bosses: [],
    mounts: [
      { id: nextId++, kind: 'pony', x: -21, z: 5.5, facing: Math.PI / 2, riderId: null, bobPhase: 0 },
      { id: nextId++, kind: 'boar', x: -21, z: -5.5, facing: Math.PI / 2, riderId: null, bobPhase: 1.4 },
      { id: nextId++, kind: 'pony', x: 21, z: 5.5, facing: -Math.PI / 2, riderId: null, bobPhase: 2.1 },
      { id: nextId++, kind: 'llama', x: 21, z: -5.5, facing: -Math.PI / 2, riderId: null, bobPhase: 0.7 },
      ...bp.extraMounts.map((em, idx) => ({
        id: nextId++,
        kind: em.kind,
        x: em.x,
        z: em.z,
        facing: em.x < 0 ? Math.PI / 2 : -Math.PI / 2,
        riderId: null,
        bobPhase: idx * 0.7,
      })),
    ],
    powerUpTimer: mapScale > 1.2 ? 6.5 : 9,
    mapScale,
  };
}
