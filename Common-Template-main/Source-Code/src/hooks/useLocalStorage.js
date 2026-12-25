// Custom hook for persisting CompareBuy state in localStorage
import { useState, useEffect } from 'react';

export function useLocalStorage(key, initialValue, sanitize) {
  const [value, setValue] = useState(() => {
    try {
      const saved = window.localStorage.getItem(key);
      if (saved === null) return initialValue;
      const parsed = JSON.parse(saved);
      return typeof sanitize === 'function' ? sanitize(parsed, initialValue) : parsed;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota or private browsing errors cleanly
    }
  }, [key, value]);

  return [value, setValue];
}

export function sanitizeArray(value, fallback = []) {
  return Array.isArray(value) ? value : fallback;
}

export function sanitizeRecords(value, fallback = []) {
  if (!Array.isArray(value)) return fallback;
  return value.filter(
    (item) =>
      item &&
      typeof item === 'object' &&
      typeof item.id === 'string' &&
      typeof item.productName === 'string'
  );
}

export function sanitizeWishlist(value, fallback = []) {
  if (!Array.isArray(value)) return fallback;
  return value
    .filter((item) => item && typeof item === 'object' && typeof item.id === 'string' && typeof item.name === 'string')
    .map((item) => ({
      ...item,
      targetPrice: Number.isFinite(Number(item.targetPrice)) ? Number(item.targetPrice) : 0,
      priceHistory: Array.isArray(item.priceHistory)
        ? item.priceHistory
            .filter((entry) => entry && Number.isFinite(Number(entry.price)) && Number(entry.price) > 0)
            .map((entry) => ({
              id: typeof entry.id === 'string' ? entry.id : `price-${entry.date || 'history'}-${entry.price}`,
              date: typeof entry.date === 'string' ? entry.date : '',
              price: Number(entry.price),
              shop: typeof entry.shop === 'string' ? entry.shop : '',
            }))
        : [],
    }));
}

export const DEFAULT_PROFILE = {
  fullName: '',
  email: '',
  phone: '',
  city: '',
  state: '',
  postalCode: '',
  preferredShop: '',
  notes: '',
};

export const DEFAULT_APP_SETTINGS = {
  startupTab: 'home',
  defaultCategory: 'Electronics',
  compactLayout: false,
  reducedMotion: false,
  showExpiryAlerts: true,
  showBudgetAlerts: true,
  reminderLeadDays: 7,
};

export function sanitizeProfile(value, fallback = DEFAULT_PROFILE) {
  const source = value && typeof value === 'object' ? value : fallback;
  const cleaned = {};
  for (const key of Object.keys(DEFAULT_PROFILE)) {
    cleaned[key] = typeof source[key] === 'string' ? source[key] : fallback[key] || '';
  }
  cleaned.email = cleaned.email.trim().toLowerCase();
  return cleaned;
}

export function sanitizeSettings(value, fallback = DEFAULT_APP_SETTINGS) {
  const source = value && typeof value === 'object' ? value : fallback;
  const startupTab =
    typeof source.startupTab === 'string' && source.startupTab.trim()
      ? source.startupTab.trim()
      : fallback.startupTab;
  const defaultCategory =
    typeof source.defaultCategory === 'string' && source.defaultCategory.trim()
      ? source.defaultCategory.trim()
      : fallback.defaultCategory;
  const leadDays = Number(source.reminderLeadDays);
  return {
    startupTab,
    defaultCategory,
    compactLayout:
      typeof source.compactLayout === 'boolean' ? source.compactLayout : fallback.compactLayout,
    reducedMotion:
      typeof source.reducedMotion === 'boolean' ? source.reducedMotion : fallback.reducedMotion,
    showExpiryAlerts:
      typeof source.showExpiryAlerts === 'boolean'
        ? source.showExpiryAlerts
        : fallback.showExpiryAlerts,
    showBudgetAlerts:
      typeof source.showBudgetAlerts === 'boolean'
        ? source.showBudgetAlerts
        : fallback.showBudgetAlerts,
    reminderLeadDays: Number.isFinite(leadDays) ? Math.min(90, Math.max(0, Math.round(leadDays))) : fallback.reminderLeadDays,
  };
}

export function sanitizeUser(value, fallback = null) {
  if (
    value &&
    typeof value === 'object' &&
    typeof value.email === 'string' &&
    typeof value.name === 'string'
  ) {
    return value;
  }
  return fallback;
}

export function sanitizeTab(value, allowedTabs, fallback) {
  return typeof value === 'string' && allowedTabs.includes(value) ? value : fallback;
}
