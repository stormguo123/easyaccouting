import { defineStore } from 'pinia';
const STORAGE_KEY = 'ai-jizhang-theme';
const defaultTheme = {
    themeKey: 'classic-blue',
    darkMode: false,
};
const themePaletteMap = {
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
function loadTheme() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw)
        return defaultTheme;
    try {
        return JSON.parse(raw);
    }
    catch {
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
        setTheme(themeKey) {
            this.setting.themeKey = themeKey;
            this.persist();
        },
        setDarkMode(enabled) {
            this.setting.darkMode = enabled;
            this.persist();
        },
        persist() {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.setting));
        },
    },
});
//# sourceMappingURL=theme.store.js.map