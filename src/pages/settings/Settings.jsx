import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  FiBriefcase,
  FiCreditCard,
  FiFileText,
  FiSettings,
  FiImage,
} from "react-icons/fi";
import api from "../../services/api"; // ← Use this
import { useApp } from "../../context/AppContext";
import Card from "../../components/common/Card";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import Textarea from "../../components/common/Textarea";
import Button from "../../components/common/Button";

const TABS = [
  { id: "company", label: "Company", icon: FiBriefcase },
  { id: "bank", label: "Bank Details", icon: FiCreditCard },
  { id: "documents", label: "Documents", icon: FiFileText },
  { id: "preferences", label: "Preferences", icon: FiSettings },
];

const Settings = () => {
  const { updateSettings } = useApp();
  const [tab, setTab] = useState("company");
  const [saving, setSaving] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { isDirty },
  } = useForm();

  // Fetch from Backend
  useEffect(() => {
    api
      .get("/users/company-settings/current/")
      .then((res) => {
        reset(res.data);
        if (res.data.logo_url) {
          setLogoPreview(res.data.logo_url);
        }
        updateSettings(res.data);
      })
      .catch((err) => {
        console.error(err);
        toast.error("Failed to load company settings");
      });
  }, [reset, updateSettings]);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setValue("logo", file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  // Fields the backend either owns (read-only) or that need special
  // handling. These must never be re-sent as plain form values:
  // - id / created_at / updated_at: read-only on the backend anyway
  // - logo_url: a derived SerializerMethodField, not a real column
  // - logo: once the backend saves a file, GET returns its URL as a
  //   *string*. React Hook Form's reset() keeps that string as the
  //   field's value even though it's not a registered <input>. If we
  //   don't skip it here, every subsequent save (that doesn't involve
  //   picking a new file) resends that string as "logo", which Django's
  //   ImageField rejects — breaking the logo on saves that have nothing
  //   to do with it.
  const READ_ONLY_OR_DERIVED_FIELDS = new Set([
    "id",
    "created_at",
    "updated_at",
    "logo_url",
    "logo",
  ]);

  const onSubmit = async (data) => {
    setSaving(true);
    const formData = new FormData();

    Object.keys(data).forEach((key) => {
      if (READ_ONLY_OR_DERIVED_FIELDS.has(key)) return;
      if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });

    // Only attach "logo" when the user actually picked a new file in
    // this session — never re-send the old logo URL string.
    if (data.logo instanceof File) {
      formData.append("logo", data.logo);
    }

    try {
      const res = await api.put("/users/company-settings/1/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      updateSettings(res.data);
      if (res.data.logo_url) {
        setLogoPreview(res.data.logo_url);
      }
      toast.success("Settings saved successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to save settings");
    }
    setSaving(false);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 max-w-3xl mx-auto"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Settings</h2>
          <p className="text-sm text-gray-400 mt-0.5">
            Manage your company and application settings
          </p>
        </div>
        <Button type="submit" loading={saving} disabled={!isDirty}>
          Save Changes
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface border border-border rounded-xl p-1 w-fit flex-wrap">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.id
                ? "bg-white shadow-card text-primary-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <t.icon size={14} />
            {t.label}
          </button>
        ))}
      </div>

      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {tab === "company" && (
          <Card>
            <h3 className="font-semibold text-gray-900 mb-4">
              Company Information
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Company Name"
                  required
                  {...register("company_name")}
                />
                <Input label="Tagline" {...register("tagline")} />
                <Input
                  label="Email Address"
                  type="email"
                  {...register("email")}
                />
                <Input label="Phone Number" {...register("phone")} />
                <Input
                  label="GSTIN"
                  placeholder="33BJEPA7383Q12T"
                  {...register("gstin")}
                />
                <Input
                  label="PAN"
                  placeholder="BJEPA7383Q"
                  {...register("pan")}
                />
              </div>
              <Textarea label="Address" rows={3} {...register("address")} />

              {/* Logo Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                  <FiImage /> Company Logo
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="block w-full text-sm text-gray-500 
                             file:mr-4 file:py-2 file:px-4 file:rounded-full 
                             file:border-0 file:text-sm file:font-semibold 
                             file:bg-primary-50 file:text-primary-700 
                             hover:file:bg-primary-100"
                />
                {logoPreview && (
                  <img
                    src={logoPreview}
                    alt="Logo Preview"
                    className="mt-3 h-24 object-contain border border-gray-200 rounded-lg"
                  />
                )}
              </div>
            </div>
          </Card>
        )}

        {tab === "bank" && (
          <Card>
            <h3 className="font-semibold text-gray-900 mb-4">Bank Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Bank Name" {...register("bankName")} />
              <Input label="Account Number" {...register("accountNumber")} />
              <Input label="IFSC Code" {...register("ifscCode")} />
              <Select
                label="Account Type"
                options={["Current", "Savings"].map((t) => ({
                  value: t,
                  label: t,
                }))}
                {...register("accountType")}
              />
            </div>
          </Card>
        )}

        {tab === "documents" && (
          <Card>
            <h3 className="font-semibold text-gray-900 mb-4">
              Document Settings
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Quotation Prefix"
                  placeholder="HCS"
                  hint="e.g. HCS20260001"
                  {...register("quotationPrefix")}
                />
                <Input
                  label="Invoice Prefix"
                  placeholder="INV"
                  hint="e.g. INV2026001"
                  {...register("invoicePrefix")}
                />
              </div>
              <Textarea
                label="Default Terms & Conditions"
                rows={4}
                {...register("terms")}
              />
            </div>
          </Card>
        )}

        {tab === "preferences" && (
          <Card>
            <h3 className="font-semibold text-gray-900 mb-4">
              Application Preferences
            </h3>
            <div className="space-y-4">
              <div className="p-4 bg-surface rounded-xl border border-border">
                <p className="text-sm font-medium text-gray-700 mb-1">
                  Currency
                </p>
                <p className="text-xs text-gray-400">Indian Rupee (₹) — INR</p>
              </div>
              <div className="p-4 bg-surface rounded-xl border border-border">
                <p className="text-sm font-medium text-gray-700 mb-1">
                  GST Configuration
                </p>
                <p className="text-xs text-gray-400">
                  Supported rates: 0%, 5%, 12%, 18%, 28%
                </p>
              </div>
            </div>
          </Card>
        )}
      </motion.div>
    </form>
  );
};

export default Settings;
