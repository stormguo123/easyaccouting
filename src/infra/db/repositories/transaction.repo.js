import { db } from '../schema';
export class TransactionRepository {
    async countExistingIds(ids) {
        if (!ids.length)
            return 0;
        const rows = await db.transactions.bulkGet(ids);
        return rows.filter(Boolean).length;
    }
    async bulkImport(items, mode) {
        if (!items.length)
            return;
        if (mode === 'overwrite') {
            await db.transactions.bulkPut(items);
            return;
        }
        const ids = items.map((item) => item.id);
        const exists = new Set((await db.transactions.bulkGet(ids)).filter((item) => Boolean(item)).map((item) => item.id));
        const incomingNewItems = items.filter((item) => !exists.has(item.id));
        if (!incomingNewItems.length)
            return;
        await db.transactions.bulkAdd(incomingNewItems);
    }
    async create(payload) {
        await db.transactions.add(payload);
    }
    async update(payload) {
        await db.transactions.put(payload);
    }
    async remove(id) {
        await db.transactions.delete(id);
    }
    async findRecent(limit = 20) {
        return db.transactions.orderBy('happenedAt').reverse().limit(limit).toArray();
    }
    async findByMonth(monthKey) {
        return db.transactions.where('monthKey').equals(monthKey).sortBy('happenedAt');
    }
    async findAllSorted() {
        return db.transactions.orderBy('happenedAt').reverse().toArray();
    }
}
export const transactionRepo = new TransactionRepository();
//# sourceMappingURL=transaction.repo.js.map