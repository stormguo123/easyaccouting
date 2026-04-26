import { defineStore } from 'pinia';
import { categoryRepo } from '../infra/db/repositories/category.repo';
import type { Category, TransactionType } from '../shared/types/model';

const defaultExpenseCategories = ['餐饮', '交通', '购物', '居住', '娱乐', '医疗', '教育', '其他'];
const defaultIncomeCategories = ['工资', '奖金', '副业', '理财', '红包', '其他收入'];

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function buildDefaults(): Category[] {
  const expense = defaultExpenseCategories.map((name, idx) => ({
    id: `expense-${idx + 1}`,
    type: 'expense' as const,
    name,
    sort: idx + 1,
    enabled: true,
  }));
  const income = defaultIncomeCategories.map((name, idx) => ({
    id: `income-${idx + 1}`,
    type: 'income' as const,
    name,
    sort: idx + 1,
    enabled: true,
  }));
  return [...expense, ...income];
}

export const useCategoryStore = defineStore('category', {
  state: () => ({
    all: [] as Category[],
    loading: false,
  }),
  getters: {
    expenses: (state) => state.all.filter((c) => c.type === 'expense' && c.enabled).sort((a, b) => a.sort - b.sort),
    incomes: (state) => state.all.filter((c) => c.type === 'income' && c.enabled).sort((a, b) => a.sort - b.sort),
  },
  actions: {
    async bootstrap() {
      this.loading = true;
      try {
        const categories = await categoryRepo.findAll();
        if (!categories.length) {
          await categoryRepo.bulkImport(buildDefaults(), 'overwrite');
        }
        this.all = await categoryRepo.findAll();
      } finally {
        this.loading = false;
      }
    },
    async loadByType(type: TransactionType): Promise<Category[]> {
      return categoryRepo.findByType(type);
    },
    async addCategory(payload: {
      name: string;
      type: TransactionType;
      parentId?: string;
      icon?: string;
      color?: string;
    }) {
      const siblings = this.all.filter(
        (c) => c.type === payload.type && (c.parentId ?? '') === (payload.parentId ?? ''),
      );
      const nextSort = siblings.length ? Math.max(...siblings.map((c) => c.sort)) + 1 : 1;
      await categoryRepo.create({
        id: createId(payload.type),
        name: payload.name,
        type: payload.type,
        sort: nextSort,
        parentId: payload.parentId,
        icon: payload.icon,
        color: payload.color,
        enabled: true,
      });
      this.all = await categoryRepo.findAll();
    },
    async updateCategoryName(id: string, name: string) {
      const target = this.all.find((c) => c.id === id);
      if (!target) return;
      await categoryRepo.update({ ...target, name });
      this.all = await categoryRepo.findAll();
    },
    async toggleCategoryEnabled(id: string) {
      const target = this.all.find((c) => c.id === id);
      if (!target) return;
      await categoryRepo.update({ ...target, enabled: !target.enabled });
      this.all = await categoryRepo.findAll();
    },
    async updateCategoryMeta(id: string, payload: { name?: string; icon?: string; color?: string }) {
      const target = this.all.find((c) => c.id === id);
      if (!target) return;
      await categoryRepo.update({ ...target, ...payload });
      this.all = await categoryRepo.findAll();
    },
    async moveCategory(id: string, direction: 'up' | 'down') {
      const target = this.all.find((c) => c.id === id);
      if (!target) return;
      const siblings = this.all
        .filter((c) => c.type === target.type && (c.parentId ?? '') === (target.parentId ?? ''))
        .sort((a, b) => a.sort - b.sort);
      const index = siblings.findIndex((c) => c.id === id);
      if (index < 0) return;
      const swapIndex = direction === 'up' ? index - 1 : index + 1;
      if (swapIndex < 0 || swapIndex >= siblings.length) return;
      const a = siblings[index];
      const b = siblings[swapIndex];
      await categoryRepo.bulkImport(
        [
        { ...a, sort: b.sort },
        { ...b, sort: a.sort },
        ],
        'overwrite',
      );
      this.all = await categoryRepo.findAll();
    },
  },
});
