import api from "./api";

// GET /api/quotations/
export const fetchQuotations = async ({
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

  const { data } = await api.get("/quotations/", { params });
  return {
    results: data.results ?? [],
    count: data.count ?? 0,
  };
};

// GET /api/quotations/:id/
export const fetchQuotation = async (id) => {
  const { data } = await api.get(`/quotations/${id}/`);
  return data;
};

// GET /api/quotations/:id/preview/
export const previewQuotation = async (id) => {
  const { data } = await api.get(`/quotations/${id}/preview/`);
  return data;
};

// POST /api/quotations/
export const createQuotation = async (payload) => {
  const { data } = await api.post("/quotations/", payload);
  return data;
};

// PUT /api/quotations/:id/
export const updateQuotation = async (id, payload) => {
  const { data } = await api.put(`/quotations/${id}/`, payload);
  return data;
};

// DELETE /api/quotations/:id/
export const deleteQuotation = async (id) => {
  await api.delete(`/quotations/${id}/`);
};

// POST /api/quotations/:id/send/
export const sendQuotation = async (id) => {
  const { data } = await api.post(`/quotations/${id}/send/`);
  return data;
};

// POST /api/quotations/:id/accept/
export const acceptQuotation = async (id) => {
  const { data } = await api.post(`/quotations/${id}/accept/`);
  return data;
};

// POST /api/quotations/:id/cancel/
export const cancelQuotation = async (id) => {
  const { data } = await api.post(`/quotations/${id}/cancel/`);
  return data;
};

// Helper to convert form data to backend payload
export const toQuotationPayload = (formData, status) => ({
  customerId: formData.customerId || null,
  quotationDate: formData.quotationDate || formData.date,
  validUntil: formData.validUntil || null,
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
