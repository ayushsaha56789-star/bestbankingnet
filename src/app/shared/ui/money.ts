import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { BankStore } from '../../core/services/bank.store';
import { formatINR } from '../pipes/inr.pipe';

/**
 * Displays an INR amount with an animated count-up, split rupees/paise
 * styling, and automatic blur when privacy mode is on.
 */
@Component({
  selector: 'nx-money',
  template: `<span class="money num" [class.privacy-blur]="hidden()" [attr.aria-label]="label()">
    @if (split()) {
      <span class="whole">{{ wholePart() }}</span><span class="paise">{{ paisePart() }}</span>
    } @else {
      {{ text() }}
    }
  </span>`,
  styles: `
    .money {
      white-space: nowrap;
    }
    .paise {
      opacity: 0.5;
      font-size: 0.62em;
      margin-left: 1px;
      letter-spacing: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Money {
  readonly value = input.required<number>();
  readonly compact = input(false);
  /** Render paise smaller than rupees (hero numbers). */
  readonly split = input(false);
  readonly animate = input(true);
  readonly sign = input(false);
  /** Ignore global privacy mode (e.g. inside receipts). */
  readonly alwaysVisible = input(false);

  private readonly store = inject(BankStore);
  private readonly shown = signal(0);
  private raf = 0;

  protected readonly hidden = computed(() => this.store.privacy() && !this.alwaysVisible());
  protected readonly text = computed(() => formatINR(this.shown(), { compact: this.compact(), sign: this.sign(), decimals: this.compact() ? undefined : !Number.isInteger(this.value()) }));
  protected readonly wholePart = computed(() => {
    const t = formatINR(this.shown(), { decimals: true, sign: this.sign() });
    return t.slice(0, t.lastIndexOf('.'));
  });
  protected readonly paisePart = computed(() => {
    const t = formatINR(this.shown(), { decimals: true });
    return t.slice(t.lastIndexOf('.'));
  });
  protected readonly label = computed(() => (this.hidden() ? 'Amount hidden' : formatINR(this.value())));

  constructor() {
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.raf));
    effect(() => {
      const target = this.value();
      const from = untracked(this.shown);
      if (!this.animate() || matchMedia('(prefers-reduced-motion: reduce)').matches || from === target) {
        this.shown.set(target);
        return;
      }
      cancelAnimationFrame(this.raf);
      const start = performance.now();
      const dur = from === 0 ? 1100 : 700;
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 4);
        const v = from + (target - from) * eased;
        this.shown.set(p === 1 ? target : Math.round(v * 100) / 100);
        if (p < 1) this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    });
  }
}
