import {
  CASTLE_POSITIONS,
  CLASS_SPECS,
  HAT_UPGRADE_ORE,
  HAT_UPGRADE_WOOD,
  RIVER_HALF_W,
  THRONE_WIN_SECONDS,
  WEIGHT_DECAY_SECONDS,
  WEIGHT_MAX_TIER,
  WEIGHT_TIERS,
  WORLD_HALF_D,
  WORLD_HALF_W,
} from '../config';
import { MatchState, Team, Unit } from '../types';
import { computeAI } from './ai';
import {
  CombatContext,
  applyDamage,
  dropCarriedItems,
  explodeProjectile,
  fireCatapult,
  performAttack,
  performClassAbility,
  pushBanner,
  spawnFloatingText,
  spawnSpeechBubble,
} from './combat';
import { pickLine } from './dialogue';
import { pickRandomPowerUp } from './powerups';
import { pickSummon } from './summons';
import { getLevelBlueprint } from './levelBlueprints';
import { getGrayboxElevation } from './grayboxMaps';

export interface PlayerInput {
  moveX: number;
  moveZ: number;
  aimWorldX: number;
  aimWorldZ: number;
  attackHeld: boolean;
  attackJustReleased: boolean;
  attackJustPressed: boolean;
  secondaryHeld: boolean;
  secondaryJustPressed: boolean;
  interactJustPressed: boolean;
  dodgeJustPressed: boolean;
  abilityJustPressed: boolean;
}

export function equipHat(
  ctx: CombatContext,
  u: Unit,
  hatClass: Exclude<Unit['unitClass'], 'villager'>
): void {
  const spec = CLASS_SPECS[hatClass];
  const upgraded = ctx.state.teams[u.team].hatLevels[hatClass] >= 2;
  u.unitClass = hatClass;
  u.hasUpgrade = upgraded;
  u.maxHp = spec.maxHp;
  u.hp = Math.min(u.maxHp, u.hp + 25);
  u.useSecondary = false;
  u.squash = 1.32;
  ctx.particles.burst(u.x, 1.8, u.z, spec.color, 8, { speed: 4.5, up: 5.5 });
  if (u.isPlayer) {
    ctx.audio.hatPop();
    spawnFloatingText(ctx.state, `${spec.name.toUpperCase()}!`, u.x, 2.7, u.z, '#ffe066', 1.1);
  }
}

