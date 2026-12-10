import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Initials avatar with a deterministic gradient per name. */
@Component({
  selector: 'nx-avatar',
  template: `<span class="av" [style.width.px]="size()" [style.height.px]="size()" [style.font-size.px]="size() * 0.38" [style.background]="bg()">{{ initials() }}</span>`,
  styles: `
    :host {
      display: inline-flex;
      flex-shrink: 0;
    }
    .av {
      border-radius: 50%;
      display: grid;
      place-items: center;
      color: #fff;
      font-weight: 700;
      font-family: var(--font-display);
      letter-spacing: 0.01em;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3), 0 4px 12px -4px rgba(0, 0, 0, 0.3);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Avatar {
  readonly name = input.required<string>();
  readonly size = input(40);
  readonly hue = input<number | null>(null);

  protected readonly initials = computed(() =>
    this.name()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase(),
  );
  protected readonly bg = computed(() => {
    const h = this.hue() ?? [...this.name()].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 360, 7);
    return `linear-gradient(135deg, hsl(${h} 78% 64%), hsl(${(h + 40) % 360} 72% 48%))`;
  });
}
