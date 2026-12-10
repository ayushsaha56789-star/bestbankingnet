import { DOCUMENT, Directive, ElementRef, inject, output } from '@angular/core';

/** Emits when a pointer-down happens outside the host element (dropdowns, popovers). */
@Directive({
  selector: '[nxClickOutside]',
  host: { '(document:pointerdown)': 'onDown($event)', '(document:keydown.escape)': 'nxClickOutside.emit()' },
})
export class ClickOutsideDirective {
  readonly nxClickOutside = output<void>();
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);

  onDown(e: PointerEvent): void {
    const target = e.target as Node;
    if (this.doc.contains(target) && !this.el.contains(target)) this.nxClickOutside.emit();
  }
}
