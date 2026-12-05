import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiPlus, FiEye, FiEdit2, FiTrash2, FiCreditCard } from 'react-icons/fi';
import { fetchInvoices, deleteInvoice as deleteInvoiceApi } from '../../services/invoiceService';
import { getApiErrorMessage } from '../../utils/apiError';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { debounce } from '../../utils/helpers';
import { INVOICE_STATUS } from '../../constants';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import SearchBox from '../../components/common/SearchBox';
import Pagination from '../../components/common/Pagination';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';

const STATUS_FILTERS = ['All', ...Object.values(INVOICE_STATUS)];

const Invoices = () => {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSetSearch = useMemo(
    () => debounce((value) => { setSearch(value); setPage(1); }, 400),
    []
  );

  const handleSearchChange = (value) => {
    setSearchInput(value);
    debouncedSetSearch(value);
  };

  const loadInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const { results, count: total } = await fetchInvoices({
        search,
        status: statusFilter,
        page,
        perPage,
      });
      setInvoices(results);
      setCount(total);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to load invoices.'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page, perPage]);

  useEffect(() => {
    loadInvoices();
  }, [loadInvoices]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteInvoiceApi(deleteId);
      toast.success('Invoice deleted');
      setDeleteId(null);
      // If we deleted the last item on this page, step back a page
      if (invoices.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        loadInvoices();
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to delete invoice.'));
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(count / perPage));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Invoices</h2>
          <p className="text-sm text-gray-400 mt-0.5">{count} total</p>
        </div>
        <Button onClick={() => navigate('/invoices/create')} icon={<FiPlus size={15} />}>
          Create Invoice
        </Button>
      </div>

      <Card className="!p-0 overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 px-5 py-4 border-b border-border flex-wrap">
          <SearchBox value={searchInput} onChange={handleSearchChange} placeholder="Search invoices..." className="w-full sm:w-64" />
          <div className="flex items-center gap-1.5 flex-wrap">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                onClick={() => { setStatusFilter(s); setPage(1); }}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  statusFilter === s
                    ? 'bg-primary-500 text-white'
                    : 'bg-surface text-gray-500 border border-border hover:border-primary-200 hover:text-primary-600'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400 sm:ml-auto">{count} results</p>
        </div>

        {loading ? (
          <div className="py-16">
            <Loader label="Loading invoices..." />
          </div>
        ) : invoices.length === 0 ? (
          <EmptyState
            icon={<FiCreditCard />}
            title="No invoices found"
            description={search || statusFilter !== 'All' ? 'Try different filters.' : 'Create your first invoice.'}
            action={() => navigate('/invoices/create')}
            actionLabel="Create Invoice"
            actionIcon={<FiPlus size={13} />}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {['Invoice No', 'Customer', 'Date', 'Due Date', 'Amount', 'Balance', 'Status', 'Actions'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv, i) => (
                    <motion.tr
                      key={inv.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.04 }}
                      className="border-b border-border/60 hover:bg-hover transition-colors"
                    >
                      <td className="px-4 py-3">
                        <button onClick={() => navigate(`/invoices/${inv.id}/preview`)} className="text-primary-600 font-medium hover:underline">
                          {inv.invoiceNo}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-gray-700">{inv.customerName}</td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{formatDate(inv.invoiceDate)}</td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{formatDate(inv.dueDate)}</td>
                      <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">{formatCurrency(inv.grandTotal)}</td>
                      <td className={`px-4 py-3 font-medium whitespace-nowrap ${inv.balance > 0 ? 'text-danger' : 'text-success'}`}>
                        {formatCurrency(inv.balance)}
                      </td>
                      <td className="px-4 py-3"><Badge status={inv.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => navigate(`/invoices/${inv.id}/preview`)} className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Preview"><FiEye size={14} /></button>
                          <button onClick={() => navigate(`/invoices/${inv.id}/edit`)} className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Edit"><FiEdit2 size={14} /></button>
                          <button onClick={() => setDeleteId(inv.id)} className="p-1.5 text-gray-400 hover:text-danger hover:bg-red-50 rounded-lg transition-colors" title="Delete"><FiTrash2 size={14} /></button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} totalPages={totalPages} perPage={perPage} totalItems={count} onPageChange={setPage} onPerPageChange={(v) => { setPerPage(v); setPage(1); }} />
          </>
        )}
      </Card>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} title="Delete Invoice" message="Are you sure you want to delete this invoice?" />
    </div>
  );
};

export default Invoices;