export function handleInteract(ctx: CombatContext, u: Unit): void {
  if (!u.alive) return;
  const { state, audio, particles } = ctx;
  const enemyTeam: Team = u.team === 'blue' ? 'red' : 'blue';
  const myTeamState = state.teams[u.team];

  // 1. Drop carried princess if already carrying
  if (u.carryingPrincessTeam) {
    dropCarriedItems(ctx, u);
    return;
  }

  // 2. If carrying cake -> feed nearby enemy princess OR feed a rideable mount to grow it bigger!
  if (u.carryingCakeId !== null) {
    for (const m of state.mounts) {
      if (Math.hypot(m.x - u.x, m.z - u.z) < 2.9 && (m.weightTier ?? 0) < 3) {
        const sIdx = state.cakeSlices.findIndex((c) => c.id === u.carryingCakeId);
        if (sIdx >= 0) state.cakeSlices.splice(sIdx, 1);
        u.carryingCakeId = null;
        m.weightTier = (m.weightTier ?? 0) + 1;
        m.capacity = Math.min(4, (m.capacity ?? (m.kind === 'pony' ? 1 : 2)) + 1);
        particles.burst(m.x, 1.5, m.z, 0xff8fab, 10, { speed: 5, up: 6 });
        audio.cakeNom();
        spawnSpeechBubble(state, u.id, `CHOMP! HOLDS ${m.capacity}! 🍰`, '#ffd166', 2.1);
        return;
      }
    }
    const ep = state.princesses[enemyTeam];
    if (Math.hypot(ep.x - u.x, ep.z - u.z) < 3.4) {
      const sliceIdx = state.cakeSlices.findIndex((c) => c.id === u.carryingCakeId);
      if (sliceIdx >= 0) state.cakeSlices.splice(sliceIdx, 1);
      u.carryingCakeId = null;
      if (ep.weightTier < WEIGHT_MAX_TIER) {
        ep.weightPoints = Math.min(WEIGHT_MAX_TIER, ep.weightPoints + 1);
        ep.weightTier = Math.floor(ep.weightPoints) as 0 | 1 | 2 | 3 | 4;
        ep.decayTimer = 0;
      }
      ep.feedFlash = 0.4;
      ep.eatAnim = 0.55;
      spawnSpeechBubble(state, -1, pickLine('feedCake'), '#ffe0e9', 2.4, enemyTeam);
      u.cakesFed++;
      myTeamState.cakesFed++;
      particles.burst(ep.x, 1.7, ep.z, 0xff8fab, 12, { speed: 5, up: 6 });
      spawnFloatingText(
        state,
        `YUM! TIER ${ep.weightTier}`,
        ep.x,
        3.2,
        ep.z,
        '#ff8fab',
        1.15
      );
      if (u.isPlayer || Math.hypot(u.x - (state.units.find((p) => p.isPlayer)?.x ?? 0), u.z - (state.units.find((p) => p.isPlayer)?.z ?? 0)) < 18) {
        audio.cakeNom();
      }
      if (ep.weightTier === WEIGHT_MAX_TIER) {
        pushBanner(state, `${enemyTeam.toUpperCase()} PRINCESS IS ROYAL FEAST SIZE!`, u.team, 3.2);
        audio.princessVoice('full');
      } else {
        audio.princessVoice('cake');
      }
      return;
    }
    // Otherwise drop cake slice
    dropCarriedItems(ctx, u);
    return;
  }

  // 3. Pick up / help carry own princess!
  const myP = state.princesses[u.team];
  if (Math.hypot(myP.x - u.x, myP.z - u.z) < 3.2 && myP.carrierIds.length < 4 && !myP.carrierIds.includes(u.id)) {
    myP.carrierIds.push(u.id);
    u.carryingPrincessTeam = u.team;
    u.rescues++;
    if (myP.inEnemyDungeon) {
      pushBanner(state, `${u.team.toUpperCase()} RESCUED THEIR PRINCESS!`, u.team, 3.2);
      spawnSpeechBubble(state, -1, pickLine('rescued'), '#fff6e0', 2.4, u.team);
      audio.princessVoice('help');
      if (state.alarmCooldown <= 0) {
        audio.alarm();
        state.alarmCooldown = 5;
      }
    } else if (myP.weightTier >= 2 && Math.random() < 0.55) {
      spawnSpeechBubble(state, u.id, pickLine('carryingHeavy'), '#ffd166', 2.2);
      audio.princessVoice('help');
    }
    if (u.isPlayer) spawnFloatingText(state, 'CARRYING!', u.x, 2.8, u.z, '#ffe066', 1.0);
    return;
  }

  // 4. Pick up a nearby Cake Slice
  for (const c of state.cakeSlices) {
    if (c.carrierId !== null) continue;
    if (Math.hypot(c.x - u.x, c.z - u.z) < 2.6) {
      c.carrierId = u.id;
      u.carryingCakeId = c.id;
      if (u.isPlayer) {
        audio.playTone(520, 740, 0.09, 'sine', 0.2);
        spawnFloatingText(state, 'FEED ENEMY PRINCESS!', u.x, 2.6, u.z, '#ff8fab', 0.92);
      }
      return;
    }
  }

  // 5. Loot a dropped hat on the battlefield
  for (let i = state.droppedHats.length - 1; i >= 0; i--) {
    const dh = state.droppedHats[i];
    if (Math.hypot(dh.x - u.x, dh.z - u.z) < 2.4) {
      equipHat(ctx, u, dh.hatClass);
      state.droppedHats.splice(i, 1);
      return;
    }
  }

  // 6. Interact with a friendly Hat Machine (grab hat OR upgrade to Lv. 2!)
  for (const hm of state.hatMachines) {
    if (hm.team !== u.team) continue;
    if (Math.hypot(hm.x - u.x, hm.z - u.z) < hm.radius + 1.2) {
      // If already wearing this hat and it's Lv 1 and team can afford -> UPGRADE!
      if (
        (u.unitClass === hm.hatClass || u.unitClass === 'worker') &&
        hm.level === 1 &&
        myTeamState.wood >= HAT_UPGRADE_WOOD &&
        myTeamState.ore >= HAT_UPGRADE_ORE
      ) {
        myTeamState.wood -= HAT_UPGRADE_WOOD;
        myTeamState.ore -= HAT_UPGRADE_ORE;
        hm.level = 2;
        myTeamState.hatLevels[hm.hatClass] = 2;
        for (const ally of state.units) {
          if (ally.team === u.team && ally.unitClass === hm.hatClass) {
            ally.hasUpgrade = true;
          }
        }
        particles.burst(hm.x, 2.2, hm.z, 0xffd166, 16, { speed: 7, up: 7 });
        audio.upgradeFanfare();
        pushBanner(
          state,
          `${u.team.toUpperCase()} UPGRADED ${CLASS_SPECS[hm.hatClass].name.toUpperCase()}S!`,
          u.team,
          3.2
        );
        return;
      }
      equipHat(ctx, u, hm.hatClass);
      return;
    }
  }

  // 7. Fire built friendly Catapult
  for (const st of state.structures) {
    if (st.kind === 'catapult' && st.team === u.team && st.built) {
      if (Math.hypot(st.x - u.x, st.z - u.z) < 3.6) {
        fireCatapult(ctx, st, u);
        return;
      }
    }
  }

  // 8. Hop ON / OFF a rideable multi-rider mount (supports 2–4 simultaneous riders!)
  if (u.mountId) {
    const oldM = state.mounts.find((m) => m.id === u.mountId);
    if (oldM) {
      oldM.riderIds = (oldM.riderIds ?? []).filter((id) => id !== u.id);
      oldM.riderId = oldM.riderIds[0] ?? null;
      audio.mountSound(oldM.kind, false);
    }
    u.mountId = null;
    u.vy = 5.2;
    return;
  }
  for (const m of state.mounts) {
    const list = m.riderIds ?? (m.riderId !== null ? [m.riderId] : []);
    const cap = m.capacity ?? (m.kind === 'pony' ? 1 : 2);
    if (list.length >= cap) continue;
    if (Math.hypot(m.x - u.x, m.z - u.z) < 2.95) {
      if (!list.includes(u.id)) list.push(u.id);
      m.riderIds = list;
      m.riderId = list[0];
      u.mountId = m.id;
      u.vy = 5.0;
      const pRef = state.units.find((x) => x.id === state.playerId);
      if (u.localPlayerSlot !== null || (pRef && Math.hypot(pRef.x - m.x, pRef.z - m.z) < 22)) {
        audio.mountSound(m.kind, true);
      }
      if (u.localPlayerSlot !== null) {
        spawnSpeechBubble(
          state,
          u.id,
          m.kind === 'hoverbike' ? `VROOM! (${list.length}/${cap}) 🏍️` : `YEEHAW! (${list.length}/${cap}) 🐴`,
          '#ffd166',
          1.9
        );
      }
      return;
    }
  }
}

function isOnBuiltBridge(state: MatchState, x: number, z: number): boolean {
  for (const st of state.structures) {
    if (st.kind !== 'bridge' || !st.built) continue;
    if (Math.abs(x - st.x) < st.width * 0.52 && Math.abs(z - st.z) < st.depth * 0.52) {
      return true;
    }
  }
  return false;
}

function isOnBuiltLadder(state: MatchState, x: number, z: number): boolean {
  for (const st of state.structures) {
    if (st.kind !== 'ladder' || !st.built) continue;
    if (Math.abs(x - st.x) < 2.8 && Math.abs(z - st.z) < 3.8) return true;
  }
  return false;
}

