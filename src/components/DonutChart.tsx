'use client';

import { useEffect, useRef } from 'react';
import { Chart, ArcElement, Tooltip, Legend, DoughnutController } from 'chart.js';

Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

const COLORS = [
  '#6366f1', '#8b5cf6', '#4ade80', '#fb923c',
  '#60a5fa', '#f472b6', '#34d399', '#fbbf24',
  '#a78bfa', '#38bdf8',
];

interface DonutChartProps {
  categoryBreakdown: Record<string, number>;
}

function formatINR(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toLocaleString('en-IN')}`;
}

export default function DonutChart({ categoryBreakdown }: DonutChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  const entries = Object.entries(categoryBreakdown)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);

  const total = entries.reduce((s, [, v]) => s + v, 0);

  useEffect(() => {
    if (!canvasRef.current || entries.length === 0) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    chartRef.current = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: entries.map(([k]) => k),
        datasets: [
          {
            data: entries.map(([, v]) => v),
            backgroundColor: COLORS.slice(0, entries.length),
            borderColor: 'transparent',
            borderWidth: 0,
            hoverOffset: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(27, 27, 38, 0.95)',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            titleColor: '#e4e1ed',
            bodyColor: '#c7c4d7',
            padding: 12,
            callbacks: {
              label: (ctx) => {
                const val = ctx.raw as number;
                const pct = ((val / total) * 100).toFixed(1);
                return ` ₹${val.toLocaleString('en-IN')} (${pct}%)`;
              },
            },
          },
        },
        animation: {
          animateRotate: true,
          animateScale: true,
          duration: 800,
          easing: 'easeInOutQuart',
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(categoryBreakdown)]);

  if (entries.length === 0) {
    return (
      <div className="chart-empty">
        <div className="chart-empty-icon">📊</div>
        <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--on-surface-variant)' }}>No expense data yet</div>
        <div style={{ fontSize: '12px', color: 'var(--outline)' }}>Add some expenses to see the chart</div>
      </div>
    );
  }

  return (
    <>
      <div className="chart-wrapper">
        <canvas ref={canvasRef} />
        {/* Center label */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          pointerEvents: 'none',
        }}>
          <div style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--outline)' }}>Total</div>
          <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--on-surface)', letterSpacing: '-0.5px' }}>
            {formatINR(total)}
          </div>
        </div>
      </div>

      <div className="chart-legend">
        {entries.map(([label, amount], i) => (
          <div key={label} className="chart-legend-item">
            <div className="chart-legend-left">
              <div
                className="chart-legend-dot"
                style={{ backgroundColor: COLORS[i % COLORS.length] }}
              />
              <span className="chart-legend-label">{label}</span>
            </div>
            <div>
              <span className="chart-legend-amount">₹{amount.toLocaleString('en-IN')}</span>
              <span className="chart-legend-pct">{((amount / total) * 100).toFixed(0)}%</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
