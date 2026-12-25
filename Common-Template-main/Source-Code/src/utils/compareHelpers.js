// Date formatting helpers for CompareBuy
// Comparison helper functions for CompareBuy
export function getEffectivePrice(product) {
  return product.basePrice + product.hiddenFees + product.shippingFee;
}

export function getFairnessTier(score) {
  if (score >= 80) {
    return { label: 'Consumer Friendly', variant: 'safe' };
  }
  if (score >= 60) {
    return { label: 'Moderate Caution', variant: 'warn' };
  }
  return { label: 'High Legal Risk', variant: 'danger' };
}

export function formatCurrency(amount) {
  return `$${Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function filterAndSortProducts(products, { category, query, sortBy }) {
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = products.filter((item) => {
    const matchesCategory = category === 'All' || item.category === category;
    const matchesQuery =
      !normalizedQuery ||
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.seller.toLowerCase().includes(normalizedQuery) ||
      item.warrantyType.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesQuery;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'fairness-desc') {
      return b.fairnessScore - a.fairnessScore;
    }
    if (sortBy === 'effective-asc') {
      return getEffectivePrice(a) - getEffectivePrice(b);
    }
    if (sortBy === 'warranty-desc') {
      return b.warrantyMonths - a.warrantyMonths;
    }
    return a.name.localeCompare(b.name);
  });
}
