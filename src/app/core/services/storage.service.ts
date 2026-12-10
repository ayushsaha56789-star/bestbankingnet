import { Injectable, WritableSignal, effect, signal } from '@angular/core';

const PREFIX = 'nexa:';

/** Typed, namespaced LocalStorage wrapper. */
@Injectable({ providedIn: 'root' })
export class StorageService {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  }

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* quota or private mode — ignore */
    }
  }

  remove(key: string): void {
    localStorage.removeItem(PREFIX + key);
  }

  /** Remove every NexaBank key (used by "Reset demo data"). */
  clearAll(): void {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  }

  /**
   * A signal that is initialised from storage and written back on every change.
   * Must be called in an injection context (field initialiser / constructor).
   */
  persisted<T>(key: string, fallback: T): WritableSignal<T> {
    const s = signal<T>(this.get(key, fallback));
    effect(() => this.set(key, s()));
    return s;
  }
}
