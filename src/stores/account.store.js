import { defineStore } from 'pinia';
import { accountRepo } from '../infra/db/repositories/account.repo';
function createId(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}
function defaultAccounts() {
    return [
        { id: 'acc-cash', name: '现金', kind: 'cash', balance: 0, currency: 'CNY', enabled: true, sort: 1 },
        { id: 'acc-bank', name: '银行卡', kind: 'bank', balance: 0, currency: 'CNY', enabled: true, sort: 2 },
        { id: 'acc-wallet', name: '支付宝', kind: 'wallet', balance: 0, currency: 'CNY', enabled: true, sort: 3 },
    ];
}
export const useAccountStore = defineStore('account', {
    state: () => ({
        all: [],
        loading: false,
    }),
    getters: {
        enabledAccounts: (state) => state.all.filter((a) => a.enabled).sort((a, b) => a.sort - b.sort),
    },
    actions: {
        async bootstrap() {
            this.loading = true;
            try {
                const list = await accountRepo.findAll();
                if (!list.length) {
                    await accountRepo.bulkImport(defaultAccounts(), 'overwrite');
                }
                this.all = await accountRepo.findAll();
            }
            finally {
                this.loading = false;
            }
        },
        async addAccount(payload) {
            const nextSort = this.all.length ? Math.max(...this.all.map((a) => a.sort)) + 1 : 1;
            await accountRepo.create({
                id: createId('acc'),
                name: payload.name,
                kind: payload.kind,
                balance: payload.balance,
                currency: payload.currency || 'CNY',
                enabled: true,
                sort: nextSort,
            });
            this.all = await accountRepo.findAll();
        },
        async updateAccount(id, payload) {
            const target = this.all.find((a) => a.id === id);
            if (!target)
                return;
            await accountRepo.update({ ...target, ...payload });
            this.all = await accountRepo.findAll();
        },
        async toggleEnabled(id) {
            const target = this.all.find((a) => a.id === id);
            if (!target)
                return;
            await accountRepo.update({ ...target, enabled: !target.enabled });
            this.all = await accountRepo.findAll();
        },
    },
});
//# sourceMappingURL=account.store.js.map