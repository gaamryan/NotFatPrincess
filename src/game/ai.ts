import {
  CASTLE_POSITIONS,
  CLASS_SPECS,
  HAT_UPGRADE_ORE,
  HAT_UPGRADE_WOOD,
  WEIGHT_MAX_TIER,
  WEIGHT_TIERS,
} from '../config';
import { MatchState, Unit } from '../types';
import { CombatContext, fireCatapult, performAttack, performClassAbility, workerInteractHit } from './combat';

export interface AIDecisionInput {
  moveX: number;
  moveZ: number;
  aimAngle: number;
  attack: boolean;
  secondary: boolean;
  interact: boolean;
  block: boolean;
}

/**
 * Smart role-based AI for 16v16 Red vs Blue battles.
 * Units dynamically grab hats, harvest resources, upgrade machines, build bridges/gates,
 * feed cake to the captured enemy princess, rescue/carry their own princess, contest outposts,
 * heal teammates, and skirmish at the river!
 */
export function computeAI(
  ctx: CombatContext,
  u: Unit,
  dt: number,
  onInteract: (u: Unit) => void
): { moveX: number; moveZ: number } {
  const { state } = ctx;
  const enemyTeam = u.team === 'blue' ? 'red' : 'blue';
  const myTeamState = state.teams[u.team];
  const myPrincess = state.princesses[u.team];
  const enemyPrincess = state.princesses[enemyTeam];
  const myCastle = CASTLE_POSITIONS[u.team];
  const enemyCastle = CASTLE_POSITIONS[enemyTeam];

  let moveX = 0;
  let moveZ = 0;

  // Helpers to steer smoothly (and route over bridges when crossing the river!)
  const steerTo = (tx: number, tz: number, stopDist = 0.8): number => {
    // If crossing river from west to east or east to west, aim for nearest built bridge
    let wx = tx;
    let wz = tz;
    if ((u.x < -5.8 && tx > 5.8) || (u.x > 5.8 && tx < -5.8)) {
      const bridges = state.structures.filter((s) => s.kind === 'bridge' && s.built);
      if (bridges.length > 0) {
        let bestB = bridges[0];
        let bestCost = Math.abs(u.z - bestB.z) + Math.abs(tz - bestB.z) * 0.6;
        for (const b of bridges) {
          const c = Math.abs(u.z - b.z) + Math.abs(tz - b.z) * 0.6;
          if (c < bestCost) {
            bestCost = c;
            bestB = b;
          }
        }
        if (Math.abs(u.z - bestB.z) > bestB.depth * 0.42) {
          wx = u.x < 0 ? -7.2 : 7.2;
          wz = bestB.z;
        } else {
          wx = u.x < 0 ? 7.2 : -7.2;
          wz = bestB.z;
        }
      }
    }

    // If entering/exiting a castle through an intact wall, steer through the gate!
    const gateObs = state.structures.find((s) => s.kind === 'gate' && s.team === (u.x < -27.5 || tx < -27.5 ? 'blue' : 'red'));
    if (gateObs) {
      const gx = gateObs.x;
      if ((u.x < gx - 1 && tx > gx + 1) || (u.x > gx + 1 && tx < gx - 1)) {
        if (Math.abs(u.z) > 3.6) {
          wx = u.x < gx ? gx - 4.0 : gx + 4.0;
          wz = 0;
        }
      }
    }

    const dx = wx - u.x;
    const dz = wz - u.z;
    const d = Math.hypot(dx, dz);
    if (d > stopDist) {
      moveX = dx / d;
      moveZ = dz / d;
      u.facing = Math.atan2(moveX, moveZ);
    }
    return Math.hypot(tx - u.x, tz - u.z);
  };

  // Find nearest visible enemy
  let nearestEnemy: Unit | null = null;
  let nearestEnemyDist = 999;
  for (const other of state.units) {
    if (!other.alive || other.team === u.team) continue;
    const d = Math.hypot(other.x - u.x, other.z - u.z);
    if (d < nearestEnemyDist) {
      nearestEnemyDist = d;
      nearestEnemy = other;
    }
  }

  // Carrying cake -> run straight to enemy princess in our dungeon to feed her!
  if (u.carryingCakeId !== null) {
    const d = steerTo(enemyPrincess.x, enemyPrincess.z, 2.2);
    if (d < 2.9) onInteract(u);
    return { moveX, moveZ };
  }

  // Carrying our own princess -> RUN HOME TO THRONE!
  if (u.carryingPrincessTeam === u.team) {
    const d = steerTo(myCastle.throne.x, myCastle.throne.z, 1.4);
    if (d < 2.4 && myPrincess.carrierIds.includes(u.id)) {
      // Gently stay on throne pad!
      moveX *= 0.2;
      moveZ *= 0.2;
    }
    return { moveX, moveZ };
  }

  // Periodic role decision
  u.aiTimer -= dt;
  const spec = CLASS_SPECS[u.unitClass];

  // Upgrade weapon toggle automatically if available
  if (u.hasUpgrade && (u.unitClass === 'ranger' || u.unitClass === 'mage' || u.unitClass === 'worker')) {
    u.useSecondary = Math.sin(state.elapsed * 0.7 + u.id) > 0.25;
  }

  // 1. Grab hat if Villager
  if (u.unitClass === 'villager') {
    const hm = state.hatMachines.find((h) => h.team === u.team && h.hatClass === u.aiRole);
    if (hm) {
      const d = steerTo(hm.x, hm.z, 1.6);
      if (d < 2.4) onInteract(u);
      return { moveX, moveZ };
    }
  }

  // 2. If enemy princess is at our dungeon & not max weight, occasionally feed her cake!
  const wantsCake =
    enemyPrincess.inEnemyDungeon &&
    enemyPrincess.weightTier < WEIGHT_MAX_TIER &&
    u.id % 5 === 0 &&
    nearestEnemyDist > 7;
  if (wantsCake) {
    const freeSlice = state.cakeSlices.find(
      (c) => c.carrierId === null && Math.hypot(c.x - u.x, c.z - u.z) < 28
    );
    if (freeSlice) {
      const d = steerTo(freeSlice.x, freeSlice.z, 1.3);
      if (d < 2.1) onInteract(u);
      return { moveX, moveZ };
    }
  }

  // 3. PRIEST behavior: heal low-HP allies nearby, or drain enemies if upgraded
  if (u.unitClass === 'priest') {
    let lowAlly: Unit | null = null;
    let lowestPct = 0.85;
    for (const ally of state.units) {
      if (!ally.alive || ally.team !== u.team || ally.id === u.id) continue;
      const pct = ally.hp / ally.maxHp;
      const d = Math.hypot(ally.x - u.x, ally.z - u.z);
      if (pct < lowestPct && d < 24) {
        lowestPct = pct;
        lowAlly = ally;
      }
    }
    if (lowAlly) {
      const d = steerTo(lowAlly.x, lowAlly.z, 4.0);
      if (d < 6.2 && u.attackCooldown <= 0) {
        u.useSecondary = false;
        if (u.abilityCooldown <= 0 && lowAlly.hp < lowAlly.maxHp * 0.65) {
          performClassAbility(ctx, u);
        } else {
          performAttack(ctx, u, 0);
        }
      }
      return { moveX, moveZ };
    }
    if (nearestEnemy && nearestEnemyDist < 10.5 && u.hasUpgrade && u.attackCooldown <= 0) {
      u.facing = Math.atan2(nearestEnemy.x - u.x, nearestEnemy.z - u.z);
      u.useSecondary = true;
      performAttack(ctx, u, 0, true);
    }
  }

  // 4. WORKER behavior: harvest Wood/Ore, upgrade Hat Machines, build bridges/gates/catapult!
  if (u.unitClass === 'worker') {
    // Check if an unbuilt structure or damaged home gate needs attention
    const needy = state.structures.find(
      (s) =>
        (s.team === u.team || s.team === 'neutral') &&
        ((s.built && s.hp < s.maxHp * 0.72) ||
          (!s.built &&
            myTeamState.wood >= s.woodCost &&
            myTeamState.ore >= s.oreCost &&
            (s.kind === 'gate' || s.kind === 'catapult' || (s.kind === 'bridge' && u.id % 2 === 0))))
    );
    if (needy) {
      const d = steerTo(needy.x, needy.z, 2.2);
      if (d < Math.max(needy.width, needy.depth) * 0.55 + 2.4 && u.attackCooldown <= 0) {
        u.useSecondary = false;
        workerInteractHit(ctx, u);
        u.attackCooldown = 0.55;
        u.attackAnim = 0.25;
      }
      return { moveX, moveZ };
    }

    // Upgrade a Lv. 1 Hat Machine if team has resources!
    if (myTeamState.wood >= HAT_UPGRADE_WOOD && myTeamState.ore >= HAT_UPGRADE_ORE) {
      const hm = state.hatMachines.find((h) => h.team === u.team && h.level === 1);
      if (hm) {
        const d = steerTo(hm.x, hm.z, 1.8);
        if (d < 2.6) onInteract(u);
        return { moveX, moveZ };
      }
    }

    // Fire built catapult if ready!
    const cat = state.structures.find((s) => s.kind === 'catapult' && s.team === u.team && s.built && s.cooldown <= 0);
    if (cat && Math.hypot(cat.x - u.x, cat.z - u.z) < 22) {
      const d = steerTo(cat.x, cat.z, 2.2);
      if (d < 3.0) fireCatapult(ctx, cat, u);
      return { moveX, moveZ };
    }

    // Harvest nearest available wood or ore node
    if (myTeamState.wood < 24 || myTeamState.ore < 20) {
      const wantOre = myTeamState.ore < myTeamState.wood;
      let bestNode = null;
      let bestD = 999;
      for (const n of state.resourceNodes) {
        if (n.depleted) continue;
        // Prefer home side
        const isHomeSide = u.team === 'blue' ? n.x < 4 : n.x > -4;
        if (!isHomeSide && bestNode) continue;
        const bias = (wantOre ? n.kind === 'ore' : n.kind === 'wood') ? -10 : 0;
        const d = Math.hypot(n.x - u.x, n.z - u.z) + bias;
        if (d < bestD) {
          bestD = d;
          bestNode = n;
        }
      }
      if (bestNode) {
        const d = steerTo(bestNode.x, bestNode.z, 2.0);
        if (d < bestNode.radius + 1.8 && u.attackCooldown <= 0) {
          u.useSecondary = false;
          workerInteractHit(ctx, u);
          u.attackCooldown = 0.58;
          u.attackAnim = 0.24;
        }
        return { moveX, moveZ };
      }
    }
  }

  // 5. Intercept enemies carrying our enemy princess (STOP THEIR ESCAPE!)
  if (enemyPrincess.carrierIds.length > 0 && u.id % 3 !== 0) {
    const d = steerTo(enemyPrincess.x, enemyPrincess.z, 1.8);
    if (nearestEnemy && nearestEnemyDist < spec.range + 1.5 && u.attackCooldown <= 0) {
      u.facing = Math.atan2(nearestEnemy.x - u.x, nearestEnemy.z - u.z);
      performAttack(ctx, u, 0);
    } else if (d < 5 && nearestEnemy) {
      steerTo(nearestEnemy.x, nearestEnemy.z, spec.range * 0.7);
    }
    return { moveX, moveZ };
  }

  // 6. Combat engagement if an enemy is close!
  const engageRadius = u.unitClass === 'ranger' || u.unitClass === 'mage' ? 14.5 : 8.5;
  if (nearestEnemy && nearestEnemyDist < engageRadius) {
    u.facing = Math.atan2(nearestEnemy.x - u.x, nearestEnemy.z - u.z);
    if (nearestEnemyDist < spec.range + 0.6) {
      if (u.unitClass === 'warrior' && u.hp < u.maxHp * 0.45 && Math.sin(state.elapsed * 2 + u.id) > 0.3) {
        u.blocking = true;
      } else {
        u.blocking = false;
        if (u.attackCooldown <= 0) {
          if (u.abilityCooldown <= 0 && Math.random() < 0.08) {
            performClassAbility(ctx, u, nearestEnemy.x, nearestEnemy.z);
          } else {
            const doSpin = u.unitClass === 'warrior' && u.hasUpgrade && nearestEnemyDist < 3.5 && Math.random() < 0.35;
            performAttack(ctx, u, Math.random() < 0.25 ? 0.8 : 0, doSpin);
          }
        }
      }
      // Slight strafe/kite for ranged units
      if (u.unitClass === 'ranger' || u.unitClass === 'mage') {
        const dx = u.x - nearestEnemy.x;
        const dz = u.z - nearestEnemy.z;
        if (nearestEnemyDist < 7.0) {
          moveX = dx / (nearestEnemyDist || 1);
          moveZ = dz / (nearestEnemyDist || 1);
        }
      }
      return { moveX, moveZ };
    }
    steerTo(nearestEnemy.x, nearestEnemy.z, Math.max(1.4, spec.range * 0.75));
    return { moveX, moveZ };
  }

  u.blocking = false;

  // 7. Rescue own princess if she isn't on our throne yet!
  const reqCarriers = WEIGHT_TIERS[myPrincess.weightTier].requiredCarriers;
  if (!myPrincess.onOwnThrone && (u.id % 2 === 0 || myPrincess.carrierIds.length < reqCarriers)) {
    const enemyGate = state.structures.find((s) => s.kind === 'gate' && s.team === enemyTeam);
    if (enemyGate && enemyGate.built && Math.hypot(u.x - enemyGate.x, u.z - enemyGate.z) < 7.5 && u.x * (enemyTeam === 'red' ? 1 : -1) < 27.5) {
      // Siege the enemy gate!
      const d = steerTo(enemyGate.x, enemyGate.z, 2.2);
      if (d < 4.5 && u.attackCooldown <= 0) {
        u.facing = Math.atan2(enemyGate.x - u.x, enemyGate.z - u.z);
        performAttack(ctx, u, 0);
      }
      return { moveX, moveZ };
    }

    const d = steerTo(myPrincess.x, myPrincess.z, 1.5);
    if (d < 2.6 && myPrincess.carrierIds.length < 4 && !myPrincess.carrierIds.includes(u.id)) {
      onInteract(u);
    }
    return { moveX, moveZ };
  }

  // 7.5. Hop onto nearby multi-rider mount when traveling across large maps!
  if (!u.mountId && state.mounts.length > 0 && u.id % 3 === 1 && !u.carryingPrincessTeam && u.carryingCakeId === null) {
    const nearMount = state.mounts.find(
      (m) => (m.riderIds?.length ?? 0) < (m.capacity ?? 2) && Math.hypot(m.x - u.x, m.z - u.z) < 6.5
    );
    if (nearMount) {
      const dm = steerTo(nearMount.x, nearMount.z, 1.4);
      if (dm < 2.4) onInteract(u);
      return { moveX, moveZ };
    }
  }

  // 8. Contest Neutral Outposts!
  const targetOutpost = state.outposts[u.id % state.outposts.length];
  if (targetOutpost.owner !== u.team && u.id % 4 === 1) {
    steerTo(targetOutpost.x, targetOutpost.z, 2.0);
    return { moveX, moveZ };
  }

  // 9. Guard home throne or rally to midfield bridge!
  if (myPrincess.onOwnThrone && u.id % 3 === 0) {
    steerTo(myCastle.throne.x + (u.team === 'blue' ? 4 : -4), myCastle.throne.z, 2.5);
    return { moveX, moveZ };
  }

  const rallyX = enemyCastle.gateX * 0.55;
  const rallyZ = ((u.id % 5) - 2) * 5.2;
  steerTo(rallyX, rallyZ, 3.0);
  return { moveX, moveZ };
}
