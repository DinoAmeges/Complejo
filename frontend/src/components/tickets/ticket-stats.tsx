'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  Headphones,
  Clock,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Users,
  Timer,
  Star,
  BarChart3,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const statsData = {
  overview: [
    { label: 'Total tickets', value: 156, change: +12, trend: 'up', icon: Headphones, color: 'text-blue-600', bg: 'bg-blue-500/10' },
    { label: 'Abiertos', value: 23, change: -8, trend: 'down', icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-500/10' },
    { label: 'En progreso', value: 18, change: +3, trend: 'up', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-500/10' },
    { label: 'Resueltos hoy', value: 12, change: +25, trend: 'up', icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
  ],
  performance: [
    { label: 'Tiempo prom. respuesta', value: '2.4h', change: -15, trend: 'down', icon: Timer, color: 'text-violet-600', bg: 'bg-violet-500/10' },
    { label: 'Tiempo prom. resolución', value: '8.2h', change: -10, trend: 'down', icon: Timer, color: 'text-violet-600', bg: 'bg-violet-500/10' },
    { label: 'Satisfacción cliente', value: '4.6/5', change: +5, trend: 'up', icon: Star, color: 'text-amber-600', bg: 'bg-amber-500/10' },
    { label: 'Tasa de resolución', value: '94%', change: +3, trend: 'up', icon: BarChart3, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
  ],
  agents: [
    { name: 'Pedro Álvarez', tickets: 8, resolved: 5, avgTime: '1.8h', rating: 4.8, avatar: 'PA' },
    { name: 'Ana Torres', tickets: 6, resolved: 4, avgTime: '2.1h', rating: 4.7, avatar: 'AT' },
    { name: 'Valentina Díaz', tickets: 5, resolved: 3, avgTime: '2.5h', rating: 4.5, avatar: 'VD' },
    { name: 'Carlos Ruiz', tickets: 4, resolved: 2, avgTime: '3.0h', rating: 4.3, avatar: 'CR' },
  ],
  categories: [
    { name: 'Acceso', count: 45, percentage: 29 },
    { name: 'Facturación', count: 38, percentage: 24 },
    { name: 'Streaming', count: 32, percentage: 21 },
    { name: 'Pagos', count: 25, percentage: 16 },
    { name: 'Academia', count: 16, percentage: 10 },
  ],
  hourlyDistribution: [
    { hour: '08:00', count: 5 },
    { hour: '09:00', count: 12 },
    { hour: '10:00', count: 18 },
    { hour: '11:00', count: 15 },
    { hour: '12:00', count: 8 },
    { hour: '13:00', count: 6 },
    { hour: '14:00', count: 10 },
    { hour: '15:00', count: 14 },
    { hour: '16:00', count: 11 },
    { hour: '17:00', count: 7 },
  ],
};

export function TicketStats() {
  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsData.overview.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  <div className="flex items-center mt-1">
                    {stat.trend === 'up' ? (
                      <TrendingUp className="h-3.5 w-3.5 text-emerald-500 mr-1" />
                    ) : (
                      <TrendingDown className="h-3.5 w-3.5 text-emerald-500 mr-1" />
                    )}
                    <span className="text-xs text-emerald-500 font-medium">
                      {stat.change > 0 ? '+' : ''}{stat.change}%
                    </span>
                    <span className="text-xs text-muted-foreground ml-1">vs ayer</span>
                  </div>
                </div>
                <div className={cn('p-2.5 rounded-xl', stat.bg)}>
                  <stat.icon className={cn('h-5 w-5', stat.color)} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Performance Metrics */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Métricas de rendimiento</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {statsData.performance.map((stat) => (
              <div key={stat.label} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn('p-2 rounded-lg', stat.bg)}>
                    <stat.icon className={cn('h-4 w-4', stat.color)} />
                  </div>
                  <span className="text-sm">{stat.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{stat.value}</span>
                  <Badge
                    variant={stat.trend === 'up' && stat.label.includes('Satisfacción') ? 'success' : stat.trend === 'down' ? 'success' : 'warning'}
                    className="text-[10px]"
                  >
                    {stat.change > 0 ? '+' : ''}{stat.change}%
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Categories Distribution */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Tickets por categoría</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {statsData.categories.map((cat) => (
              <div key={cat.name} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm">{cat.name}</span>
                  <span className="text-sm text-muted-foreground">{cat.count} ({cat.percentage}%)</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${cat.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Agent Performance */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Users className="h-4 w-4" />
              Rendimiento por agente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {statsData.agents.map((agent) => (
                <div key={agent.name} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                      {agent.avatar}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{agent.name}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{agent.tickets} tickets</span>
                      <span>·</span>
                      <span className="text-emerald-500">{agent.resolved} resueltos</span>
                      <span>·</span>
                      <span>{agent.avgTime} prom.</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-sm font-medium">{agent.rating}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Hourly Distribution */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Distribución horaria</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-1 h-40">
              {statsData.hourlyDistribution.map((item) => {
                const maxCount = Math.max(...statsData.hourlyDistribution.map((d) => d.count));
                const height = (item.count / maxCount) * 100;
                return (
                  <div key={item.hour} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-[10px] text-muted-foreground">{item.count}</span>
                    <div
                      className="w-full bg-primary/20 rounded-t-sm transition-all duration-500 hover:bg-primary/40"
                      style={{ height: `${height}%` }}
                    />
                    <span className="text-[9px] text-muted-foreground">{item.hour.slice(0, 2)}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between mt-2 text-[10px] text-muted-foreground">
              <span>08:00</span>
              <span>12:00</span>
              <span>17:00</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
