import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Download,
  Calendar,
  Layers,
  AlertTriangle,
  CreditCard,
  PieChart as PieIcon,
  Filter,
  FileSpreadsheet
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { reportApi } from '../api/services';
import { formatCurrency } from '../utils/formatters';

export default function ReportsPage() {
  const [period, setPeriod] = useState('monthly');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await reportApi.getSummary({
        period,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to generate reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [period]);

  const handleCustomFilter = (e) => {
    e.preventDefault();
    setPeriod('custom');
    fetchReports();
  };

  // Payment method data formatted for PieChart
  const paymentChartData = data?.salesByPaymentMethod
    ? Object.entries(data.salesByPaymentMethod).map(([key, val]) => ({
        name: key,
        value: Number(val),
      }))
    : [];

  const COLORS = ['#0d9488', '#0284c7', '#f59e0b', '#ec4899'];

  return (
    <div className="space-y-6">
      {/* Header and Download Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Reports & Business Intelligence</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit profit margins, gross vs. net earnings, inventory valuations, and download CSV reports.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <a
            href={reportApi.getExportSalesUrl(startDate, endDate)}
            download
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-xl transition"
          >
            <Download className="w-3.5 h-3.5 text-teal-600" />
            <span>Sales CSV</span>
          </a>
          <a
            href={reportApi.getExportPurchasesUrl(startDate, endDate)}
            download
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-xl transition"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>Purchases CSV</span>
          </a>
          <a
            href={reportApi.getExportInventoryUrl()}
            download
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 hover:bg-slate-200 rounded-xl transition"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Inventory Valuation CSV</span>
          </a>
        </div>
      </div>

      {/* Period Tabs & Custom Date Filter */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {[
            { id: 'daily', label: "Today's Report" },
            { id: 'weekly', label: 'Last 7 Days' },
            { id: 'monthly', label: 'This Month' },
            { id: 'yearly', label: 'Annual (Yearly)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setPeriod(tab.id);
                setStartDate('');
                setEndDate('');
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg shrink-0 transition ${
                period === tab.id
                  ? 'bg-teal-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleCustomFilter} className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold uppercase text-[10px]">Custom Range:</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <span className="text-slate-400">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <button
            type="submit"
            className="px-3.5 py-1.5 font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition"
          >
            Apply
          </button>
        </form>
      </div>

      {/* Financial Health Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Total Sales Revenue
          </p>
          <h3 className="text-xl font-bold text-slate-900 mt-1">{formatCurrency(data?.totalSales || 0)}</h3>
          <p className="text-[10px] text-teal-600 font-medium mt-1">Period: {data?.period}</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Gross Profit (Margin)
          </p>
          <h3 className="text-xl font-bold text-emerald-600 mt-1">+{formatCurrency(data?.totalGrossProfit || 0)}</h3>
          <p className="text-[10px] text-slate-500 mt-1">Selling Amount - Purchase Cost</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Total Operating Expenses
          </p>
          <h3 className="text-xl font-bold text-slate-800 mt-1">{formatCurrency(data?.totalExpenses || 0)}</h3>
          <p className="text-[10px] text-slate-500 mt-1">Rent, electricity, salaries, transport</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Net Store Profit
          </p>
          <h3
            className={`text-xl font-black mt-1 ${
              (data?.netProfit || 0) >= 0 ? 'text-teal-700' : 'text-rose-600'
            }`}
          >
            {formatCurrency(data?.netProfit || 0)}
          </h3>
          <p className="text-[10px] text-slate-500 mt-1">Gross Profit - Total Expenses</p>
        </div>
      </div>

      {/* Additional Stats: Inventory Valuation & Expiry Loss */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-teal-50/70 border border-teal-200 rounded-xl p-4 flex items-center justify-between shadow-2xs">
          <div>
            <p className="text-xs font-semibold text-teal-900 uppercase tracking-wider">
              Current Active Inventory Valuation
            </p>
            <h4 className="text-xl font-bold text-teal-950 mt-0.5">
              {formatCurrency(data?.currentInventoryValuation || 0)}
            </h4>
            <p className="text-[11px] text-teal-700 mt-1">Total wholesale asset value on pharmacy shelves</p>
          </div>
          <Layers className="w-8 h-8 text-teal-600/70 shrink-0" />
        </div>

        <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-4 flex items-center justify-between shadow-2xs">
          <div>
            <p className="text-xs font-semibold text-rose-900 uppercase tracking-wider">
              Total Expired Stock Loss
            </p>
            <h4 className="text-xl font-bold text-rose-950 mt-0.5">
              {formatCurrency(data?.expiredStockLoss || 0)}
            </h4>
            <p className="text-[11px] text-rose-700 mt-1">Wholesale cost of un-dispensed expired inventory</p>
          </div>
          <AlertTriangle className="w-8 h-8 text-rose-600/70 shrink-0" />
        </div>
      </div>

      {/* Visual Analytics Charts: Sales & Profit Trend and Payment Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Sales vs. Profit Comparison</h3>
              <p className="text-xs text-slate-500">Daily revenue and gross earnings breakdown</p>
            </div>
            <span className="text-xs bg-slate-100 text-slate-700 font-semibold px-2.5 py-1 rounded-md">
              {data?.period}
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.salesTrend || []} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(val) => `₹${val}`} />
                <Tooltip
                  formatter={(val) => [formatCurrency(val)]}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="sales" name="Sales Revenue" fill="#0d9488" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="Gross Profit" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Overhead Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Methods Split */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">Payment Method Share</h3>
            <p className="text-xs text-slate-500 mb-4">Cash vs. UPI vs. Card collections</p>

            <div className="h-44 w-full">
              {paymentChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={4}
                    >
                      {paymentChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => [formatCurrency(val)]} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No payment data in this period
                </div>
              )}
            </div>

            <div className="space-y-2 mt-2">
              {paymentChartData.map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                    <span className="text-slate-700 font-medium">{item.name}</span>
                  </div>
                  <span className="font-bold text-slate-900">{formatCurrency(item.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Medicine-wise Profit Ranking Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Medicine-wise Profitability</h3>
            <p className="text-xs text-slate-500">Net revenue and actual margins generated per pharmaceutical product</p>
          </div>
          <span className="text-xs text-slate-400 font-medium">Ranked by gross profit</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-500 uppercase font-semibold">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Medicine Brand</th>
                <th className="py-3 px-4">Dosage / Salt</th>
                <th className="py-3 px-4 text-center">Units Sold</th>
                <th className="py-3 px-4 text-right">Total Revenue</th>
                <th className="py-3 px-4 text-right">Gross Profit Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data?.medicineProfits && data.medicineProfits.length > 0 ? (
                data.medicineProfits.map((med, idx) => (
                  <tr key={med.id || idx} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 text-slate-400 font-bold">{idx + 1}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{med.name}</td>
                    <td className="py-3 px-4 text-slate-500">{med.dosageForm}</td>
                    <td className="py-3 px-4 text-center font-bold text-slate-700">{med.totalQuantitySold}</td>
                    <td className="py-3 px-4 text-right font-semibold text-slate-900">
                      {formatCurrency(med.totalRevenue)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-600 text-sm">
                      +{formatCurrency(med.totalProfit)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No medicine sales in selected period.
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
