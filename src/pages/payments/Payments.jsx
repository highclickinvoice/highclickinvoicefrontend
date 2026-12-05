import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { FiCreditCard, FiFilter } from "react-icons/fi";
import { useApp } from "../../context/AppContext";
import reportService from "../../services/reportService";
import { formatCurrency, formatDate } from "../../utils/formatters";
import { filterSearch, paginate } from "../../utils/helpers";
import Card from "../../components/common/Card";
import SearchBox from "../../components/common/SearchBox";
import Pagination from "../../components/common/Pagination";
import EmptyState from "../../components/common/EmptyState";

const METHOD_BADGES = {
  "Bank Transfer": "bg-blue-100 text-blue-700",
  UPI: "bg-purple-100 text-purple-700",
  Cash: "bg-green-100 text-green-700",
  Cheque: "bg-orange-100 text-orange-700",
  Card: "bg-gray-100 text-gray-700",
};

const Payments = () => {
  const { payments } = useApp();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Outstanding — pulled live from the backend's aggregate dashboard stats
  // (sum of Invoice.balance across every invoice, computed server-side),
  // instead of being summed client-side from stale/mock invoice data.
  const [outstanding, setOutstanding] = useState(0);
  const [outstandingLoading, setOutstandingLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    reportService
      .getDashboard()
      .then(({ data }) => {
        if (isMounted) setOutstanding(data?.pendingPayments || 0);
      })
      .catch(() => {
        if (isMounted) setOutstanding(0);
      })
      .finally(() => {
        if (isMounted) setOutstandingLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // customerName already comes straight from the backend's PaymentSerializer
  // (invoice.customer_name), so no client-side join against invoices is needed.
  const filtered = useMemo(
    () =>
      filterSearch(payments, search, [
        "invoiceNo",
        "customerName",
        "method",
        "reference",
      ]),
    [payments, search],
  );

  const paginated = useMemo(
    () => paginate(filtered, page, perPage),
    [filtered, page, perPage],
  );

  const totalCollected = payments.reduce((s, p) => s + (p.amount || 0), 0);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Payments</h2>
        <p className="text-sm text-gray-400 mt-0.5">
          {payments.length} payment records
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: "Total Collected",
            value: formatCurrency(totalCollected),
            color: "text-success",
            bg: "bg-emerald-50",
          },
          {
            label: "Total Payments",
            value: payments.length,
            color: "text-primary-600",
            bg: "bg-primary-50",
          },
          {
            label: "Outstanding",
            value: outstandingLoading ? "…" : formatCurrency(outstanding),
            color: "text-danger",
            bg: "bg-red-50",
          },
        ].map((s) => (
          <Card key={s.label} className={`flex items-center gap-4 ${s.bg}`}>
            <div>
              <p className="text-xs text-gray-500 font-medium">{s.label}</p>
              <p className={`text-xl font-bold mt-0.5 ${s.color}`}>{s.value}</p>
            </div>
          </Card>
        ))}
      </div>

      <Card className="!p-0 overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 px-5 py-4 border-b border-border">
          <SearchBox
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search payments..."
            className="w-full sm:w-72"
          />
          <p className="text-xs text-gray-400 sm:ml-auto">
            {filtered.length} results
          </p>
        </div>

        {paginated.length === 0 ? (
          <EmptyState
            icon={<FiCreditCard />}
            title="No payments found"
            description="Payment records will appear here."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {[
                      "Date",
                      "Invoice No",
                      "Customer",
                      "Method",
                      "Reference",
                      "Amount",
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
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                        {formatDate(p.date)}
                      </td>
                      <td className="px-4 py-3 text-primary-600 font-medium whitespace-nowrap">
                        {p.invoiceNo}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {p.customerName}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`badge ${METHOD_BADGES[p.method] || "bg-gray-100 text-gray-600"}`}
                        >
                          {p.method}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 font-mono text-xs">
                        {p.reference || "—"}
                      </td>
                      <td className="px-4 py-3 font-semibold text-success whitespace-nowrap">
                        {formatCurrency(p.amount)}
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
    </div>
  );
};

export default Payments;
