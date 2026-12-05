import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AppProvider } from './context/AppContext';
import ProtectedRoute from './routes/ProtectedRoute';
import { PageLoader } from './components/common/Loader';

// Lazy-loaded pages
const Login = lazy(() => import('./pages/auth/Login'));
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const Customers = lazy(() => import('./pages/customers/Customers'));
const CustomerProfile = lazy(() => import('./pages/customers/CustomerProfile'));
const Products = lazy(() => import('./pages/products/Products'));
const Quotations = lazy(() => import('./pages/quotations/Quotations'));
const CreateQuotation = lazy(() => import('./pages/quotations/CreateQuotation'));
const QuotationPreview = lazy(() => import('./pages/quotations/QuotationPreview'));
const Invoices = lazy(() => import('./pages/invoices/Invoices'));
const CreateInvoice = lazy(() => import('./pages/invoices/CreateInvoice'));
const InvoicePreview = lazy(() => import('./pages/invoices/InvoicePreview'));
const Payments = lazy(() => import('./pages/payments/Payments'));
const Reports = lazy(() => import('./pages/reports/Reports'));
const Settings = lazy(() => import('./pages/settings/Settings'));
const Users = lazy(() => import('./pages/users/Users'));
const Profile = lazy(() => import('./pages/profile/Profile'));

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppProvider>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public */}
                <Route path="/login" element={<Login />} />

                {/* Protected */}
                <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/customers" element={<ProtectedRoute><Customers /></ProtectedRoute>} />
                <Route path="/customers/:id" element={<ProtectedRoute><CustomerProfile /></ProtectedRoute>} />
                <Route path="/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
                <Route path="/quotations" element={<ProtectedRoute><Quotations /></ProtectedRoute>} />
                <Route path="/quotations/create" element={<ProtectedRoute><CreateQuotation /></ProtectedRoute>} />
                <Route path="/quotations/:id/edit" element={<ProtectedRoute><CreateQuotation /></ProtectedRoute>} />
                <Route path="/quotations/:id/preview" element={<ProtectedRoute><QuotationPreview /></ProtectedRoute>} />
                <Route path="/invoices" element={<ProtectedRoute><Invoices /></ProtectedRoute>} />
                <Route path="/invoices/create" element={<ProtectedRoute><CreateInvoice /></ProtectedRoute>} />
                <Route path="/invoices/:id/edit" element={<ProtectedRoute><CreateInvoice /></ProtectedRoute>} />
                <Route path="/invoices/:id/preview" element={<ProtectedRoute><InvoicePreview /></ProtectedRoute>} />
                <Route path="/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />
                <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                <Route path="/users" element={<ProtectedRoute><Users /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>

            <Toaster
              position="top-right"
              gutter={8}
              toastOptions={{
                duration: 3500,
                style: {
                  background: '#fff',
                  color: '#111827',
                  borderRadius: '12px',
                  border: '1px solid #ECECF5',
                  boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                },
                success: {
                  iconTheme: { primary: '#10B981', secondary: '#fff' },
                },
                error: {
                  iconTheme: { primary: '#EF4444', secondary: '#fff' },
                },
              }}
            />
          </AppProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
