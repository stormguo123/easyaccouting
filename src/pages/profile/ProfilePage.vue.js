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
const accountKind = ref('cash');
const accountBalance = ref(0);
const budgetInput = ref(0);
const exportRange = ref('month');
const exportDateRange = ref(null);
const importInputRef = ref(null);
const avatarInputRef = ref(null);
const importConfirmOpen = ref(false);
const importConflictMode = ref('overwrite');
const pendingImportPayload = shallowRef(null);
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
function promptPin(title) {
    return ElMessageBox.prompt('请输入 4-12 位数字 PIN', title, {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern: /^\d{4,12}$/,
        inputErrorMessage: 'PIN 仅支持 4-12 位数字',
    });
}
function normalizeTransactions(input) {
    if (!Array.isArray(input))
        return [];
    return input
        .filter((item) => Boolean(item && typeof item === 'object'))
        .map((item) => {
        const happenedAt = item.happenedAt || new Date().toISOString();
        const monthKey = item.monthKey || happenedAt.slice(0, 7);
        const txType = item.type === 'income' ? 'income' : 'expense';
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
function normalizeCategories(input) {
    if (!Array.isArray(input))
        return [];
    return input
        .filter((item) => Boolean(item && typeof item === 'object'))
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
function normalizeAccounts(input) {
    if (!Array.isArray(input))
        return [];
    return input
        .filter((item) => Boolean(item && typeof item === 'object'))
        .map((item, index) => ({
        id: item.id || `acc-${Date.now()}-${index}`,
        name: item.name || `账户${index + 1}`,
        kind: item.kind === 'cash' || item.kind === 'bank' || item.kind === 'wallet' || item.kind === 'other'
            ? item.kind
            : 'other',
        balance: Number(item.balance || 0),
        currency: item.currency || 'CNY',
        enabled: item.enabled !== false,
        sort: Number(item.sort || index + 1),
    }));
}
const themeOptions = [
    { key: 'classic-blue', label: '经典蓝', color: '#0d4a7a' },
    { key: 'silent-purple', label: '静谧紫', color: '#6f57d2' },
    { key: 'forest-green', label: '森系绿', color: '#2c8a54' },
    { key: 'dark-night', label: '暗夜黑', color: '#394250' },
];
function pickTheme(key) {
    themeStore.setTheme(key);
    themeStore.setDarkMode(key === 'dark-night');
    document.documentElement.classList.toggle('dark-night', key === 'dark-night');
    themeOpen.value = false;
    ElMessage.success('已切换主题');
}
function pickPresetAvatar(avatar) {
    authStore.setAvatar(avatar);
    ElMessage.success('头像已更新');
}
function triggerAvatarUpload() {
    avatarInputRef.value?.click();
}
async function onAvatarFileChange(event) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file)
        return;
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
    }
    catch {
        // 用户取消
    }
}
function onPinSwitch(value) {
    if (value) {
        void openSetPin();
        return;
    }
    clearPin();
}
function onAutoLockChange(value) {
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
    }
    catch {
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
    }
    catch {
        // 用户取消
    }
}
const usedAmount = computed(() => transactionStore.currentMonthItems
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0));
const remainAmount = computed(() => budgetStore.limitAmount - usedAmount.value);
function kindLabel(kind) {
    if (kind === 'cash')
        return '现金';
    if (kind === 'bank')
        return '银行卡';
    if (kind === 'wallet')
        return '钱包';
    return '其他';
}
function openCreateAccount() {
    editingAccountId.value = '';
    accountName.value = '';
    accountKind.value = 'cash';
    accountBalance.value = 0;
    accountEditorOpen.value = true;
}
function editAccount(id) {
    const acc = accountStore.all.find((a) => a.id === id);
    if (!acc)
        return;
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
    }
    else {
        await accountStore.addAccount({
            name: accountName.value.trim(),
            kind: accountKind.value,
            balance: Number(accountBalance.value || 0),
        });
        ElMessage.success('账户已新增');
    }
    accountEditorOpen.value = false;
}
async function toggleAccount(id) {
    await accountStore.toggleEnabled(id);
}
async function saveBudget() {
    await budgetStore.setBudget(Number(budgetInput.value || 0));
    ElMessage.success('预算已保存');
}
function downloadTextFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}
function escCsv(raw) {
    const value = raw === undefined ? '' : String(raw);
    return `"${value.split('"').join('""')}"`;
}
function accountDisplayName(id) {
    if (!id)
        return '';
    return accountStore.all.find((a) => a.id === id)?.name ?? id;
}
function categoryDisplayName(id) {
    return categoryStore.all.find((c) => c.id === id)?.name ?? id;
}
const exportTransactions = computed(() => {
    if (exportRange.value === 'all')
        return transactionStore.allItems;
    if (exportRange.value === 'month')
        return transactionStore.currentMonthItems;
    if (!exportDateRange.value)
        return [];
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
    const lines = exportTransactions.value.map((t) => [
        escCsv(t.id),
        escCsv(t.happenedAt),
        escCsv(t.type === 'income' ? '收入' : '支出'),
        escCsv(t.amount),
        escCsv(categoryDisplayName(t.categoryId)),
        escCsv(accountDisplayName(t.accountId)),
        escCsv(t.note ?? ''),
    ].join(','));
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
async function onImportFileChange(event) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file)
        return;
    try {
        const text = await file.text();
        const payload = JSON.parse(text);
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
    }
    catch (error) {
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
    if (importInputRef.value)
        importInputRef.value.value = '';
}
async function confirmImport() {
    const payload = pendingImportPayload.value;
    if (!payload)
        return;
    try {
        const totalConflictCount = importPreview.value.txConflictCount + importPreview.value.categoryConflictCount + importPreview.value.accountConflictCount;
        if (importConflictMode.value === 'skip' && totalConflictCount > 0) {
            ElMessage.warning(`检测到 ${totalConflictCount} 条冲突，已按策略取消导入`);
            cancelImport();
            return;
        }
        const plainTransactions = JSON.parse(JSON.stringify(toRaw(payload.transactions)));
        const plainCategories = JSON.parse(JSON.stringify(toRaw(payload.categories)));
        const plainAccounts = JSON.parse(JSON.stringify(toRaw(payload.accounts)));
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
    }
    catch (error) {
        const msg = error instanceof Error ? error.message : '未知错误';
        ElMessage.error(`导入失败：${msg}`);
    }
    finally {
        cancelImport();
    }
}
onMounted(async () => {
    await Promise.all([accountStore.bootstrap(), budgetStore.bootstrap(), transactionStore.bootstrap()]);
    await categoryStore.bootstrap();
    budgetInput.value = budgetStore.limitAmount;
});
const __VLS_ctx = {
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['menu-item']} */ ;
/** @type {__VLS_StyleScopedClasses['theme-card']} */ ;
/** @type {__VLS_StyleScopedClasses['theme-card']} */ ;
/** @type {__VLS_StyleScopedClasses['budget-card']} */ ;
/** @type {__VLS_StyleScopedClasses['budget-card']} */ ;
/** @type {__VLS_StyleScopedClasses['import-preview']} */ ;
/** @type {__VLS_StyleScopedClasses['warn']} */ ;
/** @type {__VLS_StyleScopedClasses['avatar-preset']} */ ;
/** @type {__VLS_StyleScopedClasses['active']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.header, __VLS_intrinsics.header)({
    ...{ class: "hero" },
});
/** @type {__VLS_StyleScopedClasses['hero']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "avatar" },
});
/** @type {__VLS_StyleScopedClasses['avatar']} */ ;
if (__VLS_ctx.avatarIsImage) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.img)({
        src: (__VLS_ctx.displayAvatar),
        alt: "avatar",
        ...{ class: "avatar-image" },
    });
    /** @type {__VLS_StyleScopedClasses['avatar-image']} */ ;
}
else {
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_ctx.displayAvatar);
}
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
    ...{ class: "nick" },
});
/** @type {__VLS_StyleScopedClasses['nick']} */ ;
(__VLS_ctx.displayUsername);
__VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({
    ...{ class: "sub" },
});
/** @type {__VLS_StyleScopedClasses['sub']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "page-wrap menu" },
});
/** @type {__VLS_StyleScopedClasses['page-wrap']} */ ;
/** @type {__VLS_StyleScopedClasses['menu']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.themeOpen = true;
            // @ts-ignore
            [avatarIsImage, displayAvatar, displayAvatar, displayUsername, themeOpen,];
        } },
    ...{ class: "menu-item" },
});
/** @type {__VLS_StyleScopedClasses['menu-item']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.span)({
    ...{ class: "swatch" },
    ...{ style: ({ background: __VLS_ctx.themeStore.palette.primary }) },
});
/** @type {__VLS_StyleScopedClasses['swatch']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
    ...{ class: "arrow" },
});
/** @type {__VLS_StyleScopedClasses['arrow']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.avatarOpen = true;
            // @ts-ignore
            [themeStore, avatarOpen,];
        } },
    ...{ class: "menu-item" },
});
/** @type {__VLS_StyleScopedClasses['menu-item']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
    ...{ class: "arrow" },
});
/** @type {__VLS_StyleScopedClasses['arrow']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.budgetOpen = true;
            // @ts-ignore
            [budgetOpen,];
        } },
    ...{ class: "menu-item" },
});
/** @type {__VLS_StyleScopedClasses['menu-item']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
if (__VLS_ctx.budgetStore.limitAmount > 0) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({
        ...{ class: "budget-tip" },
    });
    /** @type {__VLS_StyleScopedClasses['budget-tip']} */ ;
    (__VLS_ctx.usedAmount.toFixed(0));
    (__VLS_ctx.budgetStore.limitAmount.toFixed(0));
}
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
    ...{ class: "arrow" },
});
/** @type {__VLS_StyleScopedClasses['arrow']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.accountOpen = true;
            // @ts-ignore
            [budgetStore, budgetStore, usedAmount, accountOpen,];
        } },
    ...{ class: "menu-item" },
});
/** @type {__VLS_StyleScopedClasses['menu-item']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
    ...{ class: "arrow" },
});
/** @type {__VLS_StyleScopedClasses['arrow']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.exportOpen = true;
            // @ts-ignore
            [exportOpen,];
        } },
    ...{ class: "menu-item" },
});
/** @type {__VLS_StyleScopedClasses['menu-item']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
    ...{ class: "arrow" },
});
/** @type {__VLS_StyleScopedClasses['arrow']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ onClick: (...[$event]) => {
            __VLS_ctx.securityOpen = true;
            // @ts-ignore
            [securityOpen,];
        } },
    ...{ class: "menu-item" },
});
/** @type {__VLS_StyleScopedClasses['menu-item']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
if (__VLS_ctx.securityStore.isPinEnabled) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({
        ...{ class: "budget-tip" },
    });
    /** @type {__VLS_StyleScopedClasses['budget-tip']} */ ;
    (__VLS_ctx.securityStore.setting.autoLockMinutes);
}
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
    ...{ class: "arrow" },
});
/** @type {__VLS_StyleScopedClasses['arrow']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ onClick: (__VLS_ctx.logout) },
    ...{ class: "menu-item danger-item" },
});
/** @type {__VLS_StyleScopedClasses['menu-item']} */ ;
/** @type {__VLS_StyleScopedClasses['danger-item']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
__VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
    ...{ class: "arrow" },
});
/** @type {__VLS_StyleScopedClasses['arrow']} */ ;
let __VLS_0;
/** @ts-ignore @type {typeof __VLS_components.elDrawer | typeof __VLS_components.ElDrawer | typeof __VLS_components.elDrawer | typeof __VLS_components.ElDrawer} */
elDrawer;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new __VLS_0({
    modelValue: (__VLS_ctx.themeOpen),
    title: "主题选择",
    direction: "btt",
    size: "42%",
}));
const __VLS_2 = __VLS_1({
    modelValue: (__VLS_ctx.themeOpen),
    title: "主题选择",
    direction: "btt",
    size: "42%",
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
const { default: __VLS_5 } = __VLS_3.slots;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "theme-grid" },
});
/** @type {__VLS_StyleScopedClasses['theme-grid']} */ ;
for (const [opt] of __VLS_vFor((__VLS_ctx.themeOptions))) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.pickTheme(opt.key);
                // @ts-ignore
                [themeOpen, securityStore, securityStore, logout, themeOptions, pickTheme,];
            } },
        key: (opt.key),
        type: "button",
        ...{ class: "theme-card" },
        ...{ class: ({ active: __VLS_ctx.themeStore.setting.themeKey === opt.key }) },
    });
    /** @type {__VLS_StyleScopedClasses['theme-card']} */ ;
    /** @type {__VLS_StyleScopedClasses['active']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
        ...{ class: "dot" },
        ...{ style: ({ background: opt.color }) },
    });
    /** @type {__VLS_StyleScopedClasses['dot']} */ ;
    (opt.label);
    // @ts-ignore
    [themeStore,];
}
// @ts-ignore
[];
var __VLS_3;
let __VLS_6;
/** @ts-ignore @type {typeof __VLS_components.elDialog | typeof __VLS_components.ElDialog | typeof __VLS_components.elDialog | typeof __VLS_components.ElDialog} */
elDialog;
// @ts-ignore
const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new __VLS_6({
    modelValue: (__VLS_ctx.avatarOpen),
    title: "用户图标",
    width: "90%",
}));
const __VLS_8 = __VLS_7({
    modelValue: (__VLS_ctx.avatarOpen),
    title: "用户图标",
    width: "90%",
}, ...__VLS_functionalComponentArgsRest(__VLS_7));
const { default: __VLS_11 } = __VLS_9.slots;
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
    ...{ class: "avatar-tip" },
});
/** @type {__VLS_StyleScopedClasses['avatar-tip']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "avatar-preset-grid" },
});
/** @type {__VLS_StyleScopedClasses['avatar-preset-grid']} */ ;
for (const [item] of __VLS_vFor((__VLS_ctx.avatarPresets))) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.pickPresetAvatar(item);
                // @ts-ignore
                [avatarOpen, avatarPresets, pickPresetAvatar,];
            } },
        key: (item),
        type: "button",
        ...{ class: "avatar-preset" },
        ...{ class: ({ active: __VLS_ctx.displayAvatar === item && !__VLS_ctx.avatarIsImage }) },
    });
    /** @type {__VLS_StyleScopedClasses['avatar-preset']} */ ;
    /** @type {__VLS_StyleScopedClasses['active']} */ ;
    (item);
    // @ts-ignore
    [avatarIsImage, displayAvatar,];
}
let __VLS_12;
/** @ts-ignore @type {typeof __VLS_components.elSpace | typeof __VLS_components.ElSpace | typeof __VLS_components.elSpace | typeof __VLS_components.ElSpace} */
elSpace;
// @ts-ignore
const __VLS_13 = __VLS_asFunctionalComponent1(__VLS_12, new __VLS_12({}));
const __VLS_14 = __VLS_13({}, ...__VLS_functionalComponentArgsRest(__VLS_13));
const { default: __VLS_17 } = __VLS_15.slots;
let __VLS_18;
/** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
elButton;
// @ts-ignore
const __VLS_19 = __VLS_asFunctionalComponent1(__VLS_18, new __VLS_18({
    ...{ 'onClick': {} },
}));
const __VLS_20 = __VLS_19({
    ...{ 'onClick': {} },
}, ...__VLS_functionalComponentArgsRest(__VLS_19));
let __VLS_23;
const __VLS_24 = ({ click: {} },
    { onClick: (__VLS_ctx.triggerAvatarUpload) });
const { default: __VLS_25 } = __VLS_21.slots;
// @ts-ignore
[triggerAvatarUpload,];
var __VLS_21;
var __VLS_22;
let __VLS_26;
/** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
elButton;
// @ts-ignore
const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new __VLS_26({
    ...{ 'onClick': {} },
    type: "danger",
    plain: true,
}));
const __VLS_28 = __VLS_27({
    ...{ 'onClick': {} },
    type: "danger",
    plain: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_27));
let __VLS_31;
const __VLS_32 = ({ click: {} },
    { onClick: (__VLS_ctx.resetAvatar) });
const { default: __VLS_33 } = __VLS_29.slots;
// @ts-ignore
[resetAvatar,];
var __VLS_29;
var __VLS_30;
// @ts-ignore
[];
var __VLS_15;
__VLS_asFunctionalElement1(__VLS_intrinsics.input)({
    ...{ onChange: (__VLS_ctx.onAvatarFileChange) },
    ref: "avatarInputRef",
    type: "file",
    accept: "image/*",
    ...{ class: "hidden-input" },
});
/** @type {__VLS_StyleScopedClasses['hidden-input']} */ ;
// @ts-ignore
[onAvatarFileChange,];
var __VLS_9;
let __VLS_34;
/** @ts-ignore @type {typeof __VLS_components.elDrawer | typeof __VLS_components.ElDrawer | typeof __VLS_components.elDrawer | typeof __VLS_components.ElDrawer} */
elDrawer;
// @ts-ignore
const __VLS_35 = __VLS_asFunctionalComponent1(__VLS_34, new __VLS_34({
    modelValue: (__VLS_ctx.budgetOpen),
    title: "预算管理",
    direction: "rtl",
    size: "88%",
}));
const __VLS_36 = __VLS_35({
    modelValue: (__VLS_ctx.budgetOpen),
    title: "预算管理",
    direction: "rtl",
    size: "88%",
}, ...__VLS_functionalComponentArgsRest(__VLS_35));
const { default: __VLS_39 } = __VLS_37.slots;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "budget-card" },
});
/** @type {__VLS_StyleScopedClasses['budget-card']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
(__VLS_ctx.budgetStore.monthKey);
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
(__VLS_ctx.usedAmount.toFixed(2));
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
(__VLS_ctx.budgetStore.limitAmount.toFixed(2));
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
    ...{ class: ({ warn: __VLS_ctx.remainAmount < 0 }) },
});
/** @type {__VLS_StyleScopedClasses['warn']} */ ;
(__VLS_ctx.remainAmount >= 0 ? '剩余' : '超额');
(Math.abs(__VLS_ctx.remainAmount).toFixed(2));
let __VLS_40;
/** @ts-ignore @type {typeof __VLS_components.elForm | typeof __VLS_components.ElForm | typeof __VLS_components.elForm | typeof __VLS_components.ElForm} */
elForm;
// @ts-ignore
const __VLS_41 = __VLS_asFunctionalComponent1(__VLS_40, new __VLS_40({
    labelWidth: "80px",
}));
const __VLS_42 = __VLS_41({
    labelWidth: "80px",
}, ...__VLS_functionalComponentArgsRest(__VLS_41));
const { default: __VLS_45 } = __VLS_43.slots;
let __VLS_46;
/** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
elFormItem;
// @ts-ignore
const __VLS_47 = __VLS_asFunctionalComponent1(__VLS_46, new __VLS_46({
    label: "月预算",
}));
const __VLS_48 = __VLS_47({
    label: "月预算",
}, ...__VLS_functionalComponentArgsRest(__VLS_47));
const { default: __VLS_51 } = __VLS_49.slots;
let __VLS_52;
/** @ts-ignore @type {typeof __VLS_components.elInputNumber | typeof __VLS_components.ElInputNumber} */
elInputNumber;
// @ts-ignore
const __VLS_53 = __VLS_asFunctionalComponent1(__VLS_52, new __VLS_52({
    modelValue: (__VLS_ctx.budgetInput),
    min: (0),
    precision: (2),
    step: (100),
}));
const __VLS_54 = __VLS_53({
    modelValue: (__VLS_ctx.budgetInput),
    min: (0),
    precision: (2),
    step: (100),
}, ...__VLS_functionalComponentArgsRest(__VLS_53));
// @ts-ignore
[budgetOpen, budgetStore, budgetStore, usedAmount, remainAmount, remainAmount, remainAmount, budgetInput,];
var __VLS_49;
// @ts-ignore
[];
var __VLS_43;
let __VLS_57;
/** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
elButton;
// @ts-ignore
const __VLS_58 = __VLS_asFunctionalComponent1(__VLS_57, new __VLS_57({
    ...{ 'onClick': {} },
    type: "primary",
}));
const __VLS_59 = __VLS_58({
    ...{ 'onClick': {} },
    type: "primary",
}, ...__VLS_functionalComponentArgsRest(__VLS_58));
let __VLS_62;
const __VLS_63 = ({ click: {} },
    { onClick: (__VLS_ctx.saveBudget) });
const { default: __VLS_64 } = __VLS_60.slots;
// @ts-ignore
[saveBudget,];
var __VLS_60;
var __VLS_61;
// @ts-ignore
[];
var __VLS_37;
let __VLS_65;
/** @ts-ignore @type {typeof __VLS_components.elDrawer | typeof __VLS_components.ElDrawer | typeof __VLS_components.elDrawer | typeof __VLS_components.ElDrawer} */
elDrawer;
// @ts-ignore
const __VLS_66 = __VLS_asFunctionalComponent1(__VLS_65, new __VLS_65({
    modelValue: (__VLS_ctx.accountOpen),
    title: "资产管理",
    direction: "rtl",
    size: "88%",
}));
const __VLS_67 = __VLS_66({
    modelValue: (__VLS_ctx.accountOpen),
    title: "资产管理",
    direction: "rtl",
    size: "88%",
}, ...__VLS_functionalComponentArgsRest(__VLS_66));
const { default: __VLS_70 } = __VLS_68.slots;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "account-toolbar" },
});
/** @type {__VLS_StyleScopedClasses['account-toolbar']} */ ;
let __VLS_71;
/** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
elButton;
// @ts-ignore
const __VLS_72 = __VLS_asFunctionalComponent1(__VLS_71, new __VLS_71({
    ...{ 'onClick': {} },
    type: "primary",
}));
const __VLS_73 = __VLS_72({
    ...{ 'onClick': {} },
    type: "primary",
}, ...__VLS_functionalComponentArgsRest(__VLS_72));
let __VLS_76;
const __VLS_77 = ({ click: {} },
    { onClick: (__VLS_ctx.openCreateAccount) });
const { default: __VLS_78 } = __VLS_74.slots;
// @ts-ignore
[accountOpen, openCreateAccount,];
var __VLS_74;
var __VLS_75;
for (const [acc] of __VLS_vFor((__VLS_ctx.accountStore.all))) {
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        key: (acc.id),
        ...{ class: "account-row" },
    });
    /** @type {__VLS_StyleScopedClasses['account-row']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "account-name" },
    });
    /** @type {__VLS_StyleScopedClasses['account-name']} */ ;
    (acc.name);
    __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({
        ...{ class: "account-meta" },
    });
    /** @type {__VLS_StyleScopedClasses['account-meta']} */ ;
    (__VLS_ctx.kindLabel(acc.kind));
    (acc.balance.toFixed(2));
    (acc.currency);
    let __VLS_79;
    /** @ts-ignore @type {typeof __VLS_components.elSpace | typeof __VLS_components.ElSpace | typeof __VLS_components.elSpace | typeof __VLS_components.ElSpace} */
    elSpace;
    // @ts-ignore
    const __VLS_80 = __VLS_asFunctionalComponent1(__VLS_79, new __VLS_79({}));
    const __VLS_81 = __VLS_80({}, ...__VLS_functionalComponentArgsRest(__VLS_80));
    const { default: __VLS_84 } = __VLS_82.slots;
    let __VLS_85;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_86 = __VLS_asFunctionalComponent1(__VLS_85, new __VLS_85({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }));
    const __VLS_87 = __VLS_86({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_86));
    let __VLS_90;
    const __VLS_91 = ({ click: {} },
        { onClick: (...[$event]) => {
                __VLS_ctx.editAccount(acc.id);
                // @ts-ignore
                [accountStore, kindLabel, editAccount,];
            } });
    const { default: __VLS_92 } = __VLS_88.slots;
    // @ts-ignore
    [];
    var __VLS_88;
    var __VLS_89;
    let __VLS_93;
    /** @ts-ignore @type {typeof __VLS_components.elSwitch | typeof __VLS_components.ElSwitch} */
    elSwitch;
    // @ts-ignore
    const __VLS_94 = __VLS_asFunctionalComponent1(__VLS_93, new __VLS_93({
        ...{ 'onChange': {} },
        modelValue: (acc.enabled),
    }));
    const __VLS_95 = __VLS_94({
        ...{ 'onChange': {} },
        modelValue: (acc.enabled),
    }, ...__VLS_functionalComponentArgsRest(__VLS_94));
    let __VLS_98;
    const __VLS_99 = ({ change: {} },
        { onChange: (...[$event]) => {
                __VLS_ctx.toggleAccount(acc.id);
                // @ts-ignore
                [toggleAccount,];
            } });
    var __VLS_96;
    var __VLS_97;
    // @ts-ignore
    [];
    var __VLS_82;
    // @ts-ignore
    [];
}
// @ts-ignore
[];
var __VLS_68;
let __VLS_100;
/** @ts-ignore @type {typeof __VLS_components.elDrawer | typeof __VLS_components.ElDrawer | typeof __VLS_components.elDrawer | typeof __VLS_components.ElDrawer} */
elDrawer;
// @ts-ignore
const __VLS_101 = __VLS_asFunctionalComponent1(__VLS_100, new __VLS_100({
    modelValue: (__VLS_ctx.exportOpen),
    title: "数据导出",
    direction: "rtl",
    size: "88%",
}));
const __VLS_102 = __VLS_101({
    modelValue: (__VLS_ctx.exportOpen),
    title: "数据导出",
    direction: "rtl",
    size: "88%",
}, ...__VLS_functionalComponentArgsRest(__VLS_101));
const { default: __VLS_105 } = __VLS_103.slots;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "export-card" },
});
/** @type {__VLS_StyleScopedClasses['export-card']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
    ...{ class: "export-title" },
});
/** @type {__VLS_StyleScopedClasses['export-title']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
let __VLS_106;
/** @ts-ignore @type {typeof __VLS_components.elForm | typeof __VLS_components.ElForm | typeof __VLS_components.elForm | typeof __VLS_components.ElForm} */
elForm;
// @ts-ignore
const __VLS_107 = __VLS_asFunctionalComponent1(__VLS_106, new __VLS_106({
    labelWidth: "86px",
    ...{ class: "export-form" },
}));
const __VLS_108 = __VLS_107({
    labelWidth: "86px",
    ...{ class: "export-form" },
}, ...__VLS_functionalComponentArgsRest(__VLS_107));
/** @type {__VLS_StyleScopedClasses['export-form']} */ ;
const { default: __VLS_111 } = __VLS_109.slots;
let __VLS_112;
/** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
elFormItem;
// @ts-ignore
const __VLS_113 = __VLS_asFunctionalComponent1(__VLS_112, new __VLS_112({
    label: "导出范围",
}));
const __VLS_114 = __VLS_113({
    label: "导出范围",
}, ...__VLS_functionalComponentArgsRest(__VLS_113));
const { default: __VLS_117 } = __VLS_115.slots;
let __VLS_118;
/** @ts-ignore @type {typeof __VLS_components.elSegmented | typeof __VLS_components.ElSegmented} */
elSegmented;
// @ts-ignore
const __VLS_119 = __VLS_asFunctionalComponent1(__VLS_118, new __VLS_118({
    modelValue: (__VLS_ctx.exportRange),
    options: (__VLS_ctx.exportRangeOptions),
}));
const __VLS_120 = __VLS_119({
    modelValue: (__VLS_ctx.exportRange),
    options: (__VLS_ctx.exportRangeOptions),
}, ...__VLS_functionalComponentArgsRest(__VLS_119));
// @ts-ignore
[exportOpen, exportRange, exportRangeOptions,];
var __VLS_115;
if (__VLS_ctx.exportRange === 'custom') {
    let __VLS_123;
    /** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
    elFormItem;
    // @ts-ignore
    const __VLS_124 = __VLS_asFunctionalComponent1(__VLS_123, new __VLS_123({
        label: "日期区间",
    }));
    const __VLS_125 = __VLS_124({
        label: "日期区间",
    }, ...__VLS_functionalComponentArgsRest(__VLS_124));
    const { default: __VLS_128 } = __VLS_126.slots;
    let __VLS_129;
    /** @ts-ignore @type {typeof __VLS_components.elDatePicker | typeof __VLS_components.ElDatePicker} */
    elDatePicker;
    // @ts-ignore
    const __VLS_130 = __VLS_asFunctionalComponent1(__VLS_129, new __VLS_129({
        modelValue: (__VLS_ctx.exportDateRange),
        type: "daterange",
        rangeSeparator: "至",
        startPlaceholder: "开始日期",
        endPlaceholder: "结束日期",
        valueFormat: "YYYY-MM-DD",
    }));
    const __VLS_131 = __VLS_130({
        modelValue: (__VLS_ctx.exportDateRange),
        type: "daterange",
        rangeSeparator: "至",
        startPlaceholder: "开始日期",
        endPlaceholder: "结束日期",
        valueFormat: "YYYY-MM-DD",
    }, ...__VLS_functionalComponentArgsRest(__VLS_130));
    // @ts-ignore
    [exportRange, exportDateRange,];
    var __VLS_126;
}
// @ts-ignore
[];
var __VLS_109;
let __VLS_134;
/** @ts-ignore @type {typeof __VLS_components.elSpace | typeof __VLS_components.ElSpace | typeof __VLS_components.elSpace | typeof __VLS_components.ElSpace} */
elSpace;
// @ts-ignore
const __VLS_135 = __VLS_asFunctionalComponent1(__VLS_134, new __VLS_134({
    direction: "vertical",
    fill: true,
    ...{ style: {} },
}));
const __VLS_136 = __VLS_135({
    direction: "vertical",
    fill: true,
    ...{ style: {} },
}, ...__VLS_functionalComponentArgsRest(__VLS_135));
const { default: __VLS_139 } = __VLS_137.slots;
let __VLS_140;
/** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
elButton;
// @ts-ignore
const __VLS_141 = __VLS_asFunctionalComponent1(__VLS_140, new __VLS_140({
    ...{ 'onClick': {} },
    type: "primary",
}));
const __VLS_142 = __VLS_141({
    ...{ 'onClick': {} },
    type: "primary",
}, ...__VLS_functionalComponentArgsRest(__VLS_141));
let __VLS_145;
const __VLS_146 = ({ click: {} },
    { onClick: (__VLS_ctx.exportCsv) });
const { default: __VLS_147 } = __VLS_143.slots;
// @ts-ignore
[exportCsv,];
var __VLS_143;
var __VLS_144;
let __VLS_148;
/** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
elButton;
// @ts-ignore
const __VLS_149 = __VLS_asFunctionalComponent1(__VLS_148, new __VLS_148({
    ...{ 'onClick': {} },
}));
const __VLS_150 = __VLS_149({
    ...{ 'onClick': {} },
}, ...__VLS_functionalComponentArgsRest(__VLS_149));
let __VLS_153;
const __VLS_154 = ({ click: {} },
    { onClick: (__VLS_ctx.exportJson) });
const { default: __VLS_155 } = __VLS_151.slots;
// @ts-ignore
[exportJson,];
var __VLS_151;
var __VLS_152;
let __VLS_156;
/** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
elButton;
// @ts-ignore
const __VLS_157 = __VLS_asFunctionalComponent1(__VLS_156, new __VLS_156({
    ...{ 'onClick': {} },
    type: "warning",
    plain: true,
}));
const __VLS_158 = __VLS_157({
    ...{ 'onClick': {} },
    type: "warning",
    plain: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_157));
let __VLS_161;
const __VLS_162 = ({ click: {} },
    { onClick: (__VLS_ctx.triggerImport) });
const { default: __VLS_163 } = __VLS_159.slots;
// @ts-ignore
[triggerImport,];
var __VLS_159;
var __VLS_160;
// @ts-ignore
[];
var __VLS_137;
__VLS_asFunctionalElement1(__VLS_intrinsics.input)({
    ...{ onChange: (__VLS_ctx.onImportFileChange) },
    ref: "importInputRef",
    type: "file",
    accept: ".json,application/json",
    ...{ class: "hidden-input" },
});
/** @type {__VLS_StyleScopedClasses['hidden-input']} */ ;
// @ts-ignore
[onImportFileChange,];
var __VLS_103;
let __VLS_164;
/** @ts-ignore @type {typeof __VLS_components.elDrawer | typeof __VLS_components.ElDrawer | typeof __VLS_components.elDrawer | typeof __VLS_components.ElDrawer} */
elDrawer;
// @ts-ignore
const __VLS_165 = __VLS_asFunctionalComponent1(__VLS_164, new __VLS_164({
    modelValue: (__VLS_ctx.securityOpen),
    title: "账号与安全",
    direction: "rtl",
    size: "88%",
}));
const __VLS_166 = __VLS_165({
    modelValue: (__VLS_ctx.securityOpen),
    title: "账号与安全",
    direction: "rtl",
    size: "88%",
}, ...__VLS_functionalComponentArgsRest(__VLS_165));
const { default: __VLS_169 } = __VLS_167.slots;
let __VLS_170;
/** @ts-ignore @type {typeof __VLS_components.elForm | typeof __VLS_components.ElForm | typeof __VLS_components.elForm | typeof __VLS_components.ElForm} */
elForm;
// @ts-ignore
const __VLS_171 = __VLS_asFunctionalComponent1(__VLS_170, new __VLS_170({
    labelWidth: "100px",
}));
const __VLS_172 = __VLS_171({
    labelWidth: "100px",
}, ...__VLS_functionalComponentArgsRest(__VLS_171));
const { default: __VLS_175 } = __VLS_173.slots;
let __VLS_176;
/** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
elFormItem;
// @ts-ignore
const __VLS_177 = __VLS_asFunctionalComponent1(__VLS_176, new __VLS_176({
    label: "启用 PIN",
}));
const __VLS_178 = __VLS_177({
    label: "启用 PIN",
}, ...__VLS_functionalComponentArgsRest(__VLS_177));
const { default: __VLS_181 } = __VLS_179.slots;
let __VLS_182;
/** @ts-ignore @type {typeof __VLS_components.elSwitch | typeof __VLS_components.ElSwitch} */
elSwitch;
// @ts-ignore
const __VLS_183 = __VLS_asFunctionalComponent1(__VLS_182, new __VLS_182({
    ...{ 'onChange': {} },
    modelValue: (__VLS_ctx.securityStore.isPinEnabled),
}));
const __VLS_184 = __VLS_183({
    ...{ 'onChange': {} },
    modelValue: (__VLS_ctx.securityStore.isPinEnabled),
}, ...__VLS_functionalComponentArgsRest(__VLS_183));
let __VLS_187;
const __VLS_188 = ({ change: {} },
    { onChange: (__VLS_ctx.onPinSwitch) });
