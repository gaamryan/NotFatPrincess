import * as THREE from 'three';
import { HatClass, Team, UnitClass } from '../types';
import { CLASS_SPECS, TEAM_COLORS } from '../config';
import { addOutline, toonMat } from './shaders';
import { FaceEmotion, getFaceTexture } from './faces';

export interface UnitRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  head: THREE.Group;
  facePlane: THREE.Mesh;
  faceMat: THREE.MeshBasicMaterial;
  currentEmotion: FaceEmotion;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  hatAnchor: THREE.Group;
  weaponAnchor: THREE.Group;
  shieldMesh: THREE.Group;
  capeMesh: THREE.Mesh;
  chargeGlow: THREE.Mesh;
  upgradeHalo: THREE.Mesh;
  playerRing: THREE.Mesh;
  currentClass: UnitClass;
  currentUpgraded: boolean;
  flashMaterials: THREE.MeshToonMaterial[];
  baseColors: Map<THREE.MeshToonMaterial, number>;
}

export interface PrincessRig {
  root: THREE.Group;
  body: THREE.Group;
  skirt: THREE.Mesh;
  torso: THREE.Mesh;
  head: THREE.Group;
  facePlane: THREE.Mesh;
  faceMat: THREE.MeshBasicMaterial;
  currentEmotion: FaceEmotion;
  crown: THREE.Group;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  cape: THREE.Mesh;
  cheeks: THREE.Mesh[];
  glowRing: THREE.Mesh;
}

