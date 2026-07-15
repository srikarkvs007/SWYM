import { useState } from 'react';
import { useWishlists } from './hooks/useWishlists';
import { ProductGrid } from './components/ProductGrid';
import { WishlistViewer } from './components/WishlistViewer';
import { MergePanel } from './components/MergePanel';

export default function App() {
  const [activeTab, setActiveTab] = useState<'storefront' | 'wishlist' | 'merge'>('storefront');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const {
    wishlists,
    activeWishlistId,
    setActiveWishlistId,
    createWishlist,
    deleteWishlist,
    renameWishlist,
    addItemToWishlist,
    removeItemFromWishlist,
    updateItemQty,
    mergeWishlists,
    seedDemoData,
  } = useWishlists();

  const handleSeedDemoData = () => {
    seedDemoData();
    showToast('Demo wishlists seeded successfully!');
    setActiveTab('wishlist');
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleMergeAction = (idA: string, idB: string, newListName: string) => {
    const newId = mergeWishlists(idA, idB, newListName);
    showToast(`Merged wishlist "${newListName}" created!`);
    return newId;
  };

  const activeWishlist = wishlists.find(w => w.id === activeWishlistId);
  const activeWishlistItemCount = activeWishlist
    ? activeWishlist.items.reduce((sum, item) => sum + item.qty, 0)
    : 0;

  return (
    <>
      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            backgroundColor: 'var(--success)',
            color: '#ffffff',
            padding: '1rem 1.5rem',
            borderRadius: '0.75rem',
            boxShadow: 'var(--shadow)',
            zIndex: 9999,
            fontWeight: 600,
            animation: 'fadeIn 0.2s ease',
          }}
          id="toast-notification"
        >
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <header className="app-header">
        <div className="brand">
          <span className="brand-logo" id="app-logo">LUXE</span>
          <span className="brand-tag">Storefront</span>
        </div>
        <div className="header-actions">
          <button
            className="btn btn-primary btn-sm header-merge-action"
            onClick={() => setActiveTab('merge')}
            id="btn-open-merge"
          >
            Merge Lists
          </button>
          <button
            className="btn btn-secondary btn-sm"
            onClick={handleSeedDemoData}
            title="Seed two demo wishlists for testing merges"
            id="btn-seed-data"
          >
            ⚡ Load Demo Data
          </button>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="hero">
        <p className="hero-eyebrow">Personal collection</p>
        <h1 className="hero-title">Curate your ideal workspace.</h1>
        <p className="hero-subtitle">
          Browse our handpicked collection of workspace essentials, create custom wishlists, and effortlessly merge collections.
        </p>
      </section>

      {/* Navigation Tabs */}
      <div className="tabs-container">
        <nav className="tabs">
          <button
            className={`tab-btn ${activeTab === 'storefront' ? 'active' : ''}`}
            onClick={() => setActiveTab('storefront')}
            id="tab-storefront"
          >
            <span>Shop</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'wishlist' ? 'active' : ''}`}
            onClick={() => setActiveTab('wishlist')}
            id="tab-wishlist"
          >
            <span>Wishlists</span>
            {wishlists.length > 0 && (
              <span className="badge" id="badge-wishlist-count">
                {wishlists.length}
              </span>
            )}
          </button>
          <button
            className={`tab-btn ${activeTab === 'merge' ? 'active' : ''}`}
            onClick={() => setActiveTab('merge')}
            id="tab-merge"
          >
            <span>Merge</span>
          </button>
        </nav>

        {activeWishlist && activeTab === 'storefront' && (
          <div
            style={{
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
            id="header-active-wishlist-info"
          >
            <span>Active List:</span>
            <strong>{activeWishlist.name}</strong>
            <span className="badge">{activeWishlistItemCount} items</span>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <main className="view-content">
        {activeTab === 'storefront' && (
          <ProductGrid
            wishlists={wishlists}
            activeWishlistId={activeWishlistId}
            onAddItem={addItemToWishlist}
            onCreateWishlist={createWishlist}
          />
        )}

        {activeTab === 'wishlist' && (
          <WishlistViewer
            wishlists={wishlists}
            activeWishlistId={activeWishlistId}
            onSelectWishlist={setActiveWishlistId}
            onCreateWishlist={createWishlist}
            onDeleteWishlist={deleteWishlist}
            onRenameWishlist={renameWishlist}
            onRemoveItem={removeItemFromWishlist}
            onUpdateQty={updateItemQty}
          />
        )}

        {activeTab === 'merge' && (
          <MergePanel
            wishlists={wishlists}
            onMerge={handleMergeAction}
            onSelectTab={setActiveTab}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>&copy; {new Date().getFullYear()} Luxe Storefront. Crafted with Vanilla CSS & React.</p>
        <p style={{ marginTop: '0.25rem', fontSize: '0.75rem' }}>
          Perfect for static deployment to GitHub Pages. All selections persist in your browser's local storage.
        </p>
      </footer>
    </>
  );
}
