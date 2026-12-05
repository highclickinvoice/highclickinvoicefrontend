import api from "./api";

// GET /api/users/accounts/  (admin only)
export const fetchUsers = async ({ search = "" } = {}) => {
  const params = {};
  if (search) params.search = search;
  const { data } = await api.get("/users/accounts/", { params });
  return Array.isArray(data) ? data : (data.results ?? []);
};

// POST /api/users/accounts/
export const createUser = async (payload) => {
  const { data } = await api.post("/users/accounts/", {
    name: payload.name,
    email: payload.email,
    role: payload.role,
    password: payload.password,
  });
  return data;
};

// PATCH /api/users/accounts/:id/
export const updateUserApi = async (id, payload) => {
  const body = {};
  if (payload.name !== undefined) body.name = payload.name;
  if (payload.email !== undefined) body.email = payload.email;
  if (payload.role !== undefined) body.role = payload.role;
  if (payload.password) body.password = payload.password;
  if (payload.status !== undefined) body.isActive = payload.status === "Active";

  const { data } = await api.patch(`/users/accounts/${id}/`, body);
  return data;
};

// DELETE /api/users/accounts/:id/
export const deleteUserApi = async (id) => {
  await api.delete(`/users/accounts/${id}/`);
};
