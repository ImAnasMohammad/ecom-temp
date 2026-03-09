/**
 * CartPage — Shopping cart with quantity controls and order placement.
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../../hooks/redux';
import { removeFromCart, updateQuantity, clearCart, selectCartTotalPrice, selectCartTotalItems } from '../slices/cartSlice';
import { placeOrder } from '../../orders/slices/ordersSlice';
import { useToast } from '../../../hooks/useToast';
import { formatPrice } from '../../../utils/helpers';
import Button from '../../../components/ui/Button';
import { EmptyState, Modal } from '../../../components/ui';
import Input from '../../../components/ui/Input';
import { Address } from '../../../types';

const CartPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { items, loading: orderLoading } = useAppSelector(s => ({ ...s.cart, loading: s.orders.loading }));
  const totalPrice = useAppSelector(selectCartTotalPrice);
  const totalItems = useAppSelector(selectCartTotalItems);
  const { user } = useAppSelector(s => s.auth);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [addr, setAddr] = useState<Address>(user?.address || { street: '', city: '', state: '', zip: '', country: '' });

  const handlePlaceOrder = async () => {
    if (!user) return;
    if (!addr.street || !addr.city || !addr.country) {
      showToast('Please fill in your shipping address', 'warning');
      return;
    }
    try {
      await dispatch(placeOrder({
        userId: user.id,
        data: { items, shippingAddress: addr, totalAmount: totalPrice }
      })).unwrap();
      dispatch(clearCart());
      setCheckoutOpen(false);
      showToast('Order placed successfully! 🎉', 'success');
      navigate('/orders');
    } catch (err) {
      showToast('Failed to place order', 'error');
    }
  };

  const setAddrField = (field: keyof Address) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setAddr(a => ({ ...a, [field]: e.target.value }));

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <EmptyState
          icon="🛒"
          title="Your cart is empty"
          description="Browse our collection and find something you love."
          action={<Link to="/products"><Button>Continue Shopping</Button></Link>}
        />
      </div>
    );
  }

  const shipping = totalPrice > 100 ? 0 : 9.99;
  const tax = totalPrice * 0.08;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
      <h1 className="font-display text-3xl font-bold text-ink-900 mb-8">
        Shopping Cart <span className="text-ink-400 font-body text-xl font-normal">({totalItems} items)</span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items list */}
        <div className="lg:col-span-2 space-y-4">
          {items.map(({ product, quantity }) => (
            <div key={product.id} className="flex gap-4 bg-white p-4 rounded-2xl border border-ink-100 shadow-sm">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-24 w-24 rounded-xl object-cover border border-ink-100 flex-shrink-0"
                onError={e => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/96'; }}
              />
              <div className="flex-1 min-w-0">
                <Link to={`/products/${product.id}`} className="font-display font-semibold text-ink-900 hover:text-brand-700 transition-colors line-clamp-2">
                  {product.name}
                </Link>
                <p className="text-xs text-ink-400 font-body mt-0.5">{product.category}</p>
                <p className="font-body font-semibold text-brand-700 mt-1">{formatPrice(product.price)}</p>
              </div>
              <div className="flex flex-col items-end justify-between">
                {/* Qty controls */}
                <div className="flex items-center border border-ink-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => dispatch(updateQuantity({ productId: product.id, quantity: quantity - 1 }))}
                    className="px-2 py-1 text-ink-600 hover:bg-ink-50 text-lg leading-none"
                  >−</button>
                  <span className="px-3 py-1 font-body text-sm text-ink-900">{quantity}</span>
                  <button
                    onClick={() => dispatch(updateQuantity({ productId: product.id, quantity: quantity + 1 }))}
                    disabled={quantity >= product.stock}
                    className="px-2 py-1 text-ink-600 hover:bg-ink-50 text-lg leading-none disabled:opacity-30"
                  >+</button>
                </div>
                <div className="text-right">
                  <p className="font-display font-bold text-ink-900">{formatPrice(product.price * quantity)}</p>
                  <button
                    onClick={() => dispatch(removeFromCart(product.id))}
                    className="text-xs text-red-500 hover:text-red-700 font-body mt-1 transition-colors"
                  >Remove</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-ink-100 shadow-sm p-6 sticky top-24">
            <h2 className="font-display text-lg font-semibold text-ink-900 mb-5">Order Summary</h2>
            <div className="space-y-3 font-body text-sm mb-5">
              <div className="flex justify-between text-ink-600">
                <span>Subtotal ({totalItems} items)</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="flex justify-between text-ink-600">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="text-green-600">Free</span> : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between text-ink-600">
                <span>Tax (8%)</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="border-t border-ink-100 pt-3 flex justify-between font-bold text-ink-900 text-base">
                <span>Total</span>
                <span className="font-display">{formatPrice(totalPrice + shipping + tax)}</span>
              </div>
            </div>
            {shipping > 0 && (
              <p className="text-xs text-ink-400 font-body mb-4">Add {formatPrice(100 - totalPrice)} more for free shipping!</p>
            )}
            <Button fullWidth size="lg" onClick={() => setCheckoutOpen(true)}>Proceed to Checkout</Button>
            <Link to="/products" className="block text-center mt-3 text-sm font-body text-ink-500 hover:text-ink-900 transition-colors">
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>

      {/* Checkout modal */}
      <Modal isOpen={checkoutOpen} onClose={() => setCheckoutOpen(false)} title="Shipping Address" size="md">
        <div className="space-y-4">
          <Input label="Street Address" value={addr.street} onChange={setAddrField('street')} placeholder="123 Main St" required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="City" value={addr.city} onChange={setAddrField('city')} required />
            <Input label="State" value={addr.state} onChange={setAddrField('state')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="ZIP Code" value={addr.zip} onChange={setAddrField('zip')} />
            <Input label="Country" value={addr.country} onChange={setAddrField('country')} required />
          </div>
          <div className="border-t border-ink-100 pt-4 flex justify-between items-center">
            <span className="font-body font-semibold text-ink-900">{formatPrice(totalPrice + shipping + tax)} total</span>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setCheckoutOpen(false)}>Back</Button>
              <Button onClick={handlePlaceOrder} loading={orderLoading}>Place Order</Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CartPage;
