import * as THREE from 'three';
import {
  CASTLE_POSITIONS,
  CLASS_SPECS,
  RIVER_HALF_W,
  TEAM_COLORS,
  WORLD_HALF_D,
  WORLD_HALF_W,
} from '../config';
import {
  HatMachine,
  Outpost,
  ResourceNode,
  Structure,
  Team,
} from '../types';
import { addOutline, toonMat } from './shaders';
import { makeHatMesh } from './meshes';
import { MAP_THEMES, MapTheme, getMapLayout } from '../maps';
import { getLevelBlueprint } from '../game/levelBlueprints';
import { GRAYBOX_MAPS, isGrayboxMap } from '../game/grayboxMaps';
import {
  createCobbleTexture,
  createGrassTexture,
  createStoneTexture,
  createWaterTexture,
  createWoodTexture,
} from './textures';

export interface WorldVisuals {
  group: THREE.Group;
  waterTexture: THREE.CanvasTexture;
  flags: Array<{ mesh: THREE.Mesh; phase: number; baseRotY: number }>;
  flames: Array<{ mesh: THREE.Mesh; phase: number; baseScale: number }>;
  clouds: Array<{ mesh: THREE.Group; speed: number; baseX: number }>;
  lilyPads: Array<{ mesh: THREE.Mesh; phase: number; baseY: number }>;
  movingPlatforms: Array<{ mesh: THREE.Mesh; axis: 'x' | 'z'; baseX: number; baseZ: number; range: number; speed: number; phase: number }>;
  timedGates: Array<{ mesh: THREE.Mesh; baseY: number; periodSec: number }>;
  hatMachineMeshes: Map<
    string,
    { group: THREE.Group; crown: THREE.Mesh; badge: THREE.Object3D; star: THREE.Mesh; ring: THREE.Mesh }
  >;
  resourceMeshes: Map<string, { group: THREE.Group; full: THREE.Group; stump: THREE.Mesh }>;
  structureMeshes: Map<
    string,
    {
      group: THREE.Group;
      built: THREE.Group;
      ghost: THREE.Group;
      arm?: THREE.Group;
    }
  >;
  outpostMeshes: Map<
    string,
    {
      group: THREE.Group;
      flag: THREE.Mesh;
      ring: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
    }
  >;
  throneRings: Record<Team, { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }>;
}

