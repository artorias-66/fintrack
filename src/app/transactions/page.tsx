'use client';

import { useState, useMemo } from 'react';
import Sidebar from '@/components/Sidebar';
import FilterBar from '@/components/FilterBar';
import TransactionRow from '@/components/TransactionRow';
import TransactionModal from '@/components/TransactionModal';
import { useTransactions } from '@/hooks/useTransactions';
import { Transaction } from '@/lib/types';

function formatINR(amount: number): string {
  return `₹${Math.abs(amount).toLocaleString('en-IN')}`;
}

export default function TransactionsPage() {
  const { transactions, summary, isLoaded, error, addTransaction, removeTransaction } = useTransactions();

  // Modal state
  const [showModal, setShowModal] = useState(false);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const resetFilters = () => {
    setSelectedCategory('All');
    setStartDate('');
    setEndDate('');
    setSearchQuery('');
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t: Transaction) => {
      const matchCategory = selectedCategory === 'All' || t.category === selectedCategory;
      const matchStart = !startDate || t.date >= startDate;
      const matchEnd = !endDate || t.date <= endDate;
      const matchSearch =
        !searchQuery ||
        t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.note && t.note.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCategory && matchStart && matchEnd && matchSearch;
    });
  }, [transactions, selectedCategory, startDate, endDate, searchQuery]);

  const { totalIncome, totalExpense, netBalance } = summary;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        {/* DB Error Banner */}
        {error && (
          <div style={{
            padding: '12px 20px',
            marginBottom: '24px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--error-bg)',
            border: '1px solid rgba(248,113,113,0.3)',
            color: 'var(--error)',
            fontSize: '13px',
            fontWeight: 500,
            display: 'flex',
            gap: '10px',
            alignItems: 'center',
          }}>
            <span>🔴</span>
            <span>{error}</span>
          </div>
        )}
        {/* Header */}
        <div className="page-header">
          <div>
            <h1 className="page-title">Transactions</h1>
            <p className="page-subtitle">
              {isLoaded ? `${transactions.length} total transactions` : 'Loading...'}
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
            id="add-transaction-btn"
          >
            + Add Transaction
          </button>
        </div>

        {/* Summary Strip */}
        <div className="summary-strip">
          <div className="glass-card summary-mini-card">
            <div className="summary-mini-icon">💚</div>
            <div>
              <div className="summary-mini-label">Total Income</div>
              <div className="summary-mini-value text-success">{isLoaded ? formatINR(totalIncome) : '—'}</div>
            </div>
          </div>
          <div className="glass-card summary-mini-card">
            <div className="summary-mini-icon">🔴</div>
            <div>
              <div className="summary-mini-label">Total Expenses</div>
              <div className="summary-mini-value text-error">{isLoaded ? formatINR(totalExpense) : '—'}</div>
            </div>
          </div>
          <div className="glass-card summary-mini-card">
            <div className="summary-mini-icon">💎</div>
            <div>
              <div className="summary-mini-label">Net Balance</div>
              <div
                className="summary-mini-value"
                style={{ color: netBalance >= 0 ? 'var(--primary-light)' : 'var(--error)' }}
              >
                {isLoaded ? (netBalance < 0 ? `-${formatINR(netBalance)}` : formatINR(netBalance)) : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <FilterBar
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onReset={resetFilters}
        />

        {/* Table */}
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          <div className="table-header">
            <span>Date</span>
            <span>Description</span>
            <span>Category</span>
            <span>Type</span>
            <span style={{ textAlign: 'right' }}>Amount</span>
            <span />
          </div>

          <div className="transaction-list" style={{ padding: '8px 0 12px' }}>
            {!isLoaded && (
              <>
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="skeleton"
                    style={{ height: 64, margin: '0 16px 8px', borderRadius: 'var(--radius-lg)' }}
                  />
                ))}
              </>
            )}

            {isLoaded && filteredTransactions.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <div className="empty-title">No transactions found</div>
                <div className="empty-message">
                  {transactions.length === 0
                    ? 'Click "+ Add Transaction" to log your first income or expense.'
                    : 'Try adjusting your filters to see more results.'}
                </div>
                {transactions.length > 0 && (
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ marginTop: '16px' }}
                    onClick={resetFilters}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            )}

            {isLoaded &&
              filteredTransactions.map((t, i) => (
                <TransactionRow
                  key={t.id}
                  transaction={t}
                  onDelete={removeTransaction}
                  style={{ animationDelay: `${i * 30}ms` }}
                />
              ))}
          </div>
        </div>

        {/* Result count */}
        {isLoaded && filteredTransactions.length > 0 && (
          <p
            style={{
              textAlign: 'center',
              fontSize: '12px',
              color: 'var(--outline)',
              marginTop: '16px',
            }}
          >
            Showing {filteredTransactions.length} of {transactions.length} transactions
          </p>
        )}
      </main>

      {/* Add Transaction Modal */}
      {showModal && (
        <TransactionModal
          onSave={addTransaction}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
