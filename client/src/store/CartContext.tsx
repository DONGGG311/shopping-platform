import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { CartItem } from '../types';
import { cartService } from '../services/cartService';

interface CartState {
  items: CartItem[];
  loading: boolean;
  totalCount: number;
  totalPrice: number;
  fetchCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
}

const CartContext = createContext<CartState | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.product_price * item.quantity, 0);

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      const res = await cartService.getList();
      setItems(res.data);
    } catch {
      // 静默失败
    } finally {
      setLoading(false);
    }
  }, []);

  const addToCart = useCallback(async (productId: string, quantity = 1) => {
    await cartService.addItem(productId, quantity);
    await fetchCart();
  }, [fetchCart]);

  const updateQuantity = useCallback(async (id: string, quantity: number) => {
    await cartService.updateQuantity(id, quantity);
    await fetchCart();
  }, [fetchCart]);

  const removeItem = useCallback(async (id: string) => {
    await cartService.removeItem(id);
    await fetchCart();
  }, [fetchCart]);

  return (
    <CartContext.Provider
      value={{ items, loading, totalCount, totalPrice, fetchCart, addToCart, updateQuantity, removeItem }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCartContext(): CartState {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCartContext must be used within CartProvider');
  }
  return ctx;
}
