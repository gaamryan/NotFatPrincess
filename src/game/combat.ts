import {
  BASE_RESPAWN_SECONDS,
  CLASS_SPECS,
  TEAM_COLORS,
} from '../config';
import { AudioEngine } from '../engine/audio';
import { ParticleSystem } from '../engine/particles';
import {
  MatchState,
  Structure,
  Team,
  Unit,
} from '../types';
import { CLASS_ABILITY_INFO, pickFunnyKO, pickLine } from './dialogue';

export interface CombatContext {
  state: MatchState;
  particles: ParticleSystem;
  audio: AudioEngine;
  onRumble?: (intensity: number, durationMs: number) => void;
  bloodEnabled?: boolean;
  profanityEnabled?: boolean;
  speedMultiplier?: number;
}

export function spawnFloatingText(
  state: MatchState,
  text: string,
  x: number,
  y: number,
  z: number,
  color: string,
  scale = 1.0
): void {
  if (state.floatingTexts.length > 48) state.floatingTexts.shift();
  state.floatingTexts.push({
    id: state.nextId++,
    text,
    x: x + (Math.random() - 0.5) * 0.5,
    y,
    z: z + (Math.random() - 0.5) * 0.5,
    vy: 3.4,
    color,
    scale,
    life: 0.9,
    maxLife: 0.9,
  });
}

export function spawnAoeRing(
  state: MatchState,
  kind: 'fire' | 'ice' | 'heal' | 'bomb' | 'spin' | 'dust' | 'boulder',
  x: number,
  z: number,
  radius: number,
  color: number,
  maxLife = 0.42
): void {
  state.aoeRings.push({
    id: state.nextId++,
    kind,
    x,
    z,
    radius,
    life: maxLife,
    maxLife,
    color,
  });
}

export function pushBanner(
  state: MatchState,
  message: string,
  team: Team | 'neutral' = 'neutral',
  duration = 3.2
): void {
  state.bannerMessage = message;
  state.bannerTeam = team;
  state.bannerTimer = duration;
}

export function pushKillFeed(
  state: MatchState,
  text: string,
  team: Team | 'neutral'
): void {
  state.killFeed.unshift({ id: state.nextId++, text, team, timer: 6.5 });
  if (state.killFeed.length > 5) state.killFeed.pop();
}

export function dropCarriedItems(ctx: CombatContext, u: Unit): void {
  const { state } = ctx;
  if (u.carryingPrincessTeam) {
    const p = state.princesses[u.carryingPrincessTeam];
    p.carrierIds = p.carrierIds.filter((id) => id !== u.id);
    u.carryingPrincessTeam = null;
  }
  if (u.carryingCakeId !== null) {
    const slice = state.cakeSlices.find((c) => c.id === u.carryingCakeId);
    if (slice) {
      slice.carrierId = null;
      slice.vy = 5.5;
      slice.vx = (Math.random() - 0.5) * 4;
      slice.vz = (Math.random() - 0.5) * 4;
    }
    u.carryingCakeId = null;
  }
}

export function applyDamage(
  ctx: CombatContext,
  target: Unit,
  amount: number,
  attacker: Unit | null,
  kx: number,
  kz: number,
  options?: { isHeavy?: boolean; isIce?: boolean; isFire?: boolean; ignoreBlock?: boolean }
): void {
  if (!target.alive || target.invulnTimer > 0) return;

  let dmg = amount;
  // Shield block reduction for Warriors!
  if (target.blocking && target.unitClass === 'warrior' && !options?.ignoreBlock) {
    dmg = Math.round(amount * 0.22);
    kx *= 0.35;
    kz *= 0.35;
    ctx.particles.burst(target.x, 1.2, target.z, 0xffe066, 6, { speed: 5, up: 5 });
    if (target.isPlayer || attacker?.isPlayer || isNearPlayer(ctx, target.x, target.z, 20)) ctx.audio.shieldBlock();
    spawnFloatingText(ctx.state, 'BLOCK!', target.x, 2.5, target.z, '#ffe066', 0.9);
  }

  target.hp = Math.max(0, target.hp - dmg);
  target.hitFlash = 0.22;
  target.squash = 0.62;
  target.vx += kx;
  target.vz += kz;
  target.vy = Math.max(target.vy, options?.isHeavy ? 7.8 : 4.2);

  if (options?.isIce) target.slowTimer = Math.max(target.slowTimer, 3.2);
  if (options?.isFire) {
    target.burnTimer = Math.max(target.burnTimer, 3.0);
    target.burnTick = 0.55;
  }

  // Cartoonish crimson splatter burst, starburst & ground decal!
  ctx.particles.burst(target.x, 1.15, target.z, 0xd62839, options?.isHeavy ? 12 : 6, {
    speed: options?.isHeavy ? 8 : 5,
    up: options?.isHeavy ? 7 : 5,
    life: 0.45,
    scale: 1.0,
  });
  if (options?.isHeavy || dmg >= 20) {
    ctx.particles.starburst(
      target.x,
      1.6,
      target.z,
      options?.isIce ? 0x72efdd : options?.isFire ? 0xff9f1c : 0xffe066,
      options?.isHeavy ? 1.5 : 1.05
    );
  }
  if (dmg >= 14 || options?.isHeavy) {
    const bloodOn = ctx.bloodEnabled !== false;
    ctx.particles.splatterDecal(target.x, target.z, bloodOn ? 0xc9182b : 0xffe066, options?.isHeavy ? 1.9 : 1.25);
    if (bloodOn && options?.isHeavy) {
      ctx.particles.splatterDecal(
        target.x + (Math.random() - 0.5) * 1.4,
        target.z + (Math.random() - 0.5) * 1.4,
        0x9b111e,
        1.1
      );
    }
  }

  if (target.isPlayer || attacker?.isPlayer) {
    ctx.audio.hit(!!options?.isHeavy);
    if (attacker?.isPlayer) {
      ctx.state.playerCombo = ctx.state.playerComboTimer > 0 ? ctx.state.playerCombo + 1 : 1;
      ctx.state.playerComboTimer = 2.1;
      if (ctx.state.playerCombo >= 2) {
        ctx.audio.comboHit(ctx.state.playerCombo);
        spawnFloatingText(
          ctx.state,
          `${ctx.state.playerCombo}x HIT!`,
          target.x,
          2.9,
          target.z,
          '#ffd166',
          1.15
        );
      }
    }
    if (options?.isHeavy) {
      ctx.state.screenShake = Math.max(ctx.state.screenShake, 0.38);
      ctx.state.hitstop = 0.032;
      ctx.onRumble?.(0.7, 150);
    } else {
      ctx.state.screenShake = Math.max(ctx.state.screenShake, 0.14);
      ctx.onRumble?.(0.32, 70);
    }
  }

  if (dmg > 0) {
    spawnFloatingText(
      ctx.state,
      `-${Math.round(dmg)}`,
      target.x,
      2.3,
      target.z,
      target.isPlayer ? '#ff595e' : options?.isIce ? '#72efdd' : '#fff3b0',
      options?.isHeavy ? 1.22 : 0.95
    );
  }

  if (target.hp <= 0) {
    killUnit(ctx, target, attacker);
  }
}

