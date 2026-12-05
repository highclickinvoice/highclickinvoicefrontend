import api from "./api";

const reportService = {
  getDashboard: () => api.get("/reports/dashboard/"),
  getRevenue: (params = {}) => api.get("/reports/revenue/", { params }),
  getCustomerWise: () => api.get("/reports/customer-wise/"),
  getInvoiceStats: () => api.get("/reports/invoice-stats/"),
  getQuotationStats: () => api.get("/reports/quotation-stats/"),
};

export default reportService;
