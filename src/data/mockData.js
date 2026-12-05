export const mockCustomers = [
  { id: 1, name: 'Arun Kumar', email: 'arun@example.com', phone: '+91 98765 43210', gstin: '33AAAAA0000A1Z5', pan: 'AAAAA0000A', address: 'Chennai', city: 'Chennai', state: 'Tamil Nadu', pincode: '600020', country: 'India', totalQuotations: 5, totalInvoices: 3, totalRevenue: 125000, createdAt: '2025-01-15' },
  { id: 2, name: 'Priya Sharma', email: 'priya@example.com', phone: '+91 87654 32109', gstin: '', pan: 'BBBBB1111B', address: 'Bangalore', city: 'Bangalore', state: 'Karnataka', pincode: '560001', country: 'India', totalQuotations: 3, totalInvoices: 2, totalRevenue: 75000, createdAt: '2025-02-10' },
  { id: 3, name: 'Ravi Menon', email: 'ravi@example.com', phone: '+91 76543 21098', gstin: '29CCCCC2222C1Z3', pan: 'CCCCC2222C', address: 'Coimbatore', city: 'Coimbatore', state: 'Tamil Nadu', pincode: '641001', country: 'India', totalQuotations: 4, totalInvoices: 4, totalRevenue: 180000, createdAt: '2025-01-20' },
  { id: 4, name: 'Meera Iyer', email: 'meera@example.com', phone: '+91 65432 10987', gstin: '', pan: 'DDDDD3333D', address: 'Hyderabad', city: 'Hyderabad', state: 'Telangana', pincode: '500001', country: 'India', totalQuotations: 2, totalInvoices: 1, totalRevenue: 60000, createdAt: '2025-03-05' },
  { id: 5, name: 'Vikram Singh', email: 'vikram@example.com', phone: '+91 54321 09876', gstin: '07EEEEE4444E1Z1', pan: 'EEEEE4444E', address: 'Delhi', city: 'New Delhi', state: 'Delhi', pincode: '110001', country: 'India', totalQuotations: 6, totalInvoices: 5, totalRevenue: 245000, createdAt: '2024-12-01' },
  { id: 6, name: 'Ananya Reddy', email: 'ananya@example.com', phone: '+91 43210 98765', gstin: '36FFFFF5555F1Z9', pan: 'FFFFF5555F', address: 'Vizag', city: 'Visakhapatnam', state: 'Andhra Pradesh', pincode: '530001', country: 'India', totalQuotations: 2, totalInvoices: 2, totalRevenue: 95000, createdAt: '2025-04-12' },
  { id: 7, name: 'Suresh Babu', email: 'suresh@example.com', phone: '+91 32109 87654', gstin: '', pan: 'GGGGG6666G', address: 'Madurai', city: 'Madurai', state: 'Tamil Nadu', pincode: '625001', country: 'India', totalQuotations: 1, totalInvoices: 0, totalRevenue: 0, createdAt: '2025-05-20' },
  { id: 8, name: 'Kavitha Nair', email: 'kavitha@example.com', phone: '+91 21098 76543', gstin: '32HHHHH7777H1Z7', pan: 'HHHHH7777H', address: 'Kochi', city: 'Kochi', state: 'Kerala', pincode: '682001', country: 'India', totalQuotations: 3, totalInvoices: 3, totalRevenue: 135000, createdAt: '2025-02-28' },
];

