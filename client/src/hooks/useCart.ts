import { useCartContext } from '../store/CartContext';

export function useCart() {
  return useCartContext();
}
