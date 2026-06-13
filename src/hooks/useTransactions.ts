'use client';

import { useState, useEffect, useCallback } from 'react';
import { Transaction, Summary } from '@/lib/types';
import { computeSummary } from '@/lib/insights';

// Unique ID generator — still runs client-side (no DB dependency)
export function generateId(): string {
  return `txn-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<Summary>({
    totalIncome: 0,
    totalExpense: 0,
    netBalance: 0,
    topSpendingCategory: null,
    categoryBreakdown: {},
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Fetch all transactions from the API ────────────────────────────────────
  const reload = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/transactions');
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const data: Transaction[] = await res.json();
      setTransactions(data);
      setSummary(computeSummary(data));
    } catch (err) {
      console.error('Failed to load transactions:', err);
      setError('Could not connect to the database. Check your DATABASE_URL.');
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  // ── Add a transaction ──────────────────────────────────────────────────────
  const addTransaction = useCallback(async (transaction: Transaction) => {
    try {
      setError(null);
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transaction),
      });
      if (!res.ok) {
        const { error: msg } = await res.json();
        throw new Error(msg ?? `Server returned ${res.status}`);
      }
      // Optimistically prepend to local state, then re-fetch for consistency
      await reload();
    } catch (err) {
      console.error('Failed to add transaction:', err);
      setError('Failed to save transaction. Please try again.');
    }
  }, [reload]);

  // ── Remove a transaction ───────────────────────────────────────────────────
  const removeTransaction = useCallback(async (id: string) => {
    try {
      setError(null);
      // Optimistic UI: remove immediately from local state
      setTransactions((prev) => {
        const next = prev.filter((t) => t.id !== id);
        setSummary(computeSummary(next));
        return next;
      });

      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        // Rollback on failure
        await reload();
        throw new Error(`Server returned ${res.status}`);
      }
    } catch (err) {
      console.error('Failed to delete transaction:', err);
      setError('Failed to delete transaction. Please try again.');
    }
  }, [reload]);

  return {
    transactions,
    summary,
    isLoaded,
    error,
    addTransaction,
    removeTransaction,
    reload,
  };
}
