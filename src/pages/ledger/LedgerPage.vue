<template>
  <div class="page-wrap ledger">
    <div class="amount-bar">
      <div class="amount-tools">
        <button type="button" class="tool" @click="noteVisible = true">备注</button>
      </div>
      <div class="amount-display">￥{{ displayAmount }}</div>
      <el-select v-model="form.accountId" class="account-select" placeholder="选择账户">
        <el-option v-for="acc in accountStore.enabledAccounts" :key="acc.id" :label="acc.name" :value="acc.id" />
      </el-select>
    </div>

    <el-segmented v-model="form.type" :options="typeOptions" block class="type-tabs" />

    <div class="cat-grid">
      <button
        v-for="c in categories"
        :key="c.id"
        type="button"
        class="cat-item"
        :class="{ selected: form.categoryId === c.id }"
        @click="selectCategory(c.id)"
      >
        <span
          class="cat-ico"
          :style="{ background: c.color || 'var(--primary-soft)', color: c.color ? '#fff' : 'var(--primary)' }"
        >
          {{ c.icon || c.name.slice(0, 1) }}
        </span>
        <span class="cat-name">{{ c.name }}</span>
      </button>
    </div>

    <div class="pad">
      <div class="pad-grid">
        <button v-for="k in padKeys" :key="k" type="button" class="pad-key" @click="onPad(k)">
          {{ k === 'del' ? '删' : k }}
        </button>
        <button type="button" class="pad-key pad-save" :disabled="saving" @click="save">完成</button>
      </div>
    </div>

    <el-dialog v-model="noteVisible" title="添加备注" width="90%">
      <el-input v-model="form.note" type="textarea" rows="3" placeholder="备注" />
      <template #footer>
        <el-button @click="noteVisible = false">取消</el-button>
        <el-button type="primary" @click="noteVisible = false">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { useRouter } from 'vue-router';
import type { Category, TransactionType } from '../../shared/types/model';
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
const categories = ref<Category[]>([]);

const form = reactive({
  type: 'expense' as TransactionType,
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
  if (!padBuffer.value) return '0.00';
  const n = Number(padBuffer.value);
  if (Number.isNaN(n)) return '0.00';
  return n.toFixed(2);
});

function onPad(k: string) {
  if (k === 'del') {
    padBuffer.value = padBuffer.value.slice(0, -1);
    return;
  }
  if (k === '.') {
    if (padBuffer.value.includes('.')) return;
    padBuffer.value = padBuffer.value.length ? padBuffer.value + '.' : '0.';
    return;
  }
  if (padBuffer.value === '0' && k !== '.') {
    padBuffer.value = k;
  } else {
    padBuffer.value += k;
  }
  const parts = padBuffer.value.split('.');
  if (parts[1] && parts[1].length > 2) {
    padBuffer.value = `${parts[0]}.${parts[1].slice(0, 2)}`;
  }
}

function selectCategory(id: string) {
  form.categoryId = id;
}

async function reloadCategories() {
  categories.value = await categoryStore.loadByType(form.type);
  if (!categories.value.some((c) => c.id === form.categoryId)) {
    form.categoryId = categories.value[0]?.id ?? '';
  }
}

watch(
  () => form.type,
  async () => {
    await reloadCategories();
  },
);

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
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.ledger {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 92px);
  padding-bottom: 8px;
}

.amount-bar {
  margin-bottom: 12px;
}

.amount-tools {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.tool {
  border: 0;
  background: var(--card-bg);
  color: var(--text-secondary);
  font-size: 12px;
  padding: 6px 12px;
  border-radius: 8px;
}

.amount-display {
  font-size: 36px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.account-select {
  margin-top: 10px;
  width: 100%;
}

.type-tabs {
  margin-bottom: 12px;
}

.cat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  flex: 1;
  align-content: start;
}

.cat-item {
  border: 1px solid #e8ecf4;
  background: var(--card-bg);
  border-radius: 12px;
  padding: 10px 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-size: 12px;
}

.cat-item.selected {
  border-color: var(--primary);
  background: var(--primary-soft);
}

.cat-ico {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--primary-soft);
  color: var(--primary);
  display: grid;
  place-items: center;
  font-weight: 600;
}

.cat-name {
  color: var(--text-primary);
}

.pad {
  margin-top: auto;
  padding-top: 12px;
}

.pad-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.pad-key {
  border: 0;
  background: var(--card-bg);
  border-radius: 10px;
  height: 48px;
  font-size: 18px;
  font-weight: 500;
}

.pad-save {
  grid-column: 1 / -1;
  background: var(--primary);
  color: #fff;
  font-size: 15px;
}
</style>
