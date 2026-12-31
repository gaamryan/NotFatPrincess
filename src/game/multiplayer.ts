import { HatClass, Team, UnitClass } from '../types';

export interface LocalPlayerConfig {
  slot: 1 | 2 | 3 | 4;
  active: boolean;
  team: Team;
  chosenClass: HatClass;
  unitId: number | null;
  gamepadIndex: number | null;
  color: string;
  colorHex: number;
  label: string;
}

export const PLAYER_SLOT_COLORS: Record<1 | 2 | 3 | 4, { css: string; hex: number; label: string }> = {
  1: { css: '#ffe066', hex: 0xffe066, label: 'P1' },
  2: { css: '#72efdd', hex: 0x72efdd, label: 'P2' },
  3: { css: '#ff8fab', hex: 0xff8fab, label: 'P3' },
  4: { css: '#c77dff', hex: 0xc77dff, label: 'P4' },
};

export function createInitialLocalPlayers(): LocalPlayerConfig[] {
  return [
    { slot: 1, active: true, team: 'blue', chosenClass: 'warrior', unitId: null, gamepadIndex: null, color: '#ffe066', colorHex: 0xffe066, label: 'P1' },
    { slot: 2, active: false, team: 'blue', chosenClass: 'ranger', unitId: null, gamepadIndex: null, color: '#72efdd', colorHex: 0x72efdd, label: 'P2' },
    { slot: 3, active: false, team: 'red', chosenClass: 'mage', unitId: null, gamepadIndex: null, color: '#ff8fab', colorHex: 0xff8fab, label: 'P3' },
    { slot: 4, active: false, team: 'red', chosenClass: 'priest', unitId: null, gamepadIndex: null, color: '#c77dff', colorHex: 0xc77dff, label: 'P4' },
  ];
}

export function cycleClass(current: UnitClass, dir: 1 | -1): HatClass {
  const list: HatClass[] = ['worker', 'warrior', 'ranger', 'mage', 'priest'];
  const idx = list.indexOf(current as HatClass);
  const next = ((idx < 0 ? 0 : idx) + dir + list.length) % list.length;
  return list[next];
}
