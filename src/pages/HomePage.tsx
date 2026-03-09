/**
 * HomePage — Landing page with hero and featured products.
 */

import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchProducts } from '../features/products/slices/productsSlice';
import ProductCard from '../features/products/components/ProductCard';
import Button from '../components/ui/Button';
import { Spinner } from '../components/ui';

const CATEGORIES = [
  { name: 'Electronics', icon: '⚡', color: 'bg-blue-50 border-blue-100' },
  { name: 'Clothing', icon: '👔', color: 'bg-amber-50 border-amber-100' },
  { name: 'Home & Garden', icon: '🏡', color: 'bg-green-50 border-green-100' },
  { name: 'Beauty', icon: '✨', color: 'bg-pink-50 border-pink-100' },
];

const HomePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { items, loading } = useAppSelector(s => s.products);

  useEffect(() => {
    if (items.length === 0) dispatch(fetchProducts());
  }, [dispatch, items.length]);

  const featured = items.slice(0, 4);
  const topRated = [...items].sort((a, b) => b.rating - a.rating).slice(0, 3);

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative bg-ink-900 overflow-hidden">
        <div className="absolute inset-0 bg-grain opacity-40" />
        <div
          className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1400&q=80)', backgroundSize: 'cover', backgroundPosition: 'center' }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-28 md:py-36">
          <div className="max-w-2xl">
            <p className="font-body text-brand-400 uppercase tracking-[0.25em] text-sm mb-4">New Collection 2024</p>
            <h1 className="font-display text-5xl md:text-6xl font-bold text-white leading-tight mb-6">
              Crafted for those<br />who care.
            </h1>
            <p className="font-body text-ink-300 text-lg mb-8 leading-relaxed max-w-lg">
              Discover our curated selection of premium goods — from artisan homeware to thoughtful fashion.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/products">
                <Button size="lg" className="bg-brand-500 hover:bg-brand-600">Shop Now</Button>
              </Link>
              <Link to="/register">
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Category pills */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <h2 className="font-display text-2xl font-bold text-ink-900 mb-6">Shop by Category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {CATEGORIES.map(cat => (
            <Link
              key={cat.name}
              to={`/products?category=${cat.name}`}
              className={`flex items-center gap-3 p-4 rounded-xl border ${cat.color} hover:shadow-md transition-shadow`}
            >
              <span className="text-2xl">{cat.icon}</span>
              <span className="font-body font-medium text-ink-800">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl font-bold text-ink-900">New Arrivals</h2>
          <Link to="/products" className="text-sm font-body text-brand-600 hover:text-brand-700 font-medium">View All →</Link>
        </div>
        {loading && featured.length === 0 ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Top rated */}
      {topRated.length > 0 && (
        <section className="bg-ink-50 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <h2 className="font-display text-2xl font-bold text-ink-900 mb-6">⭐ Top Rated</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {topRated.map(product => <ProductCard key={product.id} product={product} />)}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-ink-900 text-ink-400 py-12 mt-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <span className="font-display text-white text-xl font-bold">Maison</span>
          <span className="font-body text-sm">© 2024 Maison Commerce. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
