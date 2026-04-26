export type TransactionType = 'expense' | 'income';

export interface Category {
  id: string;
  type: TransactionType;
  name: string;
  icon?: string;
  color?: string;
  sort: number;
  parentId?: string;
  enabled: boolean;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  note?: string;
  image?: string;
  accountId?: string;
  happenedAt: string;
  monthKey: string;
  createdAt: string;
  updatedAt: string;
}

export interface ThemeSetting {
  themeKey: 'classic-blue' | 'silent-purple' | 'forest-green' | 'dark-night';
  darkMode: boolean;
}

export type AccountKind = 'cash' | 'bank' | 'wallet' | 'other';

export interface Account {
  id: string;
  name: string;
  kind: AccountKind;
  balance: number;
  currency: string;
  enabled: boolean;
  sort: number;
}

export interface Budget {
  id: string;
  monthKey: string;
  limitAmount: number;
  updatedAt: string;
}
