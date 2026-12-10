import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { BILL_CATEGORIES, BILL_PROVIDERS } from '../../core/data/categories';
import { Account, BillCategory, BillCategoryId, Biller, Transaction } from '../../core/models/banking.models';
import { BankStore } from '../../core/services/bank.store';
import { ToastService } from '../../core/services/toast.service';
import { formatINR } from '../../shared/pipes/inr.pipe';
import { Icon } from '../../shared/ui/icon';
import { Modal } from '../../shared/ui/modal';
import { Money } from '../../shared/ui/money';
import { SuccessReceipt } from '../../shared/ui/success-receipt';
import { TxnDetail } from '../../shared/ui/txn-detail';
import { ReceiptRow, downloadReceipt } from '../../shared/utils/files';

const DAY = 86_400_000;

type Filter = 'all' | 'due' | 'overdue' | 'paid' | 'autopay';
type PayStage = 'fetch' | 'details' | 'done';
type AddStage = 'category' | 'details' | 'fetching' | 'done';
type RechargeStage = 'form' | 'done';

/** Categories where the customer chooses how much to pay (minimum due vs full, top-ups). */
const FLEXIBLE: BillCategoryId[] = ['credit-card', 'fastag', 'mobile'];

/** Indicative bill ranges used by the mock "fetch bill" call. */
const BILL_RANGE: Partial<Record<BillCategoryId, [number, number]>> = {
  electricity: [900, 4200],
  mobile: [399, 1199],
  broadband: [699, 1499],
  dth: [299, 690],
  gas: [450, 1400],
  water: [300, 950],
  insurance: [6200, 24500],
  fastag: [500, 2000],
  'credit-card': [4200, 38000],
  education: [18000, 65000],
};

/** What the consumer-number field is called for each kind of biller. */
const CONSUMER_LABEL: Partial<Record<BillCategoryId, string>> = {
  electricity: 'Consumer number',
  mobile: 'Mobile number',
  broadband: 'Account / user ID',
  dth: 'Subscriber ID',
  gas: 'Business partner number',
  water: 'RR number',
  insurance: 'Policy number',
  fastag: 'Vehicle number',
  'credit-card': 'Last 4 digits of card',
  education: 'Student enrolment ID',
};

export interface RechargePlan {
  price: number;
  validity: string;
  data: string;
  perks: string;
  tag?: string;
}

const PLANS: RechargePlan[] = [
  { price: 199, validity: '28 days', data: '1.5 GB/day', perks: 'Unlimited calls · 100 SMS/day' },
  { price: 299, validity: '28 days', data: '2 GB/day', perks: 'Unlimited calls · OTT pack', tag: 'Popular' },
  { price: 719, validity: '84 days', data: '2 GB/day', perks: 'Unlimited calls · 100 SMS/day', tag: 'Best value' },
  { price: 2999, validity: '365 days', data: '2.5 GB/day', perks: 'Unlimited calls · Annual pack' },
];

const OPERATORS = ['Jio', 'Airtel', 'Vi'];

