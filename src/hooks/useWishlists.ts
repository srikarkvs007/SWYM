import { useState, useEffect } from 'react';
import type { Wishlist, WishlistItem } from '../types';
import { mergeItems } from '../utils/mergeUtils';

const STORAGE_KEY = 'storefront_wishlists';
const ACTIVE_KEY = 'storefront_active_wishlist_id';

export function useWishlists() {
  const [wishlists, setWishlists] = useState<Wishlist[]>([]);
  const [activeWishlistId, setActiveWishlistId] = useState<string>('');

  // Initial load
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const savedActive = localStorage.getItem(ACTIVE_KEY);

    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Wishlist[];
        setWishlists(parsed);
        if (parsed.length > 0) {
          const activeId = savedActive && parsed.some(w => w.id === savedActive)
            ? savedActive
            : parsed[0].id;
          setActiveWishlistId(activeId);
        }
      } catch (e) {
        console.error('Error parsing wishlists from localStorage', e);
        initializeDefaultWishlists();
      }
    } else {
      initializeDefaultWishlists();
    }
  }, []);

  // Save to localStorage whenever state changes
  const saveWishlistsState = (newWishlists: Wishlist[]) => {
    setWishlists(newWishlists);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newWishlists));
  };

  const saveActiveId = (id: string) => {
    setActiveWishlistId(id);
    localStorage.setItem(ACTIVE_KEY, id);
  };

  // Helper to initialize default wishlists if none exist
  const initializeDefaultWishlists = () => {
    const defaultLists: Wishlist[] = [
      { id: 'list-default-1', name: 'Tech Wishlist', items: [] },
      { id: 'list-default-2', name: 'Home Styling', items: [] }
    ];
    saveWishlistsState(defaultLists);
    saveActiveId('list-default-1');
  };

  // Create a new empty wishlist
  const createWishlist = (name: string): string => {
    const newId = `list-${Date.now()}`;
    const newList: Wishlist = {
      id: newId,
      name: name.trim() || `Wishlist ${wishlists.length + 1}`,
      items: [],
    };
    const updated = [...wishlists, newList];
    saveWishlistsState(updated);
    saveActiveId(newId);
    return newId;
  };

  // Delete a wishlist
  const deleteWishlist = (id: string) => {
    const updated = wishlists.filter(w => w.id !== id);
    saveWishlistsState(updated);
    if (activeWishlistId === id) {
      if (updated.length > 0) {
        saveActiveId(updated[0].id);
      } else {
        saveActiveId('');
      }
    }
  };

  // Rename an existing wishlist
  const renameWishlist = (id: string, newName: string) => {
    if (!newName.trim()) return;
    const updated = wishlists.map(w => {
      if (w.id === id) {
        return { ...w, name: newName.trim() };
      }
      return w;
    });
    saveWishlistsState(updated);
  };

  // Add an item to a wishlist (increments quantity if it already exists)
  const addItemToWishlist = (wishlistId: string, productId: string, qty: number = 1) => {
    const updated = wishlists.map(w => {
      if (w.id === wishlistId) {
        const existingItemIndex = w.items.findIndex(item => item.productId === productId);
        let newItems = [...w.items];
        
        if (existingItemIndex > -1) {
          const existing = newItems[existingItemIndex];
          newItems[existingItemIndex] = {
            ...existing,
            qty: existing.qty + qty,
            addedAt: new Date().toISOString(), // Update timestamp to the latest add action
          };
        } else {
          const newItem: WishlistItem = {
            productId,
            addedAt: new Date().toISOString(),
            qty,
          };
          newItems.push(newItem);
        }
        return { ...w, items: newItems };
      }
      return w;
    });
    saveWishlistsState(updated);
  };

  // Remove an item from a wishlist
  const removeItemFromWishlist = (wishlistId: string, productId: string) => {
    const updated = wishlists.map(w => {
      if (w.id === wishlistId) {
        return {
          ...w,
          items: w.items.filter(item => item.productId !== productId),
        };
      }
      return w;
    });
    saveWishlistsState(updated);
  };

  // Update quantity of an item
  const updateItemQty = (wishlistId: string, productId: string, newQty: number) => {
    if (newQty <= 0) {
      removeItemFromWishlist(wishlistId, productId);
      return;
    }
    const updated = wishlists.map(w => {
      if (w.id === wishlistId) {
        return {
          ...w,
          items: w.items.map(item => {
            if (item.productId === productId) {
              return { ...item, qty: newQty };
            }
            return item;
          }),
        };
      }
      return w;
    });
    saveWishlistsState(updated);
  };

  // Merge two wishlists A and B
  const mergeWishlists = (idA: string, idB: string, newListName: string): string => {
    const listA = wishlists.find(w => w.id === idA);
    const listB = wishlists.find(w => w.id === idB);

    if (!listA || !listB) {
      throw new Error('One or both wishlists were not found.');
    }

    const mergedItems = mergeItems(listA.items, listB.items);
    const newId = `list-merged-${Date.now()}`;
    const mergedList: Wishlist = {
      id: newId,
      name: newListName.trim() || `Merged: ${listA.name} + ${listB.name}`,
      items: mergedItems,
    };

    const updated = [...wishlists, mergedList];
    saveWishlistsState(updated);
    saveActiveId(newId);
    return newId;
  };

  // Seed standard demo data
  const seedDemoData = () => {
    // Two seeded lists: "Tech Upgrades" and "Home Office Setup"
    // List A has:
    //   prod-2 (Wireless ANC Headphones, qty: 1)
    //   prod-3 (Premium Mechanical Keyboard, qty: 2)
    //   prod-1 (Minimalist Desk Lamp, qty: 1)
    // List B has:
    //   prod-5 (Ergonomic Desk Mat, qty: 1)
    //   prod-3 (Premium Mechanical Keyboard, qty: 1) -- Overlap, qty A is 2, qty B is 1
    //   prod-9 (Dual Charging Stand, qty: 1)

    const baseTime = new Date();
    const timeA = new Date(baseTime.getTime() - 3600000).toISOString(); // 1 hour ago
    const timeB = new Date(baseTime.getTime() - 1800000).toISOString(); // 30 mins ago

    const demoLists: Wishlist[] = [
      {
        id: 'demo-list-1',
        name: 'Tech Upgrades',
        items: [
          { productId: 'prod-2', qty: 1, addedAt: timeA },
          { productId: 'prod-3', qty: 2, addedAt: timeA },
          { productId: 'prod-1', qty: 1, addedAt: timeA },
        ]
      },
      {
        id: 'demo-list-2',
        name: 'Home Office Setup',
        items: [
          { productId: 'prod-5', qty: 1, addedAt: timeB },
          { productId: 'prod-3', qty: 1, addedAt: timeB }, // Keyboard overlap
          { productId: 'prod-9', qty: 1, addedAt: timeB },
        ]
      }
    ];

    saveWishlistsState(demoLists);
    saveActiveId('demo-list-1');
  };

  return {
    wishlists,
    activeWishlistId,
    setActiveWishlistId: saveActiveId,
    createWishlist,
    deleteWishlist,
    renameWishlist,
    addItemToWishlist,
    removeItemFromWishlist,
    updateItemQty,
    mergeWishlists,
    seedDemoData,
  };
}
