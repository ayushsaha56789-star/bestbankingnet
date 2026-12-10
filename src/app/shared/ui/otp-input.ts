import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, input, model, output } from '@angular/core';

/**
 * Six-box one-time-code input. Typing advances, Backspace walks back,
 * arrow keys move, and pasting a full code fills every box at once.
 */
@Component({
  selector: 'nx-otp-input',
  template: `
    <div class="otp" [class.invalid]="invalid()" role="group" [attr.aria-label]="label()">
      @for (i of slots(); track i) {
        <input
          #box
          class="box"
          [class.filled]="!!chars()[i]"
          inputmode="numeric"
          autocomplete="one-time-code"
          maxlength="1"
          [attr.aria-label]="'Digit ' + (i + 1) + ' of ' + length()"
          [value]="chars()[i] ?? ''"
          [disabled]="disabled()"
          (input)="onInput(i, $event)"
          (keydown)="onKey(i, $event)"
          (paste)="onPaste($event)"
          (focus)="box.select()"
        />
      }
    </div>
  `,
  styles: `
    .otp {
      display: grid;
      grid-template-columns: repeat(var(--n, 6), minmax(0, 1fr));
      gap: 10px;
      max-width: 380px;
    }
    .box {
      width: 100%;
      aspect-ratio: 1 / 1.12;
      max-height: 62px;
      border-radius: 14px;
      border: 1.5px solid var(--border);
      background: var(--surface-2);
      color: var(--text);
      text-align: center;
      font: 700 24px/1 var(--font-display);
      outline: none;
      caret-color: var(--brand);
      transition:
        border-color var(--dur-2) var(--ease),
        box-shadow var(--dur-2) var(--ease),
        transform var(--dur-2) var(--ease-spring);
      &:focus {
        border-color: var(--brand);
        background: var(--surface);
        box-shadow: 0 0 0 4px var(--brand-tint);
        transform: translateY(-2px);
      }
      &.filled {
        border-color: var(--border-strong);
        background: var(--surface);
      }
    }
    .otp.invalid {
      animation: shake 380ms var(--ease);
      .box {
        border-color: var(--neg);
        box-shadow: 0 0 0 3px var(--neg-tint);
      }
    }
    @keyframes shake {
      20%,
      60% {
        transform: translateX(-6px);
      }
      40%,
      80% {
        transform: translateX(6px);
      }
    }
    @media (max-width: 400px) {
      .otp {
        gap: 7px;
      }
      .box {
        font-size: 20px;
        border-radius: 12px;
      }
    }
  `,
  host: { '[style.--n]': 'length()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OtpInput {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly value = model('');
  readonly length = input(6);
  readonly invalid = input(false);
  readonly disabled = input(false);
  readonly autofocus = input(true);
  readonly label = input('Verification code');
  /** Emits the full code once every box is filled. */
  readonly completed = output<string>();

  protected readonly slots = computed(() => Array.from({ length: this.length() }, (_, i) => i));
  protected readonly chars = computed(() => this.value().split(''));

  constructor() {
    afterNextRender(() => {
      if (this.autofocus()) this.focus(0);
    });
  }

  focus(i: number): void {
    const boxes = this.host.nativeElement.querySelectorAll<HTMLInputElement>('input');
    boxes[Math.max(0, Math.min(i, boxes.length - 1))]?.focus();
  }

  clear(): void {
    this.value.set('');
    this.focus(0);
  }

  private setAt(i: number, ch: string): void {
    const arr = Array.from({ length: this.length() }, (_, k) => this.chars()[k] ?? '');
    arr[i] = ch;
    // Keep the code contiguous: drop anything after the first gap.
    const firstGap = arr.indexOf('');
    const next = (firstGap === -1 ? arr : arr.slice(0, Math.max(firstGap, i + (ch ? 1 : 0)))).join('');
    this.value.set(next);
    this.emitIfDone();
  }

  private emitIfDone(): void {
    if (this.value().length === this.length()) this.completed.emit(this.value());
  }

  protected onInput(i: number, e: Event): void {
    const el = e.target as HTMLInputElement;
    const digits = el.value.replace(/\D/g, '');
    if (!digits) {
      el.value = this.chars()[i] ?? '';
      return;
    }
    if (digits.length > 1) {
      // Autofill or fast typing can drop several digits into one box.
      this.fill(digits, i);
      return;
    }
    // Typing into a later box when earlier ones are empty fills the first gap instead.
    const target = Math.min(i, this.value().length);
    this.setAt(target, digits);
    el.value = this.chars()[i] ?? '';
    this.focus(target + 1);
  }

  protected onKey(i: number, e: KeyboardEvent): void {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (this.chars()[i]) {
        this.value.set(this.value().slice(0, i));
      } else if (i > 0) {
        this.value.set(this.value().slice(0, i - 1));
        this.focus(i - 1);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.focus(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      this.focus(Math.min(i + 1, this.value().length));
    }
  }

  protected onPaste(e: ClipboardEvent): void {
    const digits = (e.clipboardData?.getData('text') ?? '').replace(/\D/g, '');
    if (!digits) return;
    e.preventDefault();
    this.fill(digits, 0);
  }

  private fill(digits: string, from: number): void {
    const start = Math.min(from, this.value().length);
    const next = (this.value().slice(0, start) + digits).slice(0, this.length());
    this.value.set(next);
    this.focus(next.length);
    this.emitIfDone();
  }
}
