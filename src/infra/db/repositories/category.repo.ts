import { db } from '../schema';
import type { Category, TransactionType } from '../../../shared/types/model';
import type { ImportConflictMode } from './transaction.repo';

export class CategoryRepository {
  async countExistingIds(ids: string[]): Promise<number> {
    if (!ids.length) return 0;
    const rows = await db.categories.bulkGet(ids);
    return rows.filter(Boolean).length;
  }

  async bulkImport(items: Category[], mode: ImportConflictMode): Promise<void> {
    if (!items.length) return;
    if (mode === 'overwrite') {
      await db.categories.bulkPut(items);
      return;
    }
    const ids = items.map((item) => item.id);
    const exists = new Set(
      (await db.categories.bulkGet(ids)).filter((item): item is Category => Boolean(item)).map((item) => item.id),
    );
    const incomingNewItems = items.filter((item) => !exists.has(item.id));
    if (!incomingNewItems.length) return;
    await db.categories.bulkAdd(incomingNewItems);
  }

  async create(item: Category): Promise<void> {
    await db.categories.add(item);
  }

  async update(item: Category): Promise<void> {
    await db.categories.put(item);
  }

  async findAll(): Promise<Category[]> {
    return db.categories.orderBy('sort').toArray();
  }

  async findByType(type: TransactionType): Promise<Category[]> {
    return db.categories.where('type').equals(type).and((item) => item.enabled).sortBy('sort');
  }
}

export const categoryRepo = new CategoryRepository();
