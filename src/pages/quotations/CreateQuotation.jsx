import { useState, useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useForm, useFieldArray } from "react-hook-form";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiPlus,
  FiTrash2,
  FiUser,
  FiPackage,
  FiFileText,
  FiCheck,
} from "react-icons/fi";
import { formatCurrency, addDays } from "../../utils/formatters";
import { calcDocumentTotals } from "../../utils/helpers";
import { required } from "../../utils/validators";
import { getApiErrorMessage } from "../../utils/apiError";
import { QUOTATION_STATUS } from "../../constants";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import Textarea from "../../components/common/Textarea";
import Loader from "../../components/common/Loader";
import {
  fetchQuotation,
  createQuotation,
  updateQuotation,
  toQuotationPayload,
} from "../../services/quotationService";
import { fetchCustomers } from "../../services/customerService";
import { fetchProducts } from "../../services/productService";

const STEPS = [
  { id: 1, label: "Customer", icon: FiUser },
  { id: 2, label: "Products", icon: FiPackage },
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
  date: new Date().toISOString().split("T")[0],
  validUntil: addDays(new Date().toISOString(), 14),
  status: QUOTATION_STATUS.DRAFT,
  items: [{ ...DEFAULT_ITEM }],
  discount: 0,
  clientBrand: "",
  projectScope: "",
  volumeAngles: "",
  durationCrew: "",
  notes: "",
  terms: "Payment is due within the specified payment terms.",
};

