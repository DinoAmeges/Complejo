'use client';

import React, { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Check,
  X,
  Loader2,
  Phone,
  ChevronLeft,
  ChevronRight,
  AtSign,
  Shield,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/lib/auth-store';
import { SocialButton } from '@/components/auth/social-button';

interface PasswordRequirement {
  label: string;
  test: (p: string) => boolean;
}

const requirements: PasswordRequirement[] = [
  { label: 'Mínimo 8 caracteres', test: (p) => p.length >= 8 },
  { label: 'Una letra mayúscula', test: (p) => /[A-Z]/.test(p) },
  { label: 'Una letra minúscula', test: (p) => /[a-z]/.test(p) },
  { label: 'Un número', test: (p) => /[0-9]/.test(p) },
  { label: 'Un carácter especial (!@#$...)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

function getStrengthScore(password: string): number {
  if (!password) return 0;
  let score = 0;
  for (const req of requirements) {
    if (req.test(password)) score += 20;
  }
  return score;
}

function getStrengthLabel(score: number): string {
  if (score < 30) return 'Débil';
  if (score < 60) return 'Regular';
  if (score < 80) return 'Buena';
  return 'Fuerte';
}

function getStrengthColor(score: number): string {
  if (score < 30) return 'bg-red-500';
  if (score < 60) return 'bg-orange-500';
  if (score < 80) return 'bg-yellow-500';
  return 'bg-green-500';
}

function getStrengthTextColor(score: number): string {
  if (score < 30) return 'text-red-500';
  if (score < 60) return 'text-orange-500';
  if (score < 80) return 'text-yellow-500';
  return 'text-green-500';
}

const stepLabels = ['Datos personales', 'Seguridad', 'Verificación'];

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 80 : -80,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -80 : 80,
    opacity: 0,
  }),
};

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuthStore();

  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [isMobile, setIsMobile] = useState(false);

  React.useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);

  const strengthScore = useMemo(() => getStrengthScore(password), [password]);
  const strengthLabel = useMemo(() => getStrengthLabel(strengthScore), [strengthScore]);
  const strengthColor = useMemo(() => getStrengthColor(strengthScore), [strengthScore]);
  const strengthTextColor = useMemo(() => getStrengthTextColor(strengthScore), [strengthScore]);

  const requirementResults = useMemo(
    () => requirements.map((r) => ({ ...r, met: r.test(password) })),
    [password]
  );

  const validateEmail = useCallback((value: string) => {
    if (!value) return '';
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(value) ? '' : 'Formato de email inválido';
  }, []);

  const validatePhone = useCallback((value: string) => {
    if (!value) return '';
    const cleaned = value.replace(/[\s\-\(\)]/g, '');
    if (!/^\+\d{7,15}$/.test(cleaned)) return 'Formato: +54 11 1234-5678';
    return '';
  }, []);

  const validateUsername = useCallback((value: string) => {
    if (!value) return '';
    if (/\s/.test(value)) return 'No puede contener espacios';
    if (value.length < 3) return 'Mínimo 3 caracteres';
    if (!/^[a-zA-Z0-9_]+$/.test(value)) return 'Solo letras, números y _';
    return '';
  }, []);

  const mockCheckUsername = useCallback(
    (value: string) => {
      if (validateUsername(value)) return;
      setCheckingUsername(true);
      setTimeout(() => {
        const taken = ['admin', 'test', 'user', 'complejoalfa'];
        setUsernameAvailable(!taken.includes(value.toLowerCase()));
        setCheckingUsername(false);
      }, 600);
    },
    [validateUsername]
  );

  const getStepErrors = useCallback(
    (step: number) => {
      const errs: Record<string, string> = {};

      if (step === 1 || isMobile) {
        if (!fullName.trim()) errs.fullName = 'El nombre es requerido';
        else if (fullName.trim().length < 2) errs.fullName = 'Mínimo 2 caracteres';

        if (!username.trim()) errs.username = 'El usuario es requerido';
        else {
          const uErr = validateUsername(username);
          if (uErr) errs.username = uErr;
          else if (usernameAvailable === false) errs.username = 'Este usuario no está disponible';
        }

        if (!email) errs.email = 'El email es requerido';
        else {
          const eErr = validateEmail(email);
          if (eErr) errs.email = eErr;
        }
      }

      if (step === 2 || isMobile) {
        if (phone) {
          const pErr = validatePhone(phone);
          if (pErr) errs.phone = pErr;
        }

        if (!password) errs.password = 'La contraseña es requerida';
        else if (password.length < 8) errs.password = 'Mínimo 8 caracteres';

        if (!confirmPassword) errs.confirmPassword = 'Confirma tu contraseña';
        else if (password !== confirmPassword) errs.confirmPassword = 'Las contraseñas no coinciden';
      }

      if (step === 3 || isMobile) {
        if (!acceptTerms) errs.terms = 'Debes aceptar los Términos y Condiciones';
      }

      return errs;
    },
    [fullName, username, email, phone, password, confirmPassword, acceptTerms, validateEmail, validatePhone, validateUsername, usernameAvailable, isMobile]
  );

  const validate = useCallback(() => {
    const allErrors: Record<string, string> = {};

    if (!fullName.trim()) allErrors.fullName = 'El nombre es requerido';
    else if (fullName.trim().length < 2) allErrors.fullName = 'Mínimo 2 caracteres';

    if (!username.trim()) allErrors.username = 'El usuario es requerido';
    else {
      const uErr = validateUsername(username);
      if (uErr) allErrors.username = uErr;
      else if (usernameAvailable === false) allErrors.username = 'Este usuario no está disponible';
    }

    if (!email) allErrors.email = 'El email es requerido';
    else {
      const eErr = validateEmail(email);
      if (eErr) allErrors.email = eErr;
    }

    if (phone) {
      const pErr = validatePhone(phone);
      if (pErr) allErrors.phone = pErr;
    }

    if (!password) allErrors.password = 'La contraseña es requerida';
    else if (password.length < 8) allErrors.password = 'Mínimo 8 caracteres';

    if (!confirmPassword) allErrors.confirmPassword = 'Confirma tu contraseña';
    else if (password !== confirmPassword) allErrors.confirmPassword = 'Las contraseñas no coinciden';

    if (!acceptTerms) allErrors.terms = 'Debes aceptar los Términos y Condiciones';

    return allErrors;
  }, [fullName, username, email, phone, password, confirmPassword, acceptTerms, validateEmail, validatePhone, validateUsername, usernameAvailable]);

  const handleBlur = useCallback(
    (field: string) => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      const allErrors = validate();
      setErrors((prev) => ({ ...prev, [field]: allErrors[field] || '' }));
    },
    [validate]
  );

  const canProceed = useCallback(() => {
    const stepErrors = getStepErrors(currentStep);
    return Object.keys(stepErrors).length === 0;
  }, [getStepErrors, currentStep]);

  const handleNext = useCallback(() => {
    const stepErrors = getStepErrors(currentStep);
    const stepFields = Object.keys(stepErrors);

    if (stepFields.length > 0) {
      const newTouched: Record<string, boolean> = { ...touched };
      stepFields.forEach((f) => (newTouched[f] = true));
      setTouched(newTouched);
      setErrors((prev) => ({ ...prev, ...stepErrors }));
      return;
    }

    setDirection(1);
    setCurrentStep((prev) => Math.min(prev + 1, 3));
  }, [currentStep, getStepErrors, touched]);

  const handleBack = useCallback(() => {
    setDirection(-1);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isMobile) {
      const allErrors = validate();
      setErrors(allErrors);
      const allFields = Object.keys(allErrors);
      const newTouched: Record<string, boolean> = { ...touched };
      allFields.forEach((f) => (newTouched[f] = true));
      setTouched(newTouched);
      if (Object.keys(allErrors).length > 0) return;
    } else {
      const stepErrors = getStepErrors(3);
      if (Object.keys(stepErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...stepErrors }));
        setTouched((prev) => ({ ...prev, terms: true }));
        return;
      }
    }

    setIsLoading(true);
    const nameParts = fullName.trim().split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ') || nameParts[0];

    const result = await register({
      email,
      password,
      firstName,
      lastName,
    });
    setIsLoading(false);

    if (result.success) {
      router.push('/login?registered=true');
    } else {
      setErrors({ general: result.error || 'Error al crear la cuenta' });
    }
  };

  const handleSocialRegister = useCallback((provider: string) => {
    setSocialLoading(provider);
    setTimeout(() => setSocialLoading(null), 2000);
  }, []);

  const FieldError = ({ field }: { field: string }) => {
    if (!touched[field] || !errors[field]) return null;
    return (
      <motion.p
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-sm text-red-500 mt-1"
      >
        {errors[field]}
      </motion.p>
    );
  };

  const StepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3].map((step, idx) => (
        <React.Fragment key={step}>
          <div className="flex flex-col items-center">
            <motion.div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                currentStep > step
                  ? 'bg-green-500 text-white'
                  : currentStep === step
                  ? 'bg-gradient-to-br from-primary to-secondary text-white shadow-lg shadow-primary/25'
                  : 'bg-muted text-muted-foreground'
              }`}
              animate={currentStep === step ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 0.4 }}
            >
              {currentStep > step ? <Check className="h-4 w-4" /> : step}
            </motion.div>
            <span className={`text-xs mt-2 font-medium hidden sm:block ${currentStep >= step ? 'text-foreground' : 'text-muted-foreground'}`}>
              {stepLabels[idx]}
            </span>
          </div>
          {idx < 2 && (
            <div className="w-12 sm:w-20 h-0.5 mx-2 mb-5 sm:mb-0 relative overflow-hidden bg-muted rounded-full">
              <motion.div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-secondary rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: currentStep > step ? '100%' : '0%' }}
                transition={{ duration: 0.4, ease: 'easeInOut' }}
              />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );

  const PasswordStrengthBar = () =>
    password ? (
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        className="mt-2 space-y-3"
      >
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Seguridad:</span>
          <span className={`font-semibold ${strengthTextColor}`}>{strengthLabel}</span>
        </div>
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${strengthColor}`}
            initial={{ width: 0 }}
            animate={{ width: `${strengthScore}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>
        <div className="grid grid-cols-1 gap-1.5 pt-1">
          {requirementResults.map((r, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              {r.met ? (
                <div className="h-4 w-4 rounded-full bg-green-500/15 flex items-center justify-center flex-shrink-0">
                  <Check className="h-2.5 w-2.5 text-green-500" />
                </div>
              ) : (
                <div className="h-4 w-4 rounded-full bg-red-500/15 flex items-center justify-center flex-shrink-0">
                  <X className="h-2.5 w-2.5 text-red-400" />
                </div>
              )}
              <span className={r.met ? 'text-green-600' : 'text-muted-foreground'}>
                {r.label}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    ) : null;

  const Step1Form = () => (
    <div className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="fullName" className="text-sm font-medium">
          Nombre completo
        </Label>
        <div className="relative">
          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="fullName"
            placeholder="Juan Pérez"
            className="pl-11 h-12 bg-background/50 border-border/60 focus:border-primary rounded-xl"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (touched.fullName) {
                const val = e.target.value.trim();
                setErrors((prev) => ({
                  ...prev,
                  fullName: !val ? 'El nombre es requerido' : val.length < 2 ? 'Mínimo 2 caracteres' : '',
                }));
              }
            }}
            onBlur={() => handleBlur('fullName')}
          />
        </div>
        <FieldError field="fullName" />
      </div>

      <div className="space-y-1">
        <Label htmlFor="username" className="text-sm font-medium">
          Nombre de usuario
        </Label>
        <div className="relative">
          <AtSign className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="username"
            placeholder="juan_perez"
            className="pl-11 h-12 bg-background/50 border-border/60 focus:border-primary rounded-xl"
            value={username}
            onChange={(e) => {
              const val = e.target.value;
              setUsername(val);
              setUsernameAvailable(null);
              if (touched.username) {
                const err = validateUsername(val);
                setErrors((prev) => ({ ...prev, username: err }));
              }
            }}
            onBlur={() => {
              handleBlur('username');
              if (username && !validateUsername(username)) {
                mockCheckUsername(username);
              }
            }}
          />
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
            {checkingUsername && <Loader2 className="h-4 w-4 text-muted-foreground animate-spin" />}
            {!checkingUsername && usernameAvailable === true && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                <div className="h-5 w-5 rounded-full bg-green-500/15 flex items-center justify-center">
                  <Check className="h-3 w-3 text-green-500" />
                </div>
              </motion.div>
            )}
            {!checkingUsername && usernameAvailable === false && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                <div className="h-5 w-5 rounded-full bg-red-500/15 flex items-center justify-center">
                  <X className="h-3 w-3 text-red-500" />
                </div>
              </motion.div>
            )}
          </div>
        </div>
        <FieldError field="username" />
      </div>

      <div className="space-y-1">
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
              if (touched.email) {
                const err = validateEmail(e.target.value);
                setErrors((prev) => ({ ...prev, email: !e.target.value ? 'El email es requerido' : err }));
              }
            }}
            onBlur={() => handleBlur('email')}
          />
        </div>
        <FieldError field="email" />
      </div>
    </div>
  );

  const Step2Form = () => (
    <div className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="phone" className="text-sm font-medium">
          Teléfono <span className="text-muted-foreground font-normal">(opcional)</span>
        </Label>
        <div className="relative">
          <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="phone"
            placeholder="+54 11 1234-5678"
            className="pl-11 h-12 bg-background/50 border-border/60 focus:border-primary rounded-xl"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (touched.phone) {
                const err = validatePhone(e.target.value);
                setErrors((prev) => ({ ...prev, phone: err }));
              }
            }}
            onBlur={() => handleBlur('phone')}
          />
        </div>
        <FieldError field="phone" />
      </div>

      <div className="space-y-1">
        <Label htmlFor="password" className="text-sm font-medium">
          Contraseña
        </Label>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            className="pl-11 pr-11 h-12 bg-background/50 border-border/60 focus:border-primary rounded-xl"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (touched.password) {
                const val = e.target.value;
                const err = !val ? 'La contraseña es requerida' : val.length < 8 ? 'Mínimo 8 caracteres' : '';
                setErrors((prev) => ({ ...prev, password: err }));
              }
            }}
            onBlur={() => handleBlur('password')}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <FieldError field="password" />
        <PasswordStrengthBar />
      </div>

      <div className="space-y-1">
        <Label htmlFor="confirmPassword" className="text-sm font-medium">
          Confirmar contraseña
        </Label>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            placeholder="••••••••"
            className="pl-11 pr-11 h-12 bg-background/50 border-border/60 focus:border-primary rounded-xl"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (touched.confirmPassword) {
                const err = !e.target.value ? 'Confirma tu contraseña' : password !== e.target.value ? 'Las contraseñas no coinciden' : '';
                setErrors((prev) => ({ ...prev, confirmPassword: err }));
              }
            }}
            onBlur={() => handleBlur('confirmPassword')}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <FieldError field="confirmPassword" />
      </div>
    </div>
  );

  const Step3Form = () => (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
        <div className="flex items-start gap-3">
          <Shield className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="text-sm font-medium">Protegemos tus datos</h4>
            <p className="text-xs text-muted-foreground mt-1">
              Tu información está encriptada y nunca será compartida con terceros.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <label className="flex items-start space-x-3 cursor-pointer group">
          <div className="relative mt-0.5">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => {
                setAcceptTerms(e.target.checked);
                if (touched.terms) {
                  setErrors((prev) => ({ ...prev, terms: e.target.checked ? '' : 'Debes aceptar los Términos y Condiciones' }));
                }
              }}
              className="peer sr-only"
            />
            <div className="w-5 h-5 rounded-lg border border-border/60 bg-background/50 peer-checked:bg-primary peer-checked:border-primary transition-all flex items-center justify-center">
              {acceptTerms && (
                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
          </div>
          <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors leading-relaxed">
            Acepto los{' '}
            <Link href="/terminos" className="text-primary hover:text-primary/80 font-medium transition-colors" onClick={(e) => e.stopPropagation()}>
              Términos y Condiciones
            </Link>{' '}
            y la{' '}
            <Link href="/privacidad" className="text-primary hover:text-primary/80 font-medium transition-colors" onClick={(e) => e.stopPropagation()}>
              Política de Privacidad
            </Link>
          </span>
        </label>
        <FieldError field="terms" />
      </div>

      <div className="p-3 rounded-xl bg-green-500/5 border border-green-500/10 text-xs text-green-600 flex items-center gap-2">
        <Check className="h-4 w-4 flex-shrink-0" />
        <span>Todos los campos están correctamente validados</span>
      </div>
    </div>
  );

  return (
    <div className="bg-card/60 backdrop-blur-xl border border-border/50 rounded-3xl p-8 shadow-2xl shadow-black/5">
      {/* Logo (mobile only) */}
      <div className="lg:hidden flex justify-center mb-6">
        <Link href="/" className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-secondary shadow-lg shadow-primary/25">
          <span className="text-2xl font-bold text-white font-display">CA</span>
        </Link>
      </div>

      {/* Title */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold font-display">Crea tu cuenta</h2>
        <p className="text-muted-foreground mt-2 text-sm">
          {isMobile ? 'Completa todos tus datos para comenzar' : stepLabels[currentStep - 1]}
        </p>
      </div>

      {/* Step Indicator (desktop only) */}
      {!isMobile && <StepIndicator />}

      {/* Error */}
      {errors.general && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-3"
        >
          <div className="h-5 w-5 rounded-full bg-destructive/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-xs font-bold">!</span>
          </div>
          {errors.general}
        </motion.div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {isMobile ? (
          <div className="space-y-5">
            <Step1Form />
            <Step2Form />
            <Step3Form />
          </div>
        ) : (
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
              {currentStep === 1 && <Step1Form />}
              {currentStep === 2 && <Step2Form />}
              {currentStep === 3 && <Step3Form />}
            </motion.div>
          </AnimatePresence>
        )}

        {/* Navigation Buttons */}
        {isMobile ? (
          <div className="pt-2">
            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold rounded-xl bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-lg shadow-primary/20 transition-all"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <Check className="mr-2 h-5 w-5" />
              )}
              {isLoading ? 'Creando cuenta...' : 'Crear Cuenta'}
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-3 pt-4">
            {currentStep > 1 && (
              <Button
                type="button"
                variant="outline"
                className="h-12 px-6 rounded-xl border-border/60 hover:bg-background/80"
                onClick={handleBack}
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Atrás
              </Button>
            )}
            <Button
              type={currentStep === 3 ? 'submit' : 'button'}
              className="w-full h-12 text-base font-semibold rounded-xl bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-lg shadow-primary/20 transition-all"
              onClick={currentStep < 3 ? handleNext : undefined}
              disabled={isLoading}
            >
              {isLoading && currentStep === 3 ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : currentStep === 3 ? (
                <Check className="mr-2 h-5 w-5" />
              ) : (
                <ChevronRight className="ml-1 h-4 w-4" />
              )}
              {isLoading && currentStep === 3
                ? 'Creando cuenta...'
                : currentStep === 3
                ? 'Crear Cuenta'
                : 'Continuar'}
            </Button>
          </div>
        )}
      </form>

      {/* Divider */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border/50" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-3 bg-card/60 text-muted-foreground">o regístrate con</span>
        </div>
      </div>

      {/* Social Login */}
      <div className="grid grid-cols-2 gap-3">
        <SocialButton
          provider="google"
          loading={socialLoading === 'google'}
          disabled={socialLoading !== null}
          onClick={() => handleSocialRegister('google')}
        />
        <SocialButton
          provider="github"
          loading={socialLoading === 'github'}
          disabled={socialLoading !== null}
          onClick={() => handleSocialRegister('github')}
        />
      </div>

      {/* Login Link */}
      <p className="text-center mt-6 text-sm text-muted-foreground">
        ¿Ya tienes cuenta?{' '}
        <Link
          href="/login"
          className="text-primary hover:text-primary/80 font-semibold inline-flex items-center gap-1 transition-colors"
        >
          Inicia sesión
          <ChevronRight className="w-4 h-4" />
        </Link>
      </p>
    </div>
  );
}
