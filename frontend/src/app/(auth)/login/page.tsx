'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Loader2,
  AlertCircle,
  ChevronRight,
  Phone,
  Send,
  KeyRound,
  CheckCircle2,
  ArrowLeft,
  Timer,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/lib/auth-store';
import { SocialButton } from '@/components/auth/social-button';

type LoginMode = 'email' | 'phone';
type PhoneStep = 'phone' | 'otp';

const COUNTRY_CODES = [
  { code: '+54', country: 'AR', label: 'Argentina' },
  { code: '+56', country: 'CL', label: 'Chile' },
  { code: '+57', country: 'CO', label: 'Colombia' },
  { code: '+52', country: 'MX', label: 'México' },
  { code: '+51', country: 'PE', label: 'Perú' },
  { code: '+1', country: 'US', label: 'USA' },
];

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(pw: string): { valid: boolean; message: string } {
  if (pw.length < 8) return { valid: false, message: 'Mínimo 8 caracteres' };
  if (!/[A-Z]/.test(pw)) return { valid: false, message: 'Al menos una mayúscula' };
  if (!/[0-9]/.test(pw)) return { valid: false, message: 'Al menos un número' };
  return { valid: true, message: '' };
}

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 4) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  return `${digits.slice(0, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}`;
}

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();

  const [mode, setMode] = useState<LoginMode>('email');
  const [phoneStep, setPhoneStep] = useState<PhoneStep>('phone');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);

  const [countryCode, setCountryCode] = useState('+54');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [otpVerified, setOtpVerified] = useState(false);

  const [socialLoading, setSocialLoading] = useState<string | null>(null);

  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);

  useEffect(() => {
    const state = useAuthStore.getState();
    if (state.isAuthenticated && state.user) {
      router.replace(state.getRedirectPath());
    }
  }, [router]);

  useEffect(() => {
    if (otpCountdown <= 0) return;
    const timer = setTimeout(() => setOtpCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [otpCountdown]);

  const emailValid = useMemo(() => validateEmail(email), [email]);
  const passwordValidation = useMemo(() => validatePassword(password), [password]);

  const remainingAttempts = Math.max(0, 5 - failedAttempts);

  const handleEmailSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      if (!emailValid || !passwordValidation.valid) {
        setEmailTouched(true);
        setPasswordTouched(true);
        return;
      }
      setIsLoading(true);
      const result = await login(email, password);
      if (result.success) {
        const redirectPath = useAuthStore.getState().getRedirectPath();
        router.push(redirectPath);
      } else {
        setFailedAttempts((prev) => prev + 1);
        setError(result.error || 'Credenciales incorrectas');
      }
      setIsLoading(false);
    },
    [email, password, emailValid, passwordValidation.valid, login, router]
  );

  const handleSendOtp = useCallback(() => {
    setOtpLoading(true);
    setTimeout(() => {
      setOtpSent(true);
      setOtpLoading(false);
      setOtpCountdown(60);
    }, 1500);
  }, []);

  const handleOtpChange = useCallback((index: number, value: string) => {
    if (value.length > 1) value = value.slice(-1);
    if (value && !/^\d$/.test(value)) return;
    setOtp((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
    if (value && index < 5) {
      const next = document.getElementById(`otp-${index + 1}`);
      next?.focus();
    }
  }, []);

  const handleOtpKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent) => {
      if (e.key === 'Backspace' && !otp[index] && index > 0) {
        const prev = document.getElementById(`otp-${index - 1}`);
        prev?.focus();
      }
    },
    [otp]
  );

  const handleOtpSubmit = useCallback(() => {
    setOtpLoading(true);
    setTimeout(() => {
      setOtpVerified(true);
      setOtpLoading(false);
      setTimeout(() => {
        const redirectPath = useAuthStore.getState().getRedirectPath();
        router.push(redirectPath);
      }, 800);
    }, 1200);
  }, [router]);

  const switchToPhone = useCallback(() => {
    setMode('phone');
    setPhoneStep('phone');
    setOtpSent(false);
    setOtp(['', '', '', '', '', '']);
    setPhone('');
    setError('');
  }, []);

  const switchToEmail = useCallback(() => {
    setMode('email');
    setError('');
  }, []);

  const handleSocialLogin = useCallback((provider: string) => {
    setSocialLoading(provider);
    setTimeout(() => setSocialLoading(null), 2000);
  }, []);

  const otpValue = otp.join('');

  return (
    <div className="bg-card/60 backdrop-blur-xl border border-border/50 rounded-3xl p-8 shadow-2xl shadow-black/5">
      {/* Logo */}
      <div className="flex justify-center mb-6">
        <Link
          href="/"
          className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-secondary shadow-lg shadow-primary/25"
        >
          <span className="text-2xl font-bold text-white font-display">CA</span>
        </Link>
      </div>

      {/* Title */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold font-display">
          {mode === 'phone' && phoneStep === 'otp' ? 'Verificar código' : 'Bienvenido de vuelta'}
        </h2>
        <p className="text-muted-foreground mt-2 text-sm">
          {mode === 'email'
            ? 'Ingresa tus credenciales para acceder a tu panel'
            : phoneStep === 'phone'
            ? 'Ingresa tu número para recibir un código de acceso'
            : `Código enviado a ${countryCode} ${formatPhone(phone)}`}
        </p>
      </div>

      {/* Error */}
      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            key="error"
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-3">
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">{error}</p>
                {failedAttempts >= 3 && (
                  <p className="text-destructive/70 text-xs mt-1">
                    Intentos restantes: {remainingAttempts}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Email Form */}
      <AnimatePresence mode="wait">
        {mode === 'email' && (
          <motion.form
            key="email-form"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            onSubmit={handleEmailSubmit}
            className="space-y-5"
          >
            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Correo electrónico
              </Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="tu@email.com"
                  className={`pl-11 h-12 bg-background/50 rounded-xl transition-colors ${
                    emailTouched && email && !emailValid
                      ? 'border-destructive/60 focus:border-destructive'
                      : 'border-border/60 focus:border-primary'
                  }`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setEmailTouched(true)}
                  required
                />
                {emailTouched && email && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2"
                  >
                    {emailValid ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-destructive" />
                    )}
                  </motion.div>
                )}
              </div>
              {emailTouched && email && !emailValid && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs text-destructive"
                >
                  Ingresa un correo electrónico válido
                </motion.p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">
                Contraseña
              </Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className={`pl-11 pr-11 h-12 bg-background/50 rounded-xl transition-colors ${
                    passwordTouched && password && !passwordValidation.valid
                      ? 'border-destructive/60 focus:border-destructive'
                      : 'border-border/60 focus:border-primary'
                  }`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setPasswordTouched(true)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {passwordTouched && password && !passwordValidation.valid && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs text-destructive"
                >
                  {passwordValidation.message}
                </motion.p>
              )}
            </div>

            {/* Remember + Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2.5 cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="peer sr-only"
                  />
                  <div className="w-4 h-4 rounded border border-border/60 bg-background/50 peer-checked:bg-primary peer-checked:border-primary transition-all flex items-center justify-center">
                    {rememberMe && (
                      <svg
                        className="w-2.5 h-2.5 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={3}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </div>
                <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                  Recordarme
                </span>
              </label>
              <Link
                href="/forgot-password"
                className="text-sm text-primary hover:text-primary/80 font-medium transition-colors"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold rounded-xl bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-lg shadow-primary/20 transition-all"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <LogIn className="mr-2 h-5 w-5" />
              )}
              {isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </Button>

            {/* Phone toggle */}
            <div className="text-center">
              <button
                type="button"
                onClick={switchToPhone}
                className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" />
                Iniciar con teléfono
              </button>
            </div>
          </motion.form>
        )}

        {/* Phone Form */}
        {mode === 'phone' && phoneStep === 'phone' && (
          <motion.form
            key="phone-form"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (phone.replace(/\D/g, '').length >= 8) handleSendOtp();
            }}
            className="space-y-5"
          >
            {/* Phone Input */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Número de teléfono</Label>
              <div className="flex gap-2">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="h-12 px-3 rounded-xl border border-border/60 bg-background/50 text-sm focus:border-primary focus:outline-none transition-colors min-w-[90px]"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.country} {c.code}
                    </option>
                  ))}
                </select>
                <div className="relative flex-1">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="tel"
                    placeholder="1234-567-890"
                    className="pl-11 h-12 bg-background/50 border-border/60 focus:border-primary rounded-xl"
                    value={formatPhone(phone)}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Send Code */}
            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold rounded-xl bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-lg shadow-primary/20 transition-all"
              disabled={otpLoading || phone.replace(/\D/g, '').length < 8}
            >
              {otpLoading ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <Send className="mr-2 h-5 w-5" />
              )}
              {otpLoading ? 'Enviando código...' : 'Enviar código'}
            </Button>

            {/* Back to email */}
            <div className="text-center">
              <button
                type="button"
                onClick={switchToEmail}
                className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Iniciar con email
              </button>
            </div>
          </motion.form>
        )}

        {/* OTP Form */}
        {mode === 'phone' && phoneStep === 'otp' && (
          <motion.div
            key="otp-form"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* OTP Input */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-center block">
                Ingresa el código de 6 dígitos
              </Label>
              <div className="flex justify-center gap-2.5">
                {otp.map((digit, i) => (
                  <Input
                    key={i}
                    id={`otp-${i}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    className={`w-12 h-14 text-center text-xl font-bold rounded-xl bg-background/50 border-border/60 focus:border-primary transition-all ${
                      digit ? 'border-primary/50 bg-primary/5' : ''
                    } ${otpVerified ? 'border-emerald-500 bg-emerald-500/5' : ''}`}
                    value={digit}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    autoFocus={i === 0}
                  />
                ))}
              </div>
              {otpVerified && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-center gap-2 text-sm text-emerald-600"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Código verificado correctamente
                </motion.div>
              )}
            </div>

            {/* Verify */}
            <Button
              className="w-full h-12 text-base font-semibold rounded-xl bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-lg shadow-primary/20 transition-all"
              disabled={otpValue.length !== 6 || otpVerified}
              onClick={handleOtpSubmit}
            >
              {otpLoading ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <KeyRound className="mr-2 h-5 w-5" />
              )}
              {otpLoading ? 'Verificando...' : 'Verificar código'}
            </Button>

            {/* Resend */}
            <div className="text-center">
              {otpCountdown > 0 ? (
                <p className="text-sm text-muted-foreground inline-flex items-center gap-1.5">
                  <Timer className="w-3.5 h-3.5" />
                  Reenviar código en {otpCountdown}s
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="text-sm text-primary hover:text-primary/80 font-medium transition-colors"
                >
                  Reenviar código
                </button>
              )}
            </div>

            {/* Back */}
            <div className="text-center">
              <button
                type="button"
                onClick={() => setPhoneStep('phone')}
                className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Cambiar número
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Divider */}
      {mode === 'email' && (
        <>
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border/50" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 bg-card/60 text-muted-foreground">o continúa con</span>
            </div>
          </div>

          {/* Social Login */}
          <div className="grid grid-cols-2 gap-3">
            <SocialButton
              provider="google"
              loading={socialLoading === 'google'}
              disabled={socialLoading !== null}
              onClick={() => handleSocialLogin('google')}
            />
            <SocialButton
              provider="github"
              loading={socialLoading === 'github'}
              disabled={socialLoading !== null}
              onClick={() => handleSocialLogin('github')}
            />
          </div>
        </>
      )}

      {/* Register Link */}
      <p className="text-center mt-6 text-sm text-muted-foreground">
        ¿No tienes cuenta?{' '}
        <Link
          href="/registro"
          className="text-primary hover:text-primary/80 font-semibold inline-flex items-center gap-1 transition-colors"
        >
          Regístrate gratis
          <ChevronRight className="w-4 h-4" />
        </Link>
      </p>

      {/* Footer */}
      <div className="mt-6 flex items-center justify-center">
        {failedAttempts > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-xs text-amber-600"
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>
              {remainingAttempts > 0
                ? `Intentos restantes: ${remainingAttempts}`
                : 'Cuenta bloqueada temporalmente'}
            </span>
          </motion.div>
        )}
      </div>
    </div>
  );
}
