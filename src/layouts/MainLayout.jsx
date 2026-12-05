import { Suspense } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import Sidebar from '../components/sidebar/Sidebar';
import Navbar from '../components/navbar/Navbar';
import { PageLoader } from '../components/common/Loader';
import { pageTransition } from '../animations/variants';

const TITLES = {
  '/': 'Dashboard',
  '/customers': 'Customers',
  '/products': 'Products / Services',
  '/quotations': 'Quotations',
  '/quotations/create': 'Create Quotation',
  '/invoices': 'Invoices',
  '/invoices/create': 'Create Invoice',
  '/payments': 'Payments',
  '/reports': 'Reports',
  '/settings': 'Settings',
  '/users': 'Users',
  '/profile': 'My Profile',
};

const getTitle = (pathname) => {
  if (TITLES[pathname]) return TITLES[pathname];
  if (pathname.includes('/quotations/') && pathname.includes('/preview')) return 'Quotation Preview';
  if (pathname.includes('/quotations/') && pathname.includes('/edit')) return 'Edit Quotation';
  if (pathname.includes('/invoices/') && pathname.includes('/preview')) return 'Invoice Preview';
  if (pathname.includes('/invoices/') && pathname.includes('/edit')) return 'Edit Invoice';
  if (pathname.startsWith('/customers/')) return 'Customer Profile';
  return 'InvoiceQ';
};

const MainLayout = ({ children }) => {
  const location = useLocation();
  const title = getTitle(location.pathname);

  return (
    <div className="flex h-screen bg-surface overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar title={title} />
        <main className="flex-1 overflow-y-auto">
          <Suspense fallback={<PageLoader />}>
            <motion.div
              key={location.pathname}
              {...pageTransition}
              className="p-5 lg:p-6 min-h-full"
            >
              {children}
            </motion.div>
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
