import React, { useState, useEffect } from 'react';
import {
  Truck,
  Plus,
  Trash2,
  Calendar,
  DollarSign,
  Receipt,
  Eye,
  CheckCircle2,
  AlertCircle,
  X,
  FileText
} from 'lucide-react';
import { purchaseApi, supplierApi, medicineApi } from '../api/services';
import { formatCurrency, formatDate } from '../utils/formatters';
import Modal from '../components/common/Modal';

export default function PurchaseManagementPage() {
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // New Purchase Form Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Purchase Form State
  const initialItem = {
    medicineId: '',
    batchNumber: '',
    expiryDate: '',
    quantity: 1,
    purchaseRate: '',
    mrp: '',
    sellingPrice: '',
  };

  const [formData, setFormData] = useState({
    supplierId: '',
    invoiceNumber: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    paidAmount: '',
    paymentMethod: 'BANK_TRANSFER',
    paymentStatus: 'PAID',
    notes: '',
    items: [{ ...initialItem }],
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const [pRes, sRes, mRes] = await Promise.all([
        purchaseApi.getPurchases(),
        supplierApi.getAll(),
        medicineApi.getMedicines({ status: 'ACTIVE' }),
      ]);
      if (pRes.success) setPurchases(pRes.data);
      if (sRes.success) setSuppliers(sRes.data);
      if (mRes.success) setMedicines(mRes.data);
    } catch (err) {
      setError(err.message || 'Failed to load purchase data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { ...initialItem }],
    });
  };

  const handleRemoveItem = (index) => {
    if (formData.items.length === 1) return;
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;

    // Auto-fill MRP if medicine selected
    if (field === 'medicineId') {
      const selectedMed = medicines.find((m) => m.id === Number(value));
      if (selectedMed) {
        newItems[index].mrp = selectedMed.mrp;
        newItems[index].sellingPrice = selectedMed.mrp;
      }
    }

    setFormData({ ...formData, items: newItems });
  };

  // Calculate totals
  const totalAmount = formData.items.reduce((sum, item) => {
    const qty = Number(item.quantity) || 0;
    const rate = Number(item.purchaseRate) || 0;
    return sum + qty * rate;
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const payload = {
        supplierId: Number(formData.supplierId),
        invoiceNumber: formData.invoiceNumber.trim(),
        purchaseDate: formData.purchaseDate,
        paidAmount: formData.paidAmount ? Number(formData.paidAmount) : totalAmount,
        paymentStatus: formData.paymentStatus,
        paymentMethod: formData.paymentMethod,
        notes: formData.notes,
        items: formData.items.map((it) => ({
          medicineId: Number(it.medicineId),
          batchNumber: it.batchNumber.trim().toUpperCase(),
          expiryDate: it.expiryDate,
          quantity: Number(it.quantity),
          purchaseRate: Number(it.purchaseRate),
          mrp: Number(it.mrp),
          sellingPrice: Number(it.sellingPrice),
        })),
      };

      await purchaseApi.create(payload);
      setSuccessMsg(`Purchase invoice ${formData.invoiceNumber} recorded and inventory batches updated!`);
      setIsModalOpen(false);
      setFormData({
        supplierId: '',
        invoiceNumber: '',
        purchaseDate: new Date().toISOString().split('T')[0],
        paidAmount: '',
        paymentMethod: 'BANK_TRANSFER',
        paymentStatus: 'PAID',
        notes: '',
        items: [{ ...initialItem }],
      });
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to record purchase');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenViewModal = (purchase) => {
    setSelectedPurchase(purchase);
    setIsViewModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header and Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Wholesale Purchases</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Record medicine shipments from distributors, update batch rates, and track pending supplier balances.
          </p>
        </div>
        <button
          onClick={() => {
            setError('');
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          <span>Record New Purchase</span>
        </button>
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

      {/* Purchases List Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-500 uppercase font-semibold">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Supplier</th>
                <th className="py-3 px-4">Purchase Date</th>
                <th className="py-3 px-4 text-center">Items</th>
                <th className="py-3 px-4 text-right">Total Amount</th>
                <th className="py-3 px-4 text-right">Paid Amount</th>
                <th className="py-3 px-4 text-right">Balance Due</th>
                <th className="py-3 px-4 text-center">Payment Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Loading purchases...
                  </td>
                </tr>
              ) : purchases.length > 0 ? (
                purchases.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-teal-700">{p.invoiceNumber}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{p.supplierName}</td>
                    <td className="py-3 px-4 text-slate-600">{formatDate(p.purchaseDate)}</td>
                    <td className="py-3 px-4 text-center text-slate-700">{p.totalItems}</td>
                    <td className="py-3 px-4 font-bold text-slate-900 text-right">
                      {formatCurrency(p.totalAmount)}
                    </td>
                    <td className="py-3 px-4 text-emerald-600 font-semibold text-right">
                      {formatCurrency(p.paidAmount)}
                    </td>
                    <td className="py-3 px-4 font-semibold text-right">
                      {p.balanceDue > 0 ? (
                        <span className="text-rose-600 font-bold">{formatCurrency(p.balanceDue)}</span>
                      ) : (
                        <span className="text-slate-400">₹0.00</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          p.paymentStatus === 'PAID'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : p.paymentStatus === 'PARTIAL'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {p.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleOpenViewModal(p)}
                        className="p-1.5 text-teal-600 hover:text-teal-800 hover:bg-teal-50 rounded-md transition"
                        title="View Bill Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No purchase bills recorded yet. Click "Record New Purchase" to add stock.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Purchase Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Wholesale Medicine Purchase"
        maxWidth="max-w-4xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Top details: Supplier, invoice #, purchase date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                Supplier / Wholesaler *
              </label>
              <select
                required
                value={formData.supplierId}
                onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="">Select Wholesaler</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.gstNumber || 'No GST'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                Distributor Invoice Number *
              </label>
              <input
                type="text"
                required
                value={formData.invoiceNumber}
                onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                placeholder="e.g. SUN-INV-9921"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                Purchase Bill Date *
              </label>
              <input
                type="date"
                required
                value={formData.purchaseDate}
                onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Dynamic Item Rows */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Medicine Items & Batches
              </h4>
              <button
                type="button"
                onClick={handleAddItem}
                className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-lg border border-teal-200 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Medicine Row</span>
              </button>
            </div>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {formData.items.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white p-3 rounded-xl border border-slate-200 text-xs shadow-2xs"
                >
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] text-slate-500 mb-0.5">Medicine *</label>
                    <select
                      required
                      value={item.medicineId}
                      onChange={(e) => handleItemChange(idx, 'medicineId', e.target.value)}
                      className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    >
                      <option value="">Select Medicine</option>
                      {medicines.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.dosageForm})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] text-slate-500 mb-0.5">Batch # *</label>
                    <input
                      type="text"
                      required
                      value={item.batchNumber}
                      onChange={(e) => handleItemChange(idx, 'batchNumber', e.target.value)}
                      placeholder="BATCH-123"
                      className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none uppercase"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] text-slate-500 mb-0.5">Expiry Date *</label>
                    <input
                      type="date"
                      required
                      value={item.expiryDate}
                      onChange={(e) => handleItemChange(idx, 'expiryDate', e.target.value)}
                      className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <label className="block text-[10px] text-slate-500 mb-0.5">Qty *</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={item.quantity}
                      onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                      className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <label className="block text-[10px] text-slate-500 mb-0.5">Rate ₹ *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={item.purchaseRate}
                      onChange={(e) => handleItemChange(idx, 'purchaseRate', e.target.value)}
                      placeholder="0.00"
                      className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <label className="block text-[10px] text-slate-500 mb-0.5">MRP ₹ *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={item.mrp}
                      onChange={(e) => handleItemChange(idx, 'mrp', e.target.value)}
                      placeholder="0.00"
                      className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <label className="block text-[10px] text-slate-500 mb-0.5">Sell ₹ *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={item.sellingPrice}
                      onChange={(e) => handleItemChange(idx, 'sellingPrice', e.target.value)}
                      placeholder="0.00"
                      className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-1 flex justify-center pt-3">
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      disabled={formData.items.length === 1}
                      className="p-1.5 text-slate-400 hover:text-rose-500 disabled:opacity-30 transition"
                      title="Remove Row"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Totals & Payment Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                Payment Method
              </label>
              <select
                value={formData.paymentMethod}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="BANK_TRANSFER">Bank NEFT / RTGS</option>
                <option value="CHEQUE">Cheque</option>
                <option value="UPI">UPI</option>
                <option value="CASH">Cash</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                Paid Amount ₹
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.paidAmount}
                onChange={(e) => setFormData({ ...formData, paidAmount: e.target.value })}
                placeholder={totalAmount.toFixed(2)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
              <p className="text-[10px] text-slate-500 mt-1">Leave empty if paid in full</p>
            </div>

            <div className="flex flex-col justify-center items-end pr-2">
              <span className="text-[11px] font-semibold text-slate-500 uppercase">Calculated Total</span>
              <span className="text-xl font-black text-teal-800">{formatCurrency(totalAmount)}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-sm transition disabled:opacity-50"
            >
              {submitting ? 'Recording & Updating Stock...' : 'Save Purchase Bill'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Purchase Details Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title={selectedPurchase ? `Purchase Bill #${selectedPurchase.invoiceNumber}` : 'Details'}
        maxWidth="max-w-3xl"
      >
        {selectedPurchase && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Supplier</p>
                <p className="font-semibold text-slate-800">{selectedPurchase.supplierName}</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Purchase Date</p>
                <p className="font-semibold text-slate-800">{formatDate(selectedPurchase.purchaseDate)}</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Total Bill</p>
                <p className="font-bold text-slate-900">{formatCurrency(selectedPurchase.totalAmount)}</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Balance Due</p>
                <p className="font-bold text-rose-600">{formatCurrency(selectedPurchase.balanceDue)}</p>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Medicine</th>
                    <th className="py-2.5 px-3">Batch Number</th>
                    <th className="py-2.5 px-3">Expiry Date</th>
                    <th className="py-2.5 px-3 text-center">Qty</th>
                    <th className="py-2.5 px-3 text-right">Purchase Rate</th>
                    <th className="py-2.5 px-3 text-right">MRP</th>
                    <th className="py-2.5 px-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedPurchase.items?.map((it) => (
                    <tr key={it.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{it.medicineName}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-700">{it.batchNumber}</td>
                      <td className="py-2.5 px-3 text-slate-600">{formatDate(it.expiryDate)}</td>
                      <td className="py-2.5 px-3 text-center font-bold text-teal-700">{it.quantity}</td>
                      <td className="py-2.5 px-3 text-right text-slate-700">{formatCurrency(it.purchaseRate)}</td>
                      <td className="py-2.5 px-3 text-right text-slate-500">{formatCurrency(it.mrp)}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                        {formatCurrency(it.totalAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
