/**
 * Standard HTML5 Gamepad / Controller Manager
 * Supports Xbox, PlayStation, Switch Pro, and generic USB/Bluetooth controllers
 * with deadzone smoothing, right-stick twin-stick aiming, edge-triggered buttons, and haptic rumble!
 */

export interface GamepadSnapshot {
  connected: boolean;
  name: string;
  moveX: number;
  moveZ: number;
  aimX: number;
  aimZ: number;
  hasAimInput: boolean;
  attackHeld: boolean;
  attackJustPressed: boolean;
  attackJustReleased: boolean;
  secondaryHeld: boolean;
  secondaryJustPressed: boolean;
  interactJustPressed: boolean;
  dodgeJustPressed: boolean;
  abilityJustPressed: boolean;
  toggleWeaponJustPressed: boolean;
  pauseJustPressed: boolean;
  startJustPressed: boolean;
}

const DEADZONE = 0.16;

function applyDeadzone(val: number, dz = DEADZONE): number {
  const abs = Math.abs(val);
  if (abs < dz) return 0;
  return Math.sign(val) * ((abs - dz) / (1 - dz));
}

export class GamepadManager {
  private prevAttack = false;
  private prevSecondary = false;
  private prevInteract = false;
  private prevDodge = false;
  private prevAbility = false;
  private prevToggle = false;
  private prevPause = false;
  private prevStart = false;
  private connectedIndex: number | null = null;
  private activeName = '';

  constructor() {
    window.addEventListener('gamepadconnected', (e) => {
      if (this.connectedIndex === null) {
        this.connectedIndex = e.gamepad.index;
        this.activeName = e.gamepad.id;
      }
    });
    window.addEventListener('gamepaddisconnected', (e) => {
      if (this.connectedIndex === e.gamepad.index) {
        this.connectedIndex = null;
        this.activeName = '';
      }
    });
  }

  public isConnected(): boolean {
    return this.connectedIndex !== null;
  }

  public getName(): string {
    return this.activeName;
  }

  public rumble(intensity = 0.5, durationMs = 120): void {
    if (this.connectedIndex === null) return;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[this.connectedIndex];
    if (!pad) return;
    const actuator = (pad as Gamepad & { vibrationActuator?: { playEffect?: (type: string, opts: { duration: number; strongMagnitude: number; weakMagnitude: number }) => Promise<string> } }).vibrationActuator;
    if (actuator && typeof actuator.playEffect === 'function') {
      void actuator.playEffect('dual-rumble', {
        duration: durationMs,
        strongMagnitude: Math.min(1, intensity),
        weakMagnitude: Math.min(1, intensity * 0.75),
      }).catch(() => {
        /* ignore unsupported rumble errors */
      });
    }
  }

  public poll(): GamepadSnapshot {
    const empty: GamepadSnapshot = {
      connected: false,
      name: '',
      moveX: 0,
      moveZ: 0,
      aimX: 0,
      aimZ: 0,
      hasAimInput: false,
      attackHeld: false,
      attackJustPressed: false,
      attackJustReleased: false,
      secondaryHeld: false,
      secondaryJustPressed: false,
      interactJustPressed: false,
      dodgeJustPressed: false,
      abilityJustPressed: false,
      toggleWeaponJustPressed: false,
      pauseJustPressed: false,
      startJustPressed: false,
    };

    if (!navigator.getGamepads) return empty;
    const pads = navigator.getGamepads();
    let pad: Gamepad | null = this.connectedIndex !== null ? pads[this.connectedIndex] : null;
    if (!pad) {
      for (const p of pads) {
        if (p && p.connected) {
          pad = p;
          this.connectedIndex = p.index;
          this.activeName = p.id;
          break;
        }
      }
    }
    if (!pad || !pad.connected) return empty;

    const b = (idx: number) => !!(pad!.buttons[idx] && (pad!.buttons[idx].pressed || pad!.buttons[idx].value > 0.35));

    // Left stick + D-pad movement
    let moveX = applyDeadzone(pad.axes[0] ?? 0);
    let moveZ = applyDeadzone(pad.axes[1] ?? 0);
    if (b(14)) moveX = -1;
    if (b(15)) moveX = 1;
    if (b(12)) moveZ = -1;
    if (b(13)) moveZ = 1;

    // Right stick twin-stick aim
    const aimX = applyDeadzone(pad.axes[2] ?? 0, 0.22);
    const aimZ = applyDeadzone(pad.axes[3] ?? 0, 0.22);
    const hasAimInput = Math.hypot(aimX, aimZ) > 0.1;

    // Standard Xbox / PS mapping:
    // RT (7) or X/Square (2) -> Attack / Hold Charge
    // LT (6) or LB (4) -> Shield Block / Special
    // Y/Triangle (3) -> Interact (Hat, Carry, Cake, Upgrade, Catapult)
    // A/Cross (0) -> Dodge Hop (and Start on Title screen!)
    // B/Circle (1) -> Class Signature Ability [F]!
    // RB (5) -> Toggle Primary / Lv.2 Weapon
    // Start (9) -> Pause / Play
    const attackHeld = b(7) || b(2);
    const secondaryHeld = b(6) || b(4);
    const interactHeld = b(3);
    const dodgeHeld = b(0);
    const abilityHeld = b(1);
    const toggleHeld = b(5);
    const pauseHeld = b(9);
    const startHeld = b(9) || b(0);

    const snap: GamepadSnapshot = {
      connected: true,
      name: pad.id,
      moveX,
      moveZ,
      aimX,
      aimZ,
      hasAimInput,
      attackHeld,
      attackJustPressed: attackHeld && !this.prevAttack,
      attackJustReleased: !attackHeld && this.prevAttack,
      secondaryHeld,
      secondaryJustPressed: secondaryHeld && !this.prevSecondary,
      interactJustPressed: interactHeld && !this.prevInteract,
      dodgeJustPressed: dodgeHeld && !this.prevDodge,
      abilityJustPressed: abilityHeld && !this.prevAbility,
      toggleWeaponJustPressed: toggleHeld && !this.prevToggle,
      pauseJustPressed: pauseHeld && !this.prevPause,
      startJustPressed: startHeld && !this.prevStart,
    };

    this.prevAttack = attackHeld;
    this.prevSecondary = secondaryHeld;
    this.prevInteract = interactHeld;
    this.prevDodge = dodgeHeld;
    this.prevAbility = abilityHeld;
    this.prevToggle = toggleHeld;
    this.prevPause = pauseHeld;
    this.prevStart = startHeld;

    return snap;
  }
}
