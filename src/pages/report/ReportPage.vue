<template>
  <div class="page-wrap">
    <el-segmented v-model="range" :options="rangeOptions" block class="range-tabs" />
    <div v-if="hasActiveFilters" class="filter-state-bar">
      <div class="filter-tags">
        <span v-if="activeCategoryName" class="filter-tag">
          分类：{{ activeCategoryName }}
          <button type="button" class="tag-close" @click="clearCategoryFilter">×</button>
        </span>
        <span v-if="activeBucketLabel" class="filter-tag">
          时间：{{ activeBucketLabel }}
          <button type="button" class="tag-close" @click="clearBucketFilter">×</button>
        </span>
      </div>
      <el-button link type="primary" @click="clearAllFilters">清空筛选</el-button>
    </div>

    <section class="summary">
      <span>收入 ￥{{ summary.income.toFixed(2) }}</span>
      <span>支出 ￥{{ summary.expense.toFixed(2) }}</span>
      <span>结余 ￥{{ summary.balance.toFixed(2) }}</span>
    </section>

    <h3 class="section-title">支出构成</h3>
    <div ref="donutRef" class="chart chart-donut" />

    <h3 class="section-title">收支趋势</h3>
    <div ref="trendRef" class="chart chart-trend" />

    <h3 class="section-title">支出排行榜</h3>
    <button
      v-for="(r, i) in top3"
      :key="r.categoryId"
      class="rank-row"
      :class="{ active: activeCategoryId === r.categoryId }"
      type="button"
      @click="toggleCategoryFilter(r.categoryId)"
    >
      <span class="rank-idx">{{ i + 1 }}</span>
      <span class="rank-name">{{ categoryName(r.categoryId) }}</span>
      <div class="rank-bar-wrap">
        <div class="rank-bar" :style="{ width: rankWidth(r.amount) + '%' }" />
      </div>
      <span class="rank-amt">￥{{ r.amount.toFixed(2) }}</span>
    </button>
    <div v-if="!top3.length" class="empty">暂无支出数据</div>

    <h3 class="section-title">分类明细</h3>
    <div v-for="item in filteredList" :key="item.id" class="mini-row">
      <span>{{ categoryName(item.categoryId) }}</span>
      <div class="mini-right">
        <span :class="item.type">{{ item.type === 'income' ? '+' : '-' }}{{ item.amount.toFixed(2) }}</span>
        <button type="button" class="mini-delete" @click="removeItem(item.id)">删除</button>
      </div>
    </div>
    <el-pagination
      v-if="filteredTotal > pageSize"
      class="pager"
      layout="prev, pager, next"
      :page-size="pageSize"
      :total="filteredTotal"
      :current-page="currentPage"
      @current-change="onPageChange"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { calcCategoryExpenseRanking, calcMonthSummary } from '../../domain/report/report.service';
import { useCategoryStore } from '../../stores/category.store';
import { useThemeStore } from '../../stores/theme.store';
import { useTransactionStore } from '../../stores/transaction.store';

const store = useTransactionStore();
const categoryStore = useCategoryStore();
const themeStore = useThemeStore();
const range = ref<'week' | 'month' | 'year'>('month');
const rangeOptions = [
  { label: '周', value: 'week' },
  { label: '月', value: 'month' },
  { label: '年', value: 'year' },
];

const donutRef = ref<HTMLElement | null>(null);
const trendRef = ref<HTMLElement | null>(null);
const activeCategoryId = ref<string>('');
const activeCategoryName = computed(() =>
  activeCategoryId.value ? categoryName(activeCategoryId.value) : '',
);
const hasActiveFilters = computed(() => Boolean(activeCategoryId.value || activeBucketKey.value));
const activeBucketKey = ref<string>('');
const activeBucketLabel = ref<string>('');
const currentPage = ref(1);
const pageSize = 8;
let echartsModule: typeof import('echarts/core') | null = null;
let donutChart: import('echarts/core').EChartsType | null = null;
let trendChart: import('echarts/core').EChartsType | null = null;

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

function categoryName(id: string) {
  return categoryStore.all.find((c) => c.id === id)?.name ?? id;
}

function startOfWeek(d: Date) {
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
        if (range.value === 'year') return item.monthKey === activeBucketKey.value;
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
  if (!activeBucketKey.value) return categoryFiltered.length;
  return categoryFiltered.filter((item) =>
    range.value === 'year' ? item.monthKey === activeBucketKey.value : item.happenedAt.slice(0, 10) === activeBucketKey.value,
  ).length;
});

const donutData = computed(() =>
  ranking.value.map((r) => ({
    name: categoryName(r.categoryId),
    value: Number(r.amount.toFixed(2)),
    selected: activeCategoryId.value === r.categoryId,
  })),
);

