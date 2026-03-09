/**
 * Navbar — Responsive navigation with auth state.
 */

import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../hooks/redux';
import { logout } from '../../features/auth/slices/authSlice';
import { selectCartTotalItems } from '../../features/cart/slices/cartSlice';
import { getInitials } from '../../utils/helpers';

const Navbar: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAppSelector(s => s.auth);
  const cartCount = useAppSelector(selectCartTotalItems);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
    setUserMenuOpen(false);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `font-body text-sm transition-colors duration-200 ${isActive ? 'text-brand-600 font-medium' : 'text-ink-600 hover:text-ink-900'}`;

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-ink-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="font-display text-2xl font-bold text-ink-900 tracking-tight">Maison</span>
            <span className="hidden sm:block text-xs font-body text-ink-400 uppercase tracking-widest mt-1">Commerce</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <NavLink to="/products" className={navLinkClass}>Shop</NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/orders" className={navLinkClass}>Orders</NavLink>
                {user?.role === 'admin' && (
                  <NavLink to="/reports" className={navLinkClass}>Reports</NavLink>
                )}
              </>
            )}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Cart */}
            {isAuthenticated && (
              <Link to="/cart" className="relative p-2 text-ink-600 hover:text-ink-900 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4m1.6 8l-1 5h11M9 21a1 1 0 100-2 1 1 0 000 2zm10 0a1 1 0 100-2 1 1 0 000 2z" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-5 w-5 flex items-center justify-center rounded-full bg-brand-600 text-white text-xs font-bold">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Link>
            )}

            {/* User menu */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-400"
                >
                  {user?.avatar ? (
                    <img src={user.avatar} alt={user.name} className="h-8 w-8 rounded-full object-cover border-2 border-ink-100" />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-bold">
                      {getInitials(user?.name || 'U')}
                    </div>
                  )}
                </button>
                {userMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-ink-100 z-20 animate-slide-up overflow-hidden">
                      <div className="px-4 py-3 border-b border-ink-100">
                        <p className="font-medium text-ink-900 text-sm font-body">{user?.name}</p>
                        <p className="text-xs text-ink-400 font-body">{user?.email}</p>
                      </div>
                      <div className="py-1">
                        <Link to="/profile" onClick={() => setUserMenuOpen(false)} className="block px-4 py-2 text-sm text-ink-700 hover:bg-ink-50 font-body">Profile</Link>
                        <Link to="/orders" onClick={() => setUserMenuOpen(false)} className="block px-4 py-2 text-sm text-ink-700 hover:bg-ink-50 font-body">My Orders</Link>
                        {user?.role === 'admin' && (
                          <Link to="/admin/products" onClick={() => setUserMenuOpen(false)} className="block px-4 py-2 text-sm text-ink-700 hover:bg-ink-50 font-body">Manage Products</Link>
                        )}
                        <hr className="my-1 border-ink-100" />
                        <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-body">
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="font-body text-sm text-ink-600 hover:text-ink-900 px-3 py-1.5 transition-colors">Sign In</Link>
                <Link to="/register" className="font-body text-sm bg-ink-900 text-white px-4 py-2 rounded-lg hover:bg-ink-700 transition-colors">Get Started</Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-1 text-ink-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {menuOpen ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-ink-100 py-4 space-y-3 animate-slide-up">
            <NavLink to="/products" onClick={() => setMenuOpen(false)} className={navLinkClass}>Shop</NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/orders" onClick={() => setMenuOpen(false)} className={navLinkClass}>Orders</NavLink>
                <NavLink to="/profile" onClick={() => setMenuOpen(false)} className={navLinkClass}>Profile</NavLink>
                {user?.role === 'admin' && <NavLink to="/reports" onClick={() => setMenuOpen(false)} className={navLinkClass}>Reports</NavLink>}
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
