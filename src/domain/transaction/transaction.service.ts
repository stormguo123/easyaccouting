import { transactionRepo, type ImportConflictMode } from '../../infra/db/repositories/transaction.repo';
import type { Transaction, TransactionType } from '../../shared/types/model';

export interface CreateTransactionInput {
  type: TransactionType;
  amount: number;
  categoryId: string;
  note?: string;
  image?: string;
  accountId?: string;
  happenedAt: string;
}

function getMonthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

export class TransactionService {
  async addTransaction(input: CreateTransactionInput): Promise<Transaction> {
    const now = new Date().toISOString();
    const entity: Transaction = {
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

  async importTransactions(items: Transaction[], mode: ImportConflictMode = 'overwrite'): Promise<void> {
    await transactionRepo.bulkImport(items, mode);
  }

  async removeTransaction(id: string): Promise<void> {
    await transactionRepo.remove(id);
  }

  async getRecentTransactions(limit = 20): Promise<Transaction[]> {
    return transactionRepo.findRecent(limit);
  }

  async getMonthTransactions(monthKey: string): Promise<Transaction[]> {
    return transactionRepo.findByMonth(monthKey);
  }

  async getAllTransactions(): Promise<Transaction[]> {
    return transactionRepo.findAllSorted();
  }
}

export const transactionService = new TransactionService();
