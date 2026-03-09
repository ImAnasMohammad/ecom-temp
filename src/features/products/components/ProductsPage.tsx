/**
 * ProductsPage — Product catalog with search, category filter, price range.
 */

import React, { useEffect, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '../../../hooks/redux';
import { fetchProducts, setFilters, resetFilters } from '../slices/productsSlice';
import { ProductCategory } from '../../../types';
import { Spinner, EmptyState } from '../../../components/ui';
import ProductCard from './ProductCard';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

const CATEGORIES: ProductCategory[] = ['Electronics', 'Clothing', 'Home & Garden', 'Books', 'Sports', 'Beauty', 'Toys', 'Food'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low → High' },
  { value: 'price-desc', label: 'Price: High → Low' },
  { value: 'rating', label: 'Best Rated' },
  { value: 'name', label: 'Name A–Z' },
];

const ProductsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { items, filters, loading, error } = useAppSelector(s => s.products);

  useEffect(() => {
    if (items.length === 0) dispatch(fetchProducts());
  }, [dispatch, items.length]);

  // Apply filters + sort
  const filtered = useMemo(() => {
    let result = [...items];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }
    if (filters.category) {
      result = result.filter(p => p.category === filters.category);
    }
    result = result.filter(p => p.price >= filters.minPrice && p.price <= filters.maxPrice);

    switch (filters.sortBy) {
      case 'price-asc': result.sort((a, b) => a.price - b.price); break;
      case 'price-desc': result.sort((a, b) => b.price - a.price); break;
      case 'rating': result.sort((a, b) => b.rating - a.rating); break;
      case 'name': result.sort((a, b) => a.name.localeCompare(b.name)); break;
      default: result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return result;
  }, [items, filters]);

  const hasActiveFilters = filters.search || filters.category || filters.minPrice > 0 || filters.maxPrice < 10000;

  if (loading && items.length === 0) {
    return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink-900">Shop</h1>
          <p className="font-body text-ink-400 mt-1">{filtered.length} products</p>
        </div>
        {/* Sort */}
        <select
          value={filters.sortBy}
          onChange={e => dispatch(setFilters({ sortBy: e.target.value as typeof filters.sortBy }))}
          className="border border-ink-200 rounded-lg px-3 py-2 text-sm font-body text-ink-700 focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white"
        >
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar filters */}
        <aside className="lg:w-64 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-ink-100 shadow-sm p-6 sticky top-24 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink-900">Filters</h2>
              {hasActiveFilters && (
                <button onClick={() => dispatch(resetFilters())} className="text-xs text-brand-600 hover:text-brand-700 font-body">Clear all</button>
              )}
            </div>

            {/* Search */}
            <Input
              placeholder="Search products..."
              value={filters.search}
              onChange={e => dispatch(setFilters({ search: e.target.value }))}
            />

            {/* Category */}
            <div>
              <p className="text-sm font-medium text-ink-700 font-body mb-3">Category</p>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="category"
                    value=""
                    checked={!filters.category}
                    onChange={() => dispatch(setFilters({ category: '' }))}
                    className="accent-brand-600"
                  />
                  <span className="text-sm font-body text-ink-700">All Categories</span>
                </label>
                {CATEGORIES.map(cat => (
                  <label key={cat} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="category"
                      value={cat}
                      checked={filters.category === cat}
                      onChange={() => dispatch(setFilters({ category: cat }))}
                      className="accent-brand-600"
                    />
                    <span className="text-sm font-body text-ink-700">{cat}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price range */}
            <div>
              <p className="text-sm font-medium text-ink-700 font-body mb-3">
                Price Range
                <span className="text-ink-400 ml-2">${filters.minPrice} – ${filters.maxPrice === 10000 ? '∞' : filters.maxPrice}</span>
              </p>
              <div className="space-y-3">
                <Input
                  type="number"
                  placeholder="Min price"
                  value={filters.minPrice || ''}
                  onChange={e => dispatch(setFilters({ minPrice: Number(e.target.value) || 0 }))}
                />
                <Input
                  type="number"
                  placeholder="Max price"
                  value={filters.maxPrice === 10000 ? '' : filters.maxPrice}
                  onChange={e => dispatch(setFilters({ maxPrice: Number(e.target.value) || 10000 }))}
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Product grid */}
        <div className="flex-1">
          {error && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-sm text-red-600 font-body mb-6">{error}</div>
          )}

          {filtered.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="No products found"
              description="Try adjusting your filters or search term."
              action={<Button variant="outline" onClick={() => dispatch(resetFilters())}>Clear Filters</Button>}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 animate-fade-in">
              {filtered.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
