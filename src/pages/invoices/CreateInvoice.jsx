import { useState, useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useForm, useFieldArray } from "react-hook-form";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiArrowRight,
  FiPlus,
  FiTrash2,
  FiCheck,
} from "react-icons/fi";
import { FiUser, FiPackage, FiFileText } from "react-icons/fi";
import {
  fetchInvoice,
  createInvoice,
  updateInvoice,
  toInvoicePayload,
} from "../../services/invoiceService";
import { fetchCustomers } from "../../services/customerService";
import { fetchProducts } from "../../services/productService";
import { getApiErrorMessage } from "../../utils/apiError";
import { formatCurrency, addDays } from "../../utils/formatters";
import { required } from "../../utils/validators";
import { INVOICE_STATUS, PAYMENT_TERMS } from "../../constants";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import Textarea from "../../components/common/Textarea";
import Loader from "../../components/common/Loader";

const STEPS = [
  { id: 1, label: "Customer", icon: FiUser },
  { id: 2, label: "Items", icon: FiPackage },
  { id: 3, label: "Scope & Terms", icon: FiFileText },
];

const DEFAULT_ITEM = {
  productId: "",
  name: "",
  description: "",
  quantity: 1,
  rate: 0,
  gstRate: 0,
  discount: 0,
};

const DEFAULT_VALUES = {
  customerId: "",
  customerName: "",
  customerEmail: "",
  customerPhone: "",
  customerAddress: "",
  customerGstin: "",
  invoiceDate: new Date().toISOString().split("T")[0],
  dueDate: addDays(new Date().toISOString(), 15),
  paymentTerms: "net15",
  status: INVOICE_STATUS.DRAFT,
  items: [{ ...DEFAULT_ITEM }],
  discount: 0,
  clientBrand: "",
  projectScope: "",
  volumeAngles: "",
  durationCrew: "",
  notes: "",
  terms: "Payment is due within the specified payment terms.",
};

// Mirrors the backend's per-item GST split so the live preview matches
// what will actually be persisted (item discount is applied before tax).
const calcInvoiceTotals = (items, invoiceDiscount = 0) => {
  let subtotal = 0;
  let cgst = 0;
  let sgst = 0;

  items.forEach((item) => {
    const quantity = parseFloat(item.quantity) || 0;
    const rate = parseFloat(item.rate) || 0;
    const gstRate = parseFloat(item.gstRate) || 0;
    const discount = parseFloat(item.discount) || 0;

    const gross = quantity * rate;
    const taxable = Math.max(gross - discount, 0);
    const gstAmount = (taxable * gstRate) / 100;

    subtotal += taxable;
    cgst += gstAmount / 2;
    sgst += gstAmount / 2;
  });

  const discountAmt = parseFloat(invoiceDiscount) || 0;
  const grandTotal = Math.max(subtotal + cgst + sgst - discountAmt, 0);

  return { subtotal, cgst, sgst, grandTotal };
};

