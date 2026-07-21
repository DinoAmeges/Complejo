'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Mail, Phone, ArrowLeft, Loader2, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/lib/auth-store';

type Method = 'email' | 'phone';

export default function ForgotPasswordPage() {
  const [method, setMethod] = useState<Method>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const { forgotPassword, sendPhoneCode } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (method === 'email') {
        if (!email) {
          setError('Ingresa tu correo electrónico');
          setIsLoading(false);
          return;
        }
        const result = await forgotPassword(email);
        if (!result.success) {
          setError(result.error || 'Error al enviar correo');
          setIsLoading(false);
          return;
        }
      } else {
        if (!phone) {
          setError('Ingresa tu número de teléfono');
          setIsLoading(false);
          return;
        }
        const result = await sendPhoneCode(phone);
        if (!result.success) {
          setError(result.error || 'Error al enviar código');
          setIsLoading(false);
          return;
        }
      }
      setIsSuccess(true);
    } catch {
      setError('Error inesperado. Intenta de nuevo.');
    }
    setIsLoading(false);
  };

  if (isSuccess) {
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
          <h2 className="text-2xl font-bold font-display mb-3">Código enviado</h2>
          <p className="text-muted-foreground text-sm mb-2">
            Hemos enviado un código de verificación a tu{' '}
            {method === 'email' ? 'correo electrónico' : 'teléfono'}.
          </p>
          <p className="text-muted-foreground text-xs mb-8">
            {method === 'email'
              ? 'Revisa tu bandeja de entrada y la carpeta de spam.'
              : 'Revisa los mensajes de tu teléfono.'}
          </p>

          <Link href="/verify-code">
            <Button className="w-full h-12 text-base font-semibold rounded-xl bg-gradient-to-r from-primary to-secondary">
              Ingresar código
            </Button>
          </Link>

          <button
            onClick={() => {
              setIsSuccess(false);
              setEmail('');
              setPhone('');
            }}
            className="mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Usar otro método
          </button>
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

      {/* Title */}
      <div className="text-center mb-8">
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-bold font-display"
        >
          Recuperar contraseña
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-muted-foreground mt-2 text-sm"
        >
          Selecciona cómo quieres recibir el código de verificación
        </motion.p>
      </div>

      {/* Method Toggle */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="flex gap-2 p-1 bg-muted/50 rounded-xl mb-6"
      >
        <button
          type="button"
          onClick={() => setMethod('email')}
          className={`flex-1 flex items-center justify-center gap-2 h-10 rounded-lg text-sm font-medium transition-all duration-200 ${
            method === 'email'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Mail className="w-4 h-4" />
          Email
        </button>
        <button
          type="button"
          onClick={() => setMethod('phone')}
          className={`flex-1 flex items-center justify-center gap-2 h-10 rounded-lg text-sm font-medium transition-all duration-200 ${
            method === 'phone'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Phone className="w-4 h-4" />
          Teléfono
        </button>
      </motion.div>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-3"
        >
          <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </motion.div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {method === 'email' ? (
          <motion.div
            key="email"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-2"
          >
            <Label htmlFor="email" className="text-sm font-medium">
              Correo electrónico
            </Label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="tu@email.com"
                className="pl-11 h-12 bg-background/50 border-border/60 focus:border-primary rounded-xl"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                required
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="phone"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-2"
          >
            <Label htmlFor="phone" className="text-sm font-medium">
              Número de teléfono
            </Label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="phone"
                type="tel"
                placeholder="+54 11 1234-5678"
                className="pl-11 h-12 bg-background/50 border-border/60 focus:border-primary rounded-xl"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setError('');
                }}
                required
              />
            </div>
          </motion.div>
        )}

        <Button
          type="submit"
          className="w-full h-12 text-base font-semibold rounded-xl bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-lg shadow-primary/20 transition-all"
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          ) : (
            <Send className="mr-2 h-5 w-5" />
          )}
          {isLoading ? 'Enviando código...' : 'Enviar código de verificación'}
        </Button>
      </form>

      {/* Back to login */}
      <div className="mt-6 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al inicio de sesión
        </Link>
      </div>
    </div>
  );
}