const trendData = computed(() => {
  const now = new Date();
  const labels: string[] = [];
  const expense: number[] = [];
  const income: number[] = [];
  const map = new Map<string, { expense: number; income: number }>();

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
      if (!row) return;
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
      if (!row) return;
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
    if (!row) return;
    row[t.type] += t.amount;
  });
  [...map.values()].forEach((v) => {
    expense.push(Number(v.expense.toFixed(2)));
    income.push(Number(v.income.toFixed(2)));
  });
  return { labels, keys: [...map.keys()], expense, income };
});

function rankWidth(amount: number) {
  return (amount / maxRank.value) * 100;
}

function clearCategoryFilter() {
  activeCategoryId.value = '';
  currentPage.value = 1;
}

function toggleCategoryFilter(categoryId: string) {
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

function onPageChange(page: number) {
  currentPage.value = page;
}

async function removeItem(id: string) {
  try {
    await ElMessageBox.confirm('删除后不可恢复，是否继续？', '删除账单', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
    });
    await store.removeTransaction(id);
    ElMessage.success('已删除');
  } catch {
    // 用户取消
  }
}

function renderCharts() {
  if (!echartsModule) return;
  if (donutRef.value) {
    if (!donutChart) {
      donutChart = echartsModule.init(donutRef.value);
      donutChart.on('click', (params: { name?: string }) => {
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
    if (!trendChart) trendChart = echartsModule.init(trendRef.value);
    trendChart.off('click');
    trendChart.on('click', (params: { dataIndex?: number }) => {
      if (params.dataIndex === undefined) return;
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

watch(
  () => [
    range.value,
    store.allItems.length,
    themeStore.palette.primary,
    themeStore.palette.accent,
    activeCategoryId.value,
  ],
  async () => {
    if (activeBucketKey.value) {
      clearBucketFilter();
    }
    currentPage.value = 1;
    await nextTick();
    renderCharts();
  },
);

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
</script>

<style scoped>
.range-tabs {
  margin-bottom: 12px;
}

.summary {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  line-height: 1.2;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.section-title {
  margin: 0 0 10px;
  font-size: 18px;
  line-height: 1.1;
  font-weight: 700;
  color: var(--text-primary);
}

.chart {
  width: 100%;
  background: #fff;
  border-radius: 12px;
}

.chart-donut {
  height: 260px;
  margin-bottom: 16px;
}

.chart-trend {
  height: 280px;
  margin-bottom: 16px;
}

.rank-row {
  width: 100%;
  display: grid;
  grid-template-columns: 24px 72px 1fr 86px;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 14px;
  line-height: 1.2;
  border: 0;
  background: transparent;
  padding: 10px 4px;
  border-radius: 10px;
  text-align: left;
}

.rank-name {
  font-size: 15px;
  font-weight: 600;
}

.rank-row.active {
  background: color-mix(in srgb, var(--primary-soft) 65%, transparent);
}

.rank-idx {
  font-weight: 700;
  color: var(--primary);
}

.rank-bar-wrap {
  height: 8px;
  background: #edf1f7;
  border-radius: 4px;
  overflow: hidden;
}

.rank-bar {
  height: 100%;
  background: var(--primary);
  border-radius: 4px;
}

.rank-amt {
  text-align: right;
  font-weight: 600;
  font-size: 15px;
}

.empty {
  color: var(--text-secondary);
  font-size: 14px;
  margin-bottom: 12px;
}

.mini-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #edf1f7;
  font-size: 14px;
  line-height: 1.2;
}

.mini-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mini-right span {
  font-weight: 700;
}

.mini-delete {
  border: 0;
  background: transparent;
  color: #d74d4d;
  font-size: 13px;
  cursor: pointer;
  padding: 0;
}

.mini-row .income {
  color: var(--income);
}

.pager {
  margin-top: 10px;
  justify-content: flex-end;
}

.filter-state-bar {
  position: sticky;
  top: 0;
  z-index: 2;
  margin-bottom: 10px;
  padding: 8px 10px;
  background: color-mix(in srgb, var(--card-bg) 94%, var(--primary-soft) 6%);
  border: 1px solid color-mix(in srgb, var(--primary-soft) 55%, transparent);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.filter-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.filter-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--primary);
  background: color-mix(in srgb, var(--primary-soft) 70%, #fff 30%);
  border-radius: 999px;
  padding: 4px 8px;
}

.tag-close {
  border: 0;
  background: transparent;
  color: var(--primary);
  cursor: pointer;
  line-height: 1;
  padding: 0;
  font-size: 14px;
}
</style>
