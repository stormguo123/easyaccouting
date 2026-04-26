import { transactionRepo } from '../../infra/db/repositories/transaction.repo';
function getMonthKey(isoDate) {
    return isoDate.slice(0, 7);
}
function createId() {
    return `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}
export class TransactionService {
    async addTransaction(input) {
        const now = new Date().toISOString();
        const entity = {
            id: createId(),
            type: input.type,
            amount: Number(input.amount),
            categoryId: input.categoryId,
            note: input.note,
            image: input.image,
            accountId: input.accountId,
            happenedAt: input.happenedAt,
            monthKey: getMonthKey(input.happenedAt),
            createdAt: now,
            updatedAt: now,
        };
        await transactionRepo.create(entity);
        return entity;
    }
    async importTransactions(items, mode = 'overwrite') {
        await transactionRepo.bulkImport(items, mode);
    }
    async removeTransaction(id) {
        await transactionRepo.remove(id);
    }
    async getRecentTransactions(limit = 20) {
        return transactionRepo.findRecent(limit);
    }
    async getMonthTransactions(monthKey) {
        return transactionRepo.findByMonth(monthKey);
    }
    async getAllTransactions() {
        return transactionRepo.findAllSorted();
    }
}
export const transactionService = new TransactionService();
//# sourceMappingURL=transaction.service.js.map