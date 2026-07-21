'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Shield, ArrowLeft, Loader2, CheckCircle2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { OTPInput } from '@/components/auth/otp-input';
import { useAuthStore } from '@/lib/auth-store';

export default function VerifyCodePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const type = searchParams.get('type') || 'email';
  const { verifyEmail, verifyPhone, sendPhoneCode } = useAuthStore();
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (timer <= 0) {
      setCanResend(true);
      return;
    }
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleVerify = useCallback(async () => {
    if (code.length !== 6) return;

    setIsLoading(true);
    setError('');

    try {
      let result;
      if (type === 'email') {
        result = await verifyEmail(code);
      } else {
        result = await verifyPhone(code);
      }

      if (!result.success) {
        setError(result.error || 'Código incorrecto. Inténtalo de nuevo.');
        setIsLoading(false);
        return;
      }

      setIsVerified(true);
      setIsLoading(false);

      setTimeout(() => {
        if (type === 'reset') {
          router.push('/reset-password?token=' + code);
        } else {
          router.push('/login');
        }
      }, 1500);
    } catch {
      setError('Error al verificar código.');
      setIsLoading(false);
    }
  }, [code, router, type, verifyEmail, verifyPhone]);

  useEffect(() => {
    if (code.length === 6 && !isLoading && !isVerified) {
      handleVerify();
    }
  }, [code, isLoading, isVerified, handleVerify]);

  const handleResend = useCallback(async () => {
    setTimer(60);
    setCanResend(false);
    setError('');
    setCode('');
    if (type === 'phone') {
      await sendPhoneCode('');
    }
  }, [type, sendPhoneCode]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isVerified) {
    return (
      <div className="bg-card/60 backdrop-blur-xl border border-border/50 rounded-3xl p-8 shadow-2xl shadow-black/5">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold font-display mb-3">Código verificado</h2>
          <p className="text-muted-foreground text-sm">
            Redirigiendo a la configuración de tu nueva contraseña...
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-card/60 backdrop-blur-xl border border-border/50 rounded-3xl p-8 shadow-2xl shadow-black/5">
      {/* Mobile logo */}
      <div className="lg:hidden flex justify-center mb-6">
        <Link href="/" className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-secondary shadow-lg shadow-primary/25">
          <span className="text-xl font-bold text-white font-display">CA</span>
        </Link>
      </div>

      {/* Icon */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="flex justify-center mb-6"
      >
        <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
          <Shield className="w-8 h-8 text-primary" />
        </div>
      </motion.div>

      {/* Title */}
      <div className="text-center mb-8">
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-bold font-display"
        >
          Verificar código
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-muted-foreground mt-2 text-sm"
        >
          Ingresa el código de 6 dígitos que enviamos a tu{' '}
          <span className="text-foreground font-medium">email</span>
        </motion.p>
      </div>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center"
        >
          {error}
        </motion.div>
      )}

      {/* OTP Input */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex justify-center mb-8"
      >
        <OTPInput
          length={6}
          value={code}
          onChange={setCode}
          disabled={isLoading}
          autoFocus
        />
      </motion.div>

      {/* Loading indicator */}
      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-center gap-2 mb-6 text-sm text-muted-foreground"
        >
          <Loader2 className="w-4 h-4 animate-spin" />
          Verificando código...
        </motion.div>
      )}

      {/* Timer / Resend */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-center mb-6"
      >
        {canResend ? (
          <button
            onClick={handleResend}
            className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 font-medium transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reenviar código
          </button>
        ) : (
          <p className="text-sm text-muted-foreground">
            Reenviar código en{' '}
            <span className="text-foreground font-semibold tabular-nums">
              {formatTime(timer)}
            </span>
          </p>
        )}
      </motion.div>

      {/* Back */}
      <div className="text-center">
        <Link
          href="/forgot-password"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Cambiar método de verificación
        </Link>
      </div>
    </div>
  );
}
