import { useState } from 'react';
import type { Wishlist } from '../types';
import { mockProducts } from '../mockData';

interface ProductGridProps {
  wishlists: Wishlist[];
  activeWishlistId: string;
  onAddItem: (wishlistId: string, productId: string, qty: number) => void;
  onCreateWishlist: (name: string) => string;
}

export function ProductGrid({
  wishlists,
  activeWishlistId,
  onAddItem,
  onCreateWishlist,
}: ProductGridProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedWishlistId, setSelectedWishlistId] = useState(activeWishlistId || '');
  const [addedProductFeedback, setAddedProductFeedback] = useState<Record<string, boolean>>({});

  // Sync selected wishlist if the active one changes
  if (activeWishlistId && selectedWishlistId === '') {
    setSelectedWishlistId(activeWishlistId);
  }

  // Categories list
  const categories = ['All', ...new Set(mockProducts.map(p => p.category))];

  // Filter products
  const filteredProducts = mockProducts.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const selectedWishlist = wishlists.find(wishlist => wishlist.id === selectedWishlistId);

  const handleAddToWishlist = (productId: string) => {
    let targetListId = selectedWishlistId;
    
    // If there is no wishlist created yet, create a default one
    if (!targetListId) {
      if (wishlists.length > 0) {
        targetListId = wishlists[0].id;
        setSelectedWishlistId(targetListId);
      } else {
        targetListId = onCreateWishlist('My Wishlist');
        setSelectedWishlistId(targetListId);
      }
    }

    onAddItem(targetListId, productId, 1);

    // Set feedback state
    setAddedProductFeedback(prev => ({ ...prev, [productId]: true }));
    setTimeout(() => {
      setAddedProductFeedback(prev => ({ ...prev, [productId]: false }));
    }, 1500);
  };

  return (
    <div className="product-grid-section">
      <div className="storefront-controls">
        <div className="search-filter-box">
          <input
            type="text"
            className="input-field"
            placeholder="Search products..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          <select
            className="select-field"
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="active-list-selector">
          <span>Target Wishlist:</span>
          {wishlists.length === 0 ? (
            <button className="btn btn-primary btn-sm" onClick={() => onCreateWishlist('My Wishlist')}>
              Create a Wishlist
            </button>
          ) : (
            <select
              className="select-field"
              value={selectedWishlistId}
              onChange={e => setSelectedWishlistId(e.target.value)}
            >
              {wishlists.map(w => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.items.length})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>No products found</h3>
          <p>Try adjusting your search terms or category filter.</p>
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map(product => {
            const isAdded = addedProductFeedback[product.id];
            const isInSelectedWishlist = Boolean(
              selectedWishlist?.items.some(item => item.productId === product.id),
            );
            return (
              <div
                key={product.id}
                className={`product-card ${isInSelectedWishlist ? 'is-in-wishlist' : ''}`}
                id={`prod-card-${product.id}`}
              >
                <div className="product-image-container">
                  <img src={product.image} alt={product.name} className="product-image" loading="lazy" />
                  <span className="product-category">{product.category}</span>
                  {isInSelectedWishlist && (
                    <span className="product-saved-indicator">In wishlist</span>
                  )}
                </div>
                <div className="product-info">
                  <h3 className="product-name">{product.name}</h3>
                  <div className="product-price-row">
                    <span className="product-price">${product.price.toFixed(2)}</span>
                    <button
                      className={`btn btn-sm product-add-button ${isAdded ? 'btn-success' : isInSelectedWishlist ? 'btn-secondary' : 'btn-primary'}`}
                      onClick={() => handleAddToWishlist(product.id)}
                      disabled={isAdded}
                      id={`btn-add-${product.id}`}
                    >
                      {isAdded ? 'Added ✓' : isInSelectedWishlist ? 'Add another' : 'Add to Wishlist'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
