import * as THREE from 'three';

interface Particle {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  gravity: number;
  spin: number;
  scaleStart: number;
  scaleEnd: number;
  active: boolean;
}

interface Decal {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  life: number;
  maxLife: number;
  active: boolean;
}

interface SlashArc {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  life: number;
  maxLife: number;
  scaleStart: number;
  scaleEnd: number;
  spinDir: number;
  active: boolean;
}

interface Starburst {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  life: number;
  maxLife: number;
  active: boolean;
}

const MAX_PARTICLES = 280;
const MAX_DECALS = 64;
const MAX_SLASHES = 36;
const MAX_STARS = 32;

/**
 * Zero-allocation pooled cel-shaded VFX & particle system:
 * - Bouncing particles (crumbs, wood chips, ore sparkles, crimson splatters, water droplets, smoke puffs)
 * - Ground crimson splatter decals
 * - Sweeping comic crescent slash arcs
 * - Cartoon impact starbursts
 */
export class ParticleSystem {
  private group = new THREE.Group();
  private particles: Particle[] = [];
  private decals: Decal[] = [];
  private slashes: SlashArc[] = [];
  private stars: Starburst[] = [];

  private nextParticleIdx = 0;
  private nextDecalIdx = 0;
  private nextSlashIdx = 0;
  private nextStarIdx = 0;

