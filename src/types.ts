export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
}

export interface WishlistItem {
  productId: string;
  addedAt: string; // ISO timestamp string
  qty: number;
}

export interface Wishlist {
  id: string;
  name: string;
  items: WishlistItem[];
}
