'use client';

import React from 'react';
import { motion } from 'framer-motion';

const dotGrid = {
  backgroundImage:
    'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)',
  backgroundSize: '32px 32px',
};

const floatingOrb = {
  animate: {
    y: [0, -20, 0],
    x: [0, 10, 0],
    scale: [1, 1.1, 1],
    transition: { duration: 8, repeat: Infinity, ease: 'easeInOut' },
  },
};

interface AuthBackgroundProps {
  variant?: 'login' | 'register' | 'forgot' | 'otp' | 'reset';
}

export function AuthBackground({ variant = 'login' }: AuthBackgroundProps) {
  const gradientMap: Record<string, string> = {
    login: 'from-primary-900 via-primary-800 to-secondary-900',
    register: 'from-primary via-primary/80 to-secondary',
    forgot: 'from-secondary-900 via-primary-800 to-primary-900',
    otp: 'from-primary-800 via-secondary-900 to-primary-900',
    reset: 'from-secondary-800 via-primary-900 to-secondary-900',
  };

  return (
    <div className={`absolute inset-0 bg-gradient-to-br ${gradientMap[variant]} overflow-hidden`}>
      {/* Dot grid pattern */}
      <div className="absolute inset-0" style={dotGrid} />

      {/* Large mesh gradient blobs */}
      <div className="absolute top-[-15%] left-[-10%] w-[500px] h-[500px] bg-primary-500/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[400px] h-[400px] bg-secondary-500/15 rounded-full blur-[100px]" />
      <div className="absolute top-[35%] left-[25%] w-[300px] h-[300px] bg-accent-500/10 rounded-full blur-[80px]" />

      {/* Floating orbs */}
      <motion.div {...floatingOrb} className="absolute top-[10%] left-[5%] w-32 h-32 rounded-full bg-white/[0.04] backdrop-blur-sm border border-white/[0.05]" />
      <motion.div
        {...floatingOrb}
        style={{ animationDelay: '3s' }}
        className="absolute bottom-[15%] right-[8%] w-24 h-24 rounded-2xl bg-accent-400/10 backdrop-blur-sm border border-accent-400/8 rotate-12"
      />
      <motion.div
        {...floatingOrb}
        style={{ animationDelay: '5s' }}
        className="absolute top-[50%] right-[20%] w-20 h-20 rounded-xl bg-secondary-400/10 backdrop-blur-sm border border-secondary-400/8 rotate-45"
      />
      <motion.div
        {...floatingOrb}
        style={{ animationDelay: '2s' }}
        className="absolute top-[5%] right-[30%] w-16 h-16 rounded-full bg-primary-400/8 backdrop-blur-sm border border-primary-400/6"
      />
      <motion.div
        {...floatingOrb}
        style={{ animationDelay: '4s' }}
        className="absolute bottom-[5%] left-[35%] w-28 h-28 rounded-3xl bg-accent-400/6 backdrop-blur-sm border border-accent-400/5 rotate-[-20deg]"
      />

      {/* Subtle mesh lines */}
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute top-0 left-1/4 w-px h-full bg-white" />
        <div className="absolute top-0 left-1/2 w-px h-full bg-white" />
        <div className="absolute top-0 left-3/4 w-px h-full bg-white" />
        <div className="absolute top-1/4 left-0 w-full h-px bg-white" />
        <div className="absolute top-1/2 left-0 w-full h-px bg-white" />
        <div className="absolute top-3/4 left-0 w-full h-px bg-white" />
      </div>
    </div>
  );
}
