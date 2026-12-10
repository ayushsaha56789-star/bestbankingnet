import { CategoryId } from '../../core/models/banking.models';

/**
 * Colour follows the entity, never its rank: each major spending category owns
 * one fixed series slot, everything else folds into the neutral "other" colour.
 */
const SLOT: Partial<Record<CategoryId, string>> = {
  rent: 'var(--series-1)',
  food: 'var(--series-2)',
  shopping: 'var(--series-3)',
  groceries: 'var(--series-4)',
  bills: 'var(--series-5)',
  travel: 'var(--series-6)',
};

export const categoryColor = (c: CategoryId | 'other') => (c === 'other' ? 'var(--series-other)' : (SLOT[c] ?? 'var(--series-other)'));

/** Donut slices: categories with their own colour slot, the rest folded into one "Other" slice. */
export function categorySlices(totals: { category: CategoryId; total: number }[], labelOf: (c: CategoryId) => string) {
  const slices: { label: string; value: number; color: string; category: CategoryId | 'other' }[] = [];
  let other = 0;
  for (const t of totals) {
    if (SLOT[t.category]) slices.push({ label: labelOf(t.category), value: Math.round(t.total), color: SLOT[t.category]!, category: t.category });
    else other += t.total;
  }
  slices.sort((a, b) => b.value - a.value);
  if (other > 0) slices.push({ label: 'Other', value: Math.round(other), color: 'var(--series-other)', category: 'other' });
  return slices;
}
