import { defineStore } from 'pinia';
import { transactionService } from '../domain/transaction/transaction.service';
import { calcMonthSummary } from '../domain/report/report.service';
function currentMonthKey() {
    const now = new Date();
    const month = `${now.getMonth() + 1}`.padStart(2, '0');
    return `${now.getFullYear()}-${month}`;
}
export const useTransactionStore = defineStore('transaction', {
    state: () => ({
        monthKey: currentMonthKey(),
        recent: [],
        currentMonthItems: [],
        allItems: [],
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
            }
            finally {
                this.loading = false;
            }
        },
        async loadRecent(limit = 20) {
            this.recent = await transactionService.getRecentTransactions(limit);
        },
        async loadMonth(monthKey) {
            this.monthKey = monthKey;
            this.currentMonthItems = await transactionService.getMonthTransactions(monthKey);
        },
        async loadAll() {
            this.allItems = await transactionService.getAllTransactions();
        },
        async addTransaction(input) {
            await transactionService.addTransaction(input);
            await Promise.all([this.loadRecent(), this.loadMonth(this.monthKey), this.loadAll()]);
        },
        async importTransactions(items, mode = 'overwrite') {
            await transactionService.importTransactions(items, mode);
            await Promise.all([this.loadRecent(), this.loadMonth(this.monthKey), this.loadAll()]);
        },
        async removeTransaction(id) {
            await transactionService.removeTransaction(id);
            await Promise.all([this.loadRecent(), this.loadMonth(this.monthKey), this.loadAll()]);
        },
        setSearchKeyword(keyword) {
            this.searchKeyword = keyword;
        },
    },
});
//# sourceMappingURL=transaction.store.js.map