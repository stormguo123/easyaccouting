<template>
  <div>
    <header class="hero">
      <div class="avatar">
        <img v-if="avatarIsImage" :src="displayAvatar" alt="avatar" class="avatar-image" />
        <span v-else>{{ displayAvatar }}</span>
      </div>
      <div>
        <p class="nick">{{ displayUsername }}</p>
        <small class="sub">个人中心</small>
      </div>
    </header>

    <div class="page-wrap menu">
      <div class="menu-item" @click="themeOpen = true">
        <span>主题皮肤</span>
        <span class="swatch" :style="{ background: themeStore.palette.primary }" />
        <span class="arrow">></span>
      </div>
      <div class="menu-item" @click="avatarOpen = true">
        <span>用户图标</span>
        <span class="arrow">></span>
      </div>
      <div class="menu-item" @click="budgetOpen = true">
        <span>预算管理</span>
        <small class="budget-tip" v-if="budgetStore.limitAmount > 0">
          {{ usedAmount.toFixed(0) }}/{{ budgetStore.limitAmount.toFixed(0) }}
        </small>
        <span class="arrow">></span>
      </div>
      <div class="menu-item" @click="accountOpen = true">
        <span>资产管理</span>
        <span class="arrow">></span>
      </div>
      <div class="menu-item" @click="exportOpen = true">
        <span>数据导出</span>
        <span class="arrow">></span>
      </div>
      <div class="menu-item" @click="securityOpen = true">
        <span>账号与安全</span>
        <small class="budget-tip" v-if="securityStore.isPinEnabled">
          已开启 PIN · {{ securityStore.setting.autoLockMinutes }} 分钟自动锁定
        </small>
        <span class="arrow">></span>
      </div>
      <div class="menu-item danger-item" @click="logout">
        <span>退出登录</span>
        <span class="arrow">></span>
      </div>
    </div>

    <el-drawer v-model="themeOpen" title="主题选择" direction="btt" size="42%">
      <div class="theme-grid">
        <button
          v-for="opt in themeOptions"
          :key="opt.key"
          type="button"
          class="theme-card"
          :class="{ active: themeStore.setting.themeKey === opt.key }"
          @click="pickTheme(opt.key)"
        >
          <span class="dot" :style="{ background: opt.color }" />
          {{ opt.label }}
        </button>
      </div>
    </el-drawer>

    <el-dialog v-model="avatarOpen" title="用户图标" width="90%">
      <p class="avatar-tip">选择内置图标，或上传本地图片作为头像。</p>
      <div class="avatar-preset-grid">
        <button
          v-for="item in avatarPresets"
          :key="item"
          type="button"
          class="avatar-preset"
          :class="{ active: displayAvatar === item && !avatarIsImage }"
          @click="pickPresetAvatar(item)"
        >
          {{ item }}
        </button>
      </div>
      <el-space>
        <el-button @click="triggerAvatarUpload">上传图片</el-button>
        <el-button type="danger" plain @click="resetAvatar">重置默认</el-button>
      </el-space>
      <input ref="avatarInputRef" type="file" accept="image/*" class="hidden-input" @change="onAvatarFileChange" />
    </el-dialog>

    <el-drawer v-model="budgetOpen" title="预算管理" direction="rtl" size="88%">
      <div class="budget-card">
        <p>月份：{{ budgetStore.monthKey }}</p>
        <p>已用：￥{{ usedAmount.toFixed(2) }}</p>
        <p>预算：￥{{ budgetStore.limitAmount.toFixed(2) }}</p>
        <p :class="{ warn: remainAmount < 0 }">
          {{ remainAmount >= 0 ? '剩余' : '超额' }}：￥{{ Math.abs(remainAmount).toFixed(2) }}
        </p>
      </div>
      <el-form label-width="80px">
        <el-form-item label="月预算">
          <el-input-number v-model="budgetInput" :min="0" :precision="2" :step="100" />
        </el-form-item>
      </el-form>
      <el-button type="primary" @click="saveBudget">保存预算</el-button>
    </el-drawer>

    <el-drawer v-model="accountOpen" title="资产管理" direction="rtl" size="88%">
      <div class="account-toolbar">
        <el-button type="primary" @click="openCreateAccount">新增账户</el-button>
      </div>
      <div v-for="acc in accountStore.all" :key="acc.id" class="account-row">
        <div>
          <p class="account-name">{{ acc.name }}</p>
          <small class="account-meta">{{ kindLabel(acc.kind) }} · 余额 {{ acc.balance.toFixed(2) }} {{ acc.currency }}</small>
        </div>
        <el-space>
          <el-button link type="primary" @click="editAccount(acc.id)">编辑</el-button>
          <el-switch :model-value="acc.enabled" @change="toggleAccount(acc.id)" />
        </el-space>
      </div>
    </el-drawer>

    <el-drawer v-model="exportOpen" title="数据导出" direction="rtl" size="88%">
      <div class="export-card">
        <p class="export-title">导出交易数据</p>
        <small>支持 CSV（Excel）/JSON，并可导入 JSON 备份恢复数据。</small>
      </div>
      <el-form label-width="86px" class="export-form">
        <el-form-item label="导出范围">
          <el-segmented v-model="exportRange" :options="exportRangeOptions" />
        </el-form-item>
        <el-form-item label="日期区间" v-if="exportRange === 'custom'">
          <el-date-picker
            v-model="exportDateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
      </el-form>
      <el-space direction="vertical" fill style="width: 100%">
        <el-button type="primary" @click="exportCsv">导出 CSV（Excel）</el-button>
        <el-button @click="exportJson">导出 JSON 备份</el-button>
        <el-button type="warning" plain @click="triggerImport">导入 JSON 备份</el-button>
      </el-space>
      <input ref="importInputRef" type="file" accept=".json,application/json" class="hidden-input" @change="onImportFileChange" />
    </el-drawer>

    <el-drawer v-model="securityOpen" title="账号与安全" direction="rtl" size="88%">
      <el-form label-width="100px">
        <el-form-item label="启用 PIN">
          <el-switch :model-value="securityStore.isPinEnabled" @change="onPinSwitch" />
        </el-form-item>
        <el-form-item label="自动锁定">
          <el-input-number
            :model-value="securityStore.setting.autoLockMinutes"
            :min="1"
            :max="120"
            @change="onAutoLockChange"
          />
          <small class="hint">分钟</small>
        </el-form-item>
      </el-form>
      <div class="security-actions">
        <el-button type="primary" plain @click="openSetPin">{{ securityStore.isPinEnabled ? '修改 PIN' : '设置 PIN' }}</el-button>
        <el-button v-if="securityStore.isPinEnabled" type="danger" plain @click="clearPin">关闭 PIN</el-button>
      </div>
      <p class="security-tip">开启后，应用会在启动时和无操作超时后要求输入 PIN。</p>
    </el-drawer>

    <el-dialog v-model="importConfirmOpen" title="确认导入" width="90%">
      <div class="import-preview">
        <p>文件：{{ importPreview.fileName }}</p>
        <p>交易：{{ importPreview.transactionsCount }} 条</p>
        <p>分类：{{ importPreview.categoriesCount }} 条</p>
        <p>账户：{{ importPreview.accountsCount }} 条</p>
        <p>冲突：交易 {{ importPreview.txConflictCount }} / 分类 {{ importPreview.categoryConflictCount }} / 账户 {{ importPreview.accountConflictCount }}</p>
      </div>
      <el-form label-width="90px" class="import-form">
        <el-form-item label="冲突策略">
          <el-radio-group v-model="importConflictMode">
            <el-radio value="overwrite">覆盖</el-radio>
            <el-radio value="skip">跳过（有冲突即取消）</el-radio>
            <el-radio value="insert_only">仅新增</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div class="import-preview">
        <p class="warn" v-if="importConflictMode === 'overwrite'">检测到同 id 时会覆盖本地数据。</p>
        <p class="warn" v-else-if="importConflictMode === 'skip'">检测到任意冲突将取消本次导入。</p>
        <p class="warn" v-else>仅会导入本地不存在的 id，冲突数据不写入。</p>
      </div>
      <template #footer>
        <el-button @click="cancelImport">取消</el-button>
        <el-button type="primary" @click="confirmImport">确认导入</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="accountEditorOpen" :title="editingAccountId ? '编辑账户' : '新增账户'" width="90%">
      <el-form label-width="72px">
        <el-form-item label="名称">
          <el-input v-model="accountName" maxlength="12" />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="accountKind">
            <el-option label="现金" value="cash" />
            <el-option label="银行卡" value="bank" />
            <el-option label="钱包" value="wallet" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="余额">
          <el-input-number v-model="accountBalance" :precision="2" :step="10" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="accountEditorOpen = false">取消</el-button>
        <el-button type="primary" @click="submitAccount">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, shallowRef, toRaw, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useThemeStore } from '../../stores/theme.store';
