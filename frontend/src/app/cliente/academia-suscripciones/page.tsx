'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  GraduationCap, BookOpen, Award, Check, X, ArrowUpRight, ArrowDownRight, PlayCircle,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthGuard } from '@/components/auth-guard';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

interface AcademyTier {
  id: string;
  name: string;
  price: number;
  badge: string;
  badgeColor: string;
  highlighted: boolean;
  features: { text: string; included: boolean }[];
}

const academyTiers: AcademyTier[] = [
  {
    id: 'gratis', name: 'Gratis', price: 0, badge: 'Básico', badgeColor: 'bg-gray-100 text-gray-700', highlighted: false,
    features: [
      { text: 'Acceso solo a cursos gratuitos', included: true },
      { text: 'Contenido básico', included: true },
      { text: 'Certificados', included: false },
      { text: 'Sin anuncios', included: false },
    ],
  },
  {
    id: 'estudiante', name: 'Estudiante', price: 3.50, badge: 'Popular', badgeColor: 'bg-primary text-primary-foreground', highlighted: true,
    features: [
      { text: 'Cursos gratuitos + mixtos', included: true },
      { text: 'Sin anuncios', included: true },
      { text: 'Certificados de completado', included: true },
      { text: 'Progreso guardado', included: true },
    ],
  },
  {
    id: 'premium-academy', name: 'Premium Academy', price: 9.99, badge: 'Máximo valor', badgeColor: 'bg-yellow-500 text-white', highlighted: false,
    features: [
      { text: 'Todos los cursos', included: true },
      { text: 'Mentoría personalizada', included: true },
      { text: 'Soporte VIP', included: true },
      { text: 'Certificados verificados', included: true },
    ],
  },
];

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-96 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export default function ClientAcademySubscriptionsPage() {
  const { data: enrollmentsData, isLoading } = useQuery({
    queryKey: ['academy', 'enrollments', 'my'],
    queryFn: async () => {
      const { data } = await api.get('/academy/enrollments/my');
      return data;
    },
  });

  const enrollments = Array.isArray(enrollmentsData?.data) ? enrollmentsData.data : Array.isArray(enrollmentsData) ? enrollmentsData : [];
  const completedCount = enrollments.filter((c: any) => (c.progress || 0) === 100).length;
  const currentPlan = enrollments[0]?.plan || enrollments[0]?.subscriptionPlan || 'gratis';

  if (isLoading) {
    return (
      <AuthGuard allowedRoles={['client']}>
        <DashboardLayout title="Suscripciones Academia" sidebar="client">
          <LoadingSkeleton />
        </DashboardLayout>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['client']}>
      <DashboardLayout title="Suscripciones Academia" sidebar="client">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard
              title="Plan actual"
              value={currentPlan}
              icon={GraduationCap}
              color="text-primary"
              bgColor="bg-primary/10"
            />
            <StatCard
              title="Cursos completados"
              value={completedCount.toString()}
              icon={Award}
              color="text-green-500"
              bgColor="bg-green-500/10"
            />
            <StatCard
              title="Cursos inscritos"
              value={enrollments.length.toString()}
              icon={PlayCircle}
              color="text-blue-500"
              bgColor="bg-blue-500/10"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {academyTiers.map((tier, index) => (
              <motion.div
                key={tier.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card
                  className={`relative h-full ${
                    tier.highlighted ? 'border-primary shadow-lg ring-2 ring-primary/20' : ''
                  } ${currentPlan === tier.id ? 'border-green-500' : ''}`}
                >
                  {currentPlan === tier.id && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-green-500 text-white text-xs font-medium px-3 py-1 rounded-full">
                        Plan Actual
                      </span>
                    </div>
                  )}
                  <CardHeader className="text-center pb-2">
                    <div className="flex justify-center mb-2">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${tier.badgeColor}`}>
                        {tier.badge}
                      </span>
                    </div>
                    <CardTitle className="text-2xl">{tier.name}</CardTitle>
                    <div className="mt-2">
                      <span className="text-4xl font-bold">
                        {tier.price === 0 ? 'Gratis' : `$${tier.price}`}
                      </span>
                      {tier.price > 0 && <span className="text-muted-foreground">/mes</span>}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-3">
                      {tier.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2">
                          {feature.included ? (
                            <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                          ) : (
                            <X className="h-5 w-5 text-muted-foreground/50 shrink-0 mt-0.5" />
                          )}
                          <span className={`text-sm ${feature.included ? '' : 'text-muted-foreground'}`}>
                            {feature.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-4">
                      {currentPlan === tier.id ? (
                        <Button variant="outline" className="w-full" disabled>
                          <Check className="h-4 w-4 mr-2" />
                          Tu Plan Actual
                        </Button>
                      ) : tier.price === 0 ? (
                        <Button variant="outline" className="w-full">
                          <ArrowDownRight className="h-4 w-4 mr-2" />
                          Degradar a Gratis
                        </Button>
                      ) : tier.price > (academyTiers.find((t) => t.id === currentPlan)?.price ?? 0) ? (
                        <Button className="w-full">
                          <ArrowUpRight className="h-4 w-4 mr-2" />
                          Mejorar a {tier.name}
                        </Button>
                      ) : (
                        <Button variant="outline" className="w-full">
                          <ArrowDownRight className="h-4 w-4 mr-2" />
                          Degradar a {tier.name}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
