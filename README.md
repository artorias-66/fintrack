# 💎 FinTrack — Personal Finance Dashboard

A premium personal finance tracker built as a take-home assignment. Track income, expenses, and get smart rule-based insights — all wrapped in an elegant glassmorphism UI.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://your-vercel-url.vercel.app)

![FinTrack Dashboard Preview](https://via.placeholder.com/1200x600/0a0f1e/6366f1?text=FinTrack+Dashboard)

---

## ✨ Features

| Feature | Details |
|---|---|
| **Add Transactions** | Log income or expenses with amount, category, type, date, and optional note |
| **Filter & Search** | Filter by category, date range, or free-text search |
| **Summary Cards** | Total income, total expenses, net balance, and top spending category |
| **Spending Chart** | Beautiful animated donut chart showing spending breakdown by category |
| **Smart Insights** | 7 rule-based financial observations (overspending alerts, savings rate, etc.) |
| **Persistent Storage** | All data saved to `localStorage` — no backend needed |
| **Seed Data** | Pre-loaded with 10 realistic transactions for instant demonstration |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm / yarn / pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/fintrack.git
cd fintrack

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 15](https://nextjs.org/) (App Router, TypeScript) |
| Styling | Vanilla CSS with a custom glassmorphism design system |
| Charts | [Chart.js](https://www.chartjs.org/) + react-chartjs-2 |
| Storage | Browser `localStorage` (zero-dependency) |
| Fonts | [Inter](https://fonts.google.com/specimen/Inter) via Google Fonts |
| Hosting | [Vercel](https://vercel.com) |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with SEO metadata
│   ├── page.tsx            # Redirects to /dashboard
│   ├── globals.css         # Full glassmorphism design system
│   ├── dashboard/
│   │   └── page.tsx        # Main dashboard: KPIs + Chart + Insights
│   └── transactions/
│       └── page.tsx        # Transactions list + filter + add modal
├── components/
│   ├── Sidebar.tsx         # Left navigation sidebar
│   ├── KpiCard.tsx         # Animated KPI stat card
│   ├── DonutChart.tsx      # Chart.js donut visualization
│   ├── InsightCard.tsx     # Rule-based insight display
│   ├── TransactionModal.tsx # Add transaction form modal
│   ├── TransactionRow.tsx  # Single transaction list item
│   └── FilterBar.tsx       # Filters: category + date range + search
├── lib/
│   ├── types.ts            # TypeScript interfaces & enums
│   ├── storage.ts          # localStorage CRUD + seed data
│   └── insights.ts         # Rule-based insight engine + summary
└── hooks/
    └── useTransactions.ts  # Shared state management hook
```

---

## 🧠 Insight Rules Engine

The app generates up to 3 personalized insights based on your financial data:

1. **🚨 No Income** — Expenses logged but no income recorded
2. **🔴 Overspending** — Expenses exceed income
3. **⚠️ Low Savings Rate** — Saving less than 20% of income
4. **🎉 Great Saver** — Saving 50%+ of income
5. **💡 Category Spike** — One category > 40% of total expenses
6. **📊 On Track** — Healthy savings rate (20–50%)
7. **📝 No Data** — No transactions yet

---

## 🎨 Design System

Built using a custom **Glassmorphism** design system generated with Google Stitch:

- **Background**: Deep Navy `#0A0F1E`
- **Accents**: Electric Indigo `#6366F1` → Violet `#8B5CF6`
- **Cards**: `backdrop-filter: blur(20px)` with `rgba(255,255,255,0.03)` fill
- **Font**: [Inter](https://fonts.google.com/specimen/Inter)
- **Animations**: Smooth entrance animations, hover lifts, chart transitions

---

## 🌐 Deployment (Vercel)

1. Push to GitHub
2. Import the project in [Vercel](https://vercel.com/new)
3. Set framework to **Next.js** (auto-detected)
4. Click **Deploy** — done! ✅

---

## 📄 License

MIT — free to use and modify.
