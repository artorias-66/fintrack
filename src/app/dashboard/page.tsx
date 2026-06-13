'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import Sidebar from '@/components/Sidebar';
import KpiCard from '@/components/KpiCard';
import InsightCard from '@/components/InsightCard';
import { useTransactions } from '@/hooks/useTransactions';
import { generateInsights } from '@/lib/insights';

// Import chart dynamically to avoid SSR issues
const DonutChart = dynamic(() => import('@/components/DonutChart'), { ssr: false });

function formatINR(amount: number): string {
  if (Math.abs(amount) >= 100000) {
    return `₹${(Math.abs(amount) / 100000).toFixed(1)}L`;
  }
  return `₹${Math.abs(amount).toLocaleString('en-IN')}`;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function getCurrentMonthLabel(): string {
  return new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

function getShortDate(): string {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });
}

export default function DashboardPage() {
  const { user } = useUser();
  const firstName = user?.firstName || 'Welcome';
  const { transactions, summary, isLoaded, error } = useTransactions();
  const insights = generateInsights(summary, transactions);

  // Client-only date state — prevents hydration mismatch from Date.now()
  const [greeting, setGreeting] = useState('');
  const [monthLabel, setMonthLabel] = useState('');
  const [shortDate, setShortDate] = useState('');

  useEffect(() => {
    setGreeting(getGreeting());
    setMonthLabel(getCurrentMonthLabel());
    setShortDate(getShortDate());
  }, []);

  const { totalIncome, totalExpense, netBalance, topSpendingCategory, categoryBreakdown } = summary;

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
            <h1 className="page-title">{greeting ? `${greeting}, ${firstName} 👋` : `${firstName} 👋`}</h1>
            <p className="page-subtitle">
              Here&apos;s your financial overview {monthLabel ? `for ${monthLabel}` : ''}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                padding: '8px 16px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--glass-bg)',
                border: '1px solid var(--glass-border)',
                fontSize: '12px',
                color: 'var(--outline)',
              }}
            >
              {shortDate ? `📅 ${shortDate}` : ''}
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="kpi-grid">
          <KpiCard
            label="Total Income"
            value={isLoaded ? formatINR(totalIncome) : '—'}
            subtext={`${transactions.filter((t) => t.type === 'income').length} income entries`}
            icon="💚"
            variant="income"
          />
          <KpiCard
            label="Total Expenses"
            value={isLoaded ? formatINR(totalExpense) : '—'}
            subtext={`${transactions.filter((t) => t.type === 'expense').length} expense entries`}
            icon="🔴"
            variant="expense"
          />
          <KpiCard
            label="Net Balance"
            value={isLoaded ? (netBalance < 0 ? `-${formatINR(netBalance)}` : formatINR(netBalance)) : '—'}
            subtext={
              totalIncome > 0
                ? `${((netBalance / totalIncome) * 100).toFixed(0)}% savings rate`
                : 'No income recorded'
            }
            icon="💎"
            variant="balance"
            isNegative={netBalance < 0}
          />
          <KpiCard
            label="Top Category"
            value={isLoaded ? (topSpendingCategory || 'None') : '—'}
            subtext={
              topSpendingCategory && categoryBreakdown[topSpendingCategory]
                ? `₹${categoryBreakdown[topSpendingCategory].toLocaleString('en-IN')} spent`
                : 'No expenses yet'
            }
            icon="🏆"
            variant="category"
          />
        </div>

        {/* Chart + Insights */}
        <div className="content-grid">
          {/* Donut Chart */}
          <div className="glass-card chart-card">
            <div className="section-title">
              <span className="section-title-icon">🍩</span>
              Spending by Category
            </div>
            {isLoaded && <DonutChart categoryBreakdown={categoryBreakdown} />}
            {!isLoaded && (
              <div className="chart-empty">
                <div className="skeleton" style={{ width: 220, height: 220, borderRadius: '50%' }} />
              </div>
            )}
          </div>

          {/* Insights */}
          <div className="glass-card insights-panel">
            <div className="section-title">
              <span className="section-title-icon">🧠</span>
              Smart Insights
            </div>
            {isLoaded ? (
              insights.length > 0 ? (
                insights.map((insight) => <InsightCard key={insight.id} insight={insight} />)
              ) : (
                <div className="empty-state" style={{ padding: '32px 0' }}>
                  <div className="empty-icon">✅</div>
                  <div className="empty-title">All looks great!</div>
                  <div className="empty-message">No issues detected in your finances.</div>
                </div>
              )
            ) : (
              <>
                <div className="skeleton" style={{ height: 80, marginBottom: 12 }} />
                <div className="skeleton" style={{ height: 80, marginBottom: 12 }} />
                <div className="skeleton" style={{ height: 80 }} />
              </>
            )}

            {/* Recent Transactions Quick View */}
            <div
              style={{
                marginTop: 24,
                paddingTop: 20,
                borderTop: '1px solid var(--glass-border)',
              }}
            >
              <div className="section-title" style={{ marginBottom: 12 }}>
                <span className="section-title-icon">🕐</span>
                Recent Activity
              </div>
              {isLoaded && transactions.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 0',
                    borderBottom: '1px solid var(--glass-border)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--on-surface)' }}>
                      {t.note || t.category}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--outline)' }}>
                      {new Date(t.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} · {t.category}
                    </div>
                  </div>
                  <div
                    style={{
                      fontSize: '14px',
                      fontWeight: 700,
                      color: t.type === 'income' ? 'var(--success)' : 'var(--error)',
                    }}
                  >
                    {t.type === 'income' ? '+' : '-'}₹{t.amount.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
              {isLoaded && transactions.length === 0 && (
                <div style={{ fontSize: '13px', color: 'var(--outline)', textAlign: 'center', padding: '16px 0' }}>
                  No transactions yet
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
