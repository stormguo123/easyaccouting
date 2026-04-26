import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Grid, PieChart, Plus, Tickets, User } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { useThemeStore } from './stores/theme.store';
import { useSecurityStore } from './stores/security.store';
const route = useRoute();
const router = useRouter();
const themeStore = useThemeStore();
const securityStore = useSecurityStore();
const unlockPin = ref('');
let lockTimer = null;
const isAuthPage = computed(() => route.path === '/auth');
onMounted(() => {
    if (themeStore.setting.darkMode || themeStore.setting.themeKey === 'dark-night') {
        document.documentElement.classList.add('dark-night');
    }
});
onBeforeUnmount(() => {
    unbindActivity();
    if (lockTimer !== null) {
        window.clearTimeout(lockTimer);
        lockTimer = null;
    }
});
const themeStyle = computed(() => ({
    '--primary': themeStore.palette.primary,
    '--primary-soft': themeStore.palette.primarySoft,
    '--accent': themeStore.palette.accent,
    '--accent-soft': themeStore.palette.accentSoft,
}));
watch(() => themeStore.palette.primary, (primary) => {
    document.documentElement.style.setProperty('--el-color-primary', primary);
}, { immediate: true });
function go(path) {
    if (isAuthPage.value)
        return;
    if (securityStore.locked)
        return;
    if (route.path !== path)
        router.push(path);
}
function isActive(path) {
    return route.path === path;
}
function unlockApp() {
    if (!securityStore.verifyPin(unlockPin.value)) {
        ElMessage.error('PIN 不正确');
        return;
    }
    securityStore.unlock();
    unlockPin.value = '';
    resetAutoLock();
}
function bindActivity() {
    window.addEventListener('click', resetAutoLock);
    window.addEventListener('keydown', resetAutoLock);
    window.addEventListener('touchstart', resetAutoLock);
}
function unbindActivity() {
    window.removeEventListener('click', resetAutoLock);
    window.removeEventListener('keydown', resetAutoLock);
    window.removeEventListener('touchstart', resetAutoLock);
}
function resetAutoLock() {
    if (!securityStore.isPinEnabled || securityStore.locked)
        return;
    if (lockTimer !== null) {
        window.clearTimeout(lockTimer);
    }
    lockTimer = window.setTimeout(() => securityStore.lock(), securityStore.setting.autoLockMinutes * 60 * 1000);
}
watch(() => securityStore.isPinEnabled, (enabled) => {
    if (!enabled) {
        securityStore.unlock();
        unbindActivity();
        if (lockTimer !== null) {
            window.clearTimeout(lockTimer);
            lockTimer = null;
        }
        return;
    }
    securityStore.lock();
    bindActivity();
    resetAutoLock();
}, { immediate: true });
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['tab-item']} */ ;
/** @type {__VLS_StyleScopedClasses['tab-item']} */ ;
/** @type {__VLS_StyleScopedClasses['tab-center']} */ ;
/** @type {__VLS_StyleScopedClasses['el-icon']} */ ;
/** @type {__VLS_StyleScopedClasses['lock-card']} */ ;
/** @type {__VLS_StyleScopedClasses['lock-card']} */ ;
let __VLS_0;
/** @ts-ignore @type {typeof __VLS_components.elConfigProvider | typeof __VLS_components.ElConfigProvider | typeof __VLS_components.elConfigProvider | typeof __VLS_components.ElConfigProvider} */
elConfigProvider;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({}));
const __VLS_2 = __VLS_1({}, ...__VLS_functionalComponentArgsRest(__VLS_1));
var __VLS_5 = {};
const { default: __VLS_6 } = __VLS_3.slots;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "phone-shell" },
    ...{ style: (__VLS_ctx.themeStyle) },
});
/** @type {__VLS_StyleScopedClasses['phone-shell']} */ ;
let __VLS_7;
/** @ts-ignore @type {typeof __VLS_components.routerView | typeof __VLS_components.RouterView} */
routerView;
// @ts-ignore
const __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new __VLS_7({}));
const __VLS_9 = __VLS_8({}, ...__VLS_functionalComponentArgsRest(__VLS_8));
if (!__VLS_ctx.isAuthPage) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.nav, __VLS_intrinsics.nav)({
        ...{ class: "tabbar" },
    });
    /** @type {__VLS_StyleScopedClasses['tabbar']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                if (!(!__VLS_ctx.isAuthPage))
                    return;
                __VLS_ctx.go('/home');
                // @ts-ignore
                [themeStyle, isAuthPage, go,];
            } },
        ...{ class: "tab-item" },
        ...{ class: ({ active: __VLS_ctx.isActive('/home') }) },
    });
    /** @type {__VLS_StyleScopedClasses['tab-item']} */ ;
    /** @type {__VLS_StyleScopedClasses['active']} */ ;
    let __VLS_12;
    /** @ts-ignore @type {typeof __VLS_components.elIcon | typeof __VLS_components.ElIcon | typeof __VLS_components.elIcon | typeof __VLS_components.ElIcon} */
    elIcon;
    // @ts-ignore
    const __VLS_13 = __VLS_asFunctionalComponent1(__VLS_12, new __VLS_12({}));
    const __VLS_14 = __VLS_13({}, ...__VLS_functionalComponentArgsRest(__VLS_13));
    const { default: __VLS_17 } = __VLS_15.slots;
    let __VLS_18;
    /** @ts-ignore @type {typeof __VLS_components.Tickets} */
    Tickets;
    // @ts-ignore
    const __VLS_19 = __VLS_asFunctionalComponent1(__VLS_18, new __VLS_18({}));
    const __VLS_20 = __VLS_19({}, ...__VLS_functionalComponentArgsRest(__VLS_19));
    // @ts-ignore
    [isActive,];
    var __VLS_15;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                if (!(!__VLS_ctx.isAuthPage))
                    return;
                __VLS_ctx.go('/report');
                // @ts-ignore
                [go,];
            } },
        ...{ class: "tab-item" },
        ...{ class: ({ active: __VLS_ctx.isActive('/report') }) },
    });
    /** @type {__VLS_StyleScopedClasses['tab-item']} */ ;
    /** @type {__VLS_StyleScopedClasses['active']} */ ;
    let __VLS_23;
    /** @ts-ignore @type {typeof __VLS_components.elIcon | typeof __VLS_components.ElIcon | typeof __VLS_components.elIcon | typeof __VLS_components.ElIcon} */
    elIcon;
    // @ts-ignore
    const __VLS_24 = __VLS_asFunctionalComponent1(__VLS_23, new __VLS_23({}));
    const __VLS_25 = __VLS_24({}, ...__VLS_functionalComponentArgsRest(__VLS_24));
    const { default: __VLS_28 } = __VLS_26.slots;
    let __VLS_29;
    /** @ts-ignore @type {typeof __VLS_components.PieChart} */
    PieChart;
    // @ts-ignore
    const __VLS_30 = __VLS_asFunctionalComponent1(__VLS_29, new __VLS_29({}));
    const __VLS_31 = __VLS_30({}, ...__VLS_functionalComponentArgsRest(__VLS_30));
    // @ts-ignore
    [isActive,];
    var __VLS_26;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                if (!(!__VLS_ctx.isAuthPage))
                    return;
                __VLS_ctx.go('/ledger');
                // @ts-ignore
                [go,];
            } },
        ...{ class: "tab-item tab-center" },
    });
    /** @type {__VLS_StyleScopedClasses['tab-item']} */ ;
    /** @type {__VLS_StyleScopedClasses['tab-center']} */ ;
    let __VLS_34;
    /** @ts-ignore @type {typeof __VLS_components.elIcon | typeof __VLS_components.ElIcon | typeof __VLS_components.elIcon | typeof __VLS_components.ElIcon} */
    elIcon;
    // @ts-ignore
    const __VLS_35 = __VLS_asFunctionalComponent1(__VLS_34, new __VLS_34({
        ...{ class: "center-icon" },
    }));
    const __VLS_36 = __VLS_35({
        ...{ class: "center-icon" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_35));
    /** @type {__VLS_StyleScopedClasses['center-icon']} */ ;
    const { default: __VLS_39 } = __VLS_37.slots;
    let __VLS_40;
    /** @ts-ignore @type {typeof __VLS_components.Plus} */
    Plus;
    // @ts-ignore
    const __VLS_41 = __VLS_asFunctionalComponent1(__VLS_40, new __VLS_40({}));
    const __VLS_42 = __VLS_41({}, ...__VLS_functionalComponentArgsRest(__VLS_41));
    // @ts-ignore
    [];
    var __VLS_37;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                if (!(!__VLS_ctx.isAuthPage))
                    return;
                __VLS_ctx.go('/category');
                // @ts-ignore
                [go,];
            } },
        ...{ class: "tab-item" },
        ...{ class: ({ active: __VLS_ctx.isActive('/category') }) },
    });
    /** @type {__VLS_StyleScopedClasses['tab-item']} */ ;
    /** @type {__VLS_StyleScopedClasses['active']} */ ;
    let __VLS_45;
    /** @ts-ignore @type {typeof __VLS_components.elIcon | typeof __VLS_components.ElIcon | typeof __VLS_components.elIcon | typeof __VLS_components.ElIcon} */
    elIcon;
    // @ts-ignore
    const __VLS_46 = __VLS_asFunctionalComponent1(__VLS_45, new __VLS_45({}));
    const __VLS_47 = __VLS_46({}, ...__VLS_functionalComponentArgsRest(__VLS_46));
    const { default: __VLS_50 } = __VLS_48.slots;
    let __VLS_51;
    /** @ts-ignore @type {typeof __VLS_components.Grid} */
    Grid;
    // @ts-ignore
    const __VLS_52 = __VLS_asFunctionalComponent1(__VLS_51, new __VLS_51({}));
    const __VLS_53 = __VLS_52({}, ...__VLS_functionalComponentArgsRest(__VLS_52));
    // @ts-ignore
    [isActive,];
    var __VLS_48;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                if (!(!__VLS_ctx.isAuthPage))
                    return;
                __VLS_ctx.go('/profile');
                // @ts-ignore
                [go,];
            } },
        ...{ class: "tab-item" },
        ...{ class: ({ active: __VLS_ctx.isActive('/profile') }) },
    });
    /** @type {__VLS_StyleScopedClasses['tab-item']} */ ;
    /** @type {__VLS_StyleScopedClasses['active']} */ ;
    let __VLS_56;
    /** @ts-ignore @type {typeof __VLS_components.elIcon | typeof __VLS_components.ElIcon | typeof __VLS_components.elIcon | typeof __VLS_components.ElIcon} */
    elIcon;
    // @ts-ignore
    const __VLS_57 = __VLS_asFunctionalComponent1(__VLS_56, new __VLS_56({}));
    const __VLS_58 = __VLS_57({}, ...__VLS_functionalComponentArgsRest(__VLS_57));
    const { default: __VLS_61 } = __VLS_59.slots;
    let __VLS_62;
    /** @ts-ignore @type {typeof __VLS_components.User} */
    User;
    // @ts-ignore
    const __VLS_63 = __VLS_asFunctionalComponent1(__VLS_62, new __VLS_62({}));
    const __VLS_64 = __VLS_63({}, ...__VLS_functionalComponentArgsRest(__VLS_63));
    // @ts-ignore
    [isActive,];
    var __VLS_59;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
}
if (__VLS_ctx.securityStore.locked && !__VLS_ctx.isAuthPage) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "lock-mask" },
    });
    /** @type {__VLS_StyleScopedClasses['lock-mask']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "lock-card" },
    });
    /** @type {__VLS_StyleScopedClasses['lock-card']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
    let __VLS_67;
    /** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
    elInput;
    // @ts-ignore
    const __VLS_68 = __VLS_asFunctionalComponent1(__VLS_67, new __VLS_67({
        ...{ 'onKeyup': {} },
        modelValue: (__VLS_ctx.unlockPin),
        type: "password",
        showPassword: true,
        maxlength: "12",
        placeholder: "请输入 PIN",
    }));
    const __VLS_69 = __VLS_68({
        ...{ 'onKeyup': {} },
        modelValue: (__VLS_ctx.unlockPin),
        type: "password",
        showPassword: true,
        maxlength: "12",
        placeholder: "请输入 PIN",
    }, ...__VLS_functionalComponentArgsRest(__VLS_68));
    let __VLS_72;
    const __VLS_73 = ({ keyup: {} },
        { onKeyup: (__VLS_ctx.unlockApp) });
    var __VLS_70;
    var __VLS_71;
    let __VLS_74;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_75 = __VLS_asFunctionalComponent1(__VLS_74, new __VLS_74({
        ...{ 'onClick': {} },
        type: "primary",
    }));
    const __VLS_76 = __VLS_75({
        ...{ 'onClick': {} },
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_75));
    let __VLS_79;
    const __VLS_80 = ({ click: {} },
        { onClick: (__VLS_ctx.unlockApp) });
    const { default: __VLS_81 } = __VLS_77.slots;
    // @ts-ignore
    [isAuthPage, securityStore, unlockPin, unlockApp, unlockApp,];
    var __VLS_77;
    var __VLS_78;
}
// @ts-ignore
[];
var __VLS_3;
// @ts-ignore
[];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
//# sourceMappingURL=App.vue.js.map