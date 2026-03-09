/**
 * ReportsPage — Sales analytics dashboard (admin only).
 */

import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../../hooks/redux';
import { fetchSalesReport } from '../reportsSlice';
import { formatPrice, capitalize } from '../../../utils/helpers';
import { Spinner } from '../../../components/ui';
import { OrderStatus } from '../../../types';

const statusColors: Record<OrderStatus, string> = {
  pending:    'bg-amber-400',
  processing: 'bg-blue-400',
  shipped:    'bg-purple-400',
  delivered:  'bg-green-400',
  cancelled:  'bg-red-400',
};

// Simple bar chart using pure CSS
const BarChart: React.FC<{ data: { label: string; value: number }[]; color?: string }> = ({ data, color = 'bg-brand-500' }) => {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="flex items-end gap-2 h-40">
      {data.map((item, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <span className="text-xs font-mono text-ink-500">{item.value > 1000 ? `$${(item.value/1000).toFixed(1)}k` : item.value}</span>
          <div className="w-full flex items-end" style={{ height: '100px' }}>
            <div
              className={`w-full rounded-t-md ${color} transition-all duration-700`}
              style={{ height: `${(item.value / max) * 100}%`, minHeight: '4px' }}
            />
          </div>
          <span className="text-xs font-body text-ink-400">{item.label}</span>
        </div>
      ))}
    </div>
  );
};

// Stat card
const StatCard: React.FC<{ label: string; value: string; icon: string; subtitle?: string }> = ({ label, value, icon, subtitle }) => (
  <div className="bg-white rounded-2xl border border-ink-100 shadow-sm p-6 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between mb-4">
      <span className="text-3xl">{icon}</span>
    </div>
    <p className="font-display text-2xl font-bold text-ink-900">{value}</p>
    <p className="font-body text-sm text-ink-500 mt-1">{label}</p>
    {subtitle && <p className="font-body text-xs text-green-600 mt-1">{subtitle}</p>}
  </div>
);

const ReportsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { data, loading, error } = useAppSelector(s => s.reports);

  useEffect(() => {
    dispatch(fetchSalesReport());
  }, [dispatch]);

  if (loading && !data) {
    return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  }

  if (error) return <div className="text-center py-20 text-red-500 font-body">{error}</div>;
  if (!data) return null;

  const totalOrderCount = data.ordersByStatus.reduce((s, o) => s + o.count, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-ink-900">Reports & Analytics</h1>
        <p className="font-body text-ink-400 mt-1">Business overview and performance metrics</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard label="Total Revenue" value={formatPrice(data.totalRevenue)} icon="💰" subtitle="+12% vs last month" />
        <StatCard label="Total Orders" value={data.totalOrders.toString()} icon="📦" />
        <StatCard label="Customers" value={data.totalCustomers.toString()} icon="👥" />
        <StatCard label="Avg Order Value" value={formatPrice(data.averageOrderValue)} icon="🎯" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        {/* Revenue chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-ink-100 shadow-sm p-6">
          <h2 className="font-display text-lg font-semibold text-ink-900 mb-6">Monthly Revenue</h2>
          <BarChart
            data={data.revenueByMonth.map(m => ({ label: m.month, value: m.revenue }))}
            color="bg-brand-500"
          />
        </div>

        {/* Order status donut */}
        <div className="bg-white rounded-2xl border border-ink-100 shadow-sm p-6">
          <h2 className="font-display text-lg font-semibold text-ink-900 mb-6">Orders by Status</h2>
          <div className="space-y-3">
            {data.ordersByStatus.map(({ status, count }) => (
              <div key={status}>
                <div className="flex justify-between text-sm font-body mb-1">
                  <span className="text-ink-600">{capitalize(status)}</span>
                  <span className="font-medium text-ink-900">{count}</span>
                </div>
                <div className="h-2 bg-ink-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${statusColors[status]} transition-all duration-700`}
                    style={{ width: `${(count / totalOrderCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top products */}
      <div className="bg-white rounded-2xl border border-ink-100 shadow-sm p-6">
        <h2 className="font-display text-lg font-semibold text-ink-900 mb-6">Top Selling Products</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-body">
            <thead>
              <tr className="border-b border-ink-100">
                <th className="text-left pb-3 text-xs font-medium text-ink-500 uppercase tracking-wide">Product</th>
                <th className="text-right pb-3 text-xs font-medium text-ink-500 uppercase tracking-wide">Units Sold</th>
                <th className="text-right pb-3 text-xs font-medium text-ink-500 uppercase tracking-wide">Revenue</th>
                <th className="text-right pb-3 text-xs font-medium text-ink-500 uppercase tracking-wide">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-50">
              {data.topProducts.map(({ product, totalSold, totalRevenue }, i) => (
                <tr key={product.id} className="hover:bg-ink-50/50">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-ink-400 w-5">#{i + 1}</span>
                      <img src={product.imageUrl} alt={product.name} className="h-9 w-9 rounded-lg object-cover border border-ink-100" onError={e => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/36'; }} />
                      <div>
                        <p className="font-medium text-ink-900 line-clamp-1">{product.name}</p>
                        <p className="text-xs text-ink-400">{product.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 text-right text-ink-700 font-medium">{totalSold}</td>
                  <td className="py-3 text-right font-display font-semibold text-ink-900">{formatPrice(totalRevenue)}</td>
                  <td className="py-3 text-right">
                    <span className="text-xs text-ink-500">
                      {((totalRevenue / data.totalRevenue) * 100).toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