  constructor(scene: THREE.Scene) {
    scene.add(this.group);

    // Pre-allocate pools so combat never triggers GC pauses!
    const sphereGeo = new THREE.SphereGeometry(0.22, 6, 6);
    const boxGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(i % 4 === 0 ? boxGeo : sphereGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.particles.push({
        mesh,
        mat,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1,
        gravity: 20,
        spin: 0,
        scaleStart: 1,
        scaleEnd: 0.1,
        active: false,
      });
    }

    const decalGeo = new THREE.CircleGeometry(0.65, 10);
    for (let i = 0; i < MAX_DECALS; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xc9182b,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(decalGeo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.visible = false;
      this.group.add(mesh);
      this.decals.push({ mesh, mat, life: 0, maxLife: 16, active: false });
    }

    // Crescent slash ribbon geometry
    const slashGeo = new THREE.RingGeometry(1.15, 2.05, 18, 1, -Math.PI * 0.42, Math.PI * 0.84);
    for (let i = 0; i < MAX_SLASHES; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xfff3b0,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(slashGeo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.visible = false;
      this.group.add(mesh);
      this.slashes.push({
        mesh,
        mat,
        life: 0,
        maxLife: 0.22,
        scaleStart: 0.75,
        scaleEnd: 1.35,
        spinDir: 1,
        active: false,
      });
    }

    // Comic starburst ring geometry
    const starGeo = new THREE.OctahedronGeometry(0.55, 0);
    for (let i = 0; i < MAX_STARS; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffe066,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(starGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.stars.push({ mesh, mat, life: 0, maxLife: 0.2, active: false });
    }
  }

  public burst(
    x: number,
    y: number,
    z: number,
    color: number,
    count = 10,
    options?: {
      speed?: number;
      up?: number;
      life?: number;
      scale?: number;
      gravity?: number;
      box?: boolean;
      fade?: boolean;
    }
  ): void {
    const speed = options?.speed ?? 6;
    const up = options?.up ?? 6.5;
    const life = options?.life ?? 0.55;
    const scale = options?.scale ?? 1.0;
    const gravity = options?.gravity ?? 20;

    for (let i = 0; i < count; i++) {
      const p = this.particles[this.nextParticleIdx];
      this.nextParticleIdx = (this.nextParticleIdx + 1) % MAX_PARTICLES;

      p.active = true;
      p.mat.color.setHex(color);
      p.mat.opacity = 1;
      p.mesh.visible = true;
      p.mesh.position.set(x, y, z);

      const a = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.85) * speed;
      p.vx = Math.cos(a) * spd;
      p.vy = up * (0.55 + Math.random() * 0.7);
      p.vz = Math.sin(a) * spd;
      p.maxLife = life * (0.72 + Math.random() * 0.5);
      p.life = p.maxLife;
      p.gravity = gravity;
      p.spin = (Math.random() - 0.5) * 11;
      p.scaleStart = scale * (0.75 + Math.random() * 0.65);
      p.scaleEnd = 0.06;
      p.mesh.scale.setScalar(p.scaleStart);
    }
  }

  /** Billowing stylized toon smoke puff cloud! */
  public smokePuff(x: number, y: number, z: number, color = 0xfff8e7, count = 6, scale = 1.8): void {
    this.burst(x, y, z, color, count, {
      speed: 3.8,
      up: 4.5,
      life: 0.65,
      scale,
      gravity: -2.2,
    });
  }

  /** Footstep or landing dust puff */
  public dustPuff(x: number, z: number, count = 3, scale = 0.85): void {
    this.burst(x, 0.14, z, 0xe8d9b7, count, {
      speed: 2.2,
      up: 2.4,
      life: 0.34,
      scale,
      gravity: 4,
    });
  }

  /** Sparkling river splash droplets */
  public waterSplash(x: number, z: number, count = 4): void {
    this.burst(x, 0.18, z, 0xd8f3ff, count, {
      speed: 3.0,
      up: 4.2,
      life: 0.36,
      scale: 0.7,
      gravity: 16,
    });
  }

  /** Comic crescent sword / hammer / spin slash arc! */
  public slashArc(
    x: number,
    y: number,
    z: number,
    facing: number,
    color = 0xfff3b0,
    scale = 1.0,
    isSpin = false
  ): void {
    const s = this.slashes[this.nextSlashIdx];
    this.nextSlashIdx = (this.nextSlashIdx + 1) % MAX_SLASHES;

    s.active = true;
    s.mat.color.setHex(color);
    s.mat.opacity = 0.92;
    s.mesh.visible = true;
    s.mesh.position.set(x, y, z);
    // Align crescent forward along facing angle
    s.mesh.rotation.set(-Math.PI / 2, 0, facing - Math.PI / 2);
    s.maxLife = isSpin ? 0.32 : 0.2;
    s.life = s.maxLife;
    s.scaleStart = scale * (isSpin ? 1.15 : 0.82);
    s.scaleEnd = scale * (isSpin ? 2.05 : 1.38);
    s.spinDir = isSpin ? 14 : 5;
    s.mesh.scale.setScalar(s.scaleStart);
  }

  /** Crisp cartoon starburst flash on heavy hits! */
  public starburst(x: number, y: number, z: number, color = 0xffe066, scale = 1.2): void {
    const st = this.stars[this.nextStarIdx];
    this.nextStarIdx = (this.nextStarIdx + 1) % MAX_STARS;

    st.active = true;
    st.mat.color.setHex(color);
    st.mat.opacity = 1;
    st.mesh.visible = true;
    st.mesh.position.set(x, y, z);
    st.mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    st.maxLife = 0.22;
    st.life = st.maxLife;
    st.mesh.scale.setScalar(scale * 0.6);
  }

  /** Cartoony slapstick crimson splatter decal on the grass/stone! */
  public splatterDecal(x: number, z: number, color = 0xc9182b, scale = 1.0): void {
    const d = this.decals[this.nextDecalIdx];
    this.nextDecalIdx = (this.nextDecalIdx + 1) % MAX_DECALS;

    d.active = true;
    d.mat.color.setHex(color);
    d.mat.opacity = 0.76;
    d.mesh.visible = true;
    d.mesh.position.set(x, 0.032 + Math.random() * 0.008, z);
    d.mesh.scale.set(
      scale * (0.75 + Math.random() * 0.7),
      scale * (0.75 + Math.random() * 0.7),
      1
    );
    d.life = 14;
    d.maxLife = 14;
  }

  public update(dt: number): void {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.vy -= p.gravity * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y = Math.max(0.08, p.mesh.position.y + p.vy * dt);
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += p.spin * dt;
      p.mesh.rotation.z += p.spin * dt * 0.7;
      const t = 1 - p.life / p.maxLife;
      const s = p.scaleStart + (p.scaleEnd - p.scaleStart) * t;
      p.mesh.scale.setScalar(Math.max(0.04, s));
      if (t > 0.65) {
        p.mat.opacity = (1 - t) / 0.35;
      }
    }

    for (let i = 0; i < MAX_DECALS; i++) {
      const d = this.decals[i];
      if (!d.active) continue;
      d.life -= dt;
      if (d.life <= 0) {
        d.active = false;
        d.mesh.visible = false;
        continue;
      }
      if (d.life < 3) {
        d.mat.opacity = (d.life / 3) * 0.76;
      }
    }

    for (let i = 0; i < MAX_SLASHES; i++) {
      const s = this.slashes[i];
      if (!s.active) continue;
      s.life -= dt;
      if (s.life <= 0) {
        s.active = false;
        s.mesh.visible = false;
        continue;
      }
      const t = 1 - s.life / s.maxLife;
      s.mesh.scale.setScalar(s.scaleStart + (s.scaleEnd - s.scaleStart) * t);
      s.mesh.rotation.z += s.spinDir * dt;
      s.mat.opacity = (1 - t) * 0.92;
    }

    for (let i = 0; i < MAX_STARS; i++) {
      const st = this.stars[i];
      if (!st.active) continue;
      st.life -= dt;
      if (st.life <= 0) {
        st.active = false;
        st.mesh.visible = false;
        continue;
      }
      const t = 1 - st.life / st.maxLife;
      const pop = t < 0.3 ? 0.6 + t * 4.5 : 1.95 * (1 - (t - 0.3) / 0.7);
      st.mesh.scale.setScalar(Math.max(0.05, pop));
      st.mesh.rotation.y += dt * 12;
      st.mat.opacity = 1 - t;
    }
  }

  public clear(): void {
    for (const p of this.particles) {
      p.active = false;
      p.mesh.visible = false;
    }
    for (const d of this.decals) {
      d.active = false;
      d.mesh.visible = false;
    }
    for (const s of this.slashes) {
      s.active = false;
      s.mesh.visible = false;
    }
    for (const st of this.stars) {
      st.active = false;
      st.mesh.visible = false;
    }
  }
}