export function killUnit(ctx: CombatContext, target: Unit, attacker: Unit | null): void {
  target.alive = false;
  target.respawnTimer = BASE_RESPAWN_SECONDS;
  target.deaths++;
  target.blocking = false;
  target.charging = false;
  target.chargeRatio = 0;

  dropCarriedItems(ctx, target);

  // Lootable hat bounces off defeated player!
  if (target.unitClass !== 'villager') {
    ctx.state.droppedHats.push({
      id: ctx.state.nextId++,
      hatClass: target.unitClass,
      x: target.x,
      y: 1.8,
      z: target.z,
      vx: (Math.random() - 0.5) * 6,
      vy: 7.5,
      vz: (Math.random() - 0.5) * 6,
      ttl: 18,
      rotY: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 9,
    });
  }

  // Big slapstick KO burst + MASSIVE classic Fat Princess blood pool + spray decals!
  const bloodOn = ctx.bloodEnabled !== false;
  ctx.particles.burst(target.x, 1.0, target.z, bloodOn ? 0xc9182b : 0xff8fab, 26, { speed: 11, up: 10, scale: 1.45 });
  ctx.particles.burst(target.x, 1.0, target.z, TEAM_COLORS[target.team].primary, 10, {
    speed: 8,
    up: 8,
    box: true,
  });
  ctx.particles.burst(target.x, 1.2, target.z, 0xffe066, 6, { speed: 7, up: 10, scale: 0.9, box: true });
  ctx.particles.smokePuff(target.x, 0.85, target.z, 0xfff8e7, 6, 1.65);
  ctx.particles.starburst(target.x, 1.8, target.z, 0xffd166, 1.9);
  ctx.particles.splatterDecal(target.x, target.z, bloodOn ? 0xb50d1d : 0x80ffdb, 2.5);
  for (let sp = 0; sp < 3; sp++) {
    const a = Math.random() * Math.PI * 2;
    const dist = 0.8 + Math.random() * 1.7;
    ctx.particles.splatterDecal(
      target.x + Math.cos(a) * dist,
      target.z + Math.sin(a) * dist,
      bloodOn ? 0xd90429 : 0xffe066,
      0.8 + Math.random() * 0.75
    );
  }
  spawnAoeRing(ctx.state, 'dust', target.x, target.z, 2.8, 0xffe066, 0.38);

  if (target.isPlayer || attacker?.isPlayer) {
    ctx.onRumble?.(0.85, 220);
  }

  if (attacker) {
    attacker.kills++;
    ctx.state.teams[attacker.team].kills++;
    if (attacker.isPlayer || target.isPlayer || Math.random() < 0.35) {
      pushKillFeed(ctx.state, pickFunnyKO(attacker.name, target.name), attacker.team);
    }
    if (attacker.localPlayerSlot !== null && (attacker.shoutCooldown ?? 0) <= 0) {
      attacker.shoutCooldown = 2.6;
      spawnSpeechBubble(ctx.state, attacker.id, pickLine('bonk'), '#fff6e0', 1.6);
      ctx.audio.playerShout(1.1);
    }
  } else {
    pushKillFeed(ctx.state, pickFunnyKO(null, target.name), target.team === 'blue' ? 'red' : 'blue');
  }

  if (target.isPlayer || attacker?.isPlayer) {
    ctx.audio.splatKO();
    ctx.state.screenShake = Math.max(ctx.state.screenShake, 0.42);
  }

  // Spoken death lines ONLY for local players (P1-P4); screams for anybody!
  const pitch = 0.86 + ((target.id * 37) % 30) * 0.012;
  ctx.audio.deathScream(pitch, target.localPlayerSlot !== null);
  if (ctx.state.speechBubbles.length >= 12) ctx.state.speechBubbles.shift();
  let yellText = pickLine('deathYell');
  if (ctx.profanityEnabled === false && /shit|fuck|crap|@#$%/i.test(yellText)) {
    yellText = 'OH, BISCUITS!!';
  }
  ctx.state.speechBubbles.push({
    id: ctx.state.nextId++,
    unitId: target.id,
    x: target.x,
    y: Math.max(2.1, target.y) + 2.4,
    z: target.z,
    text: yellText,
    timer: 1.85,
    maxTimer: 1.85,
    color: '#ffe066',
  });
}

export function healUnit(
  ctx: CombatContext,
  target: Unit,
  amount: number,
  healer: Unit | null
): void {
  if (!target.alive || target.hp >= target.maxHp) return;
  const gained = Math.min(target.maxHp - target.hp, amount);
  target.hp += gained;
  target.healFlash = 0.25;
  if (healer) healer.healingDone += gained;
  if (healer && healer.id !== target.id && gained >= 12 && (target.isPlayer || healer.isPlayer) && Math.random() < 0.25) {
    ctx.audio.thankYouVoice();
    spawnSpeechBubble(ctx.state, target.id, pickLine('thankYou'), '#d8f3dc', 1.85);
  }
  ctx.particles.burst(target.x, 1.4, target.z, 0x80ffdb, 4, { speed: 2.5, up: 4.5, gravity: 4 });
  if (gained >= 6) {
    spawnFloatingText(ctx.state, `+${Math.round(gained)}`, target.x, 2.4, target.z, '#72efdd', 0.88);
  }
}

function isNearPlayer(ctx: CombatContext, x: number, z: number, maxDist = 24): boolean {
  const p = ctx.state.units.find((u) => u.id === ctx.state.playerId);
  if (!p) return false;
  return Math.hypot(p.x - x, p.z - z) <= maxDist;
}

