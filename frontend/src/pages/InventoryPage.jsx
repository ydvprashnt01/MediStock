import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Boxes,
  AlertTriangle,
  Clock,
  AlertCircle,
  Search,
  Filter,
  History,
  SlidersHorizontal,
  CheckCircle2,
  X,
  FileSpreadsheet
} from 'lucide-react';
import { inventoryApi, reportApi } from '../api/services';
import { formatCurrency, formatDate } from '../utils/formatters';
import Modal from '../components/common/Modal';

export default function InventoryPage() {
  const [searchParams] = useSearchParams();
  const filterParam = searchParams.get('filter');

  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(filterParam || 'ALL');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Stock Adjustment Modal
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [adjustmentType, setAdjustmentType] = useState('REDUCTION');
  const [adjustQuantity, setAdjustQuantity] = useState(1);
  const [adjustReason, setAdjustReason] = useState('');
  const [adjustSubmitting, setAdjustSubmitting] = useState(false);

  // History Modal
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [adjustments, setAdjustments] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const fetchBatches = async () => {
    try {
      setLoading(true);
      setError('');
      let res;
      if (statusFilter === 'EXPIRED') {
        res = await inventoryApi.getExpired();
      } else if (statusFilter === 'EXPIRING_SOON') {
        res = await inventoryApi.getExpiringSoon(60);
      } else {
        res = await inventoryApi.getBatches({ status: statusFilter === 'ALL' ? undefined : statusFilter });
      }

      if (res.success) {
        setBatches(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load inventory batches');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, [statusFilter]);

  const handleOpenAdjust = (batch) => {
    setSelectedBatch(batch);
    setAdjustmentType('DAMAGE');
    setAdjustQuantity(1);
    setAdjustReason('Damaged packaging / broken during handling');
    setIsAdjustModalOpen(true);
  };

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBatch) return;

    try {
      setAdjustSubmitting(true);
      await inventoryApi.adjustStock({
        medicineId: selectedBatch.medicineId,
        batchId: selectedBatch.id,
        adjustmentType,
        quantity: Number(adjustQuantity),
        reason: adjustReason.trim(),
        adjustedBy: 'Store Owner',
      });

      setSuccessMsg(`Stock adjusted successfully for Batch ${selectedBatch.batchNumber}`);
      setIsAdjustModalOpen(false);
      fetchBatches();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to adjust stock');
    } finally {
      setAdjustSubmitting(false);
    }
  };

  const handleOpenHistory = async () => {
    setIsHistoryModalOpen(true);
    try {
      setLoadingHistory(true);
      const res = await inventoryApi.getAdjustments();
      if (res.success) {
        setAdjustments(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingHistory(false);
    }
  };

  // Filter batches by search term locally
  const filteredBatches = batches.filter((b) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      b.medicineName?.toLowerCase().includes(q) ||
      b.genericName?.toLowerCase().includes(q) ||
      b.batchNumber?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header and Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Batch Inventory & FEFO</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time batch-level tracking, First Expiry First Out (FEFO) ordering, and stock reconciliation audit logs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleOpenHistory}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl shadow-2xs transition"
          >
            <History className="w-3.5 h-3.5 text-slate-600" />
            <span>Adjustment Audit Log</span>
          </button>
          <a
            href={reportApi.getExportInventoryUrl()}
            download
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-xl transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-teal-600" />
            <span>Export CSV</span>
          </a>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="text-rose-500 hover:text-rose-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter Chips & Search */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by brand name, salt name, or batch number..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {[
            { id: 'ALL', label: 'All Batches' },
            { id: 'ACTIVE', label: 'In Stock' },
            { id: 'EXPIRING_SOON', label: 'Expiring Soon (60d)' },
            { id: 'EXPIRED', label: 'Expired (Blocked)' },
            { id: 'OUT_OF_STOCK', label: 'Out of Stock' },
          ].map((chip) => (
            <button
              key={chip.id}
              onClick={() => setStatusFilter(chip.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg shrink-0 transition ${
                statusFilter === chip.id
                  ? 'bg-teal-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Batches Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-500 uppercase font-semibold">
                <th className="py-3 px-4">Medicine & Formulation</th>
                <th className="py-3 px-4">Batch Number</th>
                <th className="py-3 px-4">Expiry Date</th>
                <th className="py-3 px-4 text-center">Available Stock</th>
                <th className="py-3 px-4 text-right">Purchase Price</th>
                <th className="py-3 px-4 text-right">MRP</th>
                <th className="py-3 px-4 text-right">Selling Price</th>
                <th className="py-3 px-4 text-center">Stock / Expiry Status</th>
                <th className="py-3 px-4 text-right">Adjust Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Loading inventory batches...
                  </td>
                </tr>
              ) : filteredBatches.length > 0 ? (
                filteredBatches.map((b) => {
                  return (
                    <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-bold text-slate-900">{b.medicineName}</p>
                          <p className="text-[11px] text-slate-500">{b.dosageForm} • {b.genericName || 'Formula'}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-medium text-slate-800">
                        <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                          {b.batchNumber}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <p className={`font-semibold ${b.isExpired ? 'text-rose-600 font-bold' : b.isExpiringSoon ? 'text-orange-600' : 'text-slate-700'}`}>
                            {formatDate(b.expiryDate)}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {b.isExpired
                              ? 'Expired'
                              : `${b.daysUntilExpiry} days left`}
                          </p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            b.quantity <= 0
                              ? 'bg-slate-100 text-slate-500'
                              : b.quantity <= 10
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-teal-50 text-teal-800 font-bold'
                          }`}
                        >
                          {b.quantity}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 text-right">{formatCurrency(b.purchasePrice)}</td>
                      <td className="py-3 px-4 text-slate-500 text-right">{formatCurrency(b.mrp)}</td>
                      <td className="py-3 px-4 font-bold text-slate-900 text-right">{formatCurrency(b.sellingPrice)}</td>
                      <td className="py-3 px-4 text-center">
                        {b.isExpired ? (
                          <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-300 font-bold text-[10px] uppercase">
                            Expired (Blocked)
                          </span>
                        ) : b.isExpiringSoon ? (
                          <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-800 border border-orange-300 font-bold text-[10px] uppercase">
                            Expiring Soon
                          </span>
                        ) : b.quantity <= 0 ? (
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-500 font-bold text-[10px] uppercase">
                            Out of Stock
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px] uppercase">
                            Active (FEFO)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleOpenAdjust(b)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition"
                        >
                          Adjust
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No batches match the selected criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Stock Modal */}
      <Modal
        isOpen={isAdjustModalOpen}
        onClose={() => setIsAdjustModalOpen(false)}
        title={selectedBatch ? `Adjust Stock - ${selectedBatch.medicineName} (${selectedBatch.batchNumber})` : 'Adjust'}
        maxWidth="max-w-md"
      >
        {selectedBatch && (
          <form onSubmit={handleAdjustSubmit} className="space-y-4">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs flex justify-between">
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Current Stock</p>
                <p className="text-base font-bold text-slate-900">{selectedBatch.quantity} units</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Batch Expiry</p>
                <p className="text-sm font-semibold text-slate-800">{formatDate(selectedBatch.expiryDate)}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Adjustment Type *</label>
              <select
                value={adjustmentType}
                onChange={(e) => setAdjustmentType(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="DAMAGE">Reduce: Damaged / Broken Bottle</option>
                <option value="EXPIRY">Reduce: Expired Stock Write-off</option>
                <option value="REDUCTION">Reduce: General Discrepancy Correction</option>
                <option value="ADDITION">Increase: Physical Count Surplus Correction</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Units to Adjust *</label>
              <input
                type="number"
                min="1"
                required
                value={adjustQuantity}
                onChange={(e) => setAdjustQuantity(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reason / Notes *</label>
              <textarea
                required
                rows={3}
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                placeholder="Explain why this inventory adjustment is being made..."
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsAdjustModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={adjustSubmitting}
                className="px-5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-sm transition disabled:opacity-50"
              >
                {adjustSubmitting ? 'Updating...' : 'Confirm Adjustment'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Adjustment Audit History Modal */}
      <Modal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        title="Stock Adjustment Audit History"
        maxWidth="max-w-3xl"
      >
        <div className="space-y-4">
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                <tr>
                  <th className="py-2.5 px-3">Date & Time</th>
                  <th className="py-2.5 px-3">Medicine</th>
                  <th className="py-2.5 px-3">Batch</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3">Reason</th>
                  <th className="py-2.5 px-3">Adjusted By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingHistory ? (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-slate-400">
                      Loading audit logs...
                    </td>
                  </tr>
                ) : adjustments.length > 0 ? (
                  adjustments.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 text-slate-500">{formatDate(a.createdAt)}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">{a.medicine?.name}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-600">{a.batch?.batchNumber}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                          {a.adjustmentType}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-slate-900">{a.quantity}</td>
                      <td className="py-2.5 px-3 text-slate-600">{a.reason}</td>
                      <td className="py-2.5 px-3 text-slate-500">{a.adjustedBy}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-slate-400">
                      No stock adjustments recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end pt-2">
            <button
              onClick={() => setIsHistoryModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
