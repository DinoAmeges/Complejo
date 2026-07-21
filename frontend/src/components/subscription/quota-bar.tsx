'use client';

import React from 'react';
import { useSubscriptionStore } from '@/lib/subscription-store';
import { cn } from '@/lib/utils';

interface QuotaBarProps {
  resource: string;
  label: string;
  showNumber?: boolean;
}

export function QuotaBar({ resource, label, showNumber = true }: QuotaBarProps) {
  const currentPlan = useSubscriptionStore((state) => state.currentPlan);
  const usage = useSubscriptionStore((state) => state.usage);

  const limit = currentPlan.limits[resource as keyof typeof currentPlan.limits];
  const used = usage[resource as keyof typeof usage];

  if (typeof limit !== 'number' || typeof used !== 'number') {
    return null;
  }

  const isUnlimited = limit === Infinity;
  const percentage = isUnlimited ? 0 : Math.min(100, (used / limit) * 100);

  const getBarColor = () => {
    if (isUnlimited) return 'bg-primary';
    if (percentage > 90) return 'bg-red-500';
    if (percentage > 70) return 'bg-orange-500';
    return 'bg-green-500';
  };

  const formatStorage = (mb: number) => {
    if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`;
    return `${mb} MB`;
  };

  const formatValue = (value: number, resource: string) => {
    if (resource === 'storage') return formatStorage(value);
    if (value === Infinity) return '∞';
    return value.toLocaleString('es-ES');
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-muted-foreground">{label}</span>
        {showNumber && (
          <span className="text-muted-foreground">
            {formatValue(used, resource)} / {formatValue(limit, resource)}
          </span>
        )}
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn('h-full rounded-full transition-all duration-300', getBarColor())}
          style={isUnlimited ? { width: '100%' } : { width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
