'use client';

import { useState, useEffect, useCallback } from 'react';
import { Transaction, Summary } from '@/lib/types';
import { getTransactions, saveTransaction, deleteTransaction } from '@/lib/storage';
import { computeSummary } from '@/lib/insights';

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

  const reload = useCallback(() => {
    const txns = getTransactions();
    setTransactions(txns);
    setSummary(computeSummary(txns));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const addTransaction = useCallback(
    (transaction: Transaction) => {
      saveTransaction(transaction);
      reload();
    },
    [reload]
  );

  const removeTransaction = useCallback(
    (id: string) => {
      deleteTransaction(id);
      reload();
    },
    [reload]
  );

  return { transactions, summary, isLoaded, addTransaction, removeTransaction, reload };
}