export function spawnSpeechBubble(
  state: MatchState,
  unitId: number,
  text: string,
  color = '#fff6e0',
  duration = 2.1,
  princessTeam?: Team
): void {
  // Keep non-death bubbles sparse so death yells stay bold & unmistakable!
  const activeCount = state.speechBubbles.filter((b) => b.x === undefined).length;
  if (activeCount >= 3) {
    const idx = state.speechBubbles.findIndex((b) => b.x === undefined);
    if (idx !== -1) state.speechBubbles.splice(idx, 1);
  }
  state.speechBubbles = state.speechBubbles.filter((b) =>
    princessTeam ? b.princessTeam !== princessTeam : (b.x !== undefined || b.unitId !== unitId)
  );
  state.speechBubbles.push({
    id: state.nextId++,
    unitId,
    isPrincess: !!princessTeam,
    princessTeam,
    text,
    timer: duration,
    maxTimer: duration,
    color,
  });
}

export function performClassAbility(
  ctx: CombatContext,
  u: Unit,
  aimX?: number,
  aimZ?: number
): boolean {
  if (!u.alive || u.abilityCooldown > 0 || u.polymorphTimer > 0) return false;
  const { state, particles, audio } = ctx;
  const info = CLASS_ABILITY_INFO[u.unitClass];
  u.abilityCooldown = info.cooldown;
  u.squash = 1.38;

  const fx = Math.sin(u.facing);
  const fz = Math.cos(u.facing);

  if (u.unitClass === 'villager') {
    // Panic Dash burst!
    u.vx += fx * 22;
    u.vz += fz * 22;
    u.vy = 5.5;
    particles.dustPuff(u.x, u.z, 7, 1.15);
    spawnSpeechBubble(state, u.id, pickLine('dash'), '#fff6e0', 1.6);
    if (u.isPlayer) audio.dashWhoosh();
    return true;
  }

  if (u.unitClass === 'worker') {
    // AoE Repair Wave! Dual golden shockwave + sparking anvil fanfare!
    spawnAoeRing(state, 'heal', u.x, u.z, 8.2, 0xffd166, 0.72);
    spawnAoeRing(state, 'spin', u.x, u.z, 5.2, 0xfff3b0, 0.45);
    particles.burst(u.x, 1.4, u.z, 0xffd166, 18, { speed: 7, up: 8, box: true });
    particles.starburst(u.x, 1.9, u.z, 0xffb703, 1.85);
    let repaired = 0;
    for (const st of state.structures) {
      if ((st.team === u.team || st.team === 'neutral') && st.built && st.hp < st.maxHp) {
        if (Math.hypot(st.x - u.x, st.z - u.z) < 10.5) {
          st.hp = Math.min(st.maxHp, st.hp + 120);
          st.shakeTimer = 0.2;
          repaired++;
        }
      }
    }
    healUnit(ctx, u, 28, u);
    spawnSpeechBubble(state, u.id, repaired > 0 ? pickLine('repair') : 'Build boost!', '#ffe8a3', 1.9);
    if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 24)) audio.repairWave();
    if (u.isPlayer) {
      state.screenShake = Math.max(state.screenShake, 0.35);
      ctx.onRumble?.(0.55, 160);
    }
    return true;
  }

  if (u.unitClass === 'warrior') {
    // Royal Warcry! MASSIVE dual golden shockwave slam + battle roar + screen shake!
    spawnAoeRing(state, 'spin', u.x, u.z, 6.8, 0xffd166, 0.58);
    spawnAoeRing(state, 'fire', u.x, u.z, 4.2, 0xff595e, 0.42);
    particles.starburst(u.x, 2.0, u.z, 0xffe066, 2.6);
    particles.burst(u.x, 1.2, u.z, 0xff9f1c, 22, { speed: 10, up: 9, box: true });
    particles.smokePuff(u.x, 0.9, u.z, 0xfff8e7, 9, 1.9);
    u.invulnTimer = Math.max(u.invulnTimer, 0.9);
    for (const other of state.units) {
      if (!other.alive || other.team === u.team) continue;
      const dx = other.x - u.x;
      const dz = other.z - u.z;
      const d = Math.hypot(dx, dz);
      if (d < 6.0) {
        const nx = d > 0.01 ? dx / d : fx;
        const nz = d > 0.01 ? dz / d : fz;
        applyDamage(ctx, other, 18, u, nx * 17, nz * 17, { isHeavy: true });
      }
    }
    spawnSpeechBubble(state, u.id, pickLine('warCry'), '#ffd166', 1.8);
    if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 26)) {
      audio.warcry();
      audio.boom();
    }
    if (u.isPlayer) {
      state.screenShake = Math.max(state.screenShake, 0.55);
      ctx.onRumble?.(0.75, 220);
    }
    return true;
  }

  if (u.unitClass === 'ranger') {
    // Arrow Volley raining 7 arrows onto aim point!
    const tx = aimX ?? u.x + fx * 11;
    const tz = aimZ ?? u.z + fz * 11;
    spawnAoeRing(state, 'fire', tx, tz, 4.6, 0x52b788, 0.65);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const r = i === 0 ? 0 : 2.2;
      const lx = tx + Math.cos(a) * r;
      const lz = tz + Math.sin(a) * r;
      state.projectiles.push({
        id: state.nextId++,
        kind: 'power_arrow',
        team: u.team,
        ownerId: u.id,
        x: lx,
        y: 12 + i * 1.1,
        z: lz,
        vx: (Math.random() - 0.5) * 1.5,
        vy: -24,
        vz: (Math.random() - 0.5) * 1.5,
        damage: 24,
        aoeRadius: 2.0,
        knockback: 8,
        life: 0.72,
        maxLife: 0.72,
        pierceLeft: 1,
        hitIds: new Set(),
        rotX: 0,
        rotZ: 0,
      });
    }
    spawnSpeechBubble(state, u.id, pickLine('volley'), '#d8f3dc', 1.8);
    if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 24)) audio.bowShoot(true);
    return true;
  }

  if (u.unitClass === 'mage') {
    // CHICKEN POLYMORPH! Massive magical star burst + feather storm + frantic clucking!
    spawnAoeRing(state, 'ice', u.x, u.z, 7.0, 0xffd166, 0.65);
    spawnAoeRing(state, 'spin', u.x, u.z, 5.0, 0xc77dff, 0.48);
    particles.smokePuff(u.x, 1.0, u.z, 0xffffff, 12, 1.9);
    particles.burst(u.x, 1.5, u.z, 0xc77dff, 20, { speed: 9, up: 8, box: true });
    particles.starburst(u.x, 2.1, u.z, 0xffe066, 2.3);
    for (const other of state.units) {
      if (!other.alive || other.team === u.team) continue;
      if (Math.hypot(other.x - u.x, other.z - u.z) < 6.4) {
        other.polymorphTimer = 3.6;
        other.slowTimer = 3.6;
        other.vy = 5.5;
        particles.burst(other.x, 1.3, other.z, 0xffffff, 10, { speed: 6, up: 7 });
        spawnSpeechBubble(state, other.id, pickLine('chicken'), '#fff3b0', 2.4);
      }
    }
    if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 26)) {
      audio.chickenCluck();
      audio.iceCast();
    }
    if (u.isPlayer) {
      state.screenShake = Math.max(state.screenShake, 0.4);
      ctx.onRumble?.(0.55, 150);
    }
    return true;
  }

  if (u.unitClass === 'priest') {
    // Sanctuary MASSIVE radiant golden healing dome + sky sparkles!
    spawnAoeRing(state, 'heal', u.x, u.z, 8.6, 0xffe066, 0.85);
    spawnAoeRing(state, 'spin', u.x, u.z, 6.2, 0x80ffdb, 0.6);
    particles.burst(u.x, 1.6, u.z, 0xffe066, 26, { speed: 7.5, up: 8, gravity: 1.5 });
    particles.burst(u.x, 1.6, u.z, 0x80ffdb, 16, { speed: 6, up: 7, gravity: 1.5 });
    particles.starburst(u.x, 2.2, u.z, 0xffe066, 2.5);
    for (const ally of state.units) {
      if (!ally.alive || ally.team !== u.team) continue;
      if (Math.hypot(ally.x - u.x, ally.z - u.z) < 7.8) {
        healUnit(ctx, ally, 55, u);
        ally.slowTimer = 0;
        ally.burnTimer = 0;
      }
    }
    spawnSpeechBubble(state, u.id, pickLine('heal'), '#e0fbfc', 2.0);
    if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 26)) audio.sanctuaryChime();
    if (u.isPlayer) {
      state.screenShake = Math.max(state.screenShake, 0.25);
      ctx.onRumble?.(0.4, 120);
    }
    return true;
  }

  if (u.unitClass === 'ninja') {
    u.vx += fx * 26;
    u.vz += fz * 26;
    u.invulnTimer = Math.max(u.invulnTimer, 0.65);
    particles.smokePuff(u.x, 1.0, u.z, 0x2b2d42, 12, 1.8);
    spawnAoeRing(state, 'spin', u.x, u.z, 5.2, 0xef233c, 0.45);
    meleeConeHit(ctx, u, 4.4, 34, 12, 1.2, true);
    if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 24)) audio.dashWhoosh();
    if (u.isPlayer) state.screenShake = Math.max(state.screenShake, 0.35);
    return true;
  }

  if (u.unitClass === 'pirate') {
    spawnAoeRing(state, 'bomb', u.x, u.z, 6.2, 0xff6b35, 0.6);
    particles.smokePuff(u.x, 1.1, u.z, 0x4a4e69, 12, 2.0);
    particles.starburst(u.x, 1.9, u.z, 0xffd166, 2.4);
    for (const other of state.units) {
      if (!other.alive || other.team === u.team) continue;
      const dx = other.x - u.x;
      const dz = other.z - u.z;
      const d = Math.hypot(dx, dz);
      if (d < 6.4) {
        applyDamage(ctx, other, 32, u, (dx / (d || 1)) * 18, (dz / (d || 1)) * 18, { isHeavy: true });
      }
    }
    if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 28)) audio.boom();
    if (u.isPlayer) state.screenShake = Math.max(state.screenShake, 0.55);
    return true;
  }

  if (u.unitClass === 'barbarian') {
    spawnAoeRing(state, 'fire', u.x, u.z, 7.2, 0xff9f1c, 0.62);
    spawnAoeRing(state, 'spin', u.x, u.z, 4.8, 0xffe066, 0.45);
    particles.burst(u.x, 1.2, u.z, 0xff9f1c, 24, { speed: 11, up: 11, box: true });
    particles.starburst(u.x, 2.1, u.z, 0xffd166, 2.8);
    for (const other of state.units) {
      if (!other.alive || other.team === u.team) continue;
      const dx = other.x - u.x;
      const dz = other.z - u.z;
      const d = Math.hypot(dx, dz);
      if (d < 7.0) {
        applyDamage(ctx, other, 42, u, (dx / (d || 1)) * 22, (dz / (d || 1)) * 22, { isHeavy: true });
        other.vy = 8.5;
      }
    }
    if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 28)) {
      audio.warcry();
      audio.boom();
    }
    if (u.isPlayer) state.screenShake = Math.max(state.screenShake, 0.68);
    return true;
  }

  if (u.unitClass === 'thief') {
    u.speedBuffTimer = Math.max(u.speedBuffTimer ?? 0, 3.5);
    u.vx += fx * 22;
    u.vz += fz * 22;
    particles.dustPuff(u.x, u.z, 10, 1.4);
    spawnAoeRing(state, 'heal', u.x, u.z, 4.2, 0xc77dff, 0.42);
    if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 24)) audio.dashWhoosh();
    return true;
  }

  return false;
}

