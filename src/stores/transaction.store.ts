import { defineStore } from 'pinia';
import type { Transaction } from '../shared/types/model';
import { transactionService, type CreateTransactionInput } from '../domain/transaction/transaction.service';
import { calcMonthSummary } from '../domain/report/report.service';
import type { ImportConflictMode } from '../infra/db/repositories/transaction.repo';

function currentMonthKey(): string {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, '0');
  return `${now.getFullYear()}-${month}`;
}

export const useTransactionStore = defineStore('transaction', {
  state: () => ({
    monthKey: currentMonthKey(),
    recent: [] as Transaction[],
    currentMonthItems: [] as Transaction[],
    allItems: [] as Transaction[],
    searchKeyword: '',
    loading: false,
  }),
  getters: {
    monthSummary: (state) => calcMonthSummary(state.currentMonthItems),
  },
  actions: {
    async bootstrap() {
      this.loading = true;
      try {
        await Promise.all([this.loadRecent(), this.loadMonth(this.monthKey), this.loadAll()]);
      } finally {
        this.loading = false;
      }
    },
    async loadRecent(limit = 20) {
      this.recent = await transactionService.getRecentTransactions(limit);
    },
    async loadMonth(monthKey: string) {
      this.monthKey = monthKey;
      this.currentMonthItems = await transactionService.getMonthTransactions(monthKey);
    },
    async loadAll() {
      this.allItems = await transactionService.getAllTransactions();
    },
    async addTransaction(input: CreateTransactionInput) {
      await transactionService.addTransaction(input);
      await Promise.all([this.loadRecent(), this.loadMonth(this.monthKey), this.loadAll()]);
    },
    async importTransactions(items: Transaction[], mode: ImportConflictMode = 'overwrite') {
      await transactionService.importTransactions(items, mode);
      await Promise.all([this.loadRecent(), this.loadMonth(this.monthKey), this.loadAll()]);
    },
    async removeTransaction(id: string) {
      await transactionService.removeTransaction(id);
      await Promise.all([this.loadRecent(), this.loadMonth(this.monthKey), this.loadAll()]);
    },
    setSearchKeyword(keyword: string) {
      this.searchKeyword = keyword;
    },
  },
});
