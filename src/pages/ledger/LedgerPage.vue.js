import { computed, onMounted, reactive, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { useRouter } from 'vue-router';
import { useTransactionStore } from '../../stores/transaction.store';
import { useCategoryStore } from '../../stores/category.store';
import { useAccountStore } from '../../stores/account.store';
const router = useRouter();
const store = useTransactionStore();
const categoryStore = useCategoryStore();
const accountStore = useAccountStore();
const saving = ref(false);
const noteVisible = ref(false);
const padBuffer = ref('');
const categories = ref([]);
const form = reactive({
    type: 'expense',
    categoryId: '',
    accountId: '',
    happenedAt: new Date().toISOString(),
    note: '',
});
const typeOptions = [
    { label: '支出', value: 'expense' },
    { label: '收入', value: 'income' },
];
const padKeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'];
const displayAmount = computed(() => {
    if (!padBuffer.value)
        return '0.00';
    const n = Number(padBuffer.value);
    if (Number.isNaN(n))
        return '0.00';
    return n.toFixed(2);
});
function onPad(k) {
    if (k === 'del') {
        padBuffer.value = padBuffer.value.slice(0, -1);
        return;
    }
    if (k === '.') {
        if (padBuffer.value.includes('.'))
            return;
        padBuffer.value = padBuffer.value.length ? padBuffer.value + '.' : '0.';
        return;
    }
    if (padBuffer.value === '0' && k !== '.') {
        padBuffer.value = k;
    }
    else {
        padBuffer.value += k;
    }
    const parts = padBuffer.value.split('.');
    if (parts[1] && parts[1].length > 2) {
        padBuffer.value = `${parts[0]}.${parts[1].slice(0, 2)}`;
    }
}
function selectCategory(id) {
    form.categoryId = id;
}
async function reloadCategories() {
    categories.value = await categoryStore.loadByType(form.type);
    if (!categories.value.some((c) => c.id === form.categoryId)) {
        form.categoryId = categories.value[0]?.id ?? '';
    }
}
watch(() => form.type, async () => {
    await reloadCategories();
});
onMounted(async () => {
    await Promise.all([categoryStore.bootstrap(), accountStore.bootstrap()]);
    form.accountId = accountStore.enabledAccounts[0]?.id ?? '';
    await reloadCategories();
});
async function save() {
    const amount = Number(padBuffer.value || '0');
    if (amount <= 0) {
        ElMessage.warning('请输入金额');
        return;
    }
    if (!form.categoryId) {
        ElMessage.warning('请选择分类');
        return;
    }
    saving.value = true;
    try {
        await store.addTransaction({
            type: form.type,
            amount,
            categoryId: form.categoryId,
            accountId: form.accountId || undefined,
            happenedAt: form.happenedAt,
            note: form.note,
        });
        ElMessage.success('已保存');
        padBuffer.value = '';
        form.note = '';
        router.push('/home');
    }
    finally {
        saving.value = false;
    }
}
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['cat-item']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "page-wrap ledger" },
});
/** @type {__VLS_StyleScopedClasses['page-wrap']} */ ;
/** @type {__VLS_StyleScopedClasses['ledger']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "amount-bar" },
});
/** @type {__VLS_StyleScopedClasses['amount-bar']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "amount-tools" },
});
/** @type {__VLS_StyleScopedClasses['amount-tools']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.noteVisible = true;
            // @ts-ignore
            [noteVisible,];
        } },
    type: "button",
    ...{ class: "tool" },
});
/** @type {__VLS_StyleScopedClasses['tool']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "amount-display" },
});
/** @type {__VLS_StyleScopedClasses['amount-display']} */ ;
(__VLS_ctx.displayAmount);
let __VLS_0;
/** @ts-ignore @type {typeof __VLS_components.elSelect | typeof __VLS_components.ElSelect | typeof __VLS_components.elSelect | typeof __VLS_components.ElSelect} */
elSelect;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({
    modelValue: (__VLS_ctx.form.accountId),
    ...{ class: "account-select" },
    placeholder: "选择账户",
}));
const __VLS_2 = __VLS_1({
    modelValue: (__VLS_ctx.form.accountId),
    ...{ class: "account-select" },
    placeholder: "选择账户",
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
/** @type {__VLS_StyleScopedClasses['account-select']} */ ;
const { default: __VLS_5 } = __VLS_3.slots;
for (const [acc] of __VLS_vFor((__VLS_ctx.accountStore.enabledAccounts))) {
    let __VLS_6;
    /** @ts-ignore @type {typeof __VLS_components.elOption | typeof __VLS_components.ElOption} */
    elOption;
    // @ts-ignore
    const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new __VLS_6({
        key: (acc.id),
        label: (acc.name),
        value: (acc.id),
    }));
    const __VLS_8 = __VLS_7({
        key: (acc.id),
        label: (acc.name),
        value: (acc.id),
    }, ...__VLS_functionalComponentArgsRest(__VLS_7));
    // @ts-ignore
    [displayAmount, form, accountStore,];
}
// @ts-ignore
[];
var __VLS_3;
let __VLS_11;
/** @ts-ignore @type {typeof __VLS_components.elSegmented | typeof __VLS_components.ElSegmented} */
elSegmented;
// @ts-ignore
const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new __VLS_11({
    modelValue: (__VLS_ctx.form.type),
    options: (__VLS_ctx.typeOptions),
    block: true,
    ...{ class: "type-tabs" },
}));
const __VLS_13 = __VLS_12({
    modelValue: (__VLS_ctx.form.type),
    options: (__VLS_ctx.typeOptions),
    block: true,
    ...{ class: "type-tabs" },
}, ...__VLS_functionalComponentArgsRest(__VLS_12));
/** @type {__VLS_StyleScopedClasses['type-tabs']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "cat-grid" },
});
/** @type {__VLS_StyleScopedClasses['cat-grid']} */ ;
for (const [c] of __VLS_vFor((__VLS_ctx.categories))) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.selectCategory(c.id);
                // @ts-ignore
                [form, typeOptions, categories, selectCategory,];
            } },
        key: (c.id),
        type: "button",
        ...{ class: "cat-item" },
        ...{ class: ({ selected: __VLS_ctx.form.categoryId === c.id }) },
    });
    /** @type {__VLS_StyleScopedClasses['cat-item']} */ ;
    /** @type {__VLS_StyleScopedClasses['selected']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "cat-ico" },
        ...{ style: ({ background: c.color || 'var(--primary-soft)', color: c.color ? '#fff' : 'var(--primary)' }) },
    });
    /** @type {__VLS_StyleScopedClasses['cat-ico']} */ ;
    (c.icon || c.name.slice(0, 1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "cat-name" },
    });
    /** @type {__VLS_StyleScopedClasses['cat-name']} */ ;
    (c.name);
    // @ts-ignore
    [form,];
}
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "pad" },
});
/** @type {__VLS_StyleScopedClasses['pad']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "pad-grid" },
});
/** @type {__VLS_StyleScopedClasses['pad-grid']} */ ;
for (const [k] of __VLS_vFor((__VLS_ctx.padKeys))) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.onPad(k);
                // @ts-ignore
                [padKeys, onPad,];
            } },
        key: (k),
        type: "button",
        ...{ class: "pad-key" },
    });
    /** @type {__VLS_StyleScopedClasses['pad-key']} */ ;
    (k === 'del' ? '删' : k);
    // @ts-ignore
    [];
}
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.save) },
    type: "button",
    ...{ class: "pad-key pad-save" },
    disabled: (__VLS_ctx.saving),
});
/** @type {__VLS_StyleScopedClasses['pad-key']} */ ;
/** @type {__VLS_StyleScopedClasses['pad-save']} */ ;
let __VLS_16;
/** @ts-ignore @type {typeof __VLS_components.elDialog | typeof __VLS_components.ElDialog | typeof __VLS_components.elDialog | typeof __VLS_components.ElDialog} */
elDialog;
// @ts-ignore
const __VLS_17 = __VLS_asFunctionalComponent1(__VLS_16, new __VLS_16({
    modelValue: (__VLS_ctx.noteVisible),
    title: "添加备注",
    width: "90%",
}));
const __VLS_18 = __VLS_17({
    modelValue: (__VLS_ctx.noteVisible),
    title: "添加备注",
    width: "90%",
}, ...__VLS_functionalComponentArgsRest(__VLS_17));
const { default: __VLS_21 } = __VLS_19.slots;
let __VLS_22;
/** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
elInput;
// @ts-ignore
const __VLS_23 = __VLS_asFunctionalComponent1(__VLS_22, new __VLS_22({
    modelValue: (__VLS_ctx.form.note),
    type: "textarea",
    rows: "3",
    placeholder: "备注",
}));
const __VLS_24 = __VLS_23({
    modelValue: (__VLS_ctx.form.note),
    type: "textarea",
    rows: "3",
    placeholder: "备注",
}, ...__VLS_functionalComponentArgsRest(__VLS_23));
{
    const { footer: __VLS_27 } = __VLS_19.slots;
    let __VLS_28;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_29 = __VLS_asFunctionalComponent1(__VLS_28, new __VLS_28({
        ...{ 'onClick': {} },
    }));
    const __VLS_30 = __VLS_29({
        ...{ 'onClick': {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_29));
    let __VLS_33;
    const __VLS_34 = ({ click: {} },
        { onClick: (...[$event]) => {
                __VLS_ctx.noteVisible = false;
                // @ts-ignore
                [noteVisible, noteVisible, form, save, saving,];
            } });
    const { default: __VLS_35 } = __VLS_31.slots;
    // @ts-ignore
    [];
    var __VLS_31;
    var __VLS_32;
    let __VLS_36;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_37 = __VLS_asFunctionalComponent1(__VLS_36, new __VLS_36({
        ...{ 'onClick': {} },
        type: "primary",
    }));
    const __VLS_38 = __VLS_37({
        ...{ 'onClick': {} },
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_37));
    let __VLS_41;
    const __VLS_42 = ({ click: {} },
        { onClick: (...[$event]) => {
                __VLS_ctx.noteVisible = false;
                // @ts-ignore
                [noteVisible,];
            } });
    const { default: __VLS_43 } = __VLS_39.slots;
    // @ts-ignore
    [];
    var __VLS_39;
    var __VLS_40;
    // @ts-ignore
    [];
}
// @ts-ignore
[];
var __VLS_19;
// @ts-ignore
[];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
//# sourceMappingURL=LedgerPage.vue.js.map