export function performAttack(
  ctx: CombatContext,
  u: Unit,
  chargeRatio = 0,
  forceSecondary = false
): void {
  if (!u.alive || u.attackCooldown > 0) return;

  const spec = CLASS_SPECS[u.unitClass];
  const upgraded = u.hasUpgrade;
  const useSec = forceSecondary || (u.useSecondary && upgraded);
  const fx = Math.sin(u.facing);
  const fz = Math.cos(u.facing);
  const isCharged = chargeRatio >= 0.65;

  u.attackCooldown = spec.attackCooldown * (isCharged ? 1.18 : 1.0);
  u.attackAnim = 0.26;
  u.squash = 1.24;

  // EVERY charged move gets a dramatic starburst + shockwave ring + charged release SFX!
  if (isCharged) {
    spawnAoeRing(ctx.state, 'spin', u.x, u.z, 4.4, 0xffe066, 0.44);
    ctx.particles.starburst(u.x, 1.85, u.z, 0xffd166, 2.2);
    ctx.particles.burst(u.x, 1.2, u.z, 0xffb703, 14, { speed: 8.5, up: 8, box: true });
    if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 24)) ctx.audio.chargedRelease();
    if (u.isPlayer) ctx.state.screenShake = Math.max(ctx.state.screenShake, 0.36);
  }

  // Handle new agile/brawler classes (Ninja, Pirate, Barbarian, Thief)!
  if (u.unitClass === 'ninja' && useSec) {
    // Throw a spinning 3-star fan of Chinese throwing stars (shurikens)!
    u.attackType = 'secondary';
    u.attackCooldown = 0.36;
    const count = upgraded ? 5 : 3;
    const spread = 0.24;
    for (let i = 0; i < count; i++) {
      const a = u.facing + (i - (count - 1) / 2) * spread;
      ctx.state.projectiles.push({
        id: ctx.state.nextId++,
        kind: 'arrow',
        team: u.team,
        ownerId: u.id,
        x: u.x + Math.sin(a) * 1.1,
        y: 1.5,
        z: u.z + Math.cos(a) * 1.1,
        vx: Math.sin(a) * 26,
        vy: 0.4,
        vz: Math.cos(a) * 26,
        damage: upgraded ? 22 : 16,
        aoeRadius: 0.8,
        knockback: 4.5,
        life: 0.85,
        maxLife: 0.85,
        pierceLeft: 1,
        hitIds: new Set(),
        rotX: 0,
        rotZ: Math.PI / 2,
      });
    }
    if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 24)) ctx.audio.shurikenThrow();
    return;
  }

  if (u.unitClass === 'ninja' || u.unitClass === 'pirate' || u.unitClass === 'barbarian' || u.unitClass === 'thief') {
    const dmg = spec.damage * (isCharged ? 1.75 : 1) * (upgraded ? 1.25 : 1);
    const kb = spec.knockback * (isCharged ? 1.55 : 1);
    const cone = u.unitClass === 'barbarian' || u.unitClass === 'pirate' ? 1.45 : 1.05;
    u.attackType = isCharged ? 'charge' : 'primary';
    meleeConeHit(ctx, u, spec.range + (isCharged ? 1.0 : 0), dmg, kb, cone, isCharged || u.unitClass === 'barbarian');
    if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 22)) {
      if (u.unitClass === 'ninja') ctx.audio.katanaSwing();
      else if (u.unitClass === 'barbarian') ctx.audio.greatswordSwing();
      else ctx.audio.swordSwing(isCharged || u.unitClass === 'pirate');
    }
    return;
  }

  // --- VILLAGER ---
  if (u.unitClass === 'villager') {
    u.attackType = isCharged ? 'charge' : 'primary';
    meleeConeHit(ctx, u, spec.range + 0.3, spec.damage * (isCharged ? 1.65 : 1), spec.knockback * (isCharged ? 1.4 : 1), 1.4, isCharged);
    if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 18)) ctx.audio.swordSwing(isCharged);
    return;
  }

  // --- WORKER ---
  if (u.unitClass === 'worker') {
    if (useSec && upgraded) {
      // Throw ticking timed Bomb!
      u.attackType = 'secondary';
      u.attackCooldown = 0.95;
      ctx.state.projectiles.push({
        id: ctx.state.nextId++,
        kind: 'bomb',
        team: u.team,
        ownerId: u.id,
        x: u.x + fx * 0.9,
        y: 1.45,
        z: u.z + fz * 0.9,
        vx: fx * (11 + chargeRatio * 5),
        vy: 8.5,
        vz: fz * (11 + chargeRatio * 5),
        damage: 58,
        aoeRadius: 4.5,
        knockback: 18,
        life: 1.35,
        maxLife: 1.35,
        fuseTimer: 1.2,
        pierceLeft: 1,
        hitIds: new Set(),
        rotX: 0,
        rotZ: 0,
      });
      if (u.isPlayer) ctx.audio.playTone(320, 640, 0.14, 'triangle', 0.22);
      return;
    }

    // Hammer swing: gathers resources, builds/repairs structures, upgrades hat machines, OR bonks foes!
    u.attackType = isCharged ? 'charge' : 'primary';
    ctx.particles.slashArc(u.x, 1.15, u.z, u.facing, isCharged ? 0xffd166 : 0xffe8a3, isCharged ? 1.15 : 0.85);
    const acted = workerInteractHit(ctx, u);
    meleeConeHit(ctx, u, spec.range, spec.damage * (isCharged ? 1.7 : 1), spec.knockback, 1.5, isCharged);
    if (!acted && u.isPlayer) ctx.audio.swordSwing(isCharged);
    return;
  }

  // --- WARRIOR ---
  if (u.unitClass === 'warrior') {
    if (useSec && upgraded) {
      // Heavy 360° Sweeping Spin Attack!
      u.attackType = 'spin';
      u.attackCooldown = 0.78;
      spawnAoeRing(ctx.state, 'spin', u.x, u.z, 3.8, TEAM_COLORS[u.team].light, 0.32);
      ctx.particles.slashArc(u.x, 1.15, u.z, u.facing, 0xffe066, 1.75, true);
      ctx.particles.slashArc(u.x, 1.35, u.z, u.facing + Math.PI, TEAM_COLORS[u.team].light, 1.55, true);
      ctx.particles.burst(u.x, 1.0, u.z, 0xffe066, 10, { speed: 7, up: 3.5 });
      for (const other of ctx.state.units) {
        if (!other.alive || other.team === u.team) continue;
        const dx = other.x - u.x;
        const dz = other.z - u.z;
        const d = Math.hypot(dx, dz);
        if (d < 4.1) {
          const nx = d > 0.01 ? dx / d : fx;
          const nz = d > 0.01 ? dz / d : fz;
          applyDamage(ctx, other, spec.damage * 1.45, u, nx * 16, nz * 16, { isHeavy: true });
        }
      }
      damageNearbyEnemyStructures(ctx, u, 3.8, 36);
      if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 18)) ctx.audio.swordSwing(true);
      return;
    }

    u.attackType = isCharged ? 'charge' : 'primary';
    if (isCharged) {
      // Lunging cleave!
      u.vx += fx * 11;
      u.vz += fz * 11;
      ctx.particles.dustPuff(u.x, u.z, 5, 1.1);
    }
    ctx.particles.slashArc(
      u.x,
      1.2,
      u.z,
      u.facing,
      isCharged ? 0xffd166 : TEAM_COLORS[u.team].light,
      isCharged ? 1.45 : 1.05
    );
    meleeConeHit(ctx, u, spec.range + (isCharged ? 0.9 : 0), spec.damage * (isCharged ? 1.85 : 1), spec.knockback * (isCharged ? 1.6 : 1), isCharged ? 2.2 : 1.55, isCharged);
    if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 18)) ctx.audio.swordSwing(isCharged);
    return;
  }

  // --- RANGER ---
  if (u.unitClass === 'ranger') {
    if (useSec && upgraded) {
      // Shotgun 5-arrow fan spread!
      u.attackType = 'secondary';
      u.attackCooldown = 0.62;
      for (let i = -2; i <= 2; i++) {
        const ang = u.facing + i * 0.16;
        ctx.state.projectiles.push({
          id: ctx.state.nextId++,
          kind: 'shotgun_arrow',
          team: u.team,
          ownerId: u.id,
          x: u.x + Math.sin(ang) * 0.9,
          y: 1.2,
          z: u.z + Math.cos(ang) * 0.9,
          vx: Math.sin(ang) * 26,
          vy: 0.2,
          vz: Math.cos(ang) * 26,
          damage: 14,
          aoeRadius: 0,
          knockback: 4.5,
          life: 0.45,
          maxLife: 0.45,
          pierceLeft: 1,
          hitIds: new Set(),
          rotX: 0,
          rotZ: 0,
        });
      }
      if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 24)) ctx.audio.bowShoot(true);
      return;
    }

    u.attackType = isCharged ? 'charge' : 'primary';
    ctx.state.projectiles.push({
      id: ctx.state.nextId++,
      kind: isCharged ? 'power_arrow' : 'arrow',
      team: u.team,
      ownerId: u.id,
      x: u.x + fx * 0.9,
      y: 1.25,
      z: u.z + fz * 0.9,
      vx: fx * (isCharged ? 36 : 27),
      vy: 0.35,
      vz: fz * (isCharged ? 36 : 27),
      damage: spec.damage * (isCharged ? 1.85 : 1),
      aoeRadius: 0,
      knockback: spec.knockback * (isCharged ? 1.65 : 1),
      life: 0.78,
      maxLife: 0.78,
      pierceLeft: isCharged ? 3 : 1,
      hitIds: new Set(),
      rotX: 0,
      rotZ: 0,
    });
    if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 24)) ctx.audio.bowShoot(isCharged);
    return;
  }

  // --- MAGE ---
  if (u.unitClass === 'mage') {
    if (useSec && upgraded) {
      // Freezing Ice Shards + Chill!
      u.attackType = 'secondary';
      u.attackCooldown = 0.72;
      for (const offset of [-0.22, 0, 0.22]) {
        const ang = u.facing + offset;
        ctx.state.projectiles.push({
          id: ctx.state.nextId++,
          kind: 'ice_shard',
          team: u.team,
          ownerId: u.id,
          x: u.x + Math.sin(ang) * 0.95,
          y: 1.25,
          z: u.z + Math.cos(ang) * 0.95,
          vx: Math.sin(ang) * 23,
          vy: 0.2,
          vz: Math.cos(ang) * 23,
          damage: 20,
          aoeRadius: 2.3,
          knockback: 5,
          life: 0.72,
          maxLife: 0.72,
          pierceLeft: 1,
          hitIds: new Set(),
          rotX: 0,
          rotZ: 0,
        });
      }
      if (isCharged) {
        spawnAoeRing(ctx.state, 'ice', u.x, u.z, 4.8, 0x72efdd, 0.48);
        for (const other of ctx.state.units) {
          if (!other.alive || other.team === u.team) continue;
          const d = Math.hypot(other.x - u.x, other.z - u.z);
          if (d < 4.9) {
            applyDamage(ctx, other, 24, u, ((other.x - u.x) / (d || 1)) * 9, ((other.z - u.z) / (d || 1)) * 9, { isIce: true });
          }
        }
      }
      if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 26)) ctx.audio.iceCast();
      return;
    }

    // Fireball AoE!
    u.attackType = isCharged ? 'charge' : 'primary';
    ctx.state.projectiles.push({
      id: ctx.state.nextId++,
      kind: 'fireball',
      team: u.team,
      ownerId: u.id,
      x: u.x + fx * 1.0,
      y: 1.35,
      z: u.z + fz * 1.0,
      vx: fx * (isCharged ? 21 : 18),
      vy: 1.1,
      vz: fz * (isCharged ? 21 : 18),
      damage: spec.damage * (isCharged ? 1.65 : 1),
      aoeRadius: isCharged ? 4.3 : 3.2,
      knockback: spec.knockback * (isCharged ? 1.45 : 1),
      life: 0.92,
      maxLife: 0.92,
      pierceLeft: 1,
      hitIds: new Set(),
      rotX: 0,
      rotZ: 0,
    });
    if (u.isPlayer || isNearPlayer(ctx, u.x, u.z, 26)) ctx.audio.fireball();
    return;
  }

  // --- PRIEST ---
  if (u.unitClass === 'priest') {
    const beamRange = Math.max(spec.range, 9.5);
    if (useSec) {
      // Health Drain Beam connecting directly to nearest opponent (crackling electric hum!)
      u.attackType = 'drain';
      u.attackCooldown = 0.42;
      let best: Unit | null = null;
      let bestD = beamRange;
      for (const other of ctx.state.units) {
        if (!other.alive || other.team === u.team) continue;
        const d = Math.hypot(other.x - u.x, other.z - u.z);
        if (d < bestD) {
          bestD = d;
          best = other;
        }
      }
      if (best) {
        u.beamTargetId = best.id;
        u.beamKind = 'drain';
        u.beamTimer = 0.56;
        const dmg = upgraded ? 22 : 12;
        const selfHeal = upgraded ? 18 : 10;
        applyDamage(ctx, best, dmg, u, 0, 0, { ignoreBlock: true });
        healUnit(ctx, u, selfHeal, u);
        if (u.isPlayer || best.isPlayer || bestD < 14) ctx.audio.drain();
      }
      return;
    }

    // Healing Beam connecting directly to most-injured ally (warm pleasant electric hum!)
    u.attackType = 'heal';
    u.attackCooldown = isCharged ? 0.58 : 0.42;
    spawnAoeRing(ctx.state, 'heal', u.x, u.z, isCharged ? 6.8 : 4.5, 0x80ffdb, 0.45);
    let bestAlly: Unit | null = null;
    let lowestPct = 1.01;
    let bestDist = beamRange;
    for (const ally of ctx.state.units) {
      if (!ally.alive || ally.team !== u.team || ally.id === u.id) continue;
      const d = Math.hypot(ally.x - u.x, ally.z - u.z);
      if (d < beamRange) {
        const pct = ally.hp / ally.maxHp;
        if (pct < 1 && d < (isCharged ? 7.6 : 5.8)) {
          healUnit(ctx, ally, isCharged ? 28 : 16, u);
        }
        if (pct < lowestPct || (pct === lowestPct && d < bestDist)) {
          lowestPct = pct;
          bestDist = d;
          bestAlly = ally;
        }
      }
    }
    if (bestAlly) {
      u.beamTargetId = bestAlly.id;
      u.beamKind = 'heal';
      u.beamTimer = 0.56;
      healUnit(ctx, bestAlly, isCharged ? 20 : 12, u);
    }
    const pUnit = ctx.state.units.find((x) => x.id === ctx.state.playerId);
    const nearPlayer = pUnit && Math.hypot(pUnit.x - u.x, pUnit.z - u.z) < 22;
    if (u.isPlayer || (bestAlly && bestAlly.isPlayer) || nearPlayer) ctx.audio.heal();
  }
}

