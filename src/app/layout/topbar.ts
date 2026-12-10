import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from '../core/services/auth.service';
import { BankStore } from '../core/services/bank.store';
import { I18nService, LANGUAGES, Lang, TranslatePipe } from '../core/services/i18n.service';
import { OnboardingService } from '../core/services/onboarding.service';
import { ThemeService } from '../core/services/theme.service';
import { ToastService } from '../core/services/toast.service';
import { AppNotification, NotificationKind } from '../core/models/banking.models';
import { ClickOutsideDirective } from '../shared/directives/click-outside.directive';
import { TooltipDirective } from '../shared/directives/tooltip.directive';
import { AgoPipe } from '../shared/pipes/inr.pipe';
import { Avatar } from '../shared/ui/avatar';
import { Icon } from '../shared/ui/icon';
import { LayoutService } from './layout.service';

type Menu = 'notifications' | 'language' | 'profile' | null;

export const NOTIFICATION_ICON: Record<NotificationKind, { icon: string; tone: string }> = {
  credit: { icon: 'arrow-down-left', tone: 'pos' },
  debit: { icon: 'arrow-up-right', tone: 'neg' },
  security: { icon: 'shield-alert', tone: 'warn' },
  offer: { icon: 'badge-percent', tone: 'brand' },
  reminder: { icon: 'bell-ring', tone: 'info' },
  info: { icon: 'info', tone: 'info' },
};

function deepestTitle(snap: ActivatedRouteSnapshot): string {
  let s: ActivatedRouteSnapshot | null = snap;
  let title = 'nav.dashboard';
  while (s) {
    if (s.data['title']) title = s.data['title'];
    s = s.firstChild;
  }
  return title;
}

@Component({
  selector: 'nx-topbar',
  imports: [RouterLink, Icon, Avatar, AgoPipe, TranslatePipe, TooltipDirective, ClickOutsideDirective],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss',
  host: { '[class.scrolled]': 'scrolled()', '(window:scroll)': 'onScroll()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Topbar {
  private readonly router = inject(Router);
  protected readonly layout = inject(LayoutService);
  protected readonly store = inject(BankStore);
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(ThemeService);
  protected readonly i18n = inject(I18nService);
  protected readonly onboarding = inject(OnboardingService);
  private readonly toast = inject(ToastService);

  protected readonly languages = LANGUAGES;
  protected readonly kinds = NOTIFICATION_ICON;
  protected readonly menu = signal<Menu>(null);
  protected readonly scrolled = signal(false);
  protected readonly isMac = /Mac|iPhone|iPad/.test(navigator.platform);

  protected readonly titleKey = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => deepestTitle(this.router.routerState.snapshot.root)),
    ),
    { initialValue: deepestTitle(this.router.routerState.snapshot.root) },
  );

  protected readonly today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  protected readonly recent = computed(() => this.store.notifications().slice(0, 8));
  protected readonly displayName = computed(() => this.store.fullName() || this.auth.session()?.name || 'NexaBank member');

  protected toggle(m: Exclude<Menu, null>): void {
    this.menu.update((cur) => (cur === m ? null : m));
  }

  protected close(m: Exclude<Menu, null>): void {
    if (this.menu() === m) this.menu.set(null);
  }

  protected onScroll(): void {
    const s = scrollY > 8;
    if (s !== this.scrolled()) this.scrolled.set(s);
  }

  protected openNotification(n: AppNotification): void {
    this.store.markRead([n.id]);
    this.menu.set(null);
    if (n.link) this.router.navigateByUrl(n.link);
  }

  protected markAll(): void {
    if (!this.store.unreadCount()) return;
    this.store.markRead();
    this.toast.success('All caught up', 'Every notification is marked as read.');
  }

  protected setLang(code: Lang): void {
    this.i18n.lang.set(code);
    this.menu.set(null);
    const l = LANGUAGES.find((x) => x.code === code)!;
    this.toast.info(code === 'hi' ? 'भाषा बदली गई' : 'Language changed', `${l.native} — menus and labels are now in ${l.label}.`);
  }

  protected toggleTheme(e: MouseEvent): void {
    this.theme.toggle({ x: e.clientX, y: e.clientY });
  }

  protected togglePrivacy(): void {
    this.store.privacy.update((p) => !p);
  }

  protected tour(): void {
    this.menu.set(null);
    this.onboarding.startTour();
  }

  protected logout(): void {
    this.menu.set(null);
    this.auth.logout();
    this.toast.info('Signed out', 'See you soon — your session has ended securely.');
  }
}
