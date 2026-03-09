/**
 * Orders Slice
 * Manages order state: place order, fetch history, track status.
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { OrdersState, PlaceOrderData, OrderStatus } from '../../../types/index';
import { ordersApi } from '../../../data/mockApi';

const initialState: OrdersState = {
  orders: [],
  loading: false,
  error: null,
};

// ============================================================
// ASYNC THUNKS
// ============================================================

export const fetchUserOrders = createAsyncThunk(
  'orders/fetchUserOrders',
  async (userId: string, { rejectWithValue }) => {
    try {
      return await ordersApi.getUserOrders(userId);
    } catch (err: unknown) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const fetchAllOrders = createAsyncThunk(
  'orders/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await ordersApi.getAllOrders();
    } catch (err: unknown) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const placeOrder = createAsyncThunk(
  'orders/place',
  async ({ userId, data }: { userId: string; data: PlaceOrderData }, { rejectWithValue }) => {
    try {
      return await ordersApi.placeOrder(userId, data);
    } catch (err: unknown) {
      return rejectWithValue((err as Error).message);
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'orders/updateStatus',
  async ({ orderId, status }: { orderId: string; status: OrderStatus }, { rejectWithValue }) => {
    try {
      return await ordersApi.updateStatus(orderId, status);
    } catch (err: unknown) {
      return rejectWithValue((err as Error).message);
    }
  }
);

// ============================================================
// SLICE
// ============================================================

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserOrders.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(fetchAllOrders.pending, (state) => { state.loading = true; })
      .addCase(fetchAllOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchAllOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(placeOrder.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.orders.unshift(action.payload);
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const idx = state.orders.findIndex(o => o.id === action.payload.id);
        if (idx !== -1) state.orders[idx] = action.payload;
      });
  },
});

export const { clearError } = ordersSlice.actions;
export default ordersSlice.reducer;
