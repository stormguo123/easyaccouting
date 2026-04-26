import { defineStore } from 'pinia';
import { budgetRepo } from '../infra/db/repositories/budget.repo';
function currentMonthKey() {
    const now = new Date();
    return `${now.getFullYear()}-${`${now.getMonth() + 1}`.padStart(2, '0')}`;
}
export const useBudgetStore = defineStore('budget', {
    state: () => ({
        current: null,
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
            }
            finally {
                this.loading = false;
            }
        },
        async setBudget(limitAmount) {
            const monthKey = currentMonthKey();
            const existed = await budgetRepo.findByMonth(monthKey);
            const payload = {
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
//# sourceMappingURL=budget.store.js.map