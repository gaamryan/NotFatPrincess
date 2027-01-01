import * as THREE from 'three';
import './ui/styles.css';
import { TEAM_COLORS, WEIGHT_TIERS } from './config';
import { AudioEngine } from './engine/audio';
import { EMOTION_EMOJI, FaceEmotion, getFaceTexture } from './engine/faces';
import { GamepadManager } from './engine/gamepad';
import { exportObjectToGLB } from './engine/gltfModels';
import { createUniqueBossMesh } from './engine/bossMeshes';
import { createMountMesh } from './engine/mounts';
import { MAP_THEMES, MapId } from './maps';
import { LocalPlayerConfig, PLAYER_SLOT_COLORS, createInitialLocalPlayers, cycleClass } from './game/multiplayer';
import { SettingsState, loadSettings, saveSettings } from './game/settings';
import { HAT_CLASSES } from './config';
import { HatClass } from './types';
import {
  PrincessRig,
  UnitRig,
  createCakeMesh,
  createDroppedHatMesh,
  createPrincessRig,
  createProjectileMesh,
  createUnitRig,
  updateUnitRigClass,
} from './engine/meshes';
import { ParticleSystem } from './engine/particles';
import { WorldVisuals, buildWorld } from './engine/world';
import { CombatContext, pushBanner } from './game/combat';
import { PlayerInput, stepSimulation } from './game/simulation';
import { createInitialMatchState } from './game/state';
import { MatchState, Team } from './types';
import { HudUI } from './ui/hud';
import { OverheadUI } from './ui/overhead';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const overheadEl = document.getElementById('overhead-layer') as HTMLElement;
const hudEl = document.getElementById('hud-root') as HTMLElement;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x88d4ff);
scene.fog = new THREE.Fog(0x9be0ff, 78, 155);

// Elevated 2.5D Isometric-style perspective camera (narrow FOV = charming miniature diorama feel!)
const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 1, 260);
camera.position.set(-28, 36, 42);
camera.lookAt(-20, 0, 0);

// Independent cameras for TRUE 2-4 player local split-screen multiplayer!
const splitCameras = [
  camera,
  new THREE.PerspectiveCamera(34, 1, 1, 260),
  new THREE.PerspectiveCamera(34, 1, 1, 260),
  new THREE.PerspectiveCamera(34, 1, 1, 260),
];

// Warm golden-afternoon sun + cool sky bounce
const hemiLight = new THREE.HemisphereLight(0xd9f2ff, 0x56a336, 1.05);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff4d6, 1.9);
sunLight.position.set(28, 52, 34);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 160;
const d = 58;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

// Audio, Gamepad & Particles
const audio = new AudioEngine();
const gamepad = new GamepadManager();
const particles = new ParticleSystem(scene);

// Dynamic visual registries
let selectedMapId: MapId = 'meadow';
let selectedTeamSize = 16;
let state: MatchState = createInitialMatchState();
let world: WorldVisuals = buildWorld(
  scene,
  state.resourceNodes,
  state.hatMachines,
  state.structures,
  state.outposts,
  MAP_THEMES[selectedMapId]
);

function applyMapLighting(mapId: MapId): void {
  const th = MAP_THEMES[mapId];
  scene.background = new THREE.Color(th.skyColor);
  scene.fog = new THREE.Fog(th.fogColor, 78, 155);
  sunLight.color.setHex(th.sunColor);
  sunLight.intensity = th.sunIntensity;
  hemiLight.color.setHex(th.hemiSky);
  hemiLight.groundColor.setHex(th.hemiGround);
  audio.setTranspose(th.musicTranspose);
  ambientMat.color.setHex(th.ambientColor);
}

const unitRigs = new Map<number, UnitRig>();
const princessRigs: Record<Team, PrincessRig> = {
  blue: createPrincessRig('blue'),
  red: createPrincessRig('red'),
};
const cakeMeshes = new Map<number, THREE.Group>();
const hatMeshes = new Map<number, THREE.Group>();
const projMeshes = new Map<number, THREE.Group>();
const ringMeshes = new Map<number, THREE.Mesh>();
const beamMeshes = new Map<number, THREE.Group>();
const powerUpMeshes = new Map<number, THREE.Group>();
const bossMeshes = new Map<number, THREE.Group>();
const mountMeshes = new Map<number, THREE.Group>();

function createPowerUpMesh(kind: string): THREE.Group {
  const g = new THREE.Group();
  const col =
    kind === 'speed' ? 0x00f5d4 : kind === 'shield' ? 0x4cc9f0 : kind === 'fury' ? 0xff595e : kind === 'golden_cake' ? 0xffd166 : 0xc77dff;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.65, 0.92, 18),
    new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  g.add(ring);

  const core = new THREE.Mesh(
    kind === 'golden_cake' ? new THREE.CylinderGeometry(0.55, 0.55, 0.5, 6) : new THREE.OctahedronGeometry(0.52, 0),
    new THREE.MeshToonMaterial({ color: col, emissive: col, emissiveIntensity: 0.55 })
  );
  core.position.y = 1.05;
  core.castShadow = true;
  g.add(core);
  return g;
}

function createBossMesh(kind: 'golem' | 'ufo', team: Team): THREE.Group {
  const g = new THREE.Group();
  const tCol = TEAM_COLORS[team].primary;
  if (kind === 'ufo') {
    const saucer = new THREE.Mesh(
      new THREE.CylinderGeometry(1.9, 3.3, 0.85, 16),
      new THREE.MeshToonMaterial({ color: 0xcbd5e1 })
    );
    saucer.castShadow = true;
    g.add(saucer);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshToonMaterial({ color: 0x00f5d4, emissive: 0x00bbf9, emissiveIntensity: 0.65, transparent: true, opacity: 0.88 })
    );
    dome.position.y = 0.35;
    g.add(dome);
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(2.8, 6.4, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x00f5d4, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
    );
    beam.position.y = -3.4;
    g.add(beam);
  } else {
    // Giant Rampaging Cake Golem Boss!
    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 3.2, 2.4),
      new THREE.MeshToonMaterial({ color: 0xffe194 })
    );
    torso.position.y = 2.6;
    torso.castShadow = true;
    g.add(torso);
    const icing = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.85, 2.6),
      new THREE.MeshToonMaterial({ color: 0xff8fab })
    );
    icing.position.y = 4.25;
    g.add(icing);
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 1.5, 1.8),
      new THREE.MeshToonMaterial({ color: tCol })
    );
    head.position.y = 5.3;
    g.add(head);
    const cherry = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 8, 8),
      new THREE.MeshToonMaterial({ color: 0xe63946, emissive: 0xa11d2b, emissiveIntensity: 0.4 })
    );
    cherry.position.y = 6.35;
    g.add(cherry);
  }
  return g;
}

const entitiesGroup = new THREE.Group();
scene.add(entitiesGroup);
entitiesGroup.add(princessRigs.blue.root, princessRigs.red.root);

// Ambient 3D biome particles drifting gently through the valley (fireflies / snow / sakura petals / embers!)
const AMBIENT_COUNT = 55;
const ambientGroup = new THREE.Group();
scene.add(ambientGroup);
const ambientMat = new THREE.MeshBasicMaterial({
  color: MAP_THEMES[selectedMapId].ambientColor,
  transparent: true,
  opacity: 0.85,
});
const ambientGeo = new THREE.SphereGeometry(0.18, 6, 6);
const ambientSeeds: Array<{ mesh: THREE.Mesh; speedY: number; speedX: number; phase: number }> = [];
for (let i = 0; i < AMBIENT_COUNT; i++) {
  const m = new THREE.Mesh(ambientGeo, ambientMat);
  m.position.set((Math.random() - 0.5) * 90, 1 + Math.random() * 14, (Math.random() - 0.5) * 58);
  ambientGroup.add(m);
  ambientSeeds.push({
    mesh: m,
    speedY: 0.6 + Math.random() * 1.4,
    speedX: (Math.random() - 0.5) * 1.8,
    phase: Math.random() * Math.PI * 2,
  });
}

function getUnitEmotion(u: typeof state.units[number]): FaceEmotion {
  if (!u.alive) return 'ko';
  if (u.y > 0.65 && u.dodgeTimer <= 0) return 'ko';
  if (u.hitFlash > 0 || u.burnTimer > 0) return 'hurt';
  if (u.polymorphTimer > 0) return 'scared';
  if (u.carryingPrincessTeam && state.princesses[u.carryingPrincessTeam].weightTier >= 2) return 'scared';
  if ((u.furyBuffTimer ?? 0) > 0) return 'angry';
  if (u.attackAnim > 0 || u.charging) return 'angry';
  if (u.blocking) return 'smug';
  if (u.healFlash > 0) return 'happy';
  if (u.hp < u.maxHp * 0.35) return 'hurt';
  return 'neutral';
}