export const mockProducts = [
  { id: 1, name: 'Bharathanatya Arangetram', description: 'Inclusion of One traditional photographer, One Cine candid photographer, One Cine videographer, 4k resolution edited video', hsnCode: '998392', gstRate: 0, unit: 'Event', rate: 40000, stock: null, category: 'Photography', createdAt: '2025-01-10' },
  { id: 2, name: 'Wedding Photography Premium', description: 'Premium wedding photography and videography package with drone shots', hsnCode: '998392', gstRate: 18, unit: 'Event', rate: 75000, stock: null, category: 'Photography', createdAt: '2025-01-10' },
  { id: 3, name: 'Corporate Event Coverage', description: 'Full-day corporate event photography and videography', hsnCode: '998392', gstRate: 18, unit: 'Day', rate: 25000, stock: null, category: 'Photography', createdAt: '2025-02-15' },
  { id: 4, name: 'Portrait Session', description: 'Professional portrait session - 2 hours, 20 edited photos', hsnCode: '998392', gstRate: 18, unit: 'Session', rate: 8000, stock: null, category: 'Photography', createdAt: '2025-02-20' },
  { id: 5, name: 'Product Photography', description: 'Professional product photography - up to 20 products, white background', hsnCode: '998392', gstRate: 18, unit: 'Set', rate: 12000, stock: null, category: 'Photography', createdAt: '2025-03-01' },
  { id: 6, name: 'Drone Videography', description: 'Aerial drone videography, 4K resolution, 30 minutes edited', hsnCode: '998392', gstRate: 18, unit: 'Session', rate: 15000, stock: null, category: 'Videography', createdAt: '2025-03-10' },
  { id: 7, name: 'Photo Album Printing', description: 'Premium 12x12 inch photo album, 100 pages, flush mount', hsnCode: '4911', gstRate: 12, unit: 'Album', rate: 5000, stock: 50, category: 'Print', createdAt: '2025-04-01' },
  { id: 8, name: 'Video Editing - Basic', description: 'Basic video editing with color correction, up to 1 hour', hsnCode: '998392', gstRate: 18, unit: 'Hour', rate: 2000, stock: null, category: 'Editing', createdAt: '2025-04-15' },
];

export const mockQuotations = [
  { id: 1, quotationNo: 'HCS20260003', customerId: 1, customerName: 'Arun Kumar', date: '2026-06-06', validUntil: '2026-06-20', status: 'Sent', items: [{ productId: 1, name: 'Bharathanatya Arangetram', quantity: 1, rate: 40000, gstRate: 0, discount: 0 }], subtotal: 40000, cgst: 0, sgst: 0, igst: 0, discount: 0, grandTotal: 40000, notes: '', terms: 'Payment is due within specified payment terms.', createdAt: '2026-06-06' },
  { id: 2, quotationNo: 'HCS20260002', customerId: 2, customerName: 'Priya Sharma', date: '2026-06-05', validUntil: '2026-06-19', status: 'Draft', items: [{ productId: 2, name: 'Wedding Photography Premium', quantity: 1, rate: 75000, gstRate: 18, discount: 0 }], subtotal: 75000, cgst: 6750, sgst: 6750, igst: 0, discount: 0, grandTotal: 88500, notes: '', terms: '', createdAt: '2026-06-05' },
  { id: 3, quotationNo: 'HCS20260001', customerId: 3, customerName: 'Ravi Menon', date: '2026-06-03', validUntil: '2026-06-17', status: 'Accepted', items: [{ productId: 3, name: 'Corporate Event Coverage', quantity: 1, rate: 35000, gstRate: 18, discount: 0 }], subtotal: 35000, cgst: 3150, sgst: 3150, igst: 0, discount: 0, grandTotal: 41300, notes: '', terms: '', createdAt: '2026-06-03' },
  { id: 4, quotationNo: 'HCS20260000', customerId: 4, customerName: 'Meera Iyer', date: '2026-06-01', validUntil: '2026-06-15', status: 'Sent', items: [{ productId: 4, name: 'Portrait Session', quantity: 2, rate: 30000, gstRate: 0, discount: 0 }], subtotal: 60000, cgst: 0, sgst: 0, igst: 0, discount: 0, grandTotal: 60000, notes: '', terms: '', createdAt: '2026-06-01' },
  { id: 5, quotationNo: 'HCS20259999', customerId: 5, customerName: 'Vikram Singh', date: '2026-05-28', validUntil: '2026-06-11', status: 'Expired', items: [{ productId: 6, name: 'Drone Videography', quantity: 1, rate: 45000, gstRate: 18, discount: 0 }], subtotal: 45000, cgst: 4050, sgst: 4050, igst: 0, discount: 0, grandTotal: 53100, notes: '', terms: '', createdAt: '2026-05-28' },
  { id: 6, quotationNo: 'HCS20259998', customerId: 6, customerName: 'Ananya Reddy', date: '2026-05-20', validUntil: '2026-06-03', status: 'Accepted', items: [{ productId: 5, name: 'Product Photography', quantity: 1, rate: 12000, gstRate: 18, discount: 0 }], subtotal: 12000, cgst: 1080, sgst: 1080, igst: 0, discount: 0, grandTotal: 14160, notes: '', terms: '', createdAt: '2026-05-20' },
];

