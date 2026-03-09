/**
 * ProductDetailPage — Single product detail view.
 */

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../../hooks/redux';
import { fetchProductById } from '../slices/productsSlice';
import { addToCart } from '../../cart/slices/cartSlice';
import { useToast } from '../../../hooks/useToast';
import { formatPrice, formatDate } from '../../../utils/helpers';
import Button from '../../../components/ui/Button';
import { Badge, Spinner } from '../../../components/ui';

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { selectedProduct: product, loading } = useAppSelector(s => s.products);
  const { isAuthenticated } = useAppSelector(s => s.auth);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (id) dispatch(fetchProductById(id));
  }, [id, dispatch]);

  const handleAddToCart = () => {
    if (!isAuthenticated) { showToast('Sign in to add items to cart', 'info'); return; }
    if (!product) return;
    dispatch(addToCart({ product, quantity: qty }));
    showToast(`${product.name} (×${qty}) added to cart!`, 'success');
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!product) return <div className="text-center py-20 font-body text-ink-500">Product not found.</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
      <button onClick={() => navigate(-1)} className="text-sm font-body text-ink-500 hover:text-ink-900 mb-8 flex items-center gap-1 transition-colors">
        ← Back
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Image */}
        <div className="rounded-2xl overflow-hidden aspect-square border border-ink-100 bg-ink-50">
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <Badge color="gray" className="self-start mb-3">{product.category}</Badge>
          <h1 className="font-display text-3xl font-bold text-ink-900 mb-3">{product.name}</h1>

          <div className="flex items-center gap-2 mb-4">
            <span className="text-amber-400">{'★'.repeat(Math.round(product.rating))}</span>
            <span className="text-sm text-ink-400 font-body">{product.rating.toFixed(1)} ({product.reviewCount} reviews)</span>
          </div>

          <p className="font-body text-ink-600 leading-relaxed mb-6">{product.description}</p>

          <div className="text-3xl font-display font-bold text-ink-900 mb-6">{formatPrice(product.price)}</div>

          {/* Stock */}
          <p className="text-sm font-body text-ink-500 mb-4">
            {product.stock === 0 ? <span className="text-red-500 font-medium">Out of stock</span> : <span className="text-green-600 font-medium">{product.stock} in stock</span>}
          </p>

          {/* Quantity + CTA */}
          {product.stock > 0 && (
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border border-ink-200 rounded-lg overflow-hidden">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} className="px-3 py-2 text-ink-600 hover:bg-ink-50 transition-colors">−</button>
                <span className="px-4 py-2 font-body text-ink-900 min-w-[3rem] text-center">{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="px-3 py-2 text-ink-600 hover:bg-ink-50 transition-colors">+</button>
              </div>
              <Button size="lg" onClick={handleAddToCart} className="flex-1">Add to Cart</Button>
            </div>
          )}

          <div className="mt-auto pt-6 border-t border-ink-100 text-xs font-body text-ink-400 space-y-1">
            <div>SKU: {product.id}</div>
            <div>Added: {formatDate(product.createdAt)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