function syncUnitRigEntities(): void {
  for (const u of state.units) {
    if (!unitRigs.has(u.id)) {
      const rig = createUnitRig(u.team, u.unitClass, u.isPlayer);
      unitRigs.set(u.id, rig);
      entitiesGroup.add(rig.root);
    }
  }
}
syncUnitRigEntities();

// Ground aim indicator ring for player
const aimCursor = new THREE.Mesh(
  new THREE.RingGeometry(0.42, 0.62, 18),
  new THREE.MeshBasicMaterial({
    color: 0xffe066,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.72,
  })
);
aimCursor.rotation.x = -Math.PI / 2;
aimCursor.position.y = 0.08;
scene.add(aimCursor);

// UI controllers & persistent Settings
const settings: SettingsState = loadSettings();
const overhead = new OverheadUI(overheadEl);
let showHelp = false;
const localPlayers: LocalPlayerConfig[] = createInitialLocalPlayers();

function assignSlotToUnit(cfg: LocalPlayerConfig): void {
  if (!cfg.active) {
    if (cfg.unitId !== null) {
      const old = state.units.find((u) => u.id === cfg.unitId);
      if (old) {
        old.localPlayerSlot = null;
        old.isPlayer = false;
      }
      cfg.unitId = null;
    }
    return;
  }
  const existing = cfg.unitId !== null ? state.units.find((u) => u.id === cfg.unitId && u.team === cfg.team) : null;
  const target = existing ?? state.units.find((u) => u.team === cfg.team && u.localPlayerSlot === null);
  if (!target) return;
  target.localPlayerSlot = cfg.slot;
  target.isPlayer = cfg.slot === 1;
  target.unitClass = cfg.chosenClass;
  target.hasUpgrade = state.teams[cfg.team].hatLevels[cfg.chosenClass] >= 2;
  cfg.unitId = target.id;
  if (cfg.slot === 1) state.playerId = target.id;
  const rig = unitRigs.get(target.id);
  if (rig) {
    (rig.playerRing.material as THREE.MeshBasicMaterial).color.setHex(PLAYER_SLOT_COLORS[cfg.slot].hex);
    (rig.playerRing.material as THREE.MeshBasicMaterial).opacity = 0.92;
  }
}

function syncAllLocalSlots(): void {
  // Reset any stale unit ownership first
  for (const u of state.units) {
    u.localPlayerSlot = null;
    u.isPlayer = false;
  }
  for (const cfg of localPlayers) {
    cfg.unitId = null;
    if (cfg.active) assignSlotToUnit(cfg);
  }
  if (typeof hud !== 'undefined') hud.setLocalPlayers(localPlayers);
}

function resetMatch(startImmediately: boolean): void {
  // Clean old dynamic meshes
  particles.clear();
  for (const [, r] of unitRigs) entitiesGroup.remove(r.root);
  unitRigs.clear();
  for (const [, m] of cakeMeshes) entitiesGroup.remove(m);
  cakeMeshes.clear();
  for (const [, m] of hatMeshes) entitiesGroup.remove(m);
  hatMeshes.clear();
  for (const [, m] of projMeshes) entitiesGroup.remove(m);
  projMeshes.clear();
  for (const [, m] of ringMeshes) entitiesGroup.remove(m);
  ringMeshes.clear();
  for (const [, l] of beamMeshes) entitiesGroup.remove(l);
  beamMeshes.clear();
  for (const [, m] of powerUpMeshes) entitiesGroup.remove(m);
  powerUpMeshes.clear();
  for (const [, m] of bossMeshes) entitiesGroup.remove(m);
  bossMeshes.clear();
  for (const [, m] of mountMeshes) entitiesGroup.remove(m);
  mountMeshes.clear();
  scene.remove(world.group);

  const initScale = selectedMapId === 'meadow' ? 1.0 : 2.2;
  state = createInitialMatchState(initScale, selectedMapId, selectedTeamSize, settings.healthMultiplier ?? 1.0);
  state.mapId = selectedMapId;
  if (selectedMapId === 'cyber' || selectedMapId === 'mars') {
    state.mounts.forEach((m) => (m.kind = 'hoverbike'));
  }
  applyMapLighting(selectedMapId);
  world = buildWorld(
    scene,
    state.resourceNodes,
    state.hatMachines,
    state.structures,
    state.outposts,
    MAP_THEMES[selectedMapId],
    state.mapScale
  );
  syncUnitRigEntities();
  syncAllLocalSlots();

  if (startImmediately) {
    state.phase = 'playing';
    audio.unlock();
    audio.startMusic();
    pushBanner(state, 'RESCUE THE BLUE PRINCESS!', 'blue', 3.4);
  }
}

const hud = new HudUI(hudEl, {
  onStart: () => {
    resetMatch(true);
  },
  onRestart: () => {
    resetMatch(true);
  },
  onToggleMute: () => {
    audio.unlock();
    audio.setMuted(!audio.isMuted());
  },
  onToggleHelp: () => {
    showHelp = !showHelp;
    hud.setShowHelp(showHelp);
  },
  onTogglePause: () => {
    state.paused = !state.paused;
  },
  onQuitToTitle: () => {
    state.paused = false;
    resetMatch(false);
  },
  onSelectMap: (mapId: MapId) => {
    selectedMapId = mapId;
    hud.setActiveMap(mapId);
    resetMatch(false);
  },
  onSelectTeamSize: (size: number) => {
    selectedTeamSize = size;
    hud.setActiveTeamSize(size);
    resetMatch(false);
  },
  onExportCakeGLB: () => {
    exportObjectToGLB(createCakeMesh(), 'royal-cake-slice.glb');
  },
  onToggleSlot: (slot) => {
    const cfg = localPlayers.find((p) => p.slot === slot);
    if (!cfg || slot === 1) return;
    cfg.active = !cfg.active;
    assignSlotToUnit(cfg);
    hud.setLocalPlayers(localPlayers);
  },
  onCycleSlotTeam: (slot) => {
    const cfg = localPlayers.find((p) => p.slot === slot);
    if (!cfg) return;
    cfg.team = cfg.team === 'blue' ? 'red' : 'blue';
    if (cfg.active && state.phase === 'playing') {
      const old = cfg.unitId !== null ? state.units.find((u) => u.id === cfg.unitId) : null;
      if (old) {
        old.localPlayerSlot = null;
        old.isPlayer = false;
      }
      cfg.unitId = null;
      assignSlotToUnit(cfg);
    }
    hud.setLocalPlayers(localPlayers);
  },
  onCycleSlotClass: (slot) => {
    const cfg = localPlayers.find((p) => p.slot === slot);
    if (!cfg) return;
    cfg.chosenClass = cycleClass(cfg.chosenClass, 1);
    hud.setLocalPlayers(localPlayers);
  },
  onSelectRespawnClass: (hatClass: HatClass) => {
    const p1 = state.units.find((u) => u.id === state.playerId);
    if (p1) {
      p1.pendingRespawnClass = hatClass;
      localPlayers[0].chosenClass = hatClass;
      audio.hatPop();
    }
  },
  onSettingsChange: (patch: Partial<SettingsState>) => {
    Object.assign(settings, patch);
    saveSettings(settings);
    audio.setVolumes(settings.masterVolume, settings.musicVolume, settings.sfxVolume);
    audio.setProfanityEnabled(settings.profanityEnabled !== false);
    ambientGroup.visible = settings.ambientParticles;
  },
});
hud.setSettings(settings);
ambientGroup.visible = settings.ambientParticles;
syncAllLocalSlots();

// Input state
const keys = new Set<string>();
const pointerNDC = new THREE.Vector2(0, 0);
const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const aimWorld = new THREE.Vector3(0, 0, 0);

let mouseLeftDown = false;
let mouseLeftJustPressed = false;
let mouseLeftJustReleased = false;
let mouseRightDown = false;
let mouseRightJustPressed = false;
let interactJustPressed = false;
let dodgeJustPressed = false;
let abilityJustPressed = false;
let p2AttackJustPressed = false;
let p2AttackJustReleased = false;
let p2AttackDown = false;
let p2InteractJustPressed = false;
let p2DodgeJustPressed = false;
let p2AbilityJustPressed = false;

