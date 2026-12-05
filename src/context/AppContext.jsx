import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { COMPANY_INFO } from "../constants";
import {
  fetchUsers,
  createUser as createUserApi,
  updateUserApi,
  deleteUserApi,
} from "../services/Userservice";
import {
  fetchCustomers,
  createCustomer as createCustomerApi,
  updateCustomer as updateCustomerApi,
  deleteCustomer as deleteCustomerApi,
} from "../services/customerService";
import {
  fetchProducts,
  createProduct as createProductApi,
  updateProduct as updateProductApi,
  deleteProduct as deleteProductApi,
} from "../services/productService";
import { fetchQuotations } from "../services/quotationService";
import { fetchInvoices } from "../services/invoiceService";
import { fetchPayments } from "../services/paymentService";
import { fetchCompanySettings } from "../services/companyService";
import { useAuth } from "./AuthContext";

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  // Customers — fetched from the backend (/api/customers/) instead of mock data
  const [customers, setCustomers] = useState([]);
  const [customersLoading, setCustomersLoading] = useState(true);
  const [customersError, setCustomersError] = useState(null);

  // Products — fetched from the backend (/api/products/) instead of mock data
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState(null);

  // Quotations — fetched from the backend (/api/quotations/) instead of mock data
  const [quotations, setQuotations] = useState([]);
  const [quotationsLoading, setQuotationsLoading] = useState(true);
  const [quotationsError, setQuotationsError] = useState(null);

  // Invoices — fetched from the backend (/api/invoices/) instead of mock data
  const [invoices, setInvoices] = useState([]);
  const [invoicesLoading, setInvoicesLoading] = useState(true);
  const [invoicesError, setInvoicesError] = useState(null);

  // Payments — fetched from the backend (/api/invoices/payments/) instead of mock data
  const [payments, setPayments] = useState([]);
  const [paymentsLoading, setPaymentsLoading] = useState(true);
  const [paymentsError, setPaymentsError] = useState(null);

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState(null);
  const [settings, setSettings] = useState(COMPANY_INFO);
  const [settingsLoading, setSettingsLoading] = useState(true);

  // Settings — fetched from the backend so the real uploaded logo (and other
  // company details) are available app-wide, not just on the Settings page.
  const loadSettings = useCallback(async () => {
    setSettingsLoading(true);
    try {
      const data = await fetchCompanySettings();
      setSettings((prev) => ({ ...prev, ...data }));
    } catch (err) {
      // Keep the local COMPANY_INFO fallback if the fetch fails, but don't
      // block the rest of the app on it.
      console.error("Failed to load company settings", err);
    } finally {
      setSettingsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return; // wait for session restore check to finish first
    if (isAuthenticated) {
      loadSettings();
    } else {
      setSettingsLoading(false);
    }
  }, [isAuthenticated, authLoading, loadSettings]);

  // Customers
  const loadCustomers = useCallback(async (params) => {
    setCustomersLoading(true);
    try {
      const data = await fetchCustomers(params);
      setCustomers(data);
      setCustomersError(null);
    } catch (err) {
      setCustomersError(err);
    } finally {
      setCustomersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return; // wait for session restore check to finish first
    if (isAuthenticated) {
      loadCustomers();
    } else {
      setCustomers([]);
      setCustomersLoading(false);
    }
  }, [isAuthenticated, authLoading, loadCustomers]);

  const addCustomer = useCallback(async (customer) => {
    const newCustomer = await createCustomerApi(customer);
    setCustomers((prev) => [newCustomer, ...prev]);
    return newCustomer;
  }, []);

  const updateCustomer = useCallback(async (id, updates) => {
    const updated = await updateCustomerApi(id, updates);
    setCustomers((prev) => prev.map((c) => (c.id === id ? updated : c)));
    return updated;
  }, []);

  const deleteCustomer = useCallback(async (id) => {
    await deleteCustomerApi(id);
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  }, []);

  // Products
  const loadProducts = useCallback(async (params) => {
    setProductsLoading(true);
    try {
      const data = await fetchProducts(params);
      setProducts(data);
      setProductsError(null);
    } catch (err) {
      setProductsError(err);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return; // wait for session restore check to finish first
    if (isAuthenticated) {
      loadProducts();
    } else {
      setProducts([]);
      setProductsLoading(false);
    }
  }, [isAuthenticated, authLoading, loadProducts]);

  const addProduct = useCallback(async (product) => {
    const newProduct = await createProductApi(product);
    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  }, []);

  const updateProduct = useCallback(async (id, updates) => {
    const updated = await updateProductApi(id, updates);
    setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
    return updated;
  }, []);

  const deleteProduct = useCallback(async (id) => {
    await deleteProductApi(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // Quotations
  // Fetches every quotation from the backend (not just one page), since this
  // list is used app-wide (e.g. CustomerProfile page) where the full set is needed.
  const loadQuotations = useCallback(async () => {
    setQuotationsLoading(true);
    try {
      const perPage = 100;
      let page = 1;
      let all = [];
      let total = Infinity;

      while (all.length < total && page <= 50) {
        const { results, count } = await fetchQuotations({ page, perPage });
        all = all.concat(results);
        total = count;
        if (results.length === 0) break;
        page += 1;
      }

      setQuotations(all);
      setQuotationsError(null);
    } catch (err) {
      setQuotationsError(err);
    } finally {
      setQuotationsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return; // wait for session restore check to finish first
    if (isAuthenticated) {
      loadQuotations();
    } else {
      setQuotations([]);
      setQuotationsLoading(false);
    }
  }, [isAuthenticated, authLoading, loadQuotations]);

  // Invoices
  // Fetches every invoice from the backend (not just one page), since this
  // list is used app-wide (e.g. Payments page) where the full set is needed.
  const loadInvoices = useCallback(async () => {
    setInvoicesLoading(true);
    try {
      const perPage = 100;
      let page = 1;
      let all = [];
      let total = Infinity;

      while (all.length < total && page <= 50) {
        const { results, count } = await fetchInvoices({ page, perPage });
        all = all.concat(results);
        total = count;
        if (results.length === 0) break;
        page += 1;
      }

      setInvoices(all);
      setInvoicesError(null);
    } catch (err) {
      setInvoicesError(err);
    } finally {
      setInvoicesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return; // wait for session restore check to finish first
    if (isAuthenticated) {
      loadInvoices();
    } else {
      setInvoices([]);
      setInvoicesLoading(false);
    }
  }, [isAuthenticated, authLoading, loadInvoices]);

  // Payments
  const loadPayments = useCallback(async () => {
    setPaymentsLoading(true);
    try {
      const data = await fetchPayments();
      setPayments(data);
      setPaymentsError(null);
    } catch (err) {
      setPaymentsError(err);
    } finally {
      setPaymentsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return; // wait for session restore check to finish first
    if (isAuthenticated) {
      loadPayments();
    } else {
      setPayments([]);
      setPaymentsLoading(false);
    }
  }, [isAuthenticated, authLoading, loadPayments]);

  // Settings
  const updateSettings = useCallback((updates) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  }, []);

  // Users — fetched from the backend (/api/users/accounts/) instead of mock data
  const loadUsers = useCallback(async (params) => {
    setUsersLoading(true);
    try {
      const data = await fetchUsers(params);
      setUsers(data);
      setUsersError(null);
    } catch (err) {
      setUsersError(err);
    } finally {
      setUsersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return; // wait for session restore check to finish first
    if (isAuthenticated) {
      loadUsers();
    } else {
      setUsers([]);
      setUsersLoading(false);
    }
  }, [isAuthenticated, authLoading, loadUsers]);

  const addUser = useCallback(async (user) => {
    const newU = await createUserApi(user);
    setUsers((prev) => [newU, ...prev]);
    return newU;
  }, []);

  const updateUser = useCallback(async (id, updates) => {
    const updated = await updateUserApi(id, updates);
    setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
    return updated;
  }, []);

  const deleteUser = useCallback(async (id) => {
    await deleteUserApi(id);
    setUsers((prev) => prev.filter((u) => u.id !== id));
  }, []);

  return (
    <AppContext.Provider
      value={{
        customers,
        customersLoading,
        customersError,
        loadCustomers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        products,
        productsLoading,
        productsError,
        loadProducts,
        addProduct,
        updateProduct,
        deleteProduct,
        quotations,
        quotationsLoading,
        quotationsError,
        loadQuotations,
        invoices,
        invoicesLoading,
        invoicesError,
        loadInvoices,
        payments,
        paymentsLoading,
        paymentsError,
        loadPayments,
        users,
        usersLoading,
        usersError,
        loadUsers,
        addUser,
        updateUser,
        deleteUser,
        settings,
        settingsLoading,
        loadSettings,
        updateSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};
