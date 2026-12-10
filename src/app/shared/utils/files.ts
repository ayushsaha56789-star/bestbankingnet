/**
 * Browser-side file helpers: receipts (printable HTML), CSV statements and
 * clipboard. On the Spring Boot backend, receipts and statements would come
 * from GET /api/v1/transactions/{id}/receipt and /statements as PDFs.
 */

export interface ReceiptRow {
  label: string;
  value: string;
}

export interface ReceiptData {
  title: string;
  amount: number;
  direction: 'debit' | 'credit';
  status: 'success' | 'pending' | 'failed';
  reference: string;
  date: string;
  rows: ReceiptRow[];
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const inr = (n: number) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function save(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Downloads a self-contained, printable HTML receipt. */
export function downloadReceipt(r: ReceiptData): void {
  const statusLabel = r.status === 'success' ? 'Successful' : r.status === 'pending' ? 'Pending' : 'Failed';
  const statusColor = r.status === 'success' ? '#0e9f6e' : r.status === 'pending' ? '#d97706' : '#e0294b';
  const when = new Date(r.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>NexaBank receipt ${esc(r.reference)}</title>
<style>
*{box-sizing:border-box}body{margin:0;padding:40px 16px;background:#f4f5fb;font:15px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0d0f24}
.r{max-width:440px;margin:auto;background:#fff;border-radius:24px;overflow:hidden;box-shadow:0 20px 60px -20px rgba(40,20,120,.25)}
.h{padding:28px;background:linear-gradient(135deg,#7c5cff,#3b82f6);color:#fff}
.b{display:flex;align-items:center;gap:10px;font-weight:800;font-size:18px}.b i{width:32px;height:32px;border-radius:10px;background:rgba(255,255,255,.2);display:grid;place-items:center;font-style:normal}
.a{font-size:38px;font-weight:800;letter-spacing:-.02em;margin:22px 0 4px}.t{opacity:.85}
.s{display:inline-block;margin-top:14px;padding:4px 12px;border-radius:99px;background:#fff;color:${statusColor};font-weight:700;font-size:13px}
dl{margin:0;padding:12px 28px 8px}dl div{display:flex;justify-content:space-between;gap:16px;padding:11px 0;border-bottom:1px solid #eceef6}
dt{color:#50557a}dd{margin:0;font-weight:600;text-align:right;word-break:break-word}
.f{padding:18px 28px 26px;color:#8a8eab;font-size:12px;text-align:center}
@media print{body{background:#fff;padding:0}.r{box-shadow:none}}
</style></head><body><div class="r">
<div class="h"><div class="b"><i>N</i>NexaBank</div>
<div class="a">${r.direction === 'credit' ? '+' : '−'}${inr(r.amount)}</div><div class="t">${esc(r.title)}</div>
<span class="s">${statusLabel}</span></div>
<dl><div><dt>Date</dt><dd>${esc(when)}</dd></div>
${r.rows.map((x) => `<div><dt>${esc(x.label)}</dt><dd>${esc(x.value)}</dd></div>`).join('')}
<div><dt>Reference</dt><dd>${esc(r.reference)}</dd></div></dl>
<div class="f">NexaBank is a fictional bank built for demonstration. No real money moved.<br>Use Ctrl + P to save this receipt as a PDF.</div>
</div></body></html>`;
  save(new Blob([html], { type: 'text/html' }), `NexaBank-receipt-${r.reference}.html`);
}

/** Downloads rows as an RFC 4180 CSV file (opens cleanly in Excel). */
export function downloadCsv(filename: string, header: string[], rows: (string | number)[][]): void {
  const cell = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const body = [header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
  // BOM so Excel reads ₹ and other UTF-8 characters correctly.
  save(new Blob(['﻿' + body], { type: 'text/csv;charset=utf-8' }), filename);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Short random reference like the ones banks print on receipts. */
export function makeRef(prefix = 'NXA'): string {
  return prefix + Date.now().toString().slice(-8) + Math.floor(Math.random() * 90 + 10);
}
