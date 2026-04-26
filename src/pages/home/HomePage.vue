<template>
  <div class="home-page">
    <section class="top-wrap">
      <header class="home-header page-wrap">
        <button class="back-btn" type="button">‹</button>
        <el-dropdown trigger="click" @command="onMonthChange">
          <span class="month-label">{{ displayMonth }} <span class="caret">⌄</span></span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="m in monthOptions" :key="m" :command="m">{{ m }}</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <button type="button" class="search-btn" @click="openSearch">⌕</button>
      </header>

      <section class="hero-card">
        <div class="page-wrap hero-inner">
          <p class="hero-title">本月支出</p>
          <h2>¥{{ store.monthSummary.expense.toFixed(2) }}</h2>
          <div class="hero-bottom">
            <span>本月收入<br /><b>¥{{ store.monthSummary.income.toFixed(2) }}</b></span>
            <span>本月结余<br /><b class="balance">¥{{ store.monthSummary.balance.toFixed(2) }}</b></span>
          </div>
        </div>
      </section>
    </section>

    <div class="content-wrap">
      <section class="recent page-wrap">
        <div class="recent-head">
          <h3 class="section-title">最近交易</h3>
          <button type="button" class="recent-more" @click="goAllDetails">查看全部</button>
        </div>
        <div v-if="hasSearchFilter" class="filter-state-bar">
          <div class="filter-tags">
            <span class="filter-tag">
              关键词：{{ store.searchKeyword }}
              <button type="button" class="tag-close" @click="clearSearchFilter">×</button>
            </span>
          </div>
          <el-button link type="primary" @click="clearSearchFilter">清空筛选</el-button>
        </div>
        <div v-if="!recentList.length" class="empty">
          {{ store.searchKeyword ? '未找到相关账单' : '暂无交易，点击底部「记一笔」开始。' }}
        </div>
        <div
          v-for="item in visibleRecentList"
          :key="item.id"
          class="swipe-wrap"
          @pointerdown="onPointerDown(item.id, $event)"
          @pointermove="onPointerMove(item.id, $event)"
          @pointerup="onPointerUp(item.id)"
          @pointercancel="onPointerUp(item.id)"
        >
          <div class="swipe-actions">
            <button type="button" class="delete-btn" @click="removeItem(item.id)">删除</button>
          </div>
          <div class="row swipe-content" :style="{ transform: `translateX(-${swipeOffset[item.id] ?? 0}px)` }">
            <div class="left">
              <div class="dot">{{ item.type === 'income' ? '收' : '支' }}</div>
              <div>
                <p>{{ item.note || categoryName(item.categoryId) }}</p>
                <small>{{ subLabel(item) }} · {{ formatTime(item.happenedAt) }}</small>
              </div>
            </div>
            <div :class="['amount', item.type]">
              {{ item.type === 'income' ? '+' : '-' }}¥{{ item.amount.toFixed(2) }}
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import { useTransactionStore } from '../../stores/transaction.store';
import { useCategoryStore } from '../../stores/category.store';
import type { Transaction } from '../../shared/types/model';

const router = useRouter();
const store = useTransactionStore();
const categoryStore = useCategoryStore();
const swipeOffset = ref<Record<string, number>>({});
const dragState = ref<{
  id: string;
  startX: number;
  startY: number;
  mode: 'pending' | 'horizontal' | 'vertical';
}>({
  id: '',
  startX: 0,
  startY: 0,
  mode: 'pending',
});
const monthOptions = ['2026-04', '2026-03', '2026-02'];
const searchKeyword = computed({
  get: () => store.searchKeyword,
  set: (value: string) => store.setSearchKeyword(value),
});
const hasSearchFilter = computed(() => Boolean(store.searchKeyword.trim()));

const displayMonth = computed(() => store.monthKey.replace('-', '年') + '月');

onMounted(() => {
  store.bootstrap();
  categoryStore.bootstrap();
});

function onMonthChange(month: string) {
  store.loadMonth(month);
}

function formatTime(iso: string) {
  return iso.replace('T', ' ').slice(5, 16).replace('-', '/');
}

function categoryName(id: string) {
  return categoryStore.all.find((c) => c.id === id)?.name ?? id;
}

const recentList = computed(() => {
  if (!store.searchKeyword.trim()) return store.recent;
  const keyword = store.searchKeyword.trim().toLowerCase();
  const source = store.allItems;
  return source.filter((item) => {
    const note = (item.note ?? '').toLowerCase();
    const cat = categoryName(item.categoryId).toLowerCase();
    return note.includes(keyword) || cat.includes(keyword);
  });
});
const visibleRecentList = computed(() => recentList.value.slice(0, 8));

