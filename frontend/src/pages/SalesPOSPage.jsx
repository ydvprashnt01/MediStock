import React, { useState, useEffect, useRef } from 'react';
import {
  ShoppingCart,
  Search,
  ScanBarcode,
  Plus,
  Minus,
  Trash2,
  Printer,
  CheckCircle2,
  AlertCircle,
  X,
  CreditCard,
  Banknote,
  QrCode,
  User,
  Phone,
  UserPlus,
  Layers,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { medicineApi, inventoryApi, saleApi, customerApi } from '../api/services';
import { formatCurrency, formatDate, formatDateTime } from '../utils/formatters';
import Modal from '../components/common/Modal';

export default function SalesPOSPage() {
  const [medicines, setMedicines] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Customer selection
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [doctorName, setDoctorName] = useState('');

  // Financials & Payment
  const [paymentMethod, setPaymentMethod] = useState('CASH'); // CASH, UPI, CARD
  const [billDiscount, setBillDiscount] = useState(0);
  const [taxPercent, setTaxPercent] = useState(0); // Optional GST 0%, 5%, 12%

  // Completed Sale Invoice Modal
  const [completedSale, setCompletedSale] = useState(null);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);

  const barcodeInputRef = useRef(null);

  // Load catalog & customers
  const loadInitialData = async () => {
    try {
      const [mRes, cRes] = await Promise.all([
        medicineApi.getMedicines({ status: 'ACTIVE' }),
        customerApi.getAll(),
      ]);
      if (mRes.success) setMedicines(mRes.data);
      if (cRes.success) setCustomers(cRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // Filter medicines by search query
  const searchResults = medicines.filter((m) => {
    if (!searchQuery.trim()) return false;
    const q = searchQuery.toLowerCase();
    return (
      m.name?.toLowerCase().includes(q) ||
      m.genericName?.toLowerCase().includes(q) ||
      m.barcode === searchQuery.trim() ||
      m.manufacturer?.toLowerCase().includes(q)
    );
  });

  // Add medicine to cart (Auto-selects FEFO batch)
  const handleAddToCart = async (medicine) => {
    setError('');
    try {
      // Fetch FEFO non-expired batches with stock > 0
      const res = await inventoryApi.getFefo(medicine.id);
      if (!res.success || !res.data || res.data.length === 0) {
        setError(`Cannot add ${medicine.name}: No available non-expired stock in inventory!`);
        return;
      }

      const availableBatches = res.data;
      const fefoBatch = availableBatches[0]; // First expiry batch

      // Check if item already exists in cart with this batch
      const existingIdx = cart.findIndex(
        (item) => item.medicineId === medicine.id && item.batchId === fefoBatch.id
      );

      if (existingIdx >= 0) {
        const item = cart[existingIdx];
        if (item.quantity + 1 > fefoBatch.quantity) {
          setError(`Cannot add more: Max available in Batch ${fefoBatch.batchNumber} is ${fefoBatch.quantity}`);
          return;
        }
        const updatedCart = [...cart];
        updatedCart[existingIdx].quantity += 1;
        setCart(updatedCart);
      } else {
        setCart([
          ...cart,
          {
            medicineId: medicine.id,
            medicineName: medicine.name,
            genericName: medicine.genericName,
            dosageForm: medicine.dosageForm,
            strength: medicine.strength,
            prescriptionRequired: medicine.prescriptionRequired,
            batchId: fefoBatch.id,
            batchNumber: fefoBatch.batchNumber,
            expiryDate: fefoBatch.expiryDate,
            availableStock: fefoBatch.quantity,
            unitPrice: fefoBatch.sellingPrice || medicine.mrp,
            mrp: fefoBatch.mrp || medicine.mrp,
            discount: 0,
            quantity: 1,
            allBatches: availableBatches,
          },
        ]);
      }
      setSearchQuery('');
    } catch (err) {
      setError(err.message || 'Failed to select batch for medicine');
    }
  };

  const handleBatchChange = (cartIndex, newBatchId) => {
    const item = cart[cartIndex];
    const targetBatch = item.allBatches.find((b) => b.id === Number(newBatchId));
    if (!targetBatch) return;

    const updated = [...cart];
    updated[cartIndex] = {
      ...item,
      batchId: targetBatch.id,
      batchNumber: targetBatch.batchNumber,
      expiryDate: targetBatch.expiryDate,
      availableStock: targetBatch.quantity,
      unitPrice: targetBatch.sellingPrice,
      mrp: targetBatch.mrp,
      quantity: Math.min(item.quantity, targetBatch.quantity),
    };
    setCart(updated);
  };

  const handleUpdateQty = (index, delta) => {
    const item = cart[index];
    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      handleRemoveFromCart(index);
      return;
    }
    if (newQty > item.availableStock) {
      setError(`Cannot exceed batch stock of ${item.availableStock} units`);
      return;
    }
    const updated = [...cart];
    updated[index].quantity = newQty;
    setCart(updated);
  };

  const handleItemDiscountChange = (index, val) => {
    const updated = [...cart];
    const num = Number(val) || 0;
    updated[index].discount = num;
    setCart(updated);
  };

  const handleRemoveFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  // Customer selection
  const handleCustomerSelect = (id) => {
    setSelectedCustomerId(id);
    if (!id) {
      setCustomerName('');
      setCustomerPhone('');
      return;
    }
    const cust = customers.find((c) => c.id === Number(id));
    if (cust) {
      setCustomerName(cust.name);
      setCustomerPhone(cust.mobileNumber || '');
    }
  };

  // Calculations
  const subtotal = cart.reduce((sum, item) => {
    const lineGross = (Number(item.unitPrice) || 0) * (Number(item.quantity) || 0);
    const lineNet = Math.max(0, lineGross - (Number(item.discount) || 0));
    return sum + lineNet;
  }, 0);

  const discountAmount = Number(billDiscount) || 0;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = (taxableAmount * (Number(taxPercent) || 0)) / 100;
  const grandTotal = taxableAmount + taxAmount;

  // Checkout submission
  const handleCheckout = async () => {
    if (cart.length === 0) {
      setError('Cart is empty. Search and add medicines to sell.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const payload = {
        customerId: selectedCustomerId ? Number(selectedCustomerId) : null,
        customerName: customerName.trim() || 'Walk-in Customer',
        customerPhone: customerPhone.trim() || null,
        doctorName: doctorName.trim() || null,
        paymentMethod,
        discountAmount,
        taxAmount,
        items: cart.map((item) => ({
          medicineId: item.medicineId,
          batchId: item.batchId,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          discount: Number(item.discount) || 0,
        })),
      };

      const res = await saleApi.create(payload);
      if (res.success) {
        setCompletedSale(res.data);
        setIsInvoiceModalOpen(true);
        // Reset POS cart
        setCart([]);
        setBillDiscount(0);
        setTaxPercent(0);
        setSelectedCustomerId('');
        setCustomerName('');
        setCustomerPhone('');
        setDoctorName('');
        // Refresh catalog in background to sync stock
        loadInitialData();
      }
    } catch (err) {
      setError(err.message || 'POS Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-teal-600" />
            <span>Point of Sale (POS) Counter</span>
          </h1>
          <p className="text-xs text-slate-500">
            Fast counter billing with FEFO batch assignment, barcode scanning, and instant invoice printing.
          </p>
        </div>
      </div>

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

      {/* Main 2-Column POS Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Medicine Search & Catalog (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs space-y-3">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
              Search Medicines & Scan Barcode
            </label>
            <div className="relative">
              <ScanBarcode className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                ref={barcodeInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Scan barcode or type brand / salt name..."
                autoFocus
                className="w-full pl-9 pr-8 py-2.5 text-xs rounded-xl border border-teal-500/40 bg-teal-50/20 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick search live dropdown list */}
            {searchQuery && (
              <div className="max-h-72 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100 bg-white shadow-lg">
                {searchResults.length > 0 ? (
                  searchResults.map((med) => (
                    <div
                      key={med.id}
                      onClick={() => handleAddToCart(med)}
                      className="p-3 hover:bg-teal-50/60 cursor-pointer transition flex items-center justify-between group"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-xs text-slate-900 group-hover:text-teal-700">
                            {med.name}
                          </p>
                          {med.prescriptionRequired && (
                            <span className="text-[9px] bg-rose-50 text-rose-600 px-1 py-0.2 rounded font-bold border border-rose-200">
                              Rx
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500 italic">{med.genericName}</p>
                        <p className="text-[10px] text-slate-400">{med.dosageForm} • {med.strength || 'Standard'}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-xs text-slate-900">{formatCurrency(med.mrp)}</p>
                        <span
                          className={`text-[10px] font-semibold ${
                            med.totalStock > 0 ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          Stock: {med.totalStock}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-xs text-slate-400">
                    No active medicines found matching "{searchQuery}"
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Customer Details Box */}
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
              <span>Customer & Doctor Info</span>
              <span className="text-[10px] font-normal text-slate-400">Optional for Walk-in</span>
            </h3>

            <div>
              <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                Select Existing Customer
              </label>
              <select
                value={selectedCustomerId}
                onChange={(e) => handleCustomerSelect(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                <option value="">Walk-in Customer (New / Unregistered)</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.mobileNumber || 'No phone'})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Ramesh Joshi"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                  Mobile Number
                </label>
                <input
                  type="text"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g. 9822012345"
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                Consulting Doctor Name
              </label>
              <input
                type="text"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                placeholder="e.g. Dr. A. Sharma (MBBS)"
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Right Column: POS Billing Cart & Checkout (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Billing Cart
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800">
                  {cart.length} items
                </span>
              </div>
              {cart.length > 0 && (
                <button
                  onClick={() => setCart([])}
                  className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 transition"
                >
                  Clear Cart
                </button>
              )}
            </div>

            {/* Cart Items List */}
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
              {cart.length > 0 ? (
                cart.map((item, idx) => {
                  const lineTotal = Math.max(0, item.unitPrice * item.quantity - (item.discount || 0));
                  return (
                    <div key={idx} className="p-3.5 hover:bg-slate-50/50 transition">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-bold text-slate-900">{item.medicineName}</h4>
                            {item.prescriptionRequired && (
                              <span className="text-[9px] bg-rose-50 text-rose-600 px-1 rounded font-bold border border-rose-200">
                                Rx
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-400 italic">
                            {item.genericName || `${item.dosageForm} • ${item.strength}`}
                          </p>
                        </div>
                        <button
                          onClick={() => handleRemoveFromCart(idx)}
                          className="text-slate-300 hover:text-rose-500 transition p-1"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Batch Selector & Line Inputs */}
                      <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs">
                        {/* Batch selection */}
                        <div className="sm:col-span-5">
                          <label className="block text-[9px] text-slate-400 font-semibold uppercase">
                            FEFO Batch (Exp: {formatDate(item.expiryDate)})
                          </label>
                          <select
                            value={item.batchId}
                            onChange={(e) => handleBatchChange(idx, e.target.value)}
                            className="w-full px-2 py-1 text-xs border border-slate-200 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 font-mono"
                          >
                            {item.allBatches?.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.batchNumber} (Stock: {b.quantity}, Exp: {formatDate(b.expiryDate)})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Quantity Counter */}
                        <div className="sm:col-span-3 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(idx, -1)}
                            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-bold text-slate-900 text-xs px-2">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(idx, 1)}
                            className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Rate / MRP */}
                        <div className="sm:col-span-2 text-right">
                          <span className="text-[10px] text-slate-400 block">Rate / MRP</span>
                          <span className="font-semibold text-slate-700">{formatCurrency(item.unitPrice)}</span>
                        </div>

                        {/* Line Total */}
                        <div className="sm:col-span-2 text-right">
                          <span className="text-[10px] text-slate-400 block">Amount</span>
                          <span className="font-bold text-teal-800">{formatCurrency(lineTotal)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-16 text-center text-slate-400 space-y-2">
                  <ShoppingCart className="w-8 h-8 mx-auto text-slate-300 stroke-1" />
                  <p className="text-xs">Counter cart is empty</p>
                  <p className="text-[11px] text-slate-400">Search medicine on the left to add items</p>
                </div>
              )}
            </div>

            {/* Bill Summary & Payment Modes */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-3 text-xs">
              <div className="space-y-1.5 text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-slate-800">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Bill Discount (₹):</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={billDiscount}
                    onChange={(e) => setBillDiscount(e.target.value)}
                    className="w-24 px-2 py-0.5 text-right text-xs border border-slate-200 rounded bg-white font-semibold"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span>GST / Tax Rate:</span>
                  <select
                    value={taxPercent}
                    onChange={(e) => setTaxPercent(e.target.value)}
                    className="w-24 px-1 py-0.5 text-right text-xs border border-slate-200 rounded bg-white font-semibold"
                  >
                    <option value="0">0% (Exempt)</option>
                    <option value="5">5% GST</option>
                    <option value="12">12% GST</option>
                    <option value="18">18% GST</option>
                  </select>
                </div>
                {taxAmount > 0 && (
                  <div className="flex justify-between text-slate-500">
                    <span>Tax Amount ({taxPercent}%):</span>
                    <span>+{formatCurrency(taxAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-black text-slate-900">
                  <span>Net Payable Amount:</span>
                  <span className="text-lg text-teal-700">{formatCurrency(grandTotal)}</span>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="pt-2">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'CASH', label: 'Cash', icon: Banknote },
                    { id: 'UPI', label: 'UPI / QR', icon: QrCode },
                    { id: 'CARD', label: 'Card (POS)', icon: CreditCard },
                  ].map((pm) => {
                    const Icon = pm.icon;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-bold transition ${
                          paymentMethod === pm.id
                            ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{pm.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Complete & Print Checkout Button */}
              <button
                type="button"
                onClick={handleCheckout}
                disabled={submitting || cart.length === 0}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md shadow-teal-600/30 flex items-center justify-center gap-2 transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Generate Invoice ({formatCurrency(grandTotal)})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Professional Tax Invoice / Bill Print Modal */}
      <Modal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        title="Tax Invoice Generated"
        maxWidth="max-w-2xl"
      >
        {completedSale && (
          <div className="space-y-4">
            {/* The printable invoice container */}
            <div
              id="printable-invoice"
              className="bg-white p-6 border border-slate-200 rounded-xl shadow-xs text-xs space-y-4 text-slate-800"
            >
              {/* Pharmacy Store Header */}
              <div className="text-center border-b border-slate-200 pb-3">
                <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                  MEDISTOCK PHARMACY & CHEMIST
                </h2>
                <p className="text-[11px] text-slate-600">
                  Shop No. 14, City Health Square, MG Road, Pune, Maharashtra - 411001
                </p>
                <p className="text-[10px] text-slate-500">
                  Phone: +91 98230 45678 • Email: contact@medistockpharmacy.com
                </p>
                <div className="mt-1 flex items-center justify-center gap-4 text-[10px] font-semibold text-slate-700">
                  <span>DL No: MH-TZ1-20B-987654 / 21B-987655</span>
                  <span>•</span>
                  <span>GSTIN: 27ABCDE1234F1Z5</span>
                </div>
              </div>

              {/* Invoice & Patient Meta */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="font-semibold text-slate-900">
                    Invoice #: <span className="font-mono text-teal-700">{completedSale.invoiceNumber}</span>
                  </p>
                  <p className="text-slate-600">Date: {formatDateTime(completedSale.createdAt || completedSale.saleDate)}</p>
                  <p className="text-slate-600">
                    Payment Mode: <span className="font-bold uppercase text-slate-900">{completedSale.paymentMethod}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900">Patient: {completedSale.customerName || 'Walk-in Customer'}</p>
                  {completedSale.customerPhone && (
                    <p className="text-slate-600">Phone: {completedSale.customerPhone}</p>
                  )}
                  {completedSale.doctorName && (
                    <p className="text-slate-600">Consultant: {completedSale.doctorName}</p>
                  )}
                </div>
              </div>

              {/* Line Items Table */}
              <table className="w-full text-left border-collapse border border-slate-200 text-xs">
                <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-2.5">#</th>
                    <th className="py-2 px-2.5">Medicine & Salt</th>
                    <th className="py-2 px-2.5">Batch</th>
                    <th className="py-2 px-2.5">Expiry</th>
                    <th className="py-2 px-2.5 text-center">Qty</th>
                    <th className="py-2 px-2.5 text-right">MRP</th>
                    <th className="py-2 px-2.5 text-right">Rate</th>
                    <th className="py-2 px-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {completedSale.items?.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-1.5 px-2.5 text-slate-400">{idx + 1}</td>
                      <td className="py-1.5 px-2.5 font-semibold text-slate-900">
                        {item.medicineName}
                        <span className="block text-[10px] text-slate-500 font-normal">{item.dosageForm}</span>
                      </td>
                      <td className="py-1.5 px-2.5 font-mono text-slate-700">{item.batchNumber}</td>
                      <td className="py-1.5 px-2.5 text-slate-600">{formatDate(item.expiryDate)}</td>
                      <td className="py-1.5 px-2.5 text-center font-bold text-slate-900">{item.quantity}</td>
                      <td className="py-1.5 px-2.5 text-right text-slate-500">{formatCurrency(item.mrp)}</td>
                      <td className="py-1.5 px-2.5 text-right text-slate-700">{formatCurrency(item.unitPrice)}</td>
                      <td className="py-1.5 px-2.5 text-right font-bold text-slate-900">
                        {formatCurrency(item.totalPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Invoice Totals */}
              <div className="flex justify-end">
                <div className="w-64 space-y-1 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal:</span>
                    <span>{formatCurrency(completedSale.subtotal)}</span>
                  </div>
                  {completedSale.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Discount:</span>
                      <span>-{formatCurrency(completedSale.discountAmount)}</span>
                    </div>
                  )}
                  {completedSale.taxAmount > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>Tax / GST:</span>
                      <span>+{formatCurrency(completedSale.taxAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-1 border-t border-slate-200 text-sm font-extrabold text-slate-900">
                    <span>Grand Total:</span>
                    <span className="text-teal-700">{formatCurrency(completedSale.totalAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Statutory Terms & Signature */}
              <div className="pt-3 border-t border-slate-200 text-[10px] text-slate-400 space-y-1">
                <p>• Goods once sold will not be taken back without original cash memo/bill.</p>
                <p>• Cold storage / refrigerated items and cut blister strips cannot be returned.</p>
                <p>• This is a computer-generated tax invoice for retail pharmacy dispensing.</p>
              </div>
            </div>

            {/* Actions: Print or Close */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsInvoiceModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition"
              >
                Close & Next Sale
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-sm transition"
              >
                <Printer className="w-4 h-4" />
                <span>Print Invoice</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
