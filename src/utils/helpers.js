import DOMPurify from "dompurify";

export const sanitize = (str) => {
  if (typeof str !== "string") return str;
  return DOMPurify.sanitize(str, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
};

export const classNames = (...classes) => classes.filter(Boolean).join(" ");

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const debounce = (fn, delay) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

export const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

export const generateId = () =>
  Math.random().toString(36).slice(2, 9) + Date.now().toString(36);

export const groupBy = (arr, key) =>
  arr.reduce((acc, item) => {
    const group = item[key];
    if (!acc[group]) acc[group] = [];
    acc[group].push(item);
    return acc;
  }, {});

export const sumBy = (arr, key) =>
  arr.reduce((sum, item) => sum + (parseFloat(item[key]) || 0), 0);

export const sortBy = (arr, key, dir = "asc") =>
  [...arr].sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];
    if (aVal < bVal) return dir === "asc" ? -1 : 1;
    if (aVal > bVal) return dir === "asc" ? 1 : -1;
    return 0;
  });

export const paginate = (arr, page, perPage) => {
  const start = (page - 1) * perPage;
  return arr.slice(start, start + perPage);
};

export const filterSearch = (arr, query, fields) => {
  if (!query) return arr;
  const q = query.toLowerCase();
  return arr.filter((item) =>
    fields.some((field) => {
      const val = item[field];
      return val && String(val).toLowerCase().includes(q);
    }),
  );
};

export const calcLineTotal = (qty, rate) =>
  parseFloat(qty || 0) * parseFloat(rate || 0);

export const calcGst = (amount, gstRate, type = "igst") => {
  const rate = parseFloat(gstRate) / 100;
  const total = parseFloat(amount) * rate;
  if (type === "igst") return { igst: total, cgst: 0, sgst: 0 };
  return { igst: 0, cgst: total / 2, sgst: total / 2 };
};

export const calcDocumentTotals = (items, discount = 0, useIgst = false) => {
  let subtotal = 0;
  let totalCgst = 0;
  let totalSgst = 0;
  let totalIgst = 0;
  let itemDiscountTotal = 0;

  items.forEach((item) => {
    const lineAmt = calcLineTotal(item.quantity, item.rate);
    const itemDiscount = parseFloat(item.discount) || 0;
    itemDiscountTotal += itemDiscount;
    const taxable = Math.max(lineAmt - itemDiscount, 0);
    subtotal += taxable;
    const gst = calcGst(taxable, item.gstRate || 0, useIgst ? "igst" : "split");
    totalCgst += gst.cgst;
    totalSgst += gst.sgst;
    totalIgst += gst.igst;
  });

  const discountAmt = parseFloat(discount) || 0;
  const grandTotal = Math.max(
    subtotal + totalCgst + totalSgst + totalIgst - discountAmt,
    0,
  );

  return {
    subtotal,
    cgst: totalCgst,
    sgst: totalSgst,
    igst: totalIgst,
    discount: discountAmt,
    itemDiscountTotal,
    totalDiscount: itemDiscountTotal + discountAmt,
    grandTotal,
  };
};
