import { DestroyRef, ElementRef, inject, signal } from '@angular/core';

export interface Pt {
  x: number;
  y: number;
}

/** Monotone cubic interpolation (Fritsch–Carlson): smooth without overshooting the data. */
export function monotonePath(pts: Pt[]): string {
  const n = pts.length;
  if (n === 0) return '';
  if (n === 1) return `M${pts[0].x},${pts[0].y}`;
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1].x - pts[i].x;
    m[i] = (pts[i + 1].y - pts[i].y) / (dx[i] || 1);
  }
  const t: number[] = [m[0]];
  for (let i = 1; i < n - 1; i++) {
    t[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
  }
  t[n - 1] = m[n - 2];
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C${pts[i].x + h},${pts[i].y + h * t[i]} ${pts[i + 1].x - h},${pts[i + 1].y - h * t[i + 1]} ${pts[i + 1].x},${pts[i + 1].y}`;
  }
  return d;
}

/** Clean axis ticks: 0 → a round maximum, in 3–5 steps. */
export function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0];
  const raw = max / count;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((s) => s * pow).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let v = 0; v <= max + step * 0.001; v += step) ticks.push(v);
  if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + step);
  return ticks;
}

/** Compact INR for axes: ₹0, ₹50K, ₹1.5L, ₹2Cr. */
export function axisINR(v: number): string {
  if (v === 0) return '₹0';
  if (v >= 1e7) return `₹${+(v / 1e7).toFixed(1)}Cr`;
  if (v >= 1e5) return `₹${+(v / 1e5).toFixed(1)}L`;
  if (v >= 1e3) return `₹${+(v / 1e3).toFixed(0)}K`;
  return `₹${v}`;
}

/** Signal tracking the host element's content width. Call in an injection context. */
export function hostWidth(initial = 600) {
  const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const width = signal(initial);
  const ro = new ResizeObserver(([e]) => width.set(Math.max(120, Math.round(e.contentRect.width))));
  ro.observe(el);
  inject(DestroyRef).onDestroy(() => ro.disconnect());
  return width;
}

/** Rect with only the top corners rounded (bar anchored to the baseline). */
export function topRoundedRect(x: number, y: number, w: number, h: number, r = 4): string {
  if (h <= 0) return '';
  const rr = Math.min(r, w / 2, h);
  return `M${x},${y + h} V${y + rr} Q${x},${y} ${x + rr},${y} H${x + w - rr} Q${x + w},${y} ${x + w},${y + rr} V${y + h} Z`;
}

export interface ChartSeries {
  name: string;
  /** CSS colour, usually a var(--series-n) token. */
  color: string;
  values: number[];
}