function meleeConeHit(
  ctx: CombatContext,
  u: Unit,
  range: number,
  damage: number,
  knockback: number,
  coneHalfRad: number,
  isHeavy: boolean
): void {
  const fx = Math.sin(u.facing);
  const fz = Math.cos(u.facing);

  for (const other of ctx.state.units) {
    if (!other.alive || other.team === u.team) continue;
    const dx = other.x - u.x;
    const dz = other.z - u.z;
    const d = Math.hypot(dx, dz);
    if (d > range + 0.7) continue;
    const nx = d > 0.01 ? dx / d : fx;
    const nz = d > 0.01 ? dz / d : fz;
    const dot = nx * fx + nz * fz;
    if (Math.acos(Math.max(-1, Math.min(1, dot))) <= coneHalfRad) {
      applyDamage(ctx, other, damage, u, nx * knockback, nz * knockback, { isHeavy });
    }
  }

  damageNearbyEnemyStructures(ctx, u, range + 0.9, damage);
}

function damageNearbyEnemyStructures(
  ctx: CombatContext,
  u: Unit,
  range: number,
  damage: number
): void {
  for (const st of ctx.state.structures) {
    if (!st.built || st.team === u.team) continue;
    if (st.kind !== 'gate' && st.kind !== 'bridge' && st.kind !== 'catapult') continue;
    const d = Math.hypot(st.x - u.x, st.z - u.z);
    if (d < range + Math.max(st.width, st.depth) * 0.45) {
      st.hp = Math.max(0, st.hp - damage);
      st.shakeTimer = 0.2;
      st.hitFlash = 0.16;
      ctx.particles.burst(st.x, 1.5, st.z, 0xb87943, 5, { speed: 5, up: 4, box: true });
      if (st.hp <= 0) {
        st.built = false;
        st.buildProgress = 0;
        ctx.particles.burst(st.x, 1.8, st.z, 0x8d5524, 16, { speed: 8, up: 7, box: true });
        pushBanner(
          ctx.state,
          st.kind === 'gate'
            ? `${st.team === 'blue' ? 'BLUE' : 'RED'} GATE BREACHED!`
            : `A BRIDGE COLLAPSED!`,
          u.team,
          3.4
        );
        ctx.audio.boom();
      }
    }
  }
}

