import { BankCard } from '../../core/models/banking.models';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const isEmail = (v: string) => EMAIL_RE.test(v);

/** aarav.sharma@example.com → aa••••••a@example.com */
export function maskEmail(email: string): string {
  const [user, domain] = email.trim().split('@');
  if (!user || !domain) return email;
  if (user.length <= 3) return `${user[0]}••@${domain}`;
  return `${user.slice(0, 2)}${'•'.repeat(Math.min(6, user.length - 3))}${user.slice(-1)}@${domain}`;
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  tone: 'neg' | 'warn' | 'info' | 'pos';
  checks: { label: string; ok: boolean }[];
}

export function passwordStrength(pw: string): PasswordStrength {
  const checks = [
    { label: 'At least 8 characters', ok: pw.length >= 8 },
    { label: 'Upper & lower case letters', ok: /[a-z]/.test(pw) && /[A-Z]/.test(pw) },
    { label: 'A number', ok: /\d/.test(pw) },
    { label: 'A symbol (e.g. @ # $)', ok: /[^A-Za-z0-9]/.test(pw) },
  ];
  const passed = checks.filter((c) => c.ok).length;
  const score = (pw ? Math.max(1, passed) : 0) as PasswordStrength['score'];
  const meta: Record<number, [string, PasswordStrength['tone']]> = {
    0: ['', 'neg'],
    1: ['Weak', 'neg'],
    2: ['Fair', 'warn'],
    3: ['Good', 'info'],
    4: ['Strong', 'pos'],
  };
  return { score, label: meta[score][0], tone: meta[score][1], checks };
}

const controls = { online: true, international: false, contactless: true, atm: true };

/** Decorative cards for the auth art panels and the landing hero. */
export const ART_CARDS: BankCard[] = [
  {
    id: 'art-1',
    kind: 'credit',
    name: 'NexaOne Metal',
    network: 'visa',
    last4: '4417',
    holder: 'AARAV SHARMA',
    expiry: '08/30',
    cvv: '000',
    theme: 'aurora',
    limit: 0,
    used: 0,
    dailyLimit: 0,
    frozen: false,
    controls,
  },
  {
    id: 'art-2',
    kind: 'debit',
    name: 'Nexa Debit',
    network: 'rupay',
    last4: '9021',
    holder: 'AARAV SHARMA',
    expiry: '11/29',
    cvv: '000',
    theme: 'obsidian',
    limit: 0,
    used: 0,
    dailyLimit: 0,
    frozen: false,
    controls,
  },
  {
    id: 'art-3',
    kind: 'virtual',
    name: 'Nexa Virtual',
    network: 'mastercard',
    last4: '7788',
    holder: 'AARAV SHARMA',
    expiry: '03/28',
    cvv: '000',
    theme: 'mint',
    limit: 0,
    used: 0,
    dailyLimit: 0,
    frozen: false,
    controls,
  },
];