window.addEventListener('keydown', (e) => {
  const code = e.code;
  keys.add(code);
  if (state.phase === 'playing') {
    if (code === 'KeyE') interactJustPressed = true;
    if (code === 'KeyF') abilityJustPressed = true;
    // Human Catapult Launch! Press G near any built friendly catapult to FLING YOURSELF across the map!
    if (code === 'KeyG') {
      const p1 = state.units.find((u) => u.id === state.playerId && u.alive);
      if (p1) {
        const cat = state.structures.find((s) => s.kind === 'catapult' && s.team === p1.team && s.built && Math.hypot(s.x - p1.x, s.z - p1.z) < 4.5);
        if (cat) {
          const dir = p1.team === 'blue' ? 1 : -1;
          p1.vx = dir * 32;
          p1.vy = 16.5;
          p1.vz = (Math.random() - 0.5) * 8;
          p1.dodgeTimer = 1.25;
          cat.shakeTimer = 0.4;
          audio.catapultFire();
          particles.smokePuff(cat.x, 1.8, cat.z, 0xffffff, 8, 1.8);
          state.speechBubbles.push({
            id: state.nextId++,
            unitId: p1.id,
            text: 'WOOOOOAHH! HUMAN CANNONBALL! 🚀',
            timer: 2.2,
            maxTimer: 2.2,
            color: '#ffd166',
          });
        }
      }
    }
    // Quick-swap class on death with 1–5 keys!
    if (['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].includes(code)) {
      const idx = Number(code.replace('Digit', '')) - 1;
      const hc = HAT_CLASSES[idx];
      const p1 = state.units.find((u) => u.id === state.playerId);
      if (p1 && hc) {
        p1.pendingRespawnClass = hc;
        localPlayers[0].chosenClass = hc;
        audio.hatPop();
      }
    }
    // P2 Keyboard Controls (Arrows + Enter / Comma / RightShift / Period)
    if (code === 'Enter' || code === 'Period') {
      if (!p2AttackDown) p2AttackJustPressed = true;
      p2AttackDown = true;
    }
    if (code === 'Comma') p2InteractJustPressed = true;
    if (code === 'Slash') p2DodgeJustPressed = true;
    if (code === 'ShiftRight') p2AbilityJustPressed = true;
    if (code === 'Space') {
      e.preventDefault();
      dodgeJustPressed = true;
    }
    if (code === 'KeyQ' || code === 'Tab') {
      e.preventDefault();
      const player = state.units.find((u) => u.id === state.playerId);
      if (player && player.hasUpgrade) {
        player.useSecondary = !player.useSecondary;
        audio.playTone(player.useSecondary ? 660 : 440, player.useSecondary ? 880 : 380, 0.09, 'triangle', 0.18);
      }
    }
    if (code === 'KeyP' || code === 'Escape') {
      state.paused = !state.paused;
    }
    if (code === 'KeyM') {
      audio.setMuted(!audio.isMuted());
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
  if (e.code === 'Enter' || e.code === 'Period') {
    if (p2AttackDown) p2AttackJustReleased = true;
    p2AttackDown = false;
  }
});

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
});

canvas.addEventListener('mousedown', (e) => {
  audio.unlock();
  if (e.button === 0) {
    mouseLeftDown = true;
    mouseLeftJustPressed = true;
  } else if (e.button === 2) {
    mouseRightDown = true;
    mouseRightJustPressed = true;
  }
});

window.addEventListener('mouseup', (e) => {
  if (e.button === 0) {
    if (mouseLeftDown) mouseLeftJustReleased = true;
    mouseLeftDown = false;
  } else if (e.button === 2) {
    mouseRightDown = false;
  }
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Track true frame-to-frame movement per unit so EVERY bot has lively bouncy walk/run animations!
const lastUnitPos = new Map<number, { x: number; z: number }>();

window.addEventListener('pointerdown', () => audio.unlock(), { passive: true });
window.addEventListener('keydown', () => audio.unlock(), { passive: true });
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.phase === 'playing') {
    state.paused = true;
  }
});

