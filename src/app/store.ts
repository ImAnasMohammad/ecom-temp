/**
 * Redux Store
 * Configured with redux-persist for auth + cart persistence.
 */

import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import storage from 'redux-persist/lib/storage';

import authReducer from '../features/auth/slices/authSlice';
import productsReducer from '../features/products/slices/productsSlice';
import cartReducer from '../features/cart/slices/cartSlice';
import ordersReducer from '../features/orders/slices/ordersSlice';
import reportsReducer from '../features/reports/reportsSlice';
import { RootState } from '../types';

// Persist config: persist auth and cart across sessions
const persistConfig = {
  key: 'maison-root',
  storage,
  whitelist: ['auth', 'cart'],
};

const rootReducer = combineReducers({
  auth: authReducer,
  products: productsReducer,
  cart: cartReducer,
  orders: ordersReducer,
  reports: reportsReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type AppDispatch = typeof store.dispatch;
// Re-export RootState for use throughout the app
export type { RootState };