export function makeHatMesh(hatClass: UnitClass, team: Team, upgraded: boolean): THREE.Group {
  const g = new THREE.Group();
  const teamCol = TEAM_COLORS[team].primary;
  const trimCol = upgraded ? 0xffd166 : TEAM_COLORS[team].dark;

  // Cute spiky Villager hair tuft before putting on any hat/helmet!
  if (hatClass === 'villager') {
    const hairMat = toonMat(0x4a2f22);
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.66, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat
    );
    cap.position.y = -0.18;
    addOutline(cap, 1.07);
    g.add(cap);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.44, 5), hairMat);
      spike.position.set(Math.cos(a) * 0.42, 0.16, Math.sin(a) * 0.42);
      spike.rotation.z = -Math.cos(a) * 0.45;
      spike.rotation.x = Math.sin(a) * 0.45;
      addOutline(spike, 1.08);
      g.add(spike);
    }
    return g;
  }

  if (hatClass === 'worker') {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      toonMat(0xf5a623)
    );
    addOutline(dome, 1.07);
    dome.castShadow = true;
    g.add(dome);

    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.72, 0.08, 12),
      toonMat(0xd48312)
    );
    brim.position.y = 0.04;
    addOutline(brim, 1.06);
    g.add(brim);

    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.57, 0.57, 0.1, 12),
      toonMat(trimCol)
    );
    band.position.y = 0.12;
    g.add(band);

    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 8),
      toonMat(upgraded ? 0xfff3a1 : 0xfff8dc, { emissive: 0xffd166, emissiveIntensity: upgraded ? 0.9 : 0.4 })
    );
    lamp.position.set(0, 0.34, 0.48);
    addOutline(lamp, 1.1);
    g.add(lamp);
  } else if (hatClass === 'warrior') {
    const helm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52, 0.56, 0.56, 10),
      toonMat(upgraded ? 0xb5c6da : 0x8ea0b5)
    );
    helm.position.y = 0.22;
    addOutline(helm, 1.07);
    helm.castShadow = true;
    g.add(helm);

    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.16, 0.26),
      toonMat(0x2f3542)
    );
    visor.position.set(0, 0.18, 0.44);
    g.add(visor);

    const crest = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.42, 0.86),
      toonMat(upgraded ? 0xffd166 : teamCol)
    );
    crest.position.set(0, 0.58, -0.04);
    addOutline(crest, 1.08);
    g.add(crest);

    // Side horns for upgraded champion look
    const hornMat = toonMat(upgraded ? 0xffd166 : 0xf4ede1);
    for (const s of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 6), hornMat);
      horn.position.set(s * 0.56, 0.36, 0.05);
      horn.rotation.z = s * -0.9;
      addOutline(horn, 1.08);
      g.add(horn);
    }
  } else if (hatClass === 'ranger') {
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(0.58, 0.82, 9),
      toonMat(upgraded ? 0x2ec46a : 0x3b9f58)
    );
    cap.position.set(0, 0.36, -0.06);
    cap.rotation.x = -0.25;
    addOutline(cap, 1.07);
    cap.castShadow = true;
    g.add(cap);

    const brim = new THREE.Mesh(
      new THREE.TorusGeometry(0.52, 0.11, 6, 12),
      toonMat(0x246b37)
    );
    brim.rotation.x = Math.PI / 2;
    brim.position.y = 0.05;
    g.add(brim);

    const feather = new THREE.Mesh(
      new THREE.ConeGeometry(0.1, 0.72, 6),
      toonMat(upgraded ? 0xffd166 : 0xff6b6b)
    );
    feather.position.set(0.46, 0.42, -0.1);
    feather.rotation.z = -0.55;
    feather.rotation.x = -0.2;
    addOutline(feather, 1.1);
    g.add(feather);
  } else if (hatClass === 'mage') {
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 0.92, 0.09, 14),
      toonMat(upgraded ? 0x7b2cbf : 0x6f42c1)
    );
    brim.position.y = 0.05;
    addOutline(brim, 1.06);
    g.add(brim);

    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.54, 1.18, 10),
      toonMat(upgraded ? 0x9b5de5 : 0x7e50d6)
    );
    cone.position.set(0, 0.56, -0.1);
    cone.rotation.x = -0.28;
    addOutline(cone, 1.07);
    cone.castShadow = true;
    g.add(cone);

    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      toonMat(upgraded ? 0x72efdd : 0xffd166, {
        emissive: upgraded ? 0x48bfe3 : 0xffb703,
        emissiveIntensity: 0.7,
      })
    );
    star.position.set(0, 0.34, 0.44);
    g.add(star);
  } else if (hatClass === 'priest') {
    const mitre = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.52, 0.72, 8),
      toonMat(upgraded ? 0x2b1d2e : 0xf8f9fa)
    );
    mitre.position.y = 0.32;
    addOutline(mitre, 1.07);
    mitre.castShadow = true;
    g.add(mitre);

    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.62, 0.96),
      toonMat(upgraded ? 0xe63946 : teamCol)
    );
    stripe.position.y = 0.32;
    g.add(stripe);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.52, 0.06, 6, 16),
      toonMat(upgraded ? 0xff595e : 0xffe066, {
        emissive: upgraded ? 0xff2a54 : 0xffd166,
        emissiveIntensity: 0.8,
      })
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.82;
    g.add(halo);
  } else if (hatClass === 'ninja') {
    // Full-head Ninja cloth cowl covering almost the entire head!
    const cowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.71, 18, 14),
      toonMat(0x1b1d36)
    );
    cowl.position.y = -0.22;
    addOutline(cowl, 1.05);
    g.add(cowl);
    // Crimson/gold headband tied above the eyes with flowing knot!
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.69, 0.69, 0.18, 14),
      toonMat(upgraded ? 0xffd166 : 0xef233c)
    );
    band.position.y = 0.08;
    addOutline(band, 1.06);
    g.add(band);
    const knot = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.14, 0.48),
      toonMat(upgraded ? 0xffd166 : 0xef233c)
    );
    knot.position.set(0, 0.08, -0.78);
    g.add(knot);
    // Bright WHITE expressive cartoon eyes with crisp BLACK pupils clearly OUTSIDE the mask!
    for (const s of [-1, 1]) {
      const eyeWhite = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 12, 10),
        toonMat(0xffffff)
      );
      eyeWhite.position.set(s * 0.25, -0.14, 0.65);
      eyeWhite.scale.set(1.22, 0.72, 0.55);
      addOutline(eyeWhite, 1.12);
      g.add(eyeWhite);
      const pupil = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 10, 8),
        toonMat(0x111111)
      );
      pupil.position.set(s * 0.24, -0.14, 0.75);
      g.add(pupil);
      // Fierce slanted ninja brow!
      const brow = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.075, 0.08),
        toonMat(0x111111)
      );
      brow.position.set(s * 0.25, -0.01, 0.74);
      brow.rotation.z = -s * 0.28;
      g.add(brow);
    }
  } else if (hatClass === 'pirate') {
    const tricorn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.78, 0.48, 3),
      toonMat(0x2b1d1d)
    );
    tricorn.position.y = 0.26;
    tricorn.rotation.y = Math.PI / 6;
    addOutline(tricorn, 1.08);
    g.add(tricorn);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), toonMat(0xffffff));
    skull.position.set(0, 0.26, 0.56);
    g.add(skull);
  } else if (hatClass === 'barbarian') {
    const helm = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      toonMat(0x7f4f24)
    );
    helm.position.y = 0.08;
    addOutline(helm, 1.08);
    g.add(helm);
    for (const s of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 6), toonMat(0xf4e4c1));
      horn.position.set(s * 0.56, 0.46, 0);
      horn.rotation.z = -s * 0.75;
      addOutline(horn, 1.1);
      g.add(horn);
    }
  } else if (hatClass === 'thief') {
    const hood = new THREE.Mesh(
      new THREE.ConeGeometry(0.68, 0.85, 8),
      toonMat(0x5e548e)
    );
    hood.position.set(0, 0.34, -0.06);
    hood.rotation.x = -0.22;
    addOutline(hood, 1.08);
    g.add(hood);
  }

  return g;
}

