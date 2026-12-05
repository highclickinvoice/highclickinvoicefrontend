import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiDownload,
  FiSend,
  FiPrinter,
  FiEdit2,
  FiDollarSign,
} from "react-icons/fi";
import { useApp } from "../../context/AppContext";
import {
  previewInvoice,
  recordInvoicePayment,
} from "../../services/invoiceService";
import { getApiErrorMessage } from "../../utils/apiError";
import { downloadElementAsPdf } from "../../utils/pdf";
import {
  formatCurrency,
  formatDate,
  numberToWords,
} from "../../utils/formatters";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";

// Split free-text description into one line per detail
const toBulletLines = (text) =>
  (text || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const PAYMENT_METHODS = ["Bank Transfer", "UPI", "Cash", "Cheque", "Card"].map(
  (m) => ({ value: m, label: m }),
);

const RecordPaymentModal = ({ isOpen, onClose, invoice, onRecord }) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: {
      amount: invoice?.balance || 0,
      method: "Bank Transfer",
      reference: "",
      notes: "",
    },
  });

  const onSubmit = async (data) => {
    const success = await onRecord({
      ...data,
      amount: parseFloat(data.amount),
    });
    if (success) {
      reset();
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Payment"
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit(onSubmit)}
            loading={isSubmitting}
            variant="success"
          >
            Record Payment
          </Button>
        </>
      }
    >
      <form className="space-y-3">
        <Input
          label="Amount (₹)"
          type="number"
          step="0.01"
          {...register("amount")}
        />
        <Select
          label="Payment Method"
          options={PAYMENT_METHODS}
          {...register("method")}
        />
        <Input
          label="Reference / Transaction ID"
          placeholder="Optional"
          {...register("reference")}
        />
        <Input
          label="Notes"
          placeholder="Optional notes"
          {...register("notes")}
        />
      </form>
    </Modal>
  );
};

