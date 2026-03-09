/**
 * Products Slice
 * Manages product catalog state: CRUD, search, filters.
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ProductsState, ProductFormData, ProductFilters } from '../../../types';
import { productsApi } from '../../../data/mockApi';

const initialFilters: ProductFilters = {
  search: '',
  category: '',
  minPrice: 0,
  maxPrice: 10000,
  sortBy: 'newest',
};

const initialState: ProductsState = {
  items: [],
  filters: initialFilters,
  loading: false,
  error: null,
  selectedProduct: null,
};

// ============================================================
// ASYNC THUNKS
// ============================================================

export const fetchProducts = createAsyncThunk(
  'products/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await productsApi.getAll();
    } catch (err: unknown) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const fetchProductById = createAsyncThunk(
  'products/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      return await productsApi.getById(id);
    } catch (err: unknown) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const createProduct = createAsyncThunk(
  'products/create',
  async (data: ProductFormData, { rejectWithValue }) => {
    try {
      return await productsApi.create(data);
    } catch (err: unknown) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const updateProduct = createAsyncThunk(
  'products/update',
  async ({ id, data }: { id: string; data: Partial<ProductFormData> }, { rejectWithValue }) => {
    try {
      return await productsApi.update(id, data);
    } catch (err: unknown) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const deleteProduct = createAsyncThunk(
  'products/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await productsApi.delete(id);
      return id;
    } catch (err: unknown) {
      return rejectWithValue((err as Error).message);
    }
  }
);

// ============================================================
// SLICE
// ============================================================

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setFilters(state, action: PayloadAction<Partial<ProductFilters>>) {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters(state) {
      state.filters = initialFilters;
    },
    setSelectedProduct(state, action: PayloadAction<string | null>) {
      state.selectedProduct = action.payload
        ? state.items.find(p => p.id === action.payload) ?? null
        : null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.selectedProduct = action.payload;
      });

    builder
      .addCase(createProduct.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    builder
      .addCase(updateProduct.fulfilled, (state, action) => {
        const idx = state.items.findIndex(p => p.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
        if (state.selectedProduct?.id === action.payload.id) {
          state.selectedProduct = action.payload;
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    builder
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.items = state.items.filter(p => p.id !== action.payload);
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { setFilters, resetFilters, setSelectedProduct, clearError } = productsSlice.actions;
export default productsSlice.reducer;
