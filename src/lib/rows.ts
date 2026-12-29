export type PhotoPresentation = 'editorial' | 'letterbox' | 'feature';

export interface AspectItem {
  width: number;
  height: number;
  presentation?: PhotoPresentation | undefined;
}

export type RowKind = 'pair' | 'trio' | 'feature' | 'letterbox';

export interface JustifiedRow<T extends AspectItem> {
  kind: RowKind;
  items: Array<{
    item: T;
    index: number;
    aspect: number;
  }>;
  aspectSum: number;
  isPartial: boolean;
}

const EDITORIAL_BEATS: ReadonlyArray<{ targetAspectSum: number; maxPerRow: number }> = [
  { targetAspectSum: 2.15, maxPerRow: 2 },
  { targetAspectSum: 2.85, maxPerRow: 3 },
  { targetAspectSum: 2.05, maxPerRow: 2 },
];

/**
 * Groups consecutive items into mixed editorial justified rows while preserving
 * exact Markdown DOM order and natural aspect ratios (zero cropping).
 *
 * - `presentation: 'feature'` or `'letterbox'` breaks onto its own dedicated showcase row.
 * - Normal `'editorial'` items cycle through asymmetric 2-up and balanced 3-up beats.
 */
export function buildJustifiedRows<T extends AspectItem>(
  items: readonly T[],
): Array<JustifiedRow<T>> {
  const rows: Array<JustifiedRow<T>> = [];
  let currentItems: Array<{ item: T; index: number; aspect: number }> = [];
  let currentSum = 0;
  let beatIndex = 0;

  const flushEditorialRow = (isEnd: boolean) => {
    if (currentItems.length === 0) return;
    const beat = EDITORIAL_BEATS[beatIndex % EDITORIAL_BEATS.length]!;
    const kind: RowKind = currentItems.length >= 3 ? 'trio' : 'pair';
    rows.push({
      kind,
      items: currentItems,
      aspectSum: currentSum,
      isPartial: isEnd && currentSum < beat.targetAspectSum * 0.72,
    });
    currentItems = [];
    currentSum = 0;
    beatIndex += 1;
  };

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i]!;
    const aspect = item.width > 0 && item.height > 0 ? item.width / item.height : 1.5;
    const presentation = item.presentation ?? 'editorial';

    if (presentation === 'feature' || presentation === 'letterbox') {
      flushEditorialRow(false);
      rows.push({
        kind: presentation,
        items: [{ item, index: i, aspect }],
        aspectSum: aspect,
        isPartial: false,
      });
      continue;
    }

    const beat = EDITORIAL_BEATS[beatIndex % EDITORIAL_BEATS.length]!;
    currentItems.push({ item, index: i, aspect });
    currentSum += aspect;

    const hitTarget = currentSum >= beat.targetAspectSum;
    const hitCap = currentItems.length >= beat.maxPerRow;
    const isLast = i === items.length - 1;

    if (hitTarget || hitCap || isLast) {
      flushEditorialRow(isLast);
    }
  }

  return rows;
}
