import * as THREE from 'three';
import { CLASS_SPECS, HAT_UPGRADE_ORE, HAT_UPGRADE_WOOD, WEIGHT_TIERS } from '../config';
import { MatchState, Team } from '../types';

export class OverheadUI {
  private container: HTMLElement;
  private tempVec = new THREE.Vector3();
  private lastHtml = '';
  private updateAccum = 0;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  public update(
    state: MatchState,
    camera: THREE.Camera,
    width: number,
    height: number,
    usingGamepad = false,
    dt = 0.016
  ): void {
    if (state.phase === 'title') {
      if (this.lastHtml !== '') {
        this.lastHtml = '';
        this.container.innerHTML = '';
      }
      return;
    }

    // Light throttle (~30 Hz) to eliminate unnecessary DOM thrashing while staying silky-smooth
    this.updateAccum += dt;
    if (this.updateAccum < 0.032) return;
    this.updateAccum = 0;

    const btnLabel = usingGamepad ? '[Y]' : '[E]';
    const player = state.units.find((u) => u.id === state.playerId);
    const fragments: string[] = [];

    const project = (
      x: number,
      y: number,
      z: number,
      clampToViewport = false
    ): { sx: number; sy: number } | null => {
      this.tempVec.set(x, y, z).project(camera);
      if (this.tempVec.z > 1 || this.tempVec.z < -1) return null;
      let sx = (this.tempVec.x * 0.5 + 0.5) * width;
      let sy = (-this.tempVec.y * 0.5 + 0.5) * height;
      if (clampToViewport) {
        sx = Math.max(66, Math.min(width - 66, sx));
        sy = Math.max(92, Math.min(height - 118, sy));
        return { sx, sy };
      }
      if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) return null;
      return { sx, sy };
    };

    // Unit HP bars (all local players always, allies/enemies when damaged)
    for (const u of state.units) {
      if (!u.alive) continue;
      const isLocal = u.localPlayerSlot !== null;
      const damaged = u.hp < u.maxHp - 0.5;
      if (!isLocal && !damaged) continue;
      const pt = project(u.x, u.y + 2.95, u.z);
      if (!pt) continue;
      const pct = Math.max(0, Math.min(100, (u.hp / u.maxHp) * 100));
      const fillCol = isLocal
        ? pct > 55
          ? '#52e07c'
          : pct > 28
            ? '#ffd166'
            : '#ff595e'
        : u.team === 'blue'
          ? '#38bdf8'
          : '#fb7185';
      const slotColors: Record<number, string> = { 1: '#ffe066', 2: '#72efdd', 3: '#ff8fab', 4: '#c77dff' };
      const heartCount = Math.max(1, Math.ceil((u.hp / u.maxHp) * 3));
      fragments.push(
        `<div class="ov-tag" style="left:${pt.sx.toFixed(0)}px;top:${pt.sy.toFixed(0)}px">
          ${isLocal ? `<div class="ov-slot-badge" style="background:${slotColors[u.localPlayerSlot!] ?? '#ffe066'}">P${u.localPlayerSlot}</div>` : ''}
          ${isLocal ? `<div class="ov-hearts">${'❤️'.repeat(heartCount)}</div>` : ''}
          <div class="ov-hp-bar"><div class="ov-hp-fill" style="width:${pct.toFixed(0)}%;background:${fillCol}"></div></div>
        </div>`
      );
    }

    // Princess status & carry prompts (clamped safely away from viewport edges & bottom HUD!)
    for (const team of ['blue', 'red'] as Team[]) {
      const p = state.princesses[team];
      const tier = WEIGHT_TIERS[p.weightTier];
      const pt = project(p.x, p.y + 3.45, p.z, false);
      if (!pt) continue;

      // Only clamp when actually close to bottom-left corner / edge
      const safeX = Math.max(66, Math.min(width - 66, pt.sx));
      const safeY = pt.sx < 310 && pt.sy > height - 135 ? Math.min(pt.sy, height - 135) : pt.sy;

      const isPlayerClose =
        player && player.alive && Math.hypot(player.x - p.x, player.z - p.z) < 5.5;
      let promptHtml = '';
      if (isPlayerClose && player) {
        if (player.team === team && player.carryingPrincessTeam !== team) {
          promptHtml = `<div class="ov-prompt">${btnLabel} Carry ${p.carrierIds.length}/${tier.requiredCarriers}</div>`;
        } else if (player.team !== team && player.carryingCakeId !== null) {
          promptHtml = `<div class="ov-prompt">${btnLabel} Feed Cake!</div>`;
        }
      }
      fragments.push(
        `<div class="ov-tag" style="left:${safeX.toFixed(0)}px;top:${safeY.toFixed(0)}px">
          ${promptHtml}
          <div class="ov-princess-pill" style="border-color:${team === 'blue' ? '#194d9e' : '#9e1b28'}">
            <span>${team === 'blue' ? '💙' : '❤️'}</span>
            <span>T${p.weightTier} ${tier.label}</span>
            ${p.carrierIds.length > 0 ? `<span>(${p.carrierIds.length}/${tier.requiredCarriers})</span>` : ''}
          </div>
        </div>`
      );
    }