export function workerInteractHit(ctx: CombatContext, u: Unit): boolean {
  const { state, particles, audio } = ctx;
  const teamState = state.teams[u.team];

  // 1. Gather Wood or Ore nodes
  for (const node of state.resourceNodes) {
    if (node.depleted) continue;
    const d = Math.hypot(node.x - u.x, node.z - u.z);
    if (d < node.radius + 1.8) {
      node.hp -= 20;
      node.shakeTimer = 0.22;
      const col = node.kind === 'wood' ? 0x9c6644 : 0x64dfdf;
      particles.burst(node.x, 1.4, node.z, col, 6, { speed: 5, up: 5, box: true });
      if (u.isPlayer || isNearPlayer(ctx, node.x, node.z, 20)) {
        node.kind === 'wood' ? audio.chopWood() : audio.mineOre();
      }
      if (u.localPlayerSlot !== null && (u.shoutCooldown ?? 0) <= 0) {
        u.shoutCooldown = 2.8;
        spawnSpeechBubble(
          state,
          u.id,
          pickLine(node.kind === 'wood' ? 'chopTree' : 'mineOre'),
          node.kind === 'wood' ? '#ffe8a3' : '#ccf2ff',
          1.9
        );
        audio.playerShout(node.kind === 'wood' ? 0.95 : 1.18);
      }
      if (node.hp <= 0) {
        node.depleted = true;
        node.regenTimer = 18;
        const gained = node.kind === 'wood' ? 4 : 3;
        if (node.kind === 'wood') teamState.wood += gained;
        else teamState.ore += gained;
        u.gathered += gained;
        particles.smokePuff(node.x, 1.3, node.z, node.kind === 'wood' ? 0xf5ebe0 : 0xcaf0f8, 5, 1.4);
        particles.starburst(node.x, 1.9, node.z, node.kind === 'wood' ? 0xffd166 : 0x72efdd, 1.25);
        if (u.localPlayerSlot !== null) {
          node.kind === 'wood' ? audio.treeTimber() : audio.oreJackpot();
        }
        spawnFloatingText(
          state,
          `+${gained} ${node.kind === 'wood' ? 'WOOD' : 'ORE'}`,
          node.x,
          2.6,
          node.z,
          node.kind === 'wood' ? '#ffd166' : '#72efdd',
          1.0
        );
      }
      return true;
    }
  }

  // 2. Build or repair nearby structures
  for (const st of state.structures) {
    const d = Math.hypot(st.x - u.x, st.z - u.z);
    if (d > Math.max(st.width, st.depth) * 0.55 + 2.4) continue;
    if (st.kind === 'gate' && st.team !== u.team) continue;
    if (st.kind === 'catapult' && st.team !== u.team) continue;

    if (!st.built) {
      if (teamState.wood >= st.woodCost && teamState.ore >= st.oreCost) {
        st.buildProgress += 0.34;
        st.shakeTimer = 0.16;
        particles.burst(st.x, 1.2, st.z, 0xffe066, 5, { speed: 4, up: 4 });
        if (u.isPlayer) audio.chopWood();
        if (st.buildProgress >= 1) {
          teamState.wood -= st.woodCost;
          teamState.ore -= st.oreCost;
          st.built = true;
          st.hp = st.maxHp;
          st.buildProgress = 1;
          pushBanner(
            state,
            `${u.team.toUpperCase()} built ${st.kind.toUpperCase()}!`,
            u.team,
            2.6
          );
          if (u.isPlayer) audio.upgradeFanfare();
        }
        return true;
      } else if (u.isPlayer) {
        spawnFloatingText(state, `Need ${st.woodCost}W ${st.oreCost}O`, st.x, 2.6, st.z, '#ff8fa3', 0.85);
      }
    } else if (st.hp < st.maxHp) {
      st.hp = Math.min(st.maxHp, st.hp + 45);
      st.shakeTimer = 0.12;
      particles.burst(st.x, 1.5, st.z, 0xffd166, 4, { speed: 3, up: 4 });
      if (u.isPlayer) audio.chopWood();
      return true;
    }
  }

  return false;
}

