// Extracts a human-readable message from a DRF/axios error response.
// Handles: {message: "..."}, {field: ["error"]}, {field: "error"}, ["error"], "error"
export const getApiErrorMessage = (
  error,
  fallback = "Something went wrong.",
) => {
  const data = error?.response?.data;

  if (!data) return fallback;
  if (typeof data === "string") return data;
  if (data.message) return data.message;
  if (data.detail) return data.detail;

  if (Array.isArray(data)) {
    return data[0] || fallback;
  }

  // Recursively dig into nested DRF error shapes, e.g. quotation/invoice
  // item errors: {items: [{name: ["This field may not be blank."]}]}
  const findFirstMessage = (value) => {
    if (typeof value === "string") return value;
    if (Array.isArray(value)) {
      for (const entry of value) {
        const found = findFirstMessage(entry);
        if (found) return found;
      }
      return null;
    }
    if (value && typeof value === "object") {
      for (const key of Object.keys(value)) {
        const found = findFirstMessage(value[key]);
        if (found) return found;
      }
    }
    return null;
  };

  if (typeof data === "object") {
    const message = findFirstMessage(data);
    if (message) return message;
  }

  return fallback;
};
