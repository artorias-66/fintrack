# 💎 FinTrack — Personal Finance Dashboard

A premium personal finance tracker. Track income, expenses, and get smart rule-based insights — wrapped in an elegant glassmorphism UI backed by **PostgreSQL**.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://fintrack-six-jade.vercel.app/)

---

## ✨ Features

| Feature | Details |
|---|---|
| **Add Transactions** | Log income or expenses with amount, category, type, date, and optional note |
| **Filter & Search** | Filter by category, date range, or free-text search |
| **Summary Cards** | Total income, total expenses, net balance, and top spending category |
| **Spending Chart** | Animated donut chart showing spending breakdown by category |
| **Smart Insights** | 7 rule-based financial observations (overspending, savings rate, etc.) |
| **Authentication** | Secure user login via **Clerk** with strictly isolated personal data |
| **PostgreSQL Backend** | All data persisted in Neon serverless Postgres via Next.js API routes |
| **Smart Seed Data** | Auto-seeds 10 realistic demo transactions specifically for your account upon your first login |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm / yarn / pnpm
- A free [Neon](https://neon.tech) account (PostgreSQL)

### 1. Clone and install

```bash
git clone https://github.com/your-username/fintrack.git
cd fintrack
npm install
```

### 2. Set up PostgreSQL (Neon — free)

1. Go to [neon.tech](https://neon.tech) and sign up for free
2. Create a new project (e.g. `fintrack`)
3. From the project dashboard, copy the **Connection String** (it looks like `postgres://user:pass@host/dbname?sslmode=require`)

### 3. Configure environment variables

```bash
# Create your local env file
cp .env.example .env.local
```

Open `.env.local` and paste your connection string:

```env
DATABASE_URL=postgres://user:password@host/dbname?sslmode=require
```

> **Note:** `.env.local` is gitignored. Never commit real credentials.

### 4. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The database table and seed data are created automatically on first request.

### Build for production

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
| Database | [Neon](https://neon.tech) — serverless PostgreSQL |
| DB Driver | [`postgres`](https://www.npmjs.com/package/postgres) npm package |
| Charts | [Chart.js](https://www.chartjs.org/) + react-chartjs-2 |
| Hosting | [Vercel](https://vercel.com) |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── layout.tsx                    # Root layout + SEO metadata
│   ├── page.tsx                      # Redirects to /dashboard
│   ├── globals.css                   # Glassmorphism design system
│   ├── api/
│   │   └── transactions/
│   │       ├── route.ts              # GET (list) + POST (create)
│   │       └── [id]/route.ts         # DELETE by id
│   ├── dashboard/page.tsx            # KPIs + donut chart + insights
│   └── transactions/page.tsx         # List + filters + add modal
├── components/
│   ├── Sidebar.tsx / KpiCard.tsx / DonutChart.tsx
│   ├── InsightCard.tsx / TransactionModal.tsx
│   ├── TransactionRow.tsx / FilterBar.tsx
├── lib/
│   ├── db.ts                         # Postgres singleton + initDb()
│   ├── types.ts                      # TypeScript interfaces
│   └── insights.ts                   # Rule-based engine + summary
└── hooks/
    └── useTransactions.ts            # fetch-based state management
```

---

## 🗄️ Database Schema

```sql
CREATE TABLE IF NOT EXISTS transactions (
  id          TEXT PRIMARY KEY,
  amount      INTEGER NOT NULL CHECK (amount > 0),
  category    TEXT NOT NULL,
  type        TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  date        TEXT NOT NULL,
  note        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

The table is created automatically on first API call via `initDb()` in `src/lib/db.ts`.

---

## 🌐 Deployment (Vercel + Neon)

### Option A — Vercel + Neon Integration (easiest)

1. Push to GitHub
2. Go to [vercel.com/new](https://vercel.com/new) → Import your repo
3. In the Vercel project settings → **Storage** → **Connect Neon Database**  
   *(This automatically adds `DATABASE_URL` as an environment variable)*
4. Click **Deploy** ✅

### Option B — Manual env var

1. Push to GitHub and import to Vercel
2. In Vercel project → **Settings → Environment Variables**
3. Add `DATABASE_URL` = your Neon connection string
4. Redeploy

---

## 🧠 Insight Rules Engine

The app generates up to 3 personalized insights:

| Rule | Trigger |
|---|---|
| 🚨 No Income | Expenses logged but no income recorded |
| 🔴 Overspending | Expenses exceed income |
| ⚠️ Low Savings | Saving less than 20% of income |
| 🎉 Great Saver | Saving 50%+ of income |
| 💡 Category Spike | One category > 40% of total expenses |
| 📊 On Track | Savings rate between 20–50% |
| 📝 No Data | No transactions yet |

---

## 📄 License

MIT
