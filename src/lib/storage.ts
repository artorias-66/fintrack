import { Transaction } from './types';

const STORAGE_KEY = 'fintrack_transactions';

const SEED_DATA: Transaction[] = [
  {
    id: 'seed-1',
    amount: 85000,
    category: 'Salary',
    type: 'income',
    date: '2026-06-01',
    note: 'Monthly salary',
    createdAt: '2026-06-01T09:00:00Z',
  },
  {
    id: 'seed-2',
    amount: 3200,
    category: 'Food & Dining',
    type: 'expense',
    date: '2026-06-03',
    note: 'Grocery shopping',
    createdAt: '2026-06-03T10:00:00Z',
  },
  {
    id: 'seed-3',
    amount: 1500,
    category: 'Transport',
    type: 'expense',
    date: '2026-06-04',
    note: 'Uber rides',
    createdAt: '2026-06-04T10:00:00Z',
  },
  {
    id: 'seed-4',
    amount: 12000,
    category: 'Freelance',
    type: 'income',
    date: '2026-06-05',
    note: 'UI design project',
    createdAt: '2026-06-05T10:00:00Z',
  },
  {
    id: 'seed-5',
    amount: 4800,
    category: 'Shopping',
    type: 'expense',
    date: '2026-06-07',
    note: 'New headphones',
    createdAt: '2026-06-07T10:00:00Z',
  },
  {
    id: 'seed-6',
    amount: 900,
    category: 'Entertainment',
    type: 'expense',
    date: '2026-06-08',
    note: 'Netflix + Spotify',
    createdAt: '2026-06-08T10:00:00Z',
  },
  {
    id: 'seed-7',
    amount: 2500,
    category: 'Health',
    type: 'expense',
    date: '2026-06-09',
    note: 'Gym membership',
    createdAt: '2026-06-09T10:00:00Z',
  },
  {
    id: 'seed-8',
    amount: 18000,
    category: 'Housing',
    type: 'expense',
    date: '2026-06-10',
    note: 'Monthly rent',
    createdAt: '2026-06-10T10:00:00Z',
  },
  {
    id: 'seed-9',
    amount: 1200,
    category: 'Food & Dining',
    type: 'expense',
    date: '2026-06-11',
    note: 'Restaurant dinner',
    createdAt: '2026-06-11T10:00:00Z',
  },
  {
    id: 'seed-10',
    amount: 5000,
    category: 'Investment',
    type: 'income',
    date: '2026-06-12',
    note: 'Dividend payout',
    createdAt: '2026-06-12T10:00:00Z',
  },
];

export function getTransactions(): Transaction[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    // Seed data on first load
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
    return SEED_DATA;
  } catch {
    return [];
  }
}

export function saveTransaction(transaction: Transaction): void {
  if (typeof window === 'undefined') return;
  const transactions = getTransactions();
  transactions.unshift(transaction);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

export function deleteTransaction(id: string): void {
  if (typeof window === 'undefined') return;
  const transactions = getTransactions().filter((t) => t.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

export function generateId(): string {
  return `txn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
