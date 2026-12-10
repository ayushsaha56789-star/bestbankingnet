import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { BankStore } from '../core/services/bank.store';
import { TranslatePipe } from '../core/services/i18n.service';
import { ToastService } from '../core/services/toast.service';
import { TooltipDirective } from '../shared/directives/tooltip.directive';
import { Avatar } from '../shared/ui/avatar';
import { Icon } from '../shared/ui/icon';
import { Logo } from '../shared/ui/logo';
import { LayoutService } from './layout.service';
import { NAV } from './nav';
import { I18nService } from '../core/services/i18n.service';

@Component({
  selector: 'nx-sidebar',
  imports: [RouterLink, RouterLinkActive, Icon, Logo, Avatar, TooltipDirective, TranslatePipe],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
  host: {
    '[class.rail]': 'layout.rail()',
    '[class.mobile]': 'layout.isMobile()',
    '[class.open]': 'layout.drawerOpen()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sidebar {
  protected readonly layout = inject(LayoutService);
  protected readonly store = inject(BankStore);
  protected readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly i18n = inject(I18nService);
  protected readonly nav = NAV;

  protected readonly billsDue = computed(() => this.store.dueBills().length);

  /** Tooltips only make sense when labels are hidden. */
  protected tip(key: string): string {
    return this.layout.rail() ? this.i18n.t(key) : '';
  }

  protected navigated(): void {
    if (this.layout.isMobile()) this.layout.drawerOpen.set(false);
  }

  protected async invite(): Promise<void> {
    const code = 'NEXA-' + (this.store.profile()?.firstName ?? 'FRIEND').toUpperCase().slice(0, 5) + '250';
    try {
      await navigator.clipboard.writeText(`Join me on NexaBank! Use code ${code} and we both get ₹250. https://example.com/nexabank/r/${code}`);
      this.toast.success('Invite link copied', `Share code ${code} — you both get ₹250 after their first UPI payment.`);
    } catch {
      this.toast.info(`Your invite code is ${code}`, 'Share it with friends — you both get ₹250.');
    }
  }
}
