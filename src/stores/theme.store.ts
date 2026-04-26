import { defineStore } from 'pinia';
import type { ThemeSetting } from '../shared/types/model';

const STORAGE_KEY = 'ai-jizhang-theme';

/** 与 PRD「经典蓝」一致：深海蓝主色 + 天蓝辅助 + 淡蓝浅底 */
export type ThemePalette = {
  primary: string;
  primarySoft: string;
  accent: string;
  accentSoft: string;
};

const defaultTheme: ThemeSetting = {
  themeKey: 'classic-blue',
  darkMode: false,
};

const themePaletteMap: Record<ThemeSetting['themeKey'], ThemePalette> = {
  'classic-blue': {
    primary: '#0d4a7a',
    primarySoft: '#d8ebfa',
    accent: '#4eb0e8',
    accentSoft: '#eef7fc',
  },
  'silent-purple': {
    primary: '#5c4a9e',
    primarySoft: '#ebe4ff',
    accent: '#9b87e8',
    accentSoft: '#f3f0ff',
  },
  'forest-green': {
    primary: '#1f6b45',
    primarySoft: '#d4efe2',
    accent: '#4cb878',
    accentSoft: '#eef8f1',
  },
  'dark-night': {
    primary: '#3d4a5c',
    primarySoft: '#2a313c',
    accent: '#6b7f96',
    accentSoft: '#1e242d',
  },
};

function loadTheme(): ThemeSetting {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultTheme;
  try {
    return JSON.parse(raw) as ThemeSetting;
  } catch {
    return defaultTheme;
  }
}

export const useThemeStore = defineStore('theme', {
  state: () => ({
    setting: loadTheme(),
  }),
  getters: {
    palette: (state) => themePaletteMap[state.setting.themeKey],
  },
  actions: {
    setTheme(themeKey: ThemeSetting['themeKey']) {
      this.setting.themeKey = themeKey;
      this.persist();
    },
    setDarkMode(enabled: boolean) {
      this.setting.darkMode = enabled;
      this.persist();
    },
    persist() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.setting));
    },
  },
});
