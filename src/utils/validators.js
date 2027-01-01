// Reusable client-side validation helpers.
// Each `validateX` function returns an error string, or "" when the value is valid.
// Keeping these in one place means every form (Registration, Login, CarForm)
// shows consistent, specific messages instead of relying on the browser's
// generic HTML5 validation bubbles.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Accepts common Malaysian mobile/landline formats: 012-345 6789, 0123456789, +6012-3456789
const PHONE_RE = /^(\+?6?0)[0-9\- ]{8,13}$/;
const CURRENT_YEAR = new Date().getFullYear();

export function validateRequired(value, label) {
  if (!value || !String(value).trim()) return `${label} is required.`;
  return "";
}

export function validateName(value) {
  if (!value || !value.trim()) return "Full name is required.";
  if (value.trim().length < 2) return "Full name must be at least 2 characters.";
  if (!/^[a-zA-Z\s.'-]+$/.test(value)) return "Full name can only contain letters and spaces.";
  return "";
}

export function validateEmail(value) {
  if (!value || !value.trim()) return "Email is required.";
  if (!EMAIL_RE.test(value.trim())) return "Enter a valid email address.";
  return "";
}

export function validatePassword(value) {
  if (!value) return "Password is required.";
  if (value.length < 6) return "Password must be at least 6 characters.";
  if (!/[a-zA-Z]/.test(value) || !/[0-9]/.test(value)) {
    return "Password must contain at least one letter and one number.";
  }
  return "";
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return "Please confirm your password.";
  if (password !== confirmPassword) return "Passwords do not match.";
  return "";
}

export function validatePhone(value) {
  if (!value || !value.trim()) return ""; // phone is optional
  if (!PHONE_RE.test(value.trim())) {
    return "Enter a valid phone number, e.g. 012-345 6789.";
  }
  return "";
}

export function validateYear(value) {
  if (value === "" || value === null || value === undefined) return "Year of registration is required.";
  const year = Number(value);
  if (!Number.isInteger(year)) return "Year must be a whole number.";
  if (year < 1980 || year > CURRENT_YEAR) {
    return `Year must be between 1980 and ${CURRENT_YEAR}.`;
  }
  return "";
}

export function validatePrice(value) {
  if (value === "" || value === null || value === undefined) return "Price is required.";
  const price = Number(value);
  if (Number.isNaN(price)) return "Price must be a number.";
  if (price <= 0) return "Price must be greater than 0.";
  if (price > 10000000) return "Price seems too high — please check the value.";
  return "";
}

export function validateMileage(value) {
  if (value === "" || value === null || value === undefined) return "Mileage is required.";
  const mileage = Number(value);
  if (Number.isNaN(mileage)) return "Mileage must be a number.";
  if (mileage < 0) return "Mileage cannot be negative.";
  if (mileage > 1000000) return "Mileage seems too high — please check the value.";
  return "";
}

export function validateImageUrl(value) {
  if (!value || !value.trim()) return ""; // optional
  const trimmed = value.trim();
  if (trimmed.startsWith("data:image/")) return "";
  try {
    const url = new URL(trimmed);
    if (!/^https?:$/.test(url.protocol)) {
      return "Image URL must start with http:// or https://.";
    }
    return "";
  } catch {
    return "Enter a valid image URL.";
  }
}

export function validateMinMaxPrice(minPrice, maxPrice) {
  if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
    return "Minimum price cannot be greater than maximum price.";
  }
  return "";
}

// Runs a { field: value } object through a { field: validatorFn } map and
// returns a { field: errorMessage } object containing only non-empty errors.
export function runValidators(values, validatorMap) {
  const errors = {};
  Object.entries(validatorMap).forEach(([field, validator]) => {
    const message = validator(values[field], values);
    if (message) errors[field] = message;
  });
  return errors;
}

export function hasErrors(errors) {
  return Object.values(errors).some(Boolean);
}
