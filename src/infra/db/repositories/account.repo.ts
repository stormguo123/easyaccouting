import { db } from '../schema';
import type { Account } from '../../../shared/types/model';
import type { ImportConflictMode } from './transaction.repo';

export class AccountRepository {
  async countExistingIds(ids: string[]): Promise<number> {
    if (!ids.length) return 0;
    const rows = await db.accounts.bulkGet(ids);
    return rows.filter(Boolean).length;
  }

  async bulkImport(items: Account[], mode: ImportConflictMode): Promise<void> {
    if (!items.length) return;
    if (mode === 'overwrite') {
      await db.accounts.bulkPut(items);
      return;
    }
    const ids = items.map((item) => item.id);
    const exists = new Set(
      (await db.accounts.bulkGet(ids)).filter((item): item is Account => Boolean(item)).map((item) => item.id),
    );
    const incomingNewItems = items.filter((item) => !exists.has(item.id));
    if (!incomingNewItems.length) return;
    await db.accounts.bulkAdd(incomingNewItems);
  }

  async create(item: Account): Promise<void> {
    await db.accounts.add(item);
  }

  async update(item: Account): Promise<void> {
    await db.accounts.put(item);
  }

  async findAll(): Promise<Account[]> {
    return db.accounts.orderBy('sort').toArray();
  }
}

export const accountRepo = new AccountRepository();
