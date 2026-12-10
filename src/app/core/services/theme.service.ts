import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';
import { StorageService } from './storage.service';

export type ThemePreference = 'light' | 'dark' | 'system';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly media = matchMedia('(prefers-color-scheme: dark)');
  private readonly systemDark = signal(this.media.matches);

  readonly preference = inject(StorageService).persisted<ThemePreference>('theme', 'system');
  readonly resolved = computed<'light' | 'dark'>(() => {
    const p = this.preference();
    return p === 'system' ? (this.systemDark() ? 'dark' : 'light') : p;
  });
  readonly isDark = computed(() => this.resolved() === 'dark');

  constructor() {
    this.media.addEventListener('change', (e) => this.systemDark.set(e.matches));
    effect(() => {
      const theme = this.resolved();
      this.doc.documentElement.setAttribute('data-theme', theme);
      this.doc
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', theme === 'dark' ? '#07070d' : '#f4f5fb');
    });
  }

  /**
   * Change theme. When an origin point is given (e.g. the toggle button's click),
   * the new theme is revealed as a circle expanding from that point.
   */
  set(pref: ThemePreference, origin?: { x: number; y: number }): void {
    const apply = () => this.preference.set(pref);
    const d = this.doc as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };
    if (!d.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      apply();
      return;
    }
    const root = this.doc.documentElement;
    const x = origin?.x ?? innerWidth / 2;
    const y = origin?.y ?? innerHeight / 2;
    root.style.setProperty('--vt-x', `${x}px`);
    root.style.setProperty('--vt-y', `${y}px`);
    root.classList.add('theme-vt');
    d.startViewTransition(apply).finished.finally(() => root.classList.remove('theme-vt'));
  }

  toggle(origin?: { x: number; y: number }): void {
    this.set(this.isDark() ? 'light' : 'dark', origin);
  }
}
