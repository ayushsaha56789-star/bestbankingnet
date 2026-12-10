import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../core/services/theme.service';
import { TooltipDirective } from '../../shared/directives/tooltip.directive';
import { Icon } from '../../shared/ui/icon';
import { Logo } from '../../shared/ui/logo';

/**
 * Split-screen frame for the login and register pages: the form on the left,
 * an aurora art panel on the right (hidden on small screens).
 * Project the art panel's content with the `auth-art` attribute.
 */
@Component({
  selector: 'nx-auth-shell',
  imports: [RouterLink, Icon, Logo, TooltipDirective],
  template: `
    <div class="shell">
      <main class="side-form">
        <header class="top">
          <a routerLink="/" class="brand" aria-label="NexaBank home"><nx-logo [size]="34" /></a>
          <div class="row top-actions">
            <button class="icon-btn" (click)="toggleTheme($event)" [nxTooltip]="theme.isDark() ? 'Light mode' : 'Dark mode'" tooltipPlacement="bottom" aria-label="Toggle theme">
              <nx-icon [name]="theme.isDark() ? 'sun' : 'moon'" [size]="19" />
            </button>
            <a class="btn btn-ghost btn-sm" routerLink="/"><nx-icon name="arrow-left" [size]="16" /> Home</a>
          </div>
        </header>

        <div class="form-area">
          <div class="form-inner" [style.max-width.px]="width()">
            <ng-content />
          </div>
        </div>

        <footer class="legal">
          <span>© 2026 NexaBank. A demo app with fictional data.</span>
          <span class="secure"><nx-icon name="lock" [size]="13" /> 256-bit encrypted</span>
        </footer>
      </main>

      <aside class="art" aria-hidden="true">
        <span class="orb o1"></span>
        <span class="orb o2"></span>
        <span class="orb o3"></span>
        <span class="grid-lines"></span>
        <div class="art-inner">
          <ng-content select="[auth-art]" />
        </div>
      </aside>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .shell {
      min-height: 100dvh;
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
    }
    .side-form {
      display: flex;
      flex-direction: column;
      min-width: 0;
      padding: 24px clamp(20px, 4vw, 56px);
    }
    .top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .top-actions {
      gap: 6px;
    }
    .form-area {
      flex: 1;
      display: grid;
      place-items: center;
      padding: 32px 0;
    }
    .form-inner {
      width: 100%;
      animation: fade-up 600ms var(--ease-out) both;
    }
    .legal {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      font-size: 12px;
      color: var(--text-3);
    }
    .secure {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .art {
      position: relative;
      overflow: hidden;
      isolation: isolate;
      margin: 12px 12px 12px 0;
      border-radius: var(--r-xl);
      background: #0d0b24;
      color: #fff;
      display: grid;
      place-items: center;
    }
    .orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(70px);
      z-index: -1;
      animation: drift 16s ease-in-out infinite alternate;
    }
    .o1 {
      width: 460px;
      height: 460px;
      background: #7c3aed;
      top: -140px;
      left: -120px;
      opacity: 0.85;
    }
    .o2 {
      width: 420px;
      height: 420px;
      background: #2563eb;
      bottom: -160px;
      right: -120px;
      opacity: 0.8;
      animation-delay: -6s;
    }
    .o3 {
      width: 260px;
      height: 260px;
      background: #db2777;
      top: 40%;
      left: 45%;
      opacity: 0.45;
      animation-delay: -11s;
    }
    .grid-lines {
      position: absolute;
      inset: 0;
      z-index: -1;
      background-image:
        linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
      background-size: 44px 44px;
      mask-image: radial-gradient(ellipse at center, #000 20%, transparent 75%);
    }
    .art-inner {
      width: min(460px, 86%);
      padding: 40px 0;
    }

    @media (max-width: 1023.98px) {
      .shell {
        grid-template-columns: 1fr;
      }
      .art {
        display: none;
      }
    }
    @media (max-width: 767.98px) {
      .side-form {
        padding: 16px 18px calc(16px + env(safe-area-inset-bottom));
      }
      .form-area {
        place-items: start center;
        padding: 28px 0;
      }
      .legal {
        justify-content: center;
        text-align: center;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .orb {
        animation: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthShell {
  protected readonly theme = inject(ThemeService);
  readonly width = input(420);

  protected toggleTheme(e: MouseEvent): void {
    this.theme.toggle({ x: e.clientX, y: e.clientY });
  }
}
