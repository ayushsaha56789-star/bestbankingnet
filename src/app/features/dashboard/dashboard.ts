import { DatePipe, TitleCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BILL_CATEGORIES, CATEGORIES } from '../../core/data/categories';
import { AccountType, Biller, CategoryId, SavingsGoal, Transaction } from '../../core/models/banking.models';
import { BankStore } from '../../core/services/bank.store';
import { categoryTotals, startOfMonth } from '../../core/services/insights';
import { I18nService, TranslatePipe } from '../../core/services/i18n.service';
import { CHECKLIST, ChecklistItem, OnboardingService } from '../../core/services/onboarding.service';
import { ToastService } from '../../core/services/toast.service';
import { BarChart } from '../../shared/charts/bar-chart';
import { categorySlices } from '../../shared/charts/category-colors';
import { ChartSeries } from '../../shared/charts/chart-utils';
import { DonutChart } from '../../shared/charts/donut-chart';
import { ProgressRing } from '../../shared/charts/progress-ring';
import { Sparkline } from '../../shared/charts/sparkline';
import { TooltipDirective } from '../../shared/directives/tooltip.directive';
import { AgoPipe, MaskPipe } from '../../shared/pipes/inr.pipe';
import { BankCardVisual } from '../../shared/ui/bank-card';
import { Icon } from '../../shared/ui/icon';
import { Modal } from '../../shared/ui/modal';
import { Money } from '../../shared/ui/money';

const ACCOUNT_LABEL: Record<AccountType, string> = {
  savings: 'Savings',
  salary: 'Salary',
  current: 'Current',
  'fixed-deposit': 'Fixed deposit',
};

const GOAL_GRADIENT: Record<SavingsGoal['theme'], [string, string]> = {
  violet: ['#a78bfa', '#6366f1'],
  mint: ['#34d399', '#0e9f8e'],
  sunset: ['#fb7185', '#f97316'],
  ocean: ['#22d3ee', '#3b82f6'],
  gold: ['#f7d27a', '#b8862f'],
};

const DAY = 86_400_000;

interface Insight {
  icon: string;
  tone: 'pos' | 'warn' | 'info' | 'brand';
  text: string;
  prompt: string;
}

interface QuickAction {
  key: string;
  icon: string;
  link: string;
  query?: Record<string, string>;
  grad: string;
}

