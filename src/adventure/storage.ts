import { AdventureAudioSettings, AdventureSave } from './types';

const SAVE_KEY = 'the-lost-treasure-save-v1';
const AUDIO_KEY = 'the-lost-treasure-audio-v1';

export const DEFAULT_ADV_AUDIO: AdventureAudioSettings = {
  muted: false,
  ambienceVolume: 0.46,
  musicEnabled: true,
  sfxEnabled: true,
};

export const createFreshSave = (): AdventureSave => ({
  started: true,
  currentLevel: 1,
  unlockedLevel: 1,
  inventory: [],
  collectedCoins: 0,
  solvedPuzzles: [],
  examinedSpots: [],
  usedRecipes: [],
  hintsUsed: 0,
  treasureOpened: false,
  playerX: 48,
  playerY: 76,
  updatedAt: Date.now(),
});

export function loadAdvSave(): AdventureSave | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdventureSave;
    return parsed && typeof parsed.currentLevel === 'number' ? parsed : null;
  } catch {
    return null;
  }
}

export function persistAdvSave(save: AdventureSave): void {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify({ ...save, updatedAt: Date.now() }));
  } catch {
    // Safe ignore
  }
}

export function clearAdvSave(): void {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Safe ignore
  }
}

export function loadAdvAudio(): AdventureAudioSettings {
  try {
    const raw = window.localStorage.getItem(AUDIO_KEY);
    if (!raw) return DEFAULT_ADV_AUDIO;
    return { ...DEFAULT_ADV_AUDIO, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_ADV_AUDIO;
  }
}

export function persistAdvAudio(settings: AdventureAudioSettings): void {
  try {
    window.localStorage.setItem(AUDIO_KEY, JSON.stringify(settings));
  } catch {
    // Safe ignore
  }
}
