import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { formatINR } from '../pipes/inr.pipe';

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

/** Donut with 2px surface gaps between segments and a hover-synced centre label. */
@Component({
  selector: 'nx-donut',
  template: `
    <svg [attr.viewBox]="'0 0 ' + size() + ' ' + size()" [attr.width]="size()" [attr.height]="size()" role="img" [attr.aria-label]="'Donut chart: ' + centerLabel()">
      <circle [attr.cx]="c()" [attr.cy]="c()" [attr.r]="r()" fill="none" stroke="var(--surface-2)" [attr.stroke-width]="thickness()" />
      @for (s of arcs(); track s.label; let i = $index) {
        <path
          class="seg"
          [attr.d]="s.d"
          [attr.stroke]="s.color"
          [attr.stroke-width]="active() === i ? thickness() + 6 : thickness()"
          [class.dim]="active() >= 0 && active() !== i"
          [style.animation-delay]="i * 70 + 'ms'"
          (pointerenter)="active.set(i)"
          (pointerleave)="active.set(-1)"
        />
      }
    </svg>
    <div class="center">
      <span class="lbl">{{ centerLabel() }}</span>
      <strong class="num">{{ centerValue() }}</strong>
      @if (centerSub()) {
        <span class="sub">{{ centerSub() }}</span>
      }
    </div>
  `,
  styles: `
    :host {
      position: relative;
      display: inline-grid;
      place-items: center;
      flex-shrink: 0;
    }
    svg {
      transform: rotate(-90deg);
      overflow: visible;
    }
    .seg {
      fill: none;
      stroke-linecap: butt;
      cursor: pointer;
      transition: stroke-width 200ms var(--ease), opacity 200ms var(--ease);
      animation: seg-in 900ms var(--ease-out) both;
    }
    .dim {
      opacity: 0.35;
    }
    @keyframes seg-in {
      from {
        opacity: 0;
      }
    }
    .center {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      pointer-events: none;
    }
    .lbl {
      font-size: 12px;
      color: var(--text-3);
      max-width: 60%;
    }
    strong {
      font: 800 1.35rem/1.2 var(--font-display);
      letter-spacing: -0.02em;
    }
    .sub {
      font-size: 11.5px;
      color: var(--text-2);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DonutChart {
  readonly data = input.required<DonutSlice[]>();
  readonly size = input(200);
  readonly thickness = input(18);
  readonly totalLabel = input('Total spent');
  /** Index of the highlighted slice (two-way bindable so a legend can drive it). */
  readonly active = model(-1);

  protected readonly c = computed(() => this.size() / 2);
  protected readonly r = computed(() => this.size() / 2 - this.thickness() / 2 - 4);
  private readonly total = computed(() => this.data().reduce((s, d) => s + d.value, 0));

  protected readonly arcs = computed(() => {
    const total = this.total() || 1;
    const r = this.r();
    const gap = 2 / r; // 2px surface gap expressed as an angle
    let a = 0;
    return this.data().map((d) => {
      const sweep = (d.value / total) * Math.PI * 2;
      const a0 = a + gap / 2;
      const a1 = a + Math.max(sweep - gap / 2, gap / 2 + 0.001);
      a += sweep;
      const p = (ang: number) => `${this.c() + r * Math.cos(ang)},${this.c() + r * Math.sin(ang)}`;
      const large = a1 - a0 > Math.PI ? 1 : 0;
      return { ...d, d: `M${p(a0)} A${r},${r} 0 ${large} 1 ${p(a1)}` };
    });
  });

  protected readonly centerLabel = computed(() => (this.active() >= 0 ? this.data()[this.active()]?.label : this.totalLabel()));
  protected readonly centerValue = computed(() => {
    const v = this.active() >= 0 ? (this.data()[this.active()]?.value ?? 0) : this.total();
    return formatINR(v, { compact: v >= 100000, decimals: false });
  });
  protected readonly centerSub = computed(() => {
    if (this.active() < 0) return '';
    const v = this.data()[this.active()]?.value ?? 0;
    return `${((v / (this.total() || 1)) * 100).toFixed(1)}% of total`;
  });
}
