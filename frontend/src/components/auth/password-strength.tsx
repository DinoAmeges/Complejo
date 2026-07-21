'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Requirement {
  label: string;
  test: (p: string) => boolean;
}

const requirements: Requirement[] = [
  { label: 'Mínimo 8 caracteres', test: (p) => p.length >= 8 },
  { label: 'Una letra mayúscula', test: (p) => /[A-Z]/.test(p) },
  { label: 'Una letra minúscula', test: (p) => /[a-z]/.test(p) },
  { label: 'Un número', test: (p) => /[0-9]/.test(p) },
  { label: 'Un carácter especial (!@#$%...)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

function getScore(password: string): number {
  if (!password) return 0;
  let score = 0;
  for (const req of requirements) {
    if (req.test(password)) score += 20;
  }
  return score;
}

function getLabel(score: number): string {
  if (score < 30) return 'Débil';
  if (score < 60) return 'Regular';
  if (score < 80) return 'Buena';
  return 'Fuerte';
}

function getColor(score: number): string {
  if (score < 30) return 'bg-red-500';
  if (score < 60) return 'bg-orange-500';
  if (score < 80) return 'bg-yellow-500';
  return 'bg-green-500';
}

function getTextColor(score: number): string {
  if (score < 30) return 'text-red-500';
  if (score < 60) return 'text-orange-500';
  if (score < 80) return 'text-yellow-500';
  return 'text-green-500';
}

interface PasswordStrengthProps {
  password: string;
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const score = useMemo(() => getScore(password), [password]);
  const label = useMemo(() => getLabel(score), [score]);
  const color = useMemo(() => getColor(score), [score]);
  const textColor = useMemo(() => getTextColor(score), [score]);

  const results = useMemo(
    () => requirements.map((r) => ({ ...r, met: r.test(password) })),
    [password]
  );

  if (!password) return null;

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="space-y-3 mt-3"
    >
      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Seguridad:</span>
          <span className={cn('font-semibold', textColor)}>{label}</span>
        </div>
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            className={cn('h-full rounded-full', color)}
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Requirements list */}
      <div className="grid grid-cols-1 gap-1.5">
        {results.map((r, i) => (
          <motion.div
            key={r.label}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-2 text-xs"
          >
            {r.met ? (
              <div className="flex-shrink-0 w-4 h-4 rounded-full bg-green-500/10 flex items-center justify-center">
                <Check className="h-2.5 w-2.5 text-green-500" />
              </div>
            ) : (
              <div className="flex-shrink-0 w-4 h-4 rounded-full bg-red-400/10 flex items-center justify-center">
                <X className="h-2.5 w-2.5 text-red-400" />
              </div>
            )}
            <span className={r.met ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}>
              {r.label}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
