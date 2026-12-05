import api from "./api";

// GET /api/users/company-settings/current/
export const fetchCompanySettings = async () => {
  const { data } = await api.get("/users/company-settings/current/");
  return data;
};
