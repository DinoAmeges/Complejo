'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Shield,
  Zap,
  Globe,
  Activity,
  Users,
  Clock,
  Calendar,
  CreditCard,
  BarChart3,
  Star,
  Wifi,
  Lock,
  TrendingUp,
  ChevronRight,
} from 'lucide-react';

const floatingShape = {
  animate: {
    y: [0, -14, 0],
    rotate: [0, 6, -6, 0],
    transition: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
  },
};

const pulseGlow = {
  animate: {
    scale: [1, 1.2, 1],
    opacity: [0.3, 0.6, 0.3],
    transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
  },
};

const orbit = {
  animate: {
    rotate: 360,
    transition: { duration: 30, repeat: Infinity, ease: 'linear' },
  },
};

const testimonials = [
  { name: 'Martín G.', role: 'Dueño de complejo', text: 'Triplicamos nuestras reservas en 3 meses', rating: 5 },
  { name: 'Laura P.', role: 'Administradora', text: 'La mejor inversión para nuestro club', rating: 5 },
  { name: 'Carlos R.', role: 'Director deportivo', text: 'Todo automatizado, sin estrés', rating: 5 },
];

const features = [
  { icon: Calendar, label: 'Reservas' },
  { icon: CreditCard, label: 'Pagos' },
  { icon: BarChart3, label: 'Analytics' },
  { icon: Users, label: 'Clientes' },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left: Branding Panel */}
      <div className="relative lg:w-[55%] overflow-hidden flex items-center justify-center p-8 lg:p-16 min-h-[40vh] lg:min-h-screen">
        {/* Deep gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a0e27] via-[#111638] to-[#0d1133]" />

        {/* Animated gradient orbs */}
        <motion.div
          animate={{
            x: [0, 50, -30, 0],
            y: [0, -40, 20, 0],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[-20%] left-[-15%] w-[600px] h-[600px] bg-primary-600/30 rounded-full blur-[150px]"
        />
        <motion.div
          animate={{
            x: [0, -40, 30, 0],
            y: [0, 30, -50, 0],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-[-20%] right-[-15%] w-[500px] h-[500px] bg-secondary-600/25 rounded-full blur-[130px]"
        />
        <motion.div
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -20, 40, 0],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[30%] left-[40%] w-[350px] h-[350px] bg-accent-500/15 rounded-full blur-[100px]"
        />

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />

        {/* Dot grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* Floating orbit ring */}
        <motion.div
          {...orbit}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border border-white/[0.04] rounded-full"
        />
        <motion.div
          {...orbit}
          style={{ animationDirection: 'reverse', animationDuration: '40s' }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] border border-white/[0.03] rounded-full"
        />

        {/* Orbit dots */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px]"
        >
          <div className="absolute top-0 left-1/2 w-2 h-2 -translate-x-1/2 -translate-y-1/2 bg-accent-400 rounded-full shadow-[0_0_15px_rgba(34,211,238,0.5)]" />
          <div className="absolute bottom-0 left-1/2 w-1.5 h-1.5 -translate-x-1/2 translate-y-1/2 bg-secondary-400 rounded-full shadow-[0_0_12px_rgba(167,139,250,0.5)]" />
          <div className="absolute top-1/2 left-0 w-1 h-1 -translate-x-1/2 -translate-y-1/2 bg-primary-400 rounded-full shadow-[0_0_10px_rgba(96,165,250,0.5)]" />
        </motion.div>

        {/* Floating shapes with glassmorphism */}
        <motion.div {...floatingShape} className="absolute top-[10%] left-[8%] w-28 h-28 rounded-3xl bg-white/[0.04] backdrop-blur-md border border-white/[0.06] rotate-12 shadow-2xl">
          <div className="absolute inset-2 rounded-2xl bg-gradient-to-br from-white/[0.06] to-transparent" />
        </motion.div>
        <motion.div
          {...floatingShape}
          style={{ animationDelay: '2s' }}
          className="absolute bottom-[15%] right-[10%] w-24 h-24 rounded-full bg-gradient-to-br from-accent-400/15 to-accent-600/5 backdrop-blur-md border border-accent-400/10 shadow-2xl"
        />
        <motion.div
          {...floatingShape}
          style={{ animationDelay: '4s' }}
          className="absolute top-[55%] left-[15%] w-20 h-20 rounded-2xl bg-gradient-to-br from-secondary-400/15 to-secondary-600/5 backdrop-blur-md border border-secondary-400/10 rotate-45 shadow-2xl"
        />
        <motion.div
          {...floatingShape}
          style={{ animationDelay: '1s' }}
          className="absolute top-[5%] right-[20%] w-16 h-16 rounded-full bg-gradient-to-br from-primary-400/12 to-primary-600/5 backdrop-blur-md border border-primary-400/10 shadow-2xl"
        />
        <motion.div
          {...floatingShape}
          style={{ animationDelay: '3s' }}
          className="absolute bottom-[8%] left-[35%] w-32 h-32 rounded-[2rem] bg-gradient-to-br from-accent-400/8 to-secondary-400/5 backdrop-blur-md border border-accent-400/5 rotate-[-15deg] shadow-2xl"
        />

        {/* Glowing orbs */}
        <motion.div {...pulseGlow} className="absolute top-[20%] right-[30%] w-3 h-3 bg-accent-400 rounded-full" />
        <motion.div {...pulseGlow} style={{ animationDelay: '1.5s' }} className="absolute bottom-[30%] left-[25%] w-2 h-2 bg-secondary-400 rounded-full" />
        <motion.div {...pulseGlow} style={{ animationDelay: '3s' }} className="absolute top-[65%] right-[15%] w-2.5 h-2.5 bg-primary-400 rounded-full" />

        {/* Content */}
        <div className="relative z-10 max-w-lg text-center lg:text-left">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.08] backdrop-blur-md border border-white/[0.1] text-white/80 text-sm mb-8 shadow-lg"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
            </span>
            Plataforma de Gestión Deportiva
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl lg:text-6xl font-bold text-white leading-[1.1] mb-6 font-display"
          >
            Gestiona tu
            <span className="block mt-1">
              <span className="bg-gradient-to-r from-accent-300 via-primary-300 to-secondary-300 bg-clip-text text-transparent">
                complejo deportivo
              </span>
            </span>
            <span className="block mt-1 text-white/90">como un profesional</span>
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-white/50 text-base lg:text-lg mb-10 max-w-md mx-auto lg:mx-0 leading-relaxed"
          >
            Reservas automatizadas, pagos en línea, reportes en tiempo real y mucho más.
            Todo lo que necesitas en una sola plataforma.
          </motion.p>

          {/* Feature pills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap gap-3 mb-10 justify-center lg:justify-start"
          >
            {features.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + i * 0.1, duration: 0.4 }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] backdrop-blur-sm border border-white/[0.08] text-white/70 text-sm hover:bg-white/[0.1] transition-colors cursor-default"
              >
                <item.icon className="w-4 h-4 text-accent-300" />
                {item.label}
              </motion.div>
            ))}
          </motion.div>

          {/* Mock dashboard card */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="relative mb-10"
          >
            <div className="bg-white/[0.06] backdrop-blur-xl border border-white/[0.1] rounded-2xl p-5 shadow-2xl">
              {/* Mock header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center">
                    <BarChart3 className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">Dashboard</p>
                    <p className="text-white/40 text-xs">Resumen de hoy</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-green-400 text-xs font-medium">
                  <TrendingUp className="w-3 h-3" />
                  +24%
                </div>
              </div>

              {/* Mock stats row */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Reservas', value: '128', change: '+12%', color: 'from-blue-400 to-blue-600' },
                  { label: 'Ingresos', value: '$4.2M', change: '+18%', color: 'from-green-400 to-green-600' },
                  { label: 'Activos', value: '89', change: '+5%', color: 'from-purple-400 to-purple-600' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white/[0.04] rounded-xl p-3 border border-white/[0.05]">
                    <p className="text-white/40 text-xs mb-1">{stat.label}</p>
                    <div className="flex items-end justify-between">
                      <p className="text-white text-lg font-bold">{stat.value}</p>
                      <span className="text-green-400 text-[10px] font-medium">{stat.change}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Mock mini chart */}
              <div className="mt-4 flex items-end gap-1 h-12">
                {[40, 65, 45, 80, 55, 90, 70, 95, 60, 85, 75, 100].map((h, i) => (
                  <motion.div
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ delay: 0.8 + i * 0.05, duration: 0.4 }}
                    className="flex-1 rounded-sm bg-gradient-to-t from-primary-500/40 to-accent-400/60"
                  />
                ))}
              </div>
            </div>

            {/* Floating notification badge */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.2, duration: 0.5 }}
              className="absolute -top-4 -right-4 bg-white/10 backdrop-blur-xl border border-white/10 rounded-xl px-3 py-2 shadow-xl"
            >
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-green-400" />
                </div>
                <div>
                  <p className="text-white text-xs font-medium">Nueva reserva</p>
                  <p className="text-white/40 text-[10px]">Cancha 3 - 18:00</p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Testimonial */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="flex items-start gap-4"
          >
            <div className="flex -space-x-2">
              {['MG', 'LP', 'CR'].map((initials, i) => (
                <div
                  key={i}
                  className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white text-xs font-bold border-2 border-[#111638]"
                >
                  {initials}
                </div>
              ))}
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1 mb-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-white/60 text-sm italic">&ldquo;{testimonials[0].text}&rdquo;</p>
              <p className="text-white/40 text-xs mt-1">
                <span className="text-white/60 font-medium">{testimonials[0].name}</span> · {testimonials[0].role}
              </p>
            </div>
          </motion.div>

          {/* Trust badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.6 }}
            className="mt-8 flex items-center gap-6 justify-center lg:justify-start"
          >
            {[
              { icon: Shield, text: 'Encriptación SSL' },
              { icon: Lock, text: 'Datos seguros' },
              { icon: Wifi, text: '99.9% Uptime' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-1.5 text-white/30 text-xs">
                <item.icon className="w-3.5 h-3.5" />
                <span>{item.text}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Right: Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-16 bg-background relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/5 rounded-full blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full max-w-md relative z-10"
        >
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <Link href="/" className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-secondary shadow-lg shadow-primary/25 mx-auto">
              <span className="text-2xl font-bold text-white font-display">CA</span>
            </Link>
          </div>

          {children}
        </motion.div>
      </div>
    </div>
  );
}
