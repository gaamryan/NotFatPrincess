import * as THREE from 'three';
import { addOutline, toonMat } from './shaders';

export type MountKind = 'pony' | 'boar' | 'hoverbike' | 'llama';

export interface MountSpec {
  kind: MountKind;
  name: string;
  emoji: string;
  speedMult: number;
  baseCapacity: number;
  maxCapacity: number;
  bodyColor: number;
  accentColor: number;
}

export const MOUNT_SPECS: Record<MountKind, MountSpec> = {
  pony: { kind: 'pony', name: 'Royal Pony', emoji: '🐴', speedMult: 1.65, baseCapacity: 1, maxCapacity: 4, bodyColor: 0xf4e4c1, accentColor: 0x8d5524 },
  boar: { kind: 'boar', name: 'War Boar', emoji: '🐗', speedMult: 1.55, baseCapacity: 2, maxCapacity: 4, bodyColor: 0x7c4d27, accentColor: 0xfff3d1 },
  hoverbike: { kind: 'hoverbike', name: 'Hover Bike', emoji: '🏍️', speedMult: 1.82, baseCapacity: 2, maxCapacity: 4, bodyColor: 0x38bdf8, accentColor: 0x00f5d4 },
  llama: { kind: 'llama', name: 'Battle Llama', emoji: '🦙', speedMult: 1.58, baseCapacity: 2, maxCapacity: 4, bodyColor: 0xf8f9fa, accentColor: 0xff8fab },
};

function addCuteEyes(parent: THREE.Group, zFront: number, yEye: number, dx: number, size = 0.085): void {
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x22171b });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xff8fa3, transparent: true, opacity: 0.8 });
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(size, 8, 8), eyeMat);
    eye.position.set(s * dx, yEye, zFront);
    eye.scale.set(0.9, 1.22, 0.5);
    parent.add(eye);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(size * 0.42, 6, 6), glintMat);
    glint.position.set(s * dx - 0.015, yEye + size * 0.36, zFront + size * 0.42);
    parent.add(glint);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(size * 0.85, 6, 6), cheekMat);
    cheek.position.set(s * (dx + 0.09), yEye - size * 0.95, zFront - 0.02);
    cheek.scale.set(1.25, 0.65, 0.35);
    parent.add(cheek);
  }
}

