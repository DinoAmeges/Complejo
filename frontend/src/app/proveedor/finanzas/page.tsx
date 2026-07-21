'use client';

import React, { useState } from 'react';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/dashboard/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Wallet,
  Download,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  Banknote,
  Receipt,
  PieChart,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart as RechartsPie,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const monthlyFinance = [
  { month: 'Ene', ingresos: 4000, egresos: 1200, ganancia: 2800 },
  { month: 'Feb', ingresos: 3500, egresos: 1000, ganancia: 2500 },
  { month: 'Mar', ingresos: 5000, egresos: 1500, ganancia: 3500 },
  { month: 'Abr', ingresos: 4500, egresos: 1300, ganancia: 3200 },
  { month: 'May', ingresos: 6000, egresos: 1800, ganancia: 4200 },
  { month: 'Jun', ingresos: 5500, egresos: 1600, ganancia: 3900 },
  { month: 'Jul', ingresos: 7000, egresos: 2000, ganancia: 5000 },
];

const expenseBreakdown = [
  { name: 'Compras Stock', value: 8500, color: '#3b82f6' },
  { name: 'Comisiones', value: 2200, color: '#8b5cf6' },
  { name: 'Operaciones', value: 1500, color: '#f97316' },
  { name: 'Marketing', value: 800, color: '#22c55e' },
];

const recentTransactions = [
  { id: 'TRX-001', type: 'income', description: 'Venta Netflix Premium x5', amount: 75, date: '2026-07-10' },
  { id: 'TRX-002', type: 'expense', description: 'Compra cuentas Disney+', amount: -42, date: '2026-07-10' },
  { id: 'TRX-003', type: 'income', description: 'Venta HBO Max x3', amount: 42, date: '2026-07-09' },
  { id: 'TRX-004', type: 'expense', description: 'Comisión Mercado Pago', amount: -11.70, date: '2026-07-09' },
  { id: 'TRX-005', type: 'income', description: 'Venta Spotify Premium x8', amount: 64, date: '2026-07-08' },
  { id: 'TRX-006', type: 'expense', description: 'Compra cuentas Netflix', amount: -65, date: '2026-07-08' },
];

const accountsReceivable = [
  { client: 'Juan Pérez', amount: 45, dueDate: '2026-07-15', status: 'pending' },
  { client: 'María López', amount: 24, dueDate: '2026-07-12', status: 'overdue' },
  { client: 'Tech Corp', amount: 150, dueDate: '2026-07-20', status: 'pending' },
];

export default function FinanzasPage() {
  const [period, setPeriod] = useState('monthly');

  const totalIncome = monthlyFinance.reduce((sum, m) => sum + m.ingresos, 0);
  const totalExpenses = monthlyFinance.reduce((sum, m) => sum + m.egresos, 0);
  const netProfit = totalIncome - totalExpenses;
  const margin = ((netProfit / totalIncome) * 100).toFixed(1);

  return (
    <AuthGuard allowedRoles={['provider']}>
      <DashboardLayout title="Panel Financiero">
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Ingresos Totales" value={`$${totalIncome.toLocaleString()}`} change={15} icon={TrendingUp} color="text-green-500" bgColor="bg-green-500/10" trend="up" />
            <StatCard title="Egresos Totales" value={`$${totalExpenses.toLocaleString()}`} change={8} icon={TrendingDown} color="text-red-500" bgColor="bg-red-500/10" trend="up" />
            <StatCard title="Ganancia Neta" value={`$${netProfit.toLocaleString()}`} change={18} icon={DollarSign} color="text-blue-500" bgColor="bg-blue-500/10" trend="up" />
            <StatCard title="Margen" value={`${margin}%`} change={3} icon={PieChart} color="text-purple-500" bgColor="bg-purple-500/10" trend="up" />
          </div>

          {/* Period Selector */}
          <div className="flex items-center gap-2">
            {['daily', 'weekly', 'monthly', 'yearly'].map((p) => (
              <Button key={p} variant={period === p ? 'default' : 'outline'} size="sm" onClick={() => setPeriod(p)}>
                {p === 'daily' ? 'Diario' : p === 'weekly' ? 'Semanal' : p === 'monthly' ? 'Mensual' : 'Anual'}
              </Button>
            ))}
            <Button variant="outline" size="sm" className="ml-auto">
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Cash Flow Chart */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Flujo de Caja</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyFinance}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-sm" />
                      <YAxis className="text-sm" />
                      <Tooltip formatter={(value) => [`$${value}`, '']} />
                      <Area type="monotone" dataKey="ingresos" stroke="#22c55e" fill="#22c55e" fillOpacity={0.1} name="Ingresos" />
                      <Area type="monotone" dataKey="egresos" stroke="#ef4444" fill="#ef4444" fillOpacity={0.1} name="Egresos" />
                      <Area type="monotone" dataKey="ganancia" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} name="Ganancia" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Expense Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Desglose de Gastos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPie>
                      <Pie data={expenseBreakdown} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
                        {expenseBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`$${value}`, '']} />
                      <Legend />
                    </RechartsPie>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Comparison */}
            <Card>
              <CardHeader>
                <CardTitle>Ingresos vs Egresos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyFinance}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-sm" />
                      <YAxis className="text-sm" />
                      <Tooltip />
                      <Bar dataKey="ingresos" fill="#22c55e" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="egresos" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Accounts Receivable */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5" />
                  Cuentas por Cobrar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {accountsReceivable.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${item.status === 'overdue' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                        <div>
                          <p className="font-medium text-sm">{item.client}</p>
                          <p className="text-xs text-muted-foreground">Vence: {item.dueDate}</p>
                        </div>
                      </div>
                      <span className="font-bold text-green-500">${item.amount}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Transactions */}
          <Card>
            <CardHeader>
              <CardTitle>Transacciones Recientes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">ID</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Descripción</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Fecha</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Monto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.map((tx) => (
                      <tr key={tx.id} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="py-3 px-4 text-sm font-mono">{tx.id}</td>
                        <td className="py-3 px-4 font-medium">{tx.description}</td>
                        <td className="py-3 px-4 text-sm text-muted-foreground">{tx.date}</td>
                        <td className="py-3 px-4">
                          <span className={`font-bold ${tx.amount >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {tx.amount >= 0 ? '+' : ''}${Math.abs(tx.amount).toFixed(2)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
