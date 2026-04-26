import { computed, onMounted, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import { useTransactionStore } from '../../stores/transaction.store';
import { useCategoryStore } from '../../stores/category.store';
const router = useRouter();
const store = useTransactionStore();
const categoryStore = useCategoryStore();
const swipeOffset = ref({});
const dragState = ref({
    id: '',
    startX: 0,
    startY: 0,
    mode: 'pending',
});
const monthOptions = ['2026-04', '2026-03', '2026-02'];
const searchKeyword = computed({
    get: () => store.searchKeyword,
    set: (value) => store.setSearchKeyword(value),
});
const hasSearchFilter = computed(() => Boolean(store.searchKeyword.trim()));
const displayMonth = computed(() => store.monthKey.replace('-', '年') + '月');
onMounted(() => {
    store.bootstrap();
    categoryStore.bootstrap();
});
function onMonthChange(month) {
    store.loadMonth(month);
}
function formatTime(iso) {
    return iso.replace('T', ' ').slice(5, 16).replace('-', '/');
}
function categoryName(id) {
    return categoryStore.all.find((c) => c.id === id)?.name ?? id;
}
const recentList = computed(() => {
    if (!store.searchKeyword.trim())
        return store.recent;
    const keyword = store.searchKeyword.trim().toLowerCase();
    const source = store.allItems;
    return source.filter((item) => {
        const note = (item.note ?? '').toLowerCase();
        const cat = categoryName(item.categoryId).toLowerCase();
        return note.includes(keyword) || cat.includes(keyword);
    });
});
const visibleRecentList = computed(() => recentList.value.slice(0, 8));
function subLabel(item) {
    return item.type === 'income' ? '收入' : categoryName(item.categoryId);
}
async function openSearch() {
    ElMessageBox.prompt('搜索备注或分类', '查找历史账单', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPlaceholder: '关键词',
        inputValue: searchKeyword.value,
    })
        .then(({ value }) => {
        searchKeyword.value = value?.trim() ?? '';
    })
        .catch(() => { });
}
function clearSearchFilter() {
    searchKeyword.value = '';
}
function goAllDetails() {
    void router.push('/transactions');
}
function closeAllSwipe() {
    swipeOffset.value = {};
}
function onPointerDown(id, event) {
    dragState.value = {
        id,
        startX: event.clientX,
        startY: event.clientY,
        mode: 'pending',
    };
    const next = { ...swipeOffset.value };
    Object.keys(next).forEach((key) => {
        if (key !== id)
            next[key] = 0;
    });
    swipeOffset.value = next;
}
function onPointerMove(id, event) {
    if (dragState.value.id !== id)
        return;
    const deltaX = dragState.value.startX - event.clientX;
    const deltaY = Math.abs(dragState.value.startY - event.clientY);
    if (dragState.value.mode === 'pending') {
        if (Math.abs(deltaX) <= 4 && deltaY <= 4)
            return;
        dragState.value.mode = Math.abs(deltaX) > deltaY ? 'horizontal' : 'vertical';
    }
    if (dragState.value.mode !== 'horizontal')
        return;
    event.preventDefault();
    const max = 84;
    const delta = deltaX;
    const offset = Math.max(0, Math.min(max, delta));
    swipeOffset.value = { ...swipeOffset.value, [id]: offset };
}
function onPointerUp(id) {
    if (dragState.value.id !== id)
        return;
    if (dragState.value.mode !== 'horizontal') {
        dragState.value = { id: '', startX: 0, startY: 0, mode: 'pending' };
        return;
    }
    const current = swipeOffset.value[id] ?? 0;
    swipeOffset.value = { ...swipeOffset.value, [id]: current >= 24 ? 84 : 0 };
    dragState.value = { id: '', startX: 0, startY: 0, mode: 'pending' };
}
async function removeItem(id) {
    try {
        await ElMessageBox.confirm('删除后不可恢复，是否继续？', '删除账单', {
            confirmButtonText: '删除',
            cancelButtonText: '取消',
            type: 'warning',
        });
        await store.removeTransaction(id);
        const next = { ...swipeOffset.value };
        delete next[id];
        swipeOffset.value = next;
        ElMessage.success('已删除');
    }
    catch {
        // 用户取消
        closeAllSwipe();
    }
}
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['search-btn']} */ ;
/** @type {__VLS_StyleScopedClasses['hero-inner']} */ ;
/** @type {__VLS_StyleScopedClasses['hero-bottom']} */ ;
/** @type {__VLS_StyleScopedClasses['hero-bottom']} */ ;
/** @type {__VLS_StyleScopedClasses['row']} */ ;
/** @type {__VLS_StyleScopedClasses['left']} */ ;
/** @type {__VLS_StyleScopedClasses['left']} */ ;
/** @type {__VLS_StyleScopedClasses['amount']} */ ;
/** @type {__VLS_StyleScopedClasses['amount']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "home-page" },
});
/** @type {__VLS_StyleScopedClasses['home-page']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
    ...{ class: "top-wrap" },
});
/** @type {__VLS_StyleScopedClasses['top-wrap']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.header, __VLS_intrinsics.header)({
    ...{ class: "home-header page-wrap" },
});
/** @type {__VLS_StyleScopedClasses['home-header']} */ ;
/** @type {__VLS_StyleScopedClasses['page-wrap']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ class: "back-btn" },
    type: "button",
});
/** @type {__VLS_StyleScopedClasses['back-btn']} */ ;
let __VLS_0;
/** @ts-ignore @type {typeof __VLS_components.elDropdown | typeof __VLS_components.ElDropdown | typeof __VLS_components.elDropdown | typeof __VLS_components.ElDropdown} */
elDropdown;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({
    ...{ 'onCommand': {} },
    trigger: "click",
}));
const __VLS_2 = __VLS_1({
    ...{ 'onCommand': {} },
    trigger: "click",
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
let __VLS_5;
const __VLS_6 = ({ command: {} },
    { onCommand: (__VLS_ctx.onMonthChange) });
const { default: __VLS_7 } = __VLS_3.slots;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
    ...{ class: "month-label" },
});
/** @type {__VLS_StyleScopedClasses['month-label']} */ ;
(__VLS_ctx.displayMonth);
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
    ...{ class: "caret" },
});
/** @type {__VLS_StyleScopedClasses['caret']} */ ;
{
    const { dropdown: __VLS_8 } = __VLS_3.slots;
    let __VLS_9;
    /** @ts-ignore @type {typeof __VLS_components.elDropdownMenu | typeof __VLS_components.ElDropdownMenu | typeof __VLS_components.elDropdownMenu | typeof __VLS_components.ElDropdownMenu} */
    elDropdownMenu;
    // @ts-ignore
    const __VLS_10 = __VLS_asFunctionalComponent1(__VLS_9, new __VLS_9({}));
    const __VLS_11 = __VLS_10({}, ...__VLS_functionalComponentArgsRest(__VLS_10));
    const { default: __VLS_14 } = __VLS_12.slots;
    for (const [m] of __VLS_vFor((__VLS_ctx.monthOptions))) {
        let __VLS_15;
        /** @ts-ignore @type {typeof __VLS_components.elDropdownItem | typeof __VLS_components.ElDropdownItem | typeof __VLS_components.elDropdownItem | typeof __VLS_components.ElDropdownItem} */
        elDropdownItem;
        // @ts-ignore
        const __VLS_16 = __VLS_asFunctionalComponent1(__VLS_15, new __VLS_15({
            key: (m),
            command: (m),
        }));
        const __VLS_17 = __VLS_16({
            key: (m),
            command: (m),
        }, ...__VLS_functionalComponentArgsRest(__VLS_16));
        const { default: __VLS_20 } = __VLS_18.slots;
        (m);
        // @ts-ignore
        [onMonthChange, displayMonth, monthOptions,];
        var __VLS_18;
        // @ts-ignore
        [];
    }
    // @ts-ignore
    [];
    var __VLS_12;
    // @ts-ignore
    [];
}
// @ts-ignore
[];
var __VLS_3;
var __VLS_4;
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.openSearch) },
    type: "button",
    ...{ class: "search-btn" },
});
/** @type {__VLS_StyleScopedClasses['search-btn']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
    ...{ class: "hero-card" },
});
/** @type {__VLS_StyleScopedClasses['hero-card']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "page-wrap hero-inner" },
});
/** @type {__VLS_StyleScopedClasses['page-wrap']} */ ;
/** @type {__VLS_StyleScopedClasses['hero-inner']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
    ...{ class: "hero-title" },
});
/** @type {__VLS_StyleScopedClasses['hero-title']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({});
(__VLS_ctx.store.monthSummary.expense.toFixed(2));
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "hero-bottom" },
});
/** @type {__VLS_StyleScopedClasses['hero-bottom']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.br)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.b, __VLS_intrinsics.b)({});
(__VLS_ctx.store.monthSummary.income.toFixed(2));
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.br)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.b, __VLS_intrinsics.b)({
    ...{ class: "balance" },
});
/** @type {__VLS_StyleScopedClasses['balance']} */ ;
(__VLS_ctx.store.monthSummary.balance.toFixed(2));
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "content-wrap" },
});
/** @type {__VLS_StyleScopedClasses['content-wrap']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
    ...{ class: "recent page-wrap" },
});
/** @type {__VLS_StyleScopedClasses['recent']} */ ;
/** @type {__VLS_StyleScopedClasses['page-wrap']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "recent-head" },
});
/** @type {__VLS_StyleScopedClasses['recent-head']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({
    ...{ class: "section-title" },
});
/** @type {__VLS_StyleScopedClasses['section-title']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.goAllDetails) },
    type: "button",
    ...{ class: "recent-more" },
});
/** @type {__VLS_StyleScopedClasses['recent-more']} */ ;
if (__VLS_ctx.hasSearchFilter) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "filter-state-bar" },
    });
    /** @type {__VLS_StyleScopedClasses['filter-state-bar']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "filter-tags" },
    });
    /** @type {__VLS_StyleScopedClasses['filter-tags']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "filter-tag" },
    });
    /** @type {__VLS_StyleScopedClasses['filter-tag']} */ ;
    (__VLS_ctx.store.searchKeyword);
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (__VLS_ctx.clearSearchFilter) },
        type: "button",
        ...{ class: "tag-close" },
    });
    /** @type {__VLS_StyleScopedClasses['tag-close']} */ ;
    let __VLS_21;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_22 = __VLS_asFunctionalComponent1(__VLS_21, new __VLS_21({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }));
    const __VLS_23 = __VLS_22({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_22));
    let __VLS_26;
    const __VLS_27 = ({ click: {} },
        { onClick: (__VLS_ctx.clearSearchFilter) });
    const { default: __VLS_28 } = __VLS_24.slots;
    // @ts-ignore
    [openSearch, store, store, store, store, goAllDetails, hasSearchFilter, clearSearchFilter, clearSearchFilter,];
    var __VLS_24;
    var __VLS_25;
}
if (!__VLS_ctx.recentList.length) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "empty" },
    });
    /** @type {__VLS_StyleScopedClasses['empty']} */ ;
    (__VLS_ctx.store.searchKeyword ? '未找到相关账单' : '暂无交易，点击底部「记一笔」开始。');
}
for (const [item] of __VLS_vFor((__VLS_ctx.visibleRecentList))) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onPointerdown: (...[$event]) => {
                __VLS_ctx.onPointerDown(item.id, $event);
                // @ts-ignore
                [store, recentList, visibleRecentList, onPointerDown,];
            } },
        ...{ onPointermove: (...[$event]) => {
                __VLS_ctx.onPointerMove(item.id, $event);
                // @ts-ignore
                [onPointerMove,];
            } },
        ...{ onPointerup: (...[$event]) => {
                __VLS_ctx.onPointerUp(item.id);
                // @ts-ignore
                [onPointerUp,];
            } },
        ...{ onPointercancel: (...[$event]) => {
                __VLS_ctx.onPointerUp(item.id);
                // @ts-ignore
                [onPointerUp,];
            } },
        key: (item.id),
        ...{ class: "swipe-wrap" },
    });
    /** @type {__VLS_StyleScopedClasses['swipe-wrap']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "swipe-actions" },
    });
    /** @type {__VLS_StyleScopedClasses['swipe-actions']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.removeItem(item.id);
                // @ts-ignore
                [removeItem,];
            } },
        type: "button",
        ...{ class: "delete-btn" },
    });
    /** @type {__VLS_StyleScopedClasses['delete-btn']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "row swipe-content" },
        ...{ style: ({ transform: `translateX(-${__VLS_ctx.swipeOffset[item.id] ?? 0}px)` }) },
    });
    /** @type {__VLS_StyleScopedClasses['row']} */ ;
    /** @type {__VLS_StyleScopedClasses['swipe-content']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "left" },
    });
    /** @type {__VLS_StyleScopedClasses['left']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "dot" },
    });
    /** @type {__VLS_StyleScopedClasses['dot']} */ ;
    (item.type === 'income' ? '收' : '支');
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
    (item.note || __VLS_ctx.categoryName(item.categoryId));
    __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
    (__VLS_ctx.subLabel(item));
    (__VLS_ctx.formatTime(item.happenedAt));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: (['amount', item.type]) },
    });
    /** @type {__VLS_StyleScopedClasses['amount']} */ ;
    (item.type === 'income' ? '+' : '-');
    (item.amount.toFixed(2));
    // @ts-ignore
    [swipeOffset, categoryName, subLabel, formatTime,];
}
// @ts-ignore
[];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
//# sourceMappingURL=HomePage.vue.js.map