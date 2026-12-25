// Validation helper functions for CompareBuy
export async function hashPassword(password) {
  const input = `comparebuy-v1:${password}`;
  if (globalThis.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await globalThis.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv-${(hash >>> 0).toString(16)}`;
}

export function getPasswordStrength(password) {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const metCount = Object.values(checks).filter(Boolean).length;

  if (!password) {
    return { score: 0, label: 'Enter password', variant: 'muted', checks };
  }
  if (metCount <= 2) {
    return { score: 33, label: 'Weak', variant: 'danger', checks };
  }
  if (metCount <= 3) {
    return { score: 66, label: 'Fair', variant: 'warn', checks };
  }
  return { score: 100, label: 'Strong', variant: 'safe', checks };
}

export function validateRegistration(values, existingEmails = []) {
  const errors = {};
  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim().toLowerCase();

  if (!trimmedName) {
    errors.name = 'Full name is required.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Name must be at least 2 characters long.';
  } else if (!/^[A-Za-z\s'.-]+$/.test(trimmedName)) {
    errors.name = 'Name may only contain letters, spaces, apostrophes, periods, or hyphens.';
  }

  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address (e.g. name@example.com).';
  } else if (existingEmails.includes(trimmedEmail)) {
    errors.email = 'An account with this email address is already registered.';
  }

  if (!values.password) {
    errors.password = 'Password is required.';
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  } else if (!/[A-Z]/.test(values.password) || !/[a-z]/.test(values.password) || !/\d/.test(values.password)) {
    errors.password = 'Include at least 1 uppercase letter, 1 lowercase letter, and 1 number.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateLogin(values) {
  const errors = {};
  const trimmedEmail = values.email.trim().toLowerCase();

  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address (e.g. name@example.com).';
  }

  if (!values.password) {
    errors.password = 'Password is required.';
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  }

  return errors;
}

export function validatePurchase(values) {
  const errors = {};

  if (!values.productName.trim()) {
    errors.productName = 'Product name is required.';
  } else if (values.productName.trim().length < 2) {
    errors.productName = 'Product name must be at least 2 characters.';
  }

  if (!values.brand.trim()) {
    errors.brand = 'Brand is required.';
  } else if (values.brand.trim().length < 2) {
    errors.brand = 'Brand must be at least 2 characters.';
  }

  if (!values.category.trim()) {
    errors.category = 'Please select a category.';
  }

  if (!values.shopName.trim()) {
    errors.shopName = 'Shop name is required.';
  } else if (values.shopName.trim().length < 2) {
    errors.shopName = 'Shop name must be at least 2 characters.';
  }

  if (!values.purchaseDate) {
    errors.purchaseDate = 'Purchase date is required.';
  } else {
    const parsed = new Date(`${values.purchaseDate}T00:00:00`);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (Number.isNaN(parsed.getTime())) {
      errors.purchaseDate = 'Please enter a valid purchase date.';
    } else if (parsed > today) {
      errors.purchaseDate = 'Purchase date cannot be in the future.';
    }
  }

  const qty = Number(values.quantity);
  if (values.quantity === '' || Number.isNaN(qty) || !Number.isInteger(qty) || qty < 1) {
    errors.quantity = 'Quantity must be a whole number of at least 1.';
  }

  const unit = Number(values.unitPrice);
  if (values.unitPrice === '' || Number.isNaN(unit) || unit <= 0) {
    errors.unitPrice = 'Unit price must be greater than 0.';
  }

  const total = Number(values.totalAmount);
  if (values.totalAmount === '' || Number.isNaN(total) || total <= 0) {
    errors.totalAmount = 'Total amount must be greater than 0.';
  }

  const gst = Number(values.gstAmount);
  if (values.gstAmount !== '' && (Number.isNaN(gst) || gst < 0)) {
    errors.gstAmount = 'GST amount cannot be negative.';
  }

  const discount = Number(values.discountAmount);
  if (values.discountAmount !== '' && (Number.isNaN(discount) || discount < 0)) {
    errors.discountAmount = 'Discount amount cannot be negative.';
  } else if (
    !Number.isNaN(total) &&
    !Number.isNaN(gst) &&
    !Number.isNaN(discount) &&
    discount > total + Math.max(0, gst)
  ) {
    errors.discountAmount = 'Discount cannot exceed subtotal plus GST.';
  }

  const finalPaid = Number(values.finalAmountPaid);
  if (values.finalAmountPaid === '' || Number.isNaN(finalPaid) || finalPaid < 0) {
    errors.finalAmountPaid = 'Final amount paid must be 0 or greater.';
  }

  return errors;
}
