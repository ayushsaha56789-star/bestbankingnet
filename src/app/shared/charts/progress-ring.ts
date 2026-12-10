import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

let uid = 0;

/** Circular progress (0–1) with gradient stroke and projected centre content. */
@Component({
  selector: 'nx-ring',
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" [attr.viewBox]="'0 0 ' + size() + ' ' + size()" role="progressbar" [attr.aria-valuenow]="pct()" aria-valuemin="0" aria-valuemax="100">
      <defs>
        <linearGradient [attr.id]="id" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" [attr.stop-color]="from()" />
          <stop offset="1" [attr.stop-color]="to()" />
        </linearGradient>
      </defs>
      <circle [attr.cx]="c()" [attr.cy]="c()" [attr.r]="r()" fill="none" stroke="var(--surface-3)" [attr.stroke-width]="stroke()" />
      <circle
        class="arc"
        [attr.cx]="c()"
        [attr.cy]="c()"
        [attr.r]="r()"
        fill="none"
        [attr.stroke]="'url(#' + id + ')'"
        [attr.stroke-width]="stroke()"
        stroke-linecap="round"
        [attr.stroke-dasharray]="circ()"
        [attr.stroke-dashoffset]="offset()"
      />
    </svg>
    <div class="inner"><ng-content /></div>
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
    }
    .arc {
      transition: stroke-dashoffset 1.1s var(--ease-out);
      animation: ring-in 1.2s var(--ease-out) both;
    }
    @keyframes ring-in {
      from {
        stroke-dashoffset: var(--circ);
      }
    }
    .inner {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      text-align: center;
    }
  `,
  host: { '[style.--circ]': 'circ()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressRing {
  readonly value = input.required<number>();
  readonly size = input(64);
  readonly stroke = input(6);
  readonly from = input('#a78bfa');
  readonly to = input('#3b82f6');

  protected readonly id = 'rg' + ++uid;
  protected readonly c = computed(() => this.size() / 2);
  protected readonly r = computed(() => (this.size() - this.stroke()) / 2);
  protected readonly circ = computed(() => 2 * Math.PI * this.r());
  protected readonly offset = computed(() => this.circ() * (1 - Math.max(0, Math.min(1, this.value()))));
  protected readonly pct = computed(() => Math.round(this.value() * 100));
}
