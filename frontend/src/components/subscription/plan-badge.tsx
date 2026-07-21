'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { useSubscriptionStore } from '@/lib/subscription-store';

interface PlanBadgeProps {
  plan?: string;
  size?: 'sm' | 'md' | 'lg';
}

const TIER_STYLES: Record<string, string> = {
  free: 'bg-gray-100 text-gray-800 border-gray-200',
  basic: 'bg-blue-100 text-blue-800 border-blue-200',
  premium: 'bg-purple-100 text-purple-800 border-purple-200',
  enterprise: 'bg-amber-100 text-amber-800 border-amber-200',
};

const SIZE_STYLES: Record<string, string> = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
  lg: 'px-4 py-1.5 text-base',
};

export function PlanBadge({ plan, size = 'md' }: PlanBadgeProps) {
  const currentPlan = useSubscriptionStore((state) => state.currentPlan);
  const tier = plan || currentPlan.tier;

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border font-medium',
        TIER_STYLES[tier] || TIER_STYLES.free,
        SIZE_STYLES[size]
      )}
    >
      {currentPlan.name}
    </span>
  );
}
