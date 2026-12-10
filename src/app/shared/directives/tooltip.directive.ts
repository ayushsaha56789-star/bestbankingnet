import { DOCUMENT, Directive, ElementRef, OnDestroy, inject, input } from '@angular/core';

/**
 * Lightweight contextual tooltip: `<span nxTooltip="IFSC is an 11-character code…">`.
 * Rendered in <body> so it is never clipped; shows on hover and keyboard focus.
 */
@Directive({
  selector: '[nxTooltip]',
  host: {
    '(mouseenter)': 'show()',
    '(mouseleave)': 'hide()',
    '(focusin)': 'show()',
    '(focusout)': 'hide()',
    '(click)': 'show()',
    '[attr.aria-label]': 'nxTooltip() || null',
  },
})
export class TooltipDirective implements OnDestroy {
  readonly nxTooltip = input.required<string>();
  readonly tooltipPlacement = input<'top' | 'bottom' | 'right'>('top');

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private tip: HTMLDivElement | null = null;

  show(): void {
    if (this.tip || !this.nxTooltip()) return;
    const tip = this.doc.createElement('div');
    tip.className = 'nx-tooltip';
    tip.setAttribute('role', 'tooltip');
    tip.textContent = this.nxTooltip();
    this.doc.body.appendChild(tip);
    const r = this.el.getBoundingClientRect();
    const t = tip.getBoundingClientRect();
    if (this.tooltipPlacement() === 'right') {
      tip.style.left = r.right + 12 + 'px';
      tip.style.top = r.top + r.height / 2 - t.height / 2 + 'px';
      tip.dataset['side'] = 'right';
      requestAnimationFrame(() => tip.classList.add('visible'));
      this.tip = tip;
      return;
    }
    let left = r.left + r.width / 2 - t.width / 2;
    left = Math.max(10, Math.min(left, innerWidth - t.width - 10));
    let below = this.tooltipPlacement() === 'bottom';
    if (!below && r.top - t.height - 10 < 0) below = true;
    const top = below ? r.bottom + 10 : r.top - t.height - 10;
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
    tip.style.setProperty('--arrow-x', `${r.left + r.width / 2 - left}px`);
    tip.dataset['side'] = below ? 'bottom' : 'top';
    requestAnimationFrame(() => tip.classList.add('visible'));
    this.tip = tip;
  }

  hide(): void {
    const tip = this.tip;
    if (!tip) return;
    this.tip = null;
    tip.classList.remove('visible');
    setTimeout(() => tip.remove(), 160);
  }

  ngOnDestroy(): void {
    this.tip?.remove();
  }
}
