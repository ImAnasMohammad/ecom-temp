/**
 * AdminProductsPage — CRUD interface for products (admin only).
 */

import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../../hooks/redux';
import { fetchProducts, createProduct, updateProduct, deleteProduct } from '../slices/productsSlice';
import { Product, ProductFormData, ProductCategory } from '../../../types';
import { useToast } from '../../../hooks/useToast';
import { Modal, ConfirmDialog, Badge, Spinner, EmptyState } from '../../../components/ui';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import { formatPrice } from '../../../utils/helpers';

const CATEGORIES: ProductCategory[] = ['Electronics', 'Clothing', 'Home & Garden', 'Books', 'Sports', 'Beauty', 'Toys', 'Food'];

const emptyForm: ProductFormData = {
  name: '', description: '', price: 0, category: 'Electronics', imageUrl: '', stock: 0,
};

interface FormErrors { name?: string; price?: string; stock?: string; description?: string }

const AdminProductsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { items, loading } = useAppSelector(s => s.products);
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormData>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (items.length === 0) dispatch(fetchProducts());
  }, [dispatch, items.length]);

  const openCreate = () => { setEditTarget(null); setForm(emptyForm); setErrors({}); setModalOpen(true); };
  const openEdit = (product: Product) => {
    setEditTarget(product);
    setForm({ name: product.name, description: product.description, price: product.price, category: product.category, imageUrl: product.imageUrl, stock: product.stock });
    setErrors({});
    setModalOpen(true);
  };

  const validate = (): boolean => {
    const errs: FormErrors = {};
    if (!form.name.trim()) errs.name = 'Name required';
    if (form.price <= 0) errs.price = 'Price must be > 0';
    if (form.stock < 0) errs.stock = 'Stock cannot be negative';
    if (!form.description.trim()) errs.description = 'Description required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      if (editTarget) {
        await dispatch(updateProduct({ id: editTarget.id, data: form })).unwrap();
        showToast('Product updated!', 'success');
      } else {
        await dispatch(createProduct(form)).unwrap();
        showToast('Product created!', 'success');
      }
      setModalOpen(false);
    } catch (err) {
      showToast(String(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await dispatch(deleteProduct(deleteTarget.id)).unwrap();
    showToast('Product deleted', 'info');
    setDeleteTarget(null);
  };

  const set = (field: keyof ProductFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [field]: field === 'price' || field === 'stock' ? Number(e.target.value) : e.target.value }));

  const filtered = items.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink-900">Products</h1>
          <p className="font-body text-ink-400 mt-1">{items.length} total products</p>
        </div>
        <Button onClick={openCreate} leftIcon={<span>+</span>}>Add Product</Button>
      </div>

      {/* Search */}
      <div className="mb-6 max-w-sm">
        <Input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Table */}
      {loading && items.length === 0 ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : filtered.length === 0 ? (
        <EmptyState icon="📦" title="No products yet" action={<Button onClick={openCreate}>Add First Product</Button>} />
      ) : (
        <div className="bg-white rounded-2xl border border-ink-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-body">
              <thead className="bg-ink-50 border-b border-ink-100">
                <tr>
                  {['Product', 'Category', 'Price', 'Stock', 'Rating', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-medium text-ink-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-50">
                {filtered.map(product => (
                  <tr key={product.id} className="hover:bg-ink-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img src={product.imageUrl} alt={product.name} className="h-10 w-10 rounded-lg object-cover border border-ink-100" onError={e => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/40'; }} />
                        <div>
                          <p className="font-medium text-ink-900 line-clamp-1">{product.name}</p>
                          <p className="text-xs text-ink-400">#{product.id.slice(0, 8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4"><Badge color="gray">{product.category}</Badge></td>
                    <td className="px-5 py-4 font-medium text-ink-900">{formatPrice(product.price)}</td>
                    <td className="px-5 py-4">
                      <span className={product.stock === 0 ? 'text-red-500' : product.stock < 10 ? 'text-amber-500' : 'text-green-600'}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-amber-500">{'★'.repeat(Math.round(product.rating))} <span className="text-ink-400">({product.reviewCount})</span></td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEdit(product)}>Edit</Button>
                        <Button variant="danger" size="sm" onClick={() => setDeleteTarget(product)}>Delete</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Product' : 'Add New Product'} size="lg">
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Input label="Name" value={form.name} onChange={set('name')} error={errors.name} required />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-ink-700 font-body">Category *</label>
              <select value={form.category} onChange={set('category')} className="border border-ink-200 rounded-lg px-4 py-2.5 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brand-400">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-ink-700 font-body">Description *</label>
            <textarea value={form.description} onChange={set('description')} rows={3}
              className={`border rounded-lg px-4 py-2.5 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brand-400 resize-none ${errors.description ? 'border-red-400' : 'border-ink-200'}`}
            />
            {errors.description && <p className="text-xs text-red-500">{errors.description}</p>}
          </div>
          <div className="grid grid-cols-2 gap-5">
            <Input label="Price ($)" type="number" min="0" step="0.01" value={form.price || ''} onChange={set('price')} error={errors.price} required />
            <Input label="Stock" type="number" min="0" value={form.stock || ''} onChange={set('stock')} error={errors.stock} required />
          </div>
          <Input label="Image URL" value={form.imageUrl} onChange={set('imageUrl')} placeholder="https://..." />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>{editTarget ? 'Save Changes' : 'Create Product'}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        danger
      />
    </div>
  );
};

export default AdminProductsPage;