export function buildWorld(
  scene: THREE.Scene,
  resourceNodes: ResourceNode[],
  hatMachines: HatMachine[],
  structures: Structure[],
  outposts: Outpost[],
  theme: MapTheme = MAP_THEMES.meadow,
  mapScale = 1.0
): WorldVisuals {
  const group = new THREE.Group();
  scene.add(group);

  const grassTex = createGrassTexture(theme);
  const stoneTex = createStoneTexture();
  const cobbleTex = createCobbleTexture();
  const woodTex = createWoodTexture();
  const waterTexture = createWaterTexture(theme);

  const flags: WorldVisuals['flags'] = [];
  const flames: WorldVisuals['flames'] = [];
  const clouds: WorldVisuals['clouds'] = [];
  const lilyPads: WorldVisuals['lilyPads'] = [];
  const movingPlatforms: WorldVisuals['movingPlatforms'] = [];
  const timedGates: WorldVisuals['timedGates'] = [];
  const gb = isGrayboxMap(theme.id) ? GRAYBOX_MAPS[theme.id] : null;

  // Main bright storybook meadow floor (scales up dynamically on larger maps!)
  const terrainW = (WORLD_HALF_W * 2 + 44) * mapScale;
  const terrainD = (WORLD_HALF_D * 2 + 44) * mapScale;
  grassTex.repeat.set(Math.round(8 * mapScale), Math.round(5 * mapScale));
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(terrainW, terrainD),
    toonMat(0xffffff, { map: grassTex, bands: 3 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Soft dirt road connecting gates and center bridge
  const roadMat = toonMat(theme.roadColor, { bands: 3 });
  const mainRoad = new THREE.Mesh(new THREE.BoxGeometry(58, 0.05, 6.4), roadMat);
  mainRoad.position.set(0, 0.015, 0);
  mainRoad.receiveShadow = true;
  group.add(mainRoad);

  // North & south dirt tracks to outposts and flank bridges
  for (const zSign of [-1, 1]) {
    const track = new THREE.Mesh(new THREE.BoxGeometry(56, 0.04, 3.6), roadMat);
    track.position.set(0, 0.01, zSign * 18);
    track.receiveShadow = true;
    group.add(track);
  }

  // Rolling distant storybook hills framing the scaled arena
  const hillColors = theme.hillColors;
  const hillSpots = [
    [-70, -34, 18, 9], [-72, 2, 20, 11], [-68, 36, 18, 8],
    [70, -32, 18, 9], [72, 4, 20, 11], [68, 36, 18, 8],
    [-30, -48, 22, 8], [0, -49, 20, 10], [32, -48, 22, 8],
    [-30, 49, 22, 7], [0, 51, 22, 8], [32, 49, 22, 7],
  ].map(([hx, hz, r, h]) => [hx * mapScale, hz * mapScale, r * Math.min(1.5, mapScale), h]);
  hillSpots.forEach(([x, z, r, h], i) => {
    const hill = new THREE.Mesh(
      new THREE.SphereGeometry(r, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      toonMat(hillColors[i % hillColors.length], { bands: 3 })
    );
    hill.position.set(x, -1.2, z);
    hill.scale.set(1, h / r, 0.78);
    group.add(hill);
  });

  const layout = getMapLayout(theme.id);

  // Sparkling central river / canyon magma / icy pass / archipelago!
  const riverLen = (WORLD_HALF_D * 2 + 40) * mapScale;
  waterTexture.repeat.set(1, Math.round(6 * mapScale));
  const riverBed = new THREE.Mesh(
    new THREE.PlaneGeometry(RIVER_HALF_W * 2 + 1.8, riverLen),
    toonMat(theme.riverBed, { bands: 3 })
  );
  riverBed.rotation.x = -Math.PI / 2;
  riverBed.position.y = 0.02;
  group.add(riverBed);

  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(RIVER_HALF_W * 2, riverLen),
    new THREE.MeshToonMaterial({
      color: 0xffffff,
      map: waterTexture,
      transparent: true,
      opacity: 0.92,
    })
  );
  river.rotation.x = -Math.PI / 2;
  river.position.y = 0.07;
  group.add(river);

  // Unique Fat Princess-inspired terrain & water SKELETON per archetype!
  // Castles also get biome-native stone masonry tints so every fortress belongs to its world!
  const castleStoneTint =
    theme.id === 'volcano' ? 0x5c5358
    : theme.id === 'cyber' ? 0x626b9e
    : theme.id === 'mars' ? 0xc98a73
    : theme.id === 'canyon' ? 0xe6b88a
    : theme.id === 'frost' || theme.id === 'cloud' ? 0xeaf4ff
    : theme.id === 'swamp' ? 0x9aa38e
    : theme.id === 'twilight' ? 0x867aa8
    : 0xffffff;

  if (layout === 'islands') {
    // Wide flooded archipelago lake with stepping-stone islands & curved causeways!
    const lake = new THREE.Mesh(
      new THREE.PlaneGeometry(RIVER_HALF_W * 4.4, riverLen),
      new THREE.MeshToonMaterial({ color: 0xffffff, map: waterTexture, transparent: true, opacity: 0.9 })
    );
    lake.rotation.x = -Math.PI / 2;
    lake.position.y = 0.065;
    group.add(lake);
    for (const [ix, iz, ir] of [[0, -8.5, 4.8], [0, 8.5, 4.4], [-9, -15, 4.2], [9, 15, 4.2], [0, -22, 3.8], [0, 22, 3.8]]) {
      const isl = new THREE.Mesh(
        new THREE.CylinderGeometry(ir, ir + 1.1, 0.75, 12),
        toonMat(parseInt(theme.groundBase.slice(1), 16), { bands: 3 })
      );
      isl.position.set(ix, 0.2, iz);
      isl.receiveShadow = true;
      addOutline(isl, 1.04);
      group.add(isl);
    }
  } else if (layout === 'caldera') {
    // Dramatic wide glowing magma/plasma gulf with towering stepped volcanic mesas!
    const gulf = new THREE.Mesh(
      new THREE.PlaneGeometry(RIVER_HALF_W * 4.8, riverLen),
      new THREE.MeshToonMaterial({ color: 0xffffff, map: waterTexture, emissive: parseInt(theme.waterBase.slice(1), 16), emissiveIntensity: 0.28 })
    );
    gulf.rotation.x = -Math.PI / 2;
    gulf.position.y = 0.06;
    group.add(gulf);
    for (const [mx, mz, mw, md] of [[0, 0, 12.5, 12.5], [0, -18, 10.5, 8.2], [0, 18, 10.5, 8.2], [-12, -11, 7.5, 7.5], [12, 11, 7.5, 7.5]]) {
      const mesa = new THREE.Mesh(
        new THREE.BoxGeometry(mw, 0.34, md),
        toonMat(theme.roadColor, { bands: 3 })
      );
      mesa.position.set(mx, -0.02, mz);
      mesa.receiveShadow = true;
      addOutline(mesa, 1.03);
      group.add(mesa);
    }
  } else if (layout === 'spires') {
    // Open glowing sky/cyber abyss with floating octagonal platforms & energy bridges!
    const abyss = new THREE.Mesh(
      new THREE.PlaneGeometry(RIVER_HALF_W * 5.2, riverLen),
      new THREE.MeshToonMaterial({ color: 0xffffff, map: waterTexture, transparent: true, opacity: 0.94 })
    );
    abyss.rotation.x = -Math.PI / 2;
    abyss.position.y = 0.05;
    group.add(abyss);
    for (const [sx, sz, sr] of [[0, 0, 6.8], [0, -18, 5.4], [0, 18, 5.4], [-11, -10, 4.6], [11, 10, 4.6]]) {
      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(sr, sr * 0.72, 0.9, 8),
        toonMat(theme.roadColor, { bands: 3 })
      );
      spire.position.set(sx, -0.32, sz);
      spire.receiveShadow = true;
      addOutline(spire, 1.04);
      group.add(spire);
      const glow = new THREE.Mesh(
        new THREE.RingGeometry(sr - 0.55, sr - 0.12, 24),
        new THREE.MeshBasicMaterial({ color: theme.ambientColor, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      glow.rotation.x = -Math.PI / 2;
      glow.position.set(sx, 0.14, sz);
      group.add(glow);
    }
  } else if (layout === 'coast') {
    // Giant southern ocean/glacier cove curving up into a flush central island land-bridge!
    const southSea = new THREE.Mesh(
      new THREE.PlaneGeometry(terrainW, 24),
      new THREE.MeshToonMaterial({ color: 0xffffff, map: waterTexture, transparent: true, opacity: 0.92 })
    );
    southSea.rotation.x = -Math.PI / 2;
    southSea.position.set(0, 0.075, 29);
    group.add(southSea);
    const landBridge = new THREE.Mesh(
      new THREE.CylinderGeometry(11.5, 13.0, 0.28, 14),
      toonMat(theme.roadColor, { bands: 3 })
    );
    landBridge.position.set(0, 0.0, 0);
    landBridge.scale.set(1.3, 1, 0.9);
    landBridge.receiveShadow = true;
    addOutline(landBridge, 1.03);
    group.add(landBridge);
  }

  // Custom Blueprint Warp Teleporter Pads (W), Jump Springs (S), and Unique Landmarks!
  const bp = getLevelBlueprint(theme.id);
  for (const wp of bp.warps) {
    for (const [wx, wz] of [[wp.ax, wp.az], [wp.bx, wp.bz]]) {
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(1.65, 1.85, 0.28, 14),
        toonMat(0x2b2d42)
      );
      pad.position.set(wx, 0.14, wz);
      addOutline(pad, 1.06);
      group.add(pad);

      const portal = new THREE.Mesh(
        new THREE.RingGeometry(0.45, 1.38, 20),
        new THREE.MeshBasicMaterial({
          color: theme.id === 'canyon' || theme.id === 'volcano' ? 0xff9f1c : 0x00f5d4,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        })
      );
      portal.rotation.x = -Math.PI / 2;
      portal.position.set(wx, 0.3, wz);
      group.add(portal);
    }
  }

  for (const sp of bp.springs) {
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.32, 0.24, 12),
      toonMat(0xffd166)
    );
    base.position.set(sp.x, 0.12, sp.z);
    addOutline(base, 1.08);
    group.add(base);
    const coil = new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.14, 6, 12),
      toonMat(0x06d6a0, { emissive: 0x06d6a0, emissiveIntensity: 0.35 })
    );
    coil.rotation.x = Math.PI / 2;
    coil.position.set(sp.x, 0.32, sp.z);
    group.add(coil);
  }

  for (const lm of bp.landmarks) {
    const mat = toonMat(lm.color, {
      bands: 3,
      emissive: lm.kind === 'monolith' || lm.kind === 'ring' ? lm.color : 0x000000,
      emissiveIntensity: lm.kind === 'monolith' ? 0.35 : lm.kind === 'ring' ? 0.22 : 0,
    });
    let mesh: THREE.Mesh;
    if (lm.kind === 'island') {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(lm.w * 0.5, lm.w * 0.56, lm.h, 12), mat);
      mesh.position.set(lm.x, lm.h * 0.25, lm.z);
    } else if (lm.kind === 'ring') {
      mesh = new THREE.Mesh(
        new THREE.RingGeometry(lm.w * 0.44, lm.w * 0.52, 24),
        new THREE.MeshBasicMaterial({ color: lm.color, side: THREE.DoubleSide, transparent: true, opacity: 0.62 })
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(lm.x, 0.24, lm.z);
    } else if (lm.kind === 'arch') {
      const ag = new THREE.Group();
      ag.position.set(lm.x, 0, lm.z);
      const top = new THREE.Mesh(new THREE.BoxGeometry(lm.w, 1.1, lm.d), mat);
      top.position.y = lm.h;
      top.castShadow = true;
      addOutline(top, 1.05);
      ag.add(top);
      for (const s of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(lm.w * 0.9, lm.h, 1.1), mat);
        leg.position.set(0, lm.h * 0.5, s * (lm.d * 0.45));
        leg.castShadow = true;
        addOutline(leg, 1.05);
        ag.add(leg);
      }
      group.add(ag);
      continue;
    } else {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(lm.w, lm.h, lm.d), mat);
      mesh.position.set(lm.x, lm.h * 0.5, lm.z);
    }
    if (lm.kind !== 'ring') {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      addOutline(mesh, 1.05);
    }
    group.add(mesh);
  }

  // Subtle white shoreline foam strips
  const foamMat = new THREE.MeshBasicMaterial({ color: 0xe3f7ff, transparent: true, opacity: 0.8 });
  for (const s of [-1, 1]) {
    const foam = new THREE.Mesh(
      new THREE.PlaneGeometry(0.55, WORLD_HALF_D * 2 + 40),
      foamMat
    );
    foam.rotation.x = -Math.PI / 2;
    foam.position.set(s * (RIVER_HALF_W - 0.15), 0.09, 0);
    group.add(foam);
  }

  // Cute stone banks bordering river
  const rockMat = toonMat(0x9a9894, { bands: 3 });
  for (let z = -34; z <= 34; z += 6) {
    if (Math.abs(z) < 5 || Math.abs(Math.abs(z) - 18) < 4) continue;
    for (const s of [-1, 1]) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), rockMat);
      rock.position.set(s * (RIVER_HALF_W + 0.65), 0.25, z + (s * 0.4));
      rock.scale.set(1.2, 0.55, 1.0);
      addOutline(rock, 1.08);
      group.add(rock);
    }
  }

  // Build symmetric Castles OR TRUE CUSTOM GRAYBOX ARCHITECTURE (NW↔SE / N↔S / SW↔NE / Caldera!)
  const throneRings = {} as WorldVisuals['throneRings'];
  if (gb) {
    // 1. Custom Graybox elevation zones (mesas, lakes, lava basin, spiral peak, summon altar!)
    for (const zn of gb.zones) {
      const mat =
        zn.kind === 'water' || zn.kind === 'lava'
          ? new THREE.MeshToonMaterial({
              color: 0xffffff,
              map: waterTexture,
              transparent: zn.kind === 'water',
              opacity: zn.kind === 'water' ? 0.92 : 1,
              emissive: zn.kind === 'lava' ? 0xff4800 : 0x000000,
              emissiveIntensity: zn.kind === 'lava' ? 0.35 : 0,
            })
          : toonMat(zn.color ?? 0xd6cfc2, { bands: 3 });
      const h = zn.kind === 'water' || zn.kind === 'lava' ? 0.14 : Math.max(0.32, zn.y);
      const box = new THREE.Mesh(new THREE.BoxGeometry(zn.halfW * 2, h, zn.halfD * 2), mat);
      box.position.set(zn.x, zn.kind === 'water' || zn.kind === 'lava' ? 0.04 : h * 0.5, zn.z);
      box.receiveShadow = true;
      if (zn.kind !== 'water' && zn.kind !== 'lava') addOutline(box, 1.02);
      group.add(box);
    }

    // 2. Summon Altar glowing ring!
    const altarRing = new THREE.Mesh(
      new THREE.RingGeometry(gb.altar.radius - 0.65, gb.altar.radius, 32),
      new THREE.MeshBasicMaterial({ color: 0xffd166, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    altarRing.rotation.x = -Math.PI / 2;
    altarRing.position.set(gb.altar.x, 1.05, gb.altar.z);
    group.add(altarRing);

    // 3. Moving Basalt Ferry Platforms (Caldera Crucible exclusive gimmick!)
    for (const mp of gb.movingPlatforms) {
      const mMesh = new THREE.Mesh(new THREE.BoxGeometry(mp.w, 0.72, mp.d), toonMat(mp.color, { bands: 3 }));
      mMesh.position.set(mp.x, mp.y, mp.z);
      mMesh.castShadow = true;
      mMesh.receiveShadow = true;
      addOutline(mMesh, 1.04);
      group.add(mMesh);
      movingPlatforms.push({ mesh: mMesh, axis: mp.axis, baseX: mp.x, baseZ: mp.z, range: mp.range, speed: mp.speed, phase: mp.phase });
    }

    // 4. Timed Ice Floodgates (Glacier Lock exclusive gimmick!)
    for (const tg of gb.timedGates) {
      const gMesh = new THREE.Mesh(
        new THREE.BoxGeometry(tg.w, tg.h, tg.d),
        toonMat(tg.color, { emissive: 0x00b4d8, emissiveIntensity: 0.28, transparent: true, opacity: 0.9 })
      );
      gMesh.position.set(tg.x, tg.h * 0.5, tg.z);
      gMesh.castShadow = true;
      addOutline(gMesh, 1.04);
      group.add(gMesh);
      timedGates.push({ mesh: gMesh, baseY: tg.h * 0.5, periodSec: tg.periodSec });
    }

    // 5. Custom Graybox Castles (completely different positions, footprints, thrones & dungeons!)
    for (const team of ['blue', 'red'] as Team[]) {
      const gc = gb.castles[team];
      const tc = TEAM_COLORS[team];
      const wMat = toonMat(gc.color, { map: stoneTex, bands: 3 });
      for (const w of gc.walls) {
        const wm = new THREE.Mesh(new THREE.BoxGeometry(w.w, w.h, w.d), wMat);
        wm.position.set(w.x, (w.y ?? 0) + w.h * 0.5, w.z);
        wm.castShadow = true;
        wm.receiveShadow = true;
        addOutline(wm, 1.03);
        group.add(wm);
        // Team-colored cap trim on every custom wall
        const cap = new THREE.Mesh(new THREE.BoxGeometry(w.w + 0.3, 0.45, w.d + 0.3), toonMat(gc.trimColor, { bands: 3 }));
        cap.position.set(w.x, (w.y ?? 0) + w.h + 0.22, w.z);
        group.add(cap);
      }

      // Custom Throne Pad & Ring
      const tMat = new THREE.MeshBasicMaterial({ color: 0xffd166, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
      const tRing = new THREE.Mesh(new THREE.RingGeometry(2.9, 3.6, 28), tMat);
      tRing.rotation.x = -Math.PI / 2;
      tRing.position.set(gc.throneX, gc.throneY + 0.14, gc.throneZ);
      group.add(tRing);
      throneRings[team] = { mesh: tRing, mat: tMat };

      // Golden throne chair
      const tChair = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 1.6), toonMat(0xffd166));
      tChair.position.set(gc.throneX, gc.throneY + 1.1, gc.throneZ - 1.8);
      addOutline(tChair, 1.06);
      group.add(tChair);

      // Custom Dungeon / Balcony / Vault / Cage Pad
      const dRing = new THREE.Mesh(
        new THREE.RingGeometry(2.6, 3.25, 24),
        new THREE.MeshBasicMaterial({ color: tc.primary === 0x2f88ff ? 0xff6b8b : 0x5ab4ff, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
      );
      dRing.rotation.x = -Math.PI / 2;
      dRing.position.set(gc.dungeonX, gc.dungeonY + 0.14, gc.dungeonZ);
      group.add(dRing);
    }
  } else for (const team of ['blue', 'red'] as Team[]) {
    const c = CASTLE_POSITIONS[team];
    const dir = team === 'blue' ? 1 : -1;
    const tc = TEAM_COLORS[team];

    // Courtyard cobblestone slab
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(20, 0.16, 40),
      toonMat(0xffffff, { map: cobbleTex, bands: 3 })
    );
    floor.position.set(c.centerX, 0.02, 0);
    floor.receiveShadow = true;
    group.add(floor);

    const wallMat = toonMat(castleStoneTint, { map: stoneTex, bands: 3 });
    const trimMat = toonMat(tc.primary, { bands: 3 });

    const makeWall = (x: number, z: number, w: number, h: number, d: number) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      wall.position.set(x, h / 2, z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      addOutline(wall, 1.02);
      group.add(wall);

      // Crenellations
      const count = Math.max(2, Math.floor(Math.max(w, d) / 3.2));
      const isX = w > d;
      for (let i = 0; i < count; i++) {
        const t = -0.5 + (i + 0.5) / count;
        const merlon = new THREE.Mesh(
          new THREE.BoxGeometry(isX ? 1.15 : w + 0.25, 0.9, isX ? d + 0.25 : 1.15),
          wallMat
        );
        merlon.position.set(
          x + (isX ? t * (w - 1.2) : 0),
          h + 0.45,
          z + (isX ? 0 : t * (d - 1.2))
        );
        merlon.castShadow = true;
        addOutline(merlon, 1.04);
        group.add(merlon);
      }
    };

    // Back wall (outer castle edge)
    makeWall(team === 'blue' ? -47.2 : 47.2, 0, 2.2, 5.2, 41);
    // North & South outer walls
    makeWall(c.centerX, -19.8, 20.5, 4.6, 2.2);
    makeWall(c.centerX, 19.8, 20.5, 4.6, 2.2);
    // Front walls flanking the central gatehouse opening (gate gap z = -4.2..+4.2)
    makeWall(c.gateX, -12.0, 2.2, 4.8, 14.5);
    makeWall(c.gateX, 12.0, 2.2, 4.8, 14.5);

    // Team-colored wall trim banners with golden trim
    for (const z of [-12, 12]) {
      const banner = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.75, 1.75), trimMat);
      banner.position.set(c.gateX + dir * 1.18, 2.6, z);
      addOutline(banner, 1.05);
      group.add(banner);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.6, 0.34), toonMat(0xffd166));
      stripe.position.set(c.gateX + dir * 1.2, 2.6, z);
      group.add(stripe);
    }

    // 4 Corner Towers with conical roofs and waving flags
    const towerCoords = [
      [c.gateX, -19.5],
      [c.gateX, 19.5],
      [team === 'blue' ? -46.8 : 46.8, -19.5],
      [team === 'blue' ? -46.8 : 46.8, 19.5],
    ];
    for (let i = 0; i < towerCoords.length; i++) {
      const [tx, tz] = towerCoords[i];
      // 5 Distinct Castle Tower & Roof Architectures per Map Archetype!
      const towerGeo =
        layout === 'caldera'
          ? new THREE.BoxGeometry(4.4, 8.2, 4.4)
          : layout === 'spires'
            ? new THREE.CylinderGeometry(2.2, 2.0, 9.2, 6)
            : layout === 'islands'
              ? new THREE.CylinderGeometry(2.2, 2.5, 7.2, 4)
              : new THREE.CylinderGeometry(2.3, 2.6, 7.6, 10);
      const cyl = new THREE.Mesh(towerGeo, wallMat);
      cyl.position.set(tx, layout === 'spires' ? 4.6 : 3.8, tz);
      cyl.castShadow = true;
      cyl.receiveShadow = true;
      addOutline(cyl, 1.04);
      group.add(cyl);

      // Warm glowing arched window slits for rich castle depth!
      const winMat = toonMat(0xffe066, { emissive: 0xffb703, emissiveIntensity: 0.75 });
      for (const ang of [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2]) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.15, 0.25), winMat);
        win.position.set(tx + Math.sin(ang) * 2.42, 4.9, tz + Math.cos(ang) * 2.42);
        win.rotation.y = ang;
        group.add(win);
      }

      if (layout === 'islands') {
        // Tiered sweeping Asian Pagoda roofs!
        for (const [ry, rw] of [[7.6, 4.4], [9.6, 3.2]]) {
          const pag = new THREE.Mesh(new THREE.ConeGeometry(rw, 1.75, 4), toonMat(tc.roof, { bands: 3 }));
          pag.position.set(tx, ry, tz);
          pag.rotation.y = Math.PI / 4;
          pag.castShadow = true;
          addOutline(pag, 1.05);
          group.add(pag);
        }
      } else if (layout === 'spires') {
        // Glowing sci-fi/crystal halo dome spire!
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(2.55, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
          toonMat(tc.primary, { emissive: tc.primary, emissiveIntensity: 0.35, transparent: true, opacity: 0.88 })
        );
        dome.position.set(tx, 9.2, tz);
        addOutline(dome, 1.04);
        group.add(dome);
        const halo = new THREE.Mesh(
          new THREE.TorusGeometry(2.9, 0.16, 6, 18),
          toonMat(theme.ambientColor, { emissive: theme.ambientColor, emissiveIntensity: 0.8 })
        );
        halo.rotation.x = Math.PI / 2;
        halo.position.set(tx, 10.6, tz);
        group.add(halo);
      } else if (layout === 'caldera') {
        // Jagged armored fortress crown with glowing magma brazier top!
        const battlement = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 2.5, 1.6, 4), toonMat(tc.roof, { bands: 3 }));
        battlement.position.set(tx, 8.7, tz);
        battlement.rotation.y = Math.PI / 4;
        addOutline(battlement, 1.05);
        group.add(battlement);
        const ember = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.9, 0),
          toonMat(0xff9f1c, { emissive: 0xff5400, emissiveIntensity: 0.9 })
        );
        ember.position.set(tx, 10.2, tz);
        group.add(ember);
      } else if (layout === 'coast') {
        // Tall palace lighthouse cupola with golden beacon!
        const cupola = new THREE.Mesh(new THREE.SphereGeometry(2.75, 12, 10), toonMat(tc.roof, { bands: 3 }));
        cupola.position.set(tx, 8.4, tz);
        addOutline(cupola, 1.05);
        group.add(cupola);
        const lantern = new THREE.Mesh(
          new THREE.SphereGeometry(0.75, 8, 8),
          toonMat(0xffe066, { emissive: 0xffd166, emissiveIntensity: 0.95 })
        );
        lantern.position.set(tx, 11.4, tz);
        group.add(lantern);
      } else {
        const roof = new THREE.Mesh(
          new THREE.ConeGeometry(3.15, 4.2, 10),
          toonMat(tc.roof, { bands: 3 })
        );
        roof.position.set(tx, 9.5, tz);
        roof.castShadow = true;
        addOutline(roof, 1.05);
        group.add(roof);
      }

      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 2.8, 6),
        toonMat(0x5c3d2e)
      );
      pole.position.set(tx, 12.6, tz);
      group.add(pole);

      const flag = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 1.05, 0.12),
        toonMat(tc.primary, { emissive: tc.dark, emissiveIntensity: 0.15 })
      );
      flag.position.set(tx + dir * 0.95, 13.4, tz);
      group.add(flag);
      flags.push({ mesh: flag, phase: i * 1.3 + (team === 'blue' ? 0 : 2), baseRotY: 0 });
    }

    // THRONE ROOM (North-inner courtyard)
    const carpet = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.08, 6.8),
      toonMat(tc.primary, { bands: 3 })
    );
    carpet.position.set(c.throne.x, 0.11, c.throne.z);
    group.add(carpet);

    const throneRingMat = new THREE.MeshBasicMaterial({
      color: 0xffd166,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
    });
    const throneRing = new THREE.Mesh(
      new THREE.RingGeometry(3.0, 3.65, 32),
      throneRingMat
    );
    throneRing.rotation.x = -Math.PI / 2;
    throneRing.position.set(c.throne.x, 0.16, c.throne.z);
    group.add(throneRing);
    throneRings[team] = { mesh: throneRing, mat: throneRingMat };

    // Golden throne chair behind pad
    const throneChair = new THREE.Group();
    throneChair.position.set(c.throne.x - dir * 2.1, 0.15, c.throne.z);
    throneChair.rotation.y = dir === 1 ? Math.PI / 2 : -Math.PI / 2;
    const tSeat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 1.6), toonMat(0xffd166));
    tSeat.position.y = 0.45;
    addOutline(tSeat, 1.07);
    throneChair.add(tSeat);
    const tBack = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.8, 0.5), toonMat(0xffc300));
    tBack.position.set(0, 1.75, -0.55);
    addOutline(tBack, 1.06);
    throneChair.add(tBack);
    const tCushion = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.25, 1.2), toonMat(tc.primary));
    tCushion.position.y = 0.95;
    throneChair.add(tCushion);
    group.add(throneChair);

    // DUNGEON (South-inner courtyard)
    const dPad = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.08, 6.8),
      toonMat(0x56505c, { bands: 3 })
    );
    dPad.position.set(c.dungeon.x, 0.11, c.dungeon.z);
    group.add(dPad);

    const dRing = new THREE.Mesh(
      new THREE.RingGeometry(2.85, 3.4, 24),
      new THREE.MeshBasicMaterial({
        color: team === 'blue' ? 0xff6b8b : 0x5ab4ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.65,
      })
    );
    dRing.rotation.x = -Math.PI / 2;
    dRing.position.set(c.dungeon.x, 0.16, c.dungeon.z);
    group.add(dRing);

    // Cute iron bar cage wall behind the dungeon
    const barMat = toonMat(0x3a3b44);
    for (let i = -2; i <= 2; i++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.9, 6), barMat);
      bar.position.set(c.dungeon.x - dir * 2.7, 1.5, c.dungeon.z + i * 1.15);
      bar.castShadow = true;
      group.add(bar);
    }
    const barTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 5.4), barMat);
    barTop.position.set(c.dungeon.x - dir * 2.7, 2.9, c.dungeon.z);
    group.add(barTop);

    // Courtyard flickering Torch Braziers flanking Gate & Throne!
    const brazierSpots = [
      [c.gateX + dir * 2.1, -5.2],
      [c.gateX + dir * 2.1, 5.2],
      [c.throne.x + dir * 2.8, c.throne.z - 3.6],
      [c.throne.x + dir * 2.8, c.throne.z + 3.6],
    ];
    for (let i = 0; i < brazierSpots.length; i++) {
      const [bx, bz] = brazierSpots[i];
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.35, 7), toonMat(0x3f3c42));
      stand.position.set(bx, 0.68, bz);
      stand.castShadow = true;
      addOutline(stand, 1.09);
      group.add(stand);

      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.3, 0.38, 8), toonMat(0x57535c));
      bowl.position.set(bx, 1.4, bz);
      addOutline(bowl, 1.08);
      group.add(bowl);

      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.38, 0.95, 7),
        toonMat(0xff9f1c, { emissive: 0xff5400, emissiveIntensity: 0.95 })
      );
      flame.position.set(bx, 1.92, bz);
      group.add(flame);
      flames.push({ mesh: flame, phase: i * 1.7 + (team === 'blue' ? 0 : 2.5), baseScale: 1.0 });
    }

    // Courtyard wooden barrels & supply crates for lived-in medieval charm
    const barrelSpots = [
      [c.centerX - dir * 2.5, -16.8],
      [c.centerX - dir * 3.8, -16.2],
      [c.centerX - dir * 2.5, 16.8],
    ];
    for (const [bx, bz] of barrelSpots) {
      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.52, 0.48, 1.05, 10),
        toonMat(0xffffff, { map: woodTex, bands: 3 })
      );
      barrel.position.set(bx, 0.56, bz);
      barrel.castShadow = true;
      addOutline(barrel, 1.08);
      group.add(barrel);
    }
  }

  // Hat Machines
  const hatMachineMeshes: WorldVisuals['hatMachineMeshes'] = new Map();
  for (const hm of hatMachines) {
    const spec = CLASS_SPECS[hm.hatClass];
    const g = new THREE.Group();
    g.position.set(hm.x, 0.1, hm.z);

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.32, 0.72, 10),
      toonMat(TEAM_COLORS[hm.team].primary, { bands: 3 })
    );
    base.position.y = 0.36;
    base.castShadow = true;
    addOutline(base, 1.07);
    g.add(base);

    const topPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(1.0, 1.0, 0.14, 10),
      toonMat(0xfff3d1)
    );
    topPlate.position.y = 0.78;
    g.add(topPlate);

    const badge = makeHatMesh(hm.hatClass, hm.team, hm.level >= 2);
    badge.position.y = 1.45;
    badge.scale.setScalar(1.35);
    g.add(badge);

    const crown = new THREE.Mesh(
      new THREE.TorusGeometry(0.76, 0.09, 6, 16),
      toonMat(0xffd166, { emissive: 0xffb703, emissiveIntensity: 0.65 })
    );
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 1.1;
    crown.visible = false;
    g.add(crown);

    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      toonMat(0xffe066, { emissive: 0xffb703, emissiveIntensity: 0.9 })
    );
    star.position.y = 2.55;
    star.visible = false;
    g.add(star);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.42, 1.68, 22),
      new THREE.MeshBasicMaterial({
        color: spec.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.55,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;
    g.add(ring);

    group.add(g);
    hatMachineMeshes.set(hm.id, { group: g, crown, badge, star, ring });
  }

  // Resource Nodes (Wood trees & Ore crystal veins)
  const resourceMeshes: WorldVisuals['resourceMeshes'] = new Map();
  for (const node of resourceNodes) {
    const g = new THREE.Group();
    g.position.set(node.x, 0, node.z);

    const full = new THREE.Group();
    const stump = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.68, 0.5, 8),
      toonMat(node.kind === 'wood' ? 0x7c4d27 : 0x6f757a)
    );
    stump.position.y = 0.25;
    addOutline(stump, 1.09);
    g.add(stump);

    if (node.kind === 'wood') {
      const trunkMat = toonMat(theme.foliageKind === 'mushroom' ? 0xf5ebe0 : theme.foliageKind === 'cactus' ? theme.treeFoliage1 : 0x8d5524);
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.62, 1.95, 8),
        trunkMat
      );
      trunk.position.y = 0.96;
      trunk.castShadow = true;
      addOutline(trunk, 1.08);
      full.add(trunk);

      // Flared cartoon tree roots grounding the trunk (hand-drawn storybook feel!)
      if (theme.foliageKind === 'puff' || theme.foliageKind === 'pine') {
        for (let ri = 0; ri < 3; ri++) {
          const ra = (ri / 3) * Math.PI * 2 + 0.4;
          const root = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.72), trunkMat);
          root.position.set(Math.cos(ra) * 0.56, 0.16, Math.sin(ra) * 0.56);
          root.rotation.y = -ra + Math.PI / 2;
          addOutline(root, 1.08);
          full.add(root);
        }
      }

      if (theme.foliageKind === 'cactus') {
        // Stylized desert saguaro cactus with cute side arms!
        const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.85, 4, 8), toonMat(theme.treeFoliage1, { bands: 3 }));
        armL.position.set(-0.72, 1.55, 0);
        armL.rotation.z = 0.35;
        addOutline(armL, 1.08);
        full.add(armL);
        const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.72, 4, 8), toonMat(theme.treeFoliage2, { bands: 3 }));
        armR.position.set(0.7, 1.75, 0);
        armR.rotation.z = -0.35;
        addOutline(armR, 1.08);
        full.add(armR);
        const top = new THREE.Mesh(new THREE.SphereGeometry(0.56, 8, 8), toonMat(theme.treeFoliage1, { bands: 3 }));
        top.position.y = 2.05;
        addOutline(top, 1.08);
        full.add(top);
      } else if (theme.foliageKind === 'mushroom') {
        // Giant glowing storybook mushroom!
        const cap = new THREE.Mesh(
          new THREE.SphereGeometry(1.75, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
          toonMat(theme.treeFoliage1, { emissive: theme.treeFoliage1, emissiveIntensity: 0.16, bands: 3 })
        );
        cap.position.y = 1.65;
        cap.castShadow = true;
        addOutline(cap, 1.06);
        full.add(cap);
        for (const [sx, sy, sz] of [[0.7, 2.5, 0.5], [-0.6, 2.4, -0.4], [0, 3.0, -0.2]]) {
          const spot = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 6), toonMat(theme.treeFoliage2, { emissive: theme.treeFoliage2, emissiveIntensity: 0.35 }));
          spot.position.set(sx, sy, sz);
          full.add(spot);
        }
      } else if (theme.foliageKind === 'puff') {
        // Lush 5-puff hand-drawn storybook oak / sakura / autumn tree!
        const c1 = toonMat(theme.treeFoliage1, { bands: 3 });
        const c2 = toonMat(theme.treeFoliage2, { bands: 3 });
        const mainPuff = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 1), c1);
        mainPuff.position.y = 2.65;
        mainPuff.castShadow = true;
        addOutline(mainPuff, 1.06);
        full.add(mainPuff);
        for (const [px, py, pz, r] of [
          [-1.12, 2.25, 0.55, 1.0],
          [1.12, 2.38, -0.45, 1.05],
          [0.15, 3.68, 0.15, 1.12],
          [-0.45, 3.25, -0.68, 0.85],
          [0.55, 2.05, 0.85, 0.82],
        ]) {
          const p = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), c2);
          p.position.set(px, py, pz);
          p.castShadow = true;
          addOutline(p, 1.07);
          full.add(p);
        }
      } else {
        // 3-tier lush scalloped storybook pine tree!
        for (const [rad, h, y, col] of [
          [2.05, 2.2, 2.1, theme.treeFoliage1],
          [1.58, 2.1, 3.25, theme.treeFoliage2],
          [1.08, 1.75, 4.3, theme.treeFoliage1],
        ]) {
          const f = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 8), toonMat(col, { bands: 3 }));
          f.position.y = y;
          f.castShadow = true;
          addOutline(f, 1.06);
          full.add(f);
        }
      }
    } else {
      const rockBase = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.38, 0),
        toonMat(0x7c8594, { bands: 3 })
      );
      rockBase.position.y = 0.74;
      rockBase.scale.set(1.2, 0.82, 1.1);
      rockBase.castShadow = true;
      addOutline(rockBase, 1.07);
      full.add(rockBase);
      // Sparkling protruding crystal ore spikes!
      const oreMat = toonMat(theme.id === 'volcano' ? 0xff7b00 : 0x48cae4, {
        emissive: theme.id === 'volcano' ? 0xff4800 : 0x00bbf9,
        emissiveIntensity: 0.48,
      });
      for (const [ox, oy, oz, rx, rz] of [
        [-0.55, 1.25, 0.25, 0.25, 0.35],
        [0.48, 1.32, -0.2, -0.22, -0.38],
        [0.08, 1.48, 0.42, 0.32, -0.12],
      ]) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.92, 5), oreMat);
        spike.position.set(ox, oy, oz);
        spike.rotation.set(rx, 0, rz);
        addOutline(spike, 1.09);
        full.add(spike);
      }

      const crystalMat = toonMat(0x64dfdf, {
        emissive: 0x00b4d8,
        emissiveIntensity: 0.35,
      });
      for (const [cx, cy, cz, rz] of [
        [0.4, 1.35, 0.1, -0.3],
        [-0.45, 1.25, -0.15, 0.35],
        [0, 1.55, 0.3, 0.1],
      ]) {
        const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), crystalMat);
        cr.position.set(cx, cy, cz);
        cr.scale.set(0.65, 1.55, 0.65);
        cr.rotation.z = rz;
        addOutline(cr, 1.1);
        full.add(cr);
      }
    }

    g.add(full);
    group.add(g);
    resourceMeshes.set(node.id, { group: g, full, stump });
  }

  // Structures: Gates, Bridges, Ladders, Catapults
  const structureMeshes: WorldVisuals['structureMeshes'] = new Map();
  for (const st of structures) {
    const g = new THREE.Group();
    g.position.set(st.x, 0, st.z);

    const built = new THREE.Group();
    const ghost = new THREE.Group();
    let arm: THREE.Group | undefined;

    if (st.kind === 'gate') {
      const gateDoor = new THREE.Mesh(
        new THREE.BoxGeometry(1.35, 4.4, st.depth),
        toonMat(0xffffff, { map: woodTex, bands: 3 })
      );
      gateDoor.position.y = 2.2;
      gateDoor.castShadow = true;
      addOutline(gateDoor, 1.04);
      built.add(gateDoor);

      const ironMat = toonMat(0x4a4e5a);
      for (const y of [1.1, 2.3, 3.5]) {
        const strap = new THREE.Mesh(
          new THREE.BoxGeometry(1.58, 0.28, st.depth + 0.1),
          ironMat
        );
        strap.position.y = y;
        built.add(strap);
      }

      // Obvious golden double-door handles & status lantern so gates are unmistakable!
      const handleMat = toonMat(0xffd166, { emissive: 0xffb703, emissiveIntensity: 0.3 });
      for (const hz of [-0.85, 0.85]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 6, 12), handleMat);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(st.team === 'blue' ? 0.86 : -0.86, 2.05, hz);
        built.add(ring);
      }
      const statusLantern = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 8, 8),
        toonMat(0x52e07c, { emissive: 0x2ec4b6, emissiveIntensity: 0.85 })
      );
      statusLantern.position.set(st.team === 'blue' ? 1.4 : -1.4, 4.9, 0);
      addOutline(statusLantern, 1.1);
      built.add(statusLantern);

      const teamCol = st.team === 'neutral' ? 0xffffff : TEAM_COLORS[st.team].primary;
      const arch = new THREE.Mesh(
        new THREE.BoxGeometry(2.45, 0.96, st.depth + 1.3),
        toonMat(0xffffff, { map: stoneTex, bands: 3 })
      );
      arch.position.y = 4.6;
      addOutline(arch, 1.04);
      built.add(arch);

      const archTrim = new THREE.Mesh(
        new THREE.BoxGeometry(2.62, 0.24, st.depth + 0.9),
        toonMat(teamCol, { bands: 3 })
      );
      archTrim.position.y = 4.22;
      addOutline(archTrim, 1.03);
      built.add(archTrim);

      const archCrest = new THREE.Mesh(
        new THREE.BoxGeometry(2.75, 0.56, 2.05),
        toonMat(0xffd166, { bands: 3 })
      );
      archCrest.position.y = 5.36;
      addOutline(archCrest, 1.06);
      built.add(archCrest);

      // Raised royal crown spikes atop the gatehouse crest for overhead readability
      for (const cz of [-0.55, 0, 0.55]) {
        const spike = new THREE.Mesh(
          new THREE.ConeGeometry(0.24, 0.58, 5),
          toonMat(0xffe066, { emissive: 0xffb703, emissiveIntensity: 0.25 })
        );
        spike.position.set(0, 5.88, cz);
        addOutline(spike, 1.08);
        built.add(spike);
      }

      // Broken gate stub ghost
      const stub = new THREE.Mesh(
        new THREE.BoxGeometry(1.35, 0.35, st.depth),
        toonMat(0x6c4223, { transparent: true, opacity: 0.5 })
      );
      stub.position.y = 0.2;
      ghost.add(stub);
    } else if (st.kind === 'bridge') {
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(st.width, 0.45, st.depth),
        toonMat(0xffffff, { map: woodTex, bands: 3 })
      );
      deck.position.y = 0.18;
      deck.receiveShadow = true;
      deck.castShadow = true;
      addOutline(deck, 1.02);
      built.add(deck);

      // Double-rail Fat Princess timber bridge with glowing corner lanterns!
      const railMat = toonMat(0x8d5524);
      const ropeMat = toonMat(0xd4a373);
      for (const s of [-1, 1]) {
        const topRail = new THREE.Mesh(new THREE.BoxGeometry(st.width, 0.24, 0.26), ropeMat);
        topRail.position.set(0, 1.26, s * (st.depth / 2 - 0.18));
        addOutline(topRail, 1.05);
        built.add(topRail);
        const lowRail = new THREE.Mesh(new THREE.BoxGeometry(st.width, 0.18, 0.22), railMat);
        lowRail.position.set(0, 0.72, s * (st.depth / 2 - 0.18));
        addOutline(lowRail, 1.05);
        built.add(lowRail);
        let postIdx = 0;
        for (let x = -st.width / 2 + 1; x <= st.width / 2 - 0.5; x += 3.2) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.72, 0.46), railMat);
          post.position.set(x, 0.88, s * (st.depth / 2 - 0.18));
          addOutline(post, 1.06);
          built.add(post);
          const isEnd = postIdx === 0 || x + 3.2 > st.width / 2 - 0.5;
          const knob = new THREE.Mesh(
            new THREE.SphereGeometry(isEnd ? 0.3 : 0.26, 8, 8),
            isEnd
              ? toonMat(0xffe066, { emissive: 0xffb703, emissiveIntensity: 0.75 })
              : ropeMat
          );
          knob.position.set(x, 1.82, s * (st.depth / 2 - 0.18));
          built.add(knob);
          postIdx++;
        }
      }

      // Unbuilt blueprint pilings
      for (const s of [-1, 1]) {
        for (const px of [-3.6, 0, 3.6]) {
          const piling = new THREE.Mesh(
            new THREE.CylinderGeometry(0.32, 0.38, 0.9, 6),
            toonMat(0x7c5432, { transparent: true, opacity: 0.72 })
          );
          piling.position.set(px, 0.25, s * (st.depth / 2 - 0.8));
          ghost.add(piling);
        }
      }
      const blueprint = new THREE.Mesh(
        new THREE.BoxGeometry(st.width, 0.08, st.depth),
        new THREE.MeshBasicMaterial({
          color: 0xffe066,
          transparent: true,
          opacity: 0.26,
        })
      );
      blueprint.position.y = 0.12;
      ghost.add(blueprint);
    } else if (st.kind === 'ladder') {
      const lMat = toonMat(0xb87943);
      for (const s of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.26, 0.26), lMat);
        side.position.set(0, 2.2, s * 1.1);
        side.rotation.z = 0.85;
        addOutline(side, 1.08);
        built.add(side);
      }
      for (let i = -2; i <= 2; i++) {
        const rung = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 2.2), lMat);
        rung.position.set(i * 0.55, 2.2 + i * 0.62, 0);
        built.add(rung);
      }

      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.12, 2.6),
        new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.3 })
      );
      pad.position.y = 0.1;
      ghost.add(pad);
    } else if (st.kind === 'catapult') {
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.85, 2.4),
        toonMat(0xffffff, { map: woodTex, bands: 3 })
      );
      frame.position.y = 0.72;
      frame.castShadow = true;
      addOutline(frame, 1.06);
      built.add(frame);

      for (const sx of [-1.2, 1.2]) {
        for (const sz of [-1.2, 1.2]) {
          const wheel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.55, 0.55, 0.26, 10),
            toonMat(0x4a3525)
          );
          wheel.rotation.x = Math.PI / 2;
          wheel.position.set(sx, 0.55, sz);
          addOutline(wheel, 1.08);
          built.add(wheel);
        }
      }

      arm = new THREE.Group();
      arm.position.set(0, 1.2, 0);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.28, 0.36), toonMat(0xb87943));
      beam.position.set(st.team === 'blue' ? -1.0 : 1.0, 0.8, 0);
      beam.rotation.z = st.team === 'blue' ? -0.45 : 0.45;
      addOutline(beam, 1.08);
      arm.add(beam);
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.48, 0.42, 8),
        toonMat(st.team === 'blue' ? TEAM_COLORS.blue.primary : TEAM_COLORS.red.primary)
      );
      cup.position.set(st.team === 'blue' ? -2.2 : 2.2, 1.4, 0);
      addOutline(cup, 1.08);
      arm.add(cup);
      built.add(arm);

      const pad = new THREE.Mesh(
        new THREE.RingGeometry(1.4, 1.9, 18),
        new THREE.MeshBasicMaterial({
          color: st.team === 'neutral' ? 0xffe066 : TEAM_COLORS[st.team].primary,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.45,
        })
      );
      pad.rotation.x = -Math.PI / 2;
      pad.position.y = 0.08;
      ghost.add(pad);
    } else if (st.kind === 'trap') {
      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(1.28, 1.42, 0.22, 8),
        toonMat(0x3a3b44)
      );
      plate.position.y = 0.12;
      addOutline(plate, 1.07);
      built.add(plate);

      const trigger = new THREE.Mesh(
        new THREE.CylinderGeometry(0.58, 0.58, 0.28, 8),
        toonMat(st.team === 'blue' ? TEAM_COLORS.blue.primary : TEAM_COLORS.red.primary)
      );
      trigger.position.y = 0.18;
      built.add(trigger);

      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.58, 5), toonMat(0xe2e8f0));
        spike.position.set(Math.cos(a) * 0.95, 0.36, Math.sin(a) * 0.95);
        addOutline(spike, 1.1);
        built.add(spike);
      }

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.85, 1.25, 14),
        new THREE.MeshBasicMaterial({ color: 0xffd166, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.08;
      ghost.add(ring);
    }

    built.visible = st.built;
    ghost.visible = !st.built;
    g.add(built, ghost);
    group.add(g);
    structureMeshes.set(st.id, { group: g, built, ghost, arm });
  }

  // Outposts (North & South hilltops)
  const outpostMeshes: WorldVisuals['outpostMeshes'] = new Map();
  for (const op of outposts) {
    const g = new THREE.Group();
    g.position.set(op.x, 0, op.z);

    const platform = new THREE.Mesh(
      new THREE.CylinderGeometry(op.radius + 0.6, op.radius + 1.4, 0.32, 18),
      toonMat(0xd6cfc2, { bands: 3 })
    );
    platform.position.y = 0.14;
    platform.receiveShadow = true;
    addOutline(platform, 1.03);
    g.add(platform);

    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
    });
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(op.radius - 0.55, op.radius + 0.15, 28),
      mat
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.33;
    g.add(ring);

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.18, 5.2, 8),
      toonMat(0x5c3d2e)
    );
    pole.position.y = 2.6;
    pole.castShadow = true;
    addOutline(pole, 1.08);
    g.add(pole);

    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 1.3, 0.16),
      toonMat(0xe2e8f0)
    );
    flag.position.set(1.15, 4.4, 0);
    addOutline(flag, 1.08);
    g.add(flag);
    flags.push({ mesh: flag, phase: op.z * 0.1, baseRotY: 0 });

    // Ornamental stone bollards around every Outpost Mini-Base!
    for (let b = 0; b < 4; b++) {
      const ba = (b / 4) * Math.PI * 2 + Math.PI / 4;
      const bollard = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.34, 0.85, 7),
        toonMat(0x9a958d)
      );
      bollard.position.set(Math.cos(ba) * (op.radius + 0.3), 0.55, Math.sin(ba) * (op.radius + 0.3));
      bollard.castShadow = true;
      addOutline(bollard, 1.09);
      g.add(bollard);
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 6, 6),
        toonMat(0xffd166, { emissive: 0xffb703, emissiveIntensity: 0.45 })
      );
      cap.position.y = 0.52;
      bollard.add(cap);
    }

    group.add(g);
    outpostMeshes.set(op.id, { group: g, flag, ring, mat });
  }

  // Theme-matched Storybook Village Cottages flanking both valleys!
  const cottageSpots: Array<[number, number, number]> = [
    [-19, -28.5, 0.2], [-15, 29.0, -0.15],
    [19, -28.5, -0.2], [15, 29.0, 0.15],
    [-38, -26.5, 0.08], [38, -26.5, -0.08],
    [-38, 26.5, -0.08], [38, 26.5, 0.08],
  ];
  const themeHousePalette: Record<string, { wall: number; roofs: number[]; door: number; win: number; winEm: number }> = {
    meadow:   { wall: 0xf4ead5, roofs: [0xc9303b, 0x2d6fd6, 0xd97706, 0x7c3aed], door: 0x7c4d27, win: 0xffe066, winEm: 0xffb703 },
    canyon:   { wall: 0xe6b88a, roofs: [0xb55d2f, 0xd97f45, 0xa65a28, 0xc96f3a], door: 0x5c3d2e, win: 0xffd166, winEm: 0xff9f1c },
    frost:    { wall: 0x8fa8c2, roofs: [0xeaf6ff, 0xcbe4f5, 0xdbeeff, 0x90e0ef], door: 0x4b5563, win: 0xfff3b0, winEm: 0xffb703 },
    sakura:   { wall: 0xfff0f5, roofs: [0xff8fab, 0xff5d8f, 0xc77dff, 0xffb3c6], door: 0x6b4226, win: 0xffe5ec, winEm: 0xff8fab },
    swamp:    { wall: 0x7a6f56, roofs: [0x3f6e49, 0x527f4b, 0x4b7d53, 0x2f5e3e], door: 0x3b2f2f, win: 0xccff33, winEm: 0x9ef01a },
    autumn:   { wall: 0xeddcc4, roofs: [0xe85d04, 0xdc2f02, 0xffba08, 0xb85124], door: 0x6c4223, win: 0xffe066, winEm: 0xff9f1c },
    jungle:   { wall: 0xc2b280, roofs: [0x208b3a, 0x2d9e49, 0x52b788, 0x1b5e57], door: 0x4a3520, win: 0x9ef01a, winEm: 0x70e000 },
    twilight: { wall: 0x5c5482, roofs: [0x7b2cbf, 0x9d4edd, 0x483d8b, 0xc77dff], door: 0x240046, win: 0xe0aaff, winEm: 0x9d4edd },
    coral:    { wall: 0xfae1a5, roofs: [0x00b4d8, 0x2ec4b6, 0xff6b6b, 0x38b000], door: 0x8d5524, win: 0xfff8d6, winEm: 0xffd166 },
    volcano:  { wall: 0x4a4347, roofs: [0x6b2737, 0x3b3133, 0xff4800, 0x595055], door: 0x241d1e, win: 0xff7b00, winEm: 0xff4800 },
    cloud:    { wall: 0xffffff, roofs: [0x66b3ff, 0xffd166, 0x72efdd, 0x90e0ef], door: 0xd4af37, win: 0xffdf99, winEm: 0xffd166 },
    mushroom: { wall: 0xf5e6d8, roofs: [0xff4d6d, 0xc77dff, 0x80ffdb, 0xff9f1c], door: 0x6f4e37, win: 0x80ffdb, winEm: 0x48bfe3 },
    royal:    { wall: 0xf5ebd1, roofs: [0x1d4ed8, 0xb91c1c, 0xd4af37, 0x2b9348], door: 0x7c4d27, win: 0xffe066, winEm: 0xffb703 },
    cyber:    { wall: 0x3b3f73, roofs: [0x00f5d4, 0xf15bb5, 0x00bbf9, 0x9b5de5], door: 0x1b1d36, win: 0x00f5d4, winEm: 0x00bbf9 },
    mars:     { wall: 0xb8b2b6, roofs: [0xd9534f, 0x4cc9f0, 0xf72585, 0x9e4c30], door: 0x3d373a, win: 0x4cc9f0, winEm: 0x00bbf9 },
  };
  const hp = themeHousePalette[theme.id] ?? themeHousePalette.meadow;
  const cottageWallMat = toonMat(hp.wall, { bands: 3 });
  cottageSpots.forEach(([vx, vz, rot], idx) => {
    const cg = new THREE.Group();
    cg.position.set(vx, 0, vz);
    cg.rotation.y = rot;
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 2.8), cottageWallMat);
    base.position.y = 1.1;
    base.castShadow = true;
    addOutline(base, 1.05);
    cg.add(base);
    const roof = new THREE.Mesh(
      theme.id === 'mushroom' || theme.id === 'mars' || theme.id === 'cyber'
        ? new THREE.SphereGeometry(2.35, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55)
        : new THREE.ConeGeometry(2.75, 2.1, 4),
      toonMat(hp.roofs[idx % hp.roofs.length], { bands: 3 })
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.y = theme.id === 'mushroom' || theme.id === 'mars' || theme.id === 'cyber' ? 2.15 : 3.2;
    roof.castShadow = true;
    addOutline(roof, 1.05);
    cg.add(roof);
    const win = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.65, 0.14),
      toonMat(hp.win, { emissive: hp.winEm, emissiveIntensity: 0.78 })
    );
    win.position.set(0.75, 1.2, 1.42);
    cg.add(win);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.2, 0.14), toonMat(hp.door));
    door.position.set(-0.65, 0.62, 1.42);
    cg.add(door);
    // Stone chimney + warm timber crossbeam framing!
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.4, 0.62), toonMat(0x8b8589));
    chimney.position.set(0.95, 3.65, -0.55);
    chimney.castShadow = true;
    addOutline(chimney, 1.06);
    cg.add(chimney);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.2, 2.92), toonMat(hp.door));
    beam.position.y = 2.12;
    cg.add(beam);
    group.add(cg);
  });

  // Multi-lobe tufted hand-drawn cartoon bushes (inspired by Fat Princess reference art!)
  const decoPositions = [
    [-20, -29], [-12, -29], [12, -29], [20, -29],
    [-20, 29], [-12, 29], [12, 29], [20, 29],
    [-16, -9], [16, -9], [-16, 9], [16, 9],
    [-9.5, -13], [9.5, -13], [-9.5, 13], [9.5, 13],
    [-22, -5.8], [22, -5.8], [-22, 5.8], [22, 5.8],
  ];
  const bushMat = toonMat(theme.bushColor, { bands: 3 });
  for (const [bx, bz] of decoPositions) {
    const bg = new THREE.Group();
    bg.position.set(bx, 0, bz);
    for (const [ox, oy, oz, r] of [
      [0, 0.72, 0, 0.92],
      [-0.68, 0.52, 0.25, 0.68],
      [0.68, 0.54, -0.18, 0.72],
    ]) {
      const lobe = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), bushMat);
      lobe.position.set(ox, oy, oz);
      lobe.scale.set(1.12, 0.82, 1.05);
      lobe.castShadow = true;
      addOutline(lobe, 1.08);
      bg.add(lobe);
    }
    group.add(bg);
  }

  // Hand-drawn chunky River Boulders jutting out of the water (exact Fat Princess vibe!)
  const boulderMat = toonMat(theme.id === 'frost' ? 0xc2d8eb : theme.id === 'volcano' ? 0x3b3133 : 0x8b948c, { bands: 3 });
  const boulderSpots: Array<[number, number, number]> = [
    [-2.8, -7.2, 1.55], [2.4, -8.8, 1.35],
    [-2.2, 7.6, 1.45], [2.6, 8.2, 1.65],
    [-1.4, -15.5, 1.15], [2.1, -21.0, 1.5],
    [-2.5, 15.2, 1.25], [1.6, 21.8, 1.4],
  ];
  for (const [rx, rz, rs] of boulderSpots) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), boulderMat);
    rock.position.set(rx, rs * 0.35, rz);
    rock.scale.set(1.25, 0.78, 1.05);
    rock.rotation.set(0.2, rx * 0.9, 0.15);
    rock.castShadow = true;
    rock.receiveShadow = true;
    addOutline(rock, 1.07);
    group.add(rock);
  }

  // Warm Storybook Irregular Cobblestone Stepping Stones leading from both castles to the bridge!
  const cobbleMat = toonMat(theme.id === 'cyber' ? 0x4cc9f0 : theme.id === 'frost' ? 0xd0e4f2 : 0xdccaa5, { bands: 3 });
  for (const side of [-1, 1]) {
    for (let x = 7; x <= 26; x += 2.6) {
      const st = new THREE.Mesh(
        new THREE.BoxGeometry(1.9 + Math.sin(x) * 0.35, 0.12, 1.55 + Math.cos(x * 1.4) * 0.25),
        cobbleMat
      );
      st.position.set(side * x, 0.05, Math.sin(x * 0.65) * 0.85);
      st.rotation.y = Math.sin(x * 2.1) * 0.2;
      st.receiveShadow = true;
      addOutline(st, 1.04);
      group.add(st);
    }
    // Flanking chunky stepped stone stairways along the castle hill terrace!
    const stairMat = toonMat(theme.id === 'frost' ? 0xb8d4e8 : theme.id === 'volcano' ? 0x524542 : 0xc2b393, { bands: 3 });
    for (let step = 0; step < 5; step++) {
      const stair = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.28 + step * 0.22, 0.95), stairMat);
      stair.position.set(side * 24.5, (0.28 + step * 0.22) * 0.5, -13.5 - step * 0.85);
      stair.castShadow = true;
      stair.receiveShadow = true;
      addOutline(stair, 1.04);
      group.add(stair);
    }
  }

  // Lush Clustered Wildflowers (Blue, Red, Yellow, White) dotting the valley floor!
  const flowerColors = [0x3b82f6, 0xef4444, 0xfacc15, 0xffffff, 0xff8fab];
  const centerMat = toonMat(0xffd166);
  for (let i = 0; i < 64; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const fx = side * (7.2 + ((i * 19.7) % 19.5));
    const fz = ((i * 29.3) % 54) - 27;
    if (Math.abs(fz) < 3.6) continue; // Keep main road clean
    const fg = new THREE.Group();
    fg.position.set(fx, 0.08, fz);
    const petalCol = flowerColors[i % flowerColors.length];
    const pMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), toonMat(petalCol));
    pMesh.scale.set(1.2, 0.55, 1.2);
    addOutline(pMesh, 1.16);
    fg.add(pMesh);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 5, 5), centerMat);
    dot.position.y = 0.14;
    fg.add(dot);
    group.add(fg);
  }

  // Grassy Stepped Cliff Banks lining both river edges!
  const bankMat = toonMat(theme.id === 'frost' ? 0xe3f2fd : theme.id === 'canyon' ? 0xd99b66 : 0x56ab3e, { bands: 3 });
  for (const side of [-1, 1]) {
    for (let z = -28; z <= 28; z += 5.6) {
      if (Math.abs(z) < 4.4 || Math.abs(Math.abs(z) - 18) < 3.6) continue;
      const bank = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.72, 5.2), bankMat);
      bank.position.set(side * 5.85, 0.22, z);
      bank.receiveShadow = true;
      bank.castShadow = true;
      addOutline(bank, 1.05);
      group.add(bank);
    }
  }

  // Biome-specific river props (lily pads / obsidian basalt rocks / icy floes!)
  const padMat = toonMat(
    theme.id === 'canyon' ? 0x4a3228 : theme.id === 'frost' ? 0xe0f7ff : 0x38b000,
    { bands: 3 }
  );
  const padSpots = [
    [-2.4, -10], [2.1, -12.5], [-1.8, 10.5], [2.5, 13.0],
    [-2.2, -23], [2.3, -24.5], [-2.0, 23.5], [2.0, 25],
  ];
  padSpots.forEach(([lx, lz], i) => {
    const geo =
      theme.id === 'canyon' || theme.id === 'volcano'
        ? new THREE.DodecahedronGeometry(0.68, 0)
        : theme.id === 'frost'
          ? new THREE.BoxGeometry(1.35, 0.22, 1.1)
          : new THREE.CylinderGeometry(0.78, 0.78, 0.08, 12, 1, false, 0.3, Math.PI * 1.78);
    const pad = new THREE.Mesh(geo, padMat);
    pad.position.set(lx, theme.id === 'canyon' ? 0.02 : 0.12, lz);
    addOutline(pad, 1.07);
    group.add(pad);
    if (theme.id !== 'canyon' && theme.id !== 'volcano' && theme.id !== 'frost' && i % 2 === 0) {
      const lotus = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 6, 6),
        toonMat(0xffafcc, { emissive: 0xff8fab, emissiveIntensity: 0.25 })
      );
      lotus.position.set(0, 0.14, 0);
      pad.add(lotus);
    }
    lilyPads.push({ mesh: pad, phase: i * 1.1, baseY: theme.id === 'canyon' ? 0.02 : 0.12 });
  });

  // Drifting fluffy cel-shaded storybook clouds framing the horizon (expanded for huge Graybox maps!)
  const cloudMat = toonMat(0xffffff, { bands: 3 });
  const cloudCoords = [
    [-38, 22, -46], [-12, 26, -50], [22, 24, -48], [46, 21, -44],
    [-56, 23, -12], [58, 25, -8],
    [-82, 28, -58], [0, 30, -72], [82, 27, -56], [-94, 24, 22], [94, 26, 18],
    [-42, 29, 64], [40, 27, 62],
  ];
  cloudCoords.forEach(([cx, cy, cz], i) => {
    const cg = new THREE.Group();
    const p1 = new THREE.Mesh(new THREE.SphereGeometry(3.4, 10, 8), cloudMat);
    const p2 = new THREE.Mesh(new THREE.SphereGeometry(2.5, 10, 8), cloudMat);
    p2.position.set(-2.9, -0.5, 0.2);
    const p3 = new THREE.Mesh(new THREE.SphereGeometry(2.7, 10, 8), cloudMat);
    p3.position.set(2.9, -0.4, -0.2);
    cg.add(p1, p2, p3);
    cg.scale.set(1.25, 0.62, 0.85);
    cg.position.set(cx, cy, cz);
    group.add(cg);
    clouds.push({ mesh: cg, speed: 0.65 + (i % 3) * 0.25, baseX: cx });
  });

  return {
    group,
    waterTexture,
    flags,
    flames,
    clouds,
    lilyPads,
    movingPlatforms,
    timedGates,
    hatMachineMeshes,
    resourceMeshes,
    structureMeshes,
    outpostMeshes,
    throneRings,
  };
}
