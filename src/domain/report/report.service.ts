import type { Transaction } from '../../shared/types/model';

export interface MonthSummary {
  income: number;
  expense: number;
  balance: number;
}

export function calcMonthSummary(items: Transaction[]): MonthSummary {
  const income = items
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + item.amount, 0);
  const expense = items
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0);

  return {
    income,
    expense,
    balance: income - expense,
  };
}

export function calcCategoryExpenseRanking(items: Transaction[]): Array<{ categoryId: string; amount: number }> {
  const map = new Map<string, number>();
  items
    .filter((item) => item.type === 'expense')
    .forEach((item) => {
      map.set(item.categoryId, (map.get(item.categoryId) ?? 0) + item.amount);
    });

  return [...map.entries()]
    .map(([categoryId, amount]) => ({ categoryId, amount }))
    .sort((a, b) => b.amount - a.amount);
}
