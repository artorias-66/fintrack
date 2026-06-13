'use client';

import { useState, useCallback } from 'react';
import { Transaction, TransactionType, Category, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/lib/types';
import { generateId } from '@/hooks/useTransactions';

interface TransactionModalProps {
  onSave: (transaction: Transaction) => void;
  onClose: () => void;
}

export default function TransactionModal({ onSave, onClose }: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Food & Dining');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    setCategory(newType === 'income' ? 'Salary' : 'Food & Dining');
  };

  const validate = useCallback(() => {
    const errs: Record<string, string> = {};
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      errs.amount = 'Please enter a valid positive amount';
    }
    if (!date) {
      errs.date = 'Please select a date';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [amount, date]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const transaction: Transaction = {
      id: generateId(),
      amount: Math.round(Number(amount)),
      category,
      type,
      date,
      note: note.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    onSave(transaction);
    onClose();
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title" id="modal-title">Add Transaction</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close modal">✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Type Toggle */}
            <div className="form-group">
              <label className="form-label">Type</label>
              <div className="type-toggle">
                <button
                  type="button"
                  id="type-income"
                  className={`type-toggle-btn ${type === 'income' ? 'active-income' : ''}`}
                  onClick={() => handleTypeChange('income')}
                >
                  ↑ Income
                </button>
                <button
                  type="button"
                  id="type-expense"
                  className={`type-toggle-btn ${type === 'expense' ? 'active-expense' : ''}`}
                  onClick={() => handleTypeChange('expense')}
                >
                  ↓ Expense
                </button>
              </div>
            </div>

            {/* Amount */}
            <div className="form-group">
              <label className="form-label" htmlFor="modal-amount">Amount (₹)</label>
              <div className="amount-input-wrapper">
                <span className="amount-prefix">₹</span>
                <input
                  id="modal-amount"
                  className={`input amount-input ${errors.amount ? 'error' : ''}`}
                  type="number"
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="1"
                  step="1"
                  autoFocus
                />
              </div>
              {errors.amount && (
                <span style={{ fontSize: '12px', color: 'var(--error)' }}>{errors.amount}</span>
              )}
            </div>

            {/* Category */}
            <div className="form-group">
              <label className="form-label" htmlFor="modal-category">Category</label>
              <select
                id="modal-category"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div className="form-group">
              <label className="form-label" htmlFor="modal-date">Date</label>
              <input
                id="modal-date"
                className={`input ${errors.date ? 'error' : ''}`}
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
              />
              {errors.date && (
                <span style={{ fontSize: '12px', color: 'var(--error)' }}>{errors.date}</span>
              )}
            </div>

            {/* Note */}
            <div className="form-group">
              <label className="form-label" htmlFor="modal-note">Note <span style={{ color: 'var(--outline)', fontWeight: 400, textTransform: 'none' }}>(optional)</span></label>
              <input
                id="modal-note"
                className="input"
                type="text"
                placeholder="e.g. Grocery shopping, Monthly rent..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={100}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose} id="modal-cancel">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" id="modal-save">
              Save Transaction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
