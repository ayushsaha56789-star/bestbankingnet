import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '../core/services/auth.service';
import { BankStore } from '../core/services/bank.store';
import { I18nService, LANGUAGES, Lang, TranslatePipe } from '../core/services/i18n.service';
import { OnboardingService } from '../core/services/onboarding.service';
import { ThemePreference, ThemeService } from '../core/services/theme.service';
import { Icon } from '../shared/ui/icon';
import { Logo } from '../shared/ui/logo';

/** First-run flow: intro → theme → language → offer the tour. Choices persist immediately. */
@Component({
  selector: 'nx-welcome',
  imports: [Icon, Logo, TranslatePipe],
  templateUrl: './welcome.html',
  styleUrl: './welcome.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Welcome {
  protected readonly onboarding = inject(OnboardingService);
  protected readonly theme = inject(ThemeService);
  protected readonly i18n = inject(I18nService);
  private readonly store = inject(BankStore);
  private readonly auth = inject(AuthService);

  protected readonly step = signal(0);
  protected readonly steps = ['Welcome', 'Theme', 'Language', 'Tour'];
  protected readonly languages = LANGUAGES;
  protected readonly firstName = computed(() => this.store.profile()?.firstName ?? this.auth.session()?.name.split(' ')[0] ?? 'there');

  protected readonly themes: { id: ThemePreference; label: string; sub: string; icon: string }[] = [
    { id: 'light', label: 'Light', sub: 'Bright and crisp', icon: 'sun' },
    { id: 'dark', label: 'Dark', sub: 'Easy on the eyes', icon: 'moon' },
    { id: 'system', label: 'Automatic', sub: 'Match my device', icon: 'monitor' },
  ];

  protected readonly perks = [
    { icon: 'zap', title: 'Instant payments', body: 'UPI, IMPS and bill payments in a couple of taps.' },
    { icon: 'chart-pie', title: 'Smart insights', body: 'See where your money goes, month by month.' },
    { icon: 'shield-check', title: 'Bank-grade security', body: 'Card controls, alerts and privacy mode built in.' },
  ];

  protected setTheme(t: ThemePreference, e: MouseEvent): void {
    this.theme.set(t, { x: e.clientX, y: e.clientY });
  }

  protected setLang(l: Lang): void {
    this.i18n.lang.set(l);
  }

  protected next(): void {
    this.step.update((s) => Math.min(s + 1, this.steps.length - 1));
  }

  protected back(): void {
    this.step.update((s) => Math.max(s - 1, 0));
  }

  protected finish(tour: boolean): void {
    this.onboarding.completeWelcome(tour);
  }
}
