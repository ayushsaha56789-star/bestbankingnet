import { ChangeDetectionStrategy, Component, DOCUMENT, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { OnboardingService } from '../core/services/onboarding.service';
import { TranslatePipe } from '../core/services/i18n.service';
import { Icon } from '../shared/ui/icon';
import { LayoutService } from './layout.service';

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

const PAD = 8;
const POP_W = 340;
const POP_H = 236;
const GAP = 16;

/**
 * Spotlight tour. Each step highlights the first visible element whose
 * `data-tour` attribute matches the step's target; if none is visible
 * (e.g. the page section isn't on screen), the card is centred instead.
 */
@Component({
  selector: 'nx-tour',
  imports: [Icon, TranslatePipe],
  template: `
    @if (onboarding.tourActive() && step(); as s) {
      <div class="tour" role="dialog" aria-modal="true" [attr.aria-label]="s.title" animate.enter="anim-fade-in" animate.leave="anim-fade-out">
        <div class="catcher" (click)="$event.stopPropagation()"></div>
        @if (box(); as b) {
          <div class="spot" [style.top.px]="b.top" [style.left.px]="b.left" [style.width.px]="b.width" [style.height.px]="b.height"></div>
        } @else {
          <div class="dim"></div>
        }
        <div class="pop" [class.sheet]="sheet()" [class.centred]="!box()" [style.top.px]="sheet() ? null : pos().top" [style.left.px]="sheet() ? null : pos().left" tabindex="-1">
          <div class="pop-head">
            <span class="icon-tile sm solid"><nx-icon name="compass" [size]="16" /></span>
            <span class="count">Step {{ index() + 1 }} of {{ total }}</span>
            <button class="icon-btn sm" (click)="onboarding.endTour()" aria-label="Close tour"><nx-icon name="x" [size]="16" /></button>
          </div>
          <h3>{{ s.title }}</h3>
          <p>{{ s.body }}</p>
          <div class="pop-foot">
            <div class="dots" aria-hidden="true">
              @for (d of dots; track d) {
                <button [class.on]="d === index()" [class.done]="d < index()" (click)="onboarding.goTo(d)" tabindex="-1"></button>
              }
            </div>
            @if (index() > 0) {
              <button class="btn btn-ghost btn-sm" (click)="onboarding.prev()">{{ 'common.back' | t }}</button>
            } @else {
              <button class="btn btn-ghost btn-sm" (click)="onboarding.endTour()">{{ 'common.skip' | t }}</button>
            }
            <button class="btn btn-primary btn-sm" (click)="onboarding.next()" autofocus>
              {{ index() === total - 1 ? ('common.done' | t) : ('common.next' | t) }}
              <nx-icon [name]="index() === total - 1 ? 'check' : 'arrow-right'" [size]="16" />
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styleUrl: './tour.scss',
  host: { '(window:resize)': 'measure()', '(document:keydown)': 'onKey($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Tour {
  protected readonly onboarding = inject(OnboardingService);
  private readonly layout = inject(LayoutService);
  private readonly doc = inject(DOCUMENT);

  protected readonly step = this.onboarding.currentStep;
  protected readonly index = computed(() => this.onboarding.state().tourStep);
  protected readonly total = this.onboarding.steps.length;
  protected readonly dots = this.onboarding.steps.map((_, i) => i);
  protected readonly box = signal<Box | null>(null);
  protected readonly sheet = this.layout.isMobile;
  private el: HTMLElement | null = null;
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    effect(() => {
      const active = this.onboarding.tourActive();
      const s = this.step();
      clearTimeout(this.timer);
      if (!active || !s) {
        this.el = null;
        this.box.set(null);
        return;
      }
      this.el = this.find(s.target);
      if (!this.el) {
        this.box.set(null);
        return;
      }
      this.el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      this.measure();
      // Re-measure after smooth scroll settles.
      this.timer = setTimeout(() => this.measure(), 420);
    });
    const onScroll = () => this.onboarding.tourActive() && this.measure();
    this.doc.addEventListener('scroll', onScroll, { passive: true, capture: true });
    inject(DestroyRef).onDestroy(() => {
      this.doc.removeEventListener('scroll', onScroll, { capture: true });
      clearTimeout(this.timer);
    });
  }

  private find(target: string): HTMLElement | null {
    const all = Array.from(this.doc.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`));
    return (
      all.find((e) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && getComputedStyle(e).visibility !== 'hidden';
      }) ?? null
    );
  }

  protected measure(): void {
    if (!this.el) return;
    const r = this.el.getBoundingClientRect();
    // Keep the spotlight within the viewport for very tall targets (e.g. the sidebar nav).
    const top = Math.max(r.top - PAD, 6);
    const bottom = Math.min(r.bottom + PAD, innerHeight - 6);
    this.box.set({ top, left: r.left - PAD, width: r.width + PAD * 2, height: Math.max(bottom - top, 0) });
  }

  protected readonly pos = computed(() => {
    const b = this.box();
    const vw = typeof innerWidth === 'number' ? innerWidth : 1280;
    const vh = typeof innerHeight === 'number' ? innerHeight : 800;
    if (!b) return { top: vh / 2 - POP_H / 2, left: vw / 2 - POP_W / 2 };
    let placement = this.step()?.placement ?? 'bottom';
    // Flip when there isn't room on the preferred side.
    if (placement === 'bottom' && b.top + b.height + GAP + POP_H > vh) placement = 'top';
    if (placement === 'top' && b.top - GAP - POP_H < 0) placement = 'bottom';
    if (placement === 'right' && b.left + b.width + GAP + POP_W > vw) placement = 'bottom';
    let top: number;
    let left: number;
    switch (placement) {
      case 'top':
        top = b.top - GAP - POP_H;
        left = b.left + b.width / 2 - POP_W / 2;
        break;
      case 'right':
        top = Math.min(b.top + 24, vh - POP_H - 16);
        left = b.left + b.width + GAP;
        break;
      case 'left':
        top = b.top;
        left = b.left - GAP - POP_W;
        break;
      default:
        top = b.top + b.height + GAP;
        left = b.left + b.width / 2 - POP_W / 2;
    }
    return {
      top: Math.max(12, Math.min(top, vh - POP_H - 12)),
      left: Math.max(12, Math.min(left, vw - POP_W - 12)),
    };
  });

  protected onKey(e: KeyboardEvent): void {
    if (!this.onboarding.tourActive()) return;
    if (e.key === 'Escape') this.onboarding.endTour();
    else if (e.key === 'ArrowRight') this.onboarding.next();
    else if (e.key === 'ArrowLeft') this.onboarding.prev();
  }
}
