/**
 * Input sanitizers & field validators
 */

/** Allow only letters, spaces, dots, hyphens, apostrophes (no digits) */
export function sanitizeTextOnly(value) {
  return String(value ?? '').replace(/[0-9]/g, '');
}

/** Allow only digits (0-9) for mobile numbers */
export function sanitizeMobile(value) {
  return String(value ?? '').replace(/\D/g, '').slice(0, 15);
}

/** Allow only valid positive decimal numbers (no '-', 'e', '+') */
export function sanitizePositiveNumber(value) {
  const cleaned = String(value ?? '').replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length <= 2) return cleaned;
  return `${parts[0]}.${parts.slice(1).join('')}`;
}

/**
 * Validates the 5 client/job fields.
 * Returns an errors object { field: message }.
 */
export function validateClientFields(client) {
  const errors = {};

  if (!client.clientName?.trim()) {
    errors.clientName = 'This field is required';
  } else if (/[0-9]/.test(client.clientName)) {
    errors.clientName = 'Only text characters are allowed';
  }

  if (!client.companyName?.trim()) {
    errors.companyName = 'This field is required';
  }

  if (!client.mobileNo?.trim()) {
    errors.mobileNo = 'This field is required';
  } else if (!/^\d{10,15}$/.test(client.mobileNo.trim())) {
    errors.mobileNo = 'Enter a valid 10-digit mobile number';
  }

  if (!client.location?.trim()) {
    errors.location = 'This field is required';
  } else if (/[0-9]/.test(client.location)) {
    errors.location = 'Only text characters are allowed';
  }

  if (!client.jobName?.trim()) {
    errors.jobName = 'This field is required';
  }

  return errors;
}