const CreateInvoice = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingForm, setLoadingForm] = useState(isEdit);
  const [loadError, setLoadError] = useState(null);
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    control,
    formState: { errors },
  } = useForm({ defaultValues: DEFAULT_VALUES });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const watchItems = watch("items");
  const watchDiscount = watch("discount");

  // Load customers & products for the dropdowns
  useEffect(() => {
    (async () => {
      try {
        const [customerList, productList] = await Promise.all([
          fetchCustomers(),
          fetchProducts(),
        ]);
        setCustomers(customerList);
        setProducts(productList);
      } catch (error) {
        toast.error(
          getApiErrorMessage(error, "Failed to load customers/products."),
        );
      }
    })();
  }, []);

  // Load existing invoice when editing
  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      setLoadingForm(true);
      try {
        const invoice = await fetchInvoice(id);
        reset({
          customerId: invoice.customerId ? String(invoice.customerId) : "",
          customerName: invoice.customerName || "",
          customerEmail: invoice.customerEmail || "",
          customerPhone: invoice.customerPhone || "",
          customerAddress: invoice.customerAddress || "",
          customerGstin: invoice.customerGstin || "",
          invoiceDate: invoice.invoiceDate || DEFAULT_VALUES.invoiceDate,
          dueDate: invoice.dueDate || "",
          paymentTerms: invoice.paymentTerms || "net15",
          status: invoice.status || INVOICE_STATUS.DRAFT,
          items: (invoice.items || []).map((item) => ({
            productId: item.productId ? String(item.productId) : "",
            name: item.name || "",
            description: item.description || "",
            quantity: item.quantity ?? 1,
            rate: item.rate ?? 0,
            gstRate: item.gstRate ?? 0,
            discount: item.discount ?? 0,
          })),
          discount: invoice.discount ?? 0,
          clientBrand: invoice.clientBrand || "",
          projectScope: invoice.projectScope || "",
          volumeAngles: invoice.volumeAngles || "",
          durationCrew: invoice.durationCrew || "",
          notes: invoice.notes || "",
          terms: invoice.terms || "",
        });
      } catch (error) {
        setLoadError(getApiErrorMessage(error, "Failed to load invoice."));
        toast.error(getApiErrorMessage(error, "Failed to load invoice."));
      } finally {
        setLoadingForm(false);
      }
    })();
  }, [id, isEdit, reset]);

  const totals = calcInvoiceTotals(watchItems || [], watchDiscount);

  const handleCustomerChange = useCallback(
    (e) => {
      const cust = customers.find((c) => String(c.id) === e.target.value);
      if (cust) {
        setValue("customerId", String(cust.id));
        setValue("customerName", cust.name);
        setValue("customerEmail", cust.email || "");
        setValue("customerPhone", cust.phone || "");
        setValue(
          "customerAddress",
          [cust.address, cust.city, cust.state, cust.pincode]
            .filter(Boolean)
            .join(", "),
        );
        setValue("customerGstin", cust.gstin || "");
      }
    },
    [customers, setValue],
  );

  const handleProductSelect = useCallback(
    (index, e) => {
      const prod = products.find((p) => String(p.id) === e.target.value);
      if (prod) {
        setValue(`items.${index}.productId`, String(prod.id));
        setValue(`items.${index}.name`, prod.name);
        setValue(`items.${index}.rate`, prod.rate);
        setValue(`items.${index}.gstRate`, prod.gstRate);
        setValue(`items.${index}.description`, prod.description || "");
      }
    },
    [products, setValue],
  );

  const submitInvoice = async (data, status) => {
    const payload = toInvoicePayload(data, status);
    if (isEdit) {
      return updateInvoice(id, payload);
    }
    return createInvoice(payload);
  };

  const onFormInvalid = (formErrors) => {
    let target = 3;
    if (formErrors.customerName || formErrors.invoiceDate) target = 1;
    else if (formErrors.items) target = 2;
    setStep(target);
    toast.error("Please fix the highlighted fields before saving.");
  };

  const onSaveDraft = handleSubmit(async (data) => {
    setSaving("draft");
    try {
      await submitInvoice(data, INVOICE_STATUS.DRAFT);
      toast.success("Saved as draft");
      navigate("/invoices");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to save invoice."));
    } finally {
      setSaving(false);
    }
  }, onFormInvalid);

  const onGenerate = handleSubmit(async (data) => {
    setSaving("generate");
    try {
      await submitInvoice(data, INVOICE_STATUS.SENT);
      toast.success("Invoice generated!");
      navigate("/invoices");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to generate invoice."));
    } finally {
      setSaving(false);
    }
  }, onFormInvalid);

  const customerOptions = customers.map((c) => ({
    value: String(c.id),
    label: c.name,
  }));
  const productOptions = products.map((p) => ({
    value: String(p.id),
    label: `${p.name} — ${formatCurrency(p.rate)}`,
  }));

  if (loadingForm) {
    return (
      <div className="py-24">
        <Loader label="Loading invoice..." />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-4xl mx-auto space-y-4 text-center py-16">
        <p className="text-danger font-medium">{loadError}</p>
        <Button
          variant="secondary"
          onClick={() => navigate("/invoices")}
          icon={<FiArrowLeft size={14} />}
        >
          Back to Invoices
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          onClick={() => navigate("/invoices")}
          icon={<FiArrowLeft size={15} />}
          size="sm"
        >
          Back
        </Button>
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            {isEdit ? "Edit Invoice" : "Create Invoice"}
          </h2>
          <p className="text-sm text-gray-400">Fill in the details below</p>
        </div>
      </div>

      {/* Steps */}
      <div className="flex items-center gap-0">
        {STEPS.map((s, idx) => (
          <div key={s.id} className="flex items-center flex-1">
            <button
              onClick={() => step > s.id && setStep(s.id)}
              className="flex items-center gap-2"
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  step === s.id
                    ? "bg-primary-500 text-white shadow-soft"
                    : step > s.id
                      ? "bg-success text-white"
                      : "bg-gray-100 text-gray-400"
                }`}
              >
                {step > s.id ? <FiCheck size={13} /> : s.id}
              </div>
              <span
                className={`text-sm font-medium hidden sm:block ${step >= s.id ? "text-gray-900" : "text-gray-400"}`}
              >
                {s.label}
              </span>
            </button>
            {idx < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-3 rounded-full ${step > s.id ? "bg-success" : "bg-gray-100"}`}
              />
            )}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          {step === 1 && (
            <Card>
              <h3 className="font-semibold text-gray-900 mb-4">
                Customer & Invoice Details
              </h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label="Select Customer"
                    options={customerOptions}
                    placeholder="Choose customer..."
                    onChange={handleCustomerChange}
                    value={watch("customerId") || ""}
                  />
                  <Input
                    label="Invoice Date"
                    type="date"
                    required
                    error={errors.invoiceDate?.message}
                    {...register("invoiceDate", { validate: required })}
                  />
                  <Input
                    label="Due Date"
                    type="date"
                    {...register("dueDate")}
                  />
                  <Select
                    label="Payment Terms"
                    options={PAYMENT_TERMS}
                    {...register("paymentTerms")}
                  />
                  <Select
                    label="Status"
                    options={Object.values(INVOICE_STATUS).map((s) => ({
                      value: s,
                      label: s,
                    }))}
                    {...register("status")}
                  />
                </div>
                <div className="border-t border-border pt-4">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                    Customer Details
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Customer Name"
                      required
                      error={errors.customerName?.message}
                      {...register("customerName", { validate: required })}
                    />
                    <Input
                      label="Email"
                      type="email"
                      {...register("customerEmail")}
                    />
                    <Input label="Phone" {...register("customerPhone")} />
                    <Input label="GSTIN" {...register("customerGstin")} />
                    <Textarea
                      label="Address"
                      rows={2}
                      containerClassName="sm:col-span-2"
                      {...register("customerAddress")}
                    />
                  </div>
                </div>
              </div>
            </Card>
          )}

          {step === 2 && (
            <Card className="space-y-4">
              <h3 className="font-semibold text-gray-900">Add Items</h3>
              <div className="space-y-3">
                {fields.map((field, index) => (
                  <motion.div
                    key={field.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border border-border rounded-xl p-4 bg-surface/50"
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                        {index + 1}
                      </span>
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Select
                          placeholder="Select product..."
                          options={productOptions}
                          onChange={(e) => handleProductSelect(index, e)}
                          value={watchItems[index]?.productId || ""}
                        />
                        <Input
                          placeholder="Item name"
                          {...register(`items.${index}.name`, {
                            validate: required,
                          })}
                          error={errors.items?.[index]?.name?.message}
                        />
                        <Textarea
                          placeholder="Description"
                          rows={1}
                          {...register(`items.${index}.description`)}
                        />
                      </div>
                      {fields.length > 1 && (
                        <button
                          onClick={() => remove(index)}
                          className="p-1.5 text-gray-400 hover:text-danger hover:bg-red-50 rounded-lg transition-colors mt-0.5"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pl-9">
                      <Input
                        label="Qty"
                        type="number"
                        min="1"
                        {...register(`items.${index}.quantity`)}
                      />
                      <Input
                        label="Rate (₹)"
                        type="number"
                        min="0"
                        step="0.01"
                        {...register(`items.${index}.rate`)}
                      />
                      <Select
                        label="GST %"
                        options={[0, 5, 12, 18, 28].map((g) => ({
                          value: String(g),
                          label: `${g}%`,
                        }))}
                        {...register(`items.${index}.gstRate`)}
                      />
                      <Input
                        label="Discount (₹)"
                        type="number"
                        min="0"
                        {...register(`items.${index}.discount`)}
                      />
                    </div>
                    <div className="pl-9 mt-2 text-right">
                      <span className="text-sm text-gray-400">
                        Line total:{" "}
                      </span>
                      <span className="text-sm font-semibold text-gray-900">
                        {formatCurrency(
                          (parseFloat(watchItems[index]?.quantity) || 0) *
                            (parseFloat(watchItems[index]?.rate) || 0),
                        )}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => append({ ...DEFAULT_ITEM })}
                icon={<FiPlus size={13} />}
              >
                Add Line Item
              </Button>
              <div className="border-t border-border pt-4">
                <div className="flex justify-end">
                  <div className="w-full sm:w-72 space-y-2">
                    {[
                      ["Subtotal", totals.subtotal],
                      ["CGST", totals.cgst || 0],
                      ["SGST", totals.sgst || 0],
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between text-sm">
                        <span className="text-gray-500">{label}</span>
                        <span className="font-medium">
                          {formatCurrency(value)}
                        </span>
                      </div>
                    ))}
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">
                        Discount (₹)
                      </span>
                      <input
                        type="number"
                        className="w-24 input-field text-right py-1.5 text-sm"
                        min="0"
                        {...register("discount")}
                      />
                    </div>
                    <div className="flex justify-between text-base font-bold text-primary-600 border-t border-border pt-2">
                      <span>Total (INR)</span>
                      <span>{formatCurrency(totals.grandTotal)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {step === 3 && (
            <Card>
              <h3 className="font-semibold text-gray-900 mb-4">
                Project Scope & Terms
              </h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Client / Brand"
                    placeholder="e.g. Soorya Textiles"
                    {...register("clientBrand")}
                  />
                  <Input
                    label="Volume & Angles"
                    placeholder="e.g. 20–25 Costumes (3 Angles per Costume)"
                    {...register("volumeAngles")}
                  />
                </div>
                <Textarea
                  label="Project Scope"
                  placeholder="e.g. E-Commerce Catalog Shoot (White Background Shots)"
                  rows={2}
                  {...register("projectScope")}
                />
                <Input
                  label="Duration / Crew"
                  placeholder="e.g. 1 Full Day | Full production crew"
                  {...register("durationCrew")}
                />
                <Textarea
                  label="Additional Notes"
                  placeholder="Any other notes..."
                  rows={2}
                  {...register("notes")}
                />
                <Textarea
                  label="Terms & Conditions"
                  placeholder="Payment terms, delivery, scope, etc."
                  rows={4}
                  {...register("terms")}
                />
              </div>
            </Card>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <Button
          variant="secondary"
          onClick={() => (step > 1 ? setStep(step - 1) : navigate("/invoices"))}
          icon={<FiArrowLeft size={14} />}
        >
          {step === 1 ? "Cancel" : "Back"}
        </Button>
        <div className="flex gap-2">
          {step === 3 ? (
            <>
              <Button
                variant="secondary"
                onClick={onSaveDraft}
                loading={saving === "draft"}
                disabled={saving === "generate"}
              >
                Save Draft
              </Button>
              <Button
                onClick={onGenerate}
                loading={saving === "generate"}
                disabled={saving === "draft"}
              >
                Generate Invoice
              </Button>
            </>
          ) : (
            <Button
              onClick={() => setStep(step + 1)}
              icon={<FiArrowRight size={14} />}
            >
              Next: {STEPS[step]?.label}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateInvoice;