function makeWeaponMesh(unitClass: UnitClass, upgraded: boolean): THREE.Group {
  const g = new THREE.Group();

  if (unitClass === 'worker') {
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.11, 1.85, 7),
      toonMat(0x8d5524)
    );
    handle.position.y = 0.78;
    addOutline(handle, 1.12);
    g.add(handle);

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(upgraded ? 1.18 : 1.02, 0.54, 0.54),
      toonMat(upgraded ? 0xffb703 : 0x9aa5b1)
    );
    head.position.y = 1.62;
    addOutline(head, 1.1);
    g.add(head);

    const band = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.6, 0.6),
      toonMat(0x4a3b32)
    );
    band.position.y = 1.62;
    g.add(band);
  } else if (unitClass === 'warrior') {
    const hilt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.095, 0.52, 6),
      toonMat(0x5c3d2e)
    );
    hilt.position.y = 0.18;
    g.add(hilt);

    const pommel = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 8, 8),
      toonMat(0xffd166)
    );
    pommel.position.y = -0.06;
    addOutline(pommel, 1.12);
    g.add(pommel);

    const guard = new THREE.Mesh(
      new THREE.BoxGeometry(upgraded ? 0.96 : 0.82, 0.18, 0.24),
      toonMat(upgraded ? 0xffd166 : 0xb8c2cc)
    );
    guard.position.y = 0.44;
    addOutline(guard, 1.1);
    g.add(guard);

    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(upgraded ? 0.54 : 0.42, upgraded ? 2.55 : 2.1, 0.13),
      toonMat(upgraded ? 0xffe599 : 0xe2e8f0)
    );
    blade.position.y = upgraded ? 1.66 : 1.44;
    addOutline(blade, 1.12);
    g.add(blade);
  } else if (unitClass === 'ranger') {
    const bow = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.11, 7, 14, Math.PI * 1.14),
      toonMat(upgraded ? 0x2ec4b6 : 0x8d5524)
    );
    bow.rotation.z = -Math.PI * 0.57;
    bow.rotation.y = Math.PI / 2;
    bow.position.set(0, 0.65, 0.22);
    addOutline(bow, 1.12);
    g.add(bow);

    const arrow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 1.5, 6),
      toonMat(0xf4e4c1)
    );
    arrow.rotation.x = Math.PI / 2;
    arrow.position.set(0, 0.65, 0.36);
    addOutline(arrow, 1.14);
    g.add(arrow);

    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.32, 6),
      toonMat(upgraded ? 0x72efdd : 0xcbd5e1)
    );
    tip.rotation.x = Math.PI / 2;
    tip.position.set(0, 0.65, 1.12);
    addOutline(tip, 1.12);
    g.add(tip);
  } else if (unitClass === 'mage') {
    const staff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.115, 2.2, 7),
      toonMat(0x6c4223)
    );
    staff.position.y = 0.92;
    addOutline(staff, 1.12);
    g.add(staff);

    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 12, 12),
      toonMat(upgraded ? 0x72efdd : 0xff6b35, {
        emissive: upgraded ? 0x00b4d8 : 0xff4500,
        emissiveIntensity: 0.95,
      })
    );
    orb.position.y = 2.08;
    addOutline(orb, 1.1);
    g.add(orb);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.06, 6, 14),
      toonMat(upgraded ? 0xe0fbfc : 0xffd166)
    );
    halo.position.y = 2.08;
    halo.rotation.x = Math.PI * 0.35;
    g.add(halo);
  } else if (unitClass === 'priest') {
    const staff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.115, 2.1, 7),
      toonMat(0xe9ecef)
    );
    staff.position.y = 0.88;
    addOutline(staff, 1.12);
    g.add(staff);

    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      toonMat(upgraded ? 0xff4d6d : 0x80ffdb, {
        emissive: upgraded ? 0xd90429 : 0x48bfe3,
        emissiveIntensity: 0.9,
      })
    );
    gem.position.y = 2.02;
    addOutline(gem, 1.1);
    g.add(gem);

    const crossBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.2, 0.16),
      toonMat(upgraded ? 0xff4d6d : 0xffd166)
    );
    crossBar.position.y = 1.62;
    addOutline(crossBar, 1.1);
    g.add(crossBar);
  } else if (unitClass === 'ninja') {
    // Sleek slightly-curved Katana blade with wrapped hilt & round gold tsuba guard!
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.65, 6), toonMat(0x1b1d36));
    hilt.position.y = 0.2;
    g.add(hilt);
    const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 12), toonMat(0xffd166));
    tsuba.position.y = 0.54;
    addOutline(tsuba, 1.12);
    g.add(tsuba);
    const lowerBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 1.25, 0.18),
      toonMat(upgraded ? 0xef233c : 0xeef2f6)
    );
    lowerBlade.position.set(0, 1.15, 0.02);
    addOutline(lowerBlade, 1.12);
    g.add(lowerBlade);
    const upperBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, 1.15, 0.14),
      toonMat(upgraded ? 0xff4d6d : 0xffffff)
    );
    upperBlade.position.set(0, 2.26, -0.06);
    upperBlade.rotation.x = -0.14;
    addOutline(upperBlade, 1.12);
    g.add(upperBlade);
  } else if (unitClass === 'pirate') {
    // Giant chunky cutlass blade!
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 2.15, 0.44),
      toonMat(upgraded ? 0xffd166 : 0xcbd5e1)
    );
    blade.position.y = 1.18;
    addOutline(blade, 1.12);
    g.add(blade);
    const guard = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), toonMat(0xffb703));
    guard.position.y = 0.22;
    g.add(guard);
  } else if (unitClass === 'barbarian') {
    // Colossal DOUBLE-SIDED TWO-HANDED BATTLEAXE (twin curved crescent blades + top spike!)
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.125, 2.95, 8),
      toonMat(0x5c3d2e)
    );
    shaft.position.y = 1.25;
    addOutline(shaft, 1.1);
    g.add(shaft);
    // Heavy gold pommel & iron collar
    const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), toonMat(0xffd166));
    pommel.position.y = -0.22;
    addOutline(pommel, 1.1);
    g.add(pommel);
    const hub = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.52, 0.34), toonMat(0x495057));
    hub.position.y = 2.25;
    addOutline(hub, 1.08);
    g.add(hub);
    // Twin curved double-sided axe blades!
    const bladeColor = upgraded ? 0xff6b35 : 0xdbe2e8;
    const edgeColor = upgraded ? 0xffd166 : 0xffffff;
    for (const s of [-1, 1]) {
      const blade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.72, 0.72, 0.16, 12, 1, false, 0, Math.PI),
        toonMat(bladeColor)
      );
      blade.rotation.x = Math.PI / 2;
      blade.rotation.z = s < 0 ? Math.PI : 0;
      blade.position.set(s * 0.28, 2.25, 0);
      blade.scale.set(1.18, 1.0, 1.0);
      addOutline(blade, 1.08);
      g.add(blade);
      const edge = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 1.32, 0.1),
        toonMat(edgeColor)
      );
      edge.position.set(s * 1.02, 2.25, 0);
      g.add(edge);
    }
    // Top spear spike!
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 6), toonMat(edgeColor));
    spike.position.y = 2.86;
    addOutline(spike, 1.1);
    g.add(spike);
  } else if (unitClass === 'thief') {
    // Oversized gleaming rogue dagger!
    const blade = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 1.55, 4),
      toonMat(upgraded ? 0x80ffdb : 0xe9ecef)
    );
    blade.position.y = 0.92;
    addOutline(blade, 1.12);
    g.add(blade);
  }

  return g;
}

