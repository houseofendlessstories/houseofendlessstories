export interface AspectItem {
  width: number;
  height: number;
}

export interface JustifiedRow<T extends AspectItem> {
  items: Array<{
    item: T;
    index: number;
    aspect: number;
  }>;
  aspectSum: number;
  isPartial: boolean;
}

/**
 * Groups consecutive items into justified rows while preserving exact DOM order
 * and natural aspect ratios (zero cropping).
 *
 * Rows aim for `targetAspectSum` (e.g., 2.4–3.2), capping each row at `maxPerRow`
 * so photos stay large and calm like a print monograph.
 */
export function buildJustifiedRows<T extends AspectItem>(
  items: readonly T[],
  options: { targetAspectSum?: number; maxPerRow?: number } = {},
): Array<JustifiedRow<T>> {
  const targetAspectSum = options.targetAspectSum ?? 2.35;
  const maxPerRow = options.maxPerRow ?? 3;

  const rows: Array<JustifiedRow<T>> = [];
  let currentItems: Array<{ item: T; index: number; aspect: number }> = [];
  let currentSum = 0;

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i]!;
    const aspect = item.width > 0 && item.height > 0 ? item.width / item.height : 1.5;

    currentItems.push({ item, index: i, aspect });
    currentSum += aspect;

    const hitTarget = currentSum >= targetAspectSum;
    const hitCap = currentItems.length >= maxPerRow;
    const isLast = i === items.length - 1;

    if (hitTarget || hitCap || isLast) {
      rows.push({
        items: currentItems,
        aspectSum: currentSum,
        isPartial: isLast && currentSum < targetAspectSum * 0.72,
      });
      currentItems = [];
      currentSum = 0;
    }
  }

  return rows;
}
