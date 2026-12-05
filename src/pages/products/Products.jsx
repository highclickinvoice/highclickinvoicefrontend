import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { FiPlus, FiEdit2, FiTrash2, FiPackage } from "react-icons/fi";
import { useApp } from "../../context/AppContext";
import { formatCurrency } from "../../utils/formatters";
import { filterSearch, paginate } from "../../utils/helpers";
import { getApiErrorMessage } from "../../utils/apiError";
import { GST_RATES } from "../../constants";
import { required, minValue } from "../../utils/validators";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import Textarea from "../../components/common/Textarea";
import Modal from "../../components/common/Modal";
import SearchBox from "../../components/common/SearchBox";
import Pagination from "../../components/common/Pagination";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";

const GST_OPTIONS = GST_RATES.map((r) => ({
  value: String(r),
  label: `${r}%`,
}));
const UNIT_OPTIONS = [
  "Event",
  "Day",
  "Hour",
  "Session",
  "Piece",
  "Set",
  "Album",
  "Unit",
].map((u) => ({ value: u, label: u }));

const ProductForm = ({ isOpen, onClose, onSubmit, product }) => {
  const isEdit = !!product;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  useState(() => {
    if (isOpen) reset(product || { gstRate: "18", unit: "Unit" });
  });

  const handle = async (data) => {
    await onSubmit({
      ...data,
      gstRate: Number(data.gstRate),
      rate: Number(data.rate),
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Product / Service" : "Add Product / Service"}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(handle)} loading={isSubmitting}>
            {isEdit ? "Save Changes" : "Add Product"}
          </Button>
        </>
      }
    >
      <form className="space-y-4" noValidate>
        <Input
          label="Product / Service Name"
          placeholder="e.g. Wedding Photography Premium"
          required
          error={errors.name?.message}
          defaultValue={product?.name}
          {...register("name", { validate: required })}
        />
        <Textarea
          label="Description"
          placeholder="Brief description of the product or service..."
          rows={2}
          defaultValue={product?.description}
          {...register("description")}
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="HSN / SAC Code"
            placeholder="998392"
            defaultValue={product?.hsnCode}
            {...register("hsnCode")}
          />
          <Select
            label="GST Rate"
            options={GST_OPTIONS}
            required
            error={errors.gstRate?.message}
            defaultValue={String(product?.gstRate ?? 18)}
            {...register("gstRate", {
              validate: (v) => v !== "" || "Required",
            })}
          />
          <Select
            label="Unit"
            options={UNIT_OPTIONS}
            defaultValue={product?.unit || "Unit"}
            {...register("unit")}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Rate (₹)"
            type="number"
            placeholder="0.00"
            required
            error={errors.rate?.message}
            defaultValue={product?.rate}
            {...register("rate", {
              validate: (v) =>
                required(v) === true ? minValue(0)(v) : required(v),
            })}
          />
          <Input
            label="Category"
            placeholder="Photography"
            defaultValue={product?.category}
            {...register("category")}
          />
        </div>
      </form>
    </Modal>
  );
};

const Products = () => {
  const {
    products,
    productsLoading,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useApp();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [formOpen, setFormOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(
    () =>
      filterSearch(products, search, [
        "name",
        "description",
        "hsnCode",
        "category",
      ]),
    [products, search],
  );

  const paginated = useMemo(
    () => paginate(filtered, page, perPage),
    [filtered, page, perPage],
  );

  const handleAdd = async (data) => {
    try {
      await addProduct(data);
      toast.success("Product added");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to add product."));
    }
  };

  const handleEdit = async (data) => {
    try {
      await updateProduct(editProduct.id, data);
      toast.success("Product updated");
      setEditProduct(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update product."));
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteProduct(deleteId);
      toast.success("Product deleted");
      setDeleteId(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete product."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Products & Services
          </h2>
          <p className="text-sm text-gray-400 mt-0.5">
            {products.length} items
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)} icon={<FiPlus size={15} />}>
          Add Product
        </Button>
      </div>

      <Card className="!p-0 overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 px-5 py-4 border-b border-border">
          <SearchBox
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search products..."
            className="w-full sm:w-72"
          />
          <p className="text-xs text-gray-400 sm:ml-auto">
            {filtered.length} results
          </p>
        </div>

        {productsLoading ? (
          <div className="py-16">
            <Loader label="Loading products..." />
          </div>
        ) : paginated.length === 0 ? (
          <EmptyState
            icon={<FiPackage />}
            title="No products found"
            description="Add your first product or service."
            action={() => setFormOpen(true)}
            actionLabel="Add Product"
            actionIcon={<FiPlus size={13} />}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {[
                      "Product / Service",
                      "HSN / SAC",
                      "GST Rate",
                      "Unit",
                      "Rate",
                      "Category",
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
                  {paginated.map((p, i) => (
                    <motion.tr
                      key={p.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.04 }}
                      className="border-b border-border/60 hover:bg-hover transition-colors"
                    >
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{p.name}</p>
                        {p.description && (
                          <p className="text-xs text-gray-400 mt-0.5 max-w-[200px] truncate">
                            {p.description}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-500 font-mono text-xs">
                        {p.hsnCode || "—"}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{p.gstRate}%</td>
                      <td className="px-4 py-3 text-gray-600">{p.unit}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {formatCurrency(p.rate)}
                      </td>
                      <td className="px-4 py-3">
                        {p.category && (
                          <span className="badge bg-primary-50 text-primary-600">
                            {p.category}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditProduct(p);
                              setFormOpen(true);
                            }}
                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <FiEdit2 size={14} />
                          </button>
                          <button
                            onClick={() => setDeleteId(p.id)}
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

      <ProductForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditProduct(null);
        }}
        onSubmit={editProduct ? handleEdit : handleAdd}
        product={editProduct}
      />
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Product"
        message="Are you sure you want to delete this product or service?"
      />
    </div>
  );
};

export default Products;
