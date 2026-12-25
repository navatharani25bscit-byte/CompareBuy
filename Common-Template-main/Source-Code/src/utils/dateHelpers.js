// Date formatting helpers for CompareBuy
// export function getWarrantyExpiryDate(purchaseDate, warrantyMonths) {
  const start = new Date(purchaseDate);
  if (Number.isNaN(start.getTime()) || !warrantyMonths || Number(warrantyMonths) <= 0) return null;
  const expiry = new Date(start);
  expiry.setMonth(expiry.getMonth() + Number(warrantyMonths));
  return expiry;
}

export function getReturnExpiryDate(purchaseDate, returnDays) {
  const start = new Date(purchaseDate);
  if (Number.isNaN(start.getTime()) || !returnDays || Number(returnDays) <= 0) return null;
  const expiry = new Date(start);
  expiry.setDate(expiry.getDate() + Number(returnDays));
  return expiry;
}

export function getDaysLeft(dateValue) {
  if (!dateValue) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(dateValue.getFullYear(), dateValue.getMonth(), dateValue.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export function getExpiryStatus(purchaseDate, warrantyMonths, returnDays) {
  const warrantyExpiry = getWarrantyExpiryDate(purchaseDate, warrantyMonths);
  const returnExpiry = getReturnExpiryDate(purchaseDate, returnDays);
  const warrantyDaysLeft = getDaysLeft(warrantyExpiry);
  const returnDaysLeft = getDaysLeft(returnExpiry);

  function toStatus(daysLeft, hasValue) {
    if (!hasValue) return { label: 'No coverage', variant: 'muted', daysLeft: null };
    if (daysLeft < 0) return { label: 'Expired', variant: 'danger', daysLeft };
    if (daysLeft <= 30) return { label: 'Expiring soon', variant: 'warn', daysLeft };
    return { label: 'Active', variant: 'safe', daysLeft };
  }

  return {
    warranty: { ...toStatus(warrantyDaysLeft, Boolean(warrantyExpiry)), expiry: warrantyExpiry },
    returnWindow: { ...toStatus(returnDaysLeft, Boolean(returnExpiry)), expiry: returnExpiry },
  };
}

export function formatShortDate(dateValue) {
  if (!dateValue) return '—';
  const d = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
