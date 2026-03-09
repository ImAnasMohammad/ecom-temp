/**
 * Tests: authSlice
 */

import authReducer, {
  logout,
  clearError,
  loginUser,
  registerUser,
} from '../slices/authSlice';
import { AuthState } from '../../../types';

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

const mockUser = {
  id: 'u1',
  name: 'Test User',
  email: 'test@example.com',
  role: 'customer' as const,
  createdAt: '2024-01-01T00:00:00Z',
};

describe('authSlice', () => {
  describe('initial state', () => {
    it('should return the initial state', () => {
      expect(authReducer(undefined, { type: '' })).toEqual(initialState);
    });
  });

  describe('logout', () => {
    it('should clear user and token on logout', () => {
      const loggedInState: AuthState = {
        user: mockUser,
        token: 'some-token',
        isAuthenticated: true,
        loading: false,
        error: null,
      };
      const state = authReducer(loggedInState, logout());
      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('clearError', () => {
    it('should clear the error field', () => {
      const state = authReducer({ ...initialState, error: 'Some error' }, clearError());
      expect(state.error).toBeNull();
    });
  });

  describe('loginUser thunk', () => {
    it('should set loading: true when pending', () => {
      const state = authReducer(initialState, { type: loginUser.pending.type });
      expect(state.loading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('should set user and token on fulfilled', () => {
      const payload = { user: mockUser, token: 'jwt-token' };
      const state = authReducer(initialState, { type: loginUser.fulfilled.type, payload });
      expect(state.loading).toBe(false);
      expect(state.user).toEqual(mockUser);
      expect(state.token).toBe('jwt-token');
      expect(state.isAuthenticated).toBe(true);
    });

    it('should set error on rejected', () => {
      const state = authReducer(initialState, {
        type: loginUser.rejected.type,
        payload: 'Invalid credentials',
      });
      expect(state.loading).toBe(false);
      expect(state.error).toBe('Invalid credentials');
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('registerUser thunk', () => {
    it('should set loading: true when pending', () => {
      const state = authReducer(initialState, { type: registerUser.pending.type });
      expect(state.loading).toBe(true);
    });

    it('should authenticate user on fulfilled', () => {
      const payload = { user: mockUser, token: 'new-token' };
      const state = authReducer(initialState, { type: registerUser.fulfilled.type, payload });
      expect(state.isAuthenticated).toBe(true);
      expect(state.user).toEqual(mockUser);
    });

    it('should set error on rejected', () => {
      const state = authReducer(initialState, {
        type: registerUser.rejected.type,
        payload: 'Email already in use',
      });
      expect(state.error).toBe('Email already in use');
    });
  });
});