import { useAccountStore } from '../../stores/account.store';
import { useBudgetStore } from '../../stores/budget.store';
import { useCategoryStore } from '../../stores/category.store';
import { useSecurityStore } from '../../stores/security.store';
import { useAuthStore } from '../../stores/auth.store';
import { useTransactionStore } from '../../stores/transaction.store';
import type { AccountKind, ThemeSetting, Transaction } from '../../shared/types/model';
import type { ImportConflictMode } from '../../infra/db/repositories/transaction.repo';

const themeStore = useThemeStore();
const accountStore = useAccountStore();
const budgetStore = useBudgetStore();
const categoryStore = useCategoryStore();
const transactionStore = useTransactionStore();
const securityStore = useSecurityStore();
const authStore = useAuthStore();
const router = useRouter();
const displayUsername = computed(() => authStore.currentUser || authStore.profile?.username || '记账用户');
const displayAvatar = computed(() => authStore.profile?.avatar || displayUsername.value.slice(0, 1) || '用');
const avatarIsImage = computed(() => displayAvatar.value.startsWith('data:image/'));
const avatarPresets = ['用', '😀', '😎', '🐱', '🦊', '🐼', '🌟', '🍀'];
const themeOpen = ref(false);
const avatarOpen = ref(false);
const accountOpen = ref(false);
const budgetOpen = ref(false);
const exportOpen = ref(false);
const securityOpen = ref(false);
const accountEditorOpen = ref(false);
const editingAccountId = ref('');
const accountName = ref('');
const accountKind = ref<AccountKind>('cash');
const accountBalance = ref(0);
const budgetInput = ref(0);
const exportRange = ref<'month' | 'all' | 'custom'>('month');
const exportDateRange = ref<[string, string] | null>(null);
const importInputRef = ref<HTMLInputElement | null>(null);
const avatarInputRef = ref<HTMLInputElement | null>(null);
const importConfirmOpen = ref(false);
const importConflictMode = ref<ImportConflictMode>('overwrite');
const pendingImportPayload = shallowRef<{
  transactions: Transaction[];
  categories: typeof categoryStore.all;
  accounts: typeof accountStore.all;
} | null>(null);
const importPreview = ref({
  fileName: '',
  transactionsCount: 0,
  categoriesCount: 0,
  accountsCount: 0,
  txConflictCount: 0,
  categoryConflictCount: 0,
  accountConflictCount: 0,
});
const exportRangeOptions = [
  { label: '本月', value: 'month' },
  { label: '全部', value: 'all' },
  { label: '自定义', value: 'custom' },
];

