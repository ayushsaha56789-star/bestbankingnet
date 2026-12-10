import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '../core/services/i18n.service';
import { Icon } from '../shared/ui/icon';
import { LayoutService } from './layout.service';
import { BOTTOM_NAV } from './nav';

/** Mobile tab bar: Home · Pay · [Scan] · Cards · More (opens the drawer). */
@Component({
  selector: 'nx-bottom-nav',
  imports: [RouterLink, RouterLinkActive, Icon, TranslatePipe],
  template: `
    <nav class="bn" aria-label="Primary">
      @for (item of left; track item.link) {
        <a class="tab" [routerLink]="item.link" routerLinkActive="active">
          <nx-icon [name]="item.icon" [size]="22" />
          <span>{{ item.label | t }}</span>
        </a>
      }
      <a class="scan" routerLink="/app/upi" [queryParams]="{ scan: 1 }" aria-label="Scan & pay">
        <span class="scan-btn"><nx-icon name="scan-line" [size]="24" /></span>
        <span>{{ 'action.scan' | t }}</span>
      </a>
      @for (item of right; track item.link) {
        <a class="tab" [routerLink]="item.link" routerLinkActive="active">
          <nx-icon [name]="item.icon" [size]="22" />
          <span>{{ item.label | t }}</span>
        </a>
      }
      <button class="tab" [class.active]="layout.drawerOpen()" (click)="layout.drawerOpen.set(true)" aria-label="More">
        <nx-icon name="ellipsis" [size]="22" />
        <span>{{ 'nav.more' | t }}</span>
      </button>
    </nav>
  `,
  styles: `
    :host {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 80;
      padding: 0 10px calc(10px + env(safe-area-inset-bottom));
      pointer-events: none;
    }
    .bn {
      pointer-events: auto;
      height: var(--bottom-nav-h);
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      align-items: center;
      border-radius: 24px;
      background: var(--glass-strong);
      backdrop-filter: blur(24px) saturate(1.6);
      -webkit-backdrop-filter: blur(24px) saturate(1.6);
      border: 1px solid var(--border);
      box-shadow: var(--shadow-lg);
    }
    .tab,
    .scan {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      font-weight: 600;
      color: var(--text-3);
      transition: color var(--dur-2) var(--ease);
    }
    .tab {
      position: relative;
      height: 100%;
      justify-content: center;
    }
    .tab.active {
      color: var(--brand);
    }
    .tab.active::before {
      content: '';
      position: absolute;
      top: 6px;
      width: 20px;
      height: 3px;
      border-radius: 99px;
      background: var(--grad-brand);
    }
    .scan {
      color: var(--text-2);
      margin-top: -26px;
    }
    .scan-btn {
      width: 54px;
      height: 54px;
      border-radius: 18px;
      display: grid;
      place-items: center;
      color: #fff;
      background: var(--grad-brand);
      box-shadow: var(--shadow-brand), 0 0 0 5px var(--bg);
      transition: transform 300ms var(--ease-spring);
    }
    .scan:active .scan-btn {
      transform: scale(0.92);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BottomNav {
  protected readonly layout = inject(LayoutService);
  protected readonly left = BOTTOM_NAV.slice(0, 2);
  protected readonly right = BOTTOM_NAV.slice(2);
}
