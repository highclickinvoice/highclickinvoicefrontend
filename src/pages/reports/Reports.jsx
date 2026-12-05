import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import { FiBarChart2, FiTrendingUp, FiFileText } from "react-icons/fi";
import { formatCurrency } from "../../utils/formatters";
import Card from "../../components/common/Card";
import reportService from "../../services/reportService";

const TABS = ["Revenue", "Customer Wise", "Invoice Wise", "Quotation Wise"];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white border border-border rounded-xl shadow-modal p-3 text-sm">
        <p className="font-medium text-gray-700 mb-1">{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color }} className="text-xs">
            {p.name}:{" "}
            {typeof p.value === "number" &&
            p.name.toLowerCase().includes("revenue")
              ? formatCurrency(p.value)
              : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Reports = () => {
  const [tab, setTab] = useState("Revenue");
  const [loading, setLoading] = useState(true);

  const [dashboard, setDashboard] = useState({});
  const [revenueData, setRevenueData] = useState([]);
  const [customerRevenue, setCustomerRevenue] = useState([]);
  const [invoiceData, setInvoiceData] = useState([]);
  const [quotationData, setQuotationData] = useState([]);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);

        const [dashRes, revRes, custRes, invRes, quoRes] = await Promise.all([
          reportService.getDashboard(),
          reportService.getRevenue(),
          reportService.getCustomerWise(),
          reportService.getInvoiceStats(),
          reportService.getQuotationStats(),
        ]);

        setDashboard(dashRes.data);
        setRevenueData(revRes.data);
        setCustomerRevenue(custRes.data);
        setInvoiceData(invRes.data || []);
        setQuotationData(quoRes.data || []);
      } catch (error) {
        console.error("Failed to load reports:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-500">Loading reports & analytics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Reports & Analytics</h2>
        <p className="text-sm text-gray-400 mt-0.5">
          Business performance overview
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface border border-border rounded-xl p-1 w-fit">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t
                ? "bg-white shadow-card text-primary-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Revenue" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                label: "Total Revenue (YTD)",
                value: formatCurrency(dashboard.totalRevenue || 0),
                icon: FiTrendingUp,
                color: "text-primary-600",
              },
              {
                label: "Total Invoices (YTD)",
                value: dashboard.totalInvoices || 0,
                icon: FiFileText,
                color: "text-secondary-400",
              },
              {
                label: "Total Quotations (YTD)",
                value: dashboard.totalQuotations || 0,
                icon: FiBarChart2,
                color: "text-success",
              },
            ].map((s) => (
              <Card key={s.label}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-light flex items-center justify-center">
                    <s.icon size={18} className={s.color} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">{s.label}</p>
                    <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Card>
            <h3 className="font-semibold text-gray-900 mb-4">
              Monthly Revenue
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#colorRev)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      {tab === "Customer Wise" && (
        <div className="space-y-4">
          <Card>
            <h3 className="font-semibold text-gray-900 mb-4">
              Revenue by Customer
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={customerRevenue} layout="vertical">
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#ECECF5"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: "#9CA3AF" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v / 1000}k`}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  tick={{ fontSize: 11, fill: "#6B7280" }}
                  axisLine={false}
                  tickLine={false}
                  width={70}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  dataKey="revenue"
                  name="revenue"
                  fill="#6C3CF0"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      {tab === "Invoice Wise" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <h3 className="font-semibold text-gray-900 mb-4">Invoice Status</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={invoiceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {invoiceData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}

      {tab === "Quotation Wise" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <h3 className="font-semibold text-gray-900 mb-4">
              Quotation Status
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={quotationData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {quotationData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Reports;
