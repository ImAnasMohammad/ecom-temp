/**
 * Reports Slice
 * Manages sales report data fetching.
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { ReportsState } from '../../types';
import { reportsApi } from '../../data/mockApi';

const initialState: ReportsState = {
  data: null,
  loading: false,
  error: null,
};

export const fetchSalesReport = createAsyncThunk(
  'reports/fetchSales',
  async (_, { rejectWithValue }) => {
    try {
      return await reportsApi.getSalesReport();
    } catch (err: unknown) {
      return rejectWithValue((err as Error).message);
    }
  }
);

const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSalesReport.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchSalesReport.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchSalesReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default reportsSlice.reducer;