function promptPin(title: string) {
  return ElMessageBox.prompt('请输入 4-12 位数字 PIN', title, {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /^\d{4,12}$/,
    inputErrorMessage: 'PIN 仅支持 4-12 位数字',
  });
}

function normalizeTransactions(input: unknown): Transaction[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((item): item is Partial<Transaction> => Boolean(item && typeof item === 'object'))
    .map((item) => {
      const happenedAt = item.happenedAt || new Date().toISOString();
      const monthKey = item.monthKey || happenedAt.slice(0, 7);
      const txType: Transaction['type'] = item.type === 'income' ? 'income' : 'expense';
      return {
        id: item.id || `tx-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
        type: txType,
        amount: Number(item.amount || 0),
        categoryId: item.categoryId || '其他',
        note: item.note,
        image: item.image,
        accountId: item.accountId,
        happenedAt,
        monthKey,
        createdAt: item.createdAt || new Date().toISOString(),
        updatedAt: item.updatedAt || new Date().toISOString(),
      };
    })
    .filter((t) => Number.isFinite(t.amount));
}

function normalizeCategories(input: unknown): typeof categoryStore.all {
  if (!Array.isArray(input)) return [];
  return input
    .filter((item): item is (typeof categoryStore.all)[number] => Boolean(item && typeof item === 'object'))
    .map((item, index) => ({
      id: item.id || `cat-${Date.now()}-${index}`,
      type: item.type === 'income' ? 'income' : 'expense',
      name: item.name || `分类${index + 1}`,
      icon: item.icon,
      color: item.color,
      sort: Number(item.sort || index + 1),
      parentId: item.parentId,
      enabled: item.enabled !== false,
    }));
}

function normalizeAccounts(input: unknown): typeof accountStore.all {
  if (!Array.isArray(input)) return [];
  return input
    .filter((item): item is (typeof accountStore.all)[number] => Boolean(item && typeof item === 'object'))
    .map((item, index) => ({
      id: item.id || `acc-${Date.now()}-${index}`,
      name: item.name || `账户${index + 1}`,
      kind:
        item.kind === 'cash' || item.kind === 'bank' || item.kind === 'wallet' || item.kind === 'other'
          ? item.kind
          : 'other',
      balance: Number(item.balance || 0),
      currency: item.currency || 'CNY',
      enabled: item.enabled !== false,
      sort: Number(item.sort || index + 1),
    }));
}

const themeOptions: Array<{ key: ThemeSetting['themeKey']; label: string; color: string }> = [
  { key: 'classic-blue', label: '经典蓝', color: '#0d4a7a' },
  { key: 'silent-purple', label: '静谧紫', color: '#6f57d2' },
  { key: 'forest-green', label: '森系绿', color: '#2c8a54' },
  { key: 'dark-night', label: '暗夜黑', color: '#394250' },
];

function pickTheme(key: ThemeSetting['themeKey']) {
  themeStore.setTheme(key);
  themeStore.setDarkMode(key === 'dark-night');
  document.documentElement.classList.toggle('dark-night', key === 'dark-night');
  themeOpen.value = false;
  ElMessage.success('已切换主题');
}

function pickPresetAvatar(avatar: string) {
  authStore.setAvatar(avatar);
  ElMessage.success('头像已更新');
}

function triggerAvatarUpload() {
  avatarInputRef.value?.click();
}

async function onAvatarFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请上传图片文件');
    input.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const result = typeof reader.result === 'string' ? reader.result : '';
    if (!result) {
      ElMessage.error('头像读取失败');
      return;
    }
    authStore.setAvatar(result);
    ElMessage.success('头像已更新');
  };
  reader.onerror = () => {
    ElMessage.error('头像读取失败');
  };
  reader.readAsDataURL(file);
  input.value = '';
}

function resetAvatar() {
  authStore.setAvatar(displayUsername.value.slice(0, 1) || '用');
  ElMessage.success('已重置默认头像');
}

async function openSetPin() {
  try {
    const first = await promptPin('设置 PIN');
    const second = await ElMessageBox.prompt('请再次输入 PIN 确认', '确认 PIN', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /^\d{4,12}$/,
      inputErrorMessage: 'PIN 仅支持 4-12 位数字',
    });
    if (first.value !== second.value) {
      ElMessage.warning('两次 PIN 不一致');
      return;
    }
    securityStore.setPin(first.value);
    ElMessage.success('PIN 设置成功');
  } catch {
    // 用户取消
  }
}

function onPinSwitch(value: string | number | boolean) {
  if (value) {
    void openSetPin();
    return;
  }
  clearPin();
}

function onAutoLockChange(value: string | number | null | undefined) {
  const minutes = Number(value || 5);
  securityStore.setAutoLockMinutes(minutes);
}

async function clearPin() {
  try {
    await ElMessageBox.confirm('关闭后将不再需要 PIN 解锁，是否继续？', '提示', {
      type: 'warning',
    });
    securityStore.clearPin();
    ElMessage.success('已关闭 PIN');
  } catch {
    // 用户取消
  }
}

async function logout() {
  try {
    await ElMessageBox.confirm('退出后需要重新登录，是否继续？', '退出登录', {
      type: 'warning',
    });
    authStore.logout();
    securityStore.unlock();
    ElMessage.success('已退出');
    await router.replace('/auth?mode=login');
  } catch {
    // 用户取消
  }
}

const usedAmount = computed(() =>
  transactionStore.currentMonthItems
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0),
);
const remainAmount = computed(() => budgetStore.limitAmount - usedAmount.value);

function kindLabel(kind: AccountKind) {
  if (kind === 'cash') return '现金';
  if (kind === 'bank') return '银行卡';
  if (kind === 'wallet') return '钱包';
  return '其他';
}

function openCreateAccount() {
  editingAccountId.value = '';
  accountName.value = '';
  accountKind.value = 'cash';
  accountBalance.value = 0;
  accountEditorOpen.value = true;
}

function editAccount(id: string) {
  const acc = accountStore.all.find((a) => a.id === id);
  if (!acc) return;
  editingAccountId.value = id;
  accountName.value = acc.name;
  accountKind.value = acc.kind;
  accountBalance.value = acc.balance;
  accountEditorOpen.value = true;
}

async function submitAccount() {
  if (!accountName.value.trim()) {
    ElMessage.warning('请输入账户名称');
    return;
  }
  if (editingAccountId.value) {
    await accountStore.updateAccount(editingAccountId.value, {
      name: accountName.value.trim(),
      kind: accountKind.value,
      balance: Number(accountBalance.value || 0),
    });
    ElMessage.success('账户已更新');
  } else {
    await accountStore.addAccount({
      name: accountName.value.trim(),
      kind: accountKind.value,
      balance: Number(accountBalance.value || 0),
    });
    ElMessage.success('账户已新增');
  }
  accountEditorOpen.value = false;
}

async function toggleAccount(id: string) {
  await accountStore.toggleEnabled(id);
}

async function saveBudget() {
  await budgetStore.setBudget(Number(budgetInput.value || 0));
  ElMessage.success('预算已保存');
}

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function escCsv(raw: string | number | undefined) {
  const value = raw === undefined ? '' : String(raw);
  return `"${value.split('"').join('""')}"`;
}

function accountDisplayName(id?: string) {
  if (!id) return '';
  return accountStore.all.find((a) => a.id === id)?.name ?? id;
}

function categoryDisplayName(id: string) {
  return categoryStore.all.find((c) => c.id === id)?.name ?? id;
}

const exportTransactions = computed(() => {
  if (exportRange.value === 'all') return transactionStore.allItems;
  if (exportRange.value === 'month') return transactionStore.currentMonthItems;
  if (!exportDateRange.value) return [];
  const [start, end] = exportDateRange.value;
  const startTs = new Date(`${start}T00:00:00`).getTime();
  const endTs = new Date(`${end}T23:59:59`).getTime();
  return transactionStore.allItems.filter((t) => {
    const ts = new Date(t.happenedAt).getTime();
    return ts >= startTs && ts <= endTs;
  });
});

function exportCsv() {
  if (!exportTransactions.value.length) {
    ElMessage.warning('暂无可导出数据');
    return;
  }
  const header = ['id', '时间', '类型', '金额', '分类', '账户', '备注'];
  const lines = exportTransactions.value.map((t) =>
    [
      escCsv(t.id),
      escCsv(t.happenedAt),
      escCsv(t.type === 'income' ? '收入' : '支出'),
      escCsv(t.amount),
      escCsv(categoryDisplayName(t.categoryId)),
      escCsv(accountDisplayName(t.accountId)),
      escCsv(t.note ?? ''),
    ].join(','),
  );
  const csv = `\uFEFF${header.map(escCsv).join(',')}\n${lines.join('\n')}`;
  const dateTag = new Date().toISOString().slice(0, 10);
  downloadTextFile(`ai-jizhang-${dateTag}.csv`, csv, 'text/csv;charset=utf-8');
  ElMessage.success('CSV 导出成功');
}

function exportJson() {
  if (!exportTransactions.value.length) {
    ElMessage.warning('暂无可导出数据');
    return;
  }
  const payload = {
    exportedAt: new Date().toISOString(),
    transactions: exportTransactions.value,
    categories: categoryStore.all,
    accounts: accountStore.all,
  };
  const dateTag = new Date().toISOString().slice(0, 10);
  downloadTextFile(`ai-jizhang-backup-${dateTag}.json`, JSON.stringify(payload, null, 2), 'application/json');
  ElMessage.success('JSON 备份导出成功');
}

function triggerImport() {
  importInputRef.value?.click();
}

async function onImportFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const payload = JSON.parse(text) as {
      transactions?: Transaction[];
      categories?: typeof categoryStore.all;
      accounts?: typeof accountStore.all;
    };

    const transactions = normalizeTransactions(payload.transactions);
    const categories = normalizeCategories(payload.categories);
    const accounts = normalizeAccounts(payload.accounts);

    if (!transactions.length && !categories.length && !accounts.length) {
      ElMessage.warning('文件中没有可导入数据');
      input.value = '';
      return;
    }

    const { transactionRepo } = await import('../../infra/db/repositories/transaction.repo');
    const { categoryRepo } = await import('../../infra/db/repositories/category.repo');
    const { accountRepo } = await import('../../infra/db/repositories/account.repo');
    const [txConflictCount, categoryConflictCount, accountConflictCount] = await Promise.all([
      transactionRepo.countExistingIds(transactions.map((item) => item.id)),
      categoryRepo.countExistingIds(categories.map((item) => item.id)),
      accountRepo.countExistingIds(accounts.map((item) => item.id)),
    ]);

    pendingImportPayload.value = { transactions, categories, accounts };
    importPreview.value = {
      fileName: file.name,
      transactionsCount: transactions.length,
      categoriesCount: categories.length,
      accountsCount: accounts.length,
      txConflictCount,
      categoryConflictCount,
      accountConflictCount,
    };
    importConflictMode.value = 'overwrite';
    importConfirmOpen.value = true;
  } catch (error) {
    const msg = error instanceof Error ? error.message : '未知错误';
    ElMessage.error(`导入失败：${msg}`);
    input.value = '';
  }
}

function cancelImport() {
  importConfirmOpen.value = false;
  pendingImportPayload.value = null;
  importPreview.value = {
    fileName: '',
    transactionsCount: 0,
    categoriesCount: 0,
    accountsCount: 0,
    txConflictCount: 0,
    categoryConflictCount: 0,
    accountConflictCount: 0,
  };
  if (importInputRef.value) importInputRef.value.value = '';
}

async function confirmImport() {
  const payload = pendingImportPayload.value;
  if (!payload) return;
  try {
    const totalConflictCount =
      importPreview.value.txConflictCount + importPreview.value.categoryConflictCount + importPreview.value.accountConflictCount;
    if (importConflictMode.value === 'skip' && totalConflictCount > 0) {
      ElMessage.warning(`检测到 ${totalConflictCount} 条冲突，已按策略取消导入`);
      cancelImport();
      return;
    }

    const plainTransactions = JSON.parse(JSON.stringify(toRaw(payload.transactions))) as Transaction[];
    const plainCategories = JSON.parse(JSON.stringify(toRaw(payload.categories))) as typeof categoryStore.all;
    const plainAccounts = JSON.parse(JSON.stringify(toRaw(payload.accounts))) as typeof accountStore.all;

    if (plainTransactions.length) {
      await transactionStore.importTransactions(plainTransactions, importConflictMode.value);
    }
    if (plainCategories.length) {
      const { categoryRepo } = await import('../../infra/db/repositories/category.repo');
      await categoryRepo.bulkImport(plainCategories, importConflictMode.value);
      await categoryStore.bootstrap();
    }
    if (plainAccounts.length) {
      const { accountRepo } = await import('../../infra/db/repositories/account.repo');
      await accountRepo.bulkImport(plainAccounts, importConflictMode.value);
      await accountStore.bootstrap();
    }
    ElMessage.success('导入完成');
  } catch (error) {
    const msg = error instanceof Error ? error.message : '未知错误';
    ElMessage.error(`导入失败：${msg}`);
  } finally {
    cancelImport();
  }
}

onMounted(async () => {
  await Promise.all([accountStore.bootstrap(), budgetStore.bootstrap(), transactionStore.bootstrap()]);
  await categoryStore.bootstrap();
  budgetInput.value = budgetStore.limitAmount;
});
</script>

<style scoped>
.hero {
  background: linear-gradient(125deg, var(--primary) 0%, #135a8f 52%, var(--accent) 100%);
  color: #fff;
  padding: 28px 16px 32px;
  display: flex;
  align-items: center;
  gap: 14px;
}

.avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.25);
  display: grid;
  place-items: center;
  font-size: 22px;
  font-weight: 700;
  overflow: hidden;
}