@Component({
  selector: 'nx-bills',
  imports: [DatePipe, Icon, Modal, Money, SuccessReceipt, TxnDetail],
  templateUrl: './bills.html',
  styleUrl: './bills.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class BillsPage {
  protected readonly store = inject(BankStore);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  /** Deep links: /app/bills?pay=<billerId>, ?add=1, ?recharge=1 */
  readonly pay = input<string>();
  readonly add = input<string>();
  readonly recharge = input<string>();

  protected readonly categories = BILL_CATEGORIES;
  protected readonly plans = PLANS;
  protected readonly Math = Math;
  protected readonly operators = OPERATORS;
  protected readonly filters: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'due', label: 'Due' },
    { id: 'overdue', label: 'Overdue' },
    { id: 'paid', label: 'Paid' },
    { id: 'autopay', label: 'AutoPay' },
  ];

  // ── Summary ──
  protected readonly unpaid = computed(() => this.store.billers().filter((b) => b.status !== 'paid'));
  protected readonly totalDue = computed(() => this.unpaid().reduce((s, b) => s + b.amountDue, 0));
  protected readonly overdueCount = computed(() => this.store.billers().filter((b) => b.status === 'overdue').length);
  protected readonly autopayCount = computed(() => this.store.billers().filter((b) => b.autopay).length);
  protected readonly nextDue = computed(() => this.store.dueBills()[0]);
  protected readonly billTxns = computed(() => this.store.transactions().filter((t) => t.category === 'bills'));
  protected readonly paidThisMonth = computed(() => {
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    return this.billTxns()
      .filter((t) => t.type === 'debit' && t.status === 'success' && new Date(t.date) >= start)
      .reduce((s, t) => s + t.amount, 0);
  });
  protected readonly recent = computed(() => this.billTxns().slice(0, 6));

  // ── Saved billers ──
  protected readonly filter = signal<Filter>('all');
  protected readonly counts = computed(() => {
    const l = this.store.billers();
    return {
      all: l.length,
      due: l.filter((b) => b.status === 'due').length,
      overdue: l.filter((b) => b.status === 'overdue').length,
      paid: l.filter((b) => b.status === 'paid').length,
      autopay: l.filter((b) => b.autopay).length,
    } satisfies Record<Filter, number>;
  });
  protected readonly visibleBillers = computed(() => {
    const f = this.filter();
    const rank = { overdue: 0, due: 1, paid: 2 } as const;
    return this.store
      .billers()
      .filter((b) => (f === 'all' ? true : f === 'autopay' ? b.autopay : b.status === f))
      .sort((a, b) => rank[a.status] - rank[b.status] || a.dueDate.localeCompare(b.dueDate));
  });
  protected readonly toggling = signal<string | null>(null);

  // ── Pay flow ──
  protected readonly payOpen = signal(false);
  protected readonly payStage = signal<PayStage>('fetch');
  protected readonly payBiller = signal<Biller | null>(null);
  protected readonly payAmount = signal(0);
  protected readonly payAccountId = signal('');
  protected readonly payBusy = signal(false);
  protected readonly payError = signal('');
  protected readonly payTxn = signal<Transaction | null>(null);
  protected readonly payFlexible = computed(() => {
    const b = this.payBiller();
    return !!b && (FLEXIBLE.includes(b.category) || b.amountDue === 0);
  });
  protected readonly payAccount = computed(() => this.store.accountById(this.payAccountId()));
  protected readonly payInvalid = computed(() => {
    const a = this.payAmount();
    if (!a || a <= 0) return 'Enter an amount greater than zero.';
    if (a > 200000) return 'Bill payments are limited to ₹2,00,000 per transaction.';
    return '';
  });
  protected readonly payShort = computed(() => {
    const acc = this.payAccount();
    return !!acc && acc.balance < this.payAmount();
  });
  protected readonly payRows = computed<ReceiptRow[]>(() => {
    const b = this.payBiller();
    const t = this.payTxn();
    const a = this.payAccount();
    if (!b || !t) return [];
    return [
      { label: 'Biller', value: `${b.provider} · ${b.nickname}` },
      { label: this.consumerLabel(b.category), value: b.consumerNumber },
      ...(a ? [{ label: 'Paid from', value: `${a.name} ••${a.number.slice(-4)}` }] : []),
      { label: 'Paid on', value: new Date(t.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) },
    ];
  });

  // ── Add biller ──
  protected readonly addOpen = signal(false);
  protected readonly addStage = signal<AddStage>('category');
  protected readonly addCategory = signal<BillCategory | null>(null);
  protected readonly addProvider = signal('');
  protected readonly addConsumer = signal('');
  protected readonly addNickname = signal('');
  protected readonly addAutopay = signal(false);
  protected readonly addTouched = signal(false);
  protected readonly addSaved = signal<Biller | null>(null);
  protected readonly providers = computed(() => BILL_PROVIDERS[this.addCategory()?.id ?? ''] ?? []);
  protected readonly addErrors = computed(() => {
    const c = this.addCategory()?.id;
    const n = this.addConsumer().trim();
    const e: { provider?: string; consumer?: string; nickname?: string } = {};
    if (!this.addProvider()) e.provider = 'Choose your provider.';
    if (!n) e.consumer = `Enter your ${this.consumerLabel(c).toLowerCase()}.`;
    else if (c === 'mobile' && !/^[6-9]\d{9}$/.test(n.replace(/\s/g, ''))) e.consumer = 'Enter a valid 10-digit mobile number.';
    else if (c === 'credit-card' && !/^\d{4}$/.test(n)) e.consumer = 'Enter the last 4 digits of the card.';
    else if (c === 'fastag' && !/^[A-Z]{2}\s?\d{1,2}\s?[A-Z]{1,3}\s?\d{4}$/i.test(n)) e.consumer = 'Enter a vehicle number like KA 01 AB 1234.';
    else if (c !== 'mobile' && c !== 'credit-card' && c !== 'fastag' && !/^[A-Za-z0-9-]{6,16}$/.test(n.replace(/\s/g, '')))
      e.consumer = 'Use 6–16 letters or digits, as printed on your bill.';
    else if (this.store.billers().some((b) => b.provider === this.addProvider() && b.consumerNumber.replace(/\s/g, '') === n.replace(/\s/g, '')))
      e.consumer = 'This biller is already saved.';
    if (this.addNickname().trim().length > 24) e.nickname = 'Keep the nickname under 24 characters.';
    return e;
  });
  protected readonly addValid = computed(() => Object.keys(this.addErrors()).length === 0);

  // ── Mobile recharge ──
  protected readonly rcOpen = signal(false);
  protected readonly rcStage = signal<RechargeStage>('form');
  protected readonly rcNumber = signal('');
  protected readonly rcOperator = signal('');
  protected readonly rcPlan = signal<RechargePlan | null>(null);
  protected readonly rcAccountId = signal('');
  protected readonly rcBusy = signal(false);
  protected readonly rcError = signal('');
  protected readonly rcTxn = signal<Transaction | null>(null);
  protected readonly rcDigits = computed(() => this.rcNumber().replace(/\D/g, ''));
  protected readonly rcValid = computed(() => /^[6-9]\d{9}$/.test(this.rcDigits()));
  protected readonly rcDetected = computed(() => {
    const d = this.rcDigits();
    if (!this.rcValid()) return '';
    const sum = [...d].reduce((s, c) => s + +c, 0);
    return OPERATORS[sum % OPERATORS.length];
  });
  protected readonly rcOp = computed(() => this.rcOperator() || this.rcDetected());
  protected readonly rcAccount = computed(() => this.store.accountById(this.rcAccountId()));
  protected readonly rcRows = computed<ReceiptRow[]>(() => {
    const p = this.rcPlan();
    const a = this.rcAccount();
    if (!p) return [];
    return [
      { label: 'Mobile', value: `+91 ${this.prettyPhone(this.rcDigits())}` },
      { label: 'Operator', value: `${this.rcOp()} Prepaid · Karnataka` },
      { label: 'Plan', value: `${p.data} · ${p.validity}` },
      ...(a ? [{ label: 'Paid from', value: `${a.name} ••${a.number.slice(-4)}` }] : []),
    ];
  });

  // ── Transaction detail ──
  protected readonly detailOpen = signal(false);
  protected readonly selected = signal<Transaction | null>(null);

  constructor() {
    // Deep links. Wait for the store to load, act once, then tidy the URL.
    effect(() => {
      const id = this.pay();
      const addCat = this.add();
      const rc = this.recharge();
      const billers = this.store.billers();
      if (!id && !addCat && !rc) return;
      if (id && !billers.length) return;
      untracked(() => {
        if (id) {
          const b = billers.find((x) => x.id === id);
          if (b) this.openPay(b);
          else this.toast.error('Biller not found', 'It may have been removed. Pick one from your saved billers.');
        } else if (rc) {
          this.openRecharge();
        } else if (addCat) {
          this.openAdd(BILL_CATEGORIES.find((c) => c.id === addCat) ?? null);
        }
        this.router.navigate([], { queryParams: { pay: null, add: null, recharge: null }, queryParamsHandling: 'merge', replaceUrl: true });
      });
    });
  }

  // ── Helpers ──
  protected categoryOf(id: BillCategoryId): BillCategory | undefined {
    return BILL_CATEGORIES.find((c) => c.id === id);
  }
  protected iconOf(b: Biller): string {
    return this.categoryOf(b.category)?.icon ?? 'receipt';
  }
  protected consumerLabel(id?: BillCategoryId | null): string {
    return (id && CONSUMER_LABEL[id]) || 'Consumer number';
  }
  protected daysUntil(iso: string): number {
    const d = new Date(iso);
    const t = new Date();
    d.setHours(0, 0, 0, 0);
    t.setHours(0, 0, 0, 0);
    return Math.round((d.getTime() - t.getTime()) / DAY);
  }
  protected dueLabel(b: Biller): string {
    if (b.status === 'paid') return b.autopay ? `Next bill auto-pays around ${this.shortDate(b.dueDate)}` : 'Paid · no amount due';
    const d = this.daysUntil(b.dueDate);
    if (d < 0) return `Overdue by ${-d} day${d === -1 ? '' : 's'}`;
    if (d === 0) return 'Due today';
    if (d === 1) return 'Due tomorrow';
    return `Due in ${d} days`;
  }
  protected tone(b: Biller): string {
    return b.status === 'overdue' ? 'neg' : b.status === 'paid' ? 'pos' : this.daysUntil(b.dueDate) <= 3 ? 'warn' : 'info';
  }
  private shortDate(iso: string): string {
    return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }
  protected maskConsumer(n: string): string {
    const s = n.replace(/\s/g, '');
    return s.length > 6 ? '••' + s.slice(-4) : s;
  }
  private prettyPhone(d: string): string {
    return d.length === 10 ? `${d.slice(0, 5)} ${d.slice(5)}` : d;
  }
  private defaultAccount(min = 0): string {
    const list = this.store.liquidAccounts();
    const primary = this.store.primaryAccount();
    if (primary && primary.type !== 'fixed-deposit' && primary.balance >= min) return primary.id;
    return (list.find((a) => a.balance >= min) ?? primary ?? list[0])?.id ?? '';
  }
  private errorText(e: unknown): string {
    return e instanceof Error && e.message ? e.message : 'Something went wrong. Please try again.';
  }
  protected numberFrom(e: Event): number {
    const v = (e.target as HTMLInputElement).value.replace(/[^\d.]/g, '');
    return v ? Math.round(parseFloat(v) * 100) / 100 : 0;
  }
  protected valueOf(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }
  protected trackAccount(a: Account): string {
    return a.id;
  }

  // ── Category grid ──
  protected pickCategory(c: BillCategory): void {
    if (c.id === 'mobile') this.openRecharge();
    else this.openAdd(c);
  }

  // ── AutoPay ──
  protected async toggleAutopay(b: Biller, on: boolean): Promise<void> {
    this.toggling.set(b.id);
    try {
      await this.store.saveBiller({ ...b, autopay: on });
      if (on) this.toast.success('AutoPay is on', `${b.nickname} will be paid automatically on the due date from your primary account.`);
      else this.toast.info('AutoPay turned off', `We’ll remind you before ${b.nickname} is due.`);
    } catch (e) {
      this.toast.error('Could not update AutoPay', this.errorText(e));
    } finally {
      this.toggling.set(null);
    }
  }

  // ── Pay ──
  protected openPay(b: Biller): void {
    this.payBiller.set(b);
    this.payAmount.set(b.amountDue);
    this.payAccountId.set(this.defaultAccount(b.amountDue));
    this.payError.set('');
    this.payTxn.set(null);
    this.payBusy.set(false);
    this.payStage.set('fetch');
    this.payOpen.set(true);
    setTimeout(() => {
      if (this.payOpen() && this.payStage() === 'fetch' && this.payBiller()?.id === b.id) this.payStage.set('details');
    }, 1100);
  }

  protected setPayAmount(v: number): void {
    this.payAmount.set(v);
    this.payError.set('');
  }

  protected async confirmPay(): Promise<void> {
    const b = this.payBiller();
    if (!b || this.payBusy()) return;
    if (this.payInvalid()) {
      this.payError.set(this.payInvalid());
      return;
    }
    this.payBusy.set(true);
    this.payError.set('');
    try {
      const txn = await this.store.payBill(b.id, this.payAmount(), this.payAccountId());
      this.payTxn.set(txn);
      this.payStage.set('done');
    } catch (e) {
      this.payError.set(this.errorText(e));
    } finally {
      this.payBusy.set(false);
    }
  }

  protected payReceipt(): void {
    const t = this.payTxn();
    const b = this.payBiller();
    if (!t || !b) return;
    downloadReceipt({ title: `${b.provider} bill payment`, amount: t.amount, direction: 'debit', status: t.status, reference: t.reference, date: t.date, rows: this.payRows() });
    this.toast.success('Receipt downloaded', 'Open it and press Ctrl + P to save as PDF.');
  }

  // ── Add biller ──
  protected openAdd(c: BillCategory | null): void {
    this.addCategory.set(c);
    this.addProvider.set(c ? (BILL_PROVIDERS[c.id]?.[0] ?? '') : '');
    this.addConsumer.set('');
    this.addNickname.set('');
    this.addAutopay.set(false);
    this.addTouched.set(false);
    this.addSaved.set(null);
    this.addStage.set(c ? 'details' : 'category');
    this.addOpen.set(true);
  }

  protected chooseAddCategory(c: BillCategory): void {
    if (c.id === 'mobile') {
      this.addOpen.set(false);
      this.openRecharge();
      return;
    }
    this.addCategory.set(c);
    this.addProvider.set(BILL_PROVIDERS[c.id]?.[0] ?? '');
    this.addTouched.set(false);
    this.addStage.set('details');
  }

  protected async saveNewBiller(): Promise<void> {
    this.addTouched.set(true);
    const c = this.addCategory();
    if (!c || !this.addValid()) return;
    this.addStage.set('fetching');
    const consumer = this.addConsumer().trim().toUpperCase();
    const seed = [...consumer].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) % 100_000, 7);
    const [lo, hi] = BILL_RANGE[c.id] ?? [500, 2500];
    const amount = Math.round((lo + (seed % 1000) / 1000 * (hi - lo)) / 10) * 10;
    const due = new Date(Date.now() + 10 * DAY);
    due.setHours(10, 0, 0, 0);
    const biller: Biller = {
      id: 'b' + Date.now().toString(36),
      category: c.id,
      provider: this.addProvider(),
      consumerNumber: consumer,
      nickname: this.addNickname().trim() || `${c.label} · ${this.addProvider()}`,
      amountDue: amount,
      dueDate: due.toISOString(),
      status: 'due',
      autopay: this.addAutopay(),
    };
    try {
      await new Promise((r) => setTimeout(r, 900)); // "fetching from the biller"
      const saved = await this.store.saveBiller(biller);
      this.addSaved.set(saved);
      this.addStage.set('done');
      void this.store.notify({ kind: 'reminder', title: `${saved.provider} biller added`, body: `${formatINR(saved.amountDue)} due on ${this.shortDate(saved.dueDate)}.`, link: '/app/bills' });
    } catch (e) {
      this.addStage.set('details');
      this.toast.error('Could not add biller', this.errorText(e));
    }
  }

  protected payNewBiller(): void {
    const b = this.addSaved();
    this.addOpen.set(false);
    if (b) setTimeout(() => this.openPay(this.store.billers().find((x) => x.id === b.id) ?? b), 220);
  }

  // ── Recharge ──
  protected openRecharge(): void {
    const own = (this.store.profile()?.phone ?? '').replace(/\D/g, '').slice(-10);
    this.rcNumber.set(/^[6-9]\d{9}$/.test(own) ? own : '');
    this.rcOperator.set('');
    this.rcPlan.set(PLANS[1]);
    this.rcAccountId.set(this.defaultAccount(PLANS[1].price));
    this.rcError.set('');
    this.rcTxn.set(null);
    this.rcBusy.set(false);
    this.rcStage.set('form');
    this.rcOpen.set(true);
  }

  protected setRcNumber(v: string): void {
    this.rcNumber.set(v.replace(/\D/g, '').slice(0, 10));
    this.rcOperator.set('');
    this.rcError.set('');
  }

  protected async confirmRecharge(): Promise<void> {
    const plan = this.rcPlan();
    if (!plan || !this.rcValid() || this.rcBusy()) return;
    this.rcBusy.set(true);
    this.rcError.set('');
    const num = this.rcDigits();
    const provider = `${this.rcOp()} Prepaid`;
    try {
      // A prepaid number is saved as a mobile biller so it shows up for one-tap repeat recharges.
      const existing = this.store.billers().find((b) => b.category === 'mobile' && b.consumerNumber.replace(/\D/g, '') === num && b.provider === provider);
      const biller = await this.store.saveBiller({
        id: existing?.id ?? 'b' + Date.now().toString(36),
        category: 'mobile',
        provider,
        consumerNumber: this.prettyPhone(num),
        nickname: existing?.nickname ?? `Prepaid ${num.slice(-4)}`,
        amountDue: plan.price,
        dueDate: new Date().toISOString(),
        status: 'due',
        autopay: existing?.autopay ?? false,
      });
      const txn = await this.store.payBill(biller.id, plan.price, this.rcAccountId());
      this.rcTxn.set(txn);
      this.rcStage.set('done');
    } catch (e) {
      this.rcError.set(this.errorText(e));
    } finally {
      this.rcBusy.set(false);
    }
  }

  protected rcReceipt(): void {
    const t = this.rcTxn();
    if (!t) return;
    downloadReceipt({ title: `${this.rcOp()} prepaid recharge`, amount: t.amount, direction: 'debit', status: t.status, reference: t.reference, date: t.date, rows: this.rcRows() });
    this.toast.success('Receipt downloaded', 'Open it and press Ctrl + P to save as PDF.');
  }

  // ── Recent ──
  protected openTxn(t: Transaction): void {
    this.selected.set(t);
    this.detailOpen.set(true);
  }
}
