'use client';

import { useEffect, useRef, useState } from 'react';

interface KpiCardProps {
  label: string;
  value: string;
  subtext?: string;
  icon: string;
  variant: 'income' | 'expense' | 'balance' | 'category';
  isNegative?: boolean;
}

export default function KpiCard({ label, value, subtext, icon, variant, isNegative }: KpiCardProps) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setVisible(true);
    }, { threshold: 0.1 });

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const valueClass =
    variant === 'income' ? 'income' :
    variant === 'expense' ? 'expense' :
    variant === 'balance' ? (isNegative ? 'balance-negative' : 'balance-positive') :
    'category';

  return (
    <div
      ref={ref}
      className={`glass-card kpi-card ${variant}`}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(20px)',
        transition: 'opacity 0.5s ease, transform 0.5s ease',
      }}
    >
      <div className="kpi-card-header">
        <span className="kpi-label">{label}</span>
        <div className={`kpi-icon ${variant}`}>
          <span>{icon}</span>
        </div>
      </div>
      <div className={`kpi-value ${valueClass}`}>{value}</div>
      {subtext && <div className="kpi-sub">{subtext}</div>}
    </div>
  );
}
