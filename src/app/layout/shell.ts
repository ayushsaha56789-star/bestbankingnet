import { ChangeDetectionStrategy, Component, DOCUMENT, effect, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { BankStore } from '../core/services/bank.store';
import { OnboardingService } from '../core/services/onboarding.service';
import { BottomNav } from './bottom-nav';
import { CommandPalette } from './command-palette';
import { LayoutService } from './layout.service';
import { Sidebar } from './sidebar';
import { Topbar } from './topbar';
import { Tour } from './tour';
import { Welcome } from './welcome';

/** Authenticated app frame: sidebar, top bar, page outlet, palette, tour and welcome flow. */
@Component({
  selector: 'nx-shell',
  imports: [RouterOutlet, Sidebar, Topbar, BottomNav, CommandPalette, Tour, Welcome],
  template: `
    <div class="ambient" aria-hidden="true"><span class="a1"></span><span class="a2"></span></div>
    <a class="skip" href="#main">Skip to content</a>

    <nx-sidebar />
    @if (layout.isMobile() && layout.drawerOpen()) {
      <div class="scrim" (click)="layout.drawerOpen.set(false)" animate.enter="anim-fade-in" animate.leave="anim-fade-out"></div>
    }

    <div class="frame">
      <nx-topbar />
      <main id="main" class="vt-page" tabindex="-1">
        @if (store.ready()) {
          <router-outlet />
        } @else {
          <div class="page loading" aria-busy="true" aria-label="Loading your accounts">
            <div class="skeleton" style="height: 210px; border-radius: 28px"></div>
            <div class="sk-row">
              @for (i of [1, 2, 3, 4]; track i) {
                <div class="skeleton" style="height: 92px; border-radius: 20px"></div>
              }
            </div>
            <div class="sk-cols">
              <div class="skeleton" style="height: 320px; border-radius: 22px"></div>
              <div class="skeleton" style="height: 320px; border-radius: 22px"></div>
            </div>
          </div>
        }
      </main>
    </div>

    @if (layout.isMobile()) {
      <nx-bottom-nav />
    }
    <nx-command-palette />
    <nx-welcome />
    <nx-tour />
  `,
  styles: `
    :host {
      display: block;
      min-height: 100dvh;
      --side: var(--sidebar-w);
    }
    :host(.rail) {
      --side: var(--sidebar-w-collapsed);
    }
    :host(.mobile) {
      --side: 0px;
    }
    .frame {
      margin-left: var(--side);
      min-height: 100dvh;
      transition: margin-left 320ms var(--ease-out);
    }
    main {
      outline: none;
      padding-bottom: 40px;
    }
    :host(.mobile) main {
      padding-bottom: calc(var(--bottom-nav-h) + 36px + env(safe-area-inset-bottom));
    }
    .ambient {
      position: fixed;
      inset: 0;
      z-index: -1;
      pointer-events: none;
      overflow: hidden;
    }
    .ambient span {
      position: absolute;
      border-radius: 50%;
      filter: blur(90px);
      opacity: 0.5;
    }
    .a1 {
      width: 560px;
      height: 560px;
      top: -260px;
      right: -120px;
      background: radial-gradient(circle, rgba(139, 92, 246, 0.35), transparent 70%);
    }
    .a2 {
      width: 480px;
      height: 480px;
      bottom: -240px;
      left: 10%;
      background: radial-gradient(circle, rgba(59, 130, 246, 0.25), transparent 70%);
    }
    .scrim {
      position: fixed;
      inset: 0;
      z-index: 940;
      background: var(--overlay);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
    }
    .skip {
      position: fixed;
      top: 10px;
      left: 10px;
      z-index: 2000;
      padding: 10px 16px;
      border-radius: 12px;
      background: var(--brand);
      color: #fff;
      font-weight: 600;
      transform: translateY(-160%);
      transition: transform var(--dur-2) var(--ease);
    }
    .skip:focus {
      transform: none;
    }
    .loading {
      display: grid;
      gap: 20px;
    }
    .sk-row {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
    }
    .sk-cols {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
      gap: 20px;
    }
    @media (max-width: 767.98px) {
      .sk-row {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .sk-cols {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
  host: {
    '[class.rail]': 'layout.rail()',
    '[class.mobile]': 'layout.isMobile()',
    '(document:keydown)': 'onKey($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class Shell {
  protected readonly layout = inject(LayoutService);
  protected readonly store = inject(BankStore);
  private readonly onboarding = inject(OnboardingService);
  private readonly doc = inject(DOCUMENT);

  constructor() {
    this.store.load().then(() => this.onboarding.maybeStart());

    // Close the mobile drawer / palette on navigation.
    inject(Router).events.pipe(takeUntilDestroyed()).subscribe((e) => {
      if (e instanceof NavigationEnd) {
        this.layout.drawerOpen.set(false);
        this.layout.paletteOpen.set(false);
      }
    });

    // Lock body scroll while the drawer is open on mobile.
    effect(() => {
      this.doc.body.style.overflow = this.layout.isMobile() && this.layout.drawerOpen() ? 'hidden' : '';
    });
  }

  protected onKey(e: KeyboardEvent): void {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      this.layout.paletteOpen.update((o) => !o);
    } else if (e.key === '/' && !this.isTyping(e)) {
      e.preventDefault();
      this.layout.paletteOpen.set(true);
    } else if (e.key === 'Escape' && this.layout.drawerOpen()) {
      this.layout.drawerOpen.set(false);
    }
  }

  private isTyping(e: KeyboardEvent): boolean {
    const t = e.target as HTMLElement;
    return t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName);
  }
}
