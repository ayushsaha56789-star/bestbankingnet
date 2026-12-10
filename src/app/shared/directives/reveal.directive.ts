import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

/**
 * Fades and lifts an element into place the first time it scrolls into view.
 * `nxReveal` takes an optional delay in ms for staggering siblings.
 */
@Directive({
  selector: '[nxReveal]',
  host: { class: 'reveal' },
})
export class RevealDirective {
  readonly nxReveal = input<number | ''>('');

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const delay = Number(this.nxReveal()) || 0;
      if (delay) el.style.setProperty('--reveal-delay', `${delay}ms`);
      if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.classList.add('in');
        return;
      }
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              el.classList.add('in');
              io.disconnect();
            }
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
      );
      io.observe(el);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }
}
