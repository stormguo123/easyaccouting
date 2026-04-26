import { computed, onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { useCategoryStore } from '../../stores/category.store';
const categoryStore = useCategoryStore();
const q = ref('');
const activeType = ref('expense');
const editorVisible = ref(false);
const editorType = ref('expense');
const editorParentId = ref('');
const editorName = ref('');
const editorIcon = ref('');
const editorColor = ref('');
const editingId = ref('');
const typeOptions = [
    { label: '支出分类', value: 'expense' },
    { label: '收入分类', value: 'income' },
];
const parentOptions = computed(() => categoryStore.all
    .filter((c) => c.type === editorType.value && !c.parentId)
    .sort((a, b) => a.sort - b.sort));
const filtered = computed(() => {
    const s = q.value.trim();
    const list = categoryStore.all
        .filter((c) => c.type === activeType.value)
        .sort((a, b) => a.sort - b.sort);
    if (!s)
        return sortTree(list);
    return sortTree(list).filter((c) => c.name.includes(s));
});
function sortTree(list) {
    const parents = list.filter((c) => !c.parentId).sort((a, b) => a.sort - b.sort);
    const result = [];
    parents.forEach((p) => {
        result.push(p);
        const children = list
            .filter((c) => c.parentId === p.id)
            .sort((a, b) => a.sort - b.sort);
        result.push(...children);
    });
    return result;
}
function openCreate() {
    editingId.value = '';
    editorType.value = activeType.value;
    editorParentId.value = '';
    editorName.value = '';
    editorIcon.value = '';
    editorColor.value = '';
    editorVisible.value = true;
}
function edit(c) {
    editingId.value = c.id;
    editorType.value = c.type;
    editorParentId.value = c.parentId ?? '';
    editorName.value = c.name;
    editorIcon.value = c.icon ?? '';
    editorColor.value = c.color ?? '';
    editorVisible.value = true;
}
async function submitEditor() {
    const name = editorName.value.trim();
    if (!name) {
        ElMessage.warning('请输入分类名称');
        return;
    }
    if (editingId.value) {
        await categoryStore.updateCategoryMeta(editingId.value, {
            name,
            icon: editorIcon.value.trim() || undefined,
            color: editorColor.value || undefined,
        });
        ElMessage.success('分类已更新');
    }
    else {
        await categoryStore.addCategory({
            type: editorType.value,
            name,
            parentId: editorParentId.value || undefined,
            icon: editorIcon.value.trim() || undefined,
            color: editorColor.value || undefined,
        });
        ElMessage.success('分类已新增');
    }
    editorVisible.value = false;
}
async function toggle(id) {
    await categoryStore.toggleCategoryEnabled(id);
}
function parentName(id) {
    return categoryStore.all.find((c) => c.id === id)?.name ?? id;
}
async function move(id, direction) {
    await categoryStore.moveCategory(id, direction);
}
onMounted(async () => {
    await categoryStore.bootstrap();
});
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['cat-row']} */ ;
/** @type {__VLS_StyleScopedClasses['meta']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "page-wrap" },
});
/** @type {__VLS_StyleScopedClasses['page-wrap']} */ ;
let __VLS_0;
/** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
elInput;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({
    modelValue: (__VLS_ctx.q),
    clearable: true,
    placeholder: "搜索分类",
    ...{ class: "search" },
}));
const __VLS_2 = __VLS_1({
    modelValue: (__VLS_ctx.q),
    clearable: true,
    placeholder: "搜索分类",
    ...{ class: "search" },
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
/** @type {__VLS_StyleScopedClasses['search']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "toolbar" },
});
/** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
let __VLS_5;
/** @ts-ignore @type {typeof __VLS_components.elSegmented | typeof __VLS_components.ElSegmented} */
elSegmented;
// @ts-ignore
const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new __VLS_5({
    modelValue: (__VLS_ctx.activeType),
    options: (__VLS_ctx.typeOptions),
}));
const __VLS_7 = __VLS_6({
    modelValue: (__VLS_ctx.activeType),
    options: (__VLS_ctx.typeOptions),
}, ...__VLS_functionalComponentArgsRest(__VLS_6));
let __VLS_10;
/** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
elButton;
// @ts-ignore
const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new __VLS_10({
    ...{ 'onClick': {} },
    type: "primary",
}));
const __VLS_12 = __VLS_11({
    ...{ 'onClick': {} },
    type: "primary",
}, ...__VLS_functionalComponentArgsRest(__VLS_11));
let __VLS_15;
const __VLS_16 = ({ click: {} },
    { onClick: (__VLS_ctx.openCreate) });
const { default: __VLS_17 } = __VLS_13.slots;
// @ts-ignore
[q, activeType, typeOptions, openCreate,];
var __VLS_13;
var __VLS_14;
for (const [c] of __VLS_vFor((__VLS_ctx.filtered))) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        key: (c.id),
        ...{ class: "cat-row" },
        ...{ class: ({ child: !!c.parentId }) },
    });
    /** @type {__VLS_StyleScopedClasses['cat-row']} */ ;
    /** @type {__VLS_StyleScopedClasses['child']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "ico" },
        ...{ style: ({ background: c.color || 'var(--primary-soft)', color: c.color ? '#fff' : 'var(--primary)' }) },
    });
    /** @type {__VLS_StyleScopedClasses['ico']} */ ;
    (c.icon || c.name.slice(0, 1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "meta" },
    });
    /** @type {__VLS_StyleScopedClasses['meta']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "name" },
    });
    /** @type {__VLS_StyleScopedClasses['name']} */ ;
    (c.name);
    __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
    (c.parentId ? `子分类 · 父级：${__VLS_ctx.parentName(c.parentId)}` : '一级分类');
    (c.enabled ? '已启用' : '已禁用');
    let __VLS_18;
    /** @ts-ignore @type {typeof __VLS_components.elSpace | typeof __VLS_components.ElSpace | typeof __VLS_components.elSpace | typeof __VLS_components.ElSpace} */
    elSpace;
    // @ts-ignore
    const __VLS_19 = __VLS_asFunctionalComponent1(__VLS_18, new __VLS_18({}));
    const __VLS_20 = __VLS_19({}, ...__VLS_functionalComponentArgsRest(__VLS_19));
    const { default: __VLS_23 } = __VLS_21.slots;
    let __VLS_24;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_25 = __VLS_asFunctionalComponent1(__VLS_24, new __VLS_24({
        ...{ 'onClick': {} },
        link: true,
    }));
    const __VLS_26 = __VLS_25({
        ...{ 'onClick': {} },
        link: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_25));
    let __VLS_29;
    const __VLS_30 = ({ click: {} },
        { onClick: (...[$event]) => {
                __VLS_ctx.move(c.id, 'up');
                // @ts-ignore
                [filtered, parentName, move,];
            } });
    const { default: __VLS_31 } = __VLS_27.slots;
    // @ts-ignore
    [];
    var __VLS_27;
    var __VLS_28;
    let __VLS_32;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_33 = __VLS_asFunctionalComponent1(__VLS_32, new __VLS_32({
        ...{ 'onClick': {} },
        link: true,
    }));
    const __VLS_34 = __VLS_33({
        ...{ 'onClick': {} },
        link: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_33));
    let __VLS_37;
    const __VLS_38 = ({ click: {} },
        { onClick: (...[$event]) => {
                __VLS_ctx.move(c.id, 'down');
                // @ts-ignore
                [move,];
            } });
    const { default: __VLS_39 } = __VLS_35.slots;
    // @ts-ignore
    [];
    var __VLS_35;
    var __VLS_36;
    let __VLS_40;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_41 = __VLS_asFunctionalComponent1(__VLS_40, new __VLS_40({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }));
    const __VLS_42 = __VLS_41({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_41));
    let __VLS_45;
    const __VLS_46 = ({ click: {} },
        { onClick: (...[$event]) => {
                __VLS_ctx.edit(c);
                // @ts-ignore
                [edit,];
            } });
    const { default: __VLS_47 } = __VLS_43.slots;
    // @ts-ignore
    [];
    var __VLS_43;
    var __VLS_44;
    let __VLS_48;
    /** @ts-ignore @type {typeof __VLS_components.elSwitch | typeof __VLS_components.ElSwitch} */
    elSwitch;
    // @ts-ignore
    const __VLS_49 = __VLS_asFunctionalComponent1(__VLS_48, new __VLS_48({
        ...{ 'onChange': {} },
        modelValue: (c.enabled),
    }));
    const __VLS_50 = __VLS_49({
        ...{ 'onChange': {} },
        modelValue: (c.enabled),
    }, ...__VLS_functionalComponentArgsRest(__VLS_49));
    let __VLS_53;
    const __VLS_54 = ({ change: {} },
        { onChange: (...[$event]) => {
                __VLS_ctx.toggle(c.id);
                // @ts-ignore
                [toggle,];
            } });
    var __VLS_51;
    var __VLS_52;
    // @ts-ignore
    [];
    var __VLS_21;
    // @ts-ignore
    [];
}
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
    ...{ class: "hint" },
});
/** @type {__VLS_StyleScopedClasses['hint']} */ ;
let __VLS_55;
/** @ts-ignore @type {typeof __VLS_components.elDialog | typeof __VLS_components.ElDialog | typeof __VLS_components.elDialog | typeof __VLS_components.ElDialog} */
elDialog;
// @ts-ignore
const __VLS_56 = __VLS_asFunctionalComponent1(__VLS_55, new __VLS_55({
    modelValue: (__VLS_ctx.editorVisible),
    title: (__VLS_ctx.editingId ? '编辑分类' : '新增分类'),
    width: "90%",
}));
const __VLS_57 = __VLS_56({
    modelValue: (__VLS_ctx.editorVisible),
    title: (__VLS_ctx.editingId ? '编辑分类' : '新增分类'),
    width: "90%",
}, ...__VLS_functionalComponentArgsRest(__VLS_56));
const { default: __VLS_60 } = __VLS_58.slots;
let __VLS_61;
/** @ts-ignore @type {typeof __VLS_components.elForm | typeof __VLS_components.ElForm | typeof __VLS_components.elForm | typeof __VLS_components.ElForm} */
elForm;
// @ts-ignore
const __VLS_62 = __VLS_asFunctionalComponent1(__VLS_61, new __VLS_61({
    labelWidth: "72px",
}));
const __VLS_63 = __VLS_62({
    labelWidth: "72px",
}, ...__VLS_functionalComponentArgsRest(__VLS_62));
const { default: __VLS_66 } = __VLS_64.slots;
let __VLS_67;
/** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
elFormItem;
// @ts-ignore
const __VLS_68 = __VLS_asFunctionalComponent1(__VLS_67, new __VLS_67({
    label: "类型",
}));
const __VLS_69 = __VLS_68({
    label: "类型",
}, ...__VLS_functionalComponentArgsRest(__VLS_68));
const { default: __VLS_72 } = __VLS_70.slots;
let __VLS_73;
/** @ts-ignore @type {typeof __VLS_components.elSegmented | typeof __VLS_components.ElSegmented} */
elSegmented;
// @ts-ignore
const __VLS_74 = __VLS_asFunctionalComponent1(__VLS_73, new __VLS_73({
    modelValue: (__VLS_ctx.editorType),
    options: (__VLS_ctx.typeOptions),
}));
const __VLS_75 = __VLS_74({
    modelValue: (__VLS_ctx.editorType),
    options: (__VLS_ctx.typeOptions),
}, ...__VLS_functionalComponentArgsRest(__VLS_74));
// @ts-ignore
[typeOptions, editorVisible, editingId, editorType,];
var __VLS_70;
if (!__VLS_ctx.editingId) {
    let __VLS_78;
    /** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
    elFormItem;
    // @ts-ignore
    const __VLS_79 = __VLS_asFunctionalComponent1(__VLS_78, new __VLS_78({
        label: "父分类",
    }));
    const __VLS_80 = __VLS_79({
        label: "父分类",
    }, ...__VLS_functionalComponentArgsRest(__VLS_79));
    const { default: __VLS_83 } = __VLS_81.slots;
    let __VLS_84;
    /** @ts-ignore @type {typeof __VLS_components.elSelect | typeof __VLS_components.ElSelect | typeof __VLS_components.elSelect | typeof __VLS_components.ElSelect} */
    elSelect;
    // @ts-ignore
    const __VLS_85 = __VLS_asFunctionalComponent1(__VLS_84, new __VLS_84({
        modelValue: (__VLS_ctx.editorParentId),
        clearable: true,
        placeholder: "不选则为一级分类",
    }));
    const __VLS_86 = __VLS_85({
        modelValue: (__VLS_ctx.editorParentId),
        clearable: true,
        placeholder: "不选则为一级分类",
    }, ...__VLS_functionalComponentArgsRest(__VLS_85));
    const { default: __VLS_89 } = __VLS_87.slots;
    for (const [p] of __VLS_vFor((__VLS_ctx.parentOptions))) {
        let __VLS_90;
        /** @ts-ignore @type {typeof __VLS_components.elOption | typeof __VLS_components.ElOption} */
        elOption;
        // @ts-ignore
        const __VLS_91 = __VLS_asFunctionalComponent1(__VLS_90, new __VLS_90({
            key: (p.id),
            label: (p.name),
            value: (p.id),
        }));
        const __VLS_92 = __VLS_91({
            key: (p.id),
            label: (p.name),
            value: (p.id),
        }, ...__VLS_functionalComponentArgsRest(__VLS_91));
        // @ts-ignore
        [editingId, editorParentId, parentOptions,];
    }
    // @ts-ignore
    [];
    var __VLS_87;
    // @ts-ignore
    [];
    var __VLS_81;
}
let __VLS_95;
/** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
elFormItem;
// @ts-ignore
const __VLS_96 = __VLS_asFunctionalComponent1(__VLS_95, new __VLS_95({
    label: "名称",
}));
const __VLS_97 = __VLS_96({
    label: "名称",
}, ...__VLS_functionalComponentArgsRest(__VLS_96));
const { default: __VLS_100 } = __VLS_98.slots;
let __VLS_101;
/** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
elInput;
// @ts-ignore
const __VLS_102 = __VLS_asFunctionalComponent1(__VLS_101, new __VLS_101({
    modelValue: (__VLS_ctx.editorName),
    maxlength: "10",
    showWordLimit: true,
}));
const __VLS_103 = __VLS_102({
    modelValue: (__VLS_ctx.editorName),
    maxlength: "10",
    showWordLimit: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_102));
// @ts-ignore
[editorName,];
var __VLS_98;
let __VLS_106;
/** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
elFormItem;
// @ts-ignore
const __VLS_107 = __VLS_asFunctionalComponent1(__VLS_106, new __VLS_106({
    label: "图标",
}));
const __VLS_108 = __VLS_107({
    label: "图标",
}, ...__VLS_functionalComponentArgsRest(__VLS_107));
const { default: __VLS_111 } = __VLS_109.slots;
let __VLS_112;
/** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
elInput;
// @ts-ignore
const __VLS_113 = __VLS_asFunctionalComponent1(__VLS_112, new __VLS_112({
    modelValue: (__VLS_ctx.editorIcon),
    maxlength: "2",
    placeholder: "如：餐、💰、A",
}));
const __VLS_114 = __VLS_113({
    modelValue: (__VLS_ctx.editorIcon),
    maxlength: "2",
    placeholder: "如：餐、💰、A",
}, ...__VLS_functionalComponentArgsRest(__VLS_113));
// @ts-ignore
[editorIcon,];
var __VLS_109;
let __VLS_117;
/** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
elFormItem;
// @ts-ignore
const __VLS_118 = __VLS_asFunctionalComponent1(__VLS_117, new __VLS_117({
    label: "颜色",
}));
const __VLS_119 = __VLS_118({
    label: "颜色",
}, ...__VLS_functionalComponentArgsRest(__VLS_118));
const { default: __VLS_122 } = __VLS_120.slots;
let __VLS_123;
/** @ts-ignore @type {typeof __VLS_components.elColorPicker | typeof __VLS_components.ElColorPicker} */
elColorPicker;
// @ts-ignore
const __VLS_124 = __VLS_asFunctionalComponent1(__VLS_123, new __VLS_123({
    modelValue: (__VLS_ctx.editorColor),
}));
const __VLS_125 = __VLS_124({
    modelValue: (__VLS_ctx.editorColor),
}, ...__VLS_functionalComponentArgsRest(__VLS_124));
// @ts-ignore
[editorColor,];
var __VLS_120;
// @ts-ignore
[];
var __VLS_64;
{
    const { footer: __VLS_128 } = __VLS_58.slots;
    let __VLS_129;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_130 = __VLS_asFunctionalComponent1(__VLS_129, new __VLS_129({
        ...{ 'onClick': {} },
    }));
    const __VLS_131 = __VLS_130({
        ...{ 'onClick': {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_130));
    let __VLS_134;
    const __VLS_135 = ({ click: {} },
        { onClick: (...[$event]) => {
                __VLS_ctx.editorVisible = false;
                // @ts-ignore
                [editorVisible,];
            } });
    const { default: __VLS_136 } = __VLS_132.slots;
    // @ts-ignore
    [];
    var __VLS_132;
    var __VLS_133;
    let __VLS_137;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_138 = __VLS_asFunctionalComponent1(__VLS_137, new __VLS_137({
        ...{ 'onClick': {} },
        type: "primary",
    }));
    const __VLS_139 = __VLS_138({
        ...{ 'onClick': {} },
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_138));
    let __VLS_142;
    const __VLS_143 = ({ click: {} },
        { onClick: (__VLS_ctx.submitEditor) });
    const { default: __VLS_144 } = __VLS_140.slots;
    // @ts-ignore
    [submitEditor,];
    var __VLS_140;
    var __VLS_141;
    // @ts-ignore
    [];
}
// @ts-ignore
[];
var __VLS_58;
// @ts-ignore
[];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
//# sourceMappingURL=CategoryPage.vue.js.map