export function createUnitRig(team: Team, unitClass: UnitClass, isPlayer: boolean): UnitRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const flashMaterials: THREE.MeshToonMaterial[] = [];
  const baseColors = new Map<THREE.MeshToonMaterial, number>();
  const regMat = (color: number) => {
    const m = toonMat(color);
    flashMaterials.push(m);
    baseColors.set(m, color);
    return m;
  };

  const teamCol = TEAM_COLORS[team].primary;
  const darkCol = TEAM_COLORS[team].dark;
  const skinMat = regMat(0xffd7b5);
  const tunicMat = regMat(teamCol);
  const bootMat = regMat(0x5b3b29);

  // Subtle player spotlight ring on ground
  const playerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.82, 1.08, 28),
    new THREE.MeshBasicMaterial({
      color: isPlayer ? 0xffe066 : teamCol,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: isPlayer ? 0.92 : 0.25,
    })
  );
  playerRing.rotation.x = -Math.PI / 2;
  playerRing.position.y = 0.04;
  root.add(playerRing);

  // Soft blob shadow
  const blobShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 16),
    new THREE.MeshBasicMaterial({
      color: 0x1b2b18,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    })
  );
  blobShadow.rotation.x = -Math.PI / 2;
  blobShadow.position.y = 0.025;
  root.add(blobShadow);

  // Charge glow ring
  const chargeGlow = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 1.28, 24),
    new THREE.MeshBasicMaterial({
      color: 0xffd166,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    })
  );
  chargeGlow.rotation.x = -Math.PI / 2;
  chargeGlow.position.y = 0.09;
  root.add(chargeGlow);

  // Upgraded class golden halo at feet
  const upgradeHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.64, 0.78, 20),
    new THREE.MeshBasicMaterial({
      color: 0xffd166,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    })
  );
  upgradeHalo.rotation.x = -Math.PI / 2;
  upgradeHalo.position.y = 0.06;
  root.add(upgradeHalo);

  // Chunky cartoon legs with forward-pointing rounded boots for crisp stride readability!
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.24, 0.44, 0);
  const legGeo = new THREE.CapsuleGeometry(0.14, 0.16, 4, 8);
  const lLegMesh = new THREE.Mesh(legGeo, bootMat);
  lLegMesh.position.y = -0.18;
  addOutline(lLegMesh, 1.12);
  leftLeg.add(lLegMesh);
  const lBoot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.36), bootMat);
  lBoot.position.set(0, -0.34, 0.08);
  addOutline(lBoot, 1.1);
  leftLeg.add(lBoot);
  bodyPivot.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.24, 0.44, 0);
  const rLegMesh = new THREE.Mesh(legGeo, bootMat);
  rLegMesh.position.y = -0.18;
  addOutline(rLegMesh, 1.12);
  rightLeg.add(rLegMesh);
  const rBoot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.36), bootMat);
  rBoot.position.set(0, -0.34, 0.08);
  addOutline(rBoot, 1.1);
  rightLeg.add(rBoot);
  bodyPivot.add(rightLeg);

  // Expressive sculpted chibi torso: flared tunic skirt + chest + gold-trimmed collar!
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.38, 0.56, 12),
    tunicMat
  );
  torso.position.y = 0.88;
  torso.castShadow = true;
  addOutline(torso, 1.07);
  bodyPivot.add(torso);

  const tunicSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.56, 0.32, 12),
    tunicMat
  );
  tunicSkirt.position.y = 0.48;
  tunicSkirt.castShadow = true;
  addOutline(tunicSkirt, 1.07);
  bodyPivot.add(tunicSkirt);

  // Warm cream/gold center tunic trim + collar ring!
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.38, 0.085, 6, 14),
    toonMat(0xfff3d1)
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.14;
  addOutline(collar, 1.08);
  bodyPivot.add(collar);

  const chestStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.52, 0.12),
    toonMat(0xffd166)
  );
  chestStripe.position.set(0, 0.86, 0.38);
  bodyPivot.add(chestStripe);

  // Chunky puffed shoulders for crisp arm-swing silhouettes!
  for (const sx of [-1, 1]) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 10, 8),
      regMat(darkCol)
    );
    puff.position.set(sx * 0.5, 1.02, 0);
    puff.castShadow = true;
    addOutline(puff, 1.1);
    bodyPivot.add(puff);
  }

  // Leather Belt & gold buckle
  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.43, 0.15, 12),
    toonMat(0x5c3d2e)
  );
  belt.position.y = 0.62;
  addOutline(belt, 1.06);
  bodyPivot.add(belt);

  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.17, 0.12),
    toonMat(0xffd166)
  );
  buckle.position.set(0, 0.62, 0.41);
  bodyPivot.add(buckle);

  // 25% BIGGER chunky chibi head so expressive faces & hats pop unmistakably!
  const head = new THREE.Group();
  head.position.set(0, 1.68, 0);
  head.scale.setScalar(1.25);
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.68, 16, 14), skinMat);
  headMesh.castShadow = true;
  addOutline(headMesh, 1.075);
  head.add(headMesh);

  // Cute chibi ears peeking under hats
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), skinMat);
    ear.position.set(s * 0.64, -0.02, -0.04);
    addOutline(ear, 1.12);
    head.add(ear);
  }

  // Curved spherical face patch wrapped tightly onto the front (+Z) of the head!
  const faceMat = new THREE.MeshBasicMaterial({
    map: getFaceTexture('neutral', false),
    transparent: false,
    depthTest: true,
  });
  const facePlane = new THREE.Mesh(
    new THREE.SphereGeometry(0.698, 22, 16, Math.PI * 0.5 - 0.66, 1.32, 0.94, 1.2),
    faceMat
  );
  head.add(facePlane);

  const hatAnchor = new THREE.Group();
  hatAnchor.position.set(0, 0.34, 0);
  hatAnchor.scale.setScalar(1.26);
  head.add(hatAnchor);
  bodyPivot.add(head);

  // Subtle flowing team cape / scarf behind torso for heroic silhouette & motion
  const capeMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.68, 0.08),
    toonMat(darkCol)
  );
  capeMesh.position.set(0, 0.72, -0.5);
  capeMesh.rotation.x = 0.25;
  addOutline(capeMesh, 1.07);
  bodyPivot.add(capeMesh);

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.56, 0.92, 0);
  const lArmMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.22, 4, 8), skinMat);
  lArmMesh.position.y = -0.14;
  addOutline(lArmMesh, 1.12);
  leftArm.add(lArmMesh);
  bodyPivot.add(leftArm);

  // Detailed round golden-rimmed Fat Princess Warrior Shield (bull's-eye concentric rings!)
  const shieldMesh = new THREE.Group();
  const sRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.62, 0.14, 18),
    toonMat(0xffd166)
  );
  sRim.rotation.z = Math.PI / 2;
  addOutline(sRim, 1.09);
  shieldMesh.add(sRim);
  const sFace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.49, 0.49, 0.16, 18),
    toonMat(teamCol)
  );
  sFace.rotation.z = Math.PI / 2;
  shieldMesh.add(sFace);
  const sInner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.18, 16),
    toonMat(0xffd166)
  );
  sInner.rotation.z = Math.PI / 2;
  shieldMesh.add(sInner);
  const sBoss = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 10),
    toonMat(0xffe599)
  );
  sBoss.position.x = -0.1;
  shieldMesh.add(sBoss);
  shieldMesh.position.set(-0.32, -0.02, 0.24);
  shieldMesh.visible = false;
  leftArm.add(shieldMesh);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.56, 0.92, 0);
  const rArmMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.22, 4, 8), skinMat);
  rArmMesh.position.y = -0.14;
  addOutline(rArmMesh, 1.12);
  rightArm.add(rArmMesh);
  bodyPivot.add(rightArm);

  const weaponAnchor = new THREE.Group();
  weaponAnchor.position.set(0.08, -0.22, 0.22);
  weaponAnchor.rotation.x = 0.65;
  rightArm.add(weaponAnchor);

  const rig: UnitRig = {
    root,
    bodyPivot,
    head,
    facePlane,
    faceMat,
    currentEmotion: 'neutral',
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    hatAnchor,
    weaponAnchor,
    shieldMesh,
    capeMesh,
    chargeGlow,
    upgradeHalo,
    playerRing,
    currentClass: 'villager',
    currentUpgraded: false,
    flashMaterials,
    baseColors,
  };

  updateUnitRigClass(rig, team, unitClass, false);
  return rig;
}

