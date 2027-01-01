export type Team = 'blue' | 'red';

export type UnitClass =
  | 'villager'
  | 'worker'
  | 'warrior'
  | 'ranger'
  | 'mage'
  | 'priest'
  | 'ninja'
  | 'pirate'
  | 'barbarian'
  | 'thief';

export type HatClass = Exclude<UnitClass, 'villager'>;

export type GamePhase = 'title' | 'playing' | 'victory';

export type ResourceKind = 'wood' | 'ore';

export type StructureKind = 'gate' | 'bridge' | 'ladder' | 'catapult' | 'trap';

export interface Vec2 {
  x: number;
  z: number;
}

export interface ClassSpec {
  id: UnitClass;
  name: string;
  shortName: string;
  color: number;
  cssColor: string;
  accentColor: number;
  maxHp: number;
  speed: number;
  attackCooldown: number;
  chargeTime: number;
  damage: number;
  range: number;
  knockback: number;
  upgradeName: string;
  secondaryName: string;
  description: string;
  icon: string;
}

export interface ResourceNode {
  id: string;
  kind: ResourceKind;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  regenTimer: number;
  depleted: boolean;
  shakeTimer: number;
  radius: number;
}

export interface HatMachine {
  id: string;
  team: Team;
  hatClass: HatClass;
  x: number;
  z: number;
  level: 1 | 2;
  upgradeProgress: number;
  radius: number;
  pulseTimer: number;
}

export interface DroppedHat {
  id: number;
  hatClass: HatClass;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  ttl: number;
  rotY: number;
  spin: number;
}

export interface CakeSlice {
  id: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  spawnerId?: string;
  carrierId: number | null;
  rotY: number;
  bobPhase: number;
}

export interface CakeSpawner {
  id: string;
  x: number;
  z: number;
  timer: number;
  interval: number;
  sliceId: number | null;
}

export interface Structure {
  id: string;
  kind: StructureKind;
  team: Team | 'neutral';
  x: number;
  z: number;
  width: number;
  depth: number;
  hp: number;
  maxHp: number;
  built: boolean;
  buildProgress: number;
  woodCost: number;
  oreCost: number;
  cooldown: number;
  shakeTimer: number;
  hitFlash: number;
  targetX?: number;
  targetZ?: number;
  side?: 'north' | 'center' | 'south';
}

export interface Outpost {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
  owner: Team | 'neutral';
  /** -1 = full red, 0 = neutral, +1 = full blue */
  captureValue: number;
  contesting: boolean;
  bannerHeight: number;
}

export interface Princess {
  team: Team;
  /** Team whose princess this is. Blue princess starts in Red dungeon! */
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  facing: number;
  /** Weight tier 0..4 (continuous 0..4.99 internally) */
  weightPoints: number;
  weightTier: 0 | 1 | 2 | 3 | 4;
  decayTimer: number;
  carrierIds: number[];
  homeThroneX: number;
  homeThroneZ: number;
  enemyDungeonX: number;
  enemyDungeonZ: number;
  onOwnThrone: boolean;
  inEnemyDungeon: boolean;
  feedFlash: number;
  eatAnim: number;
  cryTimer: number;
  bobPhase: number;
}

export type AIState =
  | 'idle'
  | 'get_hat'
  | 'gather'
  | 'upgrade'
  | 'build'
  | 'get_cake'
  | 'feed_princess'
  | 'rescue_princess'
  | 'escort_princess'
  | 'attack_enemy_carrier'
  | 'capture_outpost'
  | 'siege_gate'
  | 'defend_home'
  | 'skirmish'
  | 'heal_ally';

export interface Unit {
  id: number;
  name: string;
  team: Team;
  isPlayer: boolean;
  localPlayerSlot: number | null;
  pendingRespawnClass: HatClass | null;
  unitClass: UnitClass;
  hasUpgrade: boolean;
  useSecondary: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  facing: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  respawnTimer: number;
  attackCooldown: number;
  attackAnim: number;
  attackType: 'primary' | 'charge' | 'secondary' | 'spin' | 'heal' | 'drain';
  charging: boolean;
  chargeRatio: number;
  blocking: boolean;
  dodgeCooldown: number;
  dodgeTimer: number;
  abilityCooldown: number;
  polymorphTimer: number;
  carryingPrincessTeam: Team | null;
  carryingCakeId: number | null;
  stunTimer: number;
  slowTimer: number;
  burnTimer: number;
  burnTick: number;
  hitFlash: number;
  healFlash: number;
  squash: number; // 1 = normal, >1 stretched tall, <1 squashed flat
  walkPhase: number;
  invulnTimer: number;
  speedBuffTimer?: number;
  furyBuffTimer?: number;
  shoutCooldown?: number;
  mountId?: number | null;
  kills: number;
  deaths: number;
  cakesFed: number;
  rescues: number;
  gathered: number;
  healingDone: number;
  aiState: AIState;
  aiTimer: number;
  aiTargetX: number;
  aiTargetZ: number;
  aiTargetId: string | number | null;
  aiRole: HatClass;
  beamTargetId: number | null;
  beamKind: 'heal' | 'drain' | null;
  beamTimer: number;
}

