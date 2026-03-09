/**
 * Tests: productsSlice
 */

import productsReducer, {
  setFilters,
  resetFilters,
  setSelectedProduct,
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../slices/productsSlice';
import { ProductsState, Product } from '../../../types';

const mockProduct: Product = {
  id: 'p1',
  name: 'Test Product',
  description: 'A description',
  price: 99.99,
  category: 'Electronics',
  imageUrl: 'https://example.com/img.jpg',
  stock: 20,
  rating: 4.5,
  reviewCount: 50,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

const initialState: ProductsState = {
  items: [],
  filters: { search: '', category: '', minPrice: 0, maxPrice: 10000, sortBy: 'newest' },
  loading: false,
  error: null,
  selectedProduct: null,
};

describe('productsSlice', () => {
  describe('setFilters', () => {
    it('should update search filter', () => {
      const state = productsReducer(initialState, setFilters({ search: 'laptop' }));
      expect(state.filters.search).toBe('laptop');
    });

    it('should update multiple filters at once', () => {
      const state = productsReducer(initialState, setFilters({ category: 'Electronics', minPrice: 50 }));
      expect(state.filters.category).toBe('Electronics');
      expect(state.filters.minPrice).toBe(50);
    });

    it('should not overwrite unspecified filters', () => {
      const withSearch = productsReducer(initialState, setFilters({ search: 'shoes' }));
      const withCategory = productsReducer(withSearch, setFilters({ category: 'Clothing' }));
      expect(withCategory.filters.search).toBe('shoes');
      expect(withCategory.filters.category).toBe('Clothing');
    });
  });

  describe('resetFilters', () => {
    it('should restore all filters to defaults', () => {
      const modified = productsReducer(initialState, setFilters({ search: 'boots', category: 'Clothing', minPrice: 100 }));
      const reset = productsReducer(modified, resetFilters());
      expect(reset.filters).toEqual(initialState.filters);
    });
  });

  describe('setSelectedProduct', () => {
    it('should set selected product by id', () => {
      const withItems: ProductsState = { ...initialState, items: [mockProduct] };
      const state = productsReducer(withItems, setSelectedProduct('p1'));
      expect(state.selectedProduct).toEqual(mockProduct);
    });

    it('should set null if id is null', () => {
      const withSelected: ProductsState = { ...initialState, selectedProduct: mockProduct };
      const state = productsReducer(withSelected, setSelectedProduct(null));
      expect(state.selectedProduct).toBeNull();
    });

    it('should set null if id not found', () => {
      const state = productsReducer(initialState, setSelectedProduct('nonexistent'));
      expect(state.selectedProduct).toBeNull();
    });
  });

  describe('fetchProducts thunk', () => {
    it('should set loading: true when pending', () => {
      const state = productsReducer(initialState, { type: fetchProducts.pending.type });
      expect(state.loading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('should populate items when fulfilled', () => {
      const payload = [mockProduct];
      const state = productsReducer(initialState, { type: fetchProducts.fulfilled.type, payload });
      expect(state.loading).toBe(false);
      expect(state.items).toEqual(payload);
    });

    it('should set error when rejected', () => {
      const state = productsReducer(initialState, {
        type: fetchProducts.rejected.type,
        payload: 'Network error',
      });
      expect(state.loading).toBe(false);
      expect(state.error).toBe('Network error');
    });
  });

  describe('createProduct thunk', () => {
    it('should prepend new product to items on fulfilled', () => {
      const existing: ProductsState = { ...initialState, items: [mockProduct] };
      const newProd = { ...mockProduct, id: 'p2', name: 'New Product' };
      const state = productsReducer(existing, { type: createProduct.fulfilled.type, payload: newProd });
      expect(state.items[0]).toEqual(newProd);
      expect(state.items).toHaveLength(2);
    });
  });

  describe('updateProduct thunk', () => {
    it('should update product in list on fulfilled', () => {
      const withItem: ProductsState = { ...initialState, items: [mockProduct] };
      const updated = { ...mockProduct, name: 'Updated Name', price: 199.99 };
      const state = productsReducer(withItem, { type: updateProduct.fulfilled.type, payload: updated });
      expect(state.items[0].name).toBe('Updated Name');
      expect(state.items[0].price).toBe(199.99);
    });
  });

  describe('deleteProduct thunk', () => {
    it('should remove product from items on fulfilled', () => {
      const withItems: ProductsState = {
        ...initialState,
        items: [mockProduct, { ...mockProduct, id: 'p2' }],
      };
      const state = productsReducer(withItems, { type: deleteProduct.fulfilled.type, payload: 'p1' });
      expect(state.items).toHaveLength(1);
      expect(state.items[0].id).toBe('p2');
    });
  });
});
