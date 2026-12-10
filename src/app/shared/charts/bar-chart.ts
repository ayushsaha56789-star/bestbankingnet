import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { formatINR } from '../pipes/inr.pipe';
import { ChartSeries, axisINR, hostWidth, niceTicks, topRoundedRect } from './chart-utils';

/** Grouped column chart (≤ 3 series), bars anchored to one baseline, per-group hover. */
@Component({
  selector: 'nx-bar-chart',
  template: `
    @if (series().length > 1) {
      <div class="legend">
        @for (s of series(); track s.name) {
          <span><i [style.background]="s.color"></i>{{ s.name }}</span>
        }
      </div>
    }
    <div class="plot" [style.height.px]="height()">
      <svg [attr.width]="width()" [attr.height]="height()" (pointerleave)="hover.set(-1)" role="img" [attr.aria-label]="ariaLabel()">
        @for (t of ticks(); track t) {
          <line class="grid" [attr.x1]="padL" [attr.x2]="width() - padR" [attr.y1]="y(t)" [attr.y2]="y(t)" />
          <text class="axis" [attr.x]="padL - 10" [attr.y]="y(t) + 4" text-anchor="end">{{ fmtAxis(t) }}</text>
        }
        @for (g of groups(); track g.label; let gi = $index) {
          <rect class="band" [attr.x]="g.x0" [attr.y]="padT" [attr.width]="band()" [attr.height]="height() - padT - padB" rx="10" [attr.opacity]="hover() === gi ? 1 : 0" />
          @for (b of g.bars; track $index) {
            <path class="bar" [attr.d]="b.d" [attr.fill]="b.color" [class.dim]="hover() >= 0 && hover() !== gi" [style.animation-delay]="gi * 60 + 'ms'" />
          }
          <text class="axis" [attr.x]="g.cx" [attr.y]="height() - 8" text-anchor="middle">{{ g.label }}</text>
          <rect [attr.x]="g.x0" [attr.y]="0" [attr.width]="band()" [attr.height]="height()" fill="transparent" (pointerenter)="hover.set(gi)" (click)="hover.set(gi)" />
        }
      </svg>
      @if (hover() >= 0) {
        <div class="tip" [style.left.px]="tipX()" [style.top.px]="padT">
          <div class="tip-title">{{ labels()[hover()] }}</div>
          @for (s of series(); track s.name) {
            <div class="tip-row"><i [style.background]="s.color"></i><span>{{ s.name }}</span><b class="num">{{ fmt(s.values[hover()] ?? 0) }}</b></div>
          }
        </div>
      }
    </div>
  `,
  styleUrl: './chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BarChart {
  readonly labels = input.required<string[]>();
  readonly series = input.required<ChartSeries[]>();
  readonly height = input(260);
  readonly ariaLabel = input('Bar chart');

  protected readonly width = hostWidth();
  protected readonly hover = signal(-1);
  protected readonly padL = 52;
  protected readonly padR = 8;
  protected readonly padT = 12;
  protected readonly padB = 30;

  protected readonly ticks = computed(() => niceTicks(Math.max(1, ...this.series().flatMap((s) => s.values)), 4));
  private readonly top = computed(() => this.ticks()[this.ticks().length - 1]);
  protected readonly band = computed(() => (this.width() - this.padL - this.padR) / Math.max(1, this.labels().length));

  y = (v: number) => this.padT + (1 - v / this.top()) * (this.height() - this.padT - this.padB);

  protected readonly groups = computed(() => {
    const n = this.series().length;
    const band = this.band();
    const gap = 2; // surface gap between touching bars
    const barW = Math.min(24, (band * 0.62 - gap * (n - 1)) / n);
    const groupW = barW * n + gap * (n - 1);
    const base = this.height() - this.padB;
    return this.labels().map((label, i) => {
      const x0 = this.padL + i * band;
      const start = x0 + (band - groupW) / 2;
      return {
        label,
        x0,
        cx: x0 + band / 2,
        bars: this.series().map((s, si) => {
          const v = s.values[i] ?? 0;
          const top = this.y(v);
          return { color: s.color, d: topRoundedRect(start + si * (barW + gap), top, barW, base - top, 4) };
        }),
      };
    });
  });

  protected readonly tipX = computed(() => {
    const g = this.groups()[this.hover()];
    if (!g) return 0;
    return g.cx > this.width() - 200 ? g.x0 - 176 : g.x0 + this.band() + 4;
  });

  protected fmtAxis = axisINR;
  protected fmt = (v: number) => formatINR(v, { decimals: false });
}
