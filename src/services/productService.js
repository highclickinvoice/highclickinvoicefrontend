import api from "./api";

// GET /api/products/  (not paginated on the backend)
export const fetchProducts = async ({ search = "" } = {}) => {
  const params = {};
  if (search) params.search = search;
  const { data } = await api.get("/products/", { params });
  return Array.isArray(data) ? data : (data.results ?? []);
};

// GET /api/products/:id/
export const fetchProduct = async (id) => {
  const { data } = await api.get(`/products/${id}/`);
  return data;
};

// POST /api/products/
// Only sends fields the backend's ProductSerializer actually accepts.
// Note: `hsnCode`, `unit` and `category` are collected in the form but are
// not part of the backend Product model yet, so they aren't persisted
// server-side (they're silently dropped by DRF, no error is thrown).
export const createProduct = async (payload) => {
  const { data } = await api.post("/products/", {
    name: payload.name,
    description: payload.description || "",
    rate: Number(payload.rate) || 0,
    gstRate: Number(payload.gstRate) || 0,
  });
  return data;
};

// PATCH /api/products/:id/
export const updateProduct = async (id, payload) => {
  const body = {};
  if (payload.name !== undefined) body.name = payload.name;
  if (payload.description !== undefined) body.description = payload.description;
  if (payload.rate !== undefined) body.rate = Number(payload.rate) || 0;
  if (payload.gstRate !== undefined)
    body.gstRate = Number(payload.gstRate) || 0;

  const { data } = await api.patch(`/products/${id}/`, body);
  return data;
};

// DELETE /api/products/:id/
export const deleteProduct = async (id) => {
  await api.delete(`/products/${id}/`);
};
