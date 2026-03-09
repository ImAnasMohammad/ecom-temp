/**
 * Tests: ProductCard component
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import ProductCard from '../ProductCard';
import cartReducer from '../../cart/slices/cartSlice';
import authReducer from '../../auth/slices/authSlice';
import { Product } from '../../../types';
import { ToastProvider } from '../../../hooks/useToast';

const mockProduct: Product = {
  id: 'p1',
  name: 'Wireless Headphones',
  description: 'Great headphones',
  price: 199.99,
  category: 'Electronics',
  imageUrl: 'https://example.com/img.jpg',
  stock: 15,
  rating: 4.7,
  reviewCount: 230,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

const createTestStore = (isAuthenticated = true) =>
  configureStore({
    reducer: { cart: cartReducer, auth: authReducer },
    preloadedState: {
      auth: {
        user: isAuthenticated ? { id: 'u1', name: 'User', email: 'u@test.com', role: 'customer', createdAt: '' } : null,
        token: isAuthenticated ? 'token' : null,
        isAuthenticated,
        loading: false,
        error: null,
      },
      cart: { items: [], loading: false, error: null },
    },
  });

const renderWithProviders = (product = mockProduct, options: { isAuthenticated?: boolean; isAdmin?: boolean } = {}) => {
  const store = createTestStore(options.isAuthenticated ?? true);
  return render(
    <Provider store={store}>
      <BrowserRouter>
        <ToastProvider>
          <ProductCard product={product} isAdmin={options.isAdmin} />
        </ToastProvider>
      </BrowserRouter>
    </Provider>
  );
};

describe('ProductCard', () => {
  it('renders product name', () => {
    renderWithProviders();
    expect(screen.getByText('Wireless Headphones')).toBeInTheDocument();
  });

  it('renders formatted price', () => {
    renderWithProviders();
    expect(screen.getByText('$199.99')).toBeInTheDocument();
  });

  it('renders category badge', () => {
    renderWithProviders();
    expect(screen.getByText('Electronics')).toBeInTheDocument();
  });

  it('shows "Add to Cart" button for authenticated users', () => {
    renderWithProviders();
    expect(screen.getByText('Add to Cart')).toBeInTheDocument();
  });

  it('shows "Sold Out" when stock is 0', () => {
    renderWithProviders({ ...mockProduct, stock: 0 });
    expect(screen.getByText('Sold Out')).toBeInTheDocument();
  });

  it('shows out-of-stock badge when stock is 0', () => {
    renderWithProviders({ ...mockProduct, stock: 0 });
    expect(screen.getByText('Out of Stock')).toBeInTheDocument();
  });

  it('shows low stock warning when stock < 10', () => {
    renderWithProviders({ ...mockProduct, stock: 5 });
    expect(screen.getByText('Only 5 left')).toBeInTheDocument();
  });

  it('shows admin edit and delete buttons when isAdmin', () => {
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    const store = createTestStore(true);
    render(
      <Provider store={store}>
        <BrowserRouter>
          <ToastProvider>
            <ProductCard product={mockProduct} isAdmin onEdit={onEdit} onDelete={onDelete} />
          </ToastProvider>
        </BrowserRouter>
      </Provider>
    );
    expect(screen.getByText('Edit')).toBeInTheDocument();
    expect(screen.getByText('Del')).toBeInTheDocument();
  });

  it('calls onEdit when edit button clicked (admin mode)', () => {
    const onEdit = jest.fn();
    const store = createTestStore(true);
    render(
      <Provider store={store}>
        <BrowserRouter>
          <ToastProvider>
            <ProductCard product={mockProduct} isAdmin onEdit={onEdit} />
          </ToastProvider>
        </BrowserRouter>
      </Provider>
    );
    fireEvent.click(screen.getByText('Edit'));
    expect(onEdit).toHaveBeenCalledWith(mockProduct);
  });
});
