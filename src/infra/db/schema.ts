import Dexie, { Table } from 'dexie';
import type { Account, Budget, Category, Transaction } from '../../shared/types/model';

export class AppDB extends Dexie {
  transactions!: Table<Transaction, string>;
  categories!: Table<Category, string>;
  accounts!: Table<Account, string>;
  budgets!: Table<Budget, string>;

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
