import { db } from '../schema';
export class BudgetRepository {
    async findByMonth(monthKey) {
        return db.budgets.where('monthKey').equals(monthKey).first();
    }
    async upsert(item) {
        await db.budgets.put(item);
    }
}
export const budgetRepo = new BudgetRepository();
//# sourceMappingURL=budget.repo.js.map