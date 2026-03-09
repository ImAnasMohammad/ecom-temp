/**
 * ProfilePage — View and update user profile, delete account.
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../../hooks/redux';
import { updateProfile, deleteAccount } from '../slices/authSlice';
import { useToast } from '../../../hooks/useToast';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import { ConfirmDialog } from '../../../components/ui';
import { getInitials } from '../../../utils/helpers';

const ProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, loading } = useAppSelector(s => s.auth);
  const { showToast } = useToast();
  const [showDelete, setShowDelete] = useState(false);

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    avatar: user?.avatar || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zip: user?.address?.zip || '',
    country: user?.address?.country || '',
  });

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await dispatch(updateProfile({
        userId: user.id,
        data: {
          name: form.name,
          email: form.email,
          avatar: form.avatar,
          address: { street: form.street, city: form.city, state: form.state, zip: form.zip, country: form.country },
        }
      })).unwrap();
      showToast('Profile updated!', 'success');
    } catch (err) {
      showToast((err as string) || 'Update failed', 'error');
    }
  };

  const handleDelete = async () => {
    if (!user) return;
    await dispatch(deleteAccount(user.id));
    navigate('/login');
    showToast('Account deleted', 'info');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 animate-fade-in">
      <h1 className="font-display text-3xl font-bold text-ink-900 mb-8">Your Profile</h1>

      {/* Avatar preview */}
      <div className="flex items-center gap-5 mb-8 p-5 bg-white rounded-2xl border border-ink-100 shadow-sm">
        {form.avatar ? (
          <img src={form.avatar} alt={form.name} className="h-16 w-16 rounded-full object-cover border-2 border-ink-100" />
        ) : (
          <div className="h-16 w-16 rounded-full bg-brand-600 flex items-center justify-center text-white text-xl font-bold">
            {getInitials(form.name || 'U')}
          </div>
        )}
        <div>
          <p className="font-display text-lg font-semibold text-ink-900">{user?.name}</p>
          <p className="font-body text-sm text-ink-400">{user?.role === 'admin' ? '👑 Admin' : 'Customer'} · Joined {new Date(user?.createdAt || '').getFullYear()}</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Basic info */}
        <div className="bg-white rounded-2xl border border-ink-100 shadow-sm p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-ink-900">Basic Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Input label="Full Name" value={form.name} onChange={set('name')} required />
            <Input label="Email" type="email" value={form.email} onChange={set('email')} required />
          </div>
          <Input label="Avatar URL" value={form.avatar} onChange={set('avatar')} placeholder="https://..." hint="Paste any image URL" />
        </div>

        {/* Address */}
        <div className="bg-white rounded-2xl border border-ink-100 shadow-sm p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-ink-900">Shipping Address</h2>
          <Input label="Street" value={form.street} onChange={set('street')} placeholder="123 Main St" />
          <div className="grid grid-cols-2 gap-5">
            <Input label="City" value={form.city} onChange={set('city')} />
            <Input label="State" value={form.state} onChange={set('state')} />
          </div>
          <div className="grid grid-cols-2 gap-5">
            <Input label="ZIP" value={form.zip} onChange={set('zip')} />
            <Input label="Country" value={form.country} onChange={set('country')} />
          </div>
        </div>

        <Button type="submit" loading={loading} size="lg">Save Changes</Button>
      </form>

      {/* Danger zone */}
      <div className="mt-10 p-6 bg-red-50 rounded-2xl border border-red-100">
        <h2 className="font-display text-lg font-semibold text-red-900 mb-2">Danger Zone</h2>
        <p className="font-body text-sm text-red-600 mb-4">Permanently delete your account and all associated data.</p>
        <Button variant="danger" onClick={() => setShowDelete(true)}>Delete Account</Button>
      </div>

      <ConfirmDialog
        isOpen={showDelete}
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
        title="Delete Account"
        message="This will permanently delete your account. This action cannot be undone."
        confirmLabel="Delete Forever"
        danger
      />
    </div>
  );
};

export default ProfilePage;
