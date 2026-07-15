import { useState, useEffect } from 'react';
import type { Wishlist } from '../types';
import { mockProducts } from '../mockData';

interface WishlistViewerProps {
  wishlists: Wishlist[];
  activeWishlistId: string;
  onSelectWishlist: (id: string) => void;
  onCreateWishlist: (name: string) => string;
  onDeleteWishlist: (id: string) => void;
  onRenameWishlist: (id: string, name: string) => void;
  onRemoveItem: (wishlistId: string, productId: string) => void;
  onUpdateQty: (wishlistId: string, productId: string, qty: number) => void;
}

export function WishlistViewer({
  wishlists,
  activeWishlistId,
  onSelectWishlist,
  onCreateWishlist,
  onDeleteWishlist,
  onRenameWishlist,
  onRemoveItem,
  onUpdateQty,
}: WishlistViewerProps) {
  const [newListName, setNewListName] = useState('');
  const [editingName, setEditingName] = useState('');

  const activeList = wishlists.find(w => w.id === activeWishlistId);

  // Sync editing name when active list changes
  useEffect(() => {
    if (activeList) {
      setEditingName(activeList.name);
    }
  }, [activeWishlistId, activeList?.name]);

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    const newId = onCreateWishlist(newListName);
    setNewListName('');
    onSelectWishlist(newId);
  };

  const handleRenameBlur = () => {
    if (activeList && editingName.trim() && editingName.trim() !== activeList.name) {
      onRenameWishlist(activeList.id, editingName.trim());
    }
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      (e.target as HTMLInputElement).blur();
    }
  };

  // Find product helper
  const getProductDetails = (productId: string) => {
    return mockProducts.find(p => p.id === productId);
  };

  // Summary statistics
  const totalItemsCount = activeList
    ? activeList.items.reduce((sum, item) => sum + item.qty, 0)
    : 0;

  const totalCost = activeList
    ? activeList.items.reduce((sum, item) => {
        const prod = getProductDetails(item.productId);
        return sum + (prod ? prod.price * item.qty : 0);
      }, 0)
    : 0;

  return (
    <div className="wishlist-panel">
      {/* Sidebar - Wishlist Manager */}
      <div className="sidebar-card">
        <h3 className="panel-title">My Wishlists</h3>
        {wishlists.length === 0 ? (
          <p className="sidebar-empty-copy">
            No wishlists created.
          </p>
        ) : (
          <div className="wishlist-list" id="wishlist-list-container">
            {wishlists.map(w => (
              <div
                key={w.id}
                className={`wishlist-list-item ${w.id === activeWishlistId ? 'active' : ''}`}
                onClick={() => onSelectWishlist(w.id)}
                id={`wishlist-tab-${w.id}`}
              >
                <span className="list-name">{w.name}</span>
                <span className="list-count">
                  {w.items.reduce((sum, item) => sum + item.qty, 0)}
                </span>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleCreateList} className="create-list-form">
          <h4>New Wishlist</h4>
          <input
            type="text"
            className="input-field"
            placeholder="e.g. Gift ideas, Tech upgrades..."
            value={newListName}
            onChange={e => setNewListName(e.target.value)}
            id="new-list-name-input"
          />
          <button type="submit" className="btn btn-secondary btn-sm" id="btn-create-list">
            Create List
          </button>
        </form>
      </div>

      {/* Main View - Wishlist Contents */}
      <div className="detail-card">
        {!activeList ? (
          <div className="empty-state empty-state-card">
            <div className="empty-icon">🎁</div>
            <h3>No Active Wishlist</h3>
            <p>Create or select a wishlist from the sidebar to view details.</p>
          </div>
        ) : (
          <div>
            <div className="detail-header">
              <div className="rename-box">
                <input
                  type="text"
                  className="rename-input"
                  value={editingName}
                  onChange={e => setEditingName(e.target.value)}
                  onBlur={handleRenameBlur}
                  onKeyDown={handleRenameKeyDown}
                  title="Click to rename wishlist"
                  id={`wishlist-name-input-${activeList.id}`}
                />
              </div>
              <div className="detail-actions">
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    if (confirm(`Are you sure you want to delete "${activeList.name}"?`)) {
                      onDeleteWishlist(activeList.id);
                    }
                  }}
                  id={`btn-delete-list-${activeList.id}`}
                >
                  Delete List
                </button>
              </div>
            </div>

            {activeList.items.length === 0 ? (
              <div className="empty-state empty-state-card">
                <div className="empty-icon">🛍️</div>
                <h3>This list is empty</h3>
                <p>Browse the storefront to add premium products to your "{activeList.name}" list.</p>
              </div>
            ) : (
              <div className="wishlist-items-table" id="wishlist-items-table">
                {activeList.items.map(item => {
                  const prod = getProductDetails(item.productId);
                  if (!prod) return null;

                  return (
                    <div
                      key={item.productId}
                      className="wishlist-item-row"
                      id={`wishlist-item-row-${item.productId}`}
                    >
                      <img src={prod.image} alt={prod.name} className="item-thumb" />
                      <div className="item-info">
                        <span className="item-name">{prod.name}</span>
                        <span className="item-added-date">
                          Added: {new Date(item.addedAt).toLocaleDateString()} at{' '}
                          {new Date(item.addedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div className="item-price-col">
                        <span className="item-price">${prod.price.toFixed(2)}</span>
                      </div>
                      <div className="item-qty-control">
                        <div className="qty-control">
                          <button
                            className="qty-btn"
                            onClick={() => onUpdateQty(activeList.id, item.productId, item.qty - 1)}
                            id={`qty-dec-${item.productId}`}
                          >
                            −
                          </button>
                          <input
                            type="number"
                            className="qty-input"
                            value={item.qty}
                            onChange={e => {
                              const val = parseInt(e.target.value, 10);
                              if (!isNaN(val)) {
                                onUpdateQty(activeList.id, item.productId, val);
                              }
                            }}
                            onBlur={e => {
                              const val = parseInt(e.target.value, 10);
                              if (isNaN(val) || val <= 0) {
                                onUpdateQty(activeList.id, item.productId, 1);
                              }
                            }}
                            id={`qty-input-${item.productId}`}
                          />
                          <button
                            className="qty-btn"
                            onClick={() => onUpdateQty(activeList.id, item.productId, item.qty + 1)}
                            id={`qty-inc-${item.productId}`}
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div className="item-action-col">
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => onRemoveItem(activeList.id, item.productId)}
                          id={`btn-remove-${item.productId}`}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}

                <div className="wishlist-summary-row">
                  <div className="summary-stats">
                    <div className="stat-item">
                      <span className="stat-label">Total Quantity</span>
                      <span className="stat-value" id="summary-total-qty">{totalItemsCount}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Estimated Total</span>
                      <span className="stat-value" id="summary-total-cost">${totalCost.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
