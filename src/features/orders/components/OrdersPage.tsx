/**
 * OrdersPage — Order history and status tracking.
 */

import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../../hooks/redux';
import { fetchUserOrders, fetchAllOrders, updateOrderStatus } from '../slices/ordersSlice';
import { Order, OrderStatus } from '../../../types';
import { useToast } from '../../../hooks/useToast';
import { formatPrice, formatDate, statusColors, capitalize } from '../../../utils/helpers';
import { Spinner, EmptyState, Badge } from '../../../components/ui';
import { Link } from 'react-router-dom';
import Button from '../../../components/ui/Button';

const STATUS_FLOW: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered'];

const statusBadgeColor = (status: OrderStatus): 'amber' | 'blue' | 'purple' | 'green' | 'red' => {
  const map: Record<OrderStatus, 'amber' | 'blue' | 'purple' | 'green' | 'red'> = {
    pending: 'amber', processing: 'blue', shipped: 'purple', delivered: 'green', cancelled: 'red',
  };
  return map[status];
};

const OrdersPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { orders, loading } = useAppSelector(s => s.orders);
  const { user } = useAppSelector(s => s.auth);
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (!user) return;
    if (isAdmin) {
      dispatch(fetchAllOrders());
    } else {
      dispatch(fetchUserOrders(user.id));
    }
  }, [dispatch, user, isAdmin]);

  const handleStatusUpdate = async (orderId: string, status: OrderStatus) => {
    await dispatch(updateOrderStatus({ orderId, status })).unwrap();
    showToast(`Order status updated to ${capitalize(status)}`, 'success');
  };

  if (loading && orders.length === 0) {
    return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
      <h1 className="font-display text-3xl font-bold text-ink-900 mb-2">
        {isAdmin ? 'All Orders' : 'My Orders'}
      </h1>
      <p className="font-body text-ink-400 mb-8">{orders.length} orders total</p>

      {orders.length === 0 ? (
        <EmptyState
          icon="📋"
          title="No orders yet"
          description="Once you place an order, it will appear here."
          action={<Link to="/products"><Button>Start Shopping</Button></Link>}
        />
      ) : (
        <div className="space-y-6">
          {orders.map(order => (
            <OrderCard key={order.id} order={order} isAdmin={isAdmin} onStatusUpdate={handleStatusUpdate} />
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================
// Order Card
// ============================================================
interface OrderCardProps {
  order: Order;
  isAdmin: boolean;
  onStatusUpdate: (orderId: string, status: OrderStatus) => void;
}

const OrderCard: React.FC<OrderCardProps> = ({ order, isAdmin, onStatusUpdate }) => {
  const nextStatus = STATUS_FLOW[STATUS_FLOW.indexOf(order.status) + 1];

  return (
    <div className="bg-white rounded-2xl border border-ink-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-ink-50 border-b border-ink-100">
        <div>
          <p className="text-xs font-body text-ink-400 mb-0.5">Order ID</p>
          <p className="font-mono text-sm font-medium text-ink-800">{order.id}</p>
        </div>
        <div>
          <p className="text-xs font-body text-ink-400 mb-0.5">Date</p>
          <p className="text-sm font-body text-ink-700">{formatDate(order.createdAt)}</p>
        </div>
        <div>
          <p className="text-xs font-body text-ink-400 mb-0.5">Total</p>
          <p className="font-display font-bold text-ink-900">{formatPrice(order.totalAmount)}</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge color={statusBadgeColor(order.status)}>{capitalize(order.status)}</Badge>
          {isAdmin && nextStatus && (
            <Button size="sm" variant="outline" onClick={() => onStatusUpdate(order.id, nextStatus)}>
              → {capitalize(nextStatus)}
            </Button>
          )}
        </div>
      </div>

      {/* Items */}
      <div className="px-6 py-4">
        <div className="space-y-3">
          {order.items.map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <img
                src={item.product.imageUrl}
                alt={item.product.name}
                className="h-12 w-12 rounded-lg object-cover border border-ink-100"
                onError={e => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/48'; }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-body font-medium text-ink-900 line-clamp-1">{item.product.name}</p>
                <p className="text-xs text-ink-400 font-body">Qty: {item.quantity} × {formatPrice(item.priceAtTime)}</p>
              </div>
              <p className="font-body font-semibold text-ink-800">{formatPrice(item.quantity * item.priceAtTime)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tracking + Address */}
      <div className="px-6 py-3 border-t border-ink-50 bg-ink-50/50 flex flex-wrap gap-6 text-xs font-body text-ink-500">
        {order.trackingNumber && (
          <span>📦 Tracking: <span className="font-mono font-medium text-ink-700">{order.trackingNumber}</span></span>
        )}
        <span>📍 {order.shippingAddress.city}, {order.shippingAddress.country}</span>
      </div>
    </div>
  );
};

export default OrdersPage;