export function createMountMesh(kind: MountKind): THREE.Group {
  const spec = MOUNT_SPECS[kind];
  const g = new THREE.Group();

  // Crisp glowing selection ring
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.02, 1.28, 20),
    new THREE.MeshBasicMaterial({ color: spec.accentColor, side: THREE.DoubleSide, transparent: true, opacity: 0.52 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  g.add(ring);

  if (kind === 'hoverbike') {
    // Sleek chunky sci-fi hover bike with twin glowing thrusters, windshield & headlights!
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.52, 2.55), toonMat(spec.bodyColor));
    hull.position.y = 0.68;
    hull.castShadow = true;
    addOutline(hull, 1.07);
    g.add(hull);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.95, 6), toonMat(0x0ea5e9));
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 0.68, 1.6);
    addOutline(nose, 1.07);
    g.add(nose);

    const shield = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.52, 0.14),
      toonMat(0x00f5d4, { emissive: 0x00bbf9, emissiveIntensity: 0.5, transparent: true, opacity: 0.78 })
    );
    shield.position.set(0, 1.12, 0.95);
    shield.rotation.x = -0.5;
    g.add(shield);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.2, 1.45), toonMat(0x1e293b));
    seat.position.set(0, 0.98, -0.2);
    g.add(seat);

    for (const s of [-0.36, 0.36]) {
      const thruster = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.34, 0.6, 8),
        toonMat(spec.accentColor, { emissive: spec.accentColor, emissiveIntensity: 0.9 })
      );
      thruster.rotation.x = Math.PI / 2;
      thruster.position.set(s, 0.62, -1.4);
      g.add(thruster);
    }

    const handle = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 0.18), toonMat(0xf8fafc));
    handle.position.set(0, 1.18, 0.78);
    g.add(handle);
    return g;
  }

  // Chunky expressive quadruped mount (pony / boar / llama!)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.18, 8, 12), toonMat(spec.bodyColor));
  torso.rotation.x = Math.PI / 2;
  torso.position.y = 0.88;
  torso.castShadow = true;
  addOutline(torso, 1.07);
  g.add(torso);

  // Plush royal saddle blanket + leather saddle
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.35, 1.05), toonMat(spec.accentColor));
  blanket.position.set(0, 1.32, -0.05);
  addOutline(blanket, 1.06);
  g.add(blanket);

  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.18, 0.76), toonMat(0x5c3d2e));
  saddle.position.set(0, 1.52, -0.05);
  g.add(saddle);

  // Cute expressive head group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, kind === 'llama' ? 1.85 : 1.4, 1.02);
  g.add(headGroup);

  if (kind === 'llama') {
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.9, 8), toonMat(spec.bodyColor));
    neck.position.set(0, 1.38, 0.78);
    neck.rotation.x = 0.25;
    addOutline(neck, 1.08);
    g.add(neck);
    // Cute pink llama scarf!
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.1, 6, 12), toonMat(0xff8fab));
    scarf.rotation.x = Math.PI / 2;
    scarf.position.set(0, 1.25, 0.76);
    g.add(scarf);
  }

  const headMesh = new THREE.Mesh(
    new THREE.SphereGeometry(kind === 'boar' ? 0.54 : 0.48, 12, 10),
    toonMat(spec.bodyColor)
  );
  headMesh.scale.set(1.0, 0.95, 1.18);
  headMesh.castShadow = true;
  addOutline(headMesh, 1.08);
  headGroup.add(headMesh);

  // Big sparkly chibi mount eyes & rosy cheeks!
  addCuteEyes(headGroup, 0.46, 0.08, 0.22, 0.09);

  // Snout / Muzzle
  const snout = new THREE.Mesh(
    new THREE.SphereGeometry(kind === 'boar' ? 0.24 : 0.18, 8, 8),
    toonMat(kind === 'boar' ? 0xff9aa2 : 0xffe0c2)
  );
  snout.position.set(0, -0.1, 0.52);
  snout.scale.set(1.25, 0.85, 0.75);
  addOutline(snout, 1.09);
  headGroup.add(snout);

  // Cute ears
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(
      new THREE.ConeGeometry(0.13, kind === 'llama' ? 0.46 : 0.3, 6),
      toonMat(spec.bodyColor)
    );
    ear.position.set(s * 0.28, 0.44, -0.05);
    ear.rotation.z = s * -0.25;
    addOutline(ear, 1.1);
    headGroup.add(ear);
  }

  if (kind === 'pony') {
    // Flowing royal mane & tail!
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 0.65), toonMat(0x8d5524));
    mane.position.set(0, 0.35, -0.35);
    addOutline(mane, 1.08);
    headGroup.add(mane);
  } else if (kind === 'boar') {
    // Curved ivory boar tusks!
    for (const s of [-1, 1]) {
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 6), toonMat(0xfff8dc));
      tusk.position.set(s * 0.3, -0.14, 0.44);
      tusk.rotation.x = 0.75;
      tusk.rotation.z = s * -0.35;
      addOutline(tusk, 1.12);
      headGroup.add(tusk);
    }
  }

  // Fluffy wagging tail
  const tail = new THREE.Mesh(
    new THREE.SphereGeometry(kind === 'pony' ? 0.22 : 0.16, 8, 8),
    toonMat(spec.accentColor)
  );
  tail.position.set(0, 0.96, -1.05);
  addOutline(tail, 1.09);
  g.add(tail);

  // Sturdy hooves / legs
  for (const [lx, lz] of [[-0.36, 0.56], [0.36, 0.56], [-0.36, -0.56], [0.36, -0.56]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.68, 7), toonMat(spec.bodyColor));
    leg.position.set(lx, 0.38, lz);
    addOutline(leg, 1.1);
    g.add(leg);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.14, 7), toonMat(0x3a2a24));
    hoof.position.set(lx, 0.08, lz);
    g.add(hoof);
  }

  return g;
}