@Component({
  selector: 'nx-dashboard',
  imports: [RouterLink, TranslatePipe, Icon, Money, BankCardVisual, BarChart, DonutChart, ProgressRing, Sparkline, Modal, AgoPipe, MaskPipe, TooltipDirective, DatePipe, TitleCasePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class DashboardPage {
  protected readonly store = inject(BankStore);
  protected readonly onboarding = inject(OnboardingService);
  private readonly i18n = inject(I18nService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly categories = CATEGORIES;
  protected readonly accountLabel = ACCOUNT_LABEL;
  protected readonly checklist = CHECKLIST;

  // ── Greeting ──
  protected readonly greeting = computed(() => {
    this.i18n.lang();
    const h = new Date().getHours();
    return h < 12 ? 'greet.morning' : h < 17 ? 'greet.afternoon' : 'greet.evening';
  });
  protected readonly firstName = computed(() => this.store.profile()?.firstName ?? 'there');

  // ── Hero balance ──
  /** Month-end liquid balance for the last 6 months, walked back from today's balance. */
  protected readonly balanceTrend = computed(() => {
    const months = this.store.months();
    const out: number[] = [];
    let bal = this.store.totalBalance();
    for (let i = months.length - 1; i >= 0; i--) {
      out.unshift(bal);
      bal -= months[i].net;
    }
    return out;
  });
  protected readonly netThisMonth = computed(() => this.store.thisMonth()?.net ?? 0);

  // ── Stat tiles ──
  protected readonly incomeSeries = computed(() => this.store.months().map((m) => m.income));
  protected readonly expenseSeries = computed(() => this.store.months().map((m) => m.expense));
  protected readonly netSeries = computed(() => this.store.months().map((m) => m.net));
  protected readonly savingsRate = computed(() => {
    const m = this.store.thisMonth();
    return m && m.income > 0 ? Math.round((m.net / m.income) * 100) : 0;
  });
  protected readonly cardDueDays = computed(() => this.daysUntil(this.store.creditCard()?.dueDate));
  protected readonly cardUsedPct = computed(() => {
    const c = this.store.creditCard();
    return c && c.limit ? Math.round((c.used / c.limit) * 100) : 0;
  });

  // ── Cash flow ──
  protected readonly range = signal<3 | 6>(6);
  private readonly rangeMonths = computed(() => this.store.months().slice(-this.range()));
  protected readonly flowLabels = computed(() => this.rangeMonths().map((m) => m.label));
  protected readonly flowSeries = computed<ChartSeries[]>(() => [
    { name: this.i18n.t('dash.income'), color: 'var(--series-1)', values: this.rangeMonths().map((m) => m.income) },
    { name: this.i18n.t('dash.expenses'), color: 'var(--series-2)', values: this.rangeMonths().map((m) => m.expense) },
  ]);
  protected readonly flowTotals = computed(() => {
    const ms = this.rangeMonths();
    const income = ms.reduce((s, m) => s + m.income, 0);
    const expense = ms.reduce((s, m) => s + m.expense, 0);
    return { income, expense, net: income - expense };
  });

  // ── Spending ──
  protected readonly slices = computed(() => categorySlices(this.store.categoriesThisMonth(), (c) => CATEGORIES[c].label));
  protected readonly spendTotal = computed(() => this.slices().reduce((s, x) => s + x.value, 0));
  protected readonly activeSlice = signal(-1);

  // ── Nexa AI insights ──
  /** Short, data-driven tips: this month so far vs the same days of last month. */
  protected readonly insights = computed<Insight[]>(() => {
    const txns = this.store.transactions();
    const now = new Date();
    const sameDayLast = new Date(now.getFullYear(), now.getMonth() - 1, Math.min(now.getDate(), 28), 23, 59, 59);
    const cur = new Map(categoryTotals(txns, startOfMonth(0)).map((c) => [c.category, c.total]));
    const prev = new Map(categoryTotals(txns, startOfMonth(-1), sameDayLast).map((c) => [c.category, c.total]));
    const deltas = [...new Set([...cur.keys(), ...prev.keys()])]
      .map((c) => ({ c, d: (cur.get(c) ?? 0) - (prev.get(c) ?? 0), before: prev.get(c) ?? 0 }))
      .filter((x) => Math.abs(x.d) >= 500)
      .sort((a, b) => b.d - a.d);
    const inr = (v: number) => '₹' + Math.round(Math.abs(v)).toLocaleString('en-IN');
    const out: Insight[] = [];

    const up = deltas[0];
    if (up && up.d > 0) {
      const label = CATEGORIES[up.c].label;
      out.push({
        icon: 'trending-up',
        tone: 'warn',
        text: `You've spent ${inr(up.d)} more on ${label} than this time last month.`,
        prompt: `Why is my ${label} spending higher this month?`,
      });
    }
    const down = deltas[deltas.length - 1];
    if (down && down.d < 0) {
      const label = CATEGORIES[down.c].label;
      out.push({
        icon: 'trending-down',
        tone: 'pos',
        text: `Nice: ${label} is down ${inr(down.d)} on last month. Keep it up!`,
        prompt: `How can I keep my ${label} spending low?`,
      });
    }
    const rate = this.savingsRate();
    if (rate > 0) {
      out.push({
        icon: 'piggy-bank',
        tone: 'brand',
        text: `You've kept ${rate}% of this month's income. Moving ${inr(this.netThisMonth() * 0.25)} to a goal keeps you on track.`,
        prompt: 'Which savings goal should I add money to?',
      });
    }
    const bill = this.store.dueBills()[0];
    if (bill) {
      out.push({
        icon: 'calendar-clock',
        tone: 'info',
        text: `${bill.nickname} (${inr(bill.amountDue)}) is ${this.dueLabel(bill.dueDate).toLowerCase()}. Turn on AutoPay to never miss it.`,
        prompt: 'Which of my bills can I put on AutoPay?',
      });
    }
    return out;
  });
  protected readonly insightIndex = signal(0);
  protected readonly insight = computed(() => {
    const list = this.insights();
    return list.length ? list[this.insightIndex() % list.length] : undefined;
  });

  protected nextInsight(): void {
    this.insightIndex.update((i) => i + 1);
  }

  protected askNexa(prompt: string): void {
    this.router.navigate(['/app/assistant'], { queryParams: { q: prompt } });
  }

  // ── Lists ──
  protected readonly recent = computed(() =>
    [...this.store.transactions()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6),
  );
  protected readonly bills = computed(() => this.store.dueBills().slice(0, 3));
  protected readonly billsTotal = computed(() => this.store.dueBills().reduce((s, b) => s + b.amountDue, 0));
  protected readonly goals = computed(() => this.store.goals().slice(0, 3));
  protected readonly featuredCard = computed(() => this.store.creditCard() ?? this.store.cards()[0]);

  protected readonly quickActions: QuickAction[] = [
    { key: 'action.send', icon: 'send', link: '/app/transfers', grad: 'var(--grad-brand)' },
    { key: 'action.upi', icon: 'indian-rupee', link: '/app/upi', grad: 'var(--grad-ocean)' },
    { key: 'action.scan', icon: 'scan-line', link: '/app/upi', query: { scan: '1' }, grad: 'linear-gradient(135deg, #c084fc, #ec4899)' },
    { key: 'action.bills', icon: 'receipt', link: '/app/bills', grad: 'var(--grad-sunset)' },
    { key: 'action.addMoney', icon: 'plus', link: '/app/accounts', query: { add: '1' }, grad: 'var(--grad-mint)' },
    { key: 'action.cards', icon: 'credit-card', link: '/app/cards', grad: 'linear-gradient(135deg, #475569, #0f172a)' },
  ];

  // ── Transaction detail ──
  protected readonly selected = signal<Transaction | null>(null);
  protected readonly detailOpen = signal(false);
  protected readonly selectedAccount = computed(() => {
    const t = this.selected();
    return t ? this.store.accounts().find((a) => a.id === t.accountId) : undefined;
  });

  protected categoryIcon(c: CategoryId): string {
    return CATEGORIES[c]?.icon ?? 'wallet';
  }

  protected billIcon(b: Biller): string {
    return BILL_CATEGORIES.find((c) => c.id === b.category)?.icon ?? 'receipt';
  }

  protected goalFrom(g: SavingsGoal): string {
    return GOAL_GRADIENT[g.theme][0];
  }

  protected goalTo(g: SavingsGoal): string {
    return GOAL_GRADIENT[g.theme][1];
  }

  protected isDone(item: ChecklistItem): boolean {
    return !!this.onboarding.state().checklist[item.id];
  }

  protected daysUntil(iso?: string): number {
    if (!iso) return 0;
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return Math.round((new Date(iso).setHours(0, 0, 0, 0) - start.getTime()) / DAY);
  }

  protected dueLabel(iso: string): string {
    const d = this.daysUntil(iso);
    if (d < 0) return `Overdue by ${-d} day${d === -1 ? '' : 's'}`;
    if (d === 0) return 'Due today';
    if (d === 1) return 'Due tomorrow';
    return `Due in ${d} days`;
  }

  protected pct(v: number): string {
    return `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}%`;
  }

  protected togglePrivacy(): void {
    this.store.privacy.update((p) => !p);
    this.toast.info(this.store.privacy() ? 'Balances hidden' : 'Balances visible', this.store.privacy() ? 'Amounts are blurred across the app.' : undefined);
  }

  protected async copyUpi(): Promise<void> {
    const id = this.store.profile()?.upiId;
    if (!id) return;
    try {
      await navigator.clipboard.writeText(id);
    } catch {
      /* Clipboard can be blocked; the toast still shows the ID. */
    }
    this.onboarding.complete('upi');
    this.toast.success('UPI ID copied', id);
  }

  protected openTxn(t: Transaction): void {
    this.selected.set(t);
    this.detailOpen.set(true);
  }

  protected repeat(t: Transaction): void {
    this.detailOpen.set(false);
    const payee = this.store.payees().find((p) => p.name === t.title);
    this.router.navigate(['/app/transfers'], { queryParams: payee ? { payee: payee.id, amount: t.amount } : { amount: t.amount } });
  }

  protected async copyRef(ref: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(ref);
    } catch {
      /* ignore */
    }
    this.toast.success('Reference copied', ref);
  }

  protected downloadReceipt(t: Transaction): void {
    const lines = [
      'NexaBank: Transaction receipt',
      '',
      `Description : ${t.title}`,
      `Details     : ${t.subtitle}`,
      `Amount      : ${t.type === 'credit' ? '+' : '-'}INR ${t.amount.toFixed(2)}`,
      `Date        : ${new Date(t.date).toLocaleString('en-IN')}`,
      `Mode        : ${t.mode}`,
      `Status      : ${t.status}`,
      `Reference   : ${t.reference}`,
    ];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `NexaBank-receipt-${t.reference}.txt` });
    a.click();
    URL.revokeObjectURL(url);
    this.toast.success('Receipt downloaded');
  }

  protected reportIssue(): void {
    this.detailOpen.set(false);
    this.router.navigate(['/app/help'], { queryParams: { article: 'failed-payment' } });
  }

  protected openChecklist(item: ChecklistItem): void {
    this.router.navigateByUrl(item.link);
  }

  protected dismissChecklist(): void {
    this.onboarding.dismissChecklist();
    this.toast.info('Checklist hidden', 'You can replay the tour from your profile menu any time.');
  }
}