export function updateUnitRigClass(
  rig: UnitRig,
  team: Team,
  unitClass: UnitClass,
  upgraded: boolean
): void {
  if (rig.currentClass === unitClass && rig.currentUpgraded === upgraded) return;
  rig.currentClass = unitClass;
  rig.currentUpgraded = upgraded;

  while (rig.hatAnchor.children.length > 0) rig.hatAnchor.remove(rig.hatAnchor.children[0]);
  while (rig.weaponAnchor.children.length > 0) rig.weaponAnchor.remove(rig.weaponAnchor.children[0]);

  rig.hatAnchor.add(makeHatMesh(unitClass, team, upgraded));
  const weapon = makeWeaponMesh(unitClass, upgraded);
  rig.weaponAnchor.add(weapon);
  rig.shieldMesh.visible = unitClass === 'warrior';
  (rig.upgradeHalo.material as THREE.MeshBasicMaterial).opacity = upgraded ? 0.72 : 0;
}

export function createPrincessRig(team: Team): PrincessRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const teamCol = TEAM_COLORS[team].primary;
  const gownColor = team === 'blue' ? 0x5ab4ff : 0xff6b8b;
  const hairColor = team === 'blue' ? 0xffe066 : 0xffa94d;

  // Ground halo so players always spot the princess in chaos!
  const glowRing = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.55, 28),
    new THREE.MeshBasicMaterial({
      color: teamCol,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7,
    })
  );
  glowRing.rotation.x = -Math.PI / 2;
  glowRing.position.y = 0.05;
  root.add(glowRing);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.0, 18),
    new THREE.MeshBasicMaterial({
      color: 0x1b2b18,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  // Poofy royal skirt (scales dynamically with weight tier!)
  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.92, 1.15, 16),
    toonMat(gownColor)
  );
  skirt.position.y = 0.58;
  skirt.castShadow = true;
  addOutline(skirt, 1.07);
  body.add(skirt);

  // White lace trim & iconic front royal bow!
  const trim = new THREE.Mesh(
    new THREE.TorusGeometry(0.88, 0.09, 6, 18),
    toonMat(0xffffff)
  );
  trim.rotation.x = Math.PI / 2;
  trim.position.y = 0.08;
  skirt.add(trim);

  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, 0.44, 0.56);
  const bowMat = toonMat(0xffffff);
  for (const s of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), bowMat);
    loop.position.set(s * 0.2, 0, 0);
    loop.scale.set(1.25, 0.85, 0.55);
    addOutline(loop, 1.1);
    bowGroup.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), bowMat);
  addOutline(knot, 1.12);
  bowGroup.add(knot);
  skirt.add(bowGroup);

  // Torso
  const torso = new THREE.Mesh(
    new THREE.SphereGeometry(0.52, 12, 10),
    toonMat(gownColor)
  );
  torso.position.y = 1.2;
  torso.castShadow = true;
  addOutline(torso, 1.07);
  body.add(torso);

  // Arms
  const leftArm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.14, 0.28, 4, 8),
    toonMat(0xffe0c2)
  );
  leftArm.position.set(-0.62, 1.18, 0.12);
  leftArm.rotation.z = 0.5;
  addOutline(leftArm, 1.1);
  body.add(leftArm);

  const rightArm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.14, 0.28, 4, 8),
    toonMat(0xffe0c2)
  );
  rightArm.position.set(0.62, 1.18, 0.12);
  rightArm.rotation.z = -0.5;
  addOutline(rightArm, 1.1);
  body.add(rightArm);

  // Oversized expressive Royal Head
  const head = new THREE.Group();
  head.position.set(0, 1.98, 0);
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 14), toonMat(0xffe0c2));
  headMesh.castShadow = true;
  addOutline(headMesh, 1.075);
  head.add(headMesh);

  // Storybook hair puff & side curls
  const hairBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.78, 12, 10),
    toonMat(hairColor)
  );
  hairBack.position.set(0, 0.08, -0.22);
  addOutline(hairBack, 1.06);
  head.add(hairBack);

  for (const s of [-1, 1]) {
    const curl = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), toonMat(hairColor));
    curl.position.set(s * 0.68, -0.14, -0.08);
    addOutline(curl, 1.08);
    head.add(curl);
  }

  // Curved spherical Princess face patch wrapped cleanly around her head!
  const faceMat = new THREE.MeshBasicMaterial({ map: getFaceTexture('neutral', true) });
  const facePlane = new THREE.Mesh(
    new THREE.SphereGeometry(0.738, 22, 16, Math.PI * 0.5 - 0.66, 1.32, 0.94, 1.2),
    faceMat
  );
  head.add(facePlane);

  const cheeks: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const cheek = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff8fa3, transparent: true, opacity: 0.72 })
    );
    cheek.position.set(s * 0.42, -0.1, 0.52);
    cheek.scale.set(1.2, 0.78, 0.4);
    head.add(cheek);
    cheeks.push(cheek);
  }

  // Royal trailing velvet cape
  const cape = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 1.15, 0.12),
    toonMat(teamCol)
  );
  cape.position.set(0, 1.0, -0.68);
  cape.rotation.x = 0.28;
  addOutline(cape, 1.06);
  body.add(cape);

  // Golden Crown
  const crown = new THREE.Group();
  crown.position.set(0, 0.66, 0);
  crown.scale.setScalar(1.22);
  const cBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.32, 0.22, 8),
    toonMat(0xffd166, { emissive: 0xffb703, emissiveIntensity: 0.35 })
  );
  addOutline(cBase, 1.08);
  crown.add(cBase);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 5), toonMat(0xffe066));
    spike.position.set(Math.cos(a) * 0.31, 0.2, Math.sin(a) * 0.31);
    crown.add(spike);
  }
  const jewel = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.1, 0),
    toonMat(teamCol, { emissive: teamCol, emissiveIntensity: 0.5 })
  );
  jewel.position.set(0, 0.06, 0.34);
  crown.add(jewel);
  head.add(crown);

  body.add(head);

  return {
    root,
    body,
    skirt,
    torso,
    head,
    facePlane,
    faceMat,
    currentEmotion: 'neutral',
    crown,
    leftArm,
    rightArm,
    cape,
    cheeks,
    glowRing,
  };
}