// Sync visual meshes to match simulation state
function syncVisuals(dt: number): void {
  const t = state.elapsed;

  // Scroll sparkling river water
  world.waterTexture.offset.y -= dt * 0.42;

  // Flutter castle & outpost flags
  for (const f of world.flags) {
    f.mesh.rotation.y = f.baseRotY + Math.sin(t * 4.2 + f.phase) * 0.22;
  }

  // Flicker courtyard torch flames
  for (const fl of world.flames) {
    const s = fl.baseScale * (0.86 + Math.sin(t * 14 + fl.phase) * 0.16);
    fl.mesh.scale.set(0.95 + Math.cos(t * 11 + fl.phase) * 0.08, s * 1.15, 0.95);
    fl.mesh.rotation.z = Math.sin(t * 9 + fl.phase) * 0.12;
  }

  // Gently bob river lily pads
  for (const lp of world.lilyPads) {
    lp.mesh.position.y = lp.baseY + Math.sin(t * 2.1 + lp.phase) * 0.03;
    lp.mesh.rotation.y += dt * 0.08;
  }

  // Drift fluffy storybook clouds along the sky horizon
  for (const cl of world.clouds) {
    cl.mesh.position.x += cl.speed * dt;
    if (cl.mesh.position.x > 74) cl.mesh.position.x = -74;
  }

  // Animate Moving Basalt Ferry Platforms (Caldera Crucible!)
  for (const mp of world.movingPlatforms) {
    const off = Math.sin(t * mp.speed + mp.phase) * mp.range;
    if (mp.axis === 'x') mp.mesh.position.x = mp.baseX + off;
    else mp.mesh.position.z = mp.baseZ + off;
  }

  // Animate Timed Ice Floodgates sliding open/closed (Glacier Lock!)
  for (const tg of world.timedGates) {
    const cycle = (t % tg.periodSec) / tg.periodSec;
    const open = cycle > 0.5;
    const targetY = open ? -3.4 : tg.baseY;
    tg.mesh.position.y += (targetY - tg.mesh.position.y) * Math.min(1, dt * 4);
  }

  // Animate ambient biome particles (snow falls, embers rise, fireflies bob, petals drift!)
  const fxKind = MAP_THEMES[selectedMapId].ambientFx;
  for (const ap of ambientSeeds) {
    if (fxKind === 'snow' || fxKind === 'petal') {
      ap.mesh.position.y -= ap.speedY * dt * (fxKind === 'petal' ? 0.8 : 1.15);
      ap.mesh.position.x += (Math.sin(t * 1.4 + ap.phase) * 0.9 + ap.speedX * 0.4) * dt;
      if (ap.mesh.position.y < 0.2) ap.mesh.position.y = 14 + Math.random() * 4;
    } else if (fxKind === 'ember') {
      ap.mesh.position.y += ap.speedY * dt * 1.25;
      ap.mesh.position.x += Math.sin(t * 2.5 + ap.phase) * 0.6 * dt;
      if (ap.mesh.position.y > 16) ap.mesh.position.y = 0.5 + Math.random() * 2;
    } else {
      ap.mesh.position.y += Math.sin(t * 2.4 + ap.phase) * 0.7 * dt;
      ap.mesh.position.x += Math.cos(t * 1.1 + ap.phase) * 0.6 * dt;
    }
    const pulse = 0.72 + Math.sin(t * 4.5 + ap.phase) * 0.35;
    ap.mesh.scale.setScalar(fxKind === 'petal' ? pulse * 1.1 : pulse * 0.85);
  }

  // Hat Machines
  for (const hm of state.hatMachines) {
    const v = world.hatMachineMeshes.get(hm.id);
    if (!v) continue;
    v.badge.rotation.y += dt * 1.9;
    v.badge.position.y = 1.65 + Math.sin(t * 3 + hm.pulseTimer) * 0.14;
    const upgraded = hm.level >= 2;
    v.crown.visible = upgraded;
    v.star.visible = upgraded;
    if (upgraded) {
      v.star.rotation.y -= dt * 2.5;
      v.star.position.y = 2.55 + Math.sin(t * 4 + hm.pulseTimer) * 0.1;
    }
  }

  // Resource nodes — dramatic timber topple, crumble & bouncy regen pop-in!
  for (const node of state.resourceNodes) {
    const v = world.resourceMeshes.get(node.id);
    if (!v) continue;
    if (node.kind === 'wood') {
      if (node.depleted) {
        // Tree TIMBER topple sideways (0 → 1.48 rad) & sink gently into stump!
        v.full.rotation.z += (1.48 - v.full.rotation.z) * Math.min(1, dt * 6.5);
        v.full.scale.y += (0.01 - v.full.scale.y) * Math.min(1, dt * 2.8);
        v.full.visible = v.full.scale.y > 0.08;
      } else {
        // Bouncy regrowth pop-in + snappy chop wobble!
        v.full.visible = true;
        v.full.rotation.z += (0 - v.full.rotation.z) * Math.min(1, dt * 8);
        v.full.scale.x += (1 - v.full.scale.x) * Math.min(1, dt * 8);
        v.full.scale.y += (1 - v.full.scale.y) * Math.min(1, dt * 8);
        v.full.scale.z += (1 - v.full.scale.z) * Math.min(1, dt * 8);
      }
      if (node.shakeTimer > 0 && !node.depleted) {
        v.group.rotation.z = Math.sin(t * 52) * 0.22;
        v.full.scale.set(1.09, 0.92, 1.09);
      } else {
        v.group.rotation.z = 0;
      }
    } else {
      // Ore rock crumble on deplete + bouncy regen + pickaxe jitter!
      if (node.depleted) {
        v.full.scale.y += (0.01 - v.full.scale.y) * Math.min(1, dt * 7);
        v.full.scale.x += (0.2 - v.full.scale.x) * Math.min(1, dt * 7);
        v.full.scale.z += (0.2 - v.full.scale.z) * Math.min(1, dt * 7);
        v.full.visible = v.full.scale.y > 0.06;
      } else {
        v.full.visible = true;
        v.full.scale.x += (1 - v.full.scale.x) * Math.min(1, dt * 8);
        v.full.scale.y += (1 - v.full.scale.y) * Math.min(1, dt * 8);
        v.full.scale.z += (1 - v.full.scale.z) * Math.min(1, dt * 8);
      }
      if (node.shakeTimer > 0 && !node.depleted) {
        v.group.position.x = node.x + Math.sin(t * 62) * 0.14;
        v.full.scale.set(1.12, 0.88, 1.12);
      } else {
        v.group.position.x = node.x;
      }
    }
  }

  // Structures — smooth elastic build, sink/collapse destruction & damage wobble!
  for (const st of state.structures) {
    const v = world.structureMeshes.get(st.id);
    if (!v) continue;
    const progress = st.built ? 1 : Math.max(0, st.buildProgress ?? 0);
    if (st.built) {
      v.built.visible = true;
      v.ghost.visible = false;
      v.built.scale.x += (1 - v.built.scale.x) * Math.min(1, dt * 9);
      v.built.scale.y += (1 - v.built.scale.y) * Math.min(1, dt * 9);
      v.built.scale.z += (1 - v.built.scale.z) * Math.min(1, dt * 9);
      v.built.position.y += (0 - v.built.position.y) * Math.min(1, dt * 9);
      v.built.rotation.z += (0 - v.built.rotation.z) * Math.min(1, dt * 9);
      v.built.rotation.x += (0 - v.built.rotation.x) * Math.min(1, dt * 9);
    } else if (progress > 0.05) {
      // Rising construction progress animation!
      v.built.visible = true;
      v.ghost.visible = true;
      v.built.scale.set(1, Math.max(0.15, progress), 1);
      v.built.position.y = (progress - 1) * 1.4;
      v.built.rotation.z = Math.sin(t * 14) * 0.03 * (1 - progress);
    } else {
      // Crumbling / sinking collapse when destroyed!
      v.ghost.visible = true;
      if (st.kind === 'bridge') {
        v.built.position.y += (-1.8 - v.built.position.y) * Math.min(1, dt * 5.5);
        v.built.rotation.x += (0.38 - v.built.rotation.x) * Math.min(1, dt * 5.5);
      } else {
        v.built.scale.y += (0.01 - v.built.scale.y) * Math.min(1, dt * 6.5);
        v.built.rotation.z += (0.45 - v.built.rotation.z) * Math.min(1, dt * 5.5);
      }
      v.built.visible = v.built.scale.y > 0.06 && v.built.position.y > -1.65;
    }

    if (st.shakeTimer > 0) {
      v.group.position.x = st.x + Math.sin(t * 60) * 0.18;
      if (st.built) v.built.rotation.z = Math.sin(t * 48) * 0.06;
    } else {
      v.group.position.x = st.x;
    }
    if (v.arm) {
      const targetRot = st.cooldown > 5.2 ? (st.team === 'blue' ? -1.1 : 1.1) : 0;
      v.arm.rotation.z += (targetRot - v.arm.rotation.z) * Math.min(1, dt * 12);
    }
  }

  // Outposts
  for (const op of state.outposts) {
    const v = world.outpostMeshes.get(op.id);
    if (!v) continue;
    const col = op.owner === 'blue' ? TEAM_COLORS.blue.primary : op.owner === 'red' ? TEAM_COLORS.red.primary : 0xe2e8f0;
    v.mat.color.setHex(col);
    (v.flag.material as THREE.MeshToonMaterial).color.setHex(col);
    v.flag.position.y = 1.4 + op.bannerHeight * 3.1;
  }

  // Throne ring pulse
  for (const team of ['blue', 'red'] as Team[]) {
    const holding = state.princesses[team].onOwnThrone;
    const tr = world.throneRings[team];
    const pulse = holding ? 0.92 + Math.sin(t * 10) * 0.08 : 0.72 + Math.sin(t * 2.5) * 0.12;
    tr.mat.opacity = pulse;
    tr.mat.color.setHex(holding ? 0x80ffdb : 0xffd166);
  }

  // Sync Units
  for (const u of state.units) {
    const rig = unitRigs.get(u.id);
    if (!rig) continue;
    rig.root.visible = u.alive;
    if (!u.alive) {
      const oldBeam = beamMeshes.get(u.id);
      if (oldBeam) oldBeam.visible = false;
      continue;
    }

    updateUnitRigClass(rig, u.team, u.unitClass, u.hasUpgrade);

    // Measure REAL displacement speed (fixes stiff AI bot legs/arms!)
    const prev = lastUnitPos.get(u.id);
    const frameDist = prev ? Math.hypot(u.x - prev.x, u.z - prev.z) : 0;
    const realSpeed = dt > 0.001 ? frameDist / dt : 0;
    lastUnitPos.set(u.id, { x: u.x, z: u.z });
    const moving = realSpeed > 0.55;
    const runFactor = Math.min(1.25, realSpeed / 8.0);

    // Expressive bouncy Fat Princess scamper hop + mounted saddle elevation!
    const mounted = !!u.mountId;
    const hopY = moving && u.y <= 0.05 && !mounted ? Math.abs(Math.sin(u.walkPhase)) * 0.24 * runFactor : 0;
    rig.root.position.set(u.x, u.y + hopY + (mounted ? 1.15 : 0), u.z);

    // Exaggerated slapstick airborne tumble when launched upward!
    if (u.y > 0.35 && u.dodgeTimer <= 0) {
      rig.bodyPivot.rotation.x = Math.sin(t * 16 + u.id) * 0.48;
      rig.bodyPivot.rotation.z = Math.cos(t * 14 + u.id) * 0.36;
    } else if (moving) {
      rig.bodyPivot.rotation.x = 0.22 * runFactor;
      rig.bodyPivot.rotation.z = Math.sin(u.walkPhase) * 0.14 * runFactor;
    } else {
      rig.bodyPivot.rotation.x *= 0.72;
      rig.bodyPivot.rotation.z *= 0.72;
    }
    rig.bodyPivot.rotation.y = u.facing;

    // Squash & stretch + lively idle breathing + hilarious chicken polymorph shrink + GIANT POTION mode!
    const breathe = Math.sin(t * 3.8 + u.id * 0.7) * 0.032;
    const runSquash = moving ? Math.cos(u.walkPhase * 2) * 0.055 * runFactor : 0;
    const sq = u.squash + breathe + runSquash;
    const inv = 1 / Math.sqrt(Math.max(0.45, sq));
    if (u.polymorphTimer > 0) {
      const hop = 1 + Math.abs(Math.sin(t * 18 + u.id)) * 0.28;
      rig.bodyPivot.scale.set(0.56 * inv, 0.56 * sq * hop, 0.56 * inv);
    } else if ((u.furyBuffTimer ?? 0) > 0) {
      // Giant Potion! Tower over the battlefield with fierce brows!
      rig.bodyPivot.scale.set(1.72 * inv, 1.72 * sq, 1.72 * inv);
    } else {
      rig.bodyPivot.scale.set(inv, sq, inv);
    }

    // Live facial emotion texture update!
    const emo = getUnitEmotion(u);
    if (rig.currentEmotion !== emo) {
      rig.currentEmotion = emo;
      rig.faceMat.map = getFaceTexture(emo, false);
      rig.faceMat.needsUpdate = true;
    }

    // Smooth grounded head posture (no bobble-head!) keeping the 1.25x head anchored cleanly at y=1.68!
    const targetHeadZ = moving ? -Math.sin(u.walkPhase) * 0.032 : Math.sin(t * 1.6 + u.id) * 0.015;
    rig.head.rotation.z += (targetHeadZ - rig.head.rotation.z) * Math.min(1, dt * 10);
    const targetHeadY = 1.68 + (moving ? Math.abs(Math.sin(u.walkPhase)) * 0.035 : 0);
    rig.head.position.y += (targetHeadY - rig.head.position.y) * Math.min(1, dt * 12);

    // Expressive body posture: forward sprint lean, recoil when hurt, gentle idle breathing!
    const targetLeanX = u.hitFlash > 0 ? -0.22 : u.attackAnim > 0 ? 0.18 : moving ? 0.14 * runFactor : Math.sin(t * 2.2 + u.id) * 0.02;
    rig.bodyPivot.rotation.x += (targetLeanX - rig.bodyPivot.rotation.x) * Math.min(1, dt * 12);

    // Smooth athletic leg stride & gentle flowing cape motion!
    rig.capeMesh.rotation.x = 0.2 + (moving ? 0.34 * runFactor + Math.abs(Math.sin(u.walkPhase)) * 0.2 : Math.sin(t * 2.4 + u.id) * 0.05);
    const swing = Math.sin(u.walkPhase) * (moving ? 0.92 * Math.max(0.5, runFactor) : 0.03);
    rig.leftLeg.rotation.x += (swing - rig.leftLeg.rotation.x) * Math.min(1, dt * 14);
    rig.rightLeg.rotation.x += (-swing - rig.rightLeg.rotation.x) * Math.min(1, dt * 14);

    if (u.attackAnim > 0) {
      const p = 1 - u.attackAnim / 0.26;
      if (u.attackType === 'spin') {
        rig.bodyPivot.rotation.y = u.facing + p * Math.PI * 2;
        rig.bodyPivot.rotation.x = 0.24;
        rig.rightArm.rotation.x = 1.35;
        rig.rightArm.rotation.z = 0.55;
      } else if (u.unitClass === 'mage' || u.unitClass === 'priest') {
        // 3-beat cast: Raise back (-Z) -> Thrust forward (+Z) -> Settle
        const thrust = p < 0.3 ? -1.45 * (p / 0.3) : p < 0.6 ? -1.45 + ((p - 0.3) / 0.3) * 2.65 : 1.2 * (1 - (p - 0.6) / 0.4);
        rig.rightArm.rotation.x = thrust;
        rig.leftArm.rotation.x = -0.6 * Math.sin(p * Math.PI);
        rig.bodyPivot.rotation.x = p > 0.3 && p < 0.65 ? 0.22 : -0.1;
      } else if (u.unitClass === 'ranger') {
        // 3-beat bow shot: Draw back -> Snap recoil -> Settle
        const snap = p < 0.35 ? -0.45 : Math.sin(((p - 0.35) / 0.65) * Math.PI) * 0.55;
        rig.rightArm.rotation.x = 1.25 - snap;
        rig.leftArm.rotation.x = 1.15;
        rig.bodyPivot.rotation.x = p > 0.35 && p < 0.6 ? -0.16 : 0.12;
      } else {
        // FIXED FORWARD (+Z) 3-beat melee slash / hammer slam!
        // Wind-up behind head (-1.9) -> EXAGGERATED FORWARD IMPACT (+1.45) -> Hold follow-through -> Recover
        let armX = 0;
        if (p < 0.28) {
          armX = -1.95 * (p / 0.28);
          rig.bodyPivot.rotation.x = -0.22 * (p / 0.28);
        } else if (p < 0.54) {
          const t2 = (p - 0.28) / 0.26;
          armX = -1.95 + t2 * 3.4; // Sweeps dramatically FORWARD to +1.45!
          rig.bodyPivot.rotation.x = -0.22 + t2 * 0.52;
        } else {
          const t3 = (p - 0.54) / 0.46;
          armX = 1.45 * (1 - t3);
          rig.bodyPivot.rotation.x = 0.3 * (1 - t3);
        }
        rig.rightArm.rotation.x = armX;
        rig.rightArm.rotation.z = u.unitClass === 'warrior' ? Math.sin(p * Math.PI) * 0.48 : 0;
      }
    } else if (u.unitClass === 'priest' && u.beamTimer > 0) {
      // Hold staff proudly raised forward while channeling glowing heal/drain beam!
      rig.rightArm.rotation.x = 1.48 + Math.sin(t * 28 + u.id) * 0.1;
      rig.rightArm.rotation.z = 0.08;
      rig.leftArm.rotation.x = 0.65;
      rig.bodyPivot.rotation.x = 0.1;
    } else if (u.blocking) {
      rig.leftArm.rotation.x = 1.25;
      rig.rightArm.rotation.x = 0.45;
      rig.rightArm.rotation.z = 0;
    } else if (u.carryingPrincessTeam || u.carryingCakeId !== null) {
      const w = Math.sin(t * 10 + u.id) * 0.14;
      rig.leftArm.rotation.x = 1.95 + w;
      rig.rightArm.rotation.x = 1.95 - w;
      rig.rightArm.rotation.z = 0;
    } else {
      rig.leftArm.rotation.x = -swing * 0.88;
      rig.rightArm.rotation.x = swing * 0.88 - (u.charging ? 1.55 + Math.sin(t * 28) * 0.1 : 0);
      rig.rightArm.rotation.z = moving ? -0.18 : 0;
    }

    // Juicy cartoon squash-and-stretch on hits & snappy attack bursts + weapon scale pop!
    if (u.hitFlash > 0) {
      rig.bodyPivot.scale.set(1.26, 0.78, 1.26);
      rig.weaponAnchor.scale.setScalar(1.0);
    } else if (u.attackAnim > 0.08) {
      rig.bodyPivot.scale.set(0.92, 1.12, 1.08);
      rig.weaponAnchor.scale.setScalar(1.36);
    } else if (u.charging && u.chargeRatio > 0.1) {
      rig.bodyPivot.scale.set(1, 1, 1);
      rig.weaponAnchor.scale.setScalar(1.0 + u.chargeRatio * 0.42);
    } else {
      rig.bodyPivot.scale.set(1, 1, 1);
      rig.weaponAnchor.scale.setScalar(1.0);
    }

    // Charge ring glow & dramatic power-up aura!
    const chargeMat = rig.chargeGlow.material as THREE.MeshBasicMaterial;
    if (u.charging && u.chargeRatio > 0.04) {
      const pulseC = 1 + Math.sin(t * 28 + u.id) * 0.16;
      chargeMat.opacity = 0.38 + u.chargeRatio * 0.62;
      chargeMat.color.setHex(u.chargeRatio >= 0.92 ? 0xffffff : u.chargeRatio > 0.55 ? 0xff9f1c : 0xffe066);
      rig.chargeGlow.scale.setScalar((0.9 + u.chargeRatio * 1.1) * pulseC);
      // Shiver slightly with raw power as charge builds!
      rig.bodyPivot.position.x = Math.sin(t * 58 + u.id) * 0.055 * u.chargeRatio;
    } else {
      chargeMat.opacity = 0;
      rig.chargeGlow.scale.setScalar(0.85);
      rig.bodyPivot.position.x = 0;
    }

    // Hit / Heal / Ice tint flashes
    for (const mat of rig.flashMaterials) {
      const base = rig.baseColors.get(mat) ?? 0xffffff;
      if (u.hitFlash > 0) mat.color.setHex(0xffffff);
      else if (u.healFlash > 0) mat.color.setHex(0x80ffdb);
      else if (u.slowTimer > 0) mat.color.setHex(0x90e0ef);
      else mat.color.setHex(base);
    }

    // Distinct Animated Priest Beams:
    // - HEAL: smooth glowing cyan+gold energy tube with 3 traveling golden halo beads (Priest → Ally)
    // - DRAIN: crackling jagged 3D lightning bolt + 3 dark violet siphon orbs pulled BACKWARDS (Enemy → Priest)!
    if (u.beamTimer > 0 && u.beamTargetId !== null) {
      const tgt = state.units.find((x) => x.id === u.beamTargetId);
      if (tgt && tgt.alive) {
        let beamGrp = beamMeshes.get(u.id);
        if (!beamGrp) {
          beamGrp = new THREE.Group();
          const outer = new THREE.Mesh(
            new THREE.CylinderGeometry(0.38, 0.38, 1, 10, 1, true),
            new THREE.MeshBasicMaterial({ color: 0x00f5d4, transparent: true, opacity: 0.52, depthWrite: false })
          );
          const core = new THREE.Mesh(
            new THREE.CylinderGeometry(0.16, 0.16, 1, 8, 1, true),
            new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.95, depthWrite: false })
          );
          const endOrb = new THREE.Mesh(
            new THREE.SphereGeometry(0.55, 10, 10),
            new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88, depthWrite: false })
          );
          const startOrb = new THREE.Mesh(
            new THREE.SphereGeometry(0.36, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false })
          );
          // 3 traveling directional energy beads/rings (indices 4, 5, 6)
          const beads = [0, 1, 2].map(() =>
            new THREE.Mesh(
              new THREE.TorusGeometry(0.34, 0.08, 6, 12),
              new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.95, depthWrite: false })
            )
          );
          // Crackling lightning zigzag line (index 7) for DRAIN mode
          const boltGeo = new THREE.BufferGeometry().setFromPoints(
            Array.from({ length: 9 }, () => new THREE.Vector3())
          );
          const bolt = new THREE.Line(
            boltGeo,
            new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.98 })
          );
          beamGrp.add(outer, core, endOrb, startOrb, ...beads, bolt);
          beamMeshes.set(u.id, beamGrp);
          entitiesGroup.add(beamGrp);
        }
        beamGrp.visible = true;
        const start = new THREE.Vector3(u.x, u.y + 1.65, u.z);
        const end = new THREE.Vector3(tgt.x, tgt.y + 1.35, tgt.z);
        const diff = end.clone().sub(start);
        const len = Math.max(0.1, diff.length());
        beamGrp.position.copy(start).addScaledVector(diff, 0.5);
        beamGrp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize());

        const isDrain = u.beamKind === 'drain';
        const pulse = isDrain
          ? 0.9 + Math.abs(Math.sin(state.elapsed * 48 + u.id)) * 0.45
          : 1.0 + Math.sin(state.elapsed * 18 + u.id) * 0.22;
        const outer = beamGrp.children[0] as THREE.Mesh;
        const core = beamGrp.children[1] as THREE.Mesh;
        const endOrb = beamGrp.children[2] as THREE.Mesh;
        const startOrb = beamGrp.children[3] as THREE.Mesh;
        outer.scale.set(isDrain ? pulse * 0.72 : pulse, len, isDrain ? pulse * 0.72 : pulse);
        core.scale.set(isDrain ? pulse * 0.55 : pulse * 0.92, len, isDrain ? pulse * 0.55 : pulse * 0.92);
        endOrb.position.set(0, len * 0.5, 0);
        endOrb.scale.setScalar(0.85 + Math.sin(state.elapsed * (isDrain ? 46 : 16)) * 0.26);
        startOrb.position.set(0, -len * 0.5, 0);
        startOrb.scale.setScalar(0.88 + Math.cos(state.elapsed * 22) * 0.2);

        (outer.material as THREE.MeshBasicMaterial).color.setHex(isDrain ? 0xff1e56 : 0x00f5d4);
        (core.material as THREE.MeshBasicMaterial).color.setHex(isDrain ? 0xb5179e : 0xffe066);
        (endOrb.material as THREE.MeshBasicMaterial).color.setHex(isDrain ? 0xff1e56 : 0x80ffdb);
        (startOrb.material as THREE.MeshBasicMaterial).color.setHex(isDrain ? 0xd07bff : 0xffe066);

        // Animate 3 traveling rings/beads:
        // HEAL flows UP (+Y: Priest → Ally); DRAIN siphons DOWN (-Y: Enemy → Priest)!
        for (let b = 0; b < 3; b++) {
          const bead = beamGrp.children[4 + b] as THREE.Mesh;
          const phase = ((state.elapsed * (isDrain ? 2.8 : 1.7) + b / 3) % 1);
          const dirT = isDrain ? 1 - phase : phase;
          bead.position.set(0, (dirT - 0.5) * len, 0);
          bead.rotation.x = Math.PI / 2;
          const s = isDrain ? 0.75 + (1 - phase) * 0.55 : 0.8 + Math.sin(phase * Math.PI) * 0.5;
          bead.scale.setScalar(s);
          (bead.material as THREE.MeshBasicMaterial).color.setHex(isDrain ? 0xd07bff : 0xffe066);
        }

        // Crackling jagged lightning bolt visible ONLY on Drain beams!
        const bolt = beamGrp.children[7] as THREE.Line;
        bolt.visible = isDrain;
        if (isDrain) {
          const pos = bolt.geometry.attributes.position as THREE.BufferAttribute;
          for (let k = 0; k < 9; k++) {
            const frac = k / 8;
            const edge = k === 0 || k === 8 ? 0 : 1;
            const jit = 0.58 * edge;
            pos.setXYZ(
              k,
              (Math.sin(state.elapsed * 65 + k * 7.3 + u.id) * jit),
              (frac - 0.5) * len,
              (Math.cos(state.elapsed * 71 + k * 5.1 + u.id) * jit)
            );
          }
          pos.needsUpdate = true;
        }
      } else {
        const grp = beamMeshes.get(u.id);
        if (grp) grp.visible = false;
      }
    } else {
      const grp = beamMeshes.get(u.id);
      if (grp) grp.visible = false;
    }
  }

  // Sync Princesses (dynamic weight tier scaling!)
  for (const team of ['blue', 'red'] as Team[]) {
    const p = state.princesses[team];
    const rig = princessRigs[team];
    const tierInfo = WEIGHT_TIERS[p.weightTier];

    rig.root.position.set(p.x, p.y, p.z);
    const bounce = p.eatAnim > 0 ? 1 + Math.sin(p.eatAnim * 24) * 0.16 : 1 + Math.sin(p.bobPhase) * 0.04;
    rig.skirt.scale.set(tierInfo.scaleXZ * bounce, tierInfo.scaleY, tierInfo.scaleXZ * bounce);
    rig.torso.scale.set(1 + (tierInfo.scaleXZ - 1) * 0.65, 1 + (tierInfo.scaleY - 1) * 0.5, 1 + (tierInfo.scaleXZ - 1) * 0.65);
    const cheekBoost = 1 + p.weightTier * 0.22;
    rig.cheeks.forEach((c) => c.scale.set(1.2 * cheekBoost, 0.78 * cheekBoost, 0.45));
    // Live Princess emotional expression!
    const pEmo: FaceEmotion =
      p.eatAnim > 0
        ? 'eating'
        : p.onOwnThrone
          ? 'happy'
          : p.carrierIds.length > 0
            ? 'scared'
            : 'neutral';
    if (rig.currentEmotion !== pEmo) {
      rig.currentEmotion = pEmo;
      rig.faceMat.map = getFaceTexture(pEmo, true);
      rig.faceMat.needsUpdate = true;
    }
    rig.cape.rotation.x = 0.28 + (p.carrierIds.length > 0 ? Math.abs(Math.sin(t * 10)) * 0.35 : Math.sin(t * 2.5) * 0.06);

    rig.leftArm.position.x = -0.62 - (tierInfo.scaleXZ - 1) * 0.3;
    rig.rightArm.position.x = 0.62 + (tierInfo.scaleXZ - 1) * 0.3;
    // Expressive frantic waving when carried, happy bounce on throne!
    if (p.carrierIds.length > 0) {
      rig.leftArm.rotation.z = 0.9 + Math.sin(t * 14) * 0.45;
      rig.rightArm.rotation.z = -0.9 - Math.sin(t * 14) * 0.45;
      rig.crown.rotation.z = Math.sin(t * 10) * 0.22;
      if (Math.random() < 0.16) {
        particles.burst(p.x, p.y + 1.6, p.z, team === 'blue' ? 0x72b7ff : 0xff8fab, 1, {
          speed: 2.2,
          up: 3.5,
          gravity: 3,
        });
      }
    } else if (p.onOwnThrone) {
      rig.leftArm.rotation.z = 0.4 + Math.sin(t * 6) * 0.25;
      rig.rightArm.rotation.z = -0.4 - Math.sin(t * 6) * 0.25;
      rig.crown.rotation.z = Math.sin(t * 4) * 0.1;
      if (Math.random() < 0.08) particles.burst(p.x, p.y + 2.8, p.z, 0xffd166, 1, { speed: 2, up: 4, gravity: 3 });
    } else {
      rig.leftArm.rotation.z = 0.5;
      rig.rightArm.rotation.z = -0.5;
      rig.crown.rotation.z = 0;
    }
    rig.glowRing.scale.setScalar(0.95 + (tierInfo.scaleXZ - 1) * 0.45 + Math.sin(t * 3.5) * 0.06);
  }

  // Sync Cake Slices
  const liveCakeIds = new Set<number>();
  for (const c of state.cakeSlices) {
    liveCakeIds.add(c.id);
    let mesh = cakeMeshes.get(c.id);
    if (!mesh) {
      mesh = createCakeMesh();
      cakeMeshes.set(c.id, mesh);
      entitiesGroup.add(mesh);
    }
    mesh.position.set(c.x, c.y + Math.sin(c.bobPhase) * 0.08, c.z);
    mesh.rotation.y += dt * 1.4;
  }
  for (const [id, mesh] of cakeMeshes) {
    if (!liveCakeIds.has(id)) {
      entitiesGroup.remove(mesh);
      cakeMeshes.delete(id);
    }
  }

  // Sync Dropped Hats
  const liveHatIds = new Set<number>();
  for (const dh of state.droppedHats) {
    liveHatIds.add(dh.id);
    let mesh = hatMeshes.get(dh.id);
    if (!mesh) {
      mesh = createDroppedHatMesh(dh.hatClass);
      hatMeshes.set(dh.id, mesh);
      entitiesGroup.add(mesh);
    }
    mesh.position.set(dh.x, dh.y, dh.z);
    mesh.rotation.y = dh.rotY;
  }
  for (const [id, mesh] of hatMeshes) {
    if (!liveHatIds.has(id)) {
      entitiesGroup.remove(mesh);
      hatMeshes.delete(id);
    }
  }

  // Sync Projectiles
  const liveProjIds = new Set<number>();
  for (const pr of state.projectiles) {
    liveProjIds.add(pr.id);
    let mesh = projMeshes.get(pr.id);
    if (!mesh) {
      mesh = createProjectileMesh(pr.kind, pr.team);
      projMeshes.set(pr.id, mesh);
      entitiesGroup.add(mesh);
    }
    mesh.position.set(pr.x, pr.y, pr.z);
    if (pr.kind === 'boulder' || pr.kind === 'bomb') {
      mesh.rotation.x = pr.rotX;
      mesh.rotation.z = pr.rotZ;
    } else {
      mesh.rotation.y = Math.atan2(pr.vx, pr.vz);
    }
  }
  for (const [id, mesh] of projMeshes) {
    if (!liveProjIds.has(id)) {
      entitiesGroup.remove(mesh);
      projMeshes.delete(id);
    }
  }

  // Sync AoE Rings
  const liveRingIds = new Set<number>();
  for (const r of state.aoeRings) {
    liveRingIds.add(r.id);
    let mesh = ringMeshes.get(r.id);
    if (!mesh) {
      mesh = new THREE.Mesh(
        new THREE.RingGeometry(0.6, 1.0, 28),
        new THREE.MeshBasicMaterial({
          color: r.color,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
        })
      );
      mesh.rotation.x = -Math.PI / 2;
      ringMeshes.set(r.id, mesh);
      entitiesGroup.add(mesh);
    }
    const p = 1 - r.life / r.maxLife;
    mesh.position.set(r.x, 0.14, r.z);
    mesh.scale.setScalar(r.radius * (0.35 + p * 0.72));
    (mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.88;
  }
  for (const [id, mesh] of ringMeshes) {
    if (!liveRingIds.has(id)) {
      entitiesGroup.remove(mesh);
      ringMeshes.delete(id);
    }
  }

  // Sync Power-Up & Relic Orb Pickups
  const livePuIds = new Set<number>();
  for (const pu of state.powerUps) {
    livePuIds.add(pu.id);
    let mesh = powerUpMeshes.get(pu.id);
    if (!mesh) {
      mesh = createPowerUpMesh(pu.kind);
      powerUpMeshes.set(pu.id, mesh);
      entitiesGroup.add(mesh);
    }
    mesh.position.set(pu.x, Math.sin(pu.bobPhase) * 0.22, pu.z);
    mesh.rotation.y += dt * 1.8;
  }
  for (const [id, mesh] of powerUpMeshes) {
    if (!livePuIds.has(id)) {
      entitiesGroup.remove(mesh);
      powerUpMeshes.delete(id);
    }
  }

  // Sync Rideable Mounts
  const liveMountIds = new Set<number>();
  for (const m of state.mounts) {
    liveMountIds.add(m.id);
    let mesh = mountMeshes.get(m.id);
    if (!mesh) {
      mesh = createMountMesh(m.kind);
      mountMeshes.set(m.id, mesh);
      entitiesGroup.add(mesh);
    }
    const bob = m.riderId !== null ? Math.abs(Math.sin(m.bobPhase)) * 0.2 : Math.sin(t * 2.5 + m.id) * 0.05;
    const grow = 1 + (m.weightTier ?? 0) * 0.18;
    mesh.position.set(m.x, bob, m.z);
    mesh.scale.set(grow, 1 + (m.weightTier ?? 0) * 0.08, grow);
    mesh.rotation.y = m.facing;
  }
  for (const [id, mesh] of mountMeshes) {
    if (!liveMountIds.has(id)) {
      entitiesGroup.remove(mesh);
      mountMeshes.delete(id);
    }
  }

  // Sync Summoned Bosses (ALL 12 Unique 3D Cel-Shaded Rigs!)
  const liveBossIds = new Set<number>();
  for (const b of state.bosses) {
    liveBossIds.add(b.id);
    let mesh = bossMeshes.get(b.id);
    if (!mesh) {
      mesh = createUniqueBossMesh(b.kind, b.team);
      bossMeshes.set(b.id, mesh);
      entitiesGroup.add(mesh);
    }
    mesh.position.set(b.x, b.y + (b.kind === 'ufo' || b.kind === 'dragon' || b.kind === 'cloud' || b.kind === 'airship' ? Math.sin(t * 3) * 0.45 : Math.abs(Math.sin(t * 5)) * 0.28), b.z);
    mesh.rotation.y = b.kind === 'ufo' || b.kind === 'disco' ? t * 2.2 : b.facing;
  }
  for (const [id, mesh] of bossMeshes) {
    if (!liveBossIds.has(id)) {
      entitiesGroup.remove(mesh);
      bossMeshes.delete(id);
    }
  }
}

