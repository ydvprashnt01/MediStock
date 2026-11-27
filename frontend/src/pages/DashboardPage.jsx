import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  DollarSign,
  AlertTriangle,
  Clock,
  Package,
  Layers,
  ArrowRight,
  ShoppingCart,
  Receipt,
  Users,
  Wallet,
  Calendar,
  AlertCircle,
  RefreshCw,
  Plus
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { dashboardApi } from '../api/services';
import { formatCurrency, formatDate } from '../utils/formatters';
import StatCard from '../components/common/StatCard';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await dashboardApi.getSummary();
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Loading Pharmacy Dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Pharmacy Dashboard</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time business performance, inventory metrics, and POS operations.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchDashboardData}
            title="Refresh Data"
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-2xs transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-teal-600' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => navigate('/pos')}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-sm transition"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Open POS Counter</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={fetchDashboardData} className="underline font-semibold hover:text-rose-900">
            Retry
          </button>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today's Sales"
          value={formatCurrency(data?.todaySales || 0)}
          subtitle={`${data?.todaySalesCount || 0} bills today`}
          icon={ShoppingCart}
          color="teal"
          trend="+ Today"
          onClick={() => navigate('/sales')}
        />
        <StatCard
          title="Today's Gross Profit"
          value={formatCurrency(data?.todayProfit || 0)}
          subtitle={`Net: ${formatCurrency(data?.todayNetProfit || 0)}`}
          icon={TrendingUp}
          color="emerald"
          trend="Real-time margin"
        />
        <StatCard
          title="Monthly Revenue"
          value={formatCurrency(data?.monthlyRevenue || 0)}
          subtitle={`Net Profit: ${formatCurrency(data?.monthlyNetProfit || 0)}`}
          icon={DollarSign}
          color="blue"
        />
        <StatCard
          title="Total Inventory Value"
          value={formatCurrency(data?.totalInventoryValue || 0)}
          subtitle={`Retail Value: ${formatCurrency(data?.totalRetailValue || 0)}`}
          icon={Layers}
          color="indigo"
          onClick={() => navigate('/inventory')}
        />
      </div>

      {/* Inventory Alerts Bar: Low Stock, Expiring Soon, Expired */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Low Stock Alert Card */}
        <div
          onClick={() => navigate('/inventory?filter=LOW_STOCK')}
          className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 flex items-center justify-between cursor-pointer hover:bg-amber-50 transition shadow-2xs"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-100 text-amber-700 rounded-lg">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-amber-900 uppercase tracking-wider">Low Stock Medicines</p>
              <h4 className="text-xl font-bold text-amber-950">{data?.lowStockCount || 0} items</h4>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-amber-700" />
        </div>

        {/* Expiring Soon Card */}
        <div
          onClick={() => navigate('/inventory?filter=EXPIRING_SOON')}
          className="bg-orange-50/70 border border-orange-200 rounded-xl p-4 flex items-center justify-between cursor-pointer hover:bg-orange-50 transition shadow-2xs"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-orange-900 uppercase tracking-wider">Expiring in 60 Days</p>
              <h4 className="text-xl font-bold text-orange-950">{data?.expiringCount || 0} batches</h4>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-orange-700" />
        </div>

        {/* Expired Stock Card */}
        <div
          onClick={() => navigate('/inventory?filter=EXPIRED')}
          className="bg-rose-50/70 border border-rose-200 rounded-xl p-4 flex items-center justify-between cursor-pointer hover:bg-rose-50 transition shadow-2xs"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-100 text-rose-700 rounded-lg">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-rose-900 uppercase tracking-wider">Expired Batches (Blocked)</p>
              <h4 className="text-xl font-bold text-rose-950">{data?.expiredCount || 0} batches</h4>
              <p className="text-[10px] text-rose-600 font-medium">Loss: {formatCurrency(data?.expiredLossValue || 0)}</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-rose-700" />
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales & Profit Trend (Last 7 Days) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Revenue & Profit Overview</h3>
              <p className="text-xs text-slate-500">Daily sales revenue vs. gross profit trend</p>
            </div>
            <span className="text-xs bg-teal-50 text-teal-700 font-semibold px-2.5 py-1 rounded-md border border-teal-100">
              Last 7 Days
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.salesChart || []} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(val) => `₹${val}`} />
                <Tooltip
                  formatter={(val) => [formatCurrency(val)]}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="sales" name="Sales" stroke="#0d9488" strokeWidth={2} fillOpacity={1} fill="url(#salesGrad)" />
                <Area type="monotone" dataKey="profit" name="Profit" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#profitGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Selling Medicines */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900">Top Selling Medicines</h3>
              <span className="text-[11px] text-slate-500">By quantity</span>
            </div>
            <div className="space-y-3 mt-3">
              {data?.topSellingMedicines && data.topSellingMedicines.length > 0 ? (
                data.topSellingMedicines.slice(0, 5).map((med, idx) => (
                  <div key={med.id || idx} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 text-[11px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="overflow-hidden">
                        <p className="text-xs font-semibold text-slate-800 truncate">{med.name}</p>
                        <p className="text-[10px] text-slate-500">{med.dosageForm} • {med.totalQuantitySold} sold</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-teal-700 shrink-0">
                      {formatCurrency(med.totalRevenue)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 py-8 text-center">No sales recorded yet</p>
              )}
            </div>
          </div>
          <button
            onClick={() => navigate('/reports')}
            className="w-full mt-4 text-xs font-semibold text-teal-700 hover:text-teal-800 hover:bg-teal-50 py-2 rounded-lg border border-teal-200 transition"
          >
            View Detailed Reports →
          </button>
        </div>
      </div>

      {/* Recent Invoices Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Recent Pharmacy Sales</h3>
            <p className="text-xs text-slate-500">Latest transactions generated at POS counter</p>
          </div>
          <button
            onClick={() => navigate('/sales')}
            className="text-xs font-semibold text-teal-600 hover:text-teal-700"
          >
            View All Sales →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-500 uppercase font-semibold">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4 text-right">Total Amount</th>
                <th className="py-3 px-4 text-right">Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.recentSales && data.recentSales.length > 0 ? (
                data.recentSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-teal-700">{sale.invoiceNumber}</td>
                    <td className="py-3 px-4 text-slate-800">
                      <div>
                        <p className="font-semibold">{sale.customerName || 'Walk-in'}</p>
                        {sale.customerPhone && <p className="text-[10px] text-slate-400">{sale.customerPhone}</p>}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{formatDate(sale.saleDate)}</td>
                    <td className="py-3 px-4 text-slate-600">{sale.totalItems || sale.items?.length || 1} items</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                        {sale.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900 text-right">
                      {formatCurrency(sale.totalAmount)}
                    </td>
                    <td className="py-3 px-4 font-semibold text-emerald-600 text-right">
                      +{formatCurrency(sale.totalProfit)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No transactions found. Make a sale in POS to see live records here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
