// Record comparison helper functions for CompareBuy
 import { getRecordDisplayFields } from './recordsHelpers.js';

export function normalizeRecordForComparison(record) {
  const fields = getRecordDisplayFields(record);
  const quantity = Math.max(1, Number(fields.quantity) || 1);
  const unitPrice = Number(fields.unitPrice) || 0;
  const subtotal = Number(fields.subtotal) || unitPrice * quantity;
  const gstAmount = Math.max(0, Number(fields.gstAmount) || 0);
  const discountAmount = Math.max(0, Number(fields.discountAmount) || 0);
  const finalAmountPaid = Math.max(
    0,
    Number(
      record.finalAmountPaid ??
        Math.max(0, subtotal + gstAmount - discountAmount)
    )
  );
  const effectiveUnitPrice = finalAmountPaid / quantity;
  const warrantyMonths = Math.max(0, Number(record.warrantyMonths) || 0);
  const returnDays = Math.max(0, Number(record.returnDays) || 0);
  const hasBillProof = Boolean(
    (fields.billNumber && fields.billNumber !== 'N/A') || record.receiptAttachment
  );

  return {
    id: record.id,
    productName: record.productName || 'Unnamed Product',
    brand: record.brand || 'Unbranded',
    category: record.category || 'Other',
    shopName: fields.shopName || 'Unknown Shop',
    purchaseDate: record.purchaseDate || '—',
    quantity,
    unitPrice,
    subtotal,
    gstAmount,
    discountAmount,
    finalAmountPaid,
    effectiveUnitPrice,
    warrantyMonths,
    returnDays,
    billNumber: fields.billNumber,
    hasBillProof,
    hasReceiptAttachment: Boolean(record.receiptAttachment),
  };
}

export function calculateComparisonMetrics(records) {
  const items = records.map(normalizeRecordForComparison);
  if (items.length < 2) {
    return null;
  }

  const sortedByUnit = [...items].sort((a, b) => a.effectiveUnitPrice - b.effectiveUnitPrice);
  const sortedByTotal = [...items].sort((a, b) => a.finalAmountPaid - b.finalAmountPaid);

  const lowestUnitItem = sortedByUnit[0];
  const highestUnitItem = sortedByUnit[sortedByUnit.length - 1];
  const lowestTotalItem = sortedByTotal[0];
  const highestTotalItem = sortedByTotal[sortedByTotal.length - 1];

  const unitPriceSpread = Math.max(
    0,
    highestUnitItem.effectiveUnitPrice - lowestUnitItem.effectiveUnitPrice
  );
  const unitPriceSpreadPct =
    highestUnitItem.effectiveUnitPrice > 0
      ? (unitPriceSpread / highestUnitItem.effectiveUnitPrice) * 100
      : 0;

  const totalPriceSpread = Math.max(
    0,
    highestTotalItem.finalAmountPaid - lowestTotalItem.finalAmountPaid
  );
  const totalPriceSpreadPct =
    highestTotalItem.finalAmountPaid > 0
      ? (totalPriceSpread / highestTotalItem.finalAmountPaid) * 100
      : 0;

  const longestWarranty = Math.max(...items.map((item) => item.warrantyMonths));
  const longestReturn = Math.max(...items.map((item) => item.returnDays));

  const enrichedItems = items.map((item) => {
    const unitDiff = Math.max(0, item.effectiveUnitPrice - lowestUnitItem.effectiveUnitPrice);
    const totalDiff = Math.max(0, item.finalAmountPaid - lowestTotalItem.finalAmountPaid);
    const unitDiffPct =
      lowestUnitItem.effectiveUnitPrice > 0
        ? (unitDiff / lowestUnitItem.effectiveUnitPrice) * 100
        : 0;

    return {
      ...item,
      unitDiffFromBest: unitDiff,
      totalDiffFromBest: totalDiff,
      unitDiffPct,
      isLowestUnit: item.effectiveUnitPrice === lowestUnitItem.effectiveUnitPrice,
      isLowestTotal: item.finalAmountPaid === lowestTotalItem.finalAmountPaid,
      isBestWarranty: item.warrantyMonths === longestWarranty && longestWarranty > 0,
      isBestReturn: item.returnDays === longestReturn && longestReturn > 0,
    };
  });

  const valueConsiderations = [];
  if (lowestUnitItem.warrantyMonths < longestWarranty) {
    const warrantyLeader = items.find((i) => i.warrantyMonths === longestWarranty);
    valueConsiderations.push(
      `${lowestUnitItem.productName} (${lowestUnitItem.shopName}) has the lowest comparable per-unit price, but ${warrantyLeader.productName} provides a longer warranty (${longestWarranty} vs ${lowestUnitItem.warrantyMonths} months).`
    );
  }
  if (lowestUnitItem.returnDays < longestReturn) {
    const returnLeader = items.find((i) => i.returnDays === longestReturn);
    valueConsiderations.push(
      `${returnLeader.productName} offers a wider ${longestReturn}-day return window compared to ${lowestUnitItem.returnDays} days on the lowest-priced option.`
    );
  }
  if (!lowestUnitItem.hasBillProof) {
    valueConsiderations.push(
      `${lowestUnitItem.productName} is missing a saved bill number or uploaded receipt, which can weaken warranty or defect claims.`
    );
  }
  if (lowestTotalItem.id !== lowestUnitItem.id) {
    valueConsiderations.push(
      `Quantity matters: ${lowestTotalItem.productName} had a lower checkout total (${lowestTotalItem.quantity} unit${lowestTotalItem.quantity > 1 ? 's' : ''}), while ${lowestUnitItem.productName} achieved a lower effective cost per unit.`
    );
  }
  if (valueConsiderations.length === 0) {
    valueConsiderations.push(
      `${lowestUnitItem.productName} leads on comparable per-unit cost and matches the strongest warranty and return protections in this comparison—still verify seller reliability and after-sales support before repurchasing.`
    );
  }

  return {
    items: enrichedItems,
    lowestUnitItem,
    highestUnitItem,
    lowestTotalItem,
    highestTotalItem,
    unitPriceSpread,
    unitPriceSpreadPct,
    totalPriceSpread,
    totalPriceSpreadPct,
    longestWarranty,
    longestReturn,
    valueConsiderations,
  };
}
