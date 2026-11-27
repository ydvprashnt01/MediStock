import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  CreditCard,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  AlertCircle,
  X,
  FileText
} from 'lucide-react';
import { supplierApi } from '../api/services';
import { formatCurrency, formatDate } from '../utils/formatters';
import Modal from '../components/common/Modal';

export default function SupplierManagementPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const initialForm = {
    name: '',
    contactPerson: '',
    contactNumber: '',
    email: '',
    address: '',
    gstNumber: '',
    drugLicenceNumber: '',
    balanceDue: 0,
  };
  const [formData, setFormData] = useState(initialForm);

  // Pay Supplier Modal
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [payingSupplier, setPayingSupplier] = useState(null);
  const [paySubmitting, setPaySubmitting] = useState(false);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await supplierApi.getAll(search || undefined);
      if (res.success) {
        setSuppliers(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load suppliers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchSuppliers();
  };

  const handleOpenAdd = () => {
    setFormData(initialForm);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sup) => {
    setSelectedSupplier(sup);
    setFormData({
      name: sup.name,
      contactPerson: sup.contactPerson || '',
      contactNumber: sup.contactNumber,
      email: sup.email || '',
      address: sup.address || '',
      gstNumber: sup.gstNumber || '',
      drugLicenceNumber: sup.drugLicenceNumber || '',
      balanceDue: sup.balanceDue || 0,
    });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleOpenPay = (sup) => {
    setPayingSupplier(sup);
    setPaymentAmount(sup.balanceDue);
    setIsPayModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      if (isEditing && selectedSupplier) {
        await supplierApi.update(selectedSupplier.id, formData);
        setSuccessMsg(`Supplier ${formData.name} updated successfully`);
      } else {
        await supplierApi.create(formData);
        setSuccessMsg(`Supplier ${formData.name} added successfully`);
      }
      setIsModalOpen(false);
      fetchSuppliers();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError(err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    if (!payingSupplier) return;

    try {
      setPaySubmitting(true);
      await supplierApi.recordPayment(payingSupplier.id, Number(paymentAmount));
      setSuccessMsg(`Payment of ${formatCurrency(paymentAmount)} recorded for ${payingSupplier.name}`);
      setIsPayModalOpen(false);
      fetchSuppliers();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to record supplier payment');
    } finally {
      setPaySubmitting(false);
    }
  };

  const handleDelete = async (sup) => {
    if (window.confirm(`Are you sure you want to remove supplier ${sup.name}?`)) {
      try {
        await supplierApi.delete(sup.id);
        setSuccessMsg(`Supplier ${sup.name} removed successfully`);
        fetchSuppliers();
        setTimeout(() => setSuccessMsg(''), 3000);
      } catch (err) {
        setError(err.message);
      }
    }
  };

  const totalOutstanding = suppliers.reduce((sum, s) => sum + (Number(s.balanceDue) || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header and Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Suppliers & Wholesalers</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage pharmaceutical distributors, drug license details, GSTIN, and pay outstanding balances.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Supplier</span>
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

      {/* Summary Banner & Search */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs flex items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by supplier name, contact person, phone, or GST number..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
            />
          </form>
          <button
            onClick={fetchSuppliers}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
          >
            Search
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Total Pending Due
            </p>
            <h3 className="text-lg font-bold text-rose-600 mt-0.5">{formatCurrency(totalOutstanding)}</h3>
          </div>
          <div className="p-2.5 bg-rose-50 rounded-xl border border-rose-100 text-rose-600">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Suppliers Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-500 uppercase font-semibold">
                <th className="py-3 px-4">Supplier / Agency</th>
                <th className="py-3 px-4">Contact Info</th>
                <th className="py-3 px-4">GST & Drug Licence</th>
                <th className="py-3 px-4">Address</th>
                <th className="py-3 px-4 text-center">Purchases</th>
                <th className="py-3 px-4 text-right">Pending Balance</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Loading suppliers...
                  </td>
                </tr>
              ) : suppliers.length > 0 ? (
                suppliers.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-bold text-slate-900">{s.name}</p>
                        {s.contactPerson && (
                          <p className="text-[11px] text-slate-500">Attn: {s.contactPerson}</p>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      <div>
                        <p className="font-semibold text-slate-800">{s.contactNumber}</p>
                        {s.email && <p className="text-[10px] text-slate-400">{s.email}</p>}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-mono text-[11px]">
                      <div>
                        <p className="font-medium text-slate-800">GST: {s.gstNumber || 'N/A'}</p>
                        <p className="text-[10px] text-slate-500">DL: {s.drugLicenceNumber || 'N/A'}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-500 max-w-xs truncate">{s.address || 'N/A'}</td>
                    <td className="py-3 px-4 text-center font-bold text-slate-700">{s.purchaseCount || 0}</td>
                    <td className="py-3 px-4 text-right">
                      {s.balanceDue > 0 ? (
                        <span className="font-bold text-rose-600">{formatCurrency(s.balanceDue)}</span>
                      ) : (
                        <span className="font-semibold text-emerald-600">Clear</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {s.balanceDue > 0 && (
                          <button
                            onClick={() => handleOpenPay(s)}
                            title="Record Payment"
                            className="px-2 py-1 text-[11px] font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-md transition border border-teal-200"
                          >
                            Pay Due
                          </button>
                        )}
                        <button
                          onClick={() => handleOpenEdit(s)}
                          title="Edit"
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-md transition"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(s)}
                          title="Delete"
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-slate-100 rounded-md transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    No suppliers found. Click "Add New Supplier" to create distributor records.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Supplier Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEditing ? 'Edit Wholesaler / Supplier' : 'Add New Wholesaler'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Company / Supplier Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Sun Pharma Distribution Hub"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Contact Person</label>
              <input
                type="text"
                value={formData.contactPerson}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                placeholder="e.g. Vikas Kulkarni"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Phone Number *</label>
              <input
                type="text"
                required
                value={formData.contactNumber}
                onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                placeholder="e.g. +91 98221 11223"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="orders@supplier.com"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">GSTIN Number</label>
              <input
                type="text"
                value={formData.gstNumber}
                onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value })}
                placeholder="27AAACS1234E1Z1"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none uppercase font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Drug Licence Number</label>
              <input
                type="text"
                value={formData.drugLicenceNumber}
                onChange={(e) => setFormData({ ...formData, drugLicenceNumber: e.target.value })}
                placeholder="MH-PUN-20B-10101"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none uppercase font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Opening Balance Due ₹</label>
              <input
                type="number"
                step="0.01"
                value={formData.balanceDue}
                onChange={(e) => setFormData({ ...formData, balanceDue: e.target.value })}
                placeholder="0.00"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Warehouse / Office Address</label>
            <textarea
              rows={2}
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="MIDC commercial industrial unit, city..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-sm transition disabled:opacity-50"
            >
              {submitting ? 'Saving...' : isEditing ? 'Update Supplier' : 'Save Supplier'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Pay Supplier Modal */}
      <Modal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        title={payingSupplier ? `Record Payment to ${payingSupplier.name}` : 'Pay Supplier'}
        maxWidth="max-w-md"
      >
        {payingSupplier && (
          <form onSubmit={handlePaySubmit} className="space-y-4 text-xs">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex justify-between items-center">
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold">Outstanding Balance</p>
                <p className="text-base font-bold text-rose-600">{formatCurrency(payingSupplier.balanceDue)}</p>
              </div>
              <div className="text-right">
                <p className="text-slate-400 text-[10px] uppercase font-bold">GSTIN</p>
                <p className="font-mono text-slate-700">{payingSupplier.gstNumber || 'N/A'}</p>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Payment Amount ₹ *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={payingSupplier.balanceDue}
                required
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="w-full px-3 py-2 text-sm font-bold border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsPayModalOpen(false)}
                className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={paySubmitting}
                className="px-5 py-2 font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-sm transition disabled:opacity-50"
              >
                {paySubmitting ? 'Recording...' : 'Confirm Payment'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
