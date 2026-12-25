// Analytics helper functions for CompareBuy
export function calculateDashboardAnalytics(records) {
  const byShop = {};
  const byBrand = {};
  const byCategory = {};
  const monthlyTotals = {};
  const monthlyCounts = {};
  let totalGst = 0;
  let totalDiscount = 0;
  let totalUnits = 0;
  let totalSpent = 0;

  for (const rec of records) {
    const qty = Math.max(1, Number(rec.quantity) || 1);
    const finalPaid = Number(rec.finalAmountPaid ?? rec.totalAmount ?? rec.totalPaid ?? 0);
    const gst = Math.max(0, Number(rec.gstAmount) || 0);
    const discount = Math.max(0, Number(rec.discountAmount) || 0);
    totalSpent += finalPaid;
    totalGst += gst;
    totalDiscount += discount;
    totalUnits += qty;

    const shop = rec.shopName || rec.seller || 'Unknown Shop';
    byShop[shop] = (byShop[shop] || 0) + finalPaid;
    const brand = rec.brand || 'Unbranded';
    byBrand[brand] = (byBrand[brand] || 0) + finalPaid;
    const category = rec.category || 'Other';
    byCategory[category] = (byCategory[category] || 0) + finalPaid;

    const monthKey = typeof rec.purchaseDate === 'string' && rec.purchaseDate.length >= 7 ? rec.purchaseDate.slice(0, 7) : null;
    if (monthKey) {
      monthlyTotals[monthKey] = (monthlyTotals[monthKey] || 0) + finalPaid;
      monthlyCounts[monthKey] = (monthlyCounts[monthKey] || 0) + 1;
    }
  }

  const topShop = Object.entries(byShop).sort((a, b) => b[1] - a[1])[0] || null;
  const topBrand = Object.entries(byBrand).sort((a, b) => b[1] - a[1])[0] || null;
  const avgUnitCost = totalUnits > 0 ? totalSpent / totalUnits : 0;
  const avgPurchase = records.length ? totalSpent / records.length : 0;

  const months = Object.keys(monthlyTotals).sort();
  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const currentMonthSpend = monthlyTotals[currentMonthKey] || 0;
  const prevMonthDate = new Date();
  prevMonthDate.setMonth(prevMonthDate.getMonth() - 1);
  const prevMonthKey = prevMonthDate.toISOString().slice(0, 7);
  const prevMonthSpend = monthlyTotals[prevMonthKey] || 0;
  const momDelta = currentMonthSpend - prevMonthSpend;

  const categoryBreakdown = Object.entries(byCategory)
    .map(([name, amount]) => ({ name, amount, pct: totalSpent > 0 ? (amount / totalSpent) * 100 : 0 }))
    .sort((a, b) => b.amount - a.amount);

  const monthlyTrend = months.map((month) => ({ month, amount: monthlyTotals[month] || 0, count: monthlyCounts[month] || 0 }));
  const highestMonth = monthlyTrend.slice().sort((a, b) => b.amount - a.amount)[0] || null;
  const topCategory = categoryBreakdown[0] || null;

  return {
    totalGst, totalDiscount, totalUnits, totalSpent, avgUnitCost, avgPurchase,
    topShop: topShop ? { name: topShop[0], amount: topShop[1] } : null,
    topBrand: topBrand ? { name: topBrand[0], amount: topBrand[1] } : null,
    topCategory, highestMonth,
    monthlyTotals, monthlyCounts, months, monthlyTrend, categoryBreakdown, byCategory,
    currentMonthKey, currentMonthSpend, prevMonthKey, prevMonthSpend, momDelta,
  };
}

export function getBudgetStatus(totalSpent, budgetAmount) {
  const budget = Number(budgetAmount) || 0;
  if (budget <= 0) return { budget, spent: totalSpent, pct: 0, state: 'none', remaining: 0 };
  const pct = (totalSpent / budget) * 100;
  let state = 'ok';
  if (pct >= 100) state = 'over';
  else if (pct >= 80) state = 'warn';
  return { budget, spent: totalSpent, pct, state, remaining: Math.max(0, budget - totalSpent), overBy: Math.max(0, totalSpent - budget) };
}
