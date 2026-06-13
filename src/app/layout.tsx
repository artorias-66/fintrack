import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import './globals.css';

export const metadata: Metadata = {
  title: 'FinTrack — Personal Finance Dashboard',
  description:
    'A premium personal finance tracker. Log transactions, view spending summaries, analyze your budget with beautiful charts, and get smart rule-based financial insights.',
  keywords: 'personal finance, budget tracker, expense manager, fintech dashboard',
  authors: [{ name: 'FinTrack' }],
  openGraph: {
    title: 'FinTrack — Personal Finance Dashboard',
    description: 'Track your income, expenses, and financial health in style.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link
            href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
            rel="stylesheet"
          />
        </head>
        <body suppressHydrationWarning>{children}</body>
      </html>
    </ClerkProvider>
  );
}
