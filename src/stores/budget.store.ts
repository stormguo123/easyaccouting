import { defineStore } from 'pinia';
import { budgetRepo } from '../infra/db/repositories/budget.repo';
import type { Budget } from '../shared/types/model';

function currentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${`${now.getMonth() + 1}`.padStart(2, '0')}`;
}

export const useBudgetStore = defineStore('budget', {
  state: () => ({
    current: null as Budget | null,
    loading: false,
  }),
  getters: {
    limitAmount: (state) => state.current?.limitAmount ?? 0,
    monthKey: () => currentMonthKey(),
  },
  actions: {
    async bootstrap() {
      this.loading = true;
      try {
        this.current = (await budgetRepo.findByMonth(currentMonthKey())) ?? null;
      } finally {
        this.loading = false;
      }
    },
    async setBudget(limitAmount: number) {
      const monthKey = currentMonthKey();
      const existed = await budgetRepo.findByMonth(monthKey);
      const payload: Budget = {
        id: existed?.id ?? `budget-${monthKey}`,
        monthKey,
        limitAmount,
        updatedAt: new Date().toISOString(),
      };
      await budgetRepo.upsert(payload);
      this.current = payload;
    },
  },
});
