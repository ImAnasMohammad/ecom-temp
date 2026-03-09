/**
 * LoginPage — User authentication form.
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../../hooks/redux';
import { loginUser, clearError } from '../slices/authSlice';
import { useToast } from '../../../hooks/useToast';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

interface FormErrors { email?: string; password?: string }

const LoginPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error, isAuthenticated } = useAppSelector(s => s.auth);
  const { showToast } = useToast();

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (isAuthenticated) navigate(from, { replace: true });
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    if (error) {
      showToast(error, 'error');
      dispatch(clearError());
    }
  }, [error, showToast, dispatch]);

  const validate = (): boolean => {
    const errs: FormErrors = {};
    if (!form.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email address';
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    dispatch(loginUser(form));
  };

  return (
    <div className="min-h-screen bg-ink-50 bg-grain flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="font-display text-3xl font-bold text-ink-900">Maison</Link>
          <p className="font-body text-ink-500 mt-2">Welcome back</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-ink-100 p-8 animate-fade-in">
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              error={errors.email}
              required
              autoComplete="email"
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              error={errors.password}
              required
              autoComplete="current-password"
            />

            <Button type="submit" loading={loading} fullWidth size="lg">
              Sign In
            </Button>
          </form>

          {/* Demo credentials hint */}
          <div className="mt-6 p-4 bg-ink-50 rounded-xl">
            <p className="text-xs font-body text-ink-500 font-medium mb-2">Demo Accounts</p>
            <div className="space-y-1 text-xs font-mono text-ink-600">
              <div>Admin: admin@maison.com / admin123</div>
              <div>User:&nbsp; user@maison.com / user123</div>
            </div>
          </div>
        </div>

        <p className="text-center mt-6 text-sm font-body text-ink-500">
          New here?{' '}
          <Link to="/register" className="text-brand-600 hover:text-brand-700 font-medium">Create an account</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
