// Record management helper functions for CompareBuy
export function getRecordDisplayFields(record) {
  const shopName = record.shopName || record.seller || '';
  const subtotal = record.totalAmount ?? record.totalPaid ?? 0;
  const gstAmount = record.gstAmount ?? 0;
  const discountAmount = record.discountAmount ?? 0;
  const totalPrice = Number(record.finalAmountPaid ?? subtotal ?? 0);
  const quantity = record.quantity ?? 1;
  const unitPrice = record.unitPrice ?? subtotal;
  const billNumber = record.billNumber || record.invoiceRef || 'N/A';

  return {
    shopName,
    subtotal,
    gstAmount,
    discountAmount,
    totalPrice,
    quantity,
    unitPrice,
    billNumber,
  };
}

export function filterPurchaseRecords(
  records,
  { query = '', category = 'All', dateFrom = '', dateTo = '', minPrice = '', maxPrice = '' } = {}
) {
  const normalizedQuery = query.trim().toLowerCase();
  const minVal = minPrice !== '' && !Number.isNaN(Number(minPrice)) ? Number(minPrice) : null;
  const maxVal = maxPrice !== '' && !Number.isNaN(Number(maxPrice)) ? Number(maxPrice) : null;

  return records.filter((record) => {
    const fields = getRecordDisplayFields(record);

    if (normalizedQuery) {
      const matchesSearch =
        (record.productName || '').toLowerCase().includes(normalizedQuery) ||
        (record.brand || '').toLowerCase().includes(normalizedQuery) ||
        fields.shopName.toLowerCase().includes(normalizedQuery);
      if (!matchesSearch) return false;
    }

    if (category !== 'All' && (record.category || 'Other') !== category) {
      return false;
    }

    if (dateFrom && (!record.purchaseDate || record.purchaseDate < dateFrom)) {
      return false;
    }

    if (dateTo && (!record.purchaseDate || record.purchaseDate > dateTo)) {
      return false;
    }

    if (minVal !== null && fields.totalPrice < minVal) {
      return false;
    }

    if (maxVal !== null && fields.totalPrice > maxVal) {
      return false;
    }

    return true;
  });
}
