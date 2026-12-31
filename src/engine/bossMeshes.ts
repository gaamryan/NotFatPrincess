import * as THREE from 'three';
import { TEAM_COLORS } from '../config';
import { SummonKind } from '../game/summons';
import { Team } from '../types';
import { addOutline, toonMat } from './shaders';

/**
 * Unique cel-shaded 3D boss rigs for ALL 12 team summons!
 */
export function createUniqueBossMesh(kind: SummonKind, team: Team): THREE.Group {
  const g = new THREE.Group();
  const tCol = TEAM_COLORS[team].primary;

  if (kind === 'ufo') {
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 3.5, 0.9, 16), toonMat(0xcbd5e1));
    saucer.castShadow = true;
    addOutline(saucer, 1.06);
    g.add(saucer);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1.55, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      toonMat(0x00f5d4, { emissive: 0x00bbf9, emissiveIntensity: 0.65, transparent: true, opacity: 0.9 })
    );
    dome.position.y = 0.35;
    addOutline(dome, 1.05);
    g.add(dome);
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(2.9, 6.4, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x00f5d4, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
    );
    beam.position.y = -3.4;
    g.add(beam);
  } else if (kind === 'dragon') {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(1.3, 2.2, 6, 12), toonMat(0xe63946));
    body.rotation.x = Math.PI / 2;
    body.position.y = 1.6;
    body.castShadow = true;
    addOutline(body, 1.06);
    g.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.3, 1.8), toonMat(0xd62828));
    head.position.set(0, 2.4, 2.2);
    addOutline(head, 1.07);
    g.add(head);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.75, 1.1), toonMat(0xffb703, { emissive: 0xff5400, emissiveIntensity: 0.35 }));
    snout.position.set(0, 2.15, 3.2);
    g.add(snout);
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 2.0), toonMat(0xff9f1c));
      wing.position.set(s * 2.5, 2.5, 0);
      wing.rotation.z = s * 0.35;
      addOutline(wing, 1.06);
      g.add(wing);
    }
  } else if (kind === 'yeti') {
    const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(2.3, 0), toonMat(0xe0f7ff));
    torso.position.y = 2.6;
    torso.castShadow = true;
    addOutline(torso, 1.06);
    g.add(torso);
    const face = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.2, 0.9), toonMat(0x48cae4));
    face.position.set(0, 3.2, 1.85);
    addOutline(face, 1.06);
    g.add(face);
    for (const s of [-1, 1]) {
      const fist = new THREE.Mesh(new THREE.SphereGeometry(0.95, 8, 8), toonMat(0xcaf0f8));
      fist.position.set(s * 2.5, 1.9, 0.8);
      addOutline(fist, 1.08);
      g.add(fist);
    }
  } else if (kind === 'duck') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(2.1, 14, 12), toonMat(0xffd166));
    body.scale.set(1.05, 0.88, 1.3);
    body.position.y = 1.9;
    body.castShadow = true;
    addOutline(body, 1.06);
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(1.35, 12, 10), toonMat(0xffe066));
    head.position.set(0, 3.55, 1.35);
    addOutline(head, 1.07);
    g.add(head);
    const bill = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.42, 1.15), toonMat(0xff7b00));
    bill.position.set(0, 3.35, 2.55);
    addOutline(bill, 1.08);
    g.add(bill);
  } else if (kind === 'mech') {
    const chest = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.8, 2.3), toonMat(0x72efdd));
    chest.position.y = 2.8;
    chest.castShadow = true;
    addOutline(chest, 1.06);
    g.add(chest);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.72, 0.4),
      toonMat(0x3a86ff, { emissive: 0x00bbf9, emissiveIntensity: 0.75 })
    );
    visor.position.set(0, 3.35, 1.2);
    g.add(visor);
    for (const s of [-1, 1]) {
      const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 2.4, 8), toonMat(0x475569));
      cannon.rotation.x = Math.PI / 2;
      cannon.position.set(s * 2.0, 3.1, 0.9);
      addOutline(cannon, 1.08);
      g.add(cannon);
    }
  } else if (kind === 'cloud') {
    const cMat = toonMat(0x6c757d);
    for (const [x, y, z, r] of [[0, 1.8, 0, 1.9], [-1.7, 1.3, 0.3, 1.3], [1.7, 1.3, -0.3, 1.35], [0, 2.5, 0.4, 1.2]]) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), cMat);
      p.position.set(x, y, z);
      addOutline(p, 1.06);
      g.add(p);
    }
    const bolt = new THREE.Mesh(
      new THREE.ConeGeometry(0.7, 3.6, 5),
      toonMat(0xffe066, { emissive: 0xffd166, emissiveIntensity: 0.9 })
    );
    bolt.rotation.x = Math.PI;
    bolt.position.y = -0.8;
    g.add(bolt);
  } else if (kind === 'boar') {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(1.45, 2.0, 6, 10), toonMat(0x8d5524));
    body.rotation.x = Math.PI / 2;
    body.position.y = 1.6;
    body.castShadow = true;
    addOutline(body, 1.06);
    g.add(body);
    for (const s of [-1, 1]) {
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.35, 6), toonMat(0xfff3d1));
      tusk.position.set(s * 0.95, 1.5, 2.4);
      tusk.rotation.x = 0.85;
      addOutline(tusk, 1.09);
      g.add(tusk);
    }
  } else if (kind === 'airship') {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 4.4), toonMat(0x7c4d27));
    hull.position.y = 0.8;
    hull.castShadow = true;
    addOutline(hull, 1.06);
    g.add(hull);
    const balloon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 10), toonMat(tCol));
    balloon.scale.set(1.0, 0.8, 1.7);
    balloon.position.y = 3.8;
    addOutline(balloon, 1.05);
    g.add(balloon);
  } else if (kind === 'disco') {
    const ball = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.2, 0),
      toonMat(0xc77dff, { emissive: 0x00f5d4, emissiveIntensity: 0.45 })
    );
    ball.position.y = 2.8;
    ball.castShadow = true;
    addOutline(ball, 1.06);
    g.add(ball);
  } else if (kind === 'chicken') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(2.05, 12, 10), toonMat(0xffffff));
    body.position.y = 2.2;
    body.castShadow = true;
    addOutline(body, 1.06);
    g.add(body);
    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, 1.4), toonMat(0xe63946));
    comb.position.set(0, 4.45, 0.6);
    addOutline(comb, 1.08);
    g.add(comb);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.25, 5), toonMat(0xffd166));
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 2.75, 2.35);
    addOutline(beak, 1.08);
    g.add(beak);
  } else if (kind === 'titan') {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.3, 2.1), toonMat(0xffd166));
    torso.position.y = 2.7;
    torso.castShadow = true;
    addOutline(torso, 1.06);
    g.add(torso);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.1, 1.4, 8), toonMat(tCol));
    head.position.y = 5.0;
    addOutline(head, 1.06);
    g.add(head);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.0, 0.65, 8), toonMat(0xffe066, { emissive: 0xffb703, emissiveIntensity: 0.45 }));
    crown.position.y = 5.95;
    addOutline(crown, 1.06);
    g.add(crown);
  } else {
    // Classic Giant Cake Golem!
    const torso = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.2, 2.4), toonMat(0xffe194));
    torso.position.y = 2.6;
    torso.castShadow = true;
    addOutline(torso, 1.06);
    g.add(torso);
    const icing = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.85, 2.6), toonMat(0xff8fab));
    icing.position.y = 4.25;
    addOutline(icing, 1.06);
    g.add(icing);
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.5, 1.8), toonMat(tCol));
    head.position.y = 5.3;
    addOutline(head, 1.06);
    g.add(head);
    const cherry = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 8, 8),
      toonMat(0xe63946, { emissive: 0xa11d2b, emissiveIntensity: 0.4 })
    );
    cherry.position.y = 6.35;
    addOutline(cherry, 1.09);
    g.add(cherry);
  }

  return g;
}
