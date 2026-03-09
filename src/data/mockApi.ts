/**
 * Mock API Service
 * Simulates async API calls with artificial delay.
 * Replace these with real fetch/axios calls in production.
 */

import {
  Product, ProductFormData, User, LoginCredentials,
  RegisterData, UpdateProfileData, Order, PlaceOrderData,
  SalesReport, CartItem, OrderStatus,
} from '../types';
import { mockProducts, mockUsers, mockOrders } from './mockData';

// In-memory stores (simulates a database)
let products: Product[] = [...mockProducts];
let users: (User & { password: string })[] = [...mockUsers];
let orders: Order[] = [...mockOrders];

const delay = (ms = 600) => new Promise(res => setTimeout(res, ms));
const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

// ============================================================
// AUTH API
// ============================================================
export const authApi = {
  async login(credentials: LoginCredentials): Promise<{ user: User; token: string }> {
    await delay();
    const found = users.find(
      u => u.email === credentials.email && u.password === credentials.password
    );
    if (!found) throw new Error('Invalid email or password');
    const { password: _pw, ...user } = found;
    return { user, token: `mock-jwt-${user.id}-${Date.now()}` };
  },

  async register(data: RegisterData): Promise<{ user: User; token: string }> {
    await delay();
    if (data.password !== data.confirmPassword) throw new Error('Passwords do not match');
    if (users.find(u => u.email === data.email)) throw new Error('Email already in use');
    const newUser: User & { password: string } = {
      id: generateId(),
      name: data.name,
      email: data.email,
      password: data.password,
      role: 'customer',
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    const { password: _pw, ...user } = newUser;
    return { user, token: `mock-jwt-${user.id}-${Date.now()}` };
  },

  async updateProfile(userId: string, data: UpdateProfileData): Promise<User> {
    await delay();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) throw new Error('User not found');
    users[idx] = { ...users[idx], ...data };
    const { password: _pw, ...user } = users[idx];
    return user;
  },

  async deleteUser(userId: string): Promise<void> {
    await delay();
    users = users.filter(u => u.id !== userId);
  },

  async getAllUsers(): Promise<User[]> {
    await delay();
    return users.map(({ password: _pw, ...u }) => u);
  },
};

// ============================================================
// PRODUCTS API
// ============================================================
export const productsApi = {
  async getAll(): Promise<Product[]> {
    await delay();
    return [...products];
  },

  async getById(id: string): Promise<Product> {
    await delay();
    const p = products.find(p => p.id === id);
    if (!p) throw new Error('Product not found');
    return p;
  },

  async create(data: ProductFormData): Promise<Product> {
    await delay();
    const newProduct: Product = {
      ...data,
      id: generateId(),
      rating: 0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    products.push(newProduct);
    return newProduct;
  },

  async update(id: string, data: Partial<ProductFormData>): Promise<Product> {
    await delay();
    const idx = products.findIndex(p => p.id === id);
    if (idx === -1) throw new Error('Product not found');
    products[idx] = { ...products[idx], ...data, updatedAt: new Date().toISOString() };
    return products[idx];
  },

  async delete(id: string): Promise<void> {
    await delay();
    products = products.filter(p => p.id !== id);
  },
};

// ============================================================
// ORDERS API
// ============================================================
export const ordersApi = {
  async getUserOrders(userId: string): Promise<Order[]> {
    await delay();
    return orders.filter(o => o.userId === userId);
  },

  async getAllOrders(): Promise<Order[]> {
    await delay();
    return [...orders];
  },

  async placeOrder(userId: string, data: PlaceOrderData): Promise<Order> {
    await delay();
    const newOrder: Order = {
      id: `ord-${generateId()}`,
      userId,
      items: data.items.map(item => ({
        product: item.product,
        quantity: item.quantity,
        priceAtTime: item.product.price,
      })),
      status: 'pending',
      totalAmount: data.totalAmount,
      shippingAddress: data.shippingAddress,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    orders.push(newOrder);
    return newOrder;
  },

  async updateStatus(orderId: string, status: OrderStatus): Promise<Order> {
    await delay();
    const idx = orders.findIndex(o => o.id === orderId);
    if (idx === -1) throw new Error('Order not found');
    orders[idx] = { ...orders[idx], status, updatedAt: new Date().toISOString() };
    return orders[idx];
  },
};

// ============================================================
// REPORTS API
// ============================================================
export const reportsApi = {
  async getSalesReport(): Promise<SalesReport> {
    await delay(800);
    const allOrders = [...orders];
    const completedOrders = allOrders.filter(o => o.status !== 'cancelled');

    const totalRevenue = completedOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalOrders = completedOrders.length;
    const uniqueCustomers = new Set(completedOrders.map(o => o.userId)).size;

    // Revenue by month (last 6 months)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const revenueByMonth = monthNames.slice(0, 6).map((month, i) => ({
      month,
      revenue: Math.round((totalRevenue / 6) * (0.6 + Math.random() * 0.8)),
      orders: Math.round((totalOrders / 6) * (0.6 + Math.random() * 0.8)),
    }));

    // Top products
    const productSales: Record<string, { product: Product; totalSold: number; totalRevenue: number }> = {};
    completedOrders.forEach(order => {
      order.items.forEach(item => {
        if (!productSales[item.product.id]) {
          productSales[item.product.id] = { product: item.product, totalSold: 0, totalRevenue: 0 };
        }
        productSales[item.product.id].totalSold += item.quantity;
        productSales[item.product.id].totalRevenue += item.quantity * item.priceAtTime;
      });
    });

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .slice(0, 5);

    // Add mock volume for demo
    if (topProducts.length === 0) {
      const top5 = products.slice(0, 5);
      top5.forEach((p, i) => {
        topProducts.push({ product: p, totalSold: 120 - i * 20, totalRevenue: p.price * (120 - i * 20) });
      });
    }

    const ordersByStatus: SalesReport['ordersByStatus'] = [
      { status: 'pending', count: allOrders.filter(o => o.status === 'pending').length || 3 },
      { status: 'processing', count: allOrders.filter(o => o.status === 'processing').length || 5 },
      { status: 'shipped', count: allOrders.filter(o => o.status === 'shipped').length || 8 },
      { status: 'delivered', count: allOrders.filter(o => o.status === 'delivered').length || 24 },
      { status: 'cancelled', count: allOrders.filter(o => o.status === 'cancelled').length || 2 },
    ];

    return {
      totalRevenue: totalRevenue || 15840.50,
      totalOrders: totalOrders || 42,
      totalCustomers: uniqueCustomers || 28,
      averageOrderValue: totalOrders ? totalRevenue / totalOrders : 377.15,
      revenueByMonth,
      topProducts,
      ordersByStatus,
    };
  },
};
