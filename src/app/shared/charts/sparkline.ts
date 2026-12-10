import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { hostWidth, monotonePath } from './chart-utils';

let uid = 0;

@Component({
  selector: 'nx-sparkline',
  template: `
    <svg [attr.width]="width()" [attr.height]="height()" aria-hidden="true">
      <defs>
        <linearGradient [attr.id]="id" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" [attr.stop-color]="color()" stop-opacity="0.25" />
          <stop offset="1" [attr.stop-color]="color()" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path [attr.d]="area()" [attr.fill]="'url(#' + id + ')'" />
      <path class="ln" [attr.d]="line()" fill="none" [attr.stroke]="color()" stroke-width="2" stroke-linecap="round" pathLength="1" />
      <circle [attr.cx]="end().x" [attr.cy]="end().y" r="3.5" [attr.fill]="color()" stroke="var(--chart-surface)" stroke-width="2" />
    </svg>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }
    svg {
      overflow: visible;
    }
    .ln {
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
      animation: d 1.2s var(--ease-out) forwards;
    }
    @keyframes d {
      to {
        stroke-dashoffset: 0;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sparkline {
  readonly values = input.required<number[]>();
  readonly color = input('var(--series-1)');
  readonly height = input(44);

  protected readonly id = 'sp' + ++uid;
  protected readonly width = hostWidth(160);

  private readonly pts = computed(() => {
    const v = this.values();
    const min = Math.min(...v);
    const max = Math.max(...v);
    const span = max - min || 1;
    const h = this.height() - 6;
    return v.map((val, i) => ({ x: (i / Math.max(1, v.length - 1)) * (this.width() - 4) + 2, y: 3 + h - ((val - min) / span) * h }));
  });
  protected readonly line = computed(() => monotonePath(this.pts()));
  protected readonly area = computed(() => {
    const p = this.pts();
    return p.length ? `${this.line()} L${p[p.length - 1].x},${this.height()} L${p[0].x},${this.height()} Z` : '';
  });
  protected readonly end = computed(() => this.pts()[this.pts().length - 1] ?? { x: 0, y: 0 });
}
