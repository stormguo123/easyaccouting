import Dexie from 'dexie';
export class AppDB extends Dexie {
    constructor() {
        super('ai-jizhang-db');
        this.version(1).stores({
            transactions: 'id, happenedAt, monthKey, type, categoryId, accountId, createdAt',
            categories: 'id, type, sort, parentId, enabled',
        });
        this.version(2).stores({
            transactions: 'id, happenedAt, monthKey, type, categoryId, accountId, createdAt',
            categories: 'id, type, sort, parentId, enabled',
            accounts: 'id, kind, sort, enabled',
        });
        this.version(3).stores({
            transactions: 'id, happenedAt, monthKey, type, categoryId, accountId, createdAt',
            categories: 'id, type, sort, parentId, enabled',
            accounts: 'id, kind, sort, enabled',
            budgets: 'id, monthKey',
        });
    }
}
export const db = new AppDB();
//# sourceMappingURL=schema.js.map