function updateCamera(dt: number): void {
  if (state.phase === 'title') {
    // Sweeping diorama orbit over the live 16v16 medieval battle!
    const a = state.elapsed * 0.14;
    const cx = Math.sin(a) * 32;
    const cz = 36 + Math.cos(a) * 14;
    camera.position.lerp(new THREE.Vector3(cx, 32, cz), Math.min(1, dt * 2.5));
    camera.lookAt(Math.sin(a) * 8, 0, 0);
    aimCursor.visible = false;
    return;
  }

  const player = state.units.find((u) => u.id === state.playerId);
  if (!player) return;

  // Smart multi-player camera: tracks centroid & zooms out gracefully when 2-4 local players spread out!
  const activeUnits = state.units.filter((u) => u.localPlayerSlot !== null && u.alive);
  const focusList = activeUnits.length > 0 ? activeUnits : [player];
  let cx = 0;
  let cz = 0;
  let minX = focusList[0].x;
  let maxX = focusList[0].x;
  let minZ = focusList[0].z;
  let maxZ = focusList[0].z;
  for (const fu of focusList) {
    cx += fu.x;
    cz += fu.z;
    minX = Math.min(minX, fu.x);
    maxX = Math.max(maxX, fu.x);
    minZ = Math.min(minZ, fu.z);
    maxZ = Math.max(maxZ, fu.z);
  }
  cx /= focusList.length;
  cz /= focusList.length;
  const spread = Math.hypot(maxX - minX, maxZ - minZ);
  const zoomExtra = Math.min(28, spread * 0.45);

  // Compute aim world point from mouse raycast
  raycaster.setFromCamera(pointerNDC, camera);
  raycaster.ray.intersectPlane(groundPlane, aimWorld);
  aimCursor.visible = state.phase === 'playing' && player.alive;
  aimCursor.position.set(aimWorld.x, 0.08, aimWorld.z);

  const leadX = activeUnits.length > 1 ? 0 : Math.max(-5, Math.min(5, (aimWorld.x - player.x) * 0.16));
  const leadZ = activeUnits.length > 1 ? 0 : Math.max(-3.5, Math.min(3.5, (aimWorld.z - player.z) * 0.16));
  const shakeX = (Math.random() - 0.5) * state.screenShake * 1.4 * settings.screenShakeScale;
  const shakeZ = (Math.random() - 0.5) * state.screenShake * 1.4 * settings.screenShakeScale;

  const zScale = 1 / Math.max(0.6, settings.cameraZoom);
  const targetPos = new THREE.Vector3(
    cx + leadX + shakeX,
    (37 + zoomExtra) * zScale,
    cz + leadZ + (37 + zoomExtra * 0.72) * zScale + shakeZ
  );
  camera.position.lerp(targetPos, Math.min(1, dt * 7.5));
  camera.lookAt(cx + leadX * 0.85, 0.6, cz + leadZ * 0.85);
}