export function createCakeMesh(): THREE.Group {
  const g = new THREE.Group();
  // Plate
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.52, 0.08, 14),
    toonMat(0xffffff)
  );
  addOutline(plate, 1.07);
  g.add(plate);

  // Sponge wedge
  const sponge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.48, 0.38, 3, 1, false, 0, Math.PI * 1.15),
    toonMat(0xffe194)
  );
  sponge.position.y = 0.24;
  sponge.scale.set(1.15, 1, 0.9);
  addOutline(sponge, 1.08);
  sponge.castShadow = true;
  g.add(sponge);

  // Strawberry frosting top
  const frosting = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 0.14, 3, 1, false, 0, Math.PI * 1.15),
    toonMat(0xff8fab)
  );
  frosting.position.y = 0.44;
  frosting.scale.set(1.15, 1, 0.9);
  addOutline(frosting, 1.08);
  g.add(frosting);

  // Cherry on top
  const cherry = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 8, 8),
    toonMat(0xe63946, { emissive: 0xa11d2b, emissiveIntensity: 0.25 })
  );
  cherry.position.set(0.05, 0.62, 0.05);
  addOutline(cherry, 1.12);
  g.add(cherry);

  return g;
}

export function createDroppedHatMesh(hatClass: HatClass): THREE.Group {
  const g = new THREE.Group();
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.48, 0.68, 18),
    new THREE.MeshBasicMaterial({
      color: CLASS_SPECS[hatClass].color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.05;
  g.add(halo);

  const hat = makeHatMesh(hatClass, 'blue', false);
  hat.position.y = 0.28;
  hat.scale.setScalar(0.95);
  g.add(hat);
  return g;
}

export function createProjectileMesh(kind: string, team: Team): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'arrow' || kind === 'power_arrow' || kind === 'shotgun_arrow') {
    const col = kind === 'power_arrow' ? 0xffd166 : kind === 'shotgun_arrow' ? 0x52b788 : 0xf4e4c1;
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 1.1, 6),
      toonMat(0x8d5524)
    );
    shaft.rotation.x = Math.PI / 2;
    g.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 6), toonMat(col, { emissive: kind === 'power_arrow' ? 0xffb703 : 0x000000, emissiveIntensity: 0.6 }));
    tip.rotation.x = Math.PI / 2;
    tip.position.z = 0.6;
    g.add(tip);
  } else if (kind === 'fireball') {
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 10, 10),
      toonMat(0xff9f1c, { emissive: 0xff4500, emissiveIntensity: 0.95 })
    );
    addOutline(core, 1.12, 0x7f1d1d);
    g.add(core);
  } else if (kind === 'ice_shard') {
    const shard = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.4, 0),
      toonMat(0x90e0ef, { emissive: 0x00b4d8, emissiveIntensity: 0.75 })
    );
    shard.scale.set(0.75, 0.75, 1.5);
    addOutline(shard, 1.12, 0x023e8a);
    g.add(shard);
  } else if (kind === 'bomb') {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 10), toonMat(0x2b2d42));
    addOutline(ball, 1.1);
    g.add(ball);
    const spark = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 6, 6),
      toonMat(0xffe066, { emissive: 0xff595e, emissiveIntensity: 1.0 })
    );
    spark.position.set(0, 0.48, 0);
    g.add(spark);
  } else if (kind === 'boulder') {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), toonMat(0x8d8680));
    addOutline(rock, 1.08);
    rock.castShadow = true;
    g.add(rock);
    const band = new THREE.Mesh(
      new THREE.SphereGeometry(0.98, 8, 8),
      new THREE.MeshBasicMaterial({
        color: TEAM_COLORS[team].primary,
        transparent: true,
        opacity: 0.18,
      })
    );
    g.add(band);
  }
  return g;
}
