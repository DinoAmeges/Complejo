export function validateEmail(email: string): boolean {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || email.trim().length === 0) return false;
  return regex.test(email.trim());
}

interface PasswordValidation {
  isValid: boolean;
  errors: string[];
  strength: 'weak' | 'fair' | 'good' | 'strong';
}

export function validatePassword(password: string): PasswordValidation {
  const errors: string[] = [];

  if (!password) {
    return { isValid: false, errors: ['La contraseña es obligatoria.'], strength: 'weak' };
  }

  if (password.length < 8) {
    errors.push('La contraseña debe tener al menos 8 caracteres.');
  }
  if (password.length > 128) {
    errors.push('La contraseña no debe exceder 128 caracteres.');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('La contraseña debe contener al menos una letra minúscula.');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('La contraseña debe contener al menos una letra mayúscula.');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('La contraseña debe contener al menos un número.');
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('La contraseña debe contener al menos un carácter especial.');
  }

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score++;
  if (password.length >= 16) score++;

  let strength: PasswordValidation['strength'] = 'weak';
  if (score >= 5) strength = 'strong';
  else if (score >= 4) strength = 'good';
  else if (score >= 3) strength = 'fair';

  return {
    isValid: errors.length === 0,
    errors,
    strength,
  };
}

export function validatePhone(phone: string): boolean {
  if (!phone || phone.trim().length === 0) return false;
  const cleaned = phone.replace(/[\s\-\(\)\+]/g, '');
  const regex = /^\d{7,15}$/;
  return regex.test(cleaned);
}

export function validateUsername(username: string): boolean {
  if (!username || username.trim().length === 0) return false;
  const trimmed = username.trim();
  if (trimmed.length < 3) return false;
  if (trimmed.length > 30) return false;
  const regex = /^[a-zA-Z0-9_]+$/;
  return regex.test(trimmed);
}

export function validateName(name: string): boolean {
  if (!name || name.trim().length === 0) return false;
  const trimmed = name.trim();
  if (trimmed.length < 2) return false;
  if (trimmed.length > 50) return false;
  const regex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/;
  return regex.test(trimmed);
}
