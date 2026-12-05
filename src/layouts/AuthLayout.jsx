import { motion } from 'framer-motion';
import { FiCheck } from 'react-icons/fi';

const FEATURES = [
  'Professional Quotations & Invoices',
  'GST-ready tax calculations',
  'Customer & Product management',
  'Revenue reports & analytics',
  'Multi-user access control',
];

const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="hidden lg:flex flex-col justify-between w-[46%] bg-gradient-primary p-10 relative overflow-hidden"
      >
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white/5" />
          <div className="absolute bottom-20 -left-20 w-60 h-60 rounded-full bg-white/5" />
          <div className="absolute top-1/2 right-10 w-40 h-40 rounded-full bg-white/5" />
        </div>

        {/* Logo */}
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <span className="text-white font-bold text-sm">IQ</span>
            </div>
            <div>
              <p className="text-white font-bold text-lg leading-tight">InvoiceQ</p>
              <p className="text-white/60 text-xs">Invoice & Quotation Management</p>
            </div>
          </div>
        </div>

        {/* Hero */}
        <div className="relative">
          <h2 className="text-3xl font-bold text-white leading-snug mb-4">
            Manage your business<br />
            <span className="text-white/80">finances with ease</span>
          </h2>
          <p className="text-white/70 text-sm leading-relaxed mb-8 max-w-sm">
            Create professional invoices and quotations, track payments, and grow your business — all in one place.
          </p>

          <div className="space-y-3">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.08 }}
                className="flex items-center gap-3"
              >
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <FiCheck size={11} className="text-white" />
                </div>
                <span className="text-white/80 text-sm">{f}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="text-white/40 text-xs relative">
          &copy; {new Date().getFullYear()} InvoiceQ. All rights reserved.
        </p>
      </motion.div>

      {/* Right panel */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="flex-1 flex items-center justify-center bg-surface p-6"
      >
        {children}
      </motion.div>
    </div>
  );
};

export default AuthLayout;
