import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReceiptRow } from '../utils/files';
import { Money } from './money';

/**
 * Animated "payment successful" receipt used at the end of every money flow.
 * Project action buttons into it:
 *   <nx-success-receipt title="Sent to Rohan" [amount]="500" [rows]="rows" reference="NXA…">
 *     <button class="btn btn-primary">Done</button>
 *   </nx-success-receipt>
 */
@Component({
  selector: 'nx-success-receipt',
  imports: [Money],
  template: `
    <div class="burst" aria-hidden="true">
      @for (c of confetti; track $index) {
        <i [style.--x]="c.x" [style.--y]="c.y" [style.--r]="c.r" [style.background]="c.color" [style.animation-delay]="c.d"></i>
      }
    </div>
    <div class="tick" [class.pending]="pending()" aria-hidden="true">
      <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" /><path [attr.d]="pending() ? 'M26 14v13l8 5' : 'M15 27l7 7 15-16'" /></svg>
    </div>
    <p class="status" role="status">{{ status() }}</p>
    <div class="amt"><nx-money [value]="amount()" [split]="true" [alwaysVisible]="true" /></div>
    <p class="title">{{ title() }}</p>
    @if (rows().length || reference()) {
      <dl class="rows">
        @for (r of rows(); track r.label) {
          <div><dt>{{ r.label }}</dt><dd>{{ r.value }}</dd></div>
        }
        @if (reference()) {
          <div><dt>Reference</dt><dd class="num">{{ reference() }}</dd></div>
        }
      </dl>
    }
    <div class="actions"><ng-content /></div>
  `,
  styles: `
    :host {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 12px 0 4px;
    }
    .tick {
      width: 84px;
      height: 84px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      background: var(--grad-mint);
      box-shadow: 0 18px 40px -12px rgba(16, 185, 129, 0.6);
      animation: pop 520ms var(--ease-spring) both;
      &.pending {
        background: linear-gradient(135deg, #fbbf24, #f59e0b);
        box-shadow: 0 18px 40px -12px rgba(245, 158, 11, 0.6);
      }
      svg {
        width: 52px;
        height: 52px;
        fill: none;
        stroke: #fff;
        stroke-width: 4;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      circle {
        stroke-opacity: 0.25;
        stroke-width: 2;
      }
      path {
        stroke-dasharray: 40;
        stroke-dashoffset: 40;
        animation: draw 420ms 320ms var(--ease-out) forwards;
      }
    }
    .status {
      margin: 18px 0 4px;
      font-weight: 700;
      color: var(--pos);
      font-size: 14px;
      letter-spacing: 0.02em;
    }
    .tick.pending + .status {
      color: var(--warn);
    }
    .amt {
      font: 800 2.6rem/1.1 var(--font-display);
      letter-spacing: -0.03em;
      animation: rise 500ms 200ms var(--ease-out) both;
    }
    .title {
      margin: 6px 0 0;
      color: var(--text-2);
      font-weight: 500;
    }
    .rows {
      width: 100%;
      margin: 22px 0 0;
      padding: 6px 18px;
      border-radius: 18px;
      background: var(--surface-2);
      border: 1px dashed var(--border-strong);
      text-align: left;
      animation: rise 500ms 320ms var(--ease-out) both;
      > div {
        display: flex;
        justify-content: space-between;
        gap: 16px;
        padding: 10px 0;
        font-size: 13.5px;
        & + div {
          border-top: 1px solid var(--hairline);
        }
      }
      dt {
        color: var(--text-3);
      }
      dd {
        margin: 0;
        font-weight: 600;
        text-align: right;
        word-break: break-word;
      }
    }
    .actions {
      width: 100%;
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px;
      margin-top: 22px;
      &:empty {
        display: none;
      }
      ::ng-deep > .btn {
        flex: 1 1 140px;
      }
    }
    .burst {
      position: absolute;
      top: 54px;
      left: 50%;
      pointer-events: none;
      i {
        position: absolute;
        width: 8px;
        height: 12px;
        border-radius: 2px;
        opacity: 0;
        animation: confetti 1100ms var(--ease-out) forwards;
      }
    }
    @keyframes pop {
      from { scale: 0.3; opacity: 0; }
    }
    @keyframes draw {
      to { stroke-dashoffset: 0; }
    }
    @keyframes rise {
      from { opacity: 0; translate: 0 10px; }
    }
    @keyframes confetti {
      0% { opacity: 1; transform: translate(0, 0) rotate(0); }
      100% { opacity: 0; transform: translate(var(--x), var(--y)) rotate(var(--r)); }
    }
    @media (prefers-reduced-motion: reduce) {
      .burst {
        display: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuccessReceipt {
  readonly amount = input.required<number>();
  readonly title = input('');
  readonly status = input('Payment successful');
  readonly pending = input(false);
  readonly reference = input('');
  readonly rows = input<ReceiptRow[]>([]);

  protected readonly confetti = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2;
    const dist = 90 + (i % 3) * 30;
    const colors = ['#7c5cff', '#22d3ee', '#f472b6', '#34d399', '#fbbf24'];
    return {
      x: `${Math.cos(angle) * dist}px`,
      y: `${Math.sin(angle) * dist * 0.7}px`,
      r: `${(i * 67) % 360}deg`,
      color: colors[i % colors.length],
      d: `${200 + (i % 4) * 40}ms`,
    };
  });
}
