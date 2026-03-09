// ============================================================
// CORE TYPES & INTERFACES
// ============================================================

// --- Product ---
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  imageUrl: string;
  stock: number;
  rating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export type ProductCategory =
  | 'Electronics'
  | 'Clothing'
  | 'Home & Garden'
  | 'Books'
  | 'Sports'
  | 'Beauty'
  | 'Toys'
  | 'Food';

export interface ProductFilters {
  search: string;
  category: ProductCategory | '';
  minPrice: number;
  maxPrice: number;
  sortBy: 'name' | 'price-asc' | 'price-desc' | 'rating' | 'newest';
}

export interface ProductFormData {
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  imageUrl: string;
  stock: number;
}

// --- User ---
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'customer';
  avatar?: string;
  address?: Address;
  createdAt: string;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface UpdateProfileData {
  name: string;
  email: string;
  avatar?: string;
  address?: Address;
}

// --- Cart ---
export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
}

// --- Order ---
export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  product: Product;
  quantity: number;
  priceAtTime: number;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  status: OrderStatus;
  totalAmount: number;
  shippingAddress: Address;
  createdAt: string;
  updatedAt: string;
  trackingNumber?: string;
}

export interface PlaceOrderData {
  items: CartItem[];
  shippingAddress: Address;
  totalAmount: number;
}

// --- Reports ---
export interface SalesReport {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  averageOrderValue: number;
  revenueByMonth: MonthlyRevenue[];
  topProducts: TopProduct[];
  ordersByStatus: OrderStatusCount[];
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
  orders: number;
}

export interface TopProduct {
  product: Product;
  totalSold: number;
  totalRevenue: number;
}

export interface OrderStatusCount {
  status: OrderStatus;
  count: number;
}

// --- Redux State ---
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface ProductsState {
  items: Product[];
  filters: ProductFilters;
  loading: boolean;
  error: string | null;
  selectedProduct: Product | null;
}

export interface CartState {
  items: CartItem[];
  loading: boolean;
  error: string | null;
}

export interface OrdersState {
  orders: Order[];
  loading: boolean;
  error: string | null;
}

export interface ReportsState {
  data: SalesReport | null;
  loading: boolean;
  error: string | null;
}

export interface RootState {
  auth: AuthState;
  products: ProductsState;
  cart: CartState;
  orders: OrdersState;
  reports: ReportsState;
}

// --- UI ---
export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

export interface SelectOption {
  value: string;
  label: string;
}
