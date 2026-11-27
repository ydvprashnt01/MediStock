import api from './client';

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/profile'),
};

export const dashboardApi = {
  getSummary: () => api.get('/dashboard/summary'),
  getCharts: (startDate, endDate) => api.get('/dashboard/charts', { params: { startDate, endDate } }),
  getTopMedicines: (startDate, endDate, limit) => api.get('/dashboard/top-medicines', { params: { startDate, endDate, limit } }),
};

export const medicineApi = {
  getMedicines: (params) => api.get('/medicines', { params }),
  getById: (id) => api.get(`/medicines/${id}`),
  getByBarcode: (barcode) => api.get(`/medicines/barcode/${barcode}`),
  create: (data) => api.post('/medicines', data),
  update: (id, data) => api.put(`/medicines/${id}`, data),
  delete: (id) => api.delete(`/medicines/${id}`),
};

export const categoryApi = {
  getAll: () => api.get('/categories'),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

export const supplierApi = {
  getAll: (search) => api.get('/suppliers', { params: { search } }),
  getById: (id) => api.get(`/suppliers/${id}`),
  create: (data) => api.post('/suppliers', data),
  update: (id, data) => api.put(`/suppliers/${id}`, data),
  delete: (id) => api.delete(`/suppliers/${id}`),
  recordPayment: (id, amount) => api.post(`/suppliers/${id}/payment`, { amount }),
};

export const purchaseApi = {
  getPurchases: (params) => api.get('/purchases', { params }),
  getById: (id) => api.get(`/purchases/${id}`),
  create: (data) => api.post('/purchases', data),
};

export const inventoryApi = {
  getBatches: (params) => api.get('/inventory/batches', { params }),
  getFefo: (medicineId) => api.get(`/inventory/fefo/${medicineId}`),
  getExpiringSoon: (days = 60) => api.get('/inventory/expiring-soon', { params: { days } }),
  getExpired: () => api.get('/inventory/expired'),
  adjustStock: (data) => api.post('/inventory/adjust', data),
  getAdjustments: (medicineId) => api.get('/inventory/adjustments', { params: { medicineId } }),
};

export const saleApi = {
  getSales: (params) => api.get('/sales', { params }),
  getRecent: (limit = 10) => api.get('/sales/recent', { params: { limit } }),
  getById: (id) => api.get(`/sales/${id}`),
  getByInvoice: (invoiceNumber) => api.get(`/sales/invoice/${invoiceNumber}`),
  create: (data) => api.post('/sales', data),
};

export const customerApi = {
  getAll: (search) => api.get('/customers', { params: { search } }),
  getById: (id) => api.get(`/customers/${id}`),
  getPurchases: (id) => api.get(`/customers/${id}/purchases`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`),
};

export const expenseApi = {
  getExpenses: (params) => api.get('/expenses', { params }),
  getById: (id) => api.get(`/expenses/${id}`),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
};

export const reportApi = {
  getSummary: (params) => api.get('/reports/summary', { params }),
  getExportSalesUrl: (startDate, endDate) => `/api/reports/export/sales?startDate=${startDate || ''}&endDate=${endDate || ''}`,
  getExportInventoryUrl: () => `/api/reports/export/inventory`,
  getExportPurchasesUrl: (startDate, endDate) => `/api/reports/export/purchases?startDate=${startDate || ''}&endDate=${endDate || ''}`,
};