const InvoicePreview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { settings, loadPayments } = useApp();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [paymentModal, setPaymentModal] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const printRef = useRef(null);

  const loadInvoice = useCallback(async () => {
    setLoading(true);
    try {
      const data = await previewInvoice(id);
      setInvoice(data);
      setLoadError(null);
    } catch (error) {
      setLoadError(getApiErrorMessage(error, "Invoice not found."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadInvoice();
  }, [loadInvoice]);

  const handleRecordPayment = async (payment) => {
    try {
      await recordInvoicePayment(id, {
        amount: payment.amount,
        method: payment.method,
        reference: payment.reference,
        notes: payment.notes,
      });
      // Re-fetch via the preview endpoint so company details stay populated
      // (the record-payment response uses the plain serializer, which omits them).
      await loadInvoice();
      // Refresh the global payments list (used by the Payments page) too.
      loadPayments();
      toast.success("Payment recorded");
      return true;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to record payment."));
      return false;
    }
  };

  const handleDownloadPdf = async () => {
    if (!printRef.current) return;
    setDownloading(true);
    try {
      await downloadElementAsPdf(
        printRef.current,
        invoice?.invoiceNo ? `Invoice-${invoice.invoiceNo}` : "Invoice",
      );
    } catch (error) {
      console.error(error);
      toast.error("Failed to generate PDF. Please try Print instead.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24">
        <Loader label="Loading invoice..." />
      </div>
    );
  }

  if (loadError || !invoice) {
    return (
      <EmptyState
        title="Invoice not found"
        description={loadError || "This invoice does not exist."}
        action={() => navigate("/invoices")}
        actionLabel="Back to Invoices"
      />
    );
  }

  const {
    items = [],
    subtotal,
    cgst,
    sgst,
    igst,
    discount,
    totalDiscount,
    grandTotal,
    amountPaid,
    balance,
    company, // ← New: from backend
  } = invoice;

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <style>{`
        @media print {
          @page { size: A4; margin: 12mm; }
          body * { visibility: hidden; }
          #invoice-sheet, #invoice-sheet * { visibility: visible; }
          #invoice-sheet {
            position: static !important;
            width: 100% !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
          }
          table, tr, td, th { break-inside: avoid; }
          .no-print { display: none !important; }
        }
      `}</style>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 no-print">
        <Button
          variant="ghost"
          onClick={() => navigate("/invoices")}
          icon={<FiArrowLeft size={15} />}
          size="sm"
        >
          Back
        </Button>
        <div className="flex-1" />
        <div className="flex flex-wrap gap-2">
          {balance > 0 && (
            <Button
              size="sm"
              variant="success"
              onClick={() => setPaymentModal(true)}
              icon={<FiDollarSign size={13} />}
            >
              Record Payment
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate(`/invoices/${id}/edit`)}
            icon={<FiEdit2 size={13} />}
          >
            Edit
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => window.print()}
            icon={<FiPrinter size={13} />}
          >
            Print
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<FiSend size={13} />}
            onClick={() => toast("Email sending is coming soon.")}
          >
            Send Email
          </Button>
          <Button
            size="sm"
            icon={<FiDownload size={13} />}
            onClick={handleDownloadPdf}
            loading={downloading}
          >
            Download PDF
          </Button>
        </div>
      </div>

      {/* Document */}
      <motion.div
        id="invoice-sheet"
        ref={printRef}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-card border border-border overflow-hidden"
      >
        {/* ===== HEADER ===== */}
        <div className="px-8 sm:px-10 pt-8 pb-4">
          <div className="flex items-start justify-between gap-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
                Invoice
              </h1>
              <p className="mt-1 text-sm font-semibold text-amber-700 tracking-wide uppercase">
                {company?.company_name || settings?.company_name || "HIGH CLICK STUDIO"}
              </p>
              {(company?.tagline || settings?.tagline) && (
                <p className="text-xs text-gray-500 mt-0.5">
                  {company?.tagline || settings?.tagline}
                </p>
              )}
            </div>
            <div className="flex-shrink-0 text-right">
              {(company?.logo_url || settings?.logo_url) ? (
                <img
                  src={company?.logo_url || settings?.logo_url}
                  alt={company?.company_name || "Logo"}
                  className="h-14 sm:h-16 w-auto object-contain ml-auto"
                />
              ) : (
                <div className="h-14 w-14 rounded-full bg-amber-600 text-white flex items-center justify-center text-xl font-bold ml-auto">
                  HC
                </div>
              )}
            </div>
          </div>
          {/* Gold accent line */}
          <div className="mt-5 h-1 w-full rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-200" />
        </div>

        {/* ===== META ROW ===== */}
        <div className="mx-8 sm:mx-10 mt-4 mb-5 border border-gray-200 rounded-lg overflow-hidden text-sm">
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-gray-200">
            <div className="px-3 py-2.5 bg-gray-50">
              <div className="text-[11px] uppercase tracking-wide text-gray-500 font-medium">Invoice No</div>
              <div className="font-semibold text-gray-900 mt-0.5">{invoice.invoiceNo}</div>
            </div>
            <div className="px-3 py-2.5 bg-gray-50">
              <div className="text-[11px] uppercase tracking-wide text-gray-500 font-medium">Invoice Date</div>
              <div className="font-semibold text-gray-900 mt-0.5">{formatDate(invoice.invoiceDate)}</div>
            </div>
            <div className="px-3 py-2.5 bg-gray-50">
              <div className="text-[11px] uppercase tracking-wide text-gray-500 font-medium">Due Date</div>
              <div className="font-semibold text-gray-900 mt-0.5">{formatDate(invoice.dueDate) || "—"}</div>
            </div>
            <div className="px-3 py-2.5 bg-gray-50">
              <div className="text-[11px] uppercase tracking-wide text-gray-500 font-medium">Status</div>
              <div className="font-semibold text-gray-900 mt-0.5 flex flex-wrap items-center gap-1.5">
                <span>{invoice.status}</span>
                {balance > 0 && (
                  <span className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5">
                    Balance Due: {formatCurrency(balance)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ===== FROM / TO ===== */}
        <div className="mx-8 sm:mx-10 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/70">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-2">
              Invoice From
            </h3>
            <div className="space-y-0.5 text-sm text-gray-700">
              <div className="font-semibold text-gray-900">
                {company?.company_name || "Your Company Name"}
              </div>
              {(company?.tagline) && (
                <div className="text-xs text-gray-500 italic">{company.tagline}</div>
              )}
              {company?.address && (
                <div className="whitespace-pre-line text-xs leading-relaxed mt-1">{company.address}</div>
              )}
              <div className="mt-1.5 space-y-0.5 text-xs">
                {company?.gstin && (
                  <div><span className="font-medium text-gray-600">GSTIN:</span> {company.gstin}</div>
                )}
                {company?.pan && (
                  <div><span className="font-medium text-gray-600">PAN:</span> {company.pan}</div>
                )}
                {company?.email && (
                  <div><span className="font-medium text-gray-600">Email:</span> {company.email}</div>
                )}
                {company?.phone && (
                  <div><span className="font-medium text-gray-600">Ph:</span> {company.phone}</div>
                )}
              </div>
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/70">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-2">
              Invoice To
            </h3>
            <div className="space-y-0.5 text-sm text-gray-700">
              <div className="font-semibold text-gray-900">{invoice.customerName}</div>
              {invoice.customerAddress && (
                <div className="whitespace-pre-line text-xs leading-relaxed mt-1">{invoice.customerAddress}</div>
              )}
              <div className="mt-1.5 space-y-0.5 text-xs">
                {invoice.customerGstin && (
                  <div><span className="font-medium text-gray-600">GSTIN:</span> {invoice.customerGstin}</div>
                )}
                {invoice.customerEmail && (
                  <div><span className="font-medium text-gray-600">Email:</span> {invoice.customerEmail}</div>
                )}
                {invoice.customerPhone && (
                  <div><span className="font-medium text-gray-600">Ph:</span> {invoice.customerPhone}</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ===== PROJECT SCOPE META DETAILS ===== */}
        {(invoice.clientBrand || invoice.projectScope || invoice.volumeAngles || invoice.durationCrew) && (
          <div className="mx-8 sm:mx-10 mb-6">
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-amber-600 text-white px-4 py-2 text-xs font-bold uppercase tracking-wider">
                Project Scope Meta Details
              </div>
              <table className="w-full text-sm">
                <tbody>
                  {invoice.clientBrand && (
                    <tr className="border-b border-gray-100">
                      <td className="px-4 py-2.5 font-medium text-gray-600 w-40 bg-gray-50 align-top">Client / Brand</td>
                      <td className="px-4 py-2.5 text-gray-900">{invoice.clientBrand}</td>
                    </tr>
                  )}
                  {invoice.projectScope && (
                    <tr className="border-b border-gray-100">
                      <td className="px-4 py-2.5 font-medium text-gray-600 w-40 bg-gray-50 align-top">Project Scope</td>
                      <td className="px-4 py-2.5 text-gray-900 whitespace-pre-line">{invoice.projectScope}</td>
                    </tr>
                  )}
                  {invoice.volumeAngles && (
                    <tr className="border-b border-gray-100">
                      <td className="px-4 py-2.5 font-medium text-gray-600 w-40 bg-gray-50 align-top">Volume & Angles</td>
                      <td className="px-4 py-2.5 text-gray-900">{invoice.volumeAngles}</td>
                    </tr>
                  )}
                  {invoice.durationCrew && (
                    <tr className="border-b border-gray-100 last:border-b-0">
                      <td className="px-4 py-2.5 font-medium text-gray-600 w-40 bg-gray-50 align-top">Duration / Crew</td>
                      <td className="px-4 py-2.5 text-gray-900">{invoice.durationCrew}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Additional notes (if any, and not covered by project fields) */}
        {invoice.notes && (
          <div className="mx-8 sm:mx-10 mb-6">
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-gray-100 text-gray-700 px-4 py-2 text-xs font-bold uppercase tracking-wider">
                Notes
              </div>
              <div className="px-4 py-3 text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                {invoice.notes}
              </div>
            </div>
          </div>
        )}

        {/* ===== LINE ITEMS ===== */}
        <div className="mx-8 sm:mx-10 mb-5">
          <div className="overflow-x-auto border border-gray-200 rounded-lg">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-amber-600 text-white">
                  <th className="py-2.5 px-3 text-left font-semibold text-xs uppercase tracking-wide">
                    Description / Category
                  </th>
                  <th className="py-2.5 px-3 text-left font-semibold text-xs uppercase tracking-wide">
                    Details
                  </th>
                  <th className="py-2.5 px-3 text-right font-semibold text-xs uppercase tracking-wide whitespace-nowrap">
                    Amount (INR)
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-gray-400">
                      No line items
                    </td>
                  </tr>
                ) : (
                  items.map((item, i) => (
                    <tr
                      key={item.id ?? i}
                      className="border-b border-gray-100 last:border-b-0 align-top"
                    >
                      <td className="py-3 px-3 font-medium text-gray-900">
                        {item.name}
                      </td>
                      <td className="py-3 px-3 text-gray-600 text-xs leading-relaxed">
                        {item.description ? (
                          <div className="space-y-0.5">
                            {toBulletLines(item.description).map((line, li) => (
                              <div key={li}>{line}</div>
                            ))}
                          </div>
                        ) : (
                          <div className="space-y-0.5 text-gray-400">
                            {[
                              item.quantity != null && Number(item.quantity) !== 1
                                ? `Qty: ${item.quantity}`
                                : null,
                              item.rate != null
                                ? `Rate: ${formatCurrency(item.rate)}`
                                : null,
                              item.gstRate != null
                                ? `GST ${item.gstRate}%`
                                : null,
                            ]
                              .filter(Boolean)
                              .map((line, li) => (
                                <div key={li}>{line}</div>
                              ))}
                            {!(
                              (item.quantity != null && Number(item.quantity) !== 1) ||
                              item.rate != null ||
                              item.gstRate != null
                            ) && <div>—</div>}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-gray-900 whitespace-nowrap">
                        {formatCurrency(item.taxableAmount ?? item.total)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ===== TOTALS ===== */}
        <div className="mx-8 sm:mx-10 mb-6 flex flex-col sm:flex-row justify-between gap-6">
          <div className="text-sm text-gray-700 max-w-md">
            <span className="font-semibold">Total (in words):</span>{" "}
            <span className="uppercase">{numberToWords(grandTotal)}</span>
          </div>
          <div className="w-full sm:w-80 border border-gray-200 rounded-lg overflow-hidden text-sm">
            {[
              { label: "Subtotal (Taxable Amount)", value: subtotal },
              { label: "CGST", value: cgst || 0 },
              { label: "SGST", value: sgst || 0 },
              ...(Number(igst) > 0 ? [{ label: "IGST", value: igst }] : []),
              {
                label: "Discounts / Payments Received",
                value: (Number(totalDiscount ?? discount ?? 0) + Number(amountPaid || 0)),
              },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="flex justify-between px-3 py-1.5 border-b border-gray-100 last:border-b-0"
              >
                <span className="text-gray-600">{label}</span>
                <span className="font-medium text-gray-900">{formatCurrency(value)}</span>
              </div>
            ))}
            <div className="flex justify-between px-3 py-2.5 bg-amber-50 font-bold text-gray-900">
              <span>TOTAL (INR)</span>
              <span>{formatCurrency(grandTotal)}</span>
            </div>
            <div className="flex justify-between px-3 py-2.5 bg-amber-600 text-white font-bold">
              <span>Balance Due</span>
              <span>{formatCurrency(balance)}</span>
            </div>
          </div>
        </div>

        {/* ===== TERMS ===== */}
        {invoice.terms && (
          <div className="mx-8 sm:mx-10 mb-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-2">
              Terms & Conditions
            </h4>
            <ol className="list-decimal list-inside text-xs text-gray-600 space-y-1.5 leading-relaxed">
              {invoice.terms
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line, i) => {
                  // Strip leading numbers like "1." or "1)" if already present
                  const cleaned = line.replace(/^\d+[\.\)\-]\s*/, "");
                  return <li key={i}>{cleaned}</li>;
                })}
            </ol>
          </div>
        )}

        {/* ===== PAYMENTS HISTORY (if any) ===== */}
        {invoice.payments && invoice.payments.length > 0 && (
          <div className="mx-8 sm:mx-10 mb-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-2">
              Payment History
            </h4>
            <div className="overflow-x-auto border border-gray-200 rounded-lg">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-gray-50 text-gray-600">
                    <th className="px-3 py-2 text-left font-semibold">Date</th>
                    <th className="px-3 py-2 text-left font-semibold">Method</th>
                    <th className="px-3 py-2 text-left font-semibold">Reference</th>
                    <th className="px-3 py-2 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.payments.map((p) => (
                    <tr key={p.id} className="border-t border-gray-100">
                      <td className="px-3 py-2 text-gray-600">{formatDate(p.paymentDate)}</td>
                      <td className="px-3 py-2 text-gray-600">{p.method}</td>
                      <td className="px-3 py-2 text-gray-600">{p.reference || "—"}</td>
                      <td className="px-3 py-2 text-right font-medium text-gray-900">
                        {formatCurrency(p.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===== FOOTER ===== */}
        <div className="px-8 sm:px-10 pb-8 pt-2">
          <div className="border-t border-dashed border-gray-200 pt-4 text-center text-xs text-gray-500 space-y-1">
            <p>
              This is an electronically generated document. No signature is required.
            </p>
            {(company?.email || company?.phone) && (
              <p>
                For any enquiry, reach us via email at{" "}
                <span className="font-medium text-gray-700">{company?.email}</span>
                {company?.phone && (
                  <>
                    {" "}or call{" "}
                    <span className="font-medium text-gray-700">{company.phone}</span>
                  </>
                )}
              </p>
            )}
          </div>
        </div>
      </motion.div>

      <RecordPaymentModal
        isOpen={paymentModal}
        onClose={() => setPaymentModal(false)}
        invoice={invoice}
        onRecord={handleRecordPayment}
      />
    </div>
  );
};

export default InvoicePreview;