var __VLS_185;
var __VLS_186;
// @ts-ignore
[securityOpen, securityStore, onPinSwitch,];
var __VLS_179;
let __VLS_189;
/** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
elFormItem;
// @ts-ignore
const __VLS_190 = __VLS_asFunctionalComponent1(__VLS_189, new __VLS_189({
    label: "自动锁定",
}));
const __VLS_191 = __VLS_190({
    label: "自动锁定",
}, ...__VLS_functionalComponentArgsRest(__VLS_190));
const { default: __VLS_194 } = __VLS_192.slots;
let __VLS_195;
/** @ts-ignore @type {typeof __VLS_components.elInputNumber | typeof __VLS_components.ElInputNumber} */
elInputNumber;
// @ts-ignore
const __VLS_196 = __VLS_asFunctionalComponent1(__VLS_195, new __VLS_195({
    ...{ 'onChange': {} },
    modelValue: (__VLS_ctx.securityStore.setting.autoLockMinutes),
    min: (1),
    max: (120),
}));
const __VLS_197 = __VLS_196({
    ...{ 'onChange': {} },
    modelValue: (__VLS_ctx.securityStore.setting.autoLockMinutes),
    min: (1),
    max: (120),
}, ...__VLS_functionalComponentArgsRest(__VLS_196));
let __VLS_200;
const __VLS_201 = ({ change: {} },
    { onChange: (__VLS_ctx.onAutoLockChange) });
