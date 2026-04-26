import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { calcCategoryExpenseRanking, calcMonthSummary } from '../../domain/report/report.service';
import { useCategoryStore } from '../../stores/category.store';
import { useThemeStore } from '../../stores/theme.store';
import { useTransactionStore } from '../../stores/transaction.store';
const store = useTransactionStore();
const categoryStore = useCategoryStore();
const themeStore = useThemeStore();
const range = ref('month');
const rangeOptions = [
    { label: '周', value: 'week' },
    { label: '月', value: 'month' },
    { label: '年', value: 'year' },
];
const donutRef = ref(null);
const trendRef = ref(null);
const activeCategoryId = ref('');
const activeCategoryName = computed(() => activeCategoryId.value ? categoryName(activeCategoryId.value) : '');
const hasActiveFilters = computed(() => Boolean(activeCategoryId.value || activeBucketKey.value));
const activeBucketKey = ref('');
const activeBucketLabel = ref('');
const currentPage = ref(1);
const pageSize = 8;
let echartsModule = null;
let donutChart = null;
let trendChart = null;
async function loadEchartsOnDemand() {
    const [echartsCore, charts, components, features, renderers] = await Promise.all([
        import('echarts/core'),
        import('echarts/charts'),
        import('echarts/components'),
        import('echarts/features'),
        import('echarts/renderers'),
    ]);
    echartsCore.use([
        renderers.CanvasRenderer,
        charts.PieChart,
        charts.BarChart,
        components.GridComponent,
        components.TooltipComponent,
        components.LegendComponent,
        features.LabelLayout,
        features.UniversalTransition,
    ]);
    return echartsCore;
}
function categoryName(id) {
    return categoryStore.all.find((c) => c.id === id)?.name ?? id;
}
function startOfWeek(d) {
    const date = new Date(d);
    const day = (date.getDay() + 6) % 7;
    date.setDate(date.getDate() - day);
    date.setHours(0, 0, 0, 0);
    return date;
}
const scopedItems = computed(() => {
    const now = new Date();
    const list = store.allItems;
    if (range.value === 'month') {
        const key = `${now.getFullYear()}-${`${now.getMonth() + 1}`.padStart(2, '0')}`;
        return list.filter((t) => t.monthKey === key);
    }
    if (range.value === 'year') {
        const year = `${now.getFullYear()}`;
        return list.filter((t) => t.happenedAt.startsWith(year));
    }
    const weekStart = startOfWeek(now).getTime();
    const weekEnd = weekStart + 7 * 24 * 60 * 60 * 1000;
    return list.filter((t) => {
        const ts = new Date(t.happenedAt).getTime();
        return ts >= weekStart && ts < weekEnd;
    });
});
const summary = computed(() => calcMonthSummary(scopedItems.value));
const ranking = computed(() => calcCategoryExpenseRanking(scopedItems.value));
const top3 = computed(() => ranking.value.slice(0, 3));
const maxRank = computed(() => Math.max(...top3.value.map((r) => r.amount), 1));
const filteredList = computed(() => {
    const categoryFiltered = activeCategoryId.value
        ? scopedItems.value.filter((item) => item.categoryId === activeCategoryId.value)
        : scopedItems.value;
    const bucketFiltered = activeBucketKey.value
        ? categoryFiltered.filter((item) => {
            if (range.value === 'year')
                return item.monthKey === activeBucketKey.value;
            return item.happenedAt.slice(0, 10) === activeBucketKey.value;
        })
        : categoryFiltered;
    const start = (currentPage.value - 1) * pageSize;
    return bucketFiltered.slice(start, start + pageSize);
});
const filteredTotal = computed(() => {
    const categoryFiltered = activeCategoryId.value
        ? scopedItems.value.filter((item) => item.categoryId === activeCategoryId.value)
        : scopedItems.value;
    if (!activeBucketKey.value)
        return categoryFiltered.length;
    return categoryFiltered.filter((item) => range.value === 'year' ? item.monthKey === activeBucketKey.value : item.happenedAt.slice(0, 10) === activeBucketKey.value).length;
});
const donutData = computed(() => ranking.value.map((r) => ({
    name: categoryName(r.categoryId),
    value: Number(r.amount.toFixed(2)),
    selected: activeCategoryId.value === r.categoryId,
})));
const trendData = computed(() => {
    const now = new Date();
    const labels = [];
    const expense = [];
    const income = [];
    const map = new Map();
    if (range.value === 'week') {
        const start = startOfWeek(now);
        for (let i = 0; i < 7; i += 1) {
            const d = new Date(start);
            d.setDate(start.getDate() + i);
            const key = d.toISOString().slice(0, 10);
            labels.push(`周${i + 1}`);
            map.set(key, { expense: 0, income: 0 });
        }
        scopedItems.value.forEach((t) => {
            const key = t.happenedAt.slice(0, 10);
            const row = map.get(key);
            if (!row)
                return;
            row[t.type] += t.amount;
        });
        [...map.values()].forEach((v) => {
            expense.push(Number(v.expense.toFixed(2)));
            income.push(Number(v.income.toFixed(2)));
        });
        return { labels, keys: [...map.keys()], expense, income };
    }
    if (range.value === 'year') {
        for (let m = 1; m <= 12; m += 1) {
            const key = `${now.getFullYear()}-${`${m}`.padStart(2, '0')}`;
            labels.push(`${m}月`);
            map.set(key, { expense: 0, income: 0 });
        }
        scopedItems.value.forEach((t) => {
            const key = t.monthKey;
            const row = map.get(key);
            if (!row)
                return;
            row[t.type] += t.amount;
        });
        [...map.values()].forEach((v) => {
            expense.push(Number(v.expense.toFixed(2)));
            income.push(Number(v.income.toFixed(2)));
        });
        return { labels, keys: [...map.keys()], expense, income };
    }
    const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const monthPrefix = `${now.getFullYear()}-${`${now.getMonth() + 1}`.padStart(2, '0')}`;
    for (let d = 1; d <= days; d += 1) {
        const key = `${monthPrefix}-${`${d}`.padStart(2, '0')}`;
        labels.push(`${d}`);
        map.set(key, { expense: 0, income: 0 });
    }
    scopedItems.value.forEach((t) => {
        const key = t.happenedAt.slice(0, 10);
        const row = map.get(key);
        if (!row)
            return;
        row[t.type] += t.amount;
    });
    [...map.values()].forEach((v) => {
        expense.push(Number(v.expense.toFixed(2)));
        income.push(Number(v.income.toFixed(2)));
    });
    return { labels, keys: [...map.keys()], expense, income };
});
function rankWidth(amount) {
    return (amount / maxRank.value) * 100;
}
function clearCategoryFilter() {
    activeCategoryId.value = '';
    currentPage.value = 1;
}
function toggleCategoryFilter(categoryId) {
    activeCategoryId.value = activeCategoryId.value === categoryId ? '' : categoryId;
    currentPage.value = 1;
}
function clearBucketFilter() {
    activeBucketKey.value = '';
    activeBucketLabel.value = '';
    currentPage.value = 1;
}
function clearAllFilters() {
    activeCategoryId.value = '';
    activeBucketKey.value = '';
    activeBucketLabel.value = '';
    currentPage.value = 1;
}
function onPageChange(page) {
    currentPage.value = page;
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
function renderCharts() {
    if (!echartsModule)
        return;
    if (donutRef.value) {
        if (!donutChart) {
            donutChart = echartsModule.init(donutRef.value);
            donutChart.on('click', (params) => {
                if (!params?.name) {
                    activeCategoryId.value = '';
                    return;
                }
                const matched = ranking.value.find((item) => categoryName(item.categoryId) === params.name);
                activeCategoryId.value = matched?.categoryId ?? '';
            });
        }
        donutChart.setOption({
            color: [themeStore.palette.primary, themeStore.palette.accent, '#7db9f0', '#9fd0f5', '#c5e1f8'],
            tooltip: { trigger: 'item' },
            series: [
                {
                    type: 'pie',
                    selectedMode: 'single',
                    selectedOffset: 6,
                    radius: ['45%', '70%'],
                    label: { color: '#7b879f', fontSize: 11 },
                    data: donutData.value,
                },
            ],
        });
    }
    if (trendRef.value) {
        if (!trendChart)
            trendChart = echartsModule.init(trendRef.value);
        trendChart.off('click');
        trendChart.on('click', (params) => {
            if (params.dataIndex === undefined)
                return;
            const idx = params.dataIndex;
            activeBucketKey.value = trendData.value.keys[idx] ?? '';
            activeBucketLabel.value = trendData.value.labels[idx] ?? '';
            currentPage.value = 1;
        });
        trendChart.setOption({
            color: [themeStore.palette.primary, themeStore.palette.accent],
            tooltip: { trigger: 'axis' },
            legend: { data: ['支出', '收入'], top: 0, textStyle: { color: '#7b879f', fontSize: 11 } },
            grid: { left: 36, right: 10, top: 30, bottom: 26 },
            xAxis: {
                type: 'category',
                data: trendData.value.labels,
                axisLabel: { color: '#8a94a6', fontSize: 11 },
            },
            yAxis: {
                type: 'value',
                axisLabel: { color: '#8a94a6', fontSize: 11 },
                splitLine: { lineStyle: { color: 'rgba(138,148,166,0.18)' } },
            },
            series: [
                { name: '支出', type: 'bar', data: trendData.value.expense, barMaxWidth: 18 },
                { name: '收入', type: 'bar', data: trendData.value.income, barMaxWidth: 18 },
            ],
        });
    }
}
watch(() => [
    range.value,
    store.allItems.length,
    themeStore.palette.primary,
    themeStore.palette.accent,
    activeCategoryId.value,
], async () => {
    if (activeBucketKey.value) {
        clearBucketFilter();
    }
    currentPage.value = 1;
    await nextTick();
    renderCharts();
});
onMounted(async () => {
    await Promise.all([store.bootstrap(), categoryStore.bootstrap()]);
    echartsModule = await loadEchartsOnDemand();
    await nextTick();
    renderCharts();
    window.addEventListener('resize', renderCharts);
});
onBeforeUnmount(() => {
    window.removeEventListener('resize', renderCharts);
    donutChart?.dispose();
    trendChart?.dispose();
    donutChart = null;
    trendChart = null;
});
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['rank-row']} */ ;
/** @type {__VLS_StyleScopedClasses['mini-right']} */ ;
/** @type {__VLS_StyleScopedClasses['mini-row']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "page-wrap" },
});
/** @type {__VLS_StyleScopedClasses['page-wrap']} */ ;
let __VLS_0;
/** @ts-ignore @type {typeof __VLS_components.elSegmented | typeof __VLS_components.ElSegmented} */
elSegmented;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({
    modelValue: (__VLS_ctx.range),
    options: (__VLS_ctx.rangeOptions),
    block: true,
    ...{ class: "range-tabs" },
}));
const __VLS_2 = __VLS_1({
    modelValue: (__VLS_ctx.range),
    options: (__VLS_ctx.rangeOptions),
    block: true,
    ...{ class: "range-tabs" },
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
/** @type {__VLS_StyleScopedClasses['range-tabs']} */ ;
if (__VLS_ctx.hasActiveFilters) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "filter-state-bar" },
    });
    /** @type {__VLS_StyleScopedClasses['filter-state-bar']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "filter-tags" },
    });
    /** @type {__VLS_StyleScopedClasses['filter-tags']} */ ;
    if (__VLS_ctx.activeCategoryName) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "filter-tag" },
        });
        /** @type {__VLS_StyleScopedClasses['filter-tag']} */ ;
        (__VLS_ctx.activeCategoryName);
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (__VLS_ctx.clearCategoryFilter) },
            type: "button",
            ...{ class: "tag-close" },
        });
        /** @type {__VLS_StyleScopedClasses['tag-close']} */ ;
    }
    if (__VLS_ctx.activeBucketLabel) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "filter-tag" },
        });
        /** @type {__VLS_StyleScopedClasses['filter-tag']} */ ;
        (__VLS_ctx.activeBucketLabel);
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (__VLS_ctx.clearBucketFilter) },
            type: "button",
            ...{ class: "tag-close" },
        });
        /** @type {__VLS_StyleScopedClasses['tag-close']} */ ;
    }
    let __VLS_5;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new __VLS_5({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }));
    const __VLS_7 = __VLS_6({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    let __VLS_10;
    const __VLS_11 = ({ click: {} },
        { onClick: (__VLS_ctx.clearAllFilters) });
    const { default: __VLS_12 } = __VLS_8.slots;
    // @ts-ignore
    [range, rangeOptions, hasActiveFilters, activeCategoryName, activeCategoryName, clearCategoryFilter, activeBucketLabel, activeBucketLabel, clearBucketFilter, clearAllFilters,];
    var __VLS_8;
    var __VLS_9;
}
__VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
    ...{ class: "summary" },
});
/** @type {__VLS_StyleScopedClasses['summary']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
(__VLS_ctx.summary.income.toFixed(2));
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
(__VLS_ctx.summary.expense.toFixed(2));
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
(__VLS_ctx.summary.balance.toFixed(2));
__VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({
    ...{ class: "section-title" },
});
/** @type {__VLS_StyleScopedClasses['section-title']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div)({
    ref: "donutRef",
    ...{ class: "chart chart-donut" },
});
/** @type {__VLS_StyleScopedClasses['chart']} */ ;
/** @type {__VLS_StyleScopedClasses['chart-donut']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({
    ...{ class: "section-title" },
});
/** @type {__VLS_StyleScopedClasses['section-title']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div)({
    ref: "trendRef",
    ...{ class: "chart chart-trend" },
});
/** @type {__VLS_StyleScopedClasses['chart']} */ ;
/** @type {__VLS_StyleScopedClasses['chart-trend']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({
    ...{ class: "section-title" },
});
/** @type {__VLS_StyleScopedClasses['section-title']} */ ;
for (const [r, i] of __VLS_vFor((__VLS_ctx.top3))) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.toggleCategoryFilter(r.categoryId);
                // @ts-ignore
                [summary, summary, summary, top3, toggleCategoryFilter,];
            } },
        key: (r.categoryId),
        ...{ class: "rank-row" },
        ...{ class: ({ active: __VLS_ctx.activeCategoryId === r.categoryId }) },
        type: "button",
    });
    /** @type {__VLS_StyleScopedClasses['rank-row']} */ ;
    /** @type {__VLS_StyleScopedClasses['active']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rank-idx" },
    });
    /** @type {__VLS_StyleScopedClasses['rank-idx']} */ ;
    (i + 1);
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rank-name" },
    });
    /** @type {__VLS_StyleScopedClasses['rank-name']} */ ;
    (__VLS_ctx.categoryName(r.categoryId));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "rank-bar-wrap" },
    });
    /** @type {__VLS_StyleScopedClasses['rank-bar-wrap']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
        ...{ class: "rank-bar" },
        ...{ style: ({ width: __VLS_ctx.rankWidth(r.amount) + '%' }) },
    });
    /** @type {__VLS_StyleScopedClasses['rank-bar']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rank-amt" },
    });
    /** @type {__VLS_StyleScopedClasses['rank-amt']} */ ;
    (r.amount.toFixed(2));
    // @ts-ignore
    [activeCategoryId, categoryName, rankWidth,];
}
if (!__VLS_ctx.top3.length) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "empty" },
    });
    /** @type {__VLS_StyleScopedClasses['empty']} */ ;
}
__VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({
    ...{ class: "section-title" },
});
/** @type {__VLS_StyleScopedClasses['section-title']} */ ;
for (const [item] of __VLS_vFor((__VLS_ctx.filteredList))) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        key: (item.id),
        ...{ class: "mini-row" },
    });
    /** @type {__VLS_StyleScopedClasses['mini-row']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_ctx.categoryName(item.categoryId));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "mini-right" },
    });
    /** @type {__VLS_StyleScopedClasses['mini-right']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: (item.type) },
    });
    (item.type === 'income' ? '+' : '-');
    (item.amount.toFixed(2));
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.removeItem(item.id);
                // @ts-ignore
                [top3, categoryName, filteredList, removeItem,];
            } },
        type: "button",
        ...{ class: "mini-delete" },
    });
    /** @type {__VLS_StyleScopedClasses['mini-delete']} */ ;
    // @ts-ignore
    [];
}
if (__VLS_ctx.filteredTotal > __VLS_ctx.pageSize) {
    let __VLS_13;
    /** @ts-ignore @type {typeof __VLS_components.elPagination | typeof __VLS_components.ElPagination} */
    elPagination;
    // @ts-ignore
    const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new __VLS_13({
        ...{ 'onCurrentChange': {} },
        ...{ class: "pager" },
        layout: "prev, pager, next",
        pageSize: (__VLS_ctx.pageSize),
        total: (__VLS_ctx.filteredTotal),
        currentPage: (__VLS_ctx.currentPage),
    }));
    const __VLS_15 = __VLS_14({
        ...{ 'onCurrentChange': {} },
        ...{ class: "pager" },
        layout: "prev, pager, next",
        pageSize: (__VLS_ctx.pageSize),
        total: (__VLS_ctx.filteredTotal),
        currentPage: (__VLS_ctx.currentPage),
    }, ...__VLS_functionalComponentArgsRest(__VLS_14));
    let __VLS_18;
    const __VLS_19 = ({ currentChange: {} },
        { onCurrentChange: (__VLS_ctx.onPageChange) });
    /** @type {__VLS_StyleScopedClasses['pager']} */ ;
    var __VLS_16;
    var __VLS_17;
}
// @ts-ignore
[filteredTotal, filteredTotal, pageSize, pageSize, currentPage, onPageChange,];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
//# sourceMappingURL=ReportPage.vue.js.map