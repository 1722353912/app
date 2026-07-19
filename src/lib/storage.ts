import { scopedStorage } from '@lark-apaas/client-toolkit-lite';
import type { IVoiceSettings, ICustomVoice, IVoiceHistoryItem } from '@/data/history';

const SETTINGS_KEY = 'voice_settings';
const CUSTOM_VOICES_KEY = 'voice_custom_voices';
const HISTORY_KEY = 'voice_history';

const DEFAULT_SETTINGS: IVoiceSettings = {
  defaultVoiceId: '',
  defaultEmotion: 'calm',
  defaultRate: 1,
  defaultPitch: 1,
  defaultVolume: 1,
  autoSaveHistory: true,
  theme: 'dark',
};

export function loadSettings(): IVoiceSettings {
  try {
    const raw = scopedStorage.getItem(SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // ignore
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: IVoiceSettings): void {
  try {
    scopedStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadCustomVoices(): ICustomVoice[] {
  try {
    const raw = scopedStorage.getItem(CUSTOM_VOICES_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveCustomVoices(voices: ICustomVoice[]): void {
  try {
    scopedStorage.setItem(CUSTOM_VOICES_KEY, JSON.stringify(voices));
  } catch {
    // ignore
  }
}

export function loadHistory(): IVoiceHistoryItem[] {
  try {
    const raw = scopedStorage.getItem(HISTORY_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveHistory(items: IVoiceHistoryItem[]): void {
  try {
    scopedStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 100)));
  } catch {
    // ignore
  }
}

export function clearAllData(): void {
  scopedStorage.removeItem(SETTINGS_KEY);
  scopedStorage.removeItem(CUSTOM_VOICES_KEY);
  scopedStorage.removeItem(HISTORY_KEY);
}

export function getStorageUsage(): { settings: number; voices: number; history: number; total: number } {
  const getSize = (key: string) => {
    try {
      const raw = scopedStorage.getItem(key);
      return raw ? new Blob([raw]).size : 0;
    } catch {
      return 0;
    }
  };
  const settings = getSize(SETTINGS_KEY);
  const voices = getSize(CUSTOM_VOICES_KEY);
  const history = getSize(HISTORY_KEY);
  return {
    settings,
    voices,
    history,
    total: settings + voices + history,
  };
}
