import * as THREE from 'three';
import { addOutline, toonMat } from './shaders';

export type MountKind = 'pony' | 'boar' | 'hoverbike' | 'llama';

export interface MountSpec {
  kind: MountKind;
  name: string;
  emoji: string;
  speedMult: number;
  bodyColor: number;
  accentColor: number;
}

export const MOUNT_SPECS: Record<MountKind, MountSpec> = {
  pony: { kind: 'pony', name: 'Royal Pony', emoji: '🐴', speedMult: 1.65, bodyColor: 0xf4e4c1, accentColor: 0x8d5524 },
  boar: { kind: 'boar', name: 'War Boar', emoji: '🐗', speedMult: 1.55, bodyColor: 0x7c4d27, accentColor: 0xfff3d1 },
  hoverbike: { kind: 'hoverbike', name: 'Hover Bike', emoji: '🏍️', speedMult: 1.82, bodyColor: 0x38bdf8, accentColor: 0x00f5d4 },
  llama: { kind: 'llama', name: 'Battle Llama', emoji: '🦙', speedMult: 1.58, bodyColor: 0xf8f9fa, accentColor: 0xff8fab },
};

export function createMountMesh(kind: MountKind): THREE.Group {
  const spec = MOUNT_SPECS[kind];
  const g = new THREE.Group();

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.22, 18),
    new THREE.MeshBasicMaterial({ color: spec.accentColor, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  g.add(ring);

  if (kind === 'hoverbike') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.48, 2.35), toonMat(spec.bodyColor));
    body.position.y = 0.65;
    body.castShadow = true;
    addOutline(body, 1.07);
    g.add(body);
    const thruster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.42, 0.55, 8),
      toonMat(spec.accentColor, { emissive: spec.accentColor, emissiveIntensity: 0.85 })
    );
    thruster.rotation.x = Math.PI / 2;
    thruster.position.set(0, 0.6, -1.25);
    g.add(thruster);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.18), toonMat(0x2b2d42));
    handle.position.set(0, 1.08, 0.72);
    g.add(handle);
    return g;
  }

  // Cute chunky quadruped mount (pony / boar / llama!)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.56, 1.1, 6, 10), toonMat(spec.bodyColor));
  torso.rotation.x = Math.PI / 2;
  torso.position.y = 0.85;
  torso.castShadow = true;
  addOutline(torso, 1.07);
  g.add(torso);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, kind === 'llama' ? 0.9 : 0.62, 0.72),
    toonMat(spec.bodyColor)
  );
  head.position.set(0, kind === 'llama' ? 1.65 : 1.32, 0.95);
  addOutline(head, 1.08);
  g.add(head);

  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.82), toonMat(spec.accentColor));
  saddle.position.set(0, 1.36, -0.05);
  addOutline(saddle, 1.07);
  g.add(saddle);

  for (const [lx, lz] of [[-0.32, 0.52], [0.32, 0.52], [-0.32, -0.52], [0.32, -0.52]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.68, 6), toonMat(spec.bodyColor));
    leg.position.set(lx, 0.34, lz);
    addOutline(leg, 1.1);
    g.add(leg);
  }

  return g;
}
