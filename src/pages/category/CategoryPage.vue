<template>
  <div class="page-wrap">
    <el-input v-model="q" clearable placeholder="搜索分类" class="search" />

    <div class="toolbar">
      <el-segmented v-model="activeType" :options="typeOptions" />
      <el-button type="primary" @click="openCreate">新增分类</el-button>
    </div>

    <div v-for="c in filtered" :key="c.id" class="cat-row" :class="{ child: !!c.parentId }">
      <div class="ico" :style="{ background: c.color || 'var(--primary-soft)', color: c.color ? '#fff' : 'var(--primary)' }">
        {{ c.icon || c.name.slice(0, 1) }}
      </div>
      <div class="meta">
        <p class="name">{{ c.name }}</p>
        <small>
          {{ c.parentId ? `子分类 · 父级：${parentName(c.parentId)}` : '一级分类' }} ·
          {{ c.enabled ? '已启用' : '已禁用' }}
        </small>
      </div>
      <el-space>
        <el-button link @click="move(c.id, 'up')">上移</el-button>
        <el-button link @click="move(c.id, 'down')">下移</el-button>
        <el-button link type="primary" @click="edit(c)">编辑</el-button>
        <el-switch :model-value="c.enabled" @change="toggle(c.id)" />
      </el-space>
    </div>

    <p class="hint">已支持二级分类与同级排序（上移/下移），拖拽排序后续可替换按钮排序。</p>

    <el-dialog v-model="editorVisible" :title="editingId ? '编辑分类' : '新增分类'" width="90%">
      <el-form label-width="72px">
        <el-form-item label="类型">
          <el-segmented v-model="editorType" :options="typeOptions" />
        </el-form-item>
        <el-form-item label="父分类" v-if="!editingId">
          <el-select v-model="editorParentId" clearable placeholder="不选则为一级分类">
            <el-option
              v-for="p in parentOptions"
              :key="p.id"
              :label="p.name"
              :value="p.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="名称">
          <el-input v-model="editorName" maxlength="10" show-word-limit />
        </el-form-item>
        <el-form-item label="图标">
          <el-input v-model="editorIcon" maxlength="2" placeholder="如：餐、💰、A" />
        </el-form-item>
        <el-form-item label="颜色">
          <el-color-picker v-model="editorColor" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editorVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEditor">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { useCategoryStore } from '../../stores/category.store';
import type { Category, TransactionType } from '../../shared/types/model';

const categoryStore = useCategoryStore();
const q = ref('');
const activeType = ref<TransactionType>('expense');
const editorVisible = ref(false);
const editorType = ref<TransactionType>('expense');
const editorParentId = ref('');
const editorName = ref('');
const editorIcon = ref('');
const editorColor = ref('');
const editingId = ref<string>('');

const typeOptions = [
  { label: '支出分类', value: 'expense' },
  { label: '收入分类', value: 'income' },
];

const parentOptions = computed(() =>
  categoryStore.all
    .filter((c) => c.type === editorType.value && !c.parentId)
    .sort((a, b) => a.sort - b.sort),
);

const filtered = computed(() => {
  const s = q.value.trim();
  const list = categoryStore.all
    .filter((c) => c.type === activeType.value)
    .sort((a, b) => a.sort - b.sort);
  if (!s) return sortTree(list);
  return sortTree(list).filter((c) => c.name.includes(s));
});

function sortTree(list: Category[]) {
  const parents = list.filter((c) => !c.parentId).sort((a, b) => a.sort - b.sort);
  const result: Category[] = [];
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

function edit(c: Category) {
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
  } else {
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

async function toggle(id: string) {
  await categoryStore.toggleCategoryEnabled(id);
}

function parentName(id: string) {
  return categoryStore.all.find((c) => c.id === id)?.name ?? id;
}

async function move(id: string, direction: 'up' | 'down') {
  await categoryStore.moveCategory(id, direction);
}

onMounted(async () => {
  await categoryStore.bootstrap();
});
</script>

<style scoped>
.search {
  margin-bottom: 12px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.cat-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #edf1f7;
}

.cat-row.child {
  padding-left: 16px;
}

.ico {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--primary-soft);
  color: var(--primary);
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: 18px;
}

.meta {
  flex: 1;
}

.name {
  margin: 0;
  font-weight: 600;
}

.meta small {
  color: var(--text-secondary);
}

.hint {
  margin-top: 16px;
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.5;
}
</style>
