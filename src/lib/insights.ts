import { Transaction, Summary, Insight } from './types';

export function computeSummary(transactions: Transaction[]): Summary {
  let totalIncome = 0;
  let totalExpense = 0;
  const categoryBreakdown: Record<string, number> = {};

  for (const t of transactions) {
    if (t.type === 'income') {
      totalIncome += t.amount;
    } else {
      totalExpense += t.amount;
      categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + t.amount;
    }
  }

  const topSpendingCategory =
    Object.keys(categoryBreakdown).length > 0
      ? (Object.entries(categoryBreakdown).sort((a, b) => b[1] - a[1])[0][0] as Summary['topSpendingCategory'])
      : null;

  return {
    totalIncome,
    totalExpense,
    netBalance: totalIncome - totalExpense,
    topSpendingCategory,
    categoryBreakdown,
  };
}

export function generateInsights(summary: Summary, transactions: Transaction[]): Insight[] {
  const insights: Insight[] = [];
  const { totalIncome, totalExpense, netBalance, topSpendingCategory, categoryBreakdown } = summary;

  // Rule 1: No income but has expenses
  if (totalIncome === 0 && totalExpense > 0) {
    insights.push({
      id: 'no-income',
      type: 'critical',
      icon: '🚨',
      title: 'No Income Recorded',
      message: `You have ₹${totalExpense.toLocaleString('en-IN')} in expenses but no income logged this period. Add your income to get accurate insights.`,
    });
  }

  // Rule 2: Overspending (expenses > income)
  if (totalIncome > 0 && totalExpense > totalIncome) {
    insights.push({
      id: 'overspending',
      type: 'critical',
      icon: '🔴',
      title: 'You\'re Overspending!',
      message: `Your expenses exceed income by ₹${Math.abs(netBalance).toLocaleString('en-IN')}. Review your spending in ${topSpendingCategory || 'all categories'}.`,
    });
  }

  // Rule 3: Low savings rate
  if (totalIncome > 0 && netBalance > 0 && netBalance / totalIncome < 0.2) {
    const rate = ((netBalance / totalIncome) * 100).toFixed(0);
    insights.push({
      id: 'low-savings',
      type: 'warning',
      icon: '⚠️',
      title: 'Low Savings Rate',
      message: `You're saving only ${rate}% of your income. Financial experts recommend saving at least 20%. Try reducing discretionary spending.`,
    });
  }

  // Rule 4: Great savings rate
  if (totalIncome > 0 && netBalance / totalIncome >= 0.5) {
    const rate = ((netBalance / totalIncome) * 100).toFixed(0);
    insights.push({
      id: 'great-saver',
      type: 'success',
      icon: '🎉',
      title: 'Excellent Savings!',
      message: `You're saving ${rate}% of your income — that's outstanding! Consider investing the surplus in mutual funds or index funds for long-term growth.`,
    });
  }

  // Rule 5: Top category overspend (>40% of total expenses)
  if (topSpendingCategory && totalExpense > 0) {
    const topAmount = categoryBreakdown[topSpendingCategory];
    const percentage = ((topAmount / totalExpense) * 100).toFixed(0);
    if (Number(percentage) > 40) {
      insights.push({
        id: 'category-spike',
        type: 'warning',
        icon: '💡',
        title: `Heavy Spending on ${topSpendingCategory}`,
        message: `${topSpendingCategory} accounts for ${percentage}% of your total expenses (₹${topAmount.toLocaleString('en-IN')}). Consider setting a monthly budget limit for this category.`,
      });
    }
  }

  // Rule 6: Healthy balance insight
  if (totalIncome > 0 && netBalance > 0 && netBalance / totalIncome >= 0.2 && netBalance / totalIncome < 0.5) {
    insights.push({
      id: 'on-track',
      type: 'info',
      icon: '📊',
      title: 'You\'re On Track',
      message: `You're saving ${((netBalance / totalIncome) * 100).toFixed(0)}% of your income. Keep maintaining this healthy financial habit!`,
    });
  }

  // Rule 7: No transactions
  if (transactions.length === 0) {
    insights.push({
      id: 'no-data',
      type: 'info',
      icon: '📝',
      title: 'No Transactions Yet',
      message: 'Start adding your income and expenses to get personalized financial insights.',
    });
  }

  return insights.slice(0, 3); // Show top 3 insights
}
