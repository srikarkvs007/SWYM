import type { WishlistItem } from '../types';

export function mergeItems(itemsA: WishlistItem[], itemsB: WishlistItem[]): WishlistItem[] {
  const mergedItemsMap = new Map<string, WishlistItem>();

  // Process list A
  itemsA.forEach(item => {
    mergedItemsMap.set(item.productId, { ...item });
  });

  // Process list B and apply the merge rule
  itemsB.forEach(item => {
    const existing = mergedItemsMap.get(item.productId);
    if (existing) {
      const maxQty = Math.max(existing.qty, item.qty);
      
      let timestamp = existing.addedAt;
      if (item.qty > existing.qty) {
        timestamp = item.addedAt;
      } else if (item.qty === existing.qty) {
        const dateA = new Date(existing.addedAt).getTime();
        const dateB = new Date(item.addedAt).getTime();
        timestamp = dateA < dateB ? existing.addedAt : item.addedAt;
      }

      mergedItemsMap.set(item.productId, {
        productId: item.productId,
        qty: maxQty,
        addedAt: timestamp,
      });
    } else {
      mergedItemsMap.set(item.productId, { ...item });
    }
  });

  return Array.from(mergedItemsMap.values());
}
