import { db } from '../schema';
export class AccountRepository {
    async countExistingIds(ids) {
        if (!ids.length)
            return 0;
        const rows = await db.accounts.bulkGet(ids);
        return rows.filter(Boolean).length;
    }
    async bulkImport(items, mode) {
        if (!items.length)
            return;
        if (mode === 'overwrite') {
            await db.accounts.bulkPut(items);
            return;
        }
        const ids = items.map((item) => item.id);
        const exists = new Set((await db.accounts.bulkGet(ids)).filter((item) => Boolean(item)).map((item) => item.id));
        const incomingNewItems = items.filter((item) => !exists.has(item.id));
        if (!incomingNewItems.length)
            return;
        await db.accounts.bulkAdd(incomingNewItems);
    }
    async create(item) {
        await db.accounts.add(item);
    }
    async update(item) {
        await db.accounts.put(item);
    }
    async findAll() {
        return db.accounts.orderBy('sort').toArray();
    }
}
export const accountRepo = new AccountRepository();
//# sourceMappingURL=account.repo.js.map