'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string | number;
  changeLabel?: string;
  icon: React.ElementType;
  color?: string;
  bgColor?: string;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
  loading?: boolean;
  onClick?: () => void;
}

export function StatCard({
  title,
  value,
  change,
  changeLabel = 'vs mes anterior',
  icon: Icon,
  color = 'text-primary',
  bgColor = 'bg-primary/10',
  trend,
  className,
  loading = false,
  onClick,
}: StatCardProps) {
  const isPositive = trend ? trend === 'up' : typeof change === 'number' ? change >= 0 : true;
  const TrendIcon = trend === 'neutral' || change === undefined ? Minus : isPositive ? TrendingUp : TrendingDown;

  if (loading) {
    return (
      <div className={cn('stat-card', className)}>
        <div className="flex items-start justify-between">
          <div className="space-y-3">
            <div className="h-4 w-24 bg-muted rounded animate-pulse" />
            <div className="h-8 w-20 bg-muted rounded animate-pulse" />
            <div className="h-3 w-32 bg-muted rounded animate-pulse" />
          </div>
          <div className="w-10 h-10 bg-muted rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'stat-card group',
        onClick && 'cursor-pointer hover:border-primary/20',
        className
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground mb-1 truncate">{title}</p>
          <p className="text-2xl font-bold tracking-tight">{value}</p>
          {change !== undefined && (
            <div className="flex items-center mt-2">
              <TrendIcon className={cn('h-3.5 w-3.5 mr-1', isPositive ? 'text-emerald-500' : 'text-red-500')} />
              <span className={cn('text-xs font-medium', isPositive ? 'text-emerald-500' : 'text-red-500')}>
                {typeof change === 'number' ? `${change >= 0 ? '+' : ''}${change}%` : change}
              </span>
              <span className="text-xs text-muted-foreground ml-1.5">{changeLabel}</span>
            </div>
          )}
        </div>
        <div className={cn('stat-card-icon', bgColor)}>
          <Icon className={cn('h-5 w-5', color)} />
        </div>
      </div>
    </motion.div>
  );
}