// Main Animation Loop + smoothed FPS meter
let lastTime = performance.now();
let smoothFps = 60;

function animate(now: number): void {
  requestAnimationFrame(animate);
  const rawDt = Math.max(0.001, (now - lastTime) / 1000);
  const dt = Math.min(0.05, rawDt);
  lastTime = now;
  smoothFps += (1 / rawDt - smoothFps) * 0.08;

  const gp = gamepad.poll();
  if (state.phase === 'title' && gp.startJustPressed) {
    resetMatch(true);
  } else if (state.phase === 'victory' && gp.startJustPressed) {
    resetMatch(true);
  } else if (state.phase === 'playing') {
    if (gp.pauseJustPressed) state.paused = !state.paused;
    if (gp.toggleWeaponJustPressed) {
      const player = state.units.find((u) => u.id === state.playerId);
      if (player && player.hasUpgrade) {
        player.useSecondary = !player.useSecondary;
        audio.playTone(player.useSecondary ? 660 : 440, player.useSecondary ? 880 : 380, 0.09, 'triangle', 0.18);
      }
    }
  }

  let moveX = gp.moveX;
  let moveZ = gp.moveZ;
  if (keys.has('KeyW')) moveZ -= 1;
  if (keys.has('KeyS')) moveZ += 1;
  if (keys.has('KeyA')) moveX -= 1;
  if (keys.has('KeyD')) moveX += 1;

  // Build P2 keyboard input (Arrow Keys) if P2 is dropped in!
  const extraInputs: Record<number, PlayerInput> = {};
  const p2Unit = state.units.find((u) => u.localPlayerSlot === 2);
  if (p2Unit) {
    let p2x = 0;
    let p2z = 0;
    if (keys.has('ArrowUp')) p2z -= 1;
    if (keys.has('ArrowDown')) p2z += 1;
    if (keys.has('ArrowLeft')) p2x -= 1;
    if (keys.has('ArrowRight')) p2x += 1;
    const p2AimX = Math.abs(p2x) + Math.abs(p2z) > 0.1 ? p2Unit.x + p2x * 8 : p2Unit.x + Math.sin(p2Unit.facing) * 8;
    const p2AimZ = Math.abs(p2x) + Math.abs(p2z) > 0.1 ? p2Unit.z + p2z * 8 : p2Unit.z + Math.cos(p2Unit.facing) * 8;
    extraInputs[2] = {
      moveX: p2x,
      moveZ: p2z,
      aimWorldX: p2AimX,
      aimWorldZ: p2AimZ,
      attackHeld: p2AttackDown,
      attackJustPressed: p2AttackJustPressed,
      attackJustReleased: p2AttackJustReleased,
      secondaryHeld: keys.has('KeyM'),
      secondaryJustPressed: false,
      interactJustPressed: p2InteractJustPressed,
      dodgeJustPressed: p2DodgeJustPressed,
      abilityJustPressed: p2AbilityJustPressed,
    };
  }
  p2AttackJustPressed = false;
  p2AttackJustReleased = false;
  p2InteractJustPressed = false;
  p2DodgeJustPressed = false;
  p2AbilityJustPressed = false;

  // Twin-stick right stick aim overrides mouse cursor when actively pushed
  const playerObj = state.units.find((u) => u.id === state.playerId);
  if (gp.hasAimInput && playerObj) {
    aimWorld.x = playerObj.x + gp.aimX * 10;
    aimWorld.z = playerObj.z + gp.aimZ * 10;
  }

  const playerInput: PlayerInput = {
    moveX,
    moveZ,
    aimWorldX: aimWorld.x,
    aimWorldZ: aimWorld.z,
    attackHeld: mouseLeftDown || gp.attackHeld,
    attackJustPressed: mouseLeftJustPressed || gp.attackJustPressed,
    attackJustReleased: mouseLeftJustReleased || gp.attackJustReleased,
    secondaryHeld: mouseRightDown || keys.has('ShiftLeft') || keys.has('ShiftRight') || gp.secondaryHeld,
    secondaryJustPressed: mouseRightJustPressed || gp.secondaryJustPressed,
    interactJustPressed: interactJustPressed || gp.interactJustPressed,
    dodgeJustPressed: dodgeJustPressed || gp.dodgeJustPressed,
    abilityJustPressed: abilityJustPressed || gp.abilityJustPressed,
  };

  mouseLeftJustPressed = false;
  mouseLeftJustReleased = false;
  mouseRightJustPressed = false;
  interactJustPressed = false;
  dodgeJustPressed = false;
  abilityJustPressed = false;

  const ctx: CombatContext = {
    state,
    particles,
    audio,
    onRumble: (intensity, durationMs) => {
      if (settings.gamepadRumble) gamepad.rumble(intensity, durationMs);
    },
    bloodEnabled: settings.bloodEnabled !== false,
    profanityEnabled: settings.profanityEnabled !== false,
    speedMultiplier: settings.speedMultiplier ?? 1.0,
  };
  stepSimulation(ctx, dt, playerInput, extraInputs);
  particles.update(dt);
  syncVisuals(dt);
  updateCamera(dt);

  const playerForMood = state.units.find((u) => u.id === state.playerId);
  const playerMoodEmoji = playerForMood ? EMOTION_EMOJI[getUnitEmotion(playerForMood)] : '😊';

  // TRUE 1-4 Player Local Split-Screen Rendering!
  const activeHumans = state.phase === 'playing'
    ? localPlayers.filter((p) => p.active)
    : [];
  const W = window.innerWidth;
  const H = window.innerHeight;
  if (activeHumans.length <= 1) {
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, W, H);
    if (camera.aspect !== W / H) {
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
    overhead.update(state, camera, W, H, gp.connected, dt);
  } else {
    renderer.setScissorTest(true);
    const zoom = settings.cameraZoom ?? 1.0;
    const panes: Array<[number, number, number, number]> =
      activeHumans.length === 2
        ? [
            [0, 0, Math.floor(W / 2) - 2, H],
            [Math.floor(W / 2) + 2, 0, Math.floor(W / 2) - 2, H],
          ]
        : [
            [0, Math.floor(H / 2) + 2, Math.floor(W / 2) - 2, Math.floor(H / 2) - 2],
            [Math.floor(W / 2) + 2, Math.floor(H / 2) + 2, Math.floor(W / 2) - 2, Math.floor(H / 2) - 2],
            [0, 0, Math.floor(W / 2) - 2, Math.floor(H / 2) - 2],
            [Math.floor(W / 2) + 2, 0, Math.floor(W / 2) - 2, Math.floor(H / 2) - 2],
          ];
    activeHumans.forEach((lp, idx) => {
      const [vx, vy, vw, vh] = panes[idx];
      const cam = splitCameras[idx];
      const unit = state.units.find((u) => u.localPlayerSlot === lp.slot);
      if (unit) {
        const tx = unit.x;
        const tz = unit.z;
        cam.position.lerp(new THREE.Vector3(tx, 34 * zoom, tz + 30 * zoom), Math.min(1, dt * 8));
        cam.lookAt(tx, 0.8, tz);
      }
      cam.aspect = vw / Math.max(1, vh);
      cam.updateProjectionMatrix();
      renderer.setViewport(vx, vy, vw, vh);
      renderer.setScissor(vx, vy, vw, vh);
      renderer.render(scene, cam);
    });
    renderer.setScissorTest(false);
    // Keep overhead UI cleanly hidden/uncluttered or anchored to P1 when split
    overhead.update(state, camera, W, H, gp.connected, dt);
  }
  hud.update(state, audio.isMuted(), gp.connected, dt, playerMoodEmoji, Math.round(smoothFps));
}

requestAnimationFrame(animate);
