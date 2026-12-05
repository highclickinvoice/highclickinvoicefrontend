import api from "./api";

// GET /api/customers/  (not paginated on the backend)
export const fetchCustomers = async ({ search = "" } = {}) => {
  const params = {};
  if (search) params.search = search;
  const { data } = await api.get("/customers/", { params });
  return Array.isArray(data) ? data : (data.results ?? []);
};

// GET /api/customers/:id/
export const fetchCustomer = async (id) => {
  const { data } = await api.get(`/customers/${id}/`);
  return data;
};

// POST /api/customers/
// Only sends fields the backend's CustomerSerializer actually accepts.
// Note: `pan` and `country` are collected in the form but are not part of
// the backend Customer model yet, so they aren't persisted server-side.
export const createCustomer = async (payload) => {
  const { data } = await api.post("/customers/", {
    name: payload.name,
    email: payload.email || "",
    phone: payload.phone || "",
    address: payload.address || "",
    city: payload.city || "",
    state: payload.state || "",
    pincode: payload.pincode || "",
    gstin: payload.gstin || "",
  });
  return data;
};

// PATCH /api/customers/:id/
export const updateCustomer = async (id, payload) => {
  const body = {};
  if (payload.name !== undefined) body.name = payload.name;
  if (payload.email !== undefined) body.email = payload.email;
  if (payload.phone !== undefined) body.phone = payload.phone;
  if (payload.address !== undefined) body.address = payload.address;
  if (payload.city !== undefined) body.city = payload.city;
  if (payload.state !== undefined) body.state = payload.state;
  if (payload.pincode !== undefined) body.pincode = payload.pincode;
  if (payload.gstin !== undefined) body.gstin = payload.gstin;

  const { data } = await api.patch(`/customers/${id}/`, body);
  return data;
};

// DELETE /api/customers/:id/
export const deleteCustomer = async (id) => {
  await api.delete(`/customers/${id}/`);
};