export const mockInvoices = [
  { id: 1, invoiceNo: 'INV2026008', customerId: 1, customerName: 'Arun Kumar', invoiceDate: '2026-06-06', dueDate: '2026-06-21', status: 'Paid', paymentTerms: 'net15', items: [{ productId: 1, name: 'Bharathanatya Arangetram', quantity: 1, rate: 40000, gstRate: 0, discount: 0 }], subtotal: 40000, cgst: 0, sgst: 0, igst: 0, discount: 0, grandTotal: 40000, amountPaid: 40000, balance: 0, notes: '', terms: '', createdAt: '2026-06-06' },
  { id: 2, invoiceNo: 'INV2026007', customerId: 2, customerName: 'Priya Sharma', invoiceDate: '2026-06-05', dueDate: '2026-06-20', status: 'Pending', paymentTerms: 'net15', items: [{ productId: 2, name: 'Wedding Photography Premium', quantity: 1, rate: 75000, gstRate: 18, discount: 0 }], subtotal: 75000, cgst: 6750, sgst: 6750, igst: 0, discount: 0, grandTotal: 88500, amountPaid: 0, balance: 88500, notes: '', terms: '', createdAt: '2026-06-05' },
  { id: 3, invoiceNo: 'INV2026006', customerId: 3, customerName: 'Ravi Menon', invoiceDate: '2026-06-03', dueDate: '2026-06-18', status: 'Paid', paymentTerms: 'net15', items: [{ productId: 3, name: 'Corporate Event Coverage', quantity: 1, rate: 35000, gstRate: 18, discount: 0 }], subtotal: 35000, cgst: 3150, sgst: 3150, igst: 0, discount: 0, grandTotal: 41300, amountPaid: 41300, balance: 0, notes: '', terms: '', createdAt: '2026-06-03' },
  { id: 4, invoiceNo: 'INV2026005', customerId: 4, customerName: 'Meera Iyer', invoiceDate: '2026-06-01', dueDate: '2026-06-16', status: 'Pending', paymentTerms: 'net15', items: [{ productId: 4, name: 'Portrait Session', quantity: 2, rate: 30000, gstRate: 0, discount: 0 }], subtotal: 60000, cgst: 0, sgst: 0, igst: 0, discount: 0, grandTotal: 60000, amountPaid: 0, balance: 60000, notes: '', terms: '', createdAt: '2026-06-01' },
  { id: 5, invoiceNo: 'INV2026004', customerId: 5, customerName: 'Vikram Singh', invoiceDate: '2026-05-28', dueDate: '2026-06-12', status: 'Overdue', paymentTerms: 'net15', items: [{ productId: 6, name: 'Drone Videography', quantity: 1, rate: 45000, gstRate: 18, discount: 0 }], subtotal: 45000, cgst: 4050, sgst: 4050, igst: 0, discount: 0, grandTotal: 53100, amountPaid: 0, balance: 53100, notes: '', terms: '', createdAt: '2026-05-28' },
  { id: 6, invoiceNo: 'INV2026003', customerId: 6, customerName: 'Ananya Reddy', invoiceDate: '2026-05-20', dueDate: '2026-06-04', status: 'Partial', paymentTerms: 'net15', items: [{ productId: 5, name: 'Product Photography', quantity: 1, rate: 12000, gstRate: 18, discount: 0 }], subtotal: 12000, cgst: 1080, sgst: 1080, igst: 0, discount: 0, grandTotal: 14160, amountPaid: 7000, balance: 7160, notes: '', terms: '', createdAt: '2026-05-20' },
];

