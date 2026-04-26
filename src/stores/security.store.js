import { defineStore } from 'pinia';
const STORAGE_KEY = 'ai-jizhang-security';
function loadState() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
        return { pinEnabled: false, pinCode: '', autoLockMinutes: 5 };
    }
    try {
        const parsed = JSON.parse(raw);
        return {
            pinEnabled: Boolean(parsed.pinEnabled),
            pinCode: parsed.pinCode ?? '',
            autoLockMinutes: Number(parsed.autoLockMinutes || 5),
        };
    }
    catch {
        return { pinEnabled: false, pinCode: '', autoLockMinutes: 5 };
    }
}
export const useSecurityStore = defineStore('security', {
    state: () => ({
        setting: loadState(),
        locked: false,
    }),
    getters: {
        isPinEnabled: (state) => state.setting.pinEnabled && !!state.setting.pinCode,
    },
    actions: {
        persist() {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.setting));
        },
        setPin(pin) {
            this.setting.pinCode = pin;
            this.setting.pinEnabled = true;
            this.persist();
        },
        clearPin() {
            this.setting.pinCode = '';
            this.setting.pinEnabled = false;
            this.persist();
        },
        setAutoLockMinutes(minutes) {
            this.setting.autoLockMinutes = Math.max(1, Math.floor(minutes));
            this.persist();
        },
        verifyPin(pin) {
            return this.setting.pinCode === pin;
        },
        lock() {
            if (this.isPinEnabled)
                this.locked = true;
        },
        unlock() {
            this.locked = false;
        },
    },
});
//# sourceMappingURL=security.store.js.map