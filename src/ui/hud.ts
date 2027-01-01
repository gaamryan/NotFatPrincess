import {
  CLASS_SPECS,
  HAT_CLASSES,
  THRONE_WIN_SECONDS,
  WEIGHT_TIERS,
  WORLD_HALF_D,
  WORLD_HALF_W,
} from '../config';
import { HatClass, MatchState, Team } from '../types';
import { CLASS_ABILITY_INFO } from '../game/dialogue';
import { MAP_ORDER, MAP_THEMES, MapId, getMapLayout } from '../maps';
import { LocalPlayerConfig } from '../game/multiplayer';
import { SettingsState } from '../game/settings';
import { getLevelBlueprint } from '../game/levelBlueprints';
import { GRAYBOX_MAPS, isGrayboxMap } from '../game/grayboxMaps';

export interface HudCallbacks {
  onStart: () => void;
  onRestart: () => void;
  onToggleMute: () => void;
  onToggleHelp: () => void;
  onTogglePause: () => void;
  onQuitToTitle: () => void;
  onSelectMap: (mapId: MapId) => void;
  onSelectTeamSize: (size: number) => void;
  onExportCakeGLB: () => void;
  onToggleSlot: (slot: 1 | 2 | 3 | 4) => void;
  onCycleSlotTeam: (slot: 1 | 2 | 3 | 4) => void;
  onCycleSlotClass: (slot: 1 | 2 | 3 | 4) => void;
  onSelectRespawnClass: (hatClass: HatClass) => void;
  onSettingsChange: (patch: Partial<SettingsState>) => void;
}

export class HudUI {
  private root: HTMLElement;
  private cb: HudCallbacks;
  private minimapCtx: CanvasRenderingContext2D | null = null;
  private showHelp = false;
  private lastPhase = '';
  private minimapAccum = 0;
  private lastBannerHtml = '';
  private lastKillFeedHtml = '';
  private lastChipsHtml = '';
  private lastOpDotsHtml = '';
  private lastRespawnHtml = '';
  private lastLowHp = false;
  private lastPaused = false;
  private lastSpeedLines = false;
  private activeMap: MapId = 'meadow';
  private activeTeamSize = 16;
  private localPlayers: LocalPlayerConfig[] = [];
  private lastPartyHtml = '';
  private showSettings = false;
  private settings: SettingsState | null = null;

  constructor(root: HTMLElement, cb: HudCallbacks) {
    this.root = root;
    this.cb = cb;
  }

  public setShowHelp(val: boolean): void {
    this.showHelp = val;
  }

  public setActiveMap(mapId: MapId): void {
    this.activeMap = mapId;
    if (this.lastPhase === 'title') this.renderTitle();
  }

  public setActiveTeamSize(size: number): void {
    this.activeTeamSize = size;
    if (this.lastPhase === 'title') this.renderTitle();
  }

  public setSettings(s: SettingsState): void {
    this.settings = s;
  }

  public setShowSettings(val: boolean): void {
    this.showSettings = val;
  }

  public setLocalPlayers(players: LocalPlayerConfig[]): void {
    this.localPlayers = players;
    if (this.lastPhase === 'title') this.renderTitle();
  }

  public update(
    state: MatchState,
    muted: boolean,
    gamepadConnected = false,
    dt = 0.016,
    moodEmoji = '😊',
    fps = 60
  ): void {
    if (state.phase === 'title') {
      if (this.lastPhase !== 'title') {
        this.lastPhase = 'title';
        this.renderTitle();
      }
      return;
    }

    if (state.phase === 'victory') {
      if (this.lastPhase !== 'victory') {
        this.lastPhase = 'victory';
        this.renderVictory(state);
      }
      return;
    }

    if (this.lastPhase !== 'playing') {
      this.lastPhase = 'playing';
      this.renderPlayingShell();
      const mm = this.root.querySelector('#minimap') as HTMLCanvasElement | null;
      this.minimapCtx = mm ? mm.getContext('2d') : null;
      this.bindUtilityButtons();
    }

    this.updatePlayingValues(state, muted, gamepadConnected, moodEmoji, fps);
    this.minimapAccum += dt;
    if (this.minimapAccum >= 0.05) {
      this.minimapAccum = 0;
      this.drawMinimap(state);
    }
  }