.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.nick {
  margin: 0;
  font-size: 18px;
  line-height: 1.1;
  font-weight: 700;
}

.sub {
  opacity: 0.9;
  font-size: 13px;
  line-height: 1.2;
}

.menu {
  margin-top: -18px;
  background: var(--card-bg);
  border-radius: 16px 16px 0 0;
  padding-top: 8px;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 15px 4px;
  border-bottom: 1px solid #edf1f7;
  font-size: 16px;
  line-height: 1.2;
}

.menu-item span:first-child {
  flex: 1;
}

.budget-tip {
  margin-right: 8px;
  color: var(--text-secondary);
  font-size: 13px;
}

.swatch {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  margin-right: 8px;
}

.arrow {
  color: var(--text-secondary);
  font-size: 14px;
}

.theme-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  padding: 8px 0 16px;
}

.theme-card {
  border: 1px solid #e8ecf4;
  border-radius: 12px;
  padding: 14px;
  background: var(--card-bg);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-size: 15px;
}

.theme-card.active {
  border-color: var(--primary);
  box-shadow: 0 0 0 2px var(--primary-soft);
}

.theme-card .dot {
  width: 28px;
  height: 28px;
  border-radius: 50%;
}

.account-toolbar {
  margin-bottom: 10px;
}

.account-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #edf1f7;
  padding: 12px 0;
}

