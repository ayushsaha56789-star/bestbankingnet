import { Injectable, signal } from '@angular/core';

export type ToastKind = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  message?: string;
  action?: { label: string; run: () => void };
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private seq = 0;
  readonly toasts = signal<Toast[]>([]);

  show(kind: ToastKind, title: string, message?: string, action?: Toast['action'], duration = 4200): void {
    const id = ++this.seq;
    this.toasts.update((t) => [...t.slice(-3), { id, kind, title, message, action }]);
    setTimeout(() => this.dismiss(id), duration);
  }

  success(title: string, message?: string, action?: Toast['action']): void {
    this.show('success', title, message, action);
  }
  error(title: string, message?: string): void {
    this.show('error', title, message);
  }
  info(title: string, message?: string, action?: Toast['action']): void {
    this.show('info', title, message, action);
  }
  warning(title: string, message?: string): void {
    this.show('warning', title, message);
  }

  dismiss(id: number): void {
    this.toasts.update((t) => t.filter((x) => x.id !== id));
  }
}
