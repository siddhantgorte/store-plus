export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(value, label = 'Name') {
  const trimmed = (value || '').trim();
  if (!trimmed) return `${label} is required`;
  if (trimmed.length < 20) return `${label} must be at least 20 characters (currently ${trimmed.length})`;
  if (trimmed.length > 60) return `${label} must not exceed 60 characters`;
  return '';
}

export function validateEmail(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Email is required';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address';
  if (trimmed.length > 255) return 'Email must not exceed 255 characters';
  return '';
}

export function validateAddress(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Address is required';
  if (trimmed.length > 400) return `Address must not exceed 400 characters (currently ${trimmed.length})`;
  return '';
}

export function getPasswordChecks(value = '') {
  return {
    length: value.length >= 8 && value.length <= 16,
    uppercase: /[A-Z]/.test(value),
    special: /[^A-Za-z0-9]/.test(value),
  };
}

export function validatePassword(value) {
  if (!value) return 'Password is required';
  if (value.length < 8 || value.length > 16) {
    return 'Password must be between 8 and 16 characters';
  }
  if (!/[A-Z]/.test(value)) {
    return 'Password must include at least one uppercase letter';
  }
  if (!/[^A-Za-z0-9]/.test(value)) {
    return 'Password must include at least one special character';
  }
  return '';
}

export function getHomePathForRole(role) {
  switch (role) {
    case 'ADMIN':
      return '/admin';
    case 'STORE_OWNER':
      return '/owner';
    case 'USER':
    default:
      return '/stores';
  }
}

export function formatRoleLabel(role) {
  switch (role) {
    case 'ADMIN':
      return 'System Admin';
    case 'STORE_OWNER':
      return 'Store Owner';
    case 'USER':
      return 'Normal User';
    default:
      return role;
  }
}
