/**
 * ProductCard — Displays a single product with add-to-cart action.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../../../types';
import { useAppDispatch, useAppSelector } from '../../../hooks/redux';
import { addToCart } from '../../cart/slices/cartSlice';
import { useToast } from '../../../hooks/useToast';
import { formatPrice } from '../../../utils/helpers';
import Button from '../../../components/ui/Button';
import { Badge } from '../../../components/ui';

interface ProductCardProps {
  product: Product;
  onEdit?: (product: Product) => void;
  onDelete?: (product: Product) => void;
  isAdmin?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onEdit, onDelete, isAdmin }) => {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const isAuthenticated = useAppSelector(s => s.auth.isAuthenticated);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in to add items to cart', 'info');
      return;
    }
    dispatch(addToCart({ product, quantity: 1 }));
    showToast(`${product.name} added to cart`, 'success');
  };

  const stockBadge = product.stock === 0 ? (
    <Badge color="red">Out of Stock</Badge>
  ) : product.stock < 10 ? (
    <Badge color="amber">Only {product.stock} left</Badge>
  ) : null;

  return (
    <div className="group bg-white rounded-2xl border border-ink-100 shadow-sm overflow-hidden hover:shadow-lg hover:border-ink-200 transition-all duration-300">
      {/* Image */}
      <Link to={`/products/${product.id}`} className="block overflow-hidden aspect-[4/3]">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Product'; }}
        />
      </Link>

      {/* Content */}
      <div className="p-5">
        {/* Category + stock */}
        <div className="flex items-center justify-between mb-2">
          <Badge color="gray">{product.category}</Badge>
          {stockBadge}
        </div>

        {/* Name */}
        <Link to={`/products/${product.id}`}>
          <h3 className="font-display text-base font-semibold text-ink-900 mb-1 hover:text-brand-700 transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-3">
          <span className="text-amber-400 text-sm">{'★'.repeat(Math.round(product.rating))}</span>
          <span className="text-xs text-ink-400 font-body">({product.reviewCount})</span>
        </div>

        {/* Price + CTA */}
        <div className="flex items-center justify-between gap-3">
          <span className="font-display text-xl font-bold text-ink-900">{formatPrice(product.price)}</span>
          {isAdmin ? (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => onEdit?.(product)}>Edit</Button>
              <Button variant="danger" size="sm" onClick={() => onDelete?.(product)}>Del</Button>
            </div>
          ) : (
            <Button
              size="sm"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              {product.stock === 0 ? 'Sold Out' : 'Add to Cart'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