function subLabel(item: Transaction) {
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
    .catch(() => {});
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

function onPointerDown(id: string, event: PointerEvent) {
  dragState.value = {
    id,
    startX: event.clientX,
    startY: event.clientY,
    mode: 'pending',
  };
  const next = { ...swipeOffset.value };
  Object.keys(next).forEach((key) => {
    if (key !== id) next[key] = 0;
  });
  swipeOffset.value = next;
}

function onPointerMove(id: string, event: PointerEvent) {
  if (dragState.value.id !== id) return;
  const deltaX = dragState.value.startX - event.clientX;
  const deltaY = Math.abs(dragState.value.startY - event.clientY);
  if (dragState.value.mode === 'pending') {
    if (Math.abs(deltaX) <= 4 && deltaY <= 4) return;
    dragState.value.mode = Math.abs(deltaX) > deltaY ? 'horizontal' : 'vertical';
  }
  if (dragState.value.mode !== 'horizontal') return;
  event.preventDefault();
  const max = 84;
  const delta = deltaX;
  const offset = Math.max(0, Math.min(max, delta));
  swipeOffset.value = { ...swipeOffset.value, [id]: offset };
}

function onPointerUp(id: string) {
  if (dragState.value.id !== id) return;
  if (dragState.value.mode !== 'horizontal') {
    dragState.value = { id: '', startX: 0, startY: 0, mode: 'pending' };
    return;
  }
  const current = swipeOffset.value[id] ?? 0;
  swipeOffset.value = { ...swipeOffset.value, [id]: current >= 24 ? 84 : 0 };
  dragState.value = { id: '', startX: 0, startY: 0, mode: 'pending' };
}

async function removeItem(id: string) {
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
  } catch {
    // 用户取消
    closeAllSwipe();
  }
}
</script>

<style scoped>
.home-page {
  background: var(--bg);
  margin: 0;
  min-height: calc(100vh - 92px);
  border-radius: 12px;
  overflow: hidden;
}

.top-wrap {
  background: color-mix(in srgb, var(--primary) 86%, #0b2742 14%);
}

.home-header {
  display: grid;
  grid-template-columns: 20px 1fr 30px;
  align-items: center;
  padding-top: 14px;
  padding-bottom: 14px;
}

.back-btn,
.search-btn {
  border: 0;
  background: transparent;
  color: #f0f5fb;
  font-size: 18px;
  line-height: 1;
  padding: 0;
}

.search-btn {
  font-size: 16px;
}

.month-label {
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 700;
  font-size: 20px;
  color: #f1f6fb;
  cursor: pointer;
}

.caret {
  font-size: 10px;
  opacity: 0.8;
}

.hero-card {
  background: linear-gradient(
    94deg,
    color-mix(in srgb, var(--accent) 50%, var(--primary) 50%) 0%,
    color-mix(in srgb, var(--primary) 88%, #0f2462 12%) 100%
  );
}

.hero-inner {
  color: #fff;
  padding-top: 14px;
  padding-bottom: 18px;
}

.hero-title {
  margin: 0;
  opacity: 0.92;
  font-size: 13px;
}

.hero-inner h2 {
  margin: 8px 0 10px;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: 0.01em;
}

.hero-bottom {
  display: flex;
  gap: 40px;
  font-size: 12px;
  opacity: 0.95;
}

.hero-bottom b {
  display: inline-block;
  margin-top: 3px;
  font-size: 12px;
  line-height: 1.05;
  color: #f1f6fb;
}

.hero-bottom .balance {
  color: var(--income);
}

.content-wrap {
  background: var(--bg);
  padding-top: 6px;
}

.recent {
  margin-top: 8px;
}

.recent-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-title {
  margin: 0;
  font-size: 18px;
  line-height: 1.1;
  font-weight: 700;
  color: var(--text-primary);
}

.recent-more {
  border: 0;
  background: transparent;
  font-size: 14px;
  color: var(--primary);
  font-weight: 600;
  cursor: pointer;
}

.filter-state-bar {
  margin: 8px 0 10px;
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
  font-size: 13px;
}

.empty {
  color: var(--text-secondary);
  font-size: 13px;
  padding: 12px 0;
}

.swipe-wrap {
  position: relative;
  overflow: hidden;
  touch-action: pan-y;
}

.swipe-content {
  position: relative;
  z-index: 2;
  background: var(--bg);
  transition: transform 0.18s ease;
}

.swipe-actions {
  position: absolute;
  inset: 0 0 0 auto;
  width: 84px;
  display: flex;
  align-items: stretch;
  justify-content: stretch;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid color-mix(in srgb, var(--text-secondary) 16%, transparent);
}

.row:last-child {
  border-bottom: 0;
}

.left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.left p {
  margin: 0;
  font-size: 16px;
  line-height: 1.1;
  font-weight: 700;
}

.left small {
  color: var(--text-secondary);
  font-size: 13px;
}

.dot {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--primary-soft);
  color: var(--primary);
  font-size: 16px;
  font-weight: 700;
}

.amount {
  font-weight: 700;
  font-size: 18px;
  line-height: 1;
}

.amount.income {
  color: var(--income);
}

.amount.expense {
  color: var(--text-primary);
}

.delete-btn {
  border: 0;
  background: #e24a4a;
  color: #fff;
  font-size: 12px;
  cursor: pointer;
  width: 100%;
  height: 100%;
}
</style>
