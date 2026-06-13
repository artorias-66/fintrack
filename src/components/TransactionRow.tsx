'use client';

import { Transaction } from '@/lib/types';

interface TransactionRowProps {
  transaction: Transaction;
  onDelete: (id: string) => void;
  style?: React.CSSProperties;
}

const CATEGORY_EMOJI: Record<string, string> = {
  'Food & Dining': '🍔',
  'Transport': '🚗',
  'Shopping': '🛍️',
  'Entertainment': '🎬',
  'Health': '💊',
  'Education': '📚',
  'Housing': '🏠',
  'Utilities': '⚡',
  'Salary': '💼',
  'Freelance': '💻',
  'Investment': '📈',
  'Others': '📦',
};

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatAmount(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 0 })}`;
}

export default function TransactionRow({ transaction, onDelete, style }: TransactionRowProps) {
  const { id, amount, category, type, date, note } = transaction;

  return (
    <div className="glass-card transaction-row" style={style}>
      <div className="transaction-date">{formatDate(date)}</div>

      <div>
        <div className="transaction-note">{note || category}</div>
        <div className="transaction-note-sub">{CATEGORY_EMOJI[category] || '📦'} {category}</div>
      </div>

      <div>
        <span className="badge badge-category">{category}</span>
      </div>

      <div>
        <span className={`badge ${type === 'income' ? 'badge-income' : 'badge-expense'}`}>
          {type === 'income' ? '↑ Income' : '↓ Expense'}
        </span>
      </div>

      <div className={`transaction-amount ${type}`}>
        {type === 'income' ? '+' : '-'}{formatAmount(amount)}
      </div>

      <button
        className="btn btn-icon btn-danger"
        onClick={() => onDelete(id)}
        title="Delete transaction"
        aria-label={`Delete transaction: ${note || category}`}
      >
        🗑
      </button>
    </div>
  );
}
