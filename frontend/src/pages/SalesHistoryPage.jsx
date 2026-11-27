import React, { useState, useEffect } from 'react';
import {
  Receipt,
  Search,
  Filter,
  Eye,
  Printer,
  Calendar,
  AlertCircle,
  FileSpreadsheet
} from 'lucide-react';
import { saleApi, reportApi } from '../api/services';
import { formatCurrency, formatDate, formatDateTime } from '../utils/formatters';
import Modal from '../components/common/Modal';

export default function SalesHistoryPage() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('ALL');
  const [error, setError] = useState('');

  // Selected sale for invoice reprint modal
  const [selectedSale, setSelectedSale] = useState(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  const fetchSales = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await saleApi.getSales({
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        paymentMethod: paymentMethod === 'ALL' ? undefined : paymentMethod,
      });
      if (res.success) {
        setSales(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load sales history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, [paymentMethod]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchSales();
  };

  const handleOpenInvoice = (sale) => {
    setSelectedSale(sale);
    setIsInvoiceOpen(true);
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredSales = sales.filter((s) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      s.invoiceNumber?.toLowerCase().includes(q) ||
      s.customerName?.toLowerCase().includes(q) ||
      s.customerPhone?.includes(q)
    );
  });

  const totalFilteredSales = filteredSales.reduce((sum, s) => sum + (Number(s.totalAmount) || 0), 0);
  const totalFilteredProfit = filteredSales.reduce((sum, s) => sum + (Number(s.totalProfit) || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header and Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Sales & Billing History</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit pharmacy counter invoices, track revenue & gross profits, and reprint receipts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={reportApi.getExportSalesUrl(startDate, endDate)}
            download
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-xl transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-teal-600" />
            <span>Export Sales CSV</span>
          </a>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="text-rose-500 hover:text-rose-700">
            Dismiss
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <form onSubmit={handleFilterSubmit} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by invoice number, customer name or phone..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
            />
          </div>

          <div className="sm:col-span-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="sm:col-span-2">
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="sm:col-span-2">
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="ALL">All Payments</option>
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
              <option value="CARD">Card</option>
            </select>
          </div>

          <div className="sm:col-span-1">
            <button
              type="submit"
              className="w-full py-2 px-3 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition"
            >
              Filter
            </button>
          </div>
        </div>

        {/* Filter Summary Badges */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-500 font-medium">
            Showing <strong className="text-slate-800">{filteredSales.length}</strong> invoices
          </span>
          <div className="flex items-center gap-4">
            <span className="text-slate-600">
              Filtered Sales: <strong className="text-teal-700">{formatCurrency(totalFilteredSales)}</strong>
            </span>
            <span className="text-slate-600">
              Gross Profit: <strong className="text-emerald-600">+{formatCurrency(totalFilteredProfit)}</strong>
            </span>
          </div>
        </div>
      </form>

      {/* Sales Invoices Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-500 uppercase font-semibold">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Customer Details</th>
                <th className="py-3 px-4 text-center">Items</th>
                <th className="py-3 px-4 text-center">Payment</th>
                <th className="py-3 px-4 text-right">Subtotal</th>
                <th className="py-3 px-4 text-right">Discount</th>
                <th className="py-3 px-4 text-right">Net Amount</th>
                <th className="py-3 px-4 text-right">Gross Profit</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Loading sales transactions...
                  </td>
                </tr>
              ) : filteredSales.length > 0 ? (
                filteredSales.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-teal-700">{s.invoiceNumber}</td>
                    <td className="py-3 px-4 text-slate-500">{formatDateTime(s.createdAt || s.saleDate)}</td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-semibold text-slate-900">{s.customerName || 'Walk-in Customer'}</p>
                        {s.customerPhone && <p className="text-[10px] text-slate-400">{s.customerPhone}</p>}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-slate-700">{s.totalItems || s.items?.length || 1}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-700 border border-slate-200">
                        {s.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-slate-600">{formatCurrency(s.subtotal)}</td>
                    <td className="py-3 px-4 text-right text-emerald-600 font-medium">
                      {s.discountAmount > 0 ? `-${formatCurrency(s.discountAmount)}` : '₹0.00'}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900 text-right">{formatCurrency(s.totalAmount)}</td>
                    <td className="py-3 px-4 font-semibold text-emerald-600 text-right">+{formatCurrency(s.totalProfit)}</td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleOpenInvoice(s)}
                        title="View / Reprint Invoice"
                        className="p-1.5 text-teal-600 hover:text-teal-800 hover:bg-teal-50 rounded-md transition"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-slate-400">
                    No sales invoices match the selected date or search filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Details & Reprint Modal */}
      <Modal
        isOpen={isInvoiceOpen}
        onClose={() => setIsInvoiceOpen(false)}
        title={selectedSale ? `Invoice #${selectedSale.invoiceNumber}` : 'Tax Invoice'}
        maxWidth="max-w-2xl"
      >
        {selectedSale && (
          <div className="space-y-4">
            <div id="printable-invoice" className="bg-white p-6 border border-slate-200 rounded-xl text-xs space-y-4 text-slate-800">
              {/* Header */}
              <div className="text-center border-b border-slate-200 pb-3">
                <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                  MEDISTOCK PHARMACY & CHEMIST
                </h2>
                <p className="text-[11px] text-slate-600">
                  Shop No. 14, City Health Square, MG Road, Pune, Maharashtra - 411001
                </p>
                <div className="mt-1 flex items-center justify-center gap-4 text-[10px] font-semibold text-slate-700">
                  <span>DL No: MH-TZ1-20B-987654 / 21B-987655</span>
                  <span>•</span>
                  <span>GSTIN: 27ABCDE1234F1Z5</span>
                </div>
              </div>

              {/* Meta */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="font-semibold text-slate-900">
                    Invoice #: <span className="font-mono text-teal-700">{selectedSale.invoiceNumber}</span>
                  </p>
                  <p className="text-slate-600">Date: {formatDateTime(selectedSale.createdAt || selectedSale.saleDate)}</p>
                  <p className="text-slate-600">
                    Payment Mode: <span className="font-bold uppercase text-slate-900">{selectedSale.paymentMethod}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900">Patient: {selectedSale.customerName || 'Walk-in'}</p>
                  {selectedSale.customerPhone && <p className="text-slate-600">Phone: {selectedSale.customerPhone}</p>}
                  {selectedSale.doctorName && <p className="text-slate-600">Consultant: {selectedSale.doctorName}</p>}
                </div>
              </div>

              {/* Items */}
              <table className="w-full text-left border-collapse border border-slate-200 text-xs">
                <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-2">#</th>
                    <th className="py-2 px-2">Medicine</th>
                    <th className="py-2 px-2">Batch</th>
                    <th className="py-2 px-2">Expiry</th>
                    <th className="py-2 px-2 text-center">Qty</th>
                    <th className="py-2 px-2 text-right">Rate</th>
                    <th className="py-2 px-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedSale.items?.map((it, idx) => (
                    <tr key={idx}>
                      <td className="py-1.5 px-2 text-slate-400">{idx + 1}</td>
                      <td className="py-1.5 px-2 font-semibold text-slate-900">{it.medicineName}</td>
                      <td className="py-1.5 px-2 font-mono text-slate-700">{it.batchNumber}</td>
                      <td className="py-1.5 px-2 text-slate-600">{formatDate(it.expiryDate)}</td>
                      <td className="py-1.5 px-2 text-center font-bold text-slate-900">{it.quantity}</td>
                      <td className="py-1.5 px-2 text-right text-slate-700">{formatCurrency(it.unitPrice)}</td>
                      <td className="py-1.5 px-2 text-right font-bold text-slate-900">{formatCurrency(it.totalPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals */}
              <div className="flex justify-end">
                <div className="w-56 space-y-1 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal:</span>
                    <span>{formatCurrency(selectedSale.subtotal)}</span>
                  </div>
                  {selectedSale.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Discount:</span>
                      <span>-{formatCurrency(selectedSale.discountAmount)}</span>
                    </div>
                  )}
                  {selectedSale.taxAmount > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>GST / Tax:</span>
                      <span>+{formatCurrency(selectedSale.taxAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-1 border-t border-slate-200 text-sm font-black text-slate-900">
                    <span>Grand Total:</span>
                    <span className="text-teal-700">{formatCurrency(selectedSale.totalAmount)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                onClick={() => setIsInvoiceOpen(false)}
                className="px-4 py-2 text-xs font-semibold bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
              >
                Close
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-sm"
              >
                <Printer className="w-4 h-4" />
                <span>Print Bill</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