.account-name {
  margin: 0;
  font-size: 16px;
  line-height: 1.1;
  font-weight: 600;
}

.account-meta {
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.2;
}

.budget-card {
  background: var(--primary-soft);
  border-radius: 10px;
  padding: 10px 12px;
  margin-bottom: 12px;
}

.budget-card p {
  margin: 4px 0;
  font-size: 15px;
}

.budget-card .warn {
  color: #d74d4d;
  font-weight: 600;
}

.export-card {
  background: var(--primary-soft);
  border-radius: 10px;
  padding: 10px 12px;
  margin-bottom: 12px;
}

.export-title {
  margin: 0 0 4px;
  font-size: 15px;
  line-height: 1.2;
  font-weight: 600;
}

.export-form {
  margin-bottom: 10px;
}

.hidden-input {
  display: none;
}

.import-preview p {
  margin: 8px 0;
}

.import-preview .warn {
  color: #d74d4d;
  margin-top: 10px;
}

.import-form {
  margin-top: 10px;
}

.security-actions {
  display: flex;
  gap: 10px;
  margin-top: 4px;
}

.security-tip {
  margin: 12px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
}

.hint {
  margin-left: 8px;
  color: var(--text-secondary);
  font-size: 13px;
}

.avatar-tip {
  margin: 0 0 10px;
  color: var(--text-secondary);
  font-size: 13px;
}

.avatar-preset-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-bottom: 14px;
}

.avatar-preset {
  border: 1px solid #e8ecf4;
  border-radius: 10px;
  background: #fff;
  height: 44px;
  font-size: 20px;
}

.avatar-preset.active {
  border-color: var(--primary);
  box-shadow: 0 0 0 2px var(--primary-soft);
}

.danger-item span:first-child {
  color: #d74d4d;
}
</style>