export const mockPayments = [
  { id: 1, invoiceId: 1, invoiceNo: 'INV2026008', customerName: 'Arun Kumar', amount: 40000, date: '2026-06-06', method: 'Bank Transfer', reference: 'TXN123456', notes: 'Full payment' },
  { id: 2, invoiceId: 3, invoiceNo: 'INV2026006', customerName: 'Ravi Menon', amount: 41300, date: '2026-06-03', method: 'UPI', reference: 'UPI987654', notes: 'Full payment' },
  { id: 3, invoiceId: 6, invoiceNo: 'INV2026003', customerName: 'Ananya Reddy', amount: 7000, date: '2026-05-22', method: 'Cash', reference: '', notes: 'Partial payment - advance' },
];

export const mockUsers = [
  { id: 1, name: 'Admin User', email: 'admin@highclick.com', role: 'Admin', status: 'Active', lastLogin: '2026-06-06', createdAt: '2025-01-01', avatar: null },
  { id: 2, name: 'Rajesh Kumar', email: 'rajesh@highclick.com', role: 'Manager', status: 'Active', lastLogin: '2026-06-05', createdAt: '2025-02-15', avatar: null },
  { id: 3, name: 'Sneha Patel', email: 'sneha@highclick.com', role: 'Staff', status: 'Active', lastLogin: '2026-06-04', createdAt: '2025-03-10', avatar: null },
  { id: 4, name: 'Arjun Das', email: 'arjun@highclick.com', role: 'Staff', status: 'Inactive', lastLogin: '2026-05-20', createdAt: '2025-04-01', avatar: null },
];

export const mockRevenueData = [
  { month: 'Jan', revenue: 45000, invoices: 3, quotations: 5 },
  { month: 'Feb', revenue: 72000, invoices: 5, quotations: 7 },
  { month: 'Mar', revenue: 58000, invoices: 4, quotations: 6 },
  { month: 'Apr', revenue: 95000, invoices: 7, quotations: 9 },
  { month: 'May', revenue: 83000, invoices: 6, quotations: 8 },
  { month: 'Jun', revenue: 120000, invoices: 8, quotations: 10 },
  { month: 'Jul', revenue: 67000, invoices: 5, quotations: 7 },
  { month: 'Aug', revenue: 110000, invoices: 7, quotations: 11 },
  { month: 'Sep', revenue: 145000, invoices: 9, quotations: 12 },
  { month: 'Oct', revenue: 98000, invoices: 7, quotations: 9 },
  { month: 'Nov', revenue: 135000, invoices: 10, quotations: 14 },
  { month: 'Dec', revenue: 160000, invoices: 12, quotations: 16 },
];

export const mockInvoiceStatusData = [
  { name: 'Paid', value: 45, color: '#10B981' },
  { name: 'Pending', value: 30, color: '#F59E0B' },
  { name: 'Overdue', value: 15, color: '#EF4444' },
  { name: 'Draft', value: 10, color: '#9CA3AF' },
];

export const mockDashboardStats = {
  totalQuotations: 28,
  totalInvoices: 17,
  totalRevenue: 845000,
  pendingPayments: 215000,
  quotationGrowth: 12,
  invoiceGrowth: 8,
  revenueGrowth: 15,
  paymentGrowth: -5,
};