  private renderTitle(): void {
    this.root.innerHTML = `
      <div class="title-overlay">
        <div class="title-crest">
          <div class="title-badge">⚔️ 16v16 CEL-SHADED CTF • INSPIRED BY FAT PRINCESS ⚔️</div>
          <div class="title-logo">ROYAL <span>CAKE</span><br/>RESCUE</div>
          <div class="title-sub">Feed the enemy princess cake • Rescue your own • Hold the throne for 30s!</div>
        </div>
        <div class="title-actions">
          <div class="title-previews">
            <div class="toon-card preview-card">
              <h4>
                <span>${MAP_THEMES[this.activeMap].emoji} ${MAP_THEMES[this.activeMap].name}</span>
                <span class="mini-pill active">${this.activeMap === 'meadow' ? 'CLASSIC 1×' : `${getMapLayout(this.activeMap).toUpperCase()} • ${(getLevelBlueprint(this.activeMap).scale ** 2).toFixed(1)}×`}</span>
              </h4>
              <canvas id="title-minimap" width="220" height="76"></canvas>
              <div style="font-weight:800;color:#6c4d52">${(() => {
                const bp = getLevelBlueprint(this.activeMap);
                return `${4 + bp.extraOutposts.length} Flags • ${4 + bp.extraMounts.length} Mounts • ${2 + bp.extraCatapults.length} Catapults • ${bp.warps.length * 2} Warps`;
              })()}</div>
            </div>
            ${(() => {
              const p1 = this.localPlayers[0];
              const cls = p1 ? p1.chosenClass : 'warrior';
              const sp = CLASS_SPECS[cls];
              const ab = CLASS_ABILITY_INFO[cls];
              return `<div class="toon-card preview-card">
                <div style="display:flex;gap:10px;align-items:center">
                  <img src="/art/portrait-${cls}.png" alt="${sp.name}" style="width:68px;height:68px;border-radius:14px;border:2.5px solid #261a1e;object-fit:cover;box-shadow:0 3px 0 #261a1e;flex-shrink:0" />
                  <div style="flex:1;min-width:0">
                    <h4>
                      <span>${sp.icon} ${sp.name}</span>
                      <span class="mini-pill">${sp.maxHp} HP</span>
                    </h4>
                    <div style="font-weight:800;color:#4a3525;margin-top:2px"><b>Lv.2:</b> ${sp.upgradeName}</div>
                    <div style="font-weight:800;color:#194d9e"><b>[F] ${ab.icon} ${ab.name}</b> (${ab.cooldown}s)</div>
                  </div>
                </div>
                <div style="font-size:11px;color:#6c4d52;margin-top:3px">${sp.description}</div>
              </div>`;
            })()}
          </div>
          <div class="party-strip" id="title-party">
            ${this.localPlayers
              .map(
                (p) => `
              <div class="party-slot ${p.active ? '' : 'inactive'}">
                <div class="slot-dot" style="background:${p.color}">${p.label}</div>
                ${
                  p.active
                    ? `
                  <button class="mini-btn ${p.team}" data-team-slot="${p.slot}">${p.team.toUpperCase()}</button>
                  <button class="mini-btn" data-class-slot="${p.slot}">${CLASS_SPECS[p.chosenClass].icon} ${CLASS_SPECS[p.chosenClass].name}</button>
                  ${p.slot > 1 ? `<button class="mini-btn" data-toggle-slot="${p.slot}" title="Drop out">✕</button>` : ''}
                `
                    : `<button class="mini-btn gold" data-toggle-slot="${p.slot}">+ Join ${p.label}</button>`
                }
              </div>`
              )
              .join('')}
          </div>
          <div class="map-picker">
            ${MAP_ORDER.map((id) => {
              const m = MAP_THEMES[id];
              return `<button class="toon-btn map-btn ${this.activeMap === id ? 'selected' : ''}" data-map="${id}">${m.emoji} ${m.name}</button>`;
            }).join('')}
          </div>
          <div style="display:flex;align-items:center;gap:6px;justify-content:center;flex-wrap:wrap;margin:2px 0">
            <span style="font-weight:900;font-size:12px;color:#fff;text-shadow:0 2px 0 #261a1e;letter-spacing:0.5px">TEAM SIZE:</span>
            ${[4, 8, 12, 16, 24]
              .map(
                (sz) =>
                  `<button class="toon-btn team-size-btn ${this.activeTeamSize === sz ? 'selected' : ''}" data-team-size="${sz}" style="padding:4px 10px;font-size:12px">${sz}v${sz}</button>`
              )
              .join('')}
          </div>
          <button id="btn-play" class="toon-btn play-btn">PLAY!</button>
          <div class="toon-card controls-strip">
            <span class="key-chip"><span class="key-cap">WASD</span> Move</span>
            <span class="key-chip"><span class="key-cap">LMB</span> Attack / Charge</span>
            <span class="key-chip"><span class="key-cap">RMB</span> Block / Special</span>
            <span class="key-chip"><span class="key-cap">F</span> Class Ability</span>
            <span class="key-chip"><span class="key-cap">E</span> Hat • Carry • Cake</span>
            <span class="key-chip"><span class="key-cap">Q</span> Toggle Lv.2</span>
            <span class="key-chip"><span class="key-cap">Space</span> Hop</span>
          </div>
        </div>
      </div>
    `;
    this.root.querySelector('#btn-play')?.addEventListener('click', () => this.cb.onStart());
    this.root.querySelectorAll('.map-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = (btn as HTMLElement).dataset.map as MapId;
        this.cb.onSelectMap(id);
      });
    });
    this.root.querySelectorAll('[data-team-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sz = Number((btn as HTMLElement).dataset.teamSize);
        this.cb.onSelectTeamSize(sz);
      });
    });
    this.root.querySelectorAll('[data-toggle-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slot = Number((btn as HTMLElement).dataset.toggleSlot) as 1 | 2 | 3 | 4;
        this.cb.onToggleSlot(slot);
      });
    });
    this.root.querySelectorAll('[data-team-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slot = Number((btn as HTMLElement).dataset.teamSlot) as 1 | 2 | 3 | 4;
        this.cb.onCycleSlotTeam(slot);
      });
    });
    this.root.querySelectorAll('[data-class-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slot = Number((btn as HTMLElement).dataset.classSlot) as 1 | 2 | 3 | 4;
        this.cb.onCycleSlotClass(slot);
      });
    });

    // Paint live Parchment-Scroll Map Preview showing the map's TRUE layout archetype!
    const tmm = this.root.querySelector('#title-minimap') as HTMLCanvasElement | null;
    if (tmm) {
      const ctx = tmm.getContext('2d');
      if (ctx) {
        const th = MAP_THEMES[this.activeMap];
        const layout = getMapLayout(this.activeMap);
        const W = 220;
        const H = 76;
        // Warm storybook parchment frame
        ctx.fillStyle = th.groundBase;
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = th.waterBase;
        ctx.fillRect(W * 0.44, 0, W * 0.12, H);

        if (layout === 'islands') {
          ctx.fillStyle = th.groundBase;
          for (const [ix, iy, ir] of [[0.5, 0.34, 7], [0.5, 0.66, 6], [0.5, 0.14, 5]]) {
            ctx.beginPath();
            ctx.arc(ix * W, iy * H, ir, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#261a1e';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        } else if (layout === 'caldera') {
          ctx.fillStyle = '#6c5a52';
          ctx.fillRect(W * 0.41, H * 0.36, W * 0.18, H * 0.28);
          ctx.fillRect(W * 0.42, H * 0.08, W * 0.16, H * 0.18);
          ctx.fillRect(W * 0.42, H * 0.74, W * 0.16, H * 0.18);
        } else if (layout === 'spires') {
          ctx.fillStyle = '#9aa5b1';
          for (const [sx, sy, sr] of [[0.5, 0.5, 9], [0.5, 0.18, 7], [0.5, 0.82, 7]]) {
            ctx.beginPath();
            ctx.arc(sx * W, sy * H, sr, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#00f5d4';
            ctx.lineWidth = 1.4;
            ctx.stroke();
          }
        } else if (layout === 'coast') {
          ctx.fillStyle = th.groundBase;
          ctx.beginPath();
          ctx.ellipse(W * 0.5, H * 0.5, 22, 16, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Bridges
        ctx.fillStyle = '#b87943';
        ctx.fillRect(W * 0.42, H * 0.43, W * 0.16, H * 0.14);
        const mx = (wx: number) => ((wx + 48) / 96) * W;
        const my = (wz: number) => ((wz + 32) / 64) * H;
        // Castles (TRUE rotated/diagonal/corner footprints for Graybox maps!)
        if (isGrayboxMap(this.activeMap)) {
          const gb = GRAYBOX_MAPS[this.activeMap];
          ctx.fillStyle = '#2f88ff';
          ctx.fillRect(mx(gb.castles.blue.centerX - 8), my(gb.castles.blue.centerZ - 7), 34, 18);
          ctx.fillStyle = '#ef3e4a';
          ctx.fillRect(mx(gb.castles.red.centerX - 8), my(gb.castles.red.centerZ - 7), 34, 18);
        } else {
          ctx.fillStyle = 'rgba(47,136,255,0.65)';
          ctx.fillRect(4, H * 0.2, 34, H * 0.6);
          ctx.fillStyle = 'rgba(239,62,74,0.65)';
          ctx.fillRect(W - 38, H * 0.2, 34, H * 0.6);
        }
        // Plot EXACT blueprint landmarks, outpost towers, springs & warps!
        const bp = getLevelBlueprint(this.activeMap);
        for (const lm of bp.landmarks) {
          ctx.fillStyle = `#${lm.color.toString(16).padStart(6, '0')}`;
          ctx.fillRect(mx(lm.x - lm.w * 0.5), my(lm.z - lm.d * 0.5), Math.max(4, (lm.w / 96) * W), Math.max(4, (lm.d / 64) * H));
        }
        // Outpost Towers
        const baseFlags = [
          { x: 0, z: -26.5 }, { x: 0, z: 26.5 }, { x: -14.5, z: -12 }, { x: 14.5, z: 12 },
          ...bp.extraOutposts,
        ];
        for (const fl of baseFlags) {
          ctx.beginPath();
          ctx.arc(mx(fl.x), my(fl.z), 3.2, 0, Math.PI * 2);
          ctx.fillStyle = '#ffd166';
          ctx.fill();
          ctx.strokeStyle = '#261a1e';
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
        // Springs (S) & Warps (W)
        ctx.font = 'bold 7px sans-serif';
        ctx.fillStyle = '#06d6a0';
        for (const sp of bp.springs) ctx.fillText('S', mx(sp.x) - 2, my(sp.z) + 2);
        ctx.fillStyle = '#00f5d4';
        for (const wp of bp.warps) {
          ctx.fillText('W', mx(wp.ax) - 3, my(wp.az) + 2);
          ctx.fillText('W', mx(wp.bx) - 3, my(wp.bz) + 2);
        }
      }
    }
  }

  private renderPlayingShell(): void {
    this.root.innerHTML = `
      <div class="toon-card top-bar" id="top-bar">
        <div class="team-block blue">
          <div class="team-emblem blue">💙</div>
          <div class="team-meta">
            <div class="team-name" style="color:#194d9e">BLUE TEAM</div>
            <div class="team-weight" id="blue-status">Princess T0</div>
          </div>
        </div>
        <div class="center-clock">
          <div class="clock-label" id="clock-label">HOLD THRONE</div>
          <div class="clock-value" id="clock-value">00:00</div>
          <div class="outpost-dots" id="op-dots"></div>
        </div>
        <div class="team-block red">
          <div class="team-emblem red">❤️</div>
          <div class="team-meta">
            <div class="team-name" style="color:#9e1b28">RED TEAM</div>
            <div class="team-weight" id="red-status">Princess T0</div>
          </div>
        </div>
      </div>

      <div class="top-right-tools">
        <button id="btn-mute" class="toon-btn icon-btn" title="Mute / Unmute">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#261a1e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="#261a1e"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
        </button>
        <button id="btn-settings" class="toon-btn icon-btn" title="Settings & Controller">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#261a1e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        </button>
        <button id="btn-help" class="toon-btn icon-btn" title="Controls">?</button>
        <button id="btn-pause" class="toon-btn icon-btn" title="Pause">⏸</button>
      </div>

      <div id="settings-box" class="toon-card help-modal" style="display:none;width:300px;top:64px;right:14px">
        <h3>⚙️ Settings & Controller</h3>
        <label style="display:flex;justify-content:space-between;font-weight:700;margin:4px 0">Master Vol <input id="set-master" type="range" min="0" max="1" step="0.05" style="width:130px"/></label>
        <label style="display:flex;justify-content:space-between;font-weight:700;margin:4px 0">Music Vol <input id="set-music" type="range" min="0" max="1" step="0.05" style="width:130px"/></label>
        <label style="display:flex;justify-content:space-between;font-weight:700;margin:4px 0">Camera Zoom <input id="set-zoom" type="range" min="0.7" max="1.4" step="0.05" style="width:130px"/></label>
        <label style="display:flex;justify-content:space-between;font-weight:700;margin:4px 0">Screen Shake <input id="set-shake" type="range" min="0" max="1.5" step="0.1" style="width:130px"/></label>
        <label style="display:flex;justify-content:space-between;font-weight:700;margin:4px 0">Pad Deadzone <input id="set-dz" type="range" min="0.08" max="0.4" step="0.02" style="width:130px"/></label>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px">
          <label><input id="set-bubbles" type="checkbox"/> Speech</label>
          <label><input id="set-fps" type="checkbox"/> FPS</label>
          <label><input id="set-rumble" type="checkbox"/> Rumble</label>
          <label><input id="set-ambient" type="checkbox"/> FX</label>
        </div>
        <button id="btn-close-settings" class="toon-btn" style="margin-top:8px;padding:4px 10px;font-size:12px;background:#ffd166;width:100%">Done</button>
      </div>

      <div id="help-box" class="toon-card help-modal" style="display:none">
        <h3>Quick Controls</h3>
        <div><b>WASD / L-Stick</b> — Move</div>
        <div><b>Mouse / R-Stick</b> — Aim direction</div>
        <div><b>LMB / RT / X</b> — Attack / Charge</div>
        <div><b>RMB / LT / LB</b> — Shield Block / Special</div>
        <div><b>F / B</b> — Class Signature Ability</div>
        <div><b>Q / Tab / RB</b> — Toggle Lv.2 Weapon</div>
        <div><b>E / Y</b> — Hat, Carry, Cake, Upgrade, Catapult</div>
        <div><b>Space / A</b> — Dodge Hop</div>
        <div id="gp-status" style="margin-top:6px;font-weight:800;color:#194d9e"></div>
        <button id="btn-export-glb" class="toon-btn" style="margin-top:8px;padding:4px 10px;font-size:12px;background:#ffd166;width:100%">📦 Export Cake .GLB (Blender)</button>
      </div>

      <div id="event-banner-slot"></div>
      <div id="speed-lines-slot"></div>
      <div id="low-hp-slot"></div>
      <div id="pause-slot"></div>
      <div class="kill-feed" id="kill-feed"></div>
      <div id="respawn-slot"></div>
      <div class="ingame-party" id="ingame-party"></div>

      <div class="toon-card player-card" id="player-card">
        <div class="class-badge" id="p-badge">
          <span id="p-icon">⚔️</span>
          <div class="upgrade-star" id="p-star" style="display:none">★</div>
        </div>
        <div class="player-info">
          <div class="player-class-name">
            <span id="p-name">Warrior</span>
            <span style="font-size:12px;color:#6c4d52" id="p-kda">0 KO</span>
          </div>
          <div class="hp-track">
            <div class="hp-fill" id="p-hp-fill" style="width:100%"></div>
            <div class="hp-text" id="p-hp-text">185 / 185</div>
          </div>
          <div class="player-chips" id="p-chips"></div>
        </div>
      </div>

      <div class="bottom-right">
        <div class="toon-card econ-bar">
          <div class="econ-item">🪵 <span id="econ-wood">0</span></div>
          <div class="econ-item">💎 <span id="econ-ore">0</span></div>
          <div class="econ-item">🍰 <span id="econ-cake">0</span></div>
          <div class="econ-item" title="Collect 3 Relic Orbs to summon a Cake Golem or UFO!">🔮 <span id="econ-relic">0/3</span></div>
          <div class="econ-item" id="fps-badge" style="font-size:12px;color:#2f9e44">60 FPS</div>
        </div>
        <div class="toon-card minimap-wrap">
          <canvas id="minimap" width="210" height="138"></canvas>
        </div>
      </div>
    `;
  }

  private bindUtilityButtons(): void {
    this.root.querySelector('#btn-mute')?.addEventListener('click', () => this.cb.onToggleMute());
    this.root.querySelector('#btn-help')?.addEventListener('click', () => this.cb.onToggleHelp());
    this.root.querySelector('#btn-pause')?.addEventListener('click', () => this.cb.onTogglePause());
    this.root.querySelector('#btn-export-glb')?.addEventListener('click', () => this.cb.onExportCakeGLB());
    this.root.querySelector('#btn-settings')?.addEventListener('click', () => {
      this.showSettings = !this.showSettings;
      if (this.showSettings) this.showHelp = false;
    });
    this.root.querySelector('#btn-close-settings')?.addEventListener('click', () => {
      this.showSettings = false;
    });
    const bindRange = (id: string, key: keyof SettingsState) => {
      const el = this.root.querySelector(id) as HTMLInputElement | null;
      if (!el) return;
      if (this.settings) el.value = String(this.settings[key]);
      el.addEventListener('input', () => this.cb.onSettingsChange({ [key]: Number(el.value) } as Partial<SettingsState>));
    };
    const bindCheck = (id: string, key: keyof SettingsState) => {
      const el = this.root.querySelector(id) as HTMLInputElement | null;
      if (!el) return;
      if (this.settings) el.checked = Boolean(this.settings[key]);
      el.addEventListener('change', () => this.cb.onSettingsChange({ [key]: el.checked } as Partial<SettingsState>));
    };
    bindRange('#set-master', 'masterVolume');
    bindRange('#set-music', 'musicVolume');
    bindRange('#set-zoom', 'cameraZoom');
    bindRange('#set-shake', 'screenShakeScale');
    bindRange('#set-dz', 'gamepadDeadzone');
    bindCheck('#set-bubbles', 'speechBubbles');
    bindCheck('#set-fps', 'showFps');
    bindCheck('#set-rumble', 'gamepadRumble');
    bindCheck('#set-ambient', 'ambientParticles');
  }

  private updatePlayingValues(
    state: MatchState,
    muted: boolean,
    gamepadConnected: boolean,
    moodEmoji = '😊',
    fps = 60
  ): void {
    const gpEl = this.root.querySelector('#gp-status');
    if (gpEl) {
      gpEl.textContent = gamepadConnected ? '🎮 Controller Connected!' : '⌨️ Keyboard & Mouse Active';
    }
    const muteBtn = this.root.querySelector('#btn-mute');
    if (muteBtn) {
      muteBtn.innerHTML = muted
        ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#261a1e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="#9e1b28"/><line x1="23" y1="9" x2="17" y2="15" stroke="#9e1b28"/><line x1="17" y1="9" x2="23" y2="15" stroke="#9e1b28"/></svg>`
        : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#261a1e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="#261a1e"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
    }
    const pauseBtn = this.root.querySelector('#btn-pause');
    if (pauseBtn) pauseBtn.textContent = state.paused ? '▶' : '⏸';
    const helpBox = this.root.querySelector('#help-box') as HTMLElement | null;
    if (helpBox) helpBox.style.display = this.showHelp ? 'block' : 'none';
    const settingsBox = this.root.querySelector('#settings-box') as HTMLElement | null;
    if (settingsBox) settingsBox.style.display = this.showSettings ? 'block' : 'none';

    const bp = state.princesses.blue;
    const rp = state.princesses.red;
    const bStatus = this.root.querySelector('#blue-status');
    const rStatus = this.root.querySelector('#red-status');
    if (bStatus) {
      bStatus.textContent = `${bp.onOwnThrone ? 'ON THRONE!' : bp.carrierIds.length ? 'RESCUING!' : 'Captured'} • T${bp.weightTier} ${WEIGHT_TIERS[bp.weightTier].label}`;
    }
    if (rStatus) {
      rStatus.textContent = `${rp.onOwnThrone ? 'ON THRONE!' : rp.carrierIds.length ? 'ESCAPING!' : 'Dungeon'} • T${rp.weightTier} ${WEIGHT_TIERS[rp.weightTier].label}`;
    }

    const cLabel = this.root.querySelector('#clock-label');
    const cVal = this.root.querySelector('#clock-value');
    if (cLabel && cVal) {
      if (state.teams.blue.throneHoldTimer > 0.1) {
        cLabel.textContent = 'BLUE WINS IN';
        (cLabel as HTMLElement).style.color = '#194d9e';
        cVal.textContent = `${Math.max(0, THRONE_WIN_SECONDS - state.teams.blue.throneHoldTimer).toFixed(1)}s`;
      } else if (state.teams.red.throneHoldTimer > 0.1) {
        cLabel.textContent = 'RED WINS IN';
        (cLabel as HTMLElement).style.color = '#9e1b28';
        cVal.textContent = `${Math.max(0, THRONE_WIN_SECONDS - state.teams.red.throneHoldTimer).toFixed(1)}s`;
      } else {
        cLabel.textContent = 'MATCH TIME';
        (cLabel as HTMLElement).style.color = '#261a1e';
        const m = Math.floor(state.elapsed / 60);
        const s = Math.floor(state.elapsed % 60);
        cVal.textContent = `${m}:${s.toString().padStart(2, '0')}`;
      }
    }

    const opDots = this.root.querySelector('#op-dots');
    if (opDots) {
      const nextOp = state.outposts
        .map((o) => `<div class="op-dot ${o.owner}" title="${o.name}"></div>`)
        .join('');
      if (nextOp !== this.lastOpDotsHtml) {
        this.lastOpDotsHtml = nextOp;
        opDots.innerHTML = nextOp;
      }
    }

    const bannerSlot = this.root.querySelector('#event-banner-slot');
    if (bannerSlot) {
      const nextBanner =
        state.bannerTimer > 0 && state.bannerMessage
          ? `<div class="event-banner ${state.bannerTeam}">${state.bannerMessage}</div>`
          : '';
      if (nextBanner !== this.lastBannerHtml) {
        this.lastBannerHtml = nextBanner;
        bannerSlot.innerHTML = nextBanner;
      }
    }

    const kf = this.root.querySelector('#kill-feed');
    if (kf) {
      const nextKf = state.killFeed
        .slice(0, 4)
        .map((e) => `<div class="kf-item ${e.team}">${e.text}</div>`)
        .join('');
      if (nextKf !== this.lastKillFeedHtml) {
        this.lastKillFeedHtml = nextKf;
        kf.innerHTML = nextKf;
      }
    }

    // Player stats card
    const player = state.units.find((u) => u.id === state.playerId);
    if (player) {
      const spec = CLASS_SPECS[player.unitClass];
      const badge = this.root.querySelector('#p-badge') as HTMLElement | null;
      if (badge) badge.style.background = spec.cssColor;
      const icon = this.root.querySelector('#p-icon');
      if (icon) {
        if (player.unitClass === 'villager') {
          icon.textContent = spec.icon;
        } else {
          const wantSrc = `/art/portrait-${player.unitClass}.png`;
          const curImg = icon.querySelector('img') as HTMLImageElement | null;
          if (!curImg || curImg.getAttribute('src') !== wantSrc) {
            icon.innerHTML = `<img src="${wantSrc}" alt="${spec.name}" style="width:100%;height:100%;object-fit:cover;border-radius:12px" />`;
          }
        }
      }
      const star = this.root.querySelector('#p-star') as HTMLElement | null;
      if (star) star.style.display = player.hasUpgrade ? 'flex' : 'none';
      const name = this.root.querySelector('#p-name');
      if (name) name.textContent = `${moodEmoji} ${spec.name}`;
      const pCard = this.root.querySelector('#player-card') as HTMLElement | null;
      if (pCard) {
        pCard.style.boxShadow = player.hasUpgrade
          ? '0 5px 0 #261a1e, 0 0 18px rgba(255, 209, 102, 0.7), inset 0 2px 0 rgba(255,255,255,0.85)'
          : '';
      }
      const kda = this.root.querySelector('#p-kda');
      if (kda) kda.textContent = `${player.kills} KO`;
      const fill = this.root.querySelector('#p-hp-fill') as HTMLElement | null;
      if (fill) fill.style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
      const hpText = this.root.querySelector('#p-hp-text');
      if (hpText) hpText.textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;

      const chips: string[] = [];
      if (player.dodgeCooldown > 0.05) {
        chips.push(`<span class="mini-pill">[Space] 💨 ${player.dodgeCooldown.toFixed(1)}s</span>`);
      } else {
        chips.push(`<span class="mini-pill active">[Space] 💨 Dash</span>`);
      }
      const ab = CLASS_ABILITY_INFO[player.unitClass];
      if (player.abilityCooldown > 0.05) {
        chips.push(`<span class="mini-pill">[F] ${ab.icon} ${player.abilityCooldown.toFixed(1)}s</span>`);
      } else {
        chips.push(`<span class="mini-pill active">[F] ${ab.icon} ${ab.name}</span>`);
      }
      if (player.hasUpgrade) {
        chips.push(`<span class="mini-pill ${player.useSecondary ? 'active' : ''}">[Q] ${spec.upgradeName}</span>`);
      } else {
        chips.push(`<span class="mini-pill">Lv.1 • 8W 6O</span>`);
      }
      if (player.carryingCakeId !== null) chips.push(`<span class="mini-pill carry">🍰 Carrying Cake!</span>`);
      if (player.carryingPrincessTeam) chips.push(`<span class="mini-pill active">👑 Carrying Princess!</span>`);
      if (player.charging) chips.push(`<span class="mini-pill active">⚡ Charge ${Math.round(player.chargeRatio * 100)}%</span>`);
      const chipsEl = this.root.querySelector('#p-chips');
      if (chipsEl) {
        const nextChips = chips.join('');
        if (nextChips !== this.lastChipsHtml) {
          this.lastChipsHtml = nextChips;
          chipsEl.innerHTML = nextChips;
        }
      }

      const resp = this.root.querySelector('#respawn-slot');
      if (resp) {
        const chosen = player.pendingRespawnClass ?? player.unitClass;
        const nextResp = !player.alive
          ? `<div class="respawn-pill">
              <div>Respawning in ${player.respawnTimer.toFixed(1)}s • Quick-Swap Class [1–5]:</div>
              <div class="respawn-swap-row">
                ${HAT_CLASSES.map((hc, i) => {
                  const s = CLASS_SPECS[hc];
                  return `<button class="swap-btn ${chosen === hc ? 'active' : ''}" data-swap="${hc}">${i + 1}:${s.icon} ${s.shortName}</button>`;
                }).join('')}
              </div>
            </div>`
          : '';
        if (nextResp !== this.lastRespawnHtml) {
          this.lastRespawnHtml = nextResp;
          resp.innerHTML = nextResp;
          resp.querySelectorAll('[data-swap]').forEach((btn) => {
            btn.addEventListener('click', () => {
              this.cb.onSelectRespawnClass((btn as HTMLElement).dataset.swap as HatClass);
            });
          });
        }
      }

      // Compact drop-in / drop-out bar at bottom center!
      const ip = this.root.querySelector('#ingame-party');
      if (ip) {
        const nextParty = this.localPlayers
          .filter((p) => p.slot > 1)
          .map(
            (p) =>
              p.active
                ? `<button class="mini-btn ${p.team}" data-ig-toggle="${p.slot}" title="Drop Out ${p.label}">${p.label} ${p.team.toUpperCase()} ✕</button>`
                : `<button class="mini-btn" data-ig-toggle="${p.slot}" title="Drop In ${p.label}">+ ${p.label}</button>`
          )
          .join('');
        if (nextParty !== this.lastPartyHtml) {
          this.lastPartyHtml = nextParty;
          ip.innerHTML = nextParty;
          ip.querySelectorAll('[data-ig-toggle]').forEach((btn) => {
            btn.addEventListener('click', () => {
              this.cb.onToggleSlot(Number((btn as HTMLElement).dataset.igToggle) as 1 | 2 | 3 | 4);
            });
          });
        }
      }

      const lowHpSlot = this.root.querySelector('#low-hp-slot');
      if (lowHpSlot) {
        const low = player.alive && player.hp / player.maxHp < 0.32;
        if (low !== this.lastLowHp) {
          this.lastLowHp = low;
          lowHpSlot.innerHTML = low ? `<div class="low-hp-vignette"></div>` : '';
        }
      }

      const speedSlot = this.root.querySelector('#speed-lines-slot');
      if (speedSlot) {
        const fast = player.alive && (player.dodgeTimer > 0 || (player.speedBuffTimer ?? 0) > 0 || player.y > 4.5);
        if (fast !== this.lastSpeedLines) {
          this.lastSpeedLines = fast;
          speedSlot.innerHTML = fast ? `<div class="speed-lines"></div>` : '';
        }
      }

      const pauseSlot = this.root.querySelector('#pause-slot');
      if (pauseSlot && state.paused !== this.lastPaused) {
        this.lastPaused = state.paused;
        if (state.paused) {
          pauseSlot.innerHTML = `
            <div class="pause-overlay">
              <div class="toon-card pause-card">
                <h2 style="font-family:'Fredoka',sans-serif;font-size:28px">PAUSED • ${MAP_THEMES[state.mapId].emoji} ${MAP_THEMES[state.mapId].name}</h2>
                <canvas id="full-map-canvas" width="500" height="240"></canvas>
                <div class="pause-actions">
                  <button id="pm-resume" class="toon-btn play-btn" style="font-size:18px;padding:8px 26px">▶ Resume</button>
                  <button id="pm-restart" class="toon-btn" style="font-size:16px;padding:8px 20px;background:#72efdd">🔄 Restart</button>
                  <button id="pm-quit" class="toon-btn" style="font-size:16px;padding:8px 20px;background:#ff8fab">🏠 Quit to Title</button>
                </div>
              </div>
            </div>
          `;
          pauseSlot.querySelector('#pm-resume')?.addEventListener('click', () => this.cb.onTogglePause());
          pauseSlot.querySelector('#pm-restart')?.addEventListener('click', () => this.cb.onRestart());
          pauseSlot.querySelector('#pm-quit')?.addEventListener('click', () => this.cb.onQuitToTitle());
          const fm = pauseSlot.querySelector('#full-map-canvas') as HTMLCanvasElement | null;
          if (fm) {
            const fctx = fm.getContext('2d');
            if (fctx) this.drawFullMap(state, fctx, 500, 240);
          }
        } else {
          pauseSlot.innerHTML = '';
        }
      }
    }

    const wood = this.root.querySelector('#econ-wood');
    const ore = this.root.querySelector('#econ-ore');
    const cake = this.root.querySelector('#econ-cake');
    const relic = this.root.querySelector('#econ-relic');
    const fpsEl = this.root.querySelector('#fps-badge') as HTMLElement | null;
    if (wood) wood.textContent = `${state.teams.blue.wood}`;
    if (ore) ore.textContent = `${state.teams.blue.ore}`;
    if (cake) cake.textContent = `${state.teams.blue.cakesFed}`;
    if (relic) relic.textContent = `${state.teams.blue.relics}/3`;
    if (fpsEl) {
      fpsEl.style.display = this.settings && !this.settings.showFps ? 'none' : 'flex';
      fpsEl.textContent = `${fps} FPS`;
      fpsEl.style.color = fps >= 50 ? '#2f9e44' : fps >= 30 ? '#c98a00' : '#c9182b';
    }
  }

  private drawMinimap(state: MatchState): void {
    const ctx = this.minimapCtx;
    if (!ctx) return;
    const W = 210;
    const H = 138;
    const theme = MAP_THEMES[state.mapId] ?? MAP_THEMES.meadow;
    const ms = state.mapScale || 1;
    const tx = (x: number) => ((x + WORLD_HALF_W * ms) / (WORLD_HALF_W * 2 * ms)) * W;
    const tz = (z: number) => ((z + WORLD_HALF_D * ms) / (WORLD_HALF_D * 2 * ms)) * H;

    ctx.fillStyle = theme.groundBase;
    ctx.fillRect(0, 0, W, H);

    // River / Magma / Ice
    ctx.fillStyle = theme.waterBase;
    ctx.fillRect(tx(-5.4), 0, tx(5.4) - tx(-5.4), H);

    // Bridges
    for (const st of state.structures) {
      if (st.kind === 'bridge' && st.built) {
        ctx.fillStyle = '#b87943';
        ctx.fillRect(tx(st.x - st.width / 2), tz(st.z - st.depth / 2), tx(st.width / 2) - tx(-st.width / 2), tz(st.depth / 2) - tz(-st.depth / 2));
      }
    }

    // Castle blocks
    ctx.fillStyle = 'rgba(47, 136, 255, 0.35)';
    ctx.fillRect(0, tz(-20), tx(-27.5), tz(20) - tz(-20));
    ctx.fillStyle = 'rgba(239, 62, 74, 0.35)';
    ctx.fillRect(tx(27.5), tz(-20), W - tx(27.5), tz(20) - tz(-20));

    // Outposts
    for (const o of state.outposts) {
      ctx.beginPath();
      ctx.arc(tx(o.x), tz(o.z), 5.5, 0, Math.PI * 2);
      ctx.fillStyle = o.owner === 'blue' ? '#2f88ff' : o.owner === 'red' ? '#ef3e4a' : '#fff';
      ctx.fill();
      ctx.strokeStyle = '#261a1e';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Units
    for (const u of state.units) {
      if (!u.alive || u.isPlayer) continue;
      ctx.beginPath();
      ctx.arc(tx(u.x), tz(u.z), 2.3, 0, Math.PI * 2);
      ctx.fillStyle = u.team === 'blue' ? '#1e6df0' : '#d62839';
      ctx.fill();
    }

    // Player directional chevron marker on top
    const pl = state.units.find((u) => u.id === state.playerId);
    if (pl && pl.alive) {
      const px = tx(pl.x);
      const pz = tz(pl.z);
      ctx.save();
      ctx.translate(px, pz);
      ctx.rotate(-pl.facing + Math.PI / 2);
      ctx.fillStyle = 'rgba(255, 224, 102, 0.35)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 12, -0.45, 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(px, pz, 4.8, 0, Math.PI * 2);
      ctx.fillStyle = '#ffe066';
      ctx.fill();
      ctx.strokeStyle = '#261a1e';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Princesses
    for (const team of ['blue', 'red'] as Team[]) {
      const p = state.princesses[team];
      ctx.beginPath();
      ctx.arc(tx(p.x), tz(p.z), 4.6, 0, Math.PI * 2);
      ctx.fillStyle = team === 'blue' ? '#80d8ff' : '#ff8fab';
      ctx.fill();
      ctx.strokeStyle = '#261a1e';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }

  private drawFullMap(state: MatchState, ctx: CanvasRenderingContext2D, W: number, H: number): void {
    const theme = MAP_THEMES[state.mapId] ?? MAP_THEMES.meadow;
    const ms = state.mapScale || 1;
    const bp = getLevelBlueprint(state.mapId);
    const tx = (x: number) => ((x + WORLD_HALF_W * ms) / (WORLD_HALF_W * 2 * ms)) * W;
    const tz = (z: number) => ((z + WORLD_HALF_D * ms) / (WORLD_HALF_D * 2 * ms)) * H;
    const sx = (w: number) => (w / (WORLD_HALF_W * 2 * ms)) * W;
    const sz = (d: number) => (d / (WORLD_HALF_D * 2 * ms)) * H;

    ctx.fillStyle = theme.groundBase;
    ctx.fillRect(0, 0, W, H);

    if (isGrayboxMap(state.mapId)) {
      const gb = GRAYBOX_MAPS[state.mapId];
      for (const z of gb.zones) {
        const col = z.color !== undefined ? `#${z.color.toString(16).padStart(6, '0')}` : theme.groundBase;
        ctx.fillStyle = col;
        ctx.fillRect(tx(z.x - z.halfW), tz(z.z - z.halfD), sx(z.halfW * 2), sz(z.halfD * 2));
        if (z.kind === 'altar') {
          ctx.strokeStyle = '#ffe066';
          ctx.lineWidth = 2;
          ctx.strokeRect(tx(z.x - z.halfW), tz(z.z - z.halfD), sx(z.halfW * 2), sz(z.halfD * 2));
        }
      }
      for (const team of ['blue', 'red'] as Team[]) {
        const c = gb.castles[team];
        ctx.fillStyle = team === 'blue' ? 'rgba(47,136,255,0.45)' : 'rgba(239,62,74,0.45)';
        ctx.fillRect(tx(c.centerX) - 18, tz(c.centerZ) - 14, 36, 28);
        ctx.strokeStyle = '#261a1e';
        ctx.lineWidth = 2;
        ctx.strokeRect(tx(c.centerX) - 18, tz(c.centerZ) - 14, 36, 28);
      }
    } else {
      ctx.fillStyle = theme.waterBase;
      ctx.fillRect(tx(-5.4), 0, tx(5.4) - tx(-5.4), H);
    }

    // Blueprint warps & spring pads
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const w of bp.warps) {
      for (const [wx, wz] of [[w.ax, w.az], [w.bx, w.bz]]) {
        ctx.beginPath();
        ctx.arc(tx(wx), tz(wz), 7, 0, Math.PI * 2);
        ctx.fillStyle = '#00f5d4';
        ctx.fill();
        ctx.strokeStyle = '#261a1e';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#261a1e';
        ctx.fillText('W', tx(wx), tz(wz));
      }
    }
    for (const sp of bp.springs) {
      ctx.beginPath();
      ctx.arc(tx(sp.x), tz(sp.z), 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffb703';
      ctx.fill();
      ctx.strokeStyle = '#261a1e';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#261a1e';
      ctx.fillText('S', tx(sp.x), tz(sp.z));
    }

    // Mounts
    for (const m of state.mounts) {
      ctx.fillStyle = (m.riderIds?.length ?? 0) > 0 ? '#ff9f1c' : '#f4e4c1';
      ctx.fillRect(tx(m.x) - 3, tz(m.z) - 3, 6, 6);
      ctx.strokeStyle = '#261a1e';
      ctx.lineWidth = 1;
      ctx.strokeRect(tx(m.x) - 3, tz(m.z) - 3, 6, 6);
    }

    for (const o of state.outposts) {
      ctx.beginPath();
      ctx.arc(tx(o.x), tz(o.z), 8.5, 0, Math.PI * 2);
      ctx.fillStyle = o.owner === 'blue' ? '#2f88ff' : o.owner === 'red' ? '#ef3e4a' : '#fff';
      ctx.fill();
      ctx.strokeStyle = '#261a1e';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    for (const u of state.units) {
      if (!u.alive) continue;
      ctx.beginPath();
      ctx.arc(tx(u.x), tz(u.z), u.localPlayerSlot ? 6.5 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = u.localPlayerSlot ? '#ffe066' : u.team === 'blue' ? '#1e6df0' : '#d62839';
      ctx.fill();
    }
    for (const team of ['blue', 'red'] as Team[]) {
      const p = state.princesses[team];
      ctx.beginPath();
      ctx.arc(tx(p.x), tz(p.z), 7.5, 0, Math.PI * 2);
      ctx.fillStyle = team === 'blue' ? '#80d8ff' : '#ff8fab';
      ctx.fill();
      ctx.strokeStyle = '#261a1e';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
  }

  private renderVictory(state: MatchState): void {
    const won = state.winner === 'blue';
    const player = state.units.find((u) => u.id === state.playerId)!;
    this.root.innerHTML = `
      <div class="victory-overlay">
        <div class="toon-card victory-card">
          <img src="/art/hero-banner.png" alt="Royal Cake Rescue" style="width:100%;height:132px;object-fit:cover;border-radius:12px;border:3px solid #261a1e;box-shadow:0 4px 0 #261a1e" />
          <div class="victory-title" style="color:${won ? '#194d9e' : '#9e1b28'}">${won ? 'VICTORY!' : 'DEFEAT!'}</div>
          <div style="font-weight:800;font-size:15px">${won ? 'The Blue Princess reclaimed her throne!' : 'The Red Team held the throne for 30 seconds!'}</div>
          <div class="stats-grid">
            <div class="stat-box"><div class="stat-val">${player.kills}</div><div class="stat-lbl">ENEMY KOs</div></div>
            <div class="stat-box"><div class="stat-val">${player.cakesFed}</div><div class="stat-lbl">CAKES FED</div></div>
            <div class="stat-box"><div class="stat-val">${player.rescues}</div><div class="stat-lbl">RESCUES</div></div>
            <div class="stat-box"><div class="stat-val">${Math.round(player.healingDone)}</div><div class="stat-lbl">HEALING DONE</div></div>
          </div>
          <button id="btn-replay" class="toon-btn play-btn" style="font-size:24px;padding:12px 44px">PLAY AGAIN!</button>
        </div>
      </div>
    `;
    this.root.querySelector('#btn-replay')?.addEventListener('click', () => this.cb.onRestart());
  }
}
