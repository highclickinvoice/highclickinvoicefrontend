import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { FiPlus, FiEdit2, FiTrash2, FiUsers, FiEye } from "react-icons/fi";
import { useApp } from "../../context/AppContext";
import { formatCurrency } from "../../utils/formatters";
import { filterSearch, paginate } from "../../utils/helpers";
import { getApiErrorMessage } from "../../utils/apiError";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Badge from "../../components/common/Badge";
import SearchBox from "../../components/common/SearchBox";
import Pagination from "../../components/common/Pagination";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import CustomerForm from "./CustomerForm";

const Customers = () => {
  const {
    customers,
    customersLoading,
    addCustomer,
    updateCustomer,
    deleteCustomer,
  } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [formOpen, setFormOpen] = useState(false);
  const [editCustomer, setEditCustomer] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(
    () =>
      filterSearch(customers, search, [
        "name",
        "email",
        "phone",
        "city",
        "gstin",
      ]),
    [customers, search],
  );

  const paginated = useMemo(
    () => paginate(filtered, page, perPage),
    [filtered, page, perPage],
  );

  const handleAdd = async (data) => {
    try {
      await addCustomer(data);
      toast.success("Customer added successfully");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to add customer."));
    }
  };

  const handleEdit = async (data) => {
    try {
      await updateCustomer(editCustomer.id, data);
      toast.success("Customer updated successfully");
      setEditCustomer(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update customer."));
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteCustomer(deleteId);
      toast.success("Customer deleted");
      setDeleteId(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete customer."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Customers</h2>
          <p className="text-sm text-gray-400 mt-0.5">
            {customers.length} total customers
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)} icon={<FiPlus size={15} />}>
          Add Customer
        </Button>
      </div>

      {/* Table Card */}
      <Card className="!p-0 overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 px-5 py-4 border-b border-border">
          <SearchBox
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search customers..."
            className="w-full sm:w-72"
          />
          <p className="text-xs text-gray-400 sm:ml-auto">
            {filtered.length} results
          </p>
        </div>

        {customersLoading ? (
          <div className="py-16">
            <Loader label="Loading customers..." />
          </div>
        ) : paginated.length === 0 ? (
          <EmptyState
            icon={<FiUsers />}
            title="No customers found"
            description={
              search
                ? "Try a different search term."
                : "Add your first customer to get started."
            }
            action={!search ? () => setFormOpen(true) : undefined}
            actionLabel="Add Customer"
            actionIcon={<FiPlus size={13} />}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {[
                      "Customer",
                      "Contact",
                      "City / State",
                      "GSTIN",
                      "Revenue",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((c, i) => (
                    <motion.tr
                      key={c.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.04 }}
                      className="border-b border-border/60 hover:bg-hover transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-light flex items-center justify-center text-primary-600 font-bold text-sm flex-shrink-0">
                            {c.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {c.name}
                            </p>
                            <p className="text-xs text-gray-400">
                              {c.email || "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                        {c.phone || "—"}
                      </td>
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                        {[c.city, c.state].filter(Boolean).join(", ") || "—"}
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs font-mono whitespace-nowrap">
                        {c.gstin || "—"}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">
                        {formatCurrency(c.totalRevenue || 0)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => navigate(`/customers/${c.id}`)}
                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="View"
                          >
                            <FiEye size={14} />
                          </button>
                          <button
                            onClick={() => {
                              setEditCustomer(c);
                              setFormOpen(true);
                            }}
                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <FiEdit2 size={14} />
                          </button>
                          <button
                            onClick={() => setDeleteId(c.id)}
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
              totalPages={Math.ceil(filtered.length / perPage)}
              perPage={perPage}
              totalItems={filtered.length}
              onPageChange={setPage}
              onPerPageChange={(v) => {
                setPerPage(v);
                setPage(1);
              }}
            />
          </>
        )}
      </Card>

      {/* Forms / Dialogs */}
      <CustomerForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditCustomer(null);
        }}
        onSubmit={editCustomer ? handleEdit : handleAdd}
        customer={editCustomer}
      />
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Customer"
        message="This will permanently delete the customer and all associated data. This action cannot be undone."
      />
    </div>
  );
};

export default Customers;
