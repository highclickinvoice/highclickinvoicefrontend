import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, matchPath } from "react-router-dom";
import toast from "react-hot-toast";
import { FiArrowLeft, FiDownload, FiSend, FiCheck, FiX } from "react-icons/fi";
import { useApp } from "../../context/AppContext";
import {
  formatCurrency,
  formatDate,
  numberToWords,
} from "../../utils/formatters";
import { downloadElementAsPdf } from "../../utils/pdf";
import {
  previewQuotation,
  sendQuotation,
  acceptQuotation,
  cancelQuotation,
} from "../../services/quotationService";
import Button from "../../components/common/Button";

// Splits a free-text description into bullet lines
const toBulletLines = (text) =>
  (text || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const QuotationPreview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { settings } = useApp();
  const [quotation, setQuotation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const sheetRef = useRef(null);

  useEffect(() => {
    const loadPreview = async () => {
      setLoading(true);
      try {
        const data = await previewQuotation(id);
        setQuotation(data);
      } catch (error) {
        console.error(error);
        toast.error("Failed to load quotation preview");
      } finally {
        setLoading(false);
      }
    };

    if (id) loadPreview();
  }, [id]);

  const handleSend = async () => {
    try {
      await sendQuotation(id);
      toast.success("Quotation sent successfully");
      const data = await previewQuotation(id);
      setQuotation(data);
    } catch (error) {
      toast.error("Failed to send quotation");
    }
  };

  const handleAccept = async () => {
    try {
      const result = await acceptQuotation(id);
      if (result?.invoice) {
        toast.success(
          `Quotation accepted — Invoice ${result.invoice.invoiceNo} generated`,
        );
        navigate(`/invoices/${result.invoice.id}/preview`);
        return;
      }
      toast.success("Quotation marked as Accepted");
      const data = await previewQuotation(id);
      setQuotation(data);
    } catch (error) {
      toast.error("Failed to accept quotation");
    }
  };

  const handleCancel = async () => {
    try {
      await cancelQuotation(id);
      toast.success("Quotation cancelled");
      const data = await previewQuotation(id);
      setQuotation(data);
    } catch (error) {
      toast.error("Failed to cancel quotation");
    }
  };

  const handleDownload = async () => {
    if (!sheetRef.current) return;
    setDownloading(true);
    try {
      await downloadElementAsPdf(
        sheetRef.current,
        quotation?.quotationNo
          ? `Quotation-${quotation.quotationNo}`
          : "Quotation",
      );
    } catch (error) {
      toast.error("Failed to generate PDF. Please try printing instead.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading)
    return <div className="py-12 text-center">Loading preview...</div>;
  if (!quotation)
    return (
      <div className="py-12 text-center text-red-500">Quotation not found</div>
    );

  const reductions = 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <style>{`
        @media print {
          @page { size: A4; margin: 12mm; }
          body * { visibility: hidden; }
          #quotation-sheet, #quotation-sheet * { visibility: visible; }
          #quotation-sheet {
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

      <div className="flex items-center justify-between no-print">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            onClick={() => navigate("/quotations")}
            icon={<FiArrowLeft size={18} />}
          >
            Back to Quotations
          </Button>
          <h1 className="text-2xl font-bold">Quotation Preview</h1>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            icon={<FiDownload size={18} />}
            onClick={handleDownload}
            loading={downloading}
          >
            Download PDF
          </Button>
          {quotation.status === "Draft" && (
            <Button onClick={handleSend} icon={<FiSend size={18} />}>
              Send Quotation
            </Button>
          )}
          {quotation.status === "Sent" && (
            <>
              <Button
                variant="success"
                onClick={handleAccept}
                icon={<FiCheck size={18} />}
              >
                Mark Accepted
              </Button>
              <Button
                variant="danger"
                onClick={handleCancel}
                icon={<FiX size={18} />}
              >
                Cancel
              </Button>
            </>
          )}
        </div>
      </div>

      <div
        id="quotation-sheet"
        ref={sheetRef}
        className="bg-white rounded-xl shadow-card border border-border overflow-hidden"
      >
        {/* ===== HEADER ===== */}
        <div className="px-8 sm:px-10 pt-8 pb-4">
          <div className="flex items-start justify-between gap-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
                Quotation
              </h1>
              <p className="mt-1 text-sm font-semibold text-amber-700 tracking-wide uppercase">
                {quotation.company?.company_name || settings?.company_name || "HIGH CLICK STUDIO"}
              </p>
              {(quotation.company?.tagline || settings?.tagline) && (
                <p className="text-xs text-gray-500 mt-0.5">
                  {quotation.company?.tagline || settings?.tagline}
                </p>
              )}
            </div>
            <div className="flex-shrink-0 text-right">
              {(quotation.company?.logo_url || settings?.logo_url) ? (
                <img
                  src={quotation.company?.logo_url || settings?.logo_url}
                  alt={quotation.company?.company_name || "Logo"}
                  className="h-14 sm:h-16 w-auto object-contain ml-auto"
                />
              ) : (
                <div className="h-14 w-14 rounded-full bg-amber-600 text-white flex items-center justify-center text-xl font-bold ml-auto">
                  HC
                </div>
              )}
            </div>
          </div>
          <div className="mt-5 h-1 w-full rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-200" />
        </div>

        {/* ===== META ROW ===== */}
        <div className="mx-8 sm:mx-10 mt-4 mb-5 border border-gray-200 rounded-lg overflow-hidden text-sm">
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-gray-200">
            <div className="px-3 py-2.5 bg-gray-50">
              <div className="text-[11px] uppercase tracking-wide text-gray-500 font-medium">Quotation No</div>
              <div className="font-semibold text-gray-900 mt-0.5">{quotation.quotationNo}</div>
            </div>
            <div className="px-3 py-2.5 bg-gray-50">
              <div className="text-[11px] uppercase tracking-wide text-gray-500 font-medium">Quotation Date</div>
              <div className="font-semibold text-gray-900 mt-0.5">{formatDate(quotation.quotationDate)}</div>
            </div>
            <div className="px-3 py-2.5 bg-gray-50">
              <div className="text-[11px] uppercase tracking-wide text-gray-500 font-medium">Valid Until</div>
              <div className="font-semibold text-gray-900 mt-0.5">{formatDate(quotation.validUntil || quotation.dueDate) || "—"}</div>
            </div>
            <div className="px-3 py-2.5 bg-gray-50">
              <div className="text-[11px] uppercase tracking-wide text-gray-500 font-medium">Status</div>
              <div className="font-semibold text-gray-900 mt-0.5">{quotation.status}</div>
            </div>
          </div>
        </div>

        {/* ===== FROM / FOR ===== */}
        <div className="mx-8 sm:mx-10 mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/70">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-2">
              Quotation From
            </h3>
            <div className="space-y-0.5 text-sm text-gray-700">
              <div className="font-semibold text-gray-900">
                {quotation.company?.company_name || "Your Company Name"}
              </div>
              {quotation.company?.tagline && (
                <div className="text-xs text-gray-500 italic">{quotation.company.tagline}</div>
              )}
              {quotation.company?.address && (
                <div className="whitespace-pre-line text-xs leading-relaxed mt-1">{quotation.company.address}</div>
              )}
              <div className="mt-1.5 space-y-0.5 text-xs">
                {quotation.company?.gstin && (
                  <div><span className="font-medium text-gray-600">GSTIN:</span> {quotation.company.gstin}</div>
                )}
                {quotation.company?.pan && (
                  <div><span className="font-medium text-gray-600">PAN:</span> {quotation.company.pan}</div>
                )}
                {quotation.company?.email && (
                  <div><span className="font-medium text-gray-600">Email:</span> {quotation.company.email}</div>
                )}
                {quotation.company?.phone && (
                  <div><span className="font-medium text-gray-600">Ph:</span> {quotation.company.phone}</div>
                )}
              </div>
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/70">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-2">
              Quotation For
            </h3>
            <div className="space-y-0.5 text-sm text-gray-700">
              <div className="font-semibold text-gray-900">{quotation.customerName}</div>
              {quotation.customerAddress && (
                <div className="whitespace-pre-line text-xs leading-relaxed mt-1">{quotation.customerAddress}</div>
              )}
              <div className="mt-1.5 space-y-0.5 text-xs">
                {quotation.customerGstin && (
                  <div><span className="font-medium text-gray-600">GSTIN:</span> {quotation.customerGstin}</div>
                )}
                {quotation.customerEmail && (
                  <div><span className="font-medium text-gray-600">Email:</span> {quotation.customerEmail}</div>
                )}
                {quotation.customerPhone && (
                  <div><span className="font-medium text-gray-600">Ph:</span> {quotation.customerPhone}</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ===== PROJECT SCOPE META DETAILS ===== */}
        {(quotation.clientBrand || quotation.projectScope || quotation.volumeAngles || quotation.durationCrew) && (
          <div className="mx-8 sm:mx-10 mb-6">
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-amber-600 text-white px-4 py-2 text-xs font-bold uppercase tracking-wider">
                Project Scope Meta Details
              </div>
              <table className="w-full text-sm">
                <tbody>
                  {quotation.clientBrand && (
                    <tr className="border-b border-gray-100">
                      <td className="px-4 py-2.5 font-medium text-gray-600 w-40 bg-gray-50 align-top">Client / Brand</td>
                      <td className="px-4 py-2.5 text-gray-900">{quotation.clientBrand}</td>
                    </tr>
                  )}
                  {quotation.projectScope && (
                    <tr className="border-b border-gray-100">
                      <td className="px-4 py-2.5 font-medium text-gray-600 w-40 bg-gray-50 align-top">Project Scope</td>
                      <td className="px-4 py-2.5 text-gray-900 whitespace-pre-line">{quotation.projectScope}</td>
                    </tr>
                  )}
                  {quotation.volumeAngles && (
                    <tr className="border-b border-gray-100">
                      <td className="px-4 py-2.5 font-medium text-gray-600 w-40 bg-gray-50 align-top">Volume & Angles</td>
                      <td className="px-4 py-2.5 text-gray-900">{quotation.volumeAngles}</td>
                    </tr>
                  )}
                  {quotation.durationCrew && (
                    <tr className="border-b border-gray-100 last:border-b-0">
                      <td className="px-4 py-2.5 font-medium text-gray-600 w-40 bg-gray-50 align-top">Duration / Crew</td>
                      <td className="px-4 py-2.5 text-gray-900">{quotation.durationCrew}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {quotation.notes && (
          <div className="mx-8 sm:mx-10 mb-6">
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-gray-100 text-gray-700 px-4 py-2 text-xs font-bold uppercase tracking-wider">
                Notes
              </div>
              <div className="px-4 py-3 text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                {quotation.notes}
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
                {(quotation.items || []).length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-gray-400">
                      No line items
                    </td>
                  </tr>
                ) : (
                  (quotation.items || []).map((item, i) => (
                    <tr
                      key={item.id ?? i}
                      className="border-b border-gray-100 last:border-b-0 align-top"
                    >
                      <td className="py-3 px-3 font-medium text-gray-900">
                        {item.name}
                      </td>
                      <td className="py-3 px-3 text-gray-600 text-xs leading-relaxed">
                        {item.description ? (
                          <ul className="list-disc list-inside space-y-0.5">
                            {toBulletLines(item.description).map((line, li) => (
                              <li key={li}>{line}</li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-gray-400">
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
                              .join(" · ") || "—"}
                          </span>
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
            <span className="uppercase">
              {numberToWords(quotation.grandTotal)}
            </span>
          </div>
          <div className="w-full sm:w-80 border border-gray-200 rounded-lg overflow-hidden text-sm">
            {[
              { label: "Subtotal (Taxable Amount)", value: quotation.subtotal },
              { label: "CGST", value: quotation.cgst || 0 },
              { label: "SGST", value: quotation.sgst || 0 },
              ...(Number(quotation.igst) > 0
                ? [{ label: "IGST", value: quotation.igst }]
                : []),
              {
                label: "Discount",
                value: quotation.discount || 0,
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
              <span>{formatCurrency(quotation.grandTotal)}</span>
            </div>
          </div>
        </div>

        {/* ===== TERMS ===== */}
        {quotation.terms && (
          <div className="mx-8 sm:mx-10 mb-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-2">
              Terms & Conditions
            </h4>
            <ol className="list-decimal list-inside text-xs text-gray-600 space-y-1.5 leading-relaxed">
              {quotation.terms
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line, i) => {
                  const cleaned = line.replace(/^\d+[\.\)\-]\s*/, "");
                  return <li key={i}>{cleaned}</li>;
                })}
            </ol>
          </div>
        )}

        {/* ===== FOOTER ===== */}
        <div className="px-8 sm:px-10 pb-8 pt-2">
          <div className="border-t border-dashed border-gray-200 pt-4 text-center text-xs text-gray-500 space-y-1">
            <p>
              This is an electronically generated document. No signature is required.
            </p>
            {(quotation.company?.email || quotation.company?.phone) && (
              <p>
                For any enquiry, reach us via email at{" "}
                <span className="font-medium text-gray-700">
                  {quotation.company?.email}
                </span>
                {quotation.company?.phone && (
                  <>
                    {" "}or call{" "}
                    <span className="font-medium text-gray-700">
                      {quotation.company.phone}
                    </span>
                  </>
                )}
              </p>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default QuotationPreview;
matchPath;
