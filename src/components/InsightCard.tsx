'use client';

import { Insight } from '@/lib/types';

interface InsightCardProps {
  insight: Insight;
}

export default function InsightCard({ insight }: InsightCardProps) {
  return (
    <div className={`insight-card ${insight.type}`}>
      <div className="insight-icon">{insight.icon}</div>
      <div>
        <div className="insight-title">{insight.title}</div>
        <div className="insight-message">{insight.message}</div>
      </div>
    </div>
  );
}