export interface Projectile {
  id: number;
  kind: 'arrow' | 'power_arrow' | 'shotgun_arrow' | 'fireball' | 'ice_shard' | 'bomb' | 'boulder';
  team: Team;
  ownerId: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  damage: number;
  aoeRadius: number;
  knockback: number;
  life: number;
  maxLife: number;
  fuseTimer?: number;
  pierceLeft: number;
  hitIds: Set<number>;
  rotX: number;
  rotZ: number;
}

export interface FloatingText {
  id: number;
  text: string;
  x: number;
  y: number;
  z: number;
  vy: number;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}

export interface AoeRing {
  id: number;
  kind: 'fire' | 'ice' | 'heal' | 'bomb' | 'spin' | 'dust' | 'boulder';
  x: number;
  z: number;
  radius: number;
  life: number;
  maxLife: number;
  color: number;
}

export type PowerUpKind = 'speed' | 'shield' | 'fury' | 'golden_cake' | 'relic';

export interface PowerUp {
  id: number;
  kind: PowerUpKind;
  x: number;
  z: number;
  bobPhase: number;
}

import { SummonKind } from './game/summons';
import { MountKind } from './engine/mounts';

export interface MountEntity {
  id: number;
  kind: MountKind;
  x: number;
  z: number;
  facing: number;
  riderId: number | null;
  riderIds?: number[];
  bobPhase: number;
  weightTier?: number;
  capacity?: number;
}

export interface BossEntity {
  id: number;
  kind: SummonKind;
  team: Team;
  x: number;
  y: number;
  z: number;
  hp: number;
  maxHp: number;
  life: number;
  attackCooldown: number;
  facing: number;
}

export interface TeamState {
  team: Team;
  wood: number;
  ore: number;
  throneHoldTimer: number;
  kills: number;
  cakesFed: number;
  relics: number;
  hatLevels: Record<HatClass, 1 | 2>;
}

export interface KillFeedEntry {
  id: number;
  text: string;
  team: Team | 'neutral';
  timer: number;
}

export interface RectObstacle {
  id: string;
  x: number;
  z: number;
  halfW: number;
  halfD: number;
  kind: 'wall' | 'tower' | 'gate' | 'river';
  blocksTeam?: Team | 'all';
  structureId?: string;
}

export interface MatchState {
  phase: GamePhase;
  winner: Team | null;
  elapsed: number;
  teams: Record<Team, TeamState>;
  units: Unit[];
  playerId: number;
  princesses: Record<Team, Princess>;
  resourceNodes: ResourceNode[];
  hatMachines: HatMachine[];
  droppedHats: DroppedHat[];
  cakeSlices: CakeSlice[];
  cakeSpawners: CakeSpawner[];
  structures: Structure[];
  outposts: Outpost[];
  projectiles: Projectile[];
  floatingTexts: FloatingText[];
  aoeRings: AoeRing[];
  killFeed: KillFeedEntry[];
  obstacles: RectObstacle[];
  screenShake: number;
  hitstop: number;
  nextId: number;
  bannerMessage: string;
  bannerTeam: Team | 'neutral';
  bannerTimer: number;
  alarmCooldown: number;
  paused: boolean;
  playerCombo: number;
  playerComboTimer: number;
  mapId:
    | 'meadow' | 'canyon' | 'frost' | 'sakura' | 'swamp' | 'autumn'
    | 'jungle' | 'twilight' | 'coral' | 'volcano' | 'cloud' | 'mushroom' | 'royal'
    | 'cyber' | 'mars';
  powerUps: PowerUp[];
  bosses: BossEntity[];
  mounts: MountEntity[];
  powerUpTimer: number;
  mapScale: number;
  speechBubbles: Array<{
    id: number;
    unitId: number;
    isPrincess?: boolean;
    princessTeam?: Team;
    x?: number;
    y?: number;
    z?: number;
    text: string;
    timer: number;
    maxTimer: number;
    color: string;
  }>;
}
