import { CURRENCY } from '../constants';

export const formatCurrency = (amount, symbol = CURRENCY.symbol) => {
  const num = parseFloat(amount) || 0;
  return `${symbol}${num.toLocaleString(CURRENCY.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatDateInput = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toISOString().split('T')[0];
};

export const addDays = (dateStr, days) => {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

export const numberToWords = (num) => {
  const ones = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE',
    'TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN'];
  const tens = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];

  const convertHundreds = (n) => {
    if (n === 0) return '';
    if (n < 20) return ones[n] + ' ';
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '') + ' ';
    return ones[Math.floor(n / 100)] + ' HUNDRED ' + convertHundreds(n % 100);
  };

  if (num === 0) return 'ZERO RUPEES ONLY';

  const n = Math.floor(num);
  const paise = Math.round((num - n) * 100);

  let words = '';
  if (n >= 10000000) {
    words += convertHundreds(Math.floor(n / 10000000)) + 'CRORE ';
    words += convertHundreds(Math.floor((n % 10000000) / 100000));
    if (Math.floor((n % 10000000) / 100000)) words += 'LAKH ';
  } else if (n >= 100000) {
    words += convertHundreds(Math.floor(n / 100000)) + 'LAKH ';
  }

  if (n >= 1000) {
    words += convertHundreds(Math.floor((n % 100000) / 1000)) + 'THOUSAND ';
  }

  words += convertHundreds(n % 1000);

  words = words.trim() + ' RUPEES';
  if (paise > 0) {
    words += ' AND ' + convertHundreds(paise).trim() + ' PAISE';
  }
  words += ' ONLY';

  return words;
};

export const generateDocumentNumber = (prefix, year, sequence) => {
  const y = year || new Date().getFullYear();
  const seq = String(sequence || 1).padStart(4, '0');
  return `${prefix}${y}${seq}`;
};

export const truncate = (str, n = 30) => {
  if (!str) return '';
  return str.length > n ? str.slice(0, n - 1) + '…' : str;
};
