export type TransactionType = 'income' | 'expense';

export type Category =
  | 'Food & Dining'
  | 'Transport'
  | 'Shopping'
  | 'Entertainment'
  | 'Health'
  | 'Education'
  | 'Housing'
  | 'Utilities'
  | 'Salary'
  | 'Freelance'
  | 'Investment'
  | 'Others';

export const ALL_CATEGORIES: Category[] = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Entertainment',
  'Health',
  'Education',
  'Housing',
  'Utilities',
  'Salary',
  'Freelance',
  'Investment',
  'Others',
];

export const EXPENSE_CATEGORIES: Category[] = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Entertainment',
  'Health',
  'Education',
  'Housing',
  'Utilities',
  'Others',
];

export const INCOME_CATEGORIES: Category[] = [
  'Salary',
  'Freelance',
  'Investment',
  'Others',
];

export interface Transaction {
  id: string;
  amount: number;
  category: Category;
  type: TransactionType;
  date: string; // ISO date string YYYY-MM-DD
  note?: string;
  createdAt: string;
}

export interface Summary {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  topSpendingCategory: Category | null;
  categoryBreakdown: Record<string, number>;
}

export interface Insight {
  id: string;
  type: 'warning' | 'success' | 'info' | 'critical';
  icon: string;
  title: string;
  message: string;
}