export function fireCatapult(ctx: CombatContext, st: Structure, shooter: Unit): boolean {
  if (!st.built || st.kind !== 'catapult' || st.cooldown > 0 || st.team !== shooter.team) return false;
  st.cooldown = 6.0;
  st.shakeTimer = 0.4;

  const targetX = st.team === 'blue' ? 24 + (Math.random() - 0.5) * 14 : -24 + (Math.random() - 0.5) * 14;
  const targetZ = (Math.random() - 0.5) * 16;
  const flightTime = 1.55;
  const g = 24;

  ctx.state.projectiles.push({
    id: ctx.state.nextId++,
    kind: 'boulder',
    team: shooter.team,
    ownerId: shooter.id,
    x: st.x,
    y: 2.8,
    z: st.z,
    vx: (targetX - st.x) / flightTime,
    vy: 0.5 * g * flightTime - 2.4 / flightTime,
    vz: (targetZ - st.z) / flightTime,
    damage: 78,
    aoeRadius: 5.5,
    knockback: 22,
    life: 2.2,
    maxLife: 2.2,
    pierceLeft: 1,
    hitIds: new Set(),
    rotX: 0,
    rotZ: 0,
  });
  ctx.audio.catapultFire();
  if (shooter.localPlayerSlot !== null) {
    spawnSpeechBubble(ctx.state, shooter.id, pickLine('catapult'), '#ffd166', 2.2);
    ctx.audio.playerShout(0.88);
  }
  pushBanner(ctx.state, `${shooter.team.toUpperCase()} CATAPULT INCOMING!`, shooter.team, 2.2);
  return true;
}

