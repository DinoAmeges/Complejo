'use client';

import React from 'react';
import Link from 'next/link';
import { useSubscriptionStore } from '@/lib/subscription-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock } from 'lucide-react';

interface FeatureGuardProps {
  feature: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function FeatureGuard({ feature, children, fallback }: FeatureGuardProps) {
  const hasFeature = useSubscriptionStore((state) => state.hasFeature);
  const currentPlan = useSubscriptionStore((state) => state.currentPlan);

  if (hasFeature(feature)) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <Card className="border-dashed border-2 border-muted-foreground/25">
      <CardHeader className="text-center pb-4">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <Lock className="h-6 w-6 text-muted-foreground" />
        </div>
        <CardTitle className="text-lg">Función no disponible</CardTitle>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <p className="text-sm text-muted-foreground">
          La función <span className="font-semibold text-foreground">{feature}</span> no está
          disponible en tu plan actual.
        </p>
        <div className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-medium">
          Plan actual: {currentPlan.name}
        </div>
        <div>
          <Button asChild>
            <Link href="/cliente/suscripciones">Mejorar plan</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