function resolveUnitObstacles(state: MatchState, u: Unit): void {
  const radius = 0.72;
  const onLadder = isOnBuiltLadder(state, u.x, u.z);

  for (const obs of state.obstacles) {
    if (obs.kind === 'gate' && obs.structureId) {
      const st = state.structures.find((s) => s.id === obs.structureId);
      if (!st || !st.built) continue;
      // Friendly team can pass through their own closed gate smoothly!
      if (st.team === u.team) continue;
    }
    if (obs.kind === 'wall' && onLadder) continue;

    const minX = obs.x - obs.halfW - radius;
    const maxX = obs.x + obs.halfW + radius;
    const minZ = obs.z - obs.halfD - radius;
    const maxZ = obs.z + obs.halfD + radius;

    if (u.x > minX && u.x < maxX && u.z > minZ && u.z < maxZ) {
      const penL = Math.abs(u.x - minX);
      const penR = Math.abs(maxX - u.x);
      const penT = Math.abs(u.z - minZ);
      const penB = Math.abs(maxZ - u.z);
      const m = Math.min(penL, penR, penT, penB);
      if (m === penL) u.x = minX;
      else if (m === penR) u.x = maxX;
      else if (m === penT) u.z = minZ;
      else u.z = maxZ;
    }
  }

  // Solid circle-pushback physics on Trees & Ore Crystals (no walking straight through!)
  for (const node of state.resourceNodes) {
    if (node.depleted) continue;
    const minDist = (node.radius || 1.4) + radius * 0.7;
    const dx = u.x - node.x;
    const dz = u.z - node.z;
    const d = Math.hypot(dx, dz);
    if (d > 0.001 && d < minDist) {
      const push = minDist - d;
      u.x += (dx / d) * push;
      u.z += (dz / d) * push;
    }
  }

  // Solid collision on decorative Storybook Village Cottages
  const cottageSpots: Array<[number, number]> = [
    [-19, -28.5], [-15, 29.0], [19, -28.5], [15, 29.0],
    [-38, -26.5], [38, -26.5], [-38, 26.5], [38, 26.5],
  ];
  for (const [hx, hz] of cottageSpots) {
    const minX = hx - 1.75 - radius;
    const maxX = hx + 1.75 + radius;
    const minZ = hz - 1.45 - radius;
    const maxZ = hz + 1.45 + radius;
    if (u.x > minX && u.x < maxX && u.z > minZ && u.z < maxZ) {
      const penL = Math.abs(u.x - minX);
      const penR = Math.abs(maxX - u.x);
      const penT = Math.abs(u.z - minZ);
      const penB = Math.abs(maxZ - u.z);
      const m = Math.min(penL, penR, penT, penB);
      if (m === penL) u.x = minX;
      else if (m === penR) u.x = maxX;
      else if (m === penT) u.z = minZ;
      else u.z = maxZ;
    }
  }

  // World bounds clamp (scaled dynamically with mapScale!)
  const boundW = WORLD_HALF_W * state.mapScale - 2.2;
  const boundD = WORLD_HALF_D * state.mapScale - 2.2;
  u.x = Math.max(-boundW, Math.min(boundW, u.x));
  u.z = Math.max(-boundD, Math.min(boundD, u.z));
}

