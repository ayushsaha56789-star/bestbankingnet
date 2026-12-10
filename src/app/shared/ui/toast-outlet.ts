import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';
import { Icon } from './icon';

const ICON = { success: 'circle-check', error: 'circle-x', info: 'info', warning: 'triangle-alert' } as const;

@Component({
  selector: 'nx-toast-outlet',
  imports: [Icon],
  template: `
    <div class="stack" aria-live="polite">
      @for (t of toasts.toasts(); track t.id) {
        <div class="toast glass" [class]="t.kind" animate.enter="anim-slide-in" animate.leave="anim-slide-out" role="status">
          <span class="ico"><nx-icon [name]="icon[t.kind]" [size]="18" /></span>
          <div class="grow">
            <strong>{{ t.title }}</strong>
            @if (t.message) {
              <p>{{ t.message }}</p>
            }
          </div>
          @if (t.action) {
            <button class="link-btn" (click)="t.action.run(); toasts.dismiss(t.id)">{{ t.action.label }}</button>
          }
          <button class="icon-btn sm" (click)="toasts.dismiss(t.id)" aria-label="Dismiss"><nx-icon name="x" [size]="15" /></button>
          <span class="bar"></span>
        </div>
      }
    </div>
  `,
  styles: `
    .stack {
      position: fixed;
      top: 18px;
      right: 18px;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      gap: 10px;
      width: min(380px, calc(100vw - 36px));
    }
    .toast {
      position: relative;
      overflow: hidden;
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 12px 14px 14px;
      border-radius: 16px;
      border: 1px solid var(--border);
      background: var(--glass-strong);
      box-shadow: var(--shadow-lg);
    }
    .ico {
      width: 32px;
      height: 32px;
      border-radius: 10px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .success .ico {
      background: var(--pos-tint);
      color: var(--pos);
    }
    .error .ico {
      background: var(--neg-tint);
      color: var(--neg);
    }
    .info .ico {
      background: var(--brand-tint);
      color: var(--brand);
    }
    .warning .ico {
      background: var(--warn-tint);
      color: var(--warn);
    }
    strong {
      font-size: 14px;
      display: block;
      margin-top: 5px;
    }
    p {
      font-size: 12.5px;
      color: var(--text-2);
      margin-top: 2px;
    }
    .link-btn {
      margin-top: 6px;
    }
    .bar {
      position: absolute;
      left: 0;
      bottom: 0;
      height: 2px;
      width: 100%;
      background: var(--grad-brand);
      transform-origin: left;
      animation: drain 4.2s linear forwards;
    }
    @keyframes drain {
      to {
        transform: scaleX(0);
      }
    }
    @media (max-width: 640px) {
      .stack {
        top: auto;
        bottom: calc(var(--bottom-nav-h) + 14px);
        right: 12px;
        width: calc(100vw - 24px);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastOutlet {
  protected readonly toasts = inject(ToastService);
  protected readonly icon = ICON;
}
