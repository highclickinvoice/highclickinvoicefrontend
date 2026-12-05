import api from "./api";

// GET /api/invoices/?search=&status=&page=&perPage=&ordering=
export const fetchInvoices = async ({
  search = "",
  status = "",
  page = 1,
  perPage = 10,
  ordering = "",
} = {}) => {
  const params = { page, perPage };
  if (search) params.search = search;
  if (status && status !== "All") params.status = status;
  if (ordering) params.ordering = ordering;

  const { data } = await api.get("/invoices/", { params });
  // DRF PageNumberPagination shape: { count, next, previous, results }
  return {
    results: data.results ?? [],
    count: data.count ?? 0,
  };
};

// GET /api/invoices/:id/
export const fetchInvoice = async (id) => {
  const { data } = await api.get(`/invoices/${id}/`);
  return data;
};

// GET /api/invoices/:id/preview/
export const previewInvoice = async (id) => {
  const { data } = await api.get(`/invoices/${id}/preview/`);
  return data;
};

// POST /api/invoices/
export const createInvoice = async (payload) => {
  const { data } = await api.post("/invoices/", payload);
  return data;
};

// PUT /api/invoices/:id/
export const updateInvoice = async (id, payload) => {
  const { data } = await api.put(`/invoices/${id}/`, payload);
  return data;
};

// DELETE /api/invoices/:id/
export const deleteInvoice = async (id) => {
  await api.delete(`/invoices/${id}/`);
};

// POST /api/invoices/:id/save-draft/
export const saveDraftInvoice = async (id) => {
  const { data } = await api.post(`/invoices/${id}/save-draft/`);
  return data;
};

// POST /api/invoices/:id/generate/
export const generateInvoice = async (id) => {
  const { data } = await api.post(`/invoices/${id}/generate/`);
  return data;
};

// POST /api/invoices/:id/record-payment/
export const recordInvoicePayment = async (id, payload) => {
  const { data } = await api.post(`/invoices/${id}/record-payment/`, payload);
  return data; // { payment, invoice }
};

// Builds the payload the backend InvoiceSerializer expects from form data.
export const toInvoicePayload = (formData, status) => ({
  customerId: formData.customerId || null,
  invoiceDate: formData.invoiceDate,
  dueDate: formData.dueDate || null,
  paymentTerms: formData.paymentTerms || "",
  status,
  customerName: formData.customerName,
  customerEmail: formData.customerEmail || "",
  customerPhone: formData.customerPhone || "",
  customerAddress: formData.customerAddress || "",
  customerGstin: formData.customerGstin || "",
  items: (formData.items || []).map((item) => ({
    productId: item.productId || null,
    name: item.name,
    description: item.description || "",
    quantity: Number(item.quantity) || 0,
    rate: Number(item.rate) || 0,
    gstRate: Number(item.gstRate) || 0,
    discount: Number(item.discount) || 0,
  })),
  discount: Number(formData.discount) || 0,
  clientBrand: formData.clientBrand || "",
  projectScope: formData.projectScope || "",
  volumeAngles: formData.volumeAngles || "",
  durationCrew: formData.durationCrew || "",
  notes: formData.notes || "",
  terms: formData.terms || "",
});
