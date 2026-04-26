import { defineStore } from 'pinia';
const PROFILE_KEY = 'ai-jizhang-auth-profile';
const SESSION_KEY = 'ai-jizhang-auth-session';
function loadProfile() {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw)
        return null;
    try {
        const parsed = JSON.parse(raw);
        if (!parsed.username || !parsed.password)
            return null;
        return {
            username: parsed.username,
            password: parsed.password,
            recoveryQuestion: parsed.recoveryQuestion ?? '',
            recoveryAnswer: parsed.recoveryAnswer ?? '',
            avatar: parsed.avatar ?? '',
        };
    }
    catch {
        return null;
    }
}
function loadSession() {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw)
        return { loggedIn: false, username: '' };
    try {
        const parsed = JSON.parse(raw);
        return {
            loggedIn: Boolean(parsed.loggedIn),
            username: parsed.username ?? '',
        };
    }
    catch {
        return { loggedIn: false, username: '' };
    }
}
export const useAuthStore = defineStore('auth', {
    state: () => ({
        profile: loadProfile(),
        session: loadSession(),
    }),
    getters: {
        hasRegistered: (state) => Boolean(state.profile),
        isLoggedIn: (state) => state.session.loggedIn,
        currentUser: (state) => state.session.username,
    },
    actions: {
        register(payload) {
            this.profile = { ...payload };
            localStorage.setItem(PROFILE_KEY, JSON.stringify(this.profile));
            this.session = { loggedIn: true, username: payload.username };
            localStorage.setItem(SESSION_KEY, JSON.stringify(this.session));
        },
        login(username, password) {
            if (!this.profile)
                return false;
            const ok = this.profile.username === username && this.profile.password === password;
            if (!ok)
                return false;
            this.session = { loggedIn: true, username };
            localStorage.setItem(SESSION_KEY, JSON.stringify(this.session));
            return true;
        },
        logout() {
            this.session = { loggedIn: false, username: '' };
            localStorage.setItem(SESSION_KEY, JSON.stringify(this.session));
        },
        resetPasswordByRecovery(answer, nextPassword) {
            if (!this.profile)
                return false;
            if (this.profile.recoveryAnswer !== answer)
                return false;
            this.profile = { ...this.profile, password: nextPassword };
            localStorage.setItem(PROFILE_KEY, JSON.stringify(this.profile));
            return true;
        },
        setAvatar(avatar) {
            if (!this.profile)
                return;
            this.profile = { ...this.profile, avatar };
            localStorage.setItem(PROFILE_KEY, JSON.stringify(this.profile));
        },
    },
});
//# sourceMappingURL=auth.store.js.map