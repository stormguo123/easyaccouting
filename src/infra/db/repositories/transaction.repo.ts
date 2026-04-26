import { db } from '../schema';
import type { Transaction } from '../../../shared/types/model';

export type ImportConflictMode = 'overwrite' | 'skip' | 'insert_only';

export class TransactionRepository {
  async countExistingIds(ids: string[]): Promise<number> {
    if (!ids.length) return 0;
    const rows = await db.transactions.bulkGet(ids);
    return rows.filter(Boolean).length;
  }

  async bulkImport(items: Transaction[], mode: ImportConflictMode): Promise<void> {
    if (!items.length) return;
    if (mode === 'overwrite') {
      await db.transactions.bulkPut(items);
      return;
    }

    const ids = items.map((item) => item.id);
    const exists = new Set(
      (await db.transactions.bulkGet(ids)).filter((item): item is Transaction => Boolean(item)).map((item) => item.id),
    );
    const incomingNewItems = items.filter((item) => !exists.has(item.id));
    if (!incomingNewItems.length) return;
    await db.transactions.bulkAdd(incomingNewItems);
  }

  async create(payload: Transaction): Promise<void> {
    await db.transactions.add(payload);
  }

  async update(payload: Transaction): Promise<void> {
    await db.transactions.put(payload);
  }

  async remove(id: string): Promise<void> {
    await db.transactions.delete(id);
  }

  async findRecent(limit = 20): Promise<Transaction[]> {
    return db.transactions.orderBy('happenedAt').reverse().limit(limit).toArray();
  }

  async findByMonth(monthKey: string): Promise<Transaction[]> {
    return db.transactions.where('monthKey').equals(monthKey).sortBy('happenedAt');
  }

  async findAllSorted(): Promise<Transaction[]> {
    return db.transactions.orderBy('happenedAt').reverse().toArray();
  }
}

export const transactionRepo = new TransactionRepository();