var __VLS_198;
var __VLS_199;
__VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({
    ...{ class: "hint" },
});
/** @type {__VLS_StyleScopedClasses['hint']} */ ;
// @ts-ignore
[securityStore, onAutoLockChange,];
var __VLS_192;
// @ts-ignore
[];
var __VLS_173;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "security-actions" },
});
/** @type {__VLS_StyleScopedClasses['security-actions']} */ ;
let __VLS_202;
/** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
elButton;
// @ts-ignore
const __VLS_203 = __VLS_asFunctionalComponent1(__VLS_202, new __VLS_202({
    ...{ 'onClick': {} },
    type: "primary",
    plain: true,
}));
const __VLS_204 = __VLS_203({
    ...{ 'onClick': {} },
    type: "primary",
    plain: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_203));
let __VLS_207;
const __VLS_208 = ({ click: {} },
    { onClick: (__VLS_ctx.openSetPin) });
const { default: __VLS_209 } = __VLS_205.slots;
(__VLS_ctx.securityStore.isPinEnabled ? '修改 PIN' : '设置 PIN');
// @ts-ignore
[securityStore, openSetPin,];
var __VLS_205;
var __VLS_206;
if (__VLS_ctx.securityStore.isPinEnabled) {
    let __VLS_210;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_211 = __VLS_asFunctionalComponent1(__VLS_210, new __VLS_210({
        ...{ 'onClick': {} },
        type: "danger",
        plain: true,
    }));
    const __VLS_212 = __VLS_211({
        ...{ 'onClick': {} },
        type: "danger",
        plain: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_211));
    let __VLS_215;
    const __VLS_216 = ({ click: {} },
        { onClick: (__VLS_ctx.clearPin) });
    const { default: __VLS_217 } = __VLS_213.slots;
    // @ts-ignore
    [securityStore, clearPin,];
    var __VLS_213;
    var __VLS_214;
}
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
    ...{ class: "security-tip" },
});
/** @type {__VLS_StyleScopedClasses['security-tip']} */ ;
// @ts-ignore
[];
var __VLS_167;
let __VLS_218;
/** @ts-ignore @type {typeof __VLS_components.elDialog | typeof __VLS_components.ElDialog | typeof __VLS_components.elDialog | typeof __VLS_components.ElDialog} */
elDialog;
// @ts-ignore
const __VLS_219 = __VLS_asFunctionalComponent1(__VLS_218, new __VLS_218({
    modelValue: (__VLS_ctx.importConfirmOpen),
    title: "确认导入",
    width: "90%",
}));
const __VLS_220 = __VLS_219({
    modelValue: (__VLS_ctx.importConfirmOpen),
    title: "确认导入",
    width: "90%",
}, ...__VLS_functionalComponentArgsRest(__VLS_219));
const { default: __VLS_223 } = __VLS_221.slots;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "import-preview" },
});
/** @type {__VLS_StyleScopedClasses['import-preview']} */ ;
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
(__VLS_ctx.importPreview.fileName);
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
(__VLS_ctx.importPreview.transactionsCount);
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
(__VLS_ctx.importPreview.categoriesCount);
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
(__VLS_ctx.importPreview.accountsCount);
__VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
(__VLS_ctx.importPreview.txConflictCount);
(__VLS_ctx.importPreview.categoryConflictCount);
(__VLS_ctx.importPreview.accountConflictCount);
let __VLS_224;
/** @ts-ignore @type {typeof __VLS_components.elForm | typeof __VLS_components.ElForm | typeof __VLS_components.elForm | typeof __VLS_components.ElForm} */
elForm;
// @ts-ignore
const __VLS_225 = __VLS_asFunctionalComponent1(__VLS_224, new __VLS_224({
    labelWidth: "90px",
    ...{ class: "import-form" },
}));
const __VLS_226 = __VLS_225({
    labelWidth: "90px",
    ...{ class: "import-form" },
}, ...__VLS_functionalComponentArgsRest(__VLS_225));
/** @type {__VLS_StyleScopedClasses['import-form']} */ ;
const { default: __VLS_229 } = __VLS_227.slots;
let __VLS_230;
/** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
elFormItem;
// @ts-ignore
const __VLS_231 = __VLS_asFunctionalComponent1(__VLS_230, new __VLS_230({
    label: "冲突策略",
}));
const __VLS_232 = __VLS_231({
    label: "冲突策略",
}, ...__VLS_functionalComponentArgsRest(__VLS_231));
const { default: __VLS_235 } = __VLS_233.slots;
let __VLS_236;
/** @ts-ignore @type {typeof __VLS_components.elRadioGroup | typeof __VLS_components.ElRadioGroup | typeof __VLS_components.elRadioGroup | typeof __VLS_components.ElRadioGroup} */
elRadioGroup;
// @ts-ignore
const __VLS_237 = __VLS_asFunctionalComponent1(__VLS_236, new __VLS_236({
    modelValue: (__VLS_ctx.importConflictMode),
}));
const __VLS_238 = __VLS_237({
    modelValue: (__VLS_ctx.importConflictMode),
}, ...__VLS_functionalComponentArgsRest(__VLS_237));
const { default: __VLS_241 } = __VLS_239.slots;
let __VLS_242;
/** @ts-ignore @type {typeof __VLS_components.elRadio | typeof __VLS_components.ElRadio | typeof __VLS_components.elRadio | typeof __VLS_components.ElRadio} */
elRadio;
// @ts-ignore
const __VLS_243 = __VLS_asFunctionalComponent1(__VLS_242, new __VLS_242({
    value: "overwrite",
}));
const __VLS_244 = __VLS_243({
    value: "overwrite",
}, ...__VLS_functionalComponentArgsRest(__VLS_243));
const { default: __VLS_247 } = __VLS_245.slots;
// @ts-ignore
[importConfirmOpen, importPreview, importPreview, importPreview, importPreview, importPreview, importPreview, importPreview, importConflictMode,];
var __VLS_245;
let __VLS_248;
/** @ts-ignore @type {typeof __VLS_components.elRadio | typeof __VLS_components.ElRadio | typeof __VLS_components.elRadio | typeof __VLS_components.ElRadio} */
elRadio;
// @ts-ignore
const __VLS_249 = __VLS_asFunctionalComponent1(__VLS_248, new __VLS_248({
    value: "skip",
}));
const __VLS_250 = __VLS_249({
    value: "skip",
}, ...__VLS_functionalComponentArgsRest(__VLS_249));
const { default: __VLS_253 } = __VLS_251.slots;
// @ts-ignore
[];
var __VLS_251;
let __VLS_254;
/** @ts-ignore @type {typeof __VLS_components.elRadio | typeof __VLS_components.ElRadio | typeof __VLS_components.elRadio | typeof __VLS_components.ElRadio} */
elRadio;
// @ts-ignore
const __VLS_255 = __VLS_asFunctionalComponent1(__VLS_254, new __VLS_254({
    value: "insert_only",
}));
const __VLS_256 = __VLS_255({
    value: "insert_only",
}, ...__VLS_functionalComponentArgsRest(__VLS_255));
const { default: __VLS_259 } = __VLS_257.slots;
// @ts-ignore
[];
var __VLS_257;
// @ts-ignore
[];
var __VLS_239;
// @ts-ignore
[];
var __VLS_233;
// @ts-ignore
[];
var __VLS_227;
__VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
    ...{ class: "import-preview" },
});
/** @type {__VLS_StyleScopedClasses['import-preview']} */ ;
if (__VLS_ctx.importConflictMode === 'overwrite') {
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "warn" },
    });
    /** @type {__VLS_StyleScopedClasses['warn']} */ ;
}
else if (__VLS_ctx.importConflictMode === 'skip') {
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "warn" },
    });
    /** @type {__VLS_StyleScopedClasses['warn']} */ ;
}
else {
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "warn" },
    });
    /** @type {__VLS_StyleScopedClasses['warn']} */ ;
}
{
    const { footer: __VLS_260 } = __VLS_221.slots;
    let __VLS_261;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_262 = __VLS_asFunctionalComponent1(__VLS_261, new __VLS_261({
        ...{ 'onClick': {} },
    }));
    const __VLS_263 = __VLS_262({
        ...{ 'onClick': {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_262));
    let __VLS_266;
    const __VLS_267 = ({ click: {} },
        { onClick: (__VLS_ctx.cancelImport) });
    const { default: __VLS_268 } = __VLS_264.slots;
    // @ts-ignore
    [importConflictMode, importConflictMode, cancelImport,];
    var __VLS_264;
    var __VLS_265;
    let __VLS_269;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_270 = __VLS_asFunctionalComponent1(__VLS_269, new __VLS_269({
        ...{ 'onClick': {} },
        type: "primary",
    }));
    const __VLS_271 = __VLS_270({
        ...{ 'onClick': {} },
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_270));
    let __VLS_274;
    const __VLS_275 = ({ click: {} },
        { onClick: (__VLS_ctx.confirmImport) });
    const { default: __VLS_276 } = __VLS_272.slots;
    // @ts-ignore
    [confirmImport,];
    var __VLS_272;
    var __VLS_273;
    // @ts-ignore
    [];
}
// @ts-ignore
[];
var __VLS_221;
let __VLS_277;
/** @ts-ignore @type {typeof __VLS_components.elDialog | typeof __VLS_components.ElDialog | typeof __VLS_components.elDialog | typeof __VLS_components.ElDialog} */
elDialog;
// @ts-ignore
const __VLS_278 = __VLS_asFunctionalComponent1(__VLS_277, new __VLS_277({
    modelValue: (__VLS_ctx.accountEditorOpen),
    title: (__VLS_ctx.editingAccountId ? '编辑账户' : '新增账户'),
    width: "90%",
}));
const __VLS_279 = __VLS_278({
    modelValue: (__VLS_ctx.accountEditorOpen),
    title: (__VLS_ctx.editingAccountId ? '编辑账户' : '新增账户'),
    width: "90%",
}, ...__VLS_functionalComponentArgsRest(__VLS_278));
const { default: __VLS_282 } = __VLS_280.slots;
let __VLS_283;
/** @ts-ignore @type {typeof __VLS_components.elForm | typeof __VLS_components.ElForm | typeof __VLS_components.elForm | typeof __VLS_components.ElForm} */
elForm;
// @ts-ignore
const __VLS_284 = __VLS_asFunctionalComponent1(__VLS_283, new __VLS_283({
    labelWidth: "72px",
}));
const __VLS_285 = __VLS_284({
    labelWidth: "72px",
}, ...__VLS_functionalComponentArgsRest(__VLS_284));
const { default: __VLS_288 } = __VLS_286.slots;
let __VLS_289;
/** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
elFormItem;
// @ts-ignore
const __VLS_290 = __VLS_asFunctionalComponent1(__VLS_289, new __VLS_289({
    label: "名称",
}));
const __VLS_291 = __VLS_290({
    label: "名称",
}, ...__VLS_functionalComponentArgsRest(__VLS_290));
const { default: __VLS_294 } = __VLS_292.slots;
let __VLS_295;
/** @ts-ignore @type {typeof __VLS_components.elInput | typeof __VLS_components.ElInput} */
elInput;
// @ts-ignore
const __VLS_296 = __VLS_asFunctionalComponent1(__VLS_295, new __VLS_295({
    modelValue: (__VLS_ctx.accountName),
    maxlength: "12",
}));
const __VLS_297 = __VLS_296({
    modelValue: (__VLS_ctx.accountName),
    maxlength: "12",
}, ...__VLS_functionalComponentArgsRest(__VLS_296));
// @ts-ignore
[accountEditorOpen, editingAccountId, accountName,];
var __VLS_292;
let __VLS_300;
/** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
elFormItem;
// @ts-ignore
const __VLS_301 = __VLS_asFunctionalComponent1(__VLS_300, new __VLS_300({
    label: "类型",
}));
const __VLS_302 = __VLS_301({
    label: "类型",
}, ...__VLS_functionalComponentArgsRest(__VLS_301));
const { default: __VLS_305 } = __VLS_303.slots;
let __VLS_306;
/** @ts-ignore @type {typeof __VLS_components.elSelect | typeof __VLS_components.ElSelect | typeof __VLS_components.elSelect | typeof __VLS_components.ElSelect} */
elSelect;
// @ts-ignore
const __VLS_307 = __VLS_asFunctionalComponent1(__VLS_306, new __VLS_306({
    modelValue: (__VLS_ctx.accountKind),
}));
const __VLS_308 = __VLS_307({
    modelValue: (__VLS_ctx.accountKind),
}, ...__VLS_functionalComponentArgsRest(__VLS_307));
const { default: __VLS_311 } = __VLS_309.slots;
let __VLS_312;
/** @ts-ignore @type {typeof __VLS_components.elOption | typeof __VLS_components.ElOption} */
elOption;
// @ts-ignore
const __VLS_313 = __VLS_asFunctionalComponent1(__VLS_312, new __VLS_312({
    label: "现金",
    value: "cash",
}));
const __VLS_314 = __VLS_313({
    label: "现金",
    value: "cash",
}, ...__VLS_functionalComponentArgsRest(__VLS_313));
let __VLS_317;
/** @ts-ignore @type {typeof __VLS_components.elOption | typeof __VLS_components.ElOption} */
elOption;
// @ts-ignore
const __VLS_318 = __VLS_asFunctionalComponent1(__VLS_317, new __VLS_317({
    label: "银行卡",
    value: "bank",
}));
const __VLS_319 = __VLS_318({
    label: "银行卡",
    value: "bank",
}, ...__VLS_functionalComponentArgsRest(__VLS_318));
let __VLS_322;
/** @ts-ignore @type {typeof __VLS_components.elOption | typeof __VLS_components.ElOption} */
elOption;
// @ts-ignore
const __VLS_323 = __VLS_asFunctionalComponent1(__VLS_322, new __VLS_322({
    label: "钱包",
    value: "wallet",
}));
const __VLS_324 = __VLS_323({
    label: "钱包",
    value: "wallet",
}, ...__VLS_functionalComponentArgsRest(__VLS_323));
let __VLS_327;
/** @ts-ignore @type {typeof __VLS_components.elOption | typeof __VLS_components.ElOption} */
elOption;
// @ts-ignore
const __VLS_328 = __VLS_asFunctionalComponent1(__VLS_327, new __VLS_327({
    label: "其他",
    value: "other",
}));
const __VLS_329 = __VLS_328({
    label: "其他",
    value: "other",
}, ...__VLS_functionalComponentArgsRest(__VLS_328));
// @ts-ignore
[accountKind,];
var __VLS_309;
// @ts-ignore
[];
var __VLS_303;
let __VLS_332;
/** @ts-ignore @type {typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem | typeof __VLS_components.elFormItem | typeof __VLS_components.ElFormItem} */
elFormItem;
// @ts-ignore
const __VLS_333 = __VLS_asFunctionalComponent1(__VLS_332, new __VLS_332({
    label: "余额",
}));
const __VLS_334 = __VLS_333({
    label: "余额",
}, ...__VLS_functionalComponentArgsRest(__VLS_333));
const { default: __VLS_337 } = __VLS_335.slots;
let __VLS_338;
/** @ts-ignore @type {typeof __VLS_components.elInputNumber | typeof __VLS_components.ElInputNumber} */
elInputNumber;
// @ts-ignore
const __VLS_339 = __VLS_asFunctionalComponent1(__VLS_338, new __VLS_338({
    modelValue: (__VLS_ctx.accountBalance),
    precision: (2),
    step: (10),
}));
const __VLS_340 = __VLS_339({
    modelValue: (__VLS_ctx.accountBalance),
    precision: (2),
    step: (10),
}, ...__VLS_functionalComponentArgsRest(__VLS_339));
// @ts-ignore
[accountBalance,];
var __VLS_335;
// @ts-ignore
[];
var __VLS_286;
{
    const { footer: __VLS_343 } = __VLS_280.slots;
    let __VLS_344;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_345 = __VLS_asFunctionalComponent1(__VLS_344, new __VLS_344({
        ...{ 'onClick': {} },
    }));
    const __VLS_346 = __VLS_345({
        ...{ 'onClick': {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_345));
    let __VLS_349;
    const __VLS_350 = ({ click: {} },
        { onClick: (...[$event]) => {
                __VLS_ctx.accountEditorOpen = false;
                // @ts-ignore
                [accountEditorOpen,];
            } });
    const { default: __VLS_351 } = __VLS_347.slots;
    // @ts-ignore
    [];
    var __VLS_347;
    var __VLS_348;
    let __VLS_352;
    /** @ts-ignore @type {typeof __VLS_components.elButton | typeof __VLS_components.ElButton | typeof __VLS_components.elButton | typeof __VLS_components.ElButton} */
    elButton;
    // @ts-ignore
    const __VLS_353 = __VLS_asFunctionalComponent1(__VLS_352, new __VLS_352({
        ...{ 'onClick': {} },
        type: "primary",
    }));
    const __VLS_354 = __VLS_353({
        ...{ 'onClick': {} },
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_353));
    let __VLS_357;
    const __VLS_358 = ({ click: {} },
        { onClick: (__VLS_ctx.submitAccount) });
    const { default: __VLS_359 } = __VLS_355.slots;
    // @ts-ignore
    [submitAccount,];
    var __VLS_355;
    var __VLS_356;
    // @ts-ignore
    [];
}
// @ts-ignore
[];
var __VLS_280;
// @ts-ignore
[];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
//# sourceMappingURL=ProfilePage.vue.js.map