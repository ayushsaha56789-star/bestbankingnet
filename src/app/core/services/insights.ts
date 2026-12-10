import { CategoryId, Transaction } from '../models/banking.models';

/** Pure analytics helpers shared by the dashboard, analytics page and Nexa AI. */

export const isSpend = (t: Transaction) => t.type === 'debit' && t.status === 'success' && t.category !== 'investments';
export const isIncome = (t: Transaction) => t.type === 'credit' && t.status === 'success';

export const monthKey = (d: Date | string) => {
  const x = typeof d === 'string' ? new Date(d) : d;
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`;
};

export interface MonthSummary {
  key: string;
  label: string;
  income: number;
  expense: number;
  invested: number;
  net: number;
}

export function monthlySummary(txns: Transaction[], months = 6, now = new Date()): MonthSummary[] {
  const out: MonthSummary[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({ key: monthKey(d), label: d.toLocaleString('en-IN', { month: 'short' }), income: 0, expense: 0, invested: 0, net: 0 });
  }
  const byKey = new Map(out.map((m) => [m.key, m]));
  for (const t of txns) {
    const m = byKey.get(monthKey(t.date));
    if (!m || t.status !== 'success') continue;
    if (t.type === 'credit') m.income += t.amount;
    else if (t.category === 'investments') m.invested += t.amount;
    else m.expense += t.amount;
  }
  out.forEach((m) => (m.net = m.income - m.expense - m.invested));
  return out;
}

export interface CategoryTotal {
  category: CategoryId;
  total: number;
  count: number;
}

export function categoryTotals(txns: Transaction[], from: Date, to = new Date()): CategoryTotal[] {
  const map = new Map<CategoryId, CategoryTotal>();
  for (const t of txns) {
    const d = new Date(t.date);
    if (!isSpend(t) || d < from || d > to) continue;
    const c = map.get(t.category) ?? { category: t.category, total: 0, count: 0 };
    c.total += t.amount;
    c.count++;
    map.set(t.category, c);
  }
  return [...map.values()].sort((a, b) => b.total - a.total);
}

/** Cumulative spend per day of month, for "this month vs last month" pacing. */
export function cumulativeDaily(txns: Transaction[], year: number, month: number, upToDay?: number): number[] {
  const days = upToDay ?? new Date(year, month + 1, 0).getDate();
  const daily = new Array(days).fill(0);
  for (const t of txns) {
    const d = new Date(t.date);
    if (!isSpend(t) || d.getFullYear() !== year || d.getMonth() !== month) continue;
    if (d.getDate() <= days) daily[d.getDate() - 1] += t.amount;
  }
  let run = 0;
  return daily.map((v) => (run += v));
}

export function topMerchants(txns: Transaction[], from: Date, limit = 5) {
  const map = new Map<string, { title: string; category: CategoryId; total: number; count: number }>();
  for (const t of txns) {
    if (!isSpend(t) || new Date(t.date) < from) continue;
    const m = map.get(t.title) ?? { title: t.title, category: t.category, total: 0, count: 0 };
    m.total += t.amount;
    m.count++;
    map.set(t.title, m);
  }
  return [...map.values()].sort((a, b) => b.total - a.total).slice(0, limit);
}

export const startOfMonth = (offset = 0, now = new Date()) => new Date(now.getFullYear(), now.getMonth() + offset, 1);

export const pctChange = (now: number, before: number) => (before === 0 ? 0 : ((now - before) / before) * 100);
