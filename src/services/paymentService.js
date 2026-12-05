import api from "./api";

// GET /api/invoices/payments/
// Lists every payment recorded across all invoices.
export const fetchPayments = async () => {
  const { data } = await api.get("/invoices/payments/");
  const list = Array.isArray(data) ? data : (data.results ?? []);

  return list.map((p) => ({
    id: p.id,
    invoiceId: p.invoiceId,
    invoiceNo: p.invoiceNo,
    customerName: p.customerName,
    amount: p.amount,
    method: p.method,
    reference: p.reference,
    notes: p.notes,
    date: p.paymentDate,
    createdAt: p.created_at,
  }));
};
