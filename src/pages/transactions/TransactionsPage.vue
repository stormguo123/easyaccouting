<template>
  <div class="page-wrap transactions-page">
    <header class="head">
      <button type="button" class="back" @click="goBack">‹</button>
      <h3>全部明细</h3>
      <button type="button" class="search" @click="openSearch">⌕</button>
    </header>

    <div v-if="hasSearchFilter" class="filter-state-bar">
      <div class="filter-tags">
        <span class="filter-tag">
          关键词：{{ store.searchKeyword }}
          <button type="button" class="tag-close" @click="clearSearchFilter">×</button>
        </span>
      </div>
      <el-button link type="primary" @click="clearSearchFilter">清空筛选</el-button>
    </div>

    <div v-if="!pagedList.length" class="empty">
      {{ store.searchKeyword ? '未找到相关账单' : '暂无明细数据' }}
    </div>

    <section v-for="group in groupedPagedList" :key="group.dateKey" class="day-group">
      <div class="group-head">
        <span>{{ group.dateLabel }}</span>
        <small>
          收入 {{ group.income.toFixed(2) }} / 支出 {{ group.expense.toFixed(2) }}
        </small>
      </div>

      <div v-for="item in group.items" :key="item.id" class="row">
        <div class="left">
          <div class="dot">{{ item.type === 'income' ? '收' : '支' }}</div>
          <div>
            <p>{{ item.note || categoryName(item.categoryId) }}</p>
            <small>{{ subLabel(item) }} · {{ formatTime(item.happenedAt) }}</small>
          </div>
        </div>
        <div class="right">
          <div :class="['amount', item.type]">{{ item.type === 'income' ? '+' : '-' }}¥{{ item.amount.toFixed(2) }}</div>
          <button type="button" class="delete-btn" @click="removeItem(item.id)">删除</button>
        </div>
      </div>
    </section>

    <el-pagination
      v-if="filteredList.length > pageSize"
      class="pager"
      layout="prev, pager, next"
      :page-size="pageSize"
      :total="filteredList.length"
      :current-page="currentPage"
      @current-change="onPageChange"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import type { Transaction } from '../../shared/types/model';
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
  if (!store.searchKeyword.trim()) return store.allItems;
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
  const groups: Array<{
    dateKey: string;
    dateLabel: string;
    items: Transaction[];
    income: number;
    expense: number;
  }> = [];
  const map = new Map<string, (typeof groups)[number]>();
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
    } else {
      group.expense += item.amount;
    }
  }
  return groups;
});

watch(
  () => store.searchKeyword,
  () => {
    currentPage.value = 1;
  },
);

function onPageChange(page: number) {
  currentPage.value = page;
}

function goBack() {
  router.back();
}

function formatTime(iso: string) {
  return iso.replace('T', ' ').slice(5, 16).replace('-', '/');
}

function formatDate(dateKey: string) {
  return dateKey.replace(/-/g, '/');
}

function categoryName(id: string) {
  return categoryStore.all.find((c) => c.id === id)?.name ?? id;
}

function subLabel(item: Transaction) {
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
    .catch(() => {});
}

function clearSearchFilter() {
  store.setSearchKeyword('');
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
</script>

<style scoped>
.transactions-page {
  min-height: calc(100vh - 92px);
  padding-bottom: 12px;
}

.head {
  display: grid;
  grid-template-columns: 24px 1fr 24px;
  align-items: center;
  margin-bottom: 10px;
}

.head h3 {
  margin: 0;
  text-align: center;
  font-size: 18px;
}

.back,
.search {
  border: 0;
  background: transparent;
  font-size: 20px;
  color: var(--text-primary);
  padding: 0;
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

.day-group {
  margin-bottom: 10px;
}

.group-head {
  position: sticky;
  top: 0;
  z-index: 1;
  background: color-mix(in srgb, var(--bg) 92%, #fff 8%);
  border-bottom: 1px solid color-mix(in srgb, var(--text-secondary) 16%, transparent);
  padding: 6px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: var(--text-secondary);
}

.group-head span {
  color: var(--text-primary);
  font-weight: 600;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid color-mix(in srgb, var(--text-secondary) 16%, transparent);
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
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--primary-soft);
  color: var(--primary);
  font-size: 15px;
  font-weight: 700;
}

.right {
  display: flex;
  align-items: center;
  gap: 10px;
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
  background: transparent;
  color: #d74d4d;
  font-size: 12px;
  cursor: pointer;
  padding: 0;
}

.pager {
  margin-top: 10px;
  justify-content: flex-end;
}
</style>
