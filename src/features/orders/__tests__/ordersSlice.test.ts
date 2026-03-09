/**
 * Tests: ordersSlice
 */

import ordersReducer, { fetchUserOrders, placeOrder, updateOrderStatus } from '../slices/ordersSlice';
import { OrdersState, Order } from '../../../types';

const mockOrder: Order = {
  id: 'ord1',
  userId: 'u1',
  items: [],
  status: 'pending',
  totalAmount: 150.00,
  shippingAddress: { street: '1 Main St', city: 'NYC', state: 'NY', zip: '10001', country: 'USA' },
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

const initialState: OrdersState = { orders: [], loading: false, error: null };

describe('ordersSlice', () => {
  describe('fetchUserOrders', () => {
    it('sets loading: true when pending', () => {
      const state = ordersReducer(initialState, { type: fetchUserOrders.pending.type });
      expect(state.loading).toBe(true);
    });

    it('populates orders when fulfilled', () => {
      const state = ordersReducer(initialState, { type: fetchUserOrders.fulfilled.type, payload: [mockOrder] });
      expect(state.orders).toHaveLength(1);
      expect(state.loading).toBe(false);
    });

    it('sets error when rejected', () => {
      const state = ordersReducer(initialState, { type: fetchUserOrders.rejected.type, payload: 'Failed' });
      expect(state.error).toBe('Failed');
    });
  });

  describe('placeOrder', () => {
    it('prepends new order when fulfilled', () => {
      const existing: OrdersState = { ...initialState, orders: [mockOrder] };
      const newOrder: Order = { ...mockOrder, id: 'ord2', status: 'pending' };
      const state = ordersReducer(existing, { type: placeOrder.fulfilled.type, payload: newOrder });
      expect(state.orders[0].id).toBe('ord2');
      expect(state.orders).toHaveLength(2);
    });
  });

  describe('updateOrderStatus', () => {
    it('updates order status in the list', () => {
      const existing: OrdersState = { ...initialState, orders: [mockOrder] };
      const updated: Order = { ...mockOrder, status: 'shipped' };
      const state = ordersReducer(existing, { type: updateOrderStatus.fulfilled.type, payload: updated });
      expect(state.orders[0].status).toBe('shipped');
    });
  });
});
