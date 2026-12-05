import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiEdit2, FiMail, FiPhone, FiMapPin, FiFileText, FiCreditCard } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';

const CustomerProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customers, quotations, invoices } = useApp();

  const customer = customers.find((c) => String(c.id) === id);
  if (!customer) {
    return (
      <EmptyState
        title="Customer not found"
        description="This customer does not exist or has been deleted."
        action={() => navigate('/customers')}
        actionLabel="Back to Customers"
      />
    );
  }

  const customerQuotations = quotations.filter((q) => String(q.customerId) === id);
  const customerInvoices = invoices.filter((inv) => String(inv.customerId) === id);

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" onClick={() => navigate('/customers')} icon={<FiArrowLeft size={15} />} size="sm">
          Back
        </Button>
        <div className="flex-1" />
        <Button variant="secondary" icon={<FiEdit2 size={13} />} size="sm">
          Edit Customer
        </Button>
      </div>

      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card>
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
              {customer.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold text-gray-900">{customer.name}</h2>
              <div className="flex flex-wrap gap-4 mt-2">
                {customer.email && (
                  <span className="flex items-center gap-1.5 text-sm text-gray-500">
                    <FiMail size={13} />
                    {customer.email}
                  </span>
                )}
                {customer.phone && (
                  <span className="flex items-center gap-1.5 text-sm text-gray-500">
                    <FiPhone size={13} />
                    {customer.phone}
                  </span>
                )}
                {customer.city && (
                  <span className="flex items-center gap-1.5 text-sm text-gray-500">
                    <FiMapPin size={13} />
                    {[customer.city, customer.state].filter(Boolean).join(', ')}
                  </span>
                )}
              </div>
              {customer.gstin && (
                <p className="text-xs text-gray-400 mt-2 font-mono">GSTIN: {customer.gstin}</p>
              )}
            </div>

            {/* Stats */}
            <div className="flex gap-6 flex-shrink-0">
              {[
                { label: 'Quotations', value: customerQuotations.length, color: 'text-primary-600' },
                { label: 'Invoices', value: customerInvoices.length, color: 'text-secondary-400' },
                { label: 'Revenue', value: formatCurrency(customer.totalRevenue || 0), color: 'text-success' },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-gray-400">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {customer.address && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Address</p>
              <p className="text-sm text-gray-600">
                {[customer.address, customer.city, customer.state, customer.pincode, customer.country].filter(Boolean).join(', ')}
              </p>
            </div>
          )}
        </Card>
      </motion.div>

      {/* Quotations */}
      <Card className="!p-0 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <FiFileText size={16} className="text-primary-500" />
            Quotations
          </h3>
          <Button size="sm" variant="secondary" onClick={() => navigate('/quotations/create')}>+ New</Button>
        </div>
        {customerQuotations.length === 0 ? (
          <EmptyState title="No quotations yet" description="Create a quotation for this customer." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['No.', 'Date', 'Valid Until', 'Amount', 'Status', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {customerQuotations.map((q) => (
                  <tr
                    key={q.id}
                    onClick={() => navigate(`/quotations/${q.id}/preview`)}
                    className="border-b border-border/50 hover:bg-hover transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3 text-primary-600 font-medium">{q.quotationNo}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(q.date)}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(q.validUntil)}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{formatCurrency(q.grandTotal)}</td>
                    <td className="px-4 py-3"><Badge status={q.status} /></td>
                    <td className="px-4 py-3 text-xs text-primary-500">View</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Invoices */}
      <Card className="!p-0 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <FiCreditCard size={16} className="text-primary-500" />
            Invoices
          </h3>
          <Button size="sm" variant="secondary" onClick={() => navigate('/invoices/create')}>+ New</Button>
        </div>
        {customerInvoices.length === 0 ? (
          <EmptyState title="No invoices yet" description="Create an invoice for this customer." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['No.', 'Date', 'Due Date', 'Amount', 'Balance', 'Status'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {customerInvoices.map((inv) => (
                  <tr
                    key={inv.id}
                    onClick={() => navigate(`/invoices/${inv.id}/preview`)}
                    className="border-b border-border/50 hover:bg-hover transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3 text-primary-600 font-medium">{inv.invoiceNo}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(inv.invoiceDate)}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(inv.dueDate)}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{formatCurrency(inv.grandTotal)}</td>
                    <td className="px-4 py-3 font-medium text-danger">{formatCurrency(inv.balance)}</td>
                    <td className="px-4 py-3"><Badge status={inv.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default CustomerProfile;
