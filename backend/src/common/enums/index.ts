export enum account_status {
  AVAILABLE = 'available',
  RESERVED = 'reserved',
  ACTIVE = 'active',
  EXPIRED = 'expired',
  SUSPENDED = 'suspended',
  MAINTENANCE = 'maintenance',
}

export enum subscription_status {
  PENDING = 'pending',
  ACTIVE = 'active',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
  RENEWED = 'renewed',
}

export enum payment_status {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
  CANCELLED = 'cancelled',
}

export enum payment_method {
  CREDIT_CARD = 'credit_card',
  DEBIT_CARD = 'debit_card',
  PAYPAL = 'paypal',
  CRYPTO = 'crypto',
  BANK_TRANSFER = 'bank_transfer',
  OTHER = 'other',
}

export enum invoice_status {
  DRAFT = 'draft',
  ISSUED = 'issued',
  PAID = 'paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled',
}

export enum ticket_status {
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  WAITING = 'waiting',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
}

export enum ticket_priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum notification_type {
  INFO = 'info',
  SUCCESS = 'success',
  WARNING = 'warning',
  ERROR = 'error',
}

export enum notification_channel {
  EMAIL = 'email',
  PUSH = 'push',
  SMS = 'sms',
  IN_APP = 'in_app',
  DISCORD = 'discord',
  TELEGRAM = 'telegram',
}

export enum course_level {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
  EXPERT = 'expert',
}

export enum evaluation_status {
  PENDING = 'pending',
  SUBMITTED = 'submitted',
  GRADED = 'graded',
  PASSED = 'passed',
  FAILED = 'failed',
}

export enum certificate_status {
  PENDING = 'pending',
  ISSUED = 'issued',
  REVOKED = 'revoked',
}

export enum transaction_type {
  INCOME = 'income',
  EXPENSE = 'expense',
  REFUND = 'refund',
  COMMISSION = 'commission',
}
