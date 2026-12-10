import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { Icon } from './icon';

/**
 * Secure PIN entry with dot indicators and an on-screen keypad. Also accepts
 * the physical keyboard while focused. Emits `completed` with the PIN when
 * all digits are entered; call `reject()` to shake and clear.
 *
 *   <nx-pin-pad #pad [length]="4" label="Enter UPI PIN" (completed)="check($event, pad)" />
 */
@Component({
  selector: 'nx-pin-pad',
  imports: [Icon],
  host: {
    tabindex: '0',
    role: 'group',
    '[attr.aria-label]': 'label()',
    '(keydown)': 'onKey($event)',
  },
  template: `
    @if (label()) {
      <p class="label">{{ label() }}</p>
    }
    <div class="dots" [class.shake]="shake()" [class.busy]="busy()" aria-live="polite" [attr.aria-label]="value().length + ' of ' + length() + ' digits entered'">
      @for (i of slots(); track i) {
        <span class="dot" [class.on]="i < value().length"></span>
      }
    </div>
    <div class="keys">
      @for (k of keys; track k) {
        <button type="button" class="key" (click)="press(k)" [disabled]="busy()">{{ k }}</button>
      }
      <span></span>
      <button type="button" class="key" (click)="press('0')" [disabled]="busy()">0</button>
      <button type="button" class="key back" (click)="back()" [disabled]="busy() || !value().length" aria-label="Delete digit">
        <nx-icon name="arrow-left" [size]="20" />
      </button>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
      outline: none;
    }
    .label {
      margin: 0;
      font-weight: 600;
      color: var(--text-2);
      font-size: 14px;
    }
    .dots {
      display: flex;
      gap: 16px;
      &.shake {
        animation: shake 380ms var(--ease);
      }
      &.busy .dot.on {
        animation: pulse 900ms ease-in-out infinite;
      }
    }
    .dot {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      border: 2px solid var(--border-strong);
      transition: all var(--dur-2) var(--ease-spring);
      &.on {
        background: var(--grad-brand);
        border-color: transparent;
        scale: 1.12;
        box-shadow: 0 4px 12px -2px rgba(106, 76, 226, 0.5);
      }
    }
    .shake .dot.on {
      background: var(--neg);
    }
    .keys {
      display: grid;
      grid-template-columns: repeat(3, 72px);
      gap: 10px 18px;
    }
    .key {
      height: 60px;
      border-radius: 18px;
      font: 700 1.45rem/1 var(--font-display);
      color: var(--text);
      background: var(--surface-2);
      border: 1px solid var(--border);
      transition: background var(--dur-1), transform var(--dur-1);
      &:hover:not(:disabled) {
        background: var(--surface-3);
      }
      &:active:not(:disabled) {
        transform: scale(0.94);
      }
      &:disabled {
        opacity: 0.5;
      }
      &.back {
        background: transparent;
        border-color: transparent;
        display: grid;
        place-items: center;
        color: var(--text-2);
      }
    }
    :host:focus-visible .dots {
      outline: 2px solid var(--brand);
      outline-offset: 8px;
      border-radius: 8px;
    }
    @keyframes shake {
      0%, 100% { translate: 0; }
      20%, 60% { translate: -8px 0; }
      40%, 80% { translate: 8px 0; }
    }
    @keyframes pulse {
      50% { opacity: 0.45; }
    }
    @media (max-width: 380px) {
      .keys {
        grid-template-columns: repeat(3, 64px);
        gap: 8px 14px;
      }
      .key {
        height: 54px;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PinPad {
  readonly length = input(4);
  readonly label = input('');
  /** Show a loading pulse and lock input (while verifying). */
  readonly busy = input(false);
  readonly completed = output<string>();

  protected readonly keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  protected readonly value = signal('');
  protected readonly shake = signal(false);
  protected readonly slots = () => Array.from({ length: this.length() }, (_, i) => i);

  protected press(d: string): void {
    if (this.busy() || this.value().length >= this.length()) return;
    this.value.update((v) => v + d);
    if (this.value().length === this.length()) this.completed.emit(this.value());
  }

  protected back(): void {
    this.value.update((v) => v.slice(0, -1));
  }

  protected onKey(e: KeyboardEvent): void {
    if (/^\d$/.test(e.key)) {
      e.preventDefault();
      this.press(e.key);
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      this.back();
    }
  }

  /** Wrong PIN: shake, then clear. */
  reject(): void {
    this.shake.set(true);
    setTimeout(() => {
      this.shake.set(false);
      this.value.set('');
    }, 420);
  }

  clear(): void {
    this.value.set('');
  }
}
