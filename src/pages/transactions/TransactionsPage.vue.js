import { computed, onMounted, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import { useTransactionStore } from '../../stores/transaction.store';
import { useCategoryStore } from '../../stores/category.store';
const router = useRouter();
const store = useTransactionStore();
const categoryStore = useCategoryStore();
const currentPage = ref(1);
const pageSize = 20;
onMounted(async () => {
    await Promise.all([store.bootstrap(), categoryStore.bootstrap()]);
});
const hasSearchFilter = computed(() => Boolean(store.searchKeyword.trim()));
const filteredList = computed(() => {
    if (!store.searchKeyword.trim())
        return store.allItems;
    const keyword = store.searchKeyword.trim().toLowerCase();
    return store.allItems.filter((item) => {
        const note = (item.note ?? '').toLowerCase();
        const cat = categoryName(item.categoryId).toLowerCase();
        return note.includes(keyword) || cat.includes(keyword);
    });
});
const pagedList = computed(() => {
    const start = (currentPage.value - 1) * pageSize;
    return filteredList.value.slice(start, start + pageSize);
});
const groupedPagedList = computed(() => {
    const groups = [];
    const map = new Map();
    for (const item of pagedList.value) {
        const dateKey = item.happenedAt.slice(0, 10);
        let group = map.get(dateKey);
        if (!group) {
            group = {
                dateKey,
                dateLabel: formatDate(dateKey),
                items: [],
                income: 0,
                expense: 0,
            };
            map.set(dateKey, group);
            groups.push(group);
        }
        group.items.push(item);
        if (item.type === 'income') {
            group.income += item.amount;
        }
        else {
            group.expense += item.amount;
        }
    }
    return groups;
});
watch(() => store.searchKeyword, () => {
    currentPage.value = 1;
});
function onPageChange(page) {
    currentPage.value = page;
}
function goBack() {
    router.back();
}
function formatTime(iso) {
    return iso.replace('T', ' ').slice(5, 16).replace('-', '/');
}
function formatDate(dateKey) {
    return dateKey.replace(/-/g, '/');
}
function categoryName(id) {
    return categoryStore.all.find((c) => c.id === id)?.name ?? id;
}
function subLabel(item) {
    return item.type === 'income' ? '收入' : categoryName(item.categoryId);
}
async function openSearch() {
    ElMessageBox.prompt('搜索备注或分类', '查找历史账单', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPlaceholder: '关键词',
        inputValue: store.searchKeyword,
    })
        .then(({ value }) => {
        store.setSearchKeyword(value?.trim() ?? '');
    })
        .catch(() => { });
}
function clearSearchFilter() {
    store.setSearchKeyword('');
}
async function removeItem(id) {
    try {
        await ElMessageBox.confirm('删除后不可恢复，是否继续？', '删除账单', {
            confirmButtonText: '删除',
            cancelButtonText: '取消',
            type: 'warning',
        });
        await store.removeTransaction(id);
        ElMessage.success('已删除');
    }
    catch {
        // 用户取消
    }
}
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['head']} */ ;
/** @type {__VLS_StyleScopedClasses['group-head']} */ ;
/** @type {__VLS_StyleScopedClasses['left']} */ ;
/** @type {__VLS_StyleScopedClasses['left']} */ ;
/** @type {__VLS_StyleScopedClasses['amount']} */ ;
/** @type {__VLS_StyleScopedClasses['amount']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "page-wrap transactions-page" },
});
/** @type {__VLS_StyleScopedClasses['page-wrap']} */ ;
/** @type {__VLS_StyleScopedClasses['transactions-page']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.header, __VLS_intrinsics.header)({
    ...{ class: "head" },
});
/** @type {__VLS_StyleScopedClasses['head']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.goBack) },
    type: "button",
    ...{ class: "back" },
});
/** @type {__VLS_StyleScopedClasses['back']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
    ...{ onClick: (__VLS_ctx.openSearch) },
    type: "button",
    ...{ class: "search" },
});
/** @type {__VLS_StyleScopedClasses['search']} */ ;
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
    let __VLS_0;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }));
    const __VLS_2 = __VLS_1({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    let __VLS_5;
    const __VLS_6 = ({ click: {} },
        { onClick: (__VLS_ctx.clearSearchFilter) });
    const { default: __VLS_7 } = __VLS_3.slots;
    // @ts-ignore
    [goBack, openSearch, hasSearchFilter, store, clearSearchFilter, clearSearchFilter,];
    var __VLS_3;
    var __VLS_4;
}
if (!__VLS_ctx.pagedList.length) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "empty" },
    });
    /** @type {__VLS_StyleScopedClasses['empty']} */ ;
    (__VLS_ctx.store.searchKeyword ? '未找到相关账单' : '暂无明细数据');
}
for (const [group] of __VLS_vFor((__VLS_ctx.groupedPagedList))) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        key: (group.dateKey),
        ...{ class: "day-group" },
    });
    /** @type {__VLS_StyleScopedClasses['day-group']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "group-head" },
    });
    /** @type {__VLS_StyleScopedClasses['group-head']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (group.dateLabel);
    __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
    (group.income.toFixed(2));
    (group.expense.toFixed(2));
    for (const [item] of __VLS_vFor((group.items))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (item.id),
            ...{ class: "row" },
        });
        /** @type {__VLS_StyleScopedClasses['row']} */ ;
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
            ...{ class: "right" },
        });
        /** @type {__VLS_StyleScopedClasses['right']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: (['amount', item.type]) },
        });
        /** @type {__VLS_StyleScopedClasses['amount']} */ ;
        (item.type === 'income' ? '+' : '-');
        (item.amount.toFixed(2));
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    __VLS_ctx.removeItem(item.id);
                    // @ts-ignore
                    [store, pagedList, groupedPagedList, categoryName, subLabel, formatTime, removeItem,];
                } },
            type: "button",
            ...{ class: "delete-btn" },
        });
        /** @type {__VLS_StyleScopedClasses['delete-btn']} */ ;
        // @ts-ignore
        [];
    }
    // @ts-ignore
    [];
}
if (__VLS_ctx.filteredList.length > __VLS_ctx.pageSize) {
    let __VLS_8;
    /** @ts-ignore @type {typeof __VLS_components.elPagination | typeof __VLS_components.ElPagination} */
    elPagination;
    // @ts-ignore
    const __VLS_9 = __VLS_asFunctionalComponent1(__VLS_8, new __VLS_8({
        ...{ 'onCurrentChange': {} },
        ...{ class: "pager" },
        layout: "prev, pager, next",
        pageSize: (__VLS_ctx.pageSize),
        total: (__VLS_ctx.filteredList.length),
        currentPage: (__VLS_ctx.currentPage),
    }));
    const __VLS_10 = __VLS_9({
        ...{ 'onCurrentChange': {} },
        ...{ class: "pager" },
        layout: "prev, pager, next",
        pageSize: (__VLS_ctx.pageSize),
        total: (__VLS_ctx.filteredList.length),
        currentPage: (__VLS_ctx.currentPage),
    }, ...__VLS_functionalComponentArgsRest(__VLS_9));
    let __VLS_13;
    const __VLS_14 = ({ currentChange: {} },
        { onCurrentChange: (__VLS_ctx.onPageChange) });
    /** @type {__VLS_StyleScopedClasses['pager']} */ ;
    var __VLS_11;
    var __VLS_12;
}
// @ts-ignore
[filteredList, filteredList, pageSize, pageSize, currentPage, onPageChange,];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
//# sourceMappingURL=TransactionsPage.vue.js.map