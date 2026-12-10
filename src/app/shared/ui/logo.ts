import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'nx-logo',
  template: `
    <span class="mark" [style.width.px]="size()" [style.height.px]="size()">
      <svg viewBox="0 0 40 40" [attr.width]="size()" [attr.height]="size()" aria-hidden="true">
        <defs>
          <linearGradient id="nx-logo-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#b79cff" />
            <stop offset=".5" stop-color="#6d5cff" />
            <stop offset="1" stop-color="#3b82f6" />
          </linearGradient>
          <linearGradient id="nx-logo-s" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#fff" stop-opacity=".45" />
            <stop offset="1" stop-color="#fff" stop-opacity="0" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="12" fill="url(#nx-logo-g)" />
        <rect x="1" y="1" width="38" height="19" rx="11" fill="url(#nx-logo-s)" opacity=".5" />
        <path d="M13 27.5V12.5l14 15V12.5" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </span>
    @if (wordmark()) {
      <span class="word" [style.font-size.px]="size() * 0.56">Nexa<b>Bank</b></span>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 10px;
    }
    .mark {
      display: inline-block;
      border-radius: 30%;
      box-shadow: 0 8px 22px -8px rgba(109, 92, 255, 0.8);
      flex-shrink: 0;
    }
    .word {
      font-family: var(--font-display);
      font-weight: 700;
      letter-spacing: -0.03em;
      color: var(--text);
      b {
        font-weight: 800;
        background: var(--grad-brand);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Logo {
  readonly size = input(36);
  readonly wordmark = input(true);
}
