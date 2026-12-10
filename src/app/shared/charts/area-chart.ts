import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { formatINR } from '../pipes/inr.pipe';
import { ChartSeries, axisINR, hostWidth, monotonePath, niceTicks } from './chart-utils';

let uid = 0;

/** Multi-series smooth line/area chart with crosshair + tooltip. */
@Component({
  selector: 'nx-area-chart',
  template: `
    @if (series().length > 1 && legend()) {
      <div class="legend">
        @for (s of series(); track s.name) {
          <span><i [style.background]="s.color"></i>{{ s.name }}</span>
        }
      </div>
    }
    <div class="plot" [style.height.px]="height()">
      <svg [attr.width]="width()" [attr.height]="height()" (pointermove)="onMove($event)" (pointerleave)="hover.set(-1)" role="img" [attr.aria-label]="ariaLabel()">
        <defs>
          @for (s of series(); track s.name; let i = $index) {
            <linearGradient [attr.id]="id + '-g' + i" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" [attr.stop-color]="s.color" stop-opacity="0.22" />
              <stop offset="1" [attr.stop-color]="s.color" stop-opacity="0" />
            </linearGradient>
          }
        </defs>
        <!-- grid -->
        @for (t of ticks(); track t) {
          <line class="grid" [attr.x1]="padL" [attr.x2]="width() - padR" [attr.y1]="y(t)" [attr.y2]="y(t)" />
          <text class="axis" [attr.x]="padL - 10" [attr.y]="y(t) + 4" text-anchor="end">{{ fmtAxis(t) }}</text>
        }
        @for (l of labels(); track $index; let i = $index) {
          @if (showLabel(i)) {
            <text class="axis" [attr.x]="x(i)" [attr.y]="height() - 6" text-anchor="middle">{{ l }}</text>
          }
        }
        <!-- series -->
        @for (s of paths(); track s.name; let i = $index) {
          @if (area()) {
            <path class="area" [attr.d]="s.area" [attr.fill]="'url(#' + id + '-g' + i + ')'" />
          }
          <path class="line" [attr.d]="s.line" [attr.stroke]="s.color" pathLength="1" [style.animation-delay]="i * 120 + 'ms'" />
        }
        <!-- hover -->
        @if (hover() >= 0) {
          <line class="cross" [attr.x1]="x(hover())" [attr.x2]="x(hover())" [attr.y1]="padT" [attr.y2]="height() - padB" />
          @for (s of series(); track s.name) {
            <circle class="dot" [attr.cx]="x(hover())" [attr.cy]="y(s.values[hover()] ?? 0)" r="5" [attr.fill]="s.color" />
          }
        } @else if (endDots()) {
          @for (s of series(); track s.name) {
            <circle class="dot" [attr.cx]="x(s.values.length - 1)" [attr.cy]="y(s.values[s.values.length - 1] ?? 0)" r="4.5" [attr.fill]="s.color" />
          }
        }
      </svg>
      @if (hover() >= 0) {
        <div class="tip" [style.left.px]="tipX()" [style.top.px]="padT">
          <div class="tip-title">{{ tipTitle()(hover()) }}</div>
          @for (s of series(); track s.name) {
            <div class="tip-row">
              <i [style.background]="s.color"></i><span>{{ s.name }}</span><b class="num">{{ fmt(s.values[hover()] ?? 0) }}</b>
            </div>
          }
        </div>
      }
    </div>
  `,
  styleUrl: './chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AreaChart {
  readonly labels = input.required<string[]>();
  readonly series = input.required<ChartSeries[]>();
  readonly height = input(260);
  readonly area = input(true);
  readonly legend = input(true);
  readonly endDots = input(true);
  readonly tipTitle = input<(i: number) => string>((i) => this.labels()[i]);
  readonly ariaLabel = input('Line chart');
  /** Show every nth x label (auto when omitted). */
  readonly labelEvery = input<number | null>(null);

  protected readonly id = 'ac' + ++uid;
  protected readonly width = hostWidth();
  protected readonly hover = signal(-1);
  protected readonly padL = 52;
  protected readonly padR = 14;
  protected readonly padT = 14;
  protected readonly padB = 30;

  protected readonly max = computed(() => Math.max(1, ...this.series().flatMap((s) => s.values)));
  protected readonly ticks = computed(() => niceTicks(this.max(), 4));
  private readonly top = computed(() => this.ticks()[this.ticks().length - 1]);
  private readonly n = computed(() => Math.max(1, ...this.series().map((s) => s.values.length)));

  x = (i: number) => this.padL + (this.n() <= 1 ? 0 : (i / (this.n() - 1)) * (this.width() - this.padL - this.padR));
  y = (v: number) => this.padT + (1 - v / this.top()) * (this.height() - this.padT - this.padB);

  protected readonly paths = computed(() =>
    this.series().map((s) => {
      const pts = s.values.map((v, i) => ({ x: this.x(i), y: this.y(v) }));
      const line = monotonePath(pts);
      const base = this.height() - this.padB;
      const area = pts.length ? `${line} L${pts[pts.length - 1].x},${base} L${pts[0].x},${base} Z` : '';
      return { name: s.name, color: s.color, line, area };
    }),
  );

  protected readonly tipX = computed(() => {
    const px = this.x(this.hover());
    return px > this.width() - 190 ? px - 182 : px + 14;
  });

  showLabel(i: number): boolean {
    const every = this.labelEvery() ?? Math.ceil(this.n() / Math.max(2, Math.floor(this.width() / 64)));
    return i % every === 0 || i === this.n() - 1;
  }

  onMove(e: PointerEvent): void {
    const r = (e.currentTarget as SVGElement).getBoundingClientRect();
    const px = e.clientX - r.left;
    const step = (this.width() - this.padL - this.padR) / Math.max(1, this.n() - 1);
    this.hover.set(Math.max(0, Math.min(this.n() - 1, Math.round((px - this.padL) / step))));
  }

  protected fmtAxis = axisINR;
  protected fmt = (v: number) => formatINR(v, { decimals: false });
}
