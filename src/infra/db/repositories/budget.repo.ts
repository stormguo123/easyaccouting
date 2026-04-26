import { db } from '../schema';
import type { Budget } from '../../../shared/types/model';

export class BudgetRepository {
  async findByMonth(monthKey: string): Promise<Budget | undefined> {
    return db.budgets.where('monthKey').equals(monthKey).first();
  }

  async upsert(item: Budget): Promise<void> {
    await db.budgets.put(item);
  }
}

export const budgetRepo = new BudgetRepository();
