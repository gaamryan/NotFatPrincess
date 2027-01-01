export interface SettingsState {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  musicEnabled: boolean;
  speechBubbles: boolean;
  showFps: boolean;
  shadows: boolean;
  ambientParticles: boolean;
  screenShakeScale: number;
  cameraZoom: number;
  difficulty: 'chill' | 'classic' | 'chaos';
  gamepadDeadzone: number;
  gamepadRumble: boolean;
  gamepadAimSens: number;
  // New Match & Content Options!
  healthMultiplier: number;
  speedMultiplier: number;
  bloodEnabled: boolean;
  profanityEnabled: boolean;
  enabledMaps: string[];
}

const STORAGE_KEY = 'royal_cake_rescue_settings_v2';

export const ALL_MAP_IDS = [
  'meadow', 'canyon', 'frost', 'sakura', 'swamp', 'autumn',
  'jungle', 'twilight', 'coral', 'volcano', 'cloud', 'mushroom',
  'royal', 'cyber', 'mars',
];

export const DEFAULT_SETTINGS: SettingsState = {
  masterVolume: 0.88,
  musicVolume: 0.62,
  sfxVolume: 0.95,
  musicEnabled: true,
  speechBubbles: true,
  showFps: true,
  shadows: true,
  ambientParticles: true,
  screenShakeScale: 1.0,
  cameraZoom: 1.0,
  difficulty: 'classic',
  gamepadDeadzone: 0.16,
  gamepadRumble: true,
  gamepadAimSens: 1.0,
  healthMultiplier: 1.0,
  speedMultiplier: 1.0,
  bloodEnabled: true,
  profanityEnabled: true,
  enabledMaps: [...ALL_MAP_IDS],
};

export function loadSettings(): SettingsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(s: SettingsState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* ignore storage errors */
  }
}
