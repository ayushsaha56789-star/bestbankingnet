import { Pipe, PipeTransform } from '@angular/core';

const full = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export interface InrOptions {
  /** Show paise (default true when the value has a fractional part). */
  decimals?: boolean;
  /** Indian compact notation: ₹4.82 L, ₹1.2 Cr. */
  compact?: boolean;
  /** Prefix + for positive values. */
  sign?: boolean;
}

export function formatINR(value: number | null | undefined, opts: InrOptions = {}): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const abs = Math.abs(value);
  let out: string;
  if (opts.compact && abs >= 1e3) {
    const [div, suffix] = abs >= 1e7 ? [1e7, ' Cr'] : abs >= 1e5 ? [1e5, ' L'] : [1e3, 'K'];
    const n = abs / div;
    out = '₹' + (n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2)).replace(/\.?0+$/, '') + suffix;
  } else {
    const decimals = opts.decimals ?? !Number.isInteger(abs);
    out = (decimals ? full : whole).format(abs);
  }
  if (value < 0) return '−' + out;
  if (opts.sign && value > 0) return '+' + out;
  return out;
}

/** `{{ amount | inr }}`, `{{ amount | inr: 'compact' }}`, `{{ amount | inr: 'whole' }}` */
@Pipe({ name: 'inr' })
export class InrPipe implements PipeTransform {
  transform(value: number | null | undefined, mode: 'full' | 'whole' | 'compact' | 'sign' = 'full'): string {
    switch (mode) {
      case 'compact':
        return formatINR(value, { compact: true });
      case 'whole':
        return formatINR(value, { decimals: false });
      case 'sign':
        return formatINR(value, { sign: true });
      default:
        return formatINR(value);
    }
  }
}

/** Masks all but the last 4 digits: •••• 4821 */
@Pipe({ name: 'mask' })
export class MaskPipe implements PipeTransform {
  transform(value: string | null | undefined, visible = 4): string {
    if (!value) return '';
    const v = value.replace(/\s/g, '');
    return '•••• ' + v.slice(-visible);
  }
}

/** Relative time: "Just now", "12 min ago", "Yesterday", "3 Dec". */
@Pipe({ name: 'ago' })
export class AgoPipe implements PipeTransform {
  transform(iso: string): string {
    const d = new Date(iso);
    const diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
    if (diff < 86400 && new Date().getDate() === d.getDate()) return `${Math.floor(diff / 3600)} hr ago`;
    const y = new Date();
    y.setDate(y.getDate() - 1);
    if (d.toDateString() === y.toDateString()) return 'Yesterday';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }
}
