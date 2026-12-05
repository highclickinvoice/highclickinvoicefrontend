import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  FiFileText,
  FiCreditCard,
  FiDollarSign,
  FiClock,
  FiPlus,
  FiUser,
  FiPackage,
} from "react-icons/fi";
import reportService from "../../services/reportService";
import { fetchInvoices } from "../../services/invoiceService";
import { fetchQuotations } from "../../services/quotationService";
import { getApiErrorMessage } from "../../utils/apiError";
import { formatCurrency, formatDate } from "../../utils/formatters";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import Loader from "../../components/common/Loader";
import { staggerContainer, staggerItem } from "../../animations/variants";

const StatCard = ({ label, value, icon: Icon, color, prefix = "" }) => {
  return (
    <motion.div variants={staggerItem}>
      <Card className="relative overflow-hidden">
        <div className="flex items-start justify-between mb-4">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}
          >
            <Icon size={20} className="text-white" />
          </div>
        </div>
        <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">
          {label}
        </p>
        <p className="text-2xl font-bold text-gray-900">
          {prefix}
          {value}
        </p>
      </Card>
    </motion.div>
  );
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white border border-border rounded-xl shadow-modal p-3 text-sm">
        <p className="font-medium text-gray-700 mb-1">{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color }} className="text-xs">
            {p.name}: {p.name === "revenue" ? formatCurrency(p.value) : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// Backend /reports/revenue/ returns [{ month: "2026-01-01", revenue, invoices }]
// grouped by calendar month — reshape it for the chart's X axis label.
const toChartMonth = (row) => ({
  ...row,
  month: row.month
    ? new Date(row.month).toLocaleDateString("en-US", { month: "short" })
    : "",
});

const Dashboard = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [invoiceStatusData, setInvoiceStatusData] = useState([]);
  const [recentQuotations, setRecentQuotations] = useState([]);
  const [recentInvoices, setRecentInvoices] = useState([]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, revRes, invStatsRes, quotationsRes, invoicesRes] =
        await Promise.all([
          reportService.getDashboard(),
          reportService.getRevenue(),
          reportService.getInvoiceStats(),
          fetchQuotations({ page: 1, perPage: 5, ordering: "-created_at" }),
          fetchInvoices({ page: 1, perPage: 5, ordering: "-created_at" }),
        ]);

      setStats(dashRes.data);
      setRevenueData((revRes.data || []).map(toChartMonth));
      setInvoiceStatusData(invStatsRes.data || []);
      setRecentQuotations(quotationsRes.results || []);
      setRecentInvoices(invoicesRes.results || []);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to load dashboard data."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader size="lg" label="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <StatCard
          label="Total Quotations"
          value={stats?.totalQuotations ?? 0}
          icon={FiFileText}
          color="bg-primary-500"
        />
        <StatCard
          label="Total Invoices"
          value={stats?.totalInvoices ?? 0}
          icon={FiCreditCard}
          color="bg-secondary-400"
        />
        <StatCard
          label="Total Revenue"
          value={formatCurrency(stats?.totalRevenue ?? 0)}
          icon={FiDollarSign}
          color="bg-success"
        />
        <StatCard
          label="Pending Payments"
          value={formatCurrency(stats?.pendingPayments ?? 0)}
          icon={FiClock}
          color="bg-warning"
        />
      </motion.div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-900">Revenue Overview</h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Monthly revenue for the year
              </p>
            </div>
          </div>
          {revenueData.length === 0 ? (
            <p className="text-sm text-gray-400 py-16 text-center">
              No revenue data yet.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart
                data={revenueData}
                margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6C3CF0" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#6C3CF0" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#ECECF5"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "#9CA3AF" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#9CA3AF" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v / 1000}k`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="revenue"
                  stroke="#6C3CF0"
                  strokeWidth={2.5}
                  fill="url(#colorRevenue)"
                  dot={false}
                  activeDot={{ r: 4, fill: "#6C3CF0" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Invoice Status Chart */}
        <Card>
          <div className="mb-4">
            <h3 className="font-semibold text-gray-900">Invoice Status</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Distribution by status
            </p>
          </div>
          {invoiceStatusData.length === 0 ? (
            <p className="text-sm text-gray-400 py-12 text-center">
              No invoices yet.
            </p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={invoiceStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                    paddingAngle={3}
                  >
                    {invoiceStatusData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => [v, ""]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {invoiceStatusData.map((d) => (
                  <div key={d.name} className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: d.color }}
                    />
                    <span className="text-xs text-gray-500">
                      {d.name} ({d.value})
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="!p-4">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
          Quick Actions
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            onClick={() => navigate("/quotations/create")}
            icon={<FiPlus size={13} />}
          >
            New Quotation
          </Button>
          <Button
            size="sm"
            onClick={() => navigate("/invoices/create")}
            icon={<FiPlus size={13} />}
            variant="secondary"
          >
            New Invoice
          </Button>
          <Button
            size="sm"
            onClick={() => navigate("/customers")}
            icon={<FiUser size={13} />}
            variant="secondary"
          >
            Add Customer
          </Button>
          <Button
            size="sm"
            onClick={() => navigate("/products")}
            icon={<FiPackage size={13} />}
            variant="secondary"
          >
            Add Product
          </Button>
        </div>
      </Card>

      {/* Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Quotations */}
        <Card className="!p-0 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h3 className="font-semibold text-gray-900">Recent Quotations</h3>
            <button
              onClick={() => navigate("/quotations")}
              className="text-xs text-primary-500 hover:text-primary-700 font-medium"
            >
              View All
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["Quotation No", "Customer", "Date", "Amount", "Status"].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {recentQuotations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-sm text-gray-400"
                    >
                      No quotations yet.
                    </td>
                  </tr>
                ) : (
                  recentQuotations.map((q, i) => (
                    <motion.tr
                      key={q.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => navigate(`/quotations/${q.id}/preview`)}
                      className="border-b border-border/50 hover:bg-hover transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3 text-primary-600 font-medium whitespace-nowrap">
                        {q.quotationNo}
                      </td>
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                        {q.customerName}
                      </td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                        {formatDate(q.quotationDate)}
                      </td>
                      <td className="px-4 py-3 text-gray-700 font-medium whitespace-nowrap">
                        {formatCurrency(q.grandTotal)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge status={q.status} />
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Recent Invoices */}
        <Card className="!p-0 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h3 className="font-semibold text-gray-900">Recent Invoices</h3>
            <button
              onClick={() => navigate("/invoices")}
              className="text-xs text-primary-500 hover:text-primary-700 font-medium"
            >
              View All
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["Invoice No", "Customer", "Date", "Amount", "Status"].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {recentInvoices.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-sm text-gray-400"
                    >
                      No invoices yet.
                    </td>
                  </tr>
                ) : (
                  recentInvoices.map((inv, i) => (
                    <motion.tr
                      key={inv.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => navigate(`/invoices/${inv.id}/preview`)}
                      className="border-b border-border/50 hover:bg-hover transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3 text-primary-600 font-medium whitespace-nowrap">
                        {inv.invoiceNo}
                      </td>
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                        {inv.customerName}
                      </td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                        {formatDate(inv.invoiceDate)}
                      </td>
                      <td className="px-4 py-3 text-gray-700 font-medium whitespace-nowrap">
                        {formatCurrency(inv.grandTotal)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge status={inv.status} />
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
