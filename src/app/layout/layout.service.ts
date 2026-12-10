import { Injectable, Signal, computed, inject, signal } from '@angular/core';
import { StorageService } from '../core/services/storage.service';

/** A signal that tracks a CSS media query. */
export function mediaSignal(query: string): Signal<boolean> {
  const mq = matchMedia(query);
  const s = signal(mq.matches);
  mq.addEventListener('change', (e) => s.set(e.matches));
  return s.asReadonly();
}

/** UI state of the app shell (sidebar rail, mobile drawer, command palette). */
@Injectable({ providedIn: 'root' })
export class LayoutService {
  /** User preference for the desktop sidebar (persisted). */
  readonly collapsed = inject(StorageService).persisted<boolean>('sidebar-collapsed', false);
  readonly isMobile = mediaSignal('(max-width: 767.98px)');
  readonly isTablet = mediaSignal('(min-width: 768px) and (max-width: 1199.98px)');
  /** Sidebar shows as an icon rail: forced on tablets, optional on desktop. */
  readonly rail = computed(() => !this.isMobile() && (this.isTablet() || this.collapsed()));

  readonly drawerOpen = signal(false);
  readonly paletteOpen = signal(false);

  toggleCollapsed(): void {
    this.collapsed.update((c) => !c);
  }
}