export function explodeProjectile(
  ctx: CombatContext,
  x: number,
  z: number,
  radius: number,
  damage: number,
  knockback: number,
  team: Team,
  ownerId: number,
  kind: 'fire' | 'ice' | 'bomb' | 'boulder'
): void {
  const owner = ctx.state.units.find((u) => u.id === ownerId) ?? null;
  const col = kind === 'ice' ? 0x72efdd : kind === 'fire' ? 0xff6b35 : kind === 'bomb' ? 0xffd166 : 0xb8aea3;
  spawnAoeRing(ctx.state, kind, x, z, radius, col, kind === 'boulder' ? 0.58 : 0.42);
  ctx.particles.burst(x, 0.8, z, col, kind === 'boulder' ? 22 : 14, {
    speed: kind === 'boulder' ? 11 : 7.5,
    up: kind === 'boulder' ? 9 : 7,
    scale: kind === 'boulder' ? 1.4 : 1.0,
  });
  ctx.particles.smokePuff(
    x,
    0.9,
    z,
    kind === 'ice' ? 0xe0fbfc : kind === 'fire' ? 0xffedd5 : 0xf4f1de,
    kind === 'boulder' ? 10 : 6,
    kind === 'boulder' ? 2.3 : 1.65
  );
  ctx.particles.starburst(x, 1.4, z, col, kind === 'boulder' ? 2.2 : 1.45);
  if (kind === 'bomb' || kind === 'boulder') {
    ctx.onRumble?.(kind === 'boulder' ? 0.95 : 0.72, kind === 'boulder' ? 260 : 170);
  }

  if (owner?.isPlayer || Math.hypot(x - (ctx.state.units.find((u) => u.isPlayer)?.x ?? 0), z - (ctx.state.units.find((u) => u.isPlayer)?.z ?? 0)) < 22) {
    if (kind === 'bomb' || kind === 'boulder') ctx.audio.boom();
    else if (kind === 'fire' && isNearPlayer(ctx, x, z, 28)) ctx.audio.fireball();
    else if (kind === 'ice' && isNearPlayer(ctx, x, z, 28)) ctx.audio.iceCast();
  }

  for (const other of ctx.state.units) {
    if (!other.alive || other.team === team) continue;
    const dx = other.x - x;
    const dz = other.z - z;
    const d = Math.hypot(dx, dz);
    if (d <= radius + 0.5) {
      const falloff = 1 - (d / (radius + 0.8)) * 0.42;
      const nx = d > 0.01 ? dx / d : 1;
      const nz = d > 0.01 ? dz / d : 0;
      applyDamage(ctx, other, damage * falloff, owner, nx * knockback * falloff, nz * knockback * falloff, {
        isHeavy: kind === 'bomb' || kind === 'boulder',
        isFire: kind === 'fire',
        isIce: kind === 'ice',
      });
    }
  }

  // Siege damage to enemy gates & bridges
  if (kind === 'bomb' || kind === 'boulder') {
    for (const st of ctx.state.structures) {
      if (!st.built || st.team === team) continue;
      const d = Math.hypot(st.x - x, st.z - z);
      if (d < radius + Math.max(st.width, st.depth) * 0.45) {
        st.hp = Math.max(0, st.hp - damage * 1.4);
        st.shakeTimer = 0.28;
        if (st.hp <= 0) {
          st.built = false;
          st.buildProgress = 0;
        }
      }
    }
  }
}