const CreateQuotation = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingForm, setLoadingForm] = useState(isEdit);
  const [loadError, setLoadError] = useState(null);
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [useExistingCustomer, setUseExistingCustomer] = useState(true);

  const {
    register,
    watch,
    setValue,
    reset,
    trigger,
    control,
    formState: { errors },
  } = useForm({ defaultValues: DEFAULT_VALUES });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const watchItems = watch("items");
  const watchDiscount = watch("discount");

  // Load customers & products for the dropdowns (real API data, not mocks)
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

  // Load existing quotation when editing
  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      setLoadingForm(true);
      try {
        const quotation = await fetchQuotation(id);
        reset({
          customerId: quotation.customerId ? String(quotation.customerId) : "",
          customerName: quotation.customerName || "",
          customerEmail: quotation.customerEmail || "",
          customerPhone: quotation.customerPhone || "",
          customerAddress: quotation.customerAddress || "",
          customerGstin: quotation.customerGstin || "",
          date: quotation.quotationDate || DEFAULT_VALUES.date,
          validUntil: quotation.validUntil || "",
          status: quotation.status || QUOTATION_STATUS.DRAFT,
          items: (quotation.items || []).map((item) => ({
            productId: item.productId ? String(item.productId) : "",
            name: item.name || "",
            description: item.description || "",
            quantity: item.quantity ?? 1,
            rate: item.rate ?? 0,
            gstRate: item.gstRate ?? 0,
            discount: item.discount ?? 0,
          })),
          discount: quotation.discount ?? 0,
          clientBrand: quotation.clientBrand || "",
          projectScope: quotation.projectScope || "",
          volumeAngles: quotation.volumeAngles || "",
          durationCrew: quotation.durationCrew || "",
          notes: quotation.notes || "",
          terms: quotation.terms || "",
        });
        // Editing an existing quotation always has a saved customer already
        setUseExistingCustomer(Boolean(quotation.customerId));
      } catch (error) {
        setLoadError(getApiErrorMessage(error, "Failed to load quotation."));
        toast.error(getApiErrorMessage(error, "Failed to load quotation."));
      } finally {
        setLoadingForm(false);
      }
    })();
  }, [id, isEdit, reset]);

  const totals = calcDocumentTotals(
    (watchItems || []).map((item) => ({
      quantity: parseFloat(item.quantity) || 0,
      rate: parseFloat(item.rate) || 0,
      gstRate: parseFloat(item.gstRate) || 0,
      discount: parseFloat(item.discount) || 0,
    })),
    watchDiscount,
  );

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

  // Fields belonging to each wizard step, used to validate before advancing
  // and as a submit-time safety net (in case a step was never visited).
  const stepFields = {
    1: useExistingCustomer ? ["date"] : ["customerName", "date"],
    2: (watchItems || []).map((_, index) => `items.${index}.name`),
    3: [],
  };

  // Defense in depth: even if a step's inputs were never mounted (and so
  // their react-hook-form validation rules were never registered), make sure
  // we never send an item with a blank name to the API.
  const findInvalidItemIndex = (items = []) =>
    items.findIndex((item) => !item.name || !String(item.name).trim());

  const goNext = async () => {
    const fieldsToValidate = stepFields[step] || [];
    const valid = fieldsToValidate.length
      ? await trigger(fieldsToValidate)
      : true;
    if (!valid) {
      if (step === 2)
        toast.error("Please name every line item before continuing.");
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length));
  };

  const goBack = () => setStep((s) => Math.max(s - 1, 1));

  const submitQuotation = async (data, status) => {
    const payload = toQuotationPayload({ ...data, ...totals }, status);
    if (isEdit) {
      return updateQuotation(id, payload);
    }
    return createQuotation(payload);
  };

  const runSubmit = async (status, savingLabel) => {
    // Validate every step's fields regardless of which steps were actually
    // visited, since unmounted step inputs never registered their rules.
    const allFields = [1, 2, 3].flatMap((s) => stepFields[s]);
    const valid = allFields.length ? await trigger(allFields) : true;

    const data = watch();
    const invalidIndex = findInvalidItemIndex(data.items);
    if (!valid || invalidIndex !== -1) {
      setStep(2);
      toast.error("Please add a name for every line item before saving.");
      return;
    }

    setSaving(savingLabel);
    try {
      await submitQuotation(data, status);
      toast.success(
        status === QUOTATION_STATUS.DRAFT
          ? "Quotation saved as draft"
          : "Quotation generated successfully!",
      );
      navigate("/quotations");
    } catch (error) {
      console.error(error);
      toast.error(getApiErrorMessage(error, "Failed to save quotation."));
    } finally {
      setSaving(false);
    }
  };

  const onSaveDraft = () => runSubmit(QUOTATION_STATUS.DRAFT, "draft");
  const onGenerate = () => runSubmit(QUOTATION_STATUS.SENT, "generate");

  const customerOptions = customers.map((c) => ({
    value: String(c.id),
    label: c.name,
  }));

  if (loadingForm) {
    return (
      <div className="py-24">
        <Loader label="Loading quotation..." />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-4xl mx-auto space-y-4 text-center py-16">
        <p className="text-danger font-medium">{loadError}</p>
        <Button
          variant="secondary"
          onClick={() => navigate("/quotations")}
          icon={<FiArrowLeft size={14} />}
        >
          Back to Quotations
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          onClick={() => navigate("/quotations")}
          icon={<FiArrowLeft size={15} />}
          size="sm"
        >
          Back
        </Button>
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            {isEdit ? "Edit Quotation" : "Create New Quotation"}
          </h2>
          <p className="text-sm text-gray-400">Fill in the details below</p>
        </div>
      </div>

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
                Customer Information
              </h3>

              <div className="mb-4">
                <label className="flex items-center gap-2 mb-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useExistingCustomer}
                    onChange={(e) => setUseExistingCustomer(e.target.checked)}
                  />
                  <span className="text-sm">
                    Use existing customer from database
                  </span>
                </label>
              </div>

              {useExistingCustomer ? (
                <Select
                  label="Select Customer"
                  options={customerOptions}
                  placeholder="Choose existing customer..."
                  onChange={handleCustomerChange}
                  value={watch("customerId") || ""}
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Customer Name *"
                    {...register("customerName", {
                      required: "Customer name is required",
                    })}
                    error={errors.customerName?.message}
                  />
                  <Input
                    label="Email"
                    type="email"
                    {...register("customerEmail")}
                  />
                  <Input label="Phone" {...register("customerPhone")} />
                  <Input label="GSTIN" {...register("customerGstin")} />
                  <div className="sm:col-span-2">
                    <Textarea
                      label="Full Address"
                      {...register("customerAddress")}
                      rows={3}
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                <Input
                  label="Quotation Date"
                  type="date"
                  required
                  error={errors.date?.message}
                  {...register("date", { validate: required })}
                />
                <Input
                  label="Valid Until"
                  type="date"
                  {...register("validUntil")}
                />
              </div>
            </Card>
          )}

          {step === 2 && (
            <Card className="space-y-4">
              <h3 className="font-semibold text-gray-900">
                Add Products / Services
              </h3>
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
                          options={products.map((p) => ({
                            value: String(p.id),
                            label: `${p.name} — ${formatCurrency(p.rate)}`,
                          }))}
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
                          placeholder="Description (optional)"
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
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Subtotal</span>
                      <span className="font-medium">
                        {formatCurrency(totals.subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">CGST</span>
                      <span className="font-medium">
                        {formatCurrency(totals.cgst)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">SGST</span>
                      <span className="font-medium">
                        {formatCurrency(totals.sgst)}
                      </span>
                    </div>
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
                  placeholder="Any other notes for the customer..."
                  rows={2}
                  {...register("notes")}
                />
                <Textarea
                  label="Terms & Conditions"
                  placeholder="Payment terms, delivery conditions, etc."
                  rows={4}
                  {...register("terms")}
                />
              </div>
            </Card>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between pt-6 border-t">
        <Button
          variant="secondary"
          onClick={() => (step === 1 ? navigate("/quotations") : goBack())}
        >
          {step === 1 ? "Cancel" : "Back"}
        </Button>
        <div className="flex gap-3">
          {step < STEPS.length ? (
            <Button onClick={goNext}>Next</Button>
          ) : (
            <>
              <Button
                variant="outline"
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
                Generate Quotation
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateQuotation;
