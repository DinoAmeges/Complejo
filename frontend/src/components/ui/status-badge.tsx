'use client';

import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const statusBadgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
  {
    variants: {
      variant: {
        active: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
        inactive: 'bg-gray-500/10 text-gray-600 dark:bg-gray-500/15 dark:text-gray-400',
        pending: 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
        cancelled: 'bg-red-500/10 text-red-600 dark:bg-red-500/15 dark:text-red-400',
        completed: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
        processing: 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
        shipped: 'bg-purple-500/10 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400',
        delivered: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
        failed: 'bg-red-500/10 text-red-600 dark:bg-red-500/15 dark:text-red-400',
        refunded: 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
        open: 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
        in_progress: 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
        resolved: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
        closed: 'bg-gray-500/10 text-gray-600 dark:bg-gray-500/15 dark:text-gray-400',
        waiting: 'bg-purple-500/10 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400',
        draft: 'bg-gray-500/10 text-gray-600 dark:bg-gray-500/15 dark:text-gray-400',
        paid: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
        overdue: 'bg-red-500/10 text-red-600 dark:bg-red-500/15 dark:text-red-400',
        expired: 'bg-red-500/10 text-red-600 dark:bg-red-500/15 dark:text-red-400',
      },
    },
    defaultVariants: {
      variant: 'active',
    },
  }
);

interface StatusBadgeProps extends VariantProps<typeof statusBadgeVariants> {
  label?: string;
  dot?: boolean;
  className?: string;
}

const statusLabels: Record<string, string> = {
  active: 'Activo',
  inactive: 'Inactivo',
  pending: 'Pendiente',
  cancelled: 'Cancelado',
  completed: 'Completado',
  processing: 'Procesando',
  shipped: 'Enviado',
  delivered: 'Entregado',
  failed: 'Fallido',
  refunded: 'Reembolsado',
  open: 'Abierto',
  in_progress: 'En Progreso',
  resolved: 'Resuelto',
  closed: 'Cerrado',
  waiting: 'En Espera',
  draft: 'Borrador',
  paid: 'Pagado',
  overdue: 'Vencido',
  expired: 'Expirado',
};

export function StatusBadge({ variant = 'active', label, dot = true, className }: StatusBadgeProps) {
  return (
    <span className={cn(statusBadgeVariants({ variant }), className)}>
      {dot && (
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            variant === 'active' || variant === 'completed' || variant === 'delivered' || variant === 'paid' || variant === 'resolved' ? 'bg-emerald-500' :
            variant === 'pending' || variant === 'processing' || variant === 'in_progress' || variant === 'waiting' ? 'bg-amber-500' :
            variant === 'cancelled' || variant === 'failed' || variant === 'overdue' || variant === 'expired' ? 'bg-red-500' :
            variant === 'shipped' || variant === 'open' ? 'bg-blue-500' :
            'bg-gray-500'
          )}
        />
      )}
      {label || statusLabels[variant || 'active'] || variant}
    </span>
  );
}

export { statusBadgeVariants };
