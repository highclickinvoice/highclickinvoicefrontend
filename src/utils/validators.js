export const required = (value) => {
  if (!value && value !== 0) return 'This field is required';
  if (typeof value === 'string' && !value.trim()) return 'This field is required';
  return true;
};

export const email = (value) => {
  if (!value) return true;
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(value) || 'Enter a valid email address';
};

export const phone = (value) => {
  if (!value) return true;
  const re = /^[+]?[\d\s\-()]{7,15}$/;
  return re.test(value) || 'Enter a valid phone number';
};

export const gstin = (value) => {
  if (!value) return true;
  const re = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return re.test(value) || 'Enter a valid GSTIN (e.g. 33BJEPA7383Q12T)';
};

export const pan = (value) => {
  if (!value) return true;
  const re = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  return re.test(value) || 'Enter a valid PAN (e.g. BJEPA7383Q)';
};

export const pincode = (value) => {
  if (!value) return true;
  const re = /^[1-9][0-9]{5}$/;
  return re.test(value) || 'Enter a valid 6-digit PIN code';
};

export const minLength = (min) => (value) => {
  if (!value) return true;
  return value.length >= min || `Minimum ${min} characters required`;
};

export const maxLength = (max) => (value) => {
  if (!value) return true;
  return value.length <= max || `Maximum ${max} characters allowed`;
};

export const minValue = (min) => (value) => {
  if (value === '' || value === undefined || value === null) return true;
  return parseFloat(value) >= min || `Minimum value is ${min}`;
};

export const maxValue = (max) => (value) => {
  if (value === '' || value === undefined || value === null) return true;
  return parseFloat(value) <= max || `Maximum value is ${max}`;
};

export const passwordStrength = (value) => {
  if (!value) return 'Password is required';
  if (value.length < 8) return 'Password must be at least 8 characters';
  return true;
};

export const composeValidators = (...validators) => (value) => {
  for (const v of validators) {
    const result = v(value);
    if (result !== true) return result;
  }
  return true;
};
