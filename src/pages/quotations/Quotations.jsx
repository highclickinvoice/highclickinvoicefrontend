import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { FiPlus, FiEye, FiEdit2, FiTrash2, FiFileText } from "react-icons/fi";
import { useApp } from "../../context/AppContext";
import { formatCurrency, formatDate } from "../../utils/formatters";
import { filterSearch, paginate } from "../../utils/helpers";
import { QUOTATION_STATUS } from "../../constants";
import {
  fetchQuotations,
  deleteQuotation,
} from "../../services/quotationService";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Badge from "../../components/common/Badge";
import SearchBox from "../../components/common/SearchBox";
import Select from "../../components/common/Select"; // ← Added this import
import Pagination from "../../components/common/Pagination";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import EmptyState from "../../components/common/EmptyState";

const STATUS_FILTERS = ["All", ...Object.values(QUOTATION_STATUS)];

const Quotations = () => {
  const navigate = useNavigate();
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const loadQuotations = async () => {
      setLoading(true);
      try {
        const data = await fetchQuotations({
          search,
          status: statusFilter !== "All" ? statusFilter : "",
          page,
          perPage,
        });
        setQuotations(data.results || []);
      } catch (error) {
        console.error(error);
        toast.error("Failed to load quotations");
      } finally {
        setLoading(false);
      }
    };

    loadQuotations();
  }, [search, statusFilter, page, perPage]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteQuotation(deleteId);
      toast.success("Quotation deleted successfully");
      setDeleteId(null);
      // Refresh
      const data = await fetchQuotations({
        search,
        status: statusFilter !== "All" ? statusFilter : "",
        page,
        perPage,
      });
      setQuotations(data.results || []);
    } catch (error) {
      toast.error("Failed to delete quotation");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quotations</h1>
          <p className="text-gray-500">Manage your quotations</p>
        </div>
        <Button
          onClick={() => navigate("/quotations/create")}
          icon={<FiPlus size={18} />}
        >
          New Quotation
        </Button>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <SearchBox
            value={search}
            onChange={setSearch}
            placeholder="Search quotations..."
          />
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            options={STATUS_FILTERS.map((s) => ({ value: s, label: s }))}
            className="w-full sm:w-48"
          />
        </div>

        {loading ? (
          <div className="py-12 text-center">Loading quotations...</div>
        ) : quotations.length === 0 ? (
          <EmptyState
            icon={FiFileText}
            title="No quotations found"
            description="Create your first quotation to get started."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                      Quotation No
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                      Customer
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                      Date
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">
                      Valid Until
                    </th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">
                      Amount
                    </th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">
                      Status
                    </th>
                    <th className="px-4 py-3 w-24"></th>
                  </tr>
                </thead>
                <tbody>
                  {quotations.map((q, i) => (
                    <motion.tr
                      key={q.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.04 }}
                      className="border-b border-border/60 hover:bg-hover transition-colors"
                    >
                      <td className="px-4 py-3">
                        <button
                          onClick={() =>
                            navigate(`/quotations/${q.id}/preview`)
                          }
                          className="text-primary-600 font-medium hover:underline"
                        >
                          {q.quotationNo || q.quotation_no}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {q.customerName}
                      </td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                        {formatDate(q.quotationDate || q.quotation_date)}
                      </td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                        {formatDate(q.validUntil || q.valid_until)}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap text-right">
                        {formatCurrency(q.grandTotal || q.grand_total)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge status={q.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() =>
                              navigate(`/quotations/${q.id}/preview`)
                            }
                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="Preview"
                          >
                            <FiEye size={14} />
                          </button>
                          <button
                            onClick={() => navigate(`/quotations/${q.id}/edit`)}
                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <FiEdit2 size={14} />
                          </button>
                          <button
                            onClick={() => setDeleteId(q.id)}
                            className="p-1.5 text-gray-400 hover:text-danger hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={page}
              totalPages={Math.ceil(quotations.length / perPage)}
              perPage={perPage}
              totalItems={quotations.length}
              onPageChange={setPage}
              onPerPageChange={(v) => {
                setPerPage(v);
                setPage(1);
              }}
            />
          </>
        )}
      </Card>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Quotation"
        message="Are you sure you want to delete this quotation? This action cannot be undone."
      />
    </div>
  );
};

export default Quotations;
