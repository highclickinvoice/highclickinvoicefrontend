import logo from "../assets/images/Board.png";
export const APP_NAME = "InvoiceQ";
export const APP_VERSION = "1.0.0";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export const AUTH_TOKEN_KEY = "iq_auth_token";
export const USER_KEY = "iq_user";

export const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes

export const QUOTATION_STATUS = {
  DRAFT: "Draft",
  SENT: "Sent",
  ACCEPTED: "Accepted",
  EXPIRED: "Expired",
  CANCELLED: "Cancelled",
};

export const INVOICE_STATUS = {
  DRAFT: "Draft",
  SENT: "Sent",
  PAID: "Paid",
  PARTIAL: "Partial",
  OVERDUE: "Overdue",
  CANCELLED: "Cancelled",
};

export const PAYMENT_STATUS = {
  PENDING: "Pending",
  PAID: "Paid",
  PARTIAL: "Partial",
  OVERDUE: "Overdue",
};

export const GST_RATES = [0, 5, 12, 18, 28];

export const PAYMENT_TERMS = [
  { value: "immediate", label: "Immediate" },
  { value: "net7", label: "Net 7 Days" },
  { value: "net15", label: "Net 15 Days" },
  { value: "net30", label: "Net 30 Days" },
  { value: "net45", label: "Net 45 Days" },
  { value: "net60", label: "Net 60 Days" },
  { value: "custom", label: "Custom" },
];

export const CURRENCY = {
  code: "INR",
  symbol: "₹",
  locale: "en-IN",
};

export const COMPANY_INFO = {
  logo,
  name: "High Click Studio",
  tagline: "The Photography Company",
  address:
    "44, 1st Floor, Krishnashree Enclave, 1st Main Rd, Gandhi Nagar, Adyar, Chennai, Tamil Nadu, India - 600020",
  gstin: "33BJEPA7383Q12T",
  pan: "BJEPA7383Q",
  email: "highclickphotographe@gmail.com",
  phone: "+91 80727 24174",
  quotationPrefix: "HCS",
  invoicePrefix: "INV",
  bankName: "HDFC Bank",
  accountNumber: "1234567890",
  ifscCode: "HDFC0001234",
  accountType: "Current",
  terms:
    "Payment is due within the specified payment terms. Late payments may incur additional charges.",
};

export const PAGINATION_OPTIONS = [10, 25, 50, 100];

export const ROUTES = {
  LOGIN: "/login",
  DASHBOARD: "/",
  CUSTOMERS: "/customers",
  CUSTOMER_PROFILE: "/customers/:id",
  PRODUCTS: "/products",
  QUOTATIONS: "/quotations",
  QUOTATION_CREATE: "/quotations/create",
  QUOTATION_EDIT: "/quotations/:id/edit",
  QUOTATION_PREVIEW: "/quotations/:id/preview",
  INVOICES: "/invoices",
  INVOICE_CREATE: "/invoices/create",
  INVOICE_EDIT: "/invoices/:id/edit",
  INVOICE_PREVIEW: "/invoices/:id/preview",
  PAYMENTS: "/payments",
  REPORTS: "/reports",
  SETTINGS: "/settings",
  USERS: "/users",
  PROFILE: "/profile",
};
