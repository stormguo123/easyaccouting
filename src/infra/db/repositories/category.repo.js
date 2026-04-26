import { db } from '../schema';
export class CategoryRepository {
    async countExistingIds(ids) {
        if (!ids.length)
            return 0;
        const rows = await db.categories.bulkGet(ids);
        return rows.filter(Boolean).length;
    }
    async bulkImport(items, mode) {
        if (!items.length)
            return;
        if (mode === 'overwrite') {
            await db.categories.bulkPut(items);
            return;
        }
        const ids = items.map((item) => item.id);
        const exists = new Set((await db.categories.bulkGet(ids)).filter((item) => Boolean(item)).map((item) => item.id));
        const incomingNewItems = items.filter((item) => !exists.has(item.id));
        if (!incomingNewItems.length)
            return;
        await db.categories.bulkAdd(incomingNewItems);
    }
    async create(item) {
        await db.categories.add(item);
    }
    async update(item) {
        await db.categories.put(item);
    }
    async findAll() {
        return db.categories.orderBy('sort').toArray();
    }
    async findByType(type) {
        return db.categories.where('type').equals(type).and((item) => item.enabled).sortBy('sort');
    }
}
export const categoryRepo = new CategoryRepository();
//# sourceMappingURL=category.repo.js.map