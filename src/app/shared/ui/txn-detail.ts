import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { Router } from '@angular/router';
import { CATEGORIES } from '../../core/data/categories';
import { Transaction } from '../../core/models/banking.models';
import { BankStore } from '../../core/services/bank.store';
import { ToastService } from '../../core/services/toast.service';
import { MaskPipe } from '../pipes/inr.pipe';
import { copyText, downloadReceipt } from '../utils/files';
import { Icon } from './icon';
import { Modal } from './modal';
import { Money } from './money';

/**
 * Transaction detail sheet shared by the dashboard, accounts and payment pages.
 *   <nx-txn-detail [(open)]="detailOpen" [txn]="selected()" />
 */
@Component({
  selector: 'nx-txn-detail',
  imports: [Modal, Icon, Money, MaskPipe, DatePipe],
  template: `
    <nx-modal [(open)]="open" [title]="txn()?.title ?? ''" [subtitle]="txn()?.subtitle ?? ''" [icon]="icon()" size="sm">
      @if (txn(); as t) {
        <div class="tx-amount" [class.pos]="t.type === 'credit'">
          <nx-money [value]="t.type === 'credit' ? t.amount : -t.amount" [sign]="true" [split]="true" [animate]="false" [alwaysVisible]="true" />
          <span class="badge" [class.success]="t.status === 'success'" [class.warn]="t.status === 'pending'" [class.danger]="t.status === 'failed'">
            <nx-icon [name]="t.status === 'success' ? 'circle-check' : t.status === 'pending' ? 'clock' : 'circle-x'" [size]="12" />
            {{ statusLabel() }}
          </span>
        </div>
        <dl class="tx-details">
          <div><dt>Date</dt><dd>{{ t.date | date: 'd MMM y, h:mm a' }}</dd></div>
          <div><dt>Category</dt><dd>{{ categoryLabel() }}</dd></div>
          <div><dt>Mode</dt><dd>{{ t.mode }}</dd></div>
          @if (account(); as a) {
            <div><dt>Account</dt><dd>{{ a.name }} {{ a.number | mask }}</dd></div>
          }
          @if (t.balanceAfter != null) {
            <div><dt>Balance after</dt><dd><nx-money [value]="t.balanceAfter" [animate]="false" /></dd></div>
          }
          <div>
            <dt>Reference</dt>
            <dd class="ref"><span class="num">{{ t.reference }}</span><button class="icon-btn sm" (click)="copyRef(t.reference)" aria-label="Copy reference"><nx-icon name="copy" [size]="15" /></button></dd>
          </div>
          @if (t.note) {
            <div><dt>Note</dt><dd>{{ t.note }}</dd></div>
          }
        </dl>
      }
      <footer modal-footer class="tx-foot">
        @if (txn(); as t) {
          <button class="btn btn-ghost btn-sm" (click)="reportIssue()"><nx-icon name="life-buoy" [size]="16" /> Report issue</button>
          <span class="grow"></span>
          <button class="btn btn-secondary btn-sm" (click)="receipt(t)"><nx-icon name="download" [size]="16" /> Receipt</button>
          @if (canRepeat()) {
            <button class="btn btn-primary btn-sm" (click)="repeat(t)"><nx-icon name="repeat" [size]="16" /> Pay again</button>
          }
        }
      </footer>
    </nx-modal>
  `,
  styles: `
    .tx-amount {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      padding: 8px 0 20px;
      font: 800 2.2rem/1.1 var(--font-display);
      letter-spacing: -0.03em;
      &.pos {
        color: var(--pos);
      }
    }
    .tx-details {
      margin: 0;
      display: grid;
      border-top: 1px solid var(--hairline);
      > div {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        padding: 11px 0;
        border-bottom: 1px solid var(--hairline);
        font-size: 13.5px;
      }
      dt {
        color: var(--text-3);
      }
      dd {
        margin: 0;
        font-weight: 600;
        text-align: right;
      }
      .ref {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12.5px;
      }
    }
    .tx-foot {
      align-items: center;
      padding-top: 18px !important;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TxnDetail {
  private readonly store = inject(BankStore);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly open = model(false);
  readonly txn = input<Transaction | null>(null);

  protected readonly icon = computed(() => {
    const t = this.txn();
    return t ? (CATEGORIES[t.category]?.icon ?? 'wallet') : null;
  });
  protected readonly categoryLabel = computed(() => {
    const t = this.txn();
    return t ? (CATEGORIES[t.category]?.label ?? t.category) : '';
  });
  protected readonly account = computed(() => {
    const t = this.txn();
    return t ? this.store.accountById(t.accountId) : undefined;
  });
  protected readonly canRepeat = computed(() => {
    const t = this.txn();
    return !!t && t.type === 'debit' && ['UPI', 'IMPS', 'NEFT', 'RTGS'].includes(t.mode);
  });
  protected readonly statusLabel = computed(() => {
    const s = this.txn()?.status;
    return s === 'success' ? 'Successful' : s === 'pending' ? 'Pending' : 'Failed';
  });

  protected async copyRef(ref: string): Promise<void> {
    await copyText(ref);
    this.toast.success('Reference copied', ref);
  }

  protected receipt(t: Transaction): void {
    const a = this.account();
    downloadReceipt({
      title: t.title,
      amount: t.amount,
      direction: t.type,
      status: t.status,
      reference: t.reference,
      date: t.date,
      rows: [
        { label: 'Details', value: t.subtitle },
        { label: 'Category', value: this.categoryLabel() },
        { label: 'Mode', value: t.mode },
        ...(a ? [{ label: 'Account', value: `${a.name} ••••${a.number.slice(-4)}` }] : []),
        ...(t.note ? [{ label: 'Note', value: t.note }] : []),
      ],
    });
    this.toast.success('Receipt downloaded', 'Open it and press Ctrl + P to save as PDF.');
  }

  protected repeat(t: Transaction): void {
    this.open.set(false);
    if (t.category === 'bills') {
      const biller = this.store.billers().find((b) => b.provider === t.title && t.subtitle?.startsWith(b.nickname));
      this.router.navigate(['/app/bills'], { queryParams: biller ? { pay: biller.id } : {} });
      return;
    }
    const payee = this.store.payees().find((p) => p.name === t.title);
    this.router.navigate(['/app/transfers'], { queryParams: payee ? { payee: payee.id, amount: t.amount } : { amount: t.amount } });
  }

  protected reportIssue(): void {
    this.open.set(false);
    this.router.navigate(['/app/help'], { queryParams: { article: 'failed-payment' } });
  }
}
