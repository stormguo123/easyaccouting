import { computed, onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth.store';
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const mode = ref(authStore.hasRegistered ? 'login' : 'register');
const modeOptions = computed(() => [
    { label: '登录', value: 'login', disabled: !authStore.hasRegistered },
    { label: '注册', value: 'register' },
    { label: '找回密码', value: 'recover', disabled: !authStore.hasRegistered },
]);
const registerForm = ref({
    username: '',
    password: '',
    confirmPassword: '',
    recoveryQuestion: '',
    recoveryAnswer: '',
});
const loginForm = ref({
    username: '',
    password: '',
});
const recoverForm = ref({
    answer: '',
    newPassword: '',
    confirmNewPassword: '',
});
onMounted(() => {
    const queryMode = route.query.mode;
    if (queryMode === 'register' || queryMode === 'login' || queryMode === 'recover') {
        mode.value = queryMode;
    }
    if (!authStore.hasRegistered) {
        mode.value = 'register';
    }
});
function submitRegister() {
    const payload = registerForm.value;
    if (!payload.username.trim())
        return ElMessage.warning('请输入账号');
    if (!payload.password)
        return ElMessage.warning('请输入密码');
    if (payload.password !== payload.confirmPassword)
        return ElMessage.warning('两次密码不一致');
    if (!payload.recoveryQuestion.trim())
        return ElMessage.warning('请输入找回问题');
    if (!payload.recoveryAnswer.trim())
        return ElMessage.warning('请输入问题答案');
    authStore.register({
        username: payload.username.trim(),
        password: payload.password,
        recoveryQuestion: payload.recoveryQuestion.trim(),
        recoveryAnswer: payload.recoveryAnswer.trim(),
        avatar: payload.username.trim().slice(0, 1) || '用',
    });
    ElMessage.success('注册成功');
    void router.replace('/home');
}
function submitLogin() {
    if (!authStore.hasRegistered) {
        mode.value = 'register';
        ElMessage.warning('请先注册');
        return;
    }
    if (!loginForm.value.username.trim() || !loginForm.value.password) {
        ElMessage.warning('请输入账号和密码');
        return;
    }
    const ok = authStore.login(loginForm.value.username.trim(), loginForm.value.password);
    if (!ok) {
        ElMessage.error('账号或密码错误');
        return;
    }
    ElMessage.success('登录成功');
    void router.replace('/home');
}
function submitRecover() {
    if (!authStore.profile) {
        ElMessage.warning('请先注册账号');
        mode.value = 'register';
        return;
    }
    if (!recoverForm.value.answer.trim())
        return ElMessage.warning('请输入问题答案');
    if (!recoverForm.value.newPassword)
        return ElMessage.warning('请输入新密码');
    if (recoverForm.value.newPassword !== recoverForm.value.confirmNewPassword) {
        return ElMessage.warning('两次新密码不一致');
    }
    const ok = authStore.resetPasswordByRecovery(recoverForm.value.answer.trim(), recoverForm.value.newPassword);
    if (!ok) {
        ElMessage.error('问题答案不正确');
        return;
    }
    ElMessage.success('密码重置成功，请登录');
    mode.value = 'login';
}
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['auth-card']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "auth-page" },
});
/** @type {__VLS_StyleScopedClasses['auth-page']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "auth-card" },
});
/** @type {__VLS_StyleScopedClasses['auth-card']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
    ...{ class: "sub" },
});
/** @type {__VLS_StyleScopedClasses['sub']} */ ;
(__VLS_ctx.authStore.hasRegistered ? '请登录后继续使用' : '首次使用，请先注册账号');
let __VLS_0;
/** @ts-ignore @type {typeof __VLS_components.elSegmented | typeof __VLS_components.ElSegmented} */
elSegmented;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({
    modelValue: (__VLS_ctx.mode),
    options: (__VLS_ctx.modeOptions),
    block: true,
}));
const __VLS_2 = __VLS_1({
    modelValue: (__VLS_ctx.mode),
    options: (__VLS_ctx.modeOptions),
    block: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
let __VLS_5;
/** @ts-ignore @type {typeof __VLS_components.elForm | typeof __VLS_components.ElForm | typeof __VLS_components.elForm | typeof __VLS_components.ElForm} */
elForm;
// @ts-ignore
const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new __VLS_5({
    labelWidth: "92px",
    ...{ class: "form" },
}));
const __VLS_7 = __VLS_6({
    labelWidth: "92px",
    ...{ class: "form" },
}, ...__VLS_functionalComponentArgsRest(__VLS_6));
/** @type {__VLS_StyleScopedClasses['form']} */ ;
const { default: __VLS_10 } = __VLS_8.slots;
if (__VLS_ctx.mode === 'register') {
    let __VLS_11;
    /** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
    elFormItem;
    // @ts-ignore
    const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new __VLS_11({
        label: "账号",
    }));
    const __VLS_13 = __VLS_12({
        label: "账号",
    }, ...__VLS_functionalComponentArgsRest(__VLS_12));
    const { default: __VLS_16 } = __VLS_14.slots;
    let __VLS_17;
    /** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
    elInput;
    // @ts-ignore
    const __VLS_18 = __VLS_asFunctionalComponent1(__VLS_17, new __VLS_17({
        modelValue: (__VLS_ctx.registerForm.username),
        maxlength: "24",
    }));
    const __VLS_19 = __VLS_18({
        modelValue: (__VLS_ctx.registerForm.username),
        maxlength: "24",
    }, ...__VLS_functionalComponentArgsRest(__VLS_18));
    // @ts-ignore
    [authStore, mode, mode, modeOptions, registerForm,];
    var __VLS_14;
    let __VLS_22;
    /** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
    elFormItem;
    // @ts-ignore
    const __VLS_23 = __VLS_asFunctionalComponent1(__VLS_22, new __VLS_22({
        label: "密码",
    }));
    const __VLS_24 = __VLS_23({
        label: "密码",
    }, ...__VLS_functionalComponentArgsRest(__VLS_23));
    const { default: __VLS_27 } = __VLS_25.slots;
    let __VLS_28;
    /** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
    elInput;
    // @ts-ignore
    const __VLS_29 = __VLS_asFunctionalComponent1(__VLS_28, new __VLS_28({
        modelValue: (__VLS_ctx.registerForm.password),
        type: "password",
        showPassword: true,
        maxlength: "32",
    }));
    const __VLS_30 = __VLS_29({
        modelValue: (__VLS_ctx.registerForm.password),
        type: "password",
        showPassword: true,
        maxlength: "32",
    }, ...__VLS_functionalComponentArgsRest(__VLS_29));
    // @ts-ignore
    [registerForm,];
    var __VLS_25;
    let __VLS_33;
    /** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
    elFormItem;
    // @ts-ignore
    const __VLS_34 = __VLS_asFunctionalComponent1(__VLS_33, new __VLS_33({
        label: "重复密码",
    }));
    const __VLS_35 = __VLS_34({
        label: "重复密码",
    }, ...__VLS_functionalComponentArgsRest(__VLS_34));
    const { default: __VLS_38 } = __VLS_36.slots;
    let __VLS_39;
    /** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
    elInput;
    // @ts-ignore
    const __VLS_40 = __VLS_asFunctionalComponent1(__VLS_39, new __VLS_39({
        modelValue: (__VLS_ctx.registerForm.confirmPassword),
        type: "password",
        showPassword: true,
        maxlength: "32",
    }));
    const __VLS_41 = __VLS_40({
        modelValue: (__VLS_ctx.registerForm.confirmPassword),
        type: "password",
        showPassword: true,
        maxlength: "32",
    }, ...__VLS_functionalComponentArgsRest(__VLS_40));
    // @ts-ignore
    [registerForm,];
    var __VLS_36;
    let __VLS_44;
    /** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
    elFormItem;
    // @ts-ignore
    const __VLS_45 = __VLS_asFunctionalComponent1(__VLS_44, new __VLS_44({
        label: "找回问题",
    }));
    const __VLS_46 = __VLS_45({
        label: "找回问题",
    }, ...__VLS_functionalComponentArgsRest(__VLS_45));
    const { default: __VLS_49 } = __VLS_47.slots;
    let __VLS_50;
    /** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
    elInput;
    // @ts-ignore
    const __VLS_51 = __VLS_asFunctionalComponent1(__VLS_50, new __VLS_50({
        modelValue: (__VLS_ctx.registerForm.recoveryQuestion),
        maxlength: "40",
        placeholder: "例如：我小学班主任姓名？",
    }));
    const __VLS_52 = __VLS_51({
        modelValue: (__VLS_ctx.registerForm.recoveryQuestion),
        maxlength: "40",
        placeholder: "例如：我小学班主任姓名？",
    }, ...__VLS_functionalComponentArgsRest(__VLS_51));
    // @ts-ignore
    [registerForm,];
    var __VLS_47;
    let __VLS_55;
    /** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
    elFormItem;
    // @ts-ignore
    const __VLS_56 = __VLS_asFunctionalComponent1(__VLS_55, new __VLS_55({
        label: "问题答案",
    }));
    const __VLS_57 = __VLS_56({
        label: "问题答案",
    }, ...__VLS_functionalComponentArgsRest(__VLS_56));
    const { default: __VLS_60 } = __VLS_58.slots;
    let __VLS_61;
    /** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
    elInput;
    // @ts-ignore
    const __VLS_62 = __VLS_asFunctionalComponent1(__VLS_61, new __VLS_61({
        modelValue: (__VLS_ctx.registerForm.recoveryAnswer),
        maxlength: "40",
    }));
    const __VLS_63 = __VLS_62({
        modelValue: (__VLS_ctx.registerForm.recoveryAnswer),
        maxlength: "40",
    }, ...__VLS_functionalComponentArgsRest(__VLS_62));
    // @ts-ignore
    [registerForm,];
    var __VLS_58;
    let __VLS_66;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_67 = __VLS_asFunctionalComponent1(__VLS_66, new __VLS_66({
        ...{ 'onClick': {} },
        type: "primary",
        ...{ class: "submit" },
    }));
    const __VLS_68 = __VLS_67({
        ...{ 'onClick': {} },
        type: "primary",
        ...{ class: "submit" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_67));
    let __VLS_71;
    const __VLS_72 = ({ click: {} },
        { onClick: (__VLS_ctx.submitRegister) });
    /** @type {__VLS_StyleScopedClasses['submit']} */ ;
    const { default: __VLS_73 } = __VLS_69.slots;
    // @ts-ignore
    [submitRegister,];
    var __VLS_69;
    var __VLS_70;
}
else if (__VLS_ctx.mode === 'login') {
    let __VLS_74;
    /** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
    elFormItem;
    // @ts-ignore
    const __VLS_75 = __VLS_asFunctionalComponent1(__VLS_74, new __VLS_74({
        label: "账号",
    }));
    const __VLS_76 = __VLS_75({
        label: "账号",
    }, ...__VLS_functionalComponentArgsRest(__VLS_75));
    const { default: __VLS_79 } = __VLS_77.slots;
    let __VLS_80;
    /** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
    elInput;
    // @ts-ignore
    const __VLS_81 = __VLS_asFunctionalComponent1(__VLS_80, new __VLS_80({
        modelValue: (__VLS_ctx.loginForm.username),
        maxlength: "24",
    }));
    const __VLS_82 = __VLS_81({
        modelValue: (__VLS_ctx.loginForm.username),
        maxlength: "24",
    }, ...__VLS_functionalComponentArgsRest(__VLS_81));
    // @ts-ignore
    [mode, loginForm,];
    var __VLS_77;
    let __VLS_85;
    /** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
    elFormItem;
    // @ts-ignore
    const __VLS_86 = __VLS_asFunctionalComponent1(__VLS_85, new __VLS_85({
        label: "密码",
    }));
    const __VLS_87 = __VLS_86({
        label: "密码",
    }, ...__VLS_functionalComponentArgsRest(__VLS_86));
    const { default: __VLS_90 } = __VLS_88.slots;
    let __VLS_91;
    /** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
    elInput;
    // @ts-ignore
    const __VLS_92 = __VLS_asFunctionalComponent1(__VLS_91, new __VLS_91({
        ...{ 'onKeyup': {} },
        modelValue: (__VLS_ctx.loginForm.password),
        type: "password",
        showPassword: true,
        maxlength: "32",
    }));
    const __VLS_93 = __VLS_92({
        ...{ 'onKeyup': {} },
        modelValue: (__VLS_ctx.loginForm.password),
        type: "password",
        showPassword: true,
        maxlength: "32",
    }, ...__VLS_functionalComponentArgsRest(__VLS_92));
    let __VLS_96;
    const __VLS_97 = ({ keyup: {} },
        { onKeyup: (__VLS_ctx.submitLogin) });
    var __VLS_94;
    var __VLS_95;
    // @ts-ignore
    [loginForm, submitLogin,];
    var __VLS_88;
    let __VLS_98;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_99 = __VLS_asFunctionalComponent1(__VLS_98, new __VLS_98({
        ...{ 'onClick': {} },
        type: "primary",
        ...{ class: "submit" },
    }));
    const __VLS_100 = __VLS_99({
        ...{ 'onClick': {} },
        type: "primary",
        ...{ class: "submit" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_99));
    let __VLS_103;
    const __VLS_104 = ({ click: {} },
        { onClick: (__VLS_ctx.submitLogin) });
    /** @type {__VLS_StyleScopedClasses['submit']} */ ;
    const { default: __VLS_105 } = __VLS_101.slots;
    // @ts-ignore
    [submitLogin,];
    var __VLS_101;
    var __VLS_102;
}
else {
    let __VLS_106;
    /** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
    elFormItem;
    // @ts-ignore
    const __VLS_107 = __VLS_asFunctionalComponent1(__VLS_106, new __VLS_106({
        label: "找回问题",
    }));
    const __VLS_108 = __VLS_107({
        label: "找回问题",
    }, ...__VLS_functionalComponentArgsRest(__VLS_107));
    const { default: __VLS_111 } = __VLS_109.slots;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "question" },
    });
    /** @type {__VLS_StyleScopedClasses['question']} */ ;
    (__VLS_ctx.authStore.profile?.recoveryQuestion || '未设置找回问题');
    // @ts-ignore
    [authStore,];
    var __VLS_109;
    let __VLS_112;
    /** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
    elFormItem;
    // @ts-ignore
    const __VLS_113 = __VLS_asFunctionalComponent1(__VLS_112, new __VLS_112({
        label: "问题答案",
    }));
    const __VLS_114 = __VLS_113({
        label: "问题答案",
    }, ...__VLS_functionalComponentArgsRest(__VLS_113));
    const { default: __VLS_117 } = __VLS_115.slots;
    let __VLS_118;
    /** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
    elInput;
    // @ts-ignore
    const __VLS_119 = __VLS_asFunctionalComponent1(__VLS_118, new __VLS_118({
        modelValue: (__VLS_ctx.recoverForm.answer),
        maxlength: "40",
    }));
    const __VLS_120 = __VLS_119({
        modelValue: (__VLS_ctx.recoverForm.answer),
        maxlength: "40",
    }, ...__VLS_functionalComponentArgsRest(__VLS_119));
    // @ts-ignore
    [recoverForm,];
    var __VLS_115;
    let __VLS_123;
    /** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
    elFormItem;
    // @ts-ignore
    const __VLS_124 = __VLS_asFunctionalComponent1(__VLS_123, new __VLS_123({
        label: "新密码",
    }));
    const __VLS_125 = __VLS_124({
        label: "新密码",
    }, ...__VLS_functionalComponentArgsRest(__VLS_124));
    const { default: __VLS_128 } = __VLS_126.slots;
    let __VLS_129;
    /** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
    elInput;
    // @ts-ignore
    const __VLS_130 = __VLS_asFunctionalComponent1(__VLS_129, new __VLS_129({
        modelValue: (__VLS_ctx.recoverForm.newPassword),
        type: "password",
        showPassword: true,
        maxlength: "32",
    }));
    const __VLS_131 = __VLS_130({
        modelValue: (__VLS_ctx.recoverForm.newPassword),
        type: "password",
        showPassword: true,
        maxlength: "32",
    }, ...__VLS_functionalComponentArgsRest(__VLS_130));
    // @ts-ignore
    [recoverForm,];
    var __VLS_126;
    let __VLS_134;
    /** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
    elFormItem;
    // @ts-ignore
    const __VLS_135 = __VLS_asFunctionalComponent1(__VLS_134, new __VLS_134({
        label: "重复新密码",
    }));
    const __VLS_136 = __VLS_135({
        label: "重复新密码",
    }, ...__VLS_functionalComponentArgsRest(__VLS_135));
    const { default: __VLS_139 } = __VLS_137.slots;
    let __VLS_140;
    /** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
    elInput;
    // @ts-ignore
    const __VLS_141 = __VLS_asFunctionalComponent1(__VLS_140, new __VLS_140({
        modelValue: (__VLS_ctx.recoverForm.confirmNewPassword),
        type: "password",
        showPassword: true,
        maxlength: "32",
    }));
    const __VLS_142 = __VLS_141({
        modelValue: (__VLS_ctx.recoverForm.confirmNewPassword),
        type: "password",
        showPassword: true,
        maxlength: "32",
    }, ...__VLS_functionalComponentArgsRest(__VLS_141));
    // @ts-ignore
    [recoverForm,];
    var __VLS_137;
    let __VLS_145;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_146 = __VLS_asFunctionalComponent1(__VLS_145, new __VLS_145({
        ...{ 'onClick': {} },
        type: "primary",
        ...{ class: "submit" },
    }));
    const __VLS_147 = __VLS_146({
        ...{ 'onClick': {} },
        type: "primary",
        ...{ class: "submit" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_146));
    let __VLS_150;
    const __VLS_151 = ({ click: {} },
        { onClick: (__VLS_ctx.submitRecover) });
    /** @type {__VLS_StyleScopedClasses['submit']} */ ;
    const { default: __VLS_152 } = __VLS_148.slots;
    // @ts-ignore
    [submitRecover,];
    var __VLS_148;
    var __VLS_149;
}
// @ts-ignore
[];
var __VLS_8;
// @ts-ignore
[];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
//# sourceMappingURL=AuthPage.vue.js.map