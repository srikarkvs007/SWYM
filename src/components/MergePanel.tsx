import { useState, useEffect } from 'react';
import type { Wishlist, WishlistItem } from '../types';
import { mockProducts } from '../mockData';

interface MergePanelProps {
  wishlists: Wishlist[];
  onMerge: (idA: string, idB: string, newListName: string) => string;
  onSelectTab: (tab: 'storefront' | 'wishlist' | 'merge') => void;
}

interface PreviewItem extends WishlistItem {
  source: 'only-a' | 'only-b' | 'both-a-larger' | 'both-b-larger' | 'both-equal';
  qtyA?: number;
  qtyB?: number;
}

export function MergePanel({ wishlists, onMerge, onSelectTab }: MergePanelProps) {
  const [listAId, setListAId] = useState('');
  const [listBId, setListBId] = useState('');
  const [mergedName, setMergedName] = useState('');
  const [isCustomName, setIsCustomName] = useState(false);

  // Initialize selectors
  useEffect(() => {
    if (wishlists.length > 0) {
      if (!listAId || !wishlists.some(w => w.id === listAId)) {
        setListAId(wishlists[0].id);
      }
      if (!listBId || !wishlists.some(w => w.id === listBId)) {
        setListBId(wishlists[Math.min(1, wishlists.length - 1)].id);
      }
    }
  }, [wishlists, listAId, listBId]);

  const listA = wishlists.find(w => w.id === listAId);
  const listB = wishlists.find(w => w.id === listBId);

  // Update default merged name dynamically when selections change
  useEffect(() => {
    if (!isCustomName && listA && listB) {
      if (listAId === listBId) {
        setMergedName(`Clone of ${listA.name}`);
      } else {
        setMergedName(`Merged: ${listA.name} + ${listB.name}`);
      }
    }
  }, [listAId, listBId, listA?.name, listB?.name, isCustomName]);

  // Compute live merge preview items
  const getMergePreview = (): PreviewItem[] => {
    if (!listA || !listB) return [];

    const previewItemsMap = new Map<string, PreviewItem>();

    // Add list A items
    listA.items.forEach(item => {
      previewItemsMap.set(item.productId, {
        ...item,
        source: 'only-a',
        qtyA: item.qty,
        qtyB: 0,
      });
    });

    // Add list B items and apply merge logic
    listB.items.forEach(item => {
      const existing = previewItemsMap.get(item.productId);
      if (existing) {
        let source: PreviewItem['source'] = 'both-equal';
        if (existing.qty > item.qty) {
          source = 'both-a-larger';
        } else if (item.qty > existing.qty) {
          source = 'both-b-larger';
        }

        previewItemsMap.set(item.productId, {
          productId: item.productId,
          qty: Math.max(existing.qty, item.qty),
          addedAt: item.qty > existing.qty ? item.addedAt : existing.addedAt,
          source,
          qtyA: existing.qty,
          qtyB: item.qty,
        });
      } else {
        previewItemsMap.set(item.productId, {
          ...item,
          source: 'only-b',
          qtyA: 0,
          qtyB: item.qty,
        });
      }
    });

    return Array.from(previewItemsMap.values());
  };

  const previewItems = getMergePreview();

  const handleMerge = () => {
    if (!listAId || !listBId) return;
    try {
      onMerge(listAId, listBId, mergedName);
      onSelectTab('wishlist');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error merging wishlists');
    }
  };

  const getProductDetails = (productId: string) => {
    return mockProducts.find(p => p.id === productId);
  };

  const isSameList = listAId === listBId;
  const isOneEmpty = (listA?.items.length === 0) || (listB?.items.length === 0);
  const isBothEmpty = (listA?.items.length === 0) && (listB?.items.length === 0);

  return (
    <div className="merge-container">
      <div className="merge-intro">
        <p className="merge-eyebrow">Combine collections</p>
        <h2 className="merge-title">Merge two wishlists.</h2>
        <p>Choose two lists, preview the result, then create a separate merged wishlist.</p>
      </div>
      
      {wishlists.length < 2 ? (
        <div className="empty-state">
          <div className="empty-icon">🧙‍♂️</div>
          <h3>Needs At Least Two Wishlists</h3>
          <p>Please create and add items to at least two distinct wishlists to use the merge functionality.</p>
          <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => onSelectTab('storefront')}>
            Go to Storefront
          </button>
        </div>
      ) : (
        <div className="merge-wizard">
          {/* List Selectors */}
          <div className="merge-selectors">
            <div className="select-card">
              <span className="merge-step">1</span>
              <h3>Choose the first list</h3>
              <select
                className="select-field"
                value={listAId}
                onChange={e => setListAId(e.target.value)}
                id="merge-select-a"
              >
                {wishlists.map(w => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.items.length} items)
                  </option>
                ))}
              </select>
            </div>

            <div className="merge-connector">⟷</div>

            <div className="select-card">
              <span className="merge-step">2</span>
              <h3>Choose the second list</h3>
              <select
                className="select-field"
                value={listBId}
                onChange={e => setListBId(e.target.value)}
                id="merge-select-b"
              >
                {wishlists.map(w => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.items.length} items)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Merge Name Input */}
          <div className="merge-name-box">
            <span className="merge-step">3</span>
            <h3>Name the new wishlist</h3>
            <input
              type="text"
              className="input-field"
              value={mergedName}
              onChange={e => {
                setMergedName(e.target.value);
                setIsCustomName(true);
              }}
              placeholder="Enter merged list name..."
              id="merged-list-name-input"
            />
            {isCustomName && (
              <button
                className="btn btn-secondary btn-sm"
                style={{ width: 'fit-content', marginTop: '0.25rem' }}
                onClick={() => setIsCustomName(false)}
              >
                Reset to Default Name
              </button>
            )}
          </div>

          {/* Edge Case Warning Banners */}
          {isSameList && (
            <div className="alert alert-warning" id="merge-warning-self">
              <span>⚠️</span>
              <div>
                <strong>Edge Case: Merging a list with itself</strong>
                <p style={{ marginTop: '0.25rem', fontSize: '0.85rem' }}>
                  The merge result will contain the exact same items with their current quantities. No quantities will change because $\max(qty, qty) = qty$.
                </p>
              </div>
            </div>
          )}

          {isBothEmpty && !isSameList && (
            <div className="alert alert-info" id="merge-info-both-empty">
              <span>ℹ️</span>
              <div>
                <strong>Edge Case: Both wishlists are empty</strong>
                <p style={{ marginTop: '0.25rem', fontSize: '0.85rem' }}>
                  The merge result will be a new, empty wishlist.
                </p>
              </div>
            </div>
          )}

          {isOneEmpty && !isBothEmpty && !isSameList && (
            <div className="alert alert-info" id="merge-info-one-empty">
              <span>ℹ️</span>
              <div>
                <strong>Edge Case: Merging with an empty list</strong>
                <p style={{ marginTop: '0.25rem', fontSize: '0.85rem' }}>
                  One of the lists is empty, so the merged list will copy all items and quantities from the non-empty list exactly.
                </p>
              </div>
            </div>
          )}

          {/* Live Preview Area */}
          <div className="merge-preview-container">
            <div className="merge-preview-header">
              <span className="merge-preview-title">
                📊 Live Merge Preview
                <span className="badge" style={{ marginLeft: '0.5rem' }}>
                  {previewItems.length} unique items
                </span>
              </span>
              <button
                className="btn btn-primary merge-cta"
                onClick={handleMerge}
                disabled={!listA || !listB}
                id="btn-perform-merge"
              >
                Create merged wishlist
              </button>
            </div>

            {previewItems.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem 1rem' }}>
                <p>No products will be in the merged result (both selected lists are empty).</p>
              </div>
            ) : (
              <div className="preview-grid" id="merge-preview-grid">
                {previewItems.map(item => {
                  const prod = getProductDetails(item.productId);
                  if (!prod) return null;

                  let sourceLabel = '';
                  let sourceClass = '';

                  if (item.source === 'only-a') {
                    sourceLabel = `Only in ${listA?.name}`;
                    sourceClass = 'source-a';
                  } else if (item.source === 'only-b') {
                    sourceLabel = `Only in ${listB?.name}`;
                    sourceClass = 'source-b';
                  } else {
                    const matchText = item.source === 'both-equal'
                      ? 'Equal Qty'
                      : item.source === 'both-a-larger'
                        ? `Max from ${listA?.name}`
                        : `Max from ${listB?.name}`;
                    sourceLabel = `Overlap (${matchText}: ${item.qtyA} vs ${item.qtyB})`;
                    sourceClass = 'source-both-a';
                  }

                  return (
                    <div key={item.productId} className="preview-row" id={`merge-preview-item-${item.productId}`}>
                      <img src={prod.image} alt={prod.name} className="preview-thumb" />
                      <span className="preview-name">{prod.name}</span>
                      <span className="preview-qty">Qty: {item.qty}</span>
                      <span className={`preview-source ${sourceClass}`}>{sourceLabel}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