export function stepSimulation(
  ctx: CombatContext,
  dt: number,
  playerInput: PlayerInput,
  extraInputs?: Record<number, PlayerInput>
): void {
  const { state, particles, audio } = ctx;
  if (state.paused) return;

  if (state.hitstop > 0) {
    state.hitstop -= dt;
    return;
  }

  state.elapsed += dt;
  state.screenShake = Math.max(0, state.screenShake - dt * 1.4);
  state.alarmCooldown = Math.max(0, state.alarmCooldown - dt);
  if (state.bannerTimer > 0) state.bannerTimer -= dt;
  if (state.playerComboTimer > 0) {
    state.playerComboTimer -= dt;
    if (state.playerComboTimer <= 0) state.playerCombo = 0;
  }

  // Dynamic music intensity when a princess is in transit or throne timer is ticking!
  const anyCarried =
    state.princesses.blue.carrierIds.length > 0 || state.princesses.red.carrierIds.length > 0;
  const anyCountdown =
    state.teams.blue.throneHoldTimer > 0 || state.teams.red.throneHoldTimer > 0;
  audio.setIntense(anyCarried || anyCountdown);

  if (state.phase === 'victory') return;

  // Update Units
  for (const u of state.units) {
    if (!u.alive) {
      u.respawnTimer -= dt;
      if (u.respawnTimer <= 0) {
        u.alive = true;
        if (u.pendingRespawnClass) {
          const nextSpec = CLASS_SPECS[u.pendingRespawnClass];
          u.unitClass = u.pendingRespawnClass;
          u.hasUpgrade = state.teams[u.team].hatLevels[u.pendingRespawnClass] >= 2;
          u.maxHp = nextSpec.maxHp;
          u.useSecondary = false;
          u.pendingRespawnClass = null;
        }
        u.hp = u.maxHp;
        u.invulnTimer = 1.6;
        u.stunTimer = 0;
        u.slowTimer = 0;
        u.burnTimer = 0;
        u.vx = u.vy = u.vz = 0;
        // Respawn at captured forward outpost (if closer / randomly) or home castle spawn!
        const ownedOutpost = state.outposts.find((o) => o.owner === u.team);
        const sp = ownedOutpost && !u.isPlayer && Math.random() < 0.4
          ? ownedOutpost
          : CASTLE_POSITIONS[u.team].spawn;
        u.x = sp.x + (Math.random() - 0.5) * 4;
        u.z = sp.z + (Math.random() - 0.5) * 4;
        u.y = 0.6;
        particles.burst(u.x, 1.0, u.z, u.team === 'blue' ? 0x72b7ff : 0xff8088, 10, { speed: 4, up: 6 });
      }
      continue;
    }

    // Timers
    u.attackCooldown = Math.max(0, u.attackCooldown - dt);
    u.attackAnim = Math.max(0, u.attackAnim - dt);
    u.dodgeCooldown = Math.max(0, u.dodgeCooldown - dt);
    u.dodgeTimer = Math.max(0, u.dodgeTimer - dt);
    u.abilityCooldown = Math.max(0, u.abilityCooldown - dt);
    u.polymorphTimer = Math.max(0, u.polymorphTimer - dt);
    u.hitFlash = Math.max(0, u.hitFlash - dt);
    u.healFlash = Math.max(0, u.healFlash - dt);
    u.invulnTimer = Math.max(0, u.invulnTimer - dt);
    u.slowTimer = Math.max(0, u.slowTimer - dt);
    u.beamTimer = Math.max(0, u.beamTimer - dt);
    u.speedBuffTimer = Math.max(0, (u.speedBuffTimer ?? 0) - dt);
    u.furyBuffTimer = Math.max(0, (u.furyBuffTimer ?? 0) - dt);
    u.shoutCooldown = Math.max(0, (u.shoutCooldown ?? 0) - dt);
    u.squash += (1 - u.squash) * Math.min(1, dt * 14);

    if (u.burnTimer > 0) {
      u.burnTimer -= dt;
      u.burnTick -= dt;
      if (u.burnTick <= 0) {
        u.burnTick = 0.6;
        applyDamage(ctx, u, 5, null, 0, 0, { ignoreBlock: true });
        particles.burst(u.x, 1.1, u.z, 0xff7b00, 2, { speed: 1.5, up: 3.5, gravity: 2 });
      }
    }

    let moveX = 0;
    let moveZ = 0;

    const activeInput =
      u.localPlayerSlot === 1
        ? playerInput
        : u.localPlayerSlot !== null && extraInputs
          ? extraInputs[u.localPlayerSlot]
          : undefined;

    if (activeInput && state.phase === 'playing') {
      moveX = activeInput.moveX;
      moveZ = activeInput.moveZ;

      const adx = activeInput.aimWorldX - u.x;
      const adz = activeInput.aimWorldZ - u.z;
      if (Math.hypot(adx, adz) > 0.2) {
        u.facing = Math.atan2(adx, adz);
      }

      if (activeInput.interactJustPressed) {
        handleInteract(ctx, u);
      }

      if (activeInput.abilityJustPressed) {
        performClassAbility(ctx, u, activeInput.aimWorldX, activeInput.aimWorldZ);
      }

      if (activeInput.dodgeJustPressed && u.dodgeCooldown <= 0) {
        const ddx = Math.abs(moveX) + Math.abs(moveZ) > 0.1 ? moveX : Math.sin(u.facing);
        const ddz = Math.abs(moveX) + Math.abs(moveZ) > 0.1 ? moveZ : Math.cos(u.facing);
        const len = Math.hypot(ddx, ddz) || 1;
        u.vx += (ddx / len) * 14;
        u.vz += (ddz / len) * 14;
        u.vy = 6.2;
        u.dodgeTimer = 0.24;
        u.dodgeCooldown = 1.05;
        u.squash = 1.3;
        particles.dustPuff(u.x, u.z, 5, 1.0);
        audio.dashWhoosh();
      }

      // Shield block / secondary attack
      if (u.unitClass === 'warrior') {
        u.blocking = activeInput.secondaryHeld;
        if (activeInput.secondaryJustPressed && u.hasUpgrade) {
          performAttack(ctx, u, 0, true);
        }
      } else if (u.unitClass === 'priest') {
        u.blocking = false;
        // Priest continuously fires Health Drain Beam while holding RMB (works at Lv. 1 & Lv. 2!)
        if ((activeInput.secondaryHeld || activeInput.secondaryJustPressed) && u.attackCooldown <= 0) {
          performAttack(ctx, u, 0, true);
        }
        // Priest continuously fires Healing Beam while holding LMB!
        if (activeInput.attackHeld && u.attackCooldown <= 0) {
          performAttack(ctx, u, 0, false);
        }
      } else if (u.unitClass === 'ninja') {
        u.blocking = false;
        // Ninja throws spinning Chinese stars on RMB at ANY level!
        if (activeInput.secondaryJustPressed && u.attackCooldown <= 0) {
          performAttack(ctx, u, 0, true);
        }
      } else {
        u.blocking = false;
        if (activeInput.secondaryJustPressed && u.hasUpgrade) {
          performAttack(ctx, u, 0, true);
        }
      }

      // Tap vs Hold Charge Attack!
      if (activeInput.attackHeld && u.attackCooldown <= 0 && !u.blocking) {
        const prevRatio = u.chargeRatio;
        u.charging = true;
        u.chargeRatio = Math.min(1, u.chargeRatio + dt / CLASS_SPECS[u.unitClass].chargeTime);
        if (u.chargeRatio > 0.12 && u.unitClass !== 'priest') {
          audio.chargeHum(u.chargeRatio);
          if (prevRatio < 1 && u.chargeRatio >= 1) {
            audio.chargeReady();
            particles.starburst(u.x, u.y + 1.8, u.z, 0xffe066, 1.45);
          }
        }
      }
      if (activeInput.attackJustReleased && u.charging) {
        performAttack(ctx, u, u.chargeRatio, false);
        u.charging = false;
        u.chargeRatio = 0;
      }
      if (activeInput.attackJustPressed && !u.blocking && u.attackCooldown <= 0) {
        performAttack(ctx, u, 0, false);
      }
    } else {
      const aiMove = computeAI(ctx, u, dt, (bot) => handleInteract(ctx, bot));
      moveX = aiMove.moveX;
      moveZ = aiMove.moveZ;
    }

    // Calculate speed (slowed in water, ice-chilled, blocking, or carrying heavy princess!)
    const spec = CLASS_SPECS[u.unitClass];
    let speed = spec.speed * (ctx.speedMultiplier ?? 1.0);
    if (u.mountId) {
      const m = state.mounts.find((x) => x.id === u.mountId);
      if (m) speed *= m.kind === 'hoverbike' ? 1.82 : m.kind === 'pony' ? 1.65 : 1.56;
    }
    if ((u.speedBuffTimer ?? 0) > 0) speed *= 1.48;
    if (u.slowTimer > 0) speed *= 0.56;
    if (u.blocking) speed *= 0.52;
    if (u.charging) speed *= 0.72;
    const inRiver = Math.abs(u.x) < RIVER_HALF_W && !isOnBuiltBridge(state, u.x, u.z);
    if (inRiver) speed *= 0.58;

    if (u.carryingPrincessTeam) {
      const p = state.princesses[u.carryingPrincessTeam];
      const tierInfo = WEIGHT_TIERS[p.weightTier];
      // Multiple carriers work together — hitting required carriers unlocks a brisk escape boost!
      const ratio = p.carrierIds.length / tierInfo.requiredCarriers;
      const teamBonus = p.carrierIds.length >= 4 ? 1.38 : ratio >= 1 ? 1.15 : Math.max(0.45, ratio);
      speed *= tierInfo.speedMult * teamBonus;
    }

    const mLen = Math.hypot(moveX, moveZ);
    if (mLen > 0.01) {
      const nx = moveX / mLen;
      const nz = moveZ / mLen;
      u.x += nx * speed * dt;
      u.z += nz * speed * dt;
      u.walkPhase += dt * speed * 1.45;
      // Subtle stylized footstep dust puffs or river splash ripples!
      if (Math.random() < (u.isPlayer ? 0.16 : 0.04)) {
        if (inRiver) particles.waterSplash(u.x, u.z, 2);
        else particles.dustPuff(u.x, u.z, 1, 0.65);
      }
    }

    // Knockback & vertical slapstick physics
    u.x += u.vx * dt;
    u.z += u.vz * dt;
    u.vx *= Math.exp(-8.5 * dt);
    u.vz *= Math.exp(-8.5 * dt);

    // Apply true 3D Graybox elevation floor height (mesas / balconies / spiral peak / sunken vaults!)
    const floorY = getGrayboxElevation(state.mapId, u.x, u.z);
    if (u.y > floorY || u.vy !== 0) {
      u.vy -= 26 * dt;
      u.y += u.vy * dt;
      if (u.y <= floorY) {
        u.y = floorY;
        if (Math.abs(u.vy) > 5) {
          u.squash = 0.7;
          particles.dustPuff(u.x, u.z, 4, 0.9);
        }
        u.vy = 0;
      }
    } else if (u.y < floorY) {
      u.y = floorY;
    }

    resolveUnitObstacles(state, u);

    // Light unit separation so 32 chibi bots clump naturally without stacking hats!
    for (const other of state.units) {
      if (other.id <= u.id || !other.alive) continue;
      const dx = other.x - u.x;
      const dz = other.z - u.z;
      const d = Math.hypot(dx, dz);
      const minD = 1.38;
      if (d > 0.001 && d < minD) {
        const push = (minD - d) * 0.42;
        const px = (dx / d) * push;
        const pz = (dz / d) * push;
        u.x -= px;
        u.z -= pz;
        other.x += px;
        other.z += pz;
      }
    }
  }

  // Update Princesses (Weight Decay, Carrying, Throne Check & 30s Win Timer!)
  for (const team of ['blue', 'red'] as Team[]) {
    const p = state.princesses[team];
    p.bobPhase += dt * 3.4;
    p.feedFlash = Math.max(0, p.feedFlash - dt);
    p.eatAnim = Math.max(0, p.eatAnim - dt);

    // Remove dead/far carriers
    p.carrierIds = p.carrierIds.filter((cid) => {
      const c = state.units.find((u) => u.id === cid);
      return c && c.alive && c.carryingPrincessTeam === team;
    });

    if (p.carrierIds.length > 0) {
      let ax = 0;
      let az = 0;
      for (const cid of p.carrierIds) {
        const c = state.units.find((u) => u.id === cid)!;
        ax += c.x;
        az += c.z;
      }
      ax /= p.carrierIds.length;
      az /= p.carrierIds.length;
      p.x += (ax - p.x) * Math.min(1, dt * 11);
      p.z += (az - p.z) * Math.min(1, dt * 11);
      p.y = 0.35 + Math.sin(p.bobPhase * 2) * 0.1;

      // Spread multiple carriers gently into a ring around the heavy princess!
      if (p.carrierIds.length > 1) {
        const ringR = 1.15 + p.weightTier * 0.24;
        p.carrierIds.forEach((cid, idx) => {
          const c = state.units.find((u) => u.id === cid);
          if (!c || c.isPlayer) return;
          const ang = (idx / p.carrierIds.length) * Math.PI * 2 + state.elapsed * 0.6;
          const tx = p.x + Math.cos(ang) * ringR;
          const tz = p.z + Math.sin(ang) * ringR;
          c.x += (tx - c.x) * Math.min(1, dt * 6.5);
          c.z += (tz - c.z) * Math.min(1, dt * 6.5);
        });
      }
    } else {
      p.y = Math.max(0, p.y - dt * 6);
    }

    // Gradual weight decay over time
    if (p.weightPoints > 0) {
      p.decayTimer += dt;
      if (p.decayTimer >= WEIGHT_DECAY_SECONDS) {
        p.decayTimer = 0;
        p.weightPoints = Math.max(0, p.weightPoints - 0.5);
        p.weightTier = Math.floor(p.weightPoints) as 0 | 1 | 2 | 3 | 4;
      }
    }

    p.onOwnThrone = Math.hypot(p.x - p.homeThroneX, p.z - p.homeThroneZ) < 4.1;
    p.inEnemyDungeon = Math.hypot(p.x - p.enemyDungeonX, p.z - p.enemyDungeonZ) < 4.8;
  }

  // Victory countdown: Hold your own princess on your throne for 30s!
  if (state.phase === 'playing') {
    const blueReady = state.princesses.blue.onOwnThrone;
    const redReady = state.princesses.red.onOwnThrone;
    if (blueReady && !redReady) {
      state.teams.blue.throneHoldTimer = Math.min(THRONE_WIN_SECONDS, state.teams.blue.throneHoldTimer + dt);
      state.teams.red.throneHoldTimer = Math.max(0, state.teams.red.throneHoldTimer - dt * 0.45);
    } else if (redReady && !blueReady) {
      state.teams.red.throneHoldTimer = Math.min(THRONE_WIN_SECONDS, state.teams.red.throneHoldTimer + dt);
      state.teams.blue.throneHoldTimer = Math.max(0, state.teams.blue.throneHoldTimer - dt * 0.45);
    } else {
      state.teams.blue.throneHoldTimer = Math.max(0, state.teams.blue.throneHoldTimer - dt * 0.25);
      state.teams.red.throneHoldTimer = Math.max(0, state.teams.red.throneHoldTimer - dt * 0.25);
    }

    if (state.teams.blue.throneHoldTimer >= THRONE_WIN_SECONDS) {
      state.phase = 'victory';
      state.winner = 'blue';
      audio.victoryFanfare(true);
    } else if (state.teams.red.throneHoldTimer >= THRONE_WIN_SECONDS) {
      state.phase = 'victory';
      state.winner = 'red';
      audio.victoryFanfare(false);
    }
  }

  // Update Outposts capture progress
  for (const op of state.outposts) {
    let blueCount = 0;
    let redCount = 0;
    for (const u of state.units) {
      if (!u.alive) continue;
      if (Math.hypot(u.x - op.x, u.z - op.z) < op.radius + 0.5) {
        if (u.team === 'blue') blueCount++;
        else redCount++;
      }
    }
    op.contesting = blueCount > 0 && redCount > 0;
    if (!op.contesting) {
      const diff = blueCount - redCount;
      if (diff !== 0) {
        op.captureValue = Math.max(-1, Math.min(1, op.captureValue + diff * 0.12 * dt));
      }
    }
    const prevOwner = op.owner;
    if (op.captureValue >= 0.99) op.owner = 'blue';
    else if (op.captureValue <= -0.99) op.owner = 'red';
    else if (Math.abs(op.captureValue) < 0.2) op.owner = 'neutral';

    if (op.owner !== prevOwner && op.owner !== 'neutral' && state.phase === 'playing') {
      pushBanner(state, `${op.owner.toUpperCase()} CAPTURED ${op.name.toUpperCase()}!`, op.owner, 2.8);
      audio.upgradeFanfare();
    }
    op.bannerHeight += ((op.owner === 'neutral' ? 0.35 : 0.96) - op.bannerHeight) * Math.min(1, dt * 6);

    // Mini-Base Healing Shrine pulse for owning team standing inside their captured outpost!
    if (op.owner !== 'neutral') {
      for (const ally of state.units) {
        if (!ally.alive || ally.team !== op.owner || ally.hp >= ally.maxHp) continue;
        if (Math.hypot(ally.x - op.x, ally.z - op.z) < op.radius + 0.6) {
          ally.hp = Math.min(ally.maxHp, ally.hp + 6 * dt);
        }
      }
    }
  }

  // Update Resource Nodes regeneration
  for (const node of state.resourceNodes) {
    node.shakeTimer = Math.max(0, node.shakeTimer - dt);
    if (node.depleted) {
      node.regenTimer -= dt;
      if (node.regenTimer <= 0) {
        node.depleted = false;
        node.hp = node.maxHp;
      }
    }
  }

  // Update Structures cooldown, shake & Slapstick Trap triggering!
  for (const st of state.structures) {
    st.cooldown = Math.max(0, st.cooldown - dt);
    st.shakeTimer = Math.max(0, st.shakeTimer - dt);
    st.hitFlash = Math.max(0, st.hitFlash - dt);

    if (st.kind === 'trap' && st.built && st.cooldown <= 0) {
      for (const u of state.units) {
        if (!u.alive || u.team === st.team) continue;
        if (Math.hypot(u.x - st.x, u.z - st.z) < 1.95) {
          st.cooldown = 6.5;
          st.shakeTimer = 0.35;
          applyDamage(ctx, u, 30, null, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, { isHeavy: true });
          u.vy = 11.5;
          spawnSpeechBubble(state, u.id, 'SNAP! OUCH! 🪤', '#ffd166', 2.0);
          particles.starburst(st.x, 1.2, st.z, 0xffd166, 1.6);
          particles.smokePuff(st.x, 0.7, st.z, 0xffffff, 5, 1.2);
          if (u.isPlayer || Math.hypot(u.x - (state.units.find((p) => p.isPlayer)?.x ?? 0), u.z - (state.units.find((p) => p.isPlayer)?.z ?? 0)) < 22) {
            audio.trapSnap();
          }
          break;
        }
      }
    }
  }

  // Update Cake Spawners & Slices
  for (const sp of state.cakeSpawners) {
    const alive = sp.sliceId !== null && state.cakeSlices.some((c) => c.id === sp.sliceId);
    if (!alive) {
      sp.sliceId = null;
      sp.timer += dt;
      if (sp.timer >= sp.interval) {
        sp.timer = 0;
        const id = state.nextId++;
        sp.sliceId = id;
        state.cakeSlices.push({
          id,
          x: sp.x,
          y: 0.4,
          z: sp.z,
          vx: 0,
          vy: 4,
          vz: 0,
          spawnerId: sp.id,
          carrierId: null,
          rotY: Math.random() * Math.PI * 2,
          bobPhase: Math.random() * Math.PI * 2,
        });
      }
    }
  }
  for (const slice of state.cakeSlices) {
    slice.bobPhase += dt * 3;
    if (slice.carrierId !== null) {
      const c = state.units.find((u) => u.id === slice.carrierId);
      if (c && c.alive) {
        slice.x = c.x;
        slice.y = 2.45 + c.y;
        slice.z = c.z;
      } else {
        slice.carrierId = null;
      }
    } else {
      slice.x += slice.vx * dt;
      slice.z += slice.vz * dt;
      slice.vx *= Math.exp(-6 * dt);
      slice.vz *= Math.exp(-6 * dt);
      slice.vy -= 22 * dt;
      slice.y += slice.vy * dt;
      if (slice.y < 0.16) {
        slice.y = 0.16;
        slice.vy = 0;
      }
    }
  }

  // Update Dropped Hats physics
  for (let i = state.droppedHats.length - 1; i >= 0; i--) {
    const dh = state.droppedHats[i];
    dh.ttl -= dt;
    if (dh.ttl <= 0) {
      state.droppedHats.splice(i, 1);
      continue;
    }
    dh.x += dh.vx * dt;
    dh.z += dh.vz * dt;
    dh.vx *= Math.exp(-5 * dt);
    dh.vz *= Math.exp(-5 * dt);
    dh.vy -= 24 * dt;
    dh.y += dh.vy * dt;
    dh.rotY += dh.spin * dt;
    if (dh.y < 0.1) {
      dh.y = 0.1;
      dh.vy = Math.abs(dh.vy) > 2 ? Math.abs(dh.vy) * 0.42 : 0;
      dh.spin *= 0.6;
    }
  }

  // Update Projectiles
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const pr = state.projectiles[i];
    pr.life -= dt;
    if (pr.kind === 'bomb' || pr.kind === 'boulder') {
      pr.vy -= 24 * dt;
      pr.rotX += dt * 7;
      pr.rotZ += dt * 5;
    }
    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;
    pr.z += pr.vz * dt;

    if (pr.kind === 'bomb' && pr.y < 0.42) {
      pr.y = 0.42;
      pr.vy = Math.abs(pr.vy) * 0.48;
      pr.vx *= 0.65;
      pr.vz *= 0.65;
    }

    if (pr.kind === 'boulder' && pr.y <= 0.35) {
      explodeProjectile(ctx, pr.x, pr.z, pr.aoeRadius, pr.damage, pr.knockback, pr.team, pr.ownerId, 'boulder');
      state.projectiles.splice(i, 1);
      continue;
    }

    if (pr.life <= 0) {
      if (pr.kind === 'bomb') {
        explodeProjectile(ctx, pr.x, pr.z, pr.aoeRadius, pr.damage, pr.knockback, pr.team, pr.ownerId, 'bomb');
      } else if (pr.kind === 'fireball') {
        explodeProjectile(ctx, pr.x, pr.z, pr.aoeRadius, pr.damage, pr.knockback, pr.team, pr.ownerId, 'fire');
      } else if (pr.kind === 'ice_shard') {
        explodeProjectile(ctx, pr.x, pr.z, pr.aoeRadius, pr.damage, pr.knockback, pr.team, pr.ownerId, 'ice');
      }
      state.projectiles.splice(i, 1);
      continue;
    }

    // Check enemy unit collisions (non-boulder, non-bomb)
    if (pr.kind !== 'boulder' && pr.kind !== 'bomb') {
      let remove = false;
      for (const other of state.units) {
        if (!other.alive || other.team === pr.team || pr.hitIds.has(other.id)) continue;
        if (Math.hypot(other.x - pr.x, other.z - pr.z) < 1.15) {
          pr.hitIds.add(other.id);
          if (pr.kind === 'fireball') {
            explodeProjectile(ctx, pr.x, pr.z, pr.aoeRadius, pr.damage, pr.knockback, pr.team, pr.ownerId, 'fire');
            remove = true;
            break;
          } else if (pr.kind === 'ice_shard') {
            explodeProjectile(ctx, pr.x, pr.z, pr.aoeRadius, pr.damage, pr.knockback, pr.team, pr.ownerId, 'ice');
            remove = true;
            break;
          } else {
            const owner = state.units.find((u) => u.id === pr.ownerId) ?? null;
            const len = Math.hypot(pr.vx, pr.vz) || 1;
            applyDamage(ctx, other, pr.damage, owner, (pr.vx / len) * pr.knockback, (pr.vz / len) * pr.knockback, {
              isHeavy: pr.kind === 'power_arrow',
            });
            const pRef = state.units.find((x) => x.id === state.playerId);
            if (owner?.isPlayer || other.isPlayer || (pRef && Math.hypot(pRef.x - pr.x, pRef.z - pr.z) < 24)) {
              audio.arrowThunk('body');
            }
            pr.pierceLeft--;
            if (pr.pierceLeft <= 0) {
              remove = true;
              break;
            }
          }
        }
      }
      // Arrow thunk into trees/ore nodes!
      if (!remove && (pr.kind === 'arrow' || pr.kind === 'power_arrow' || pr.kind === 'shotgun_arrow')) {
        for (const n of state.resourceNodes) {
          if (n.depleted) continue;
          if (Math.hypot(n.x - pr.x, n.z - pr.z) < n.radius * 0.9) {
            particles.burst(pr.x, Math.max(0.8, pr.y), pr.z, n.kind === 'wood' ? 0x8d5524 : 0x90e0ef, 4, { speed: 4, up: 4, box: true });
            const pRef = state.units.find((x) => x.id === state.playerId);
            if (pRef && Math.hypot(pRef.x - pr.x, pRef.z - pr.z) < 24) {
              audio.arrowThunk('wood');
            }
            remove = true;
            break;
          }
        }
      }
      if (remove) {
        state.projectiles.splice(i, 1);
        continue;
      }
    }
  }

  // Update AoE rings, Floating Texts & Kill Feed
  for (let i = state.aoeRings.length - 1; i >= 0; i--) {
    state.aoeRings[i].life -= dt;
    if (state.aoeRings[i].life <= 0) state.aoeRings.splice(i, 1);
  }
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.life -= dt;
    ft.y += ft.vy * dt;
    ft.vy *= Math.exp(-3 * dt);
    if (ft.life <= 0) state.floatingTexts.splice(i, 1);
  }
  for (let i = state.killFeed.length - 1; i >= 0; i--) {
    state.killFeed[i].timer -= dt;
    if (state.killFeed[i].timer <= 0) state.killFeed.splice(i, 1);
  }
  for (let i = state.speechBubbles.length - 1; i >= 0; i--) {
    state.speechBubbles[i].timer -= dt;
    if (state.speechBubbles[i].timer <= 0) state.speechBubbles.splice(i, 1);
  }

  // Spawn periodic Secret Power-Ups & Relic Orbs (scaled with map size!)
  state.powerUpTimer -= dt;
  const maxPowerUps = state.mapScale > 1.2 ? 14 : 6;
  const spawnInterval = state.mapScale > 1.2 ? 6.0 : 11.5;
  if (state.powerUpTimer <= 0 && state.powerUps.length < maxPowerUps) {
    state.powerUpTimer = spawnInterval;
    const picked = pickRandomPowerUp();
    const mappedKind: 'speed' | 'shield' | 'fury' | 'golden_cake' | 'relic' =
      picked.effect === 'speed' || picked.effect === 'shield' || picked.effect === 'fury' || picked.effect === 'golden_cake' || picked.effect === 'relic'
        ? picked.effect
        : picked.effect === 'heal'
          ? 'fury'
          : picked.effect === 'bounce'
            ? 'speed'
            : 'relic';
    state.powerUps.push({
      id: state.nextId++,
      kind: mappedKind,
      x: (Math.random() - 0.5) * 44,
      z: (Math.random() - 0.5) * 42,
      bobPhase: Math.random() * 6,
    });
  }

  // Handle Power-Up & Relic Orb collection!
  for (let i = state.powerUps.length - 1; i >= 0; i--) {
    const pu = state.powerUps[i];
    pu.bobPhase += dt * 3.5;
    for (const u of state.units) {
      if (!u.alive) continue;
      if (Math.hypot(u.x - pu.x, u.z - pu.z) < 2.1) {
        if (pu.kind === 'speed') {
          u.speedBuffTimer = 8;
        } else if (pu.kind === 'shield') {
          u.invulnTimer = Math.max(u.invulnTimer, 6);
        } else if (pu.kind === 'fury') {
          u.furyBuffTimer = 8;
          u.hp = Math.min(u.maxHp, u.hp + 45);
        } else if (pu.kind === 'golden_cake') {
          const ep = state.princesses[u.team === 'blue' ? 'red' : 'blue'];
          ep.weightPoints = Math.min(4, ep.weightPoints + 2);
          ep.weightTier = Math.floor(ep.weightPoints) as 0 | 1 | 2 | 3 | 4;
          ep.eatAnim = 0.7;
          spawnSpeechBubble(state, -1, 'GOLDEN CAKE!! +2 TIERS! 🍰', '#ffd166', 2.6, ep.team);
        } else if (pu.kind === 'relic') {
          const ts = state.teams[u.team];
          ts.relics++;
          if (ts.relics >= 3) {
            ts.relics = 0;
            const isSciFi = state.mapId === 'cyber' || state.mapId === 'mars';
            const sum = pickSummon(isSciFi);
            state.bosses.push({
              id: state.nextId++,
              kind: sum.kind,
              team: u.team,
              x: u.team === 'blue' ? -24 : 24,
              y: sum.flying ? 6.5 : 0,
              z: 0,
              hp: sum.hp,
              maxHp: sum.hp,
              life: 24,
              attackCooldown: 1.0,
              facing: u.team === 'blue' ? Math.PI / 2 : -Math.PI / 2,
            });
            pushBanner(
              state,
              `${u.team.toUpperCase()} SUMMONED ${sum.name.toUpperCase()}! ${sum.emoji}`,
              u.team,
              3.8
            );
            audio.summonHorn();
            if (sum.flying) audio.ufoHum();
          }
        }
        particles.burst(pu.x, 1.4, pu.z, 0xffd166, 14, { speed: 7, up: 7 });
        if (u.localPlayerSlot !== null) {
          audio.pickupPowerup();
          spawnSpeechBubble(state, u.id, pickLine('powerup'), '#ffd166', 1.9);
        }
        state.powerUps.splice(i, 1);
        break;
      }
    }
  }

  // Blueprint-driven Jump Springs (S) & Paired Warp Teleporters (W) unique to EVERY map!
  const activeBp = getLevelBlueprint(state.mapId);
  for (const sp of activeBp.springs) {
    for (const u of state.units) {
      if (!u.alive || u.dodgeTimer > 0) continue;
      if (Math.hypot(u.x - sp.x, u.z - sp.z) < 1.65 && u.vy <= 0.1) {
        u.vy = 11.5;
        u.vx = (sp.tx - sp.x) * 0.6;
        u.vz = (sp.tz - sp.z) * 0.75;
        u.dodgeTimer = 0.65;
        particles.dustPuff(u.x, u.z, 6, 1.2);
        if (u.localPlayerSlot !== null) {
          audio.hop();
          spawnSpeechBubble(state, u.id, 'WHEEEE! 🦘', '#72efdd', 1.4);
        }
      }
    }
  }

  for (const wp of activeBp.warps) {
    for (const u of state.units) {
      if (!u.alive || u.dodgeTimer > 0) continue;
      const toB = Math.hypot(u.x - wp.ax, u.z - wp.az) < 1.6;
      const toA = Math.hypot(u.x - wp.bx, u.z - wp.bz) < 1.6;
      if (toB || toA) {
        particles.burst(u.x, 1.2, u.z, 0x00f5d4, 10, { speed: 6, up: 6 });
        u.x = toB ? wp.bx : wp.ax;
        u.z = toB ? wp.bz : wp.az;
        u.dodgeTimer = 1.4;
        particles.burst(u.x, 1.2, u.z, 0x00f5d4, 10, { speed: 6, up: 6 });
        if (u.localPlayerSlot !== null) {
          audio.dashWhoosh();
          spawnSpeechBubble(state, u.id, 'WARP!! 🌀', '#72efdd', 1.4);
        }
      }
    }
  }
  // Sync Rideable Multi-Rider Mount positions & seat passengers smoothly along the saddle!
  for (const m of state.mounts) {
    m.bobPhase += dt * 7;
    const ids = (m.riderIds ?? (m.riderId !== null ? [m.riderId] : [])).filter((id) => {
      const r = state.units.find((u) => u.id === id);
      return r && r.alive && r.mountId === m.id;
    });
    m.riderIds = ids;
    m.riderId = ids[0] ?? null;
    if (ids.length > 0) {
      const driver = state.units.find((u) => u.id === ids[0]);
      if (driver) {
        m.x = driver.x;
        m.z = driver.z;
        m.facing = driver.facing;
        const fx = Math.sin(m.facing);
        const fz = Math.cos(m.facing);
        for (let idx = 1; idx < ids.length; idx++) {
          const pax = state.units.find((u) => u.id === ids[idx]);
          if (pax) {
            pax.x = m.x - fx * (0.95 * idx);
            pax.z = m.z - fz * (0.95 * idx);
            pax.facing = m.facing;
          }
        }
      }
    }
  }

  // Update Summoned Bosses (All 12 Unique Giants!)
  for (let i = state.bosses.length - 1; i >= 0; i--) {
    const b = state.bosses[i];
    b.life -= dt;
    b.attackCooldown -= dt;
    const dir = b.team === 'blue' ? 1 : -1;
    const targetX = b.team === 'blue' ? 28 : -28;
    b.x += Math.sign(targetX - b.x) * (b.kind === 'ufo' ? 5.2 : 3.4) * dt;
    b.z = Math.sin(state.elapsed * 0.9 + b.id) * 10;
    b.facing = dir > 0 ? Math.PI / 2 : -Math.PI / 2;

    if (b.attackCooldown <= 0) {
      b.attackCooldown = b.kind === 'ufo' ? 1.4 : 1.7;
      particles.starburst(b.x, b.y + 1.5, b.z, b.kind === 'ufo' ? 0x00f5d4 : 0xffd166, 2.2);
      particles.smokePuff(b.x, 0.8, b.z, b.kind === 'ufo' ? 0x00bbf9 : 0xffeedd, 7, 1.9);
      for (const foe of state.units) {
        if (!foe.alive || foe.team === b.team) continue;
        if (Math.hypot(foe.x - b.x, foe.z - b.z) < 7.5) {
          applyDamage(ctx, foe, 26, null, (foe.x - b.x) * 3, (foe.z - b.z) * 3, { isHeavy: true });
          foe.vy = b.kind === 'ufo' ? 13 : 9.5;
          spawnSpeechBubble(
            state,
            foe.id,
            pickLine(b.kind === 'ufo' ? 'ufo' : 'golem'),
            b.kind === 'ufo' ? '#ccf2ff' : '#ffe8a3',
            2.0
          );
        }
      }
      if (b.kind === 'ufo') audio.ufoHum();
      else audio.boom();
    }

    if (b.life <= 0 || b.hp <= 0) {
      particles.smokePuff(b.x, 1.5, b.z, 0xffffff, 12, 2.2);
      state.bosses.splice(i, 1);
    }
  }
}
