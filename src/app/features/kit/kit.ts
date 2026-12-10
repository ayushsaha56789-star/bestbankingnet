import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORIES } from '../../core/data/categories';
import { createSeedSnapshot } from '../../core/data/mock-data';
import { categoryTotals, monthlySummary, startOfMonth } from '../../core/services/insights';
import { ThemeService } from '../../core/services/theme.service';
import { ToastService } from '../../core/services/toast.service';
import { AreaChart } from '../../shared/charts/area-chart';
import { BarChart } from '../../shared/charts/bar-chart';
import { DonutChart } from '../../shared/charts/donut-chart';
import { ProgressRing } from '../../shared/charts/progress-ring';
import { Sparkline } from '../../shared/charts/sparkline';
import { TooltipDirective } from '../../shared/directives/tooltip.directive';
import { Avatar } from '../../shared/ui/avatar';
import { BankCardVisual } from '../../shared/ui/bank-card';
import { Icon } from '../../shared/ui/icon';
import { Logo } from '../../shared/ui/logo';
import { Modal } from '../../shared/ui/modal';
import { Money } from '../../shared/ui/money';
import { categorySlices } from '../../shared/charts/category-colors';

/** Design-system showcase: every shared primitive in one place (Phase 2 verification). */
@Component({
  selector: 'nx-kit',
  imports: [RouterLink, Icon, Logo, Money, Avatar, BankCardVisual, Modal, AreaChart, BarChart, DonutChart, Sparkline, ProgressRing, TooltipDirective],
  templateUrl: './kit.html',
  styleUrl: './kit.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class KitPage {
  protected readonly theme = inject(ThemeService);
  private readonly toast = inject(ToastService);
  private readonly seed = createSeedSnapshot();

  protected readonly cards = this.seed.cards;
  protected readonly modalOpen = signal(false);
  protected readonly seg = signal('6M');
  protected readonly toggle = signal(true);
  protected readonly range = signal(62);
  protected readonly flipped = signal(false);
  protected readonly activeSlice = signal(-1);

  private readonly months = monthlySummary(this.seed.transactions, 6);
  protected readonly monthLabels = this.months.map((m) => m.label);
  protected readonly cashflow = [
    { name: 'Income', color: 'var(--series-3)', values: this.months.map((m) => m.income) },
    { name: 'Expenses', color: 'var(--series-2)', values: this.months.map((m) => m.expense) },
  ];
  protected readonly balanceSeries = [{ name: 'Balance', color: 'var(--series-1)', values: this.months.map((_, i) => 420000 + i * 14000 + (i % 2) * 22000) }];
  protected readonly donut = computed(() => {
    return categorySlices(categoryTotals(this.seed.transactions, startOfMonth(-1)), (c) => CATEGORIES[c].label);
  });

  protected readonly swatches = ['--brand', '--pos', '--neg', '--warn', '--info', '--series-1', '--series-2', '--series-3', '--series-4', '--series-5', '--series-6'];
  protected readonly gradients = ['--grad-brand', '--grad-aurora', '--grad-gold', '--grad-mint', '--grad-sunset', '--grad-ocean'];

  showToast(kind: 'success' | 'error' | 'info' | 'warning'): void {
    const copy = {
      success: ['Transfer successful', '₹2,500 sent to Priya Verma'],
      error: ['Payment failed', 'Insufficient balance in Salary account'],
      info: ['New statement ready', 'Your November statement is available'],
      warning: ['Bill due tomorrow', 'Tata Power · ₹1,842'],
    }[kind];
    this.toast.show(kind, copy[0], copy[1]);
  }

  toggleTheme(e: MouseEvent): void {
    this.theme.toggle({ x: e.clientX, y: e.clientY });
  }
}