    // Nearby Hat Machine prompts for player
    if (player && player.alive) {
      for (const hm of state.hatMachines) {
        if (hm.team !== player.team) continue;
        if (Math.hypot(hm.x - player.x, hm.z - player.z) > 4.2) continue;
        const pt = project(hm.x, 3.1, hm.z);
        if (!pt) continue;
        const spec = CLASS_SPECS[hm.hatClass];
        const canUpgrade =
          hm.level === 1 &&
          state.teams[player.team].wood >= HAT_UPGRADE_WOOD &&
          state.teams[player.team].ore >= HAT_UPGRADE_ORE;
        const text =
          (player.unitClass === hm.hatClass || player.unitClass === 'worker') && hm.level === 1
            ? canUpgrade
              ? `${btnLabel} Upgrade ${spec.name}!`
              : `${HAT_UPGRADE_WOOD}W ${HAT_UPGRADE_ORE}O`
            : `${btnLabel} ${spec.icon} ${spec.name}`;
        fragments.push(
          `<div class="ov-tag" style="left:${pt.sx.toFixed(0)}px;top:${pt.sy.toFixed(0)}px">
            <div class="ov-prompt">${text}</div>
          </div>`
        );
      }

      // Nearby Cake Slice prompt
      if (player.carryingCakeId === null) {
        for (const c of state.cakeSlices) {
          if (c.carrierId !== null) continue;
          if (Math.hypot(c.x - player.x, c.z - player.z) > 3.8) continue;
          const pt = project(c.x, c.y + 1.5, c.z);
          if (!pt) continue;
          fragments.push(
            `<div class="ov-tag" style="left:${pt.sx.toFixed(0)}px;top:${pt.sy.toFixed(0)}px">
              <div class="ov-prompt">${btnLabel} Grab Cake</div>
            </div>`
          );
        }
      }

      // Nearby Rideable Mount prompt (shows live seat count for 2–4 rider mounts!)
      if (!player.mountId) {
        for (const m of state.mounts) {
          const used = (m.riderIds ?? (m.riderId !== null ? [m.riderId] : [])).length;
          const cap = m.capacity ?? (m.kind === 'pony' ? 1 : 2);
          if (used >= cap) continue;
          if (Math.hypot(m.x - player.x, m.z - player.z) < 3.6) {
            const pt = project(m.x, 2.5, m.z);
            if (!pt) continue;
            const icon = m.kind === 'hoverbike' ? '🏍️' : m.kind === 'boar' ? '🐗' : m.kind === 'llama' ? '🦙' : '🐴';
            fragments.push(
              `<div class="ov-tag" style="left:${pt.sx.toFixed(0)}px;top:${pt.sy.toFixed(0)}px">
                <div class="ov-prompt">${btnLabel} ${icon} Ride ${used}/${cap}</div>
              </div>`
            );
          }
        }
      }

      // Nearby Catapult prompt
      for (const st of state.structures) {
        if (st.kind === 'catapult' && st.team === player.team && st.built && st.cooldown <= 0) {
          if (Math.hypot(st.x - player.x, st.z - player.z) < 4.8) {
            const pt = project(st.x, 3.2, st.z);
            if (!pt) continue;
            fragments.push(
              `<div class="ov-tag" style="left:${pt.sx.toFixed(0)}px;top:${pt.sy.toFixed(0)}px">
                <div class="ov-prompt">${btnLabel} Boulder • [G] Launch ME!</div>
              </div>`
            );
          }
        }
      }
    }

    // Funny comic Speech Bubbles!
    for (const sb of state.speechBubbles) {
      let wx = 0;
      let wy = 3.8;
      let wz = 0;
      if (sb.x !== undefined && sb.z !== undefined) {
        wx = sb.x;
        wy = sb.y ?? 3.6;
        wz = sb.z;
      } else if (sb.isPrincess && sb.princessTeam) {
        const p = state.princesses[sb.princessTeam];
        wx = p.x;
        wy = p.y + 4.35;
        wz = p.z;
      } else {
        const u = state.units.find((x) => x.id === sb.unitId);
        if (!u || !u.alive) continue;
        wx = u.x;
        wy = u.y + 4.18;
        wz = u.z;
      }
      const pt = project(wx, wy, wz);
      if (!pt) continue;
      const alpha = sb.timer < 0.4 ? Math.max(0, sb.timer / 0.4) : 1;
      const isDeathYell = sb.x !== undefined;
      const borderStyle = isDeathYell
        ? 'border:3px solid #d62839;font-size:14px;font-weight:900;color:#261a1e;transform:scale(1.08);box-shadow:0 3px 0 #261a1e'
        : '';
      fragments.push(
        `<div class="ov-tag" style="left:${pt.sx.toFixed(0)}px;top:${pt.sy.toFixed(0)}px;opacity:${alpha.toFixed(2)};z-index:${isDeathYell ? 9 : 4}">
          <div class="ov-speech" style="background:${sb.color};${borderStyle}">${sb.text}</div>
        </div>`
      );
    }

    // Floating Damage/Heal/Event Texts (keep readable during huge bridge brawls!)
    const maxFloat = 8;
    const startIdx = Math.max(0, state.floatingTexts.length - maxFloat);
    for (let i = startIdx; i < state.floatingTexts.length; i++) {
      const ft = state.floatingTexts[i];
      const pt = project(ft.x, ft.y, ft.z);
      if (!pt) continue;
      const alpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
      fragments.push(
        `<div class="ov-float" style="left:${pt.sx.toFixed(0)}px;top:${pt.sy.toFixed(0)}px;color:${ft.color};opacity:${alpha.toFixed(2)};font-size:${Math.round(17 * ft.scale)}px">${ft.text}</div>`
      );
    }

    const nextHtml = fragments.join('');
    if (nextHtml !== this.lastHtml) {
      this.lastHtml = nextHtml;
      this.container.innerHTML = nextHtml;
    }
  }
}
