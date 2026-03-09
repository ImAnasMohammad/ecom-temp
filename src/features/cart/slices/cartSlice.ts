/**
 * Cart Slice
 * Manages shopping cart state: add, remove, update quantity.
 * Cart is persisted via redux-persist.
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartState, Product } from '../../../types';

const initialState: CartState = {
  items: [],
  loading: false,
  error: null,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    /** Add a product to the cart or increment its quantity */
    addToCart(state, action: PayloadAction<{ product: Product; quantity?: number }>) {
      const { product, quantity = 1 } = action.payload;
      const existing = state.items.find(item => item.product.id === product.id);
      if (existing) {
        existing.quantity = Math.min(existing.quantity + quantity, product.stock);
      } else {
        state.items.push({ product, quantity });
      }
    },

    /** Remove a product entirely from the cart */
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter(item => item.product.id !== action.payload);
    },

    /** Set exact quantity for a cart item */
    updateQuantity(state, action: PayloadAction<{ productId: string; quantity: number }>) {
      const { productId, quantity } = action.payload;
      const item = state.items.find(i => i.product.id === productId);
      if (item) {
        if (quantity <= 0) {
          state.items = state.items.filter(i => i.product.id !== productId);
        } else {
          item.quantity = Math.min(quantity, item.product.stock);
        }
      }
    },

    /** Clear all items from the cart */
    clearCart(state) {
      state.items = [];
    },
  },
});

// ============================================================
// SELECTORS
// ============================================================

export const selectCartTotalItems = (state: { cart: CartState }) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);

export const selectCartTotalPrice = (state: { cart: CartState }) =>
  state.cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
