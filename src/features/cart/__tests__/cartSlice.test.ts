/**
 * Tests: cartSlice
 */

import cartReducer, {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  selectCartTotalItems,
  selectCartTotalPrice,
} from '../slices/cartSlice';
import { CartState, Product } from '../../../types';

const mockProduct: Product = {
  id: 'p1',
  name: 'Test Product',
  description: 'A test product',
  price: 50.00,
  category: 'Electronics',
  imageUrl: '',
  stock: 10,
  rating: 4.5,
  reviewCount: 100,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

const mockProduct2: Product = { ...mockProduct, id: 'p2', name: 'Product 2', price: 30.00 };

const initialState: CartState = { items: [], loading: false, error: null };

describe('cartSlice', () => {
  describe('addToCart', () => {
    it('should add a new product to the cart', () => {
      const state = cartReducer(initialState, addToCart({ product: mockProduct }));
      expect(state.items).toHaveLength(1);
      expect(state.items[0].product.id).toBe('p1');
      expect(state.items[0].quantity).toBe(1);
    });

    it('should add product with specified quantity', () => {
      const state = cartReducer(initialState, addToCart({ product: mockProduct, quantity: 3 }));
      expect(state.items[0].quantity).toBe(3);
    });

    it('should increment quantity if product already in cart', () => {
      const withItem: CartState = { ...initialState, items: [{ product: mockProduct, quantity: 2 }] };
      const state = cartReducer(withItem, addToCart({ product: mockProduct, quantity: 1 }));
      expect(state.items).toHaveLength(1);
      expect(state.items[0].quantity).toBe(3);
    });

    it('should not exceed stock limit', () => {
      const withItem: CartState = { ...initialState, items: [{ product: mockProduct, quantity: 9 }] };
      const state = cartReducer(withItem, addToCart({ product: mockProduct, quantity: 5 }));
      expect(state.items[0].quantity).toBe(10); // capped at stock
    });

    it('should add multiple different products', () => {
      let state = cartReducer(initialState, addToCart({ product: mockProduct }));
      state = cartReducer(state, addToCart({ product: mockProduct2 }));
      expect(state.items).toHaveLength(2);
    });
  });

  describe('removeFromCart', () => {
    it('should remove a product from the cart', () => {
      const withItems: CartState = {
        ...initialState,
        items: [{ product: mockProduct, quantity: 1 }, { product: mockProduct2, quantity: 2 }],
      };
      const state = cartReducer(withItems, removeFromCart('p1'));
      expect(state.items).toHaveLength(1);
      expect(state.items[0].product.id).toBe('p2');
    });

    it('should not fail if product not in cart', () => {
      const state = cartReducer(initialState, removeFromCart('nonexistent'));
      expect(state.items).toHaveLength(0);
    });
  });

  describe('updateQuantity', () => {
    it('should update product quantity', () => {
      const withItem: CartState = { ...initialState, items: [{ product: mockProduct, quantity: 2 }] };
      const state = cartReducer(withItem, updateQuantity({ productId: 'p1', quantity: 5 }));
      expect(state.items[0].quantity).toBe(5);
    });

    it('should remove item if quantity set to 0', () => {
      const withItem: CartState = { ...initialState, items: [{ product: mockProduct, quantity: 2 }] };
      const state = cartReducer(withItem, updateQuantity({ productId: 'p1', quantity: 0 }));
      expect(state.items).toHaveLength(0);
    });

    it('should remove item if quantity is negative', () => {
      const withItem: CartState = { ...initialState, items: [{ product: mockProduct, quantity: 2 }] };
      const state = cartReducer(withItem, updateQuantity({ productId: 'p1', quantity: -1 }));
      expect(state.items).toHaveLength(0);
    });
  });

  describe('clearCart', () => {
    it('should empty the cart', () => {
      const withItems: CartState = {
        ...initialState,
        items: [{ product: mockProduct, quantity: 2 }, { product: mockProduct2, quantity: 1 }],
      };
      const state = cartReducer(withItems, clearCart());
      expect(state.items).toHaveLength(0);
    });
  });

  describe('selectors', () => {
    const stateWithItems = {
      cart: {
        items: [
          { product: mockProduct, quantity: 2 },  // 2 × $50 = $100
          { product: mockProduct2, quantity: 3 }, // 3 × $30 = $90
        ],
        loading: false,
        error: null,
      },
    };

    it('selectCartTotalItems should count all quantities', () => {
      expect(selectCartTotalItems(stateWithItems)).toBe(5);
    });

    it('selectCartTotalPrice should sum all item totals', () => {
      expect(selectCartTotalPrice(stateWithItems)).toBe(190);
    });

    it('should return 0 for empty cart', () => {
      const emptyState = { cart: initialState };
      expect(selectCartTotalItems(emptyState)).toBe(0);
      expect(selectCartTotalPrice(emptyState)).toBe(0);
    });
  });
});
