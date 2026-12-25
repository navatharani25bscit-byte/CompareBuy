import { useMemo, useState } from 'react';
import { formatCurrency } from '../../utils/compareHelpers';
import { calculateComparisonMetrics } from '../../utils/recordComparisonHelpers';
import { downloadBlob, toCsv, downloadPdfReport, buildReportLines } from '../../utils/exportHelpers';
import EmptyState from '../common/EmptyState';
import {
  ColumnsIcon,
  CheckIcon,
  PlusIcon,
  PlusCircleIcon,
  TrendingDownIcon,
  ShieldCheckIcon,
  AlertTriangleIcon,
  InfoIcon,
  RotateCcwIcon,
  ReceiptIcon,
  FileTextIcon,
  DownloadIcon,
  FileDownIcon,
} from '../common/Icons';

const COMPARISON_REPORT_COLUMNS = [
  { label: 'Product', value: (item) => item.productName },
  { label: 'Brand', value: (item) => item.brand },
  { label: 'Category', value: (item) => item.category },
  { label: 'Shop', value: (item) => item.shopName },
  { label: 'Quantity', value: (item) => item.quantity },
  { label: 'Final Paid', value: (item) => item.finalAmountPaid },
  { label: 'Effective Unit Price', value: (item) => item.effectiveUnitPrice.toFixed(2) },
  { label: 'Difference From Best Unit', value: (item) => item.unitDiffFromBest.toFixed(2) },
  { label: 'Warranty Months', value: (item) => item.warrantyMonths },
  { label: 'Return Days', value: (item) => item.returnDays },
  { label: 'Bill Number', value: (item) => item.billNumber },
  { label: 'Bill Proof', value: (item) => (item.hasBillProof ? 'Yes' : 'No') },
];

export default function RecordComparisonSection({
  records,
  selectedRecordIds,
  onToggleRecordCompare,
  onSelectRecords,
  onSaveComparisonHistory,
  comparisonHistory,
  onGoToAddPurchase,
}) {
  const [savedNotice, setSavedNotice] = useState('');

  const selectedRecords = useMemo(
    () => records.filter((rec) => selectedRecordIds.includes(rec.id)),
    [records, selectedRecordIds]
  );

  const metrics = useMemo(
    () => calculateComparisonMetrics(selectedRecords),
    [selectedRecords]
  );

  function handleSelectFirstTwo() {
    if (records.length >= 2) {
      onSelectRecords(records.slice(0, 2).map((r) => r.id));
      setSavedNotice('');
    }
  }

  function handleSaveSnapshot() {
    if (!metrics) return;
    onSaveComparisonHistory({
      id: `cmp-${Date.now()}`,
      createdAt: new Date().toISOString(),
      recordIds: metrics.items.map((item) => item.id),
      productNames: metrics.items.map((item) => item.productName),
      lowestUnitProduct: metrics.lowestUnitItem.productName,
      lowestUnitPrice: metrics.lowestUnitItem.effectiveUnitPrice,
      unitPriceSpread: metrics.unitPriceSpread,
      totalPriceSpread: metrics.totalPriceSpread,
      itemCount: metrics.items.length,
    });
    setSavedNotice('Comparison saved to your activity history and Dashboard.');
  }

  function downloadComparisonCsv() {
    if (!metrics) return;
    downloadBlob(
      `comparebuy-comparison-results-${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv(metrics.items, COMPARISON_REPORT_COLUMNS),
      'text/csv;charset=utf-8;'
    );
  }

  function downloadComparisonPdf() {
    if (!metrics) return;
    downloadPdfReport(
      `comparebuy-comparison-results-${new Date().toISOString().slice(0, 10)}.pdf`,
      'CompareBuy Comparison Results Report',
      [
        `Compared records: ${metrics.items.length}`,
        `Lowest unit price: ${formatCurrency(metrics.lowestUnitItem.effectiveUnitPrice)} (${metrics.lowestUnitItem.productName})`,
        `Lowest total: ${formatCurrency(metrics.lowestTotalItem.finalAmountPaid)} (${metrics.lowestTotalItem.productName})`,
        `Unit price spread: ${formatCurrency(metrics.unitPriceSpread)} (${metrics.unitPriceSpreadPct.toFixed(1)}%)`,
        `Total price spread: ${formatCurrency(metrics.totalPriceSpread)} (${metrics.totalPriceSpreadPct.toFixed(1)}%)`,
        ...buildReportLines('Compared Records', COMPARISON_REPORT_COLUMNS, metrics.items, metrics.valueConsiderations),
      ]
    );
  }

  return (
    <div>
      <section className="section">
        <div className="section-header">
          <div>
            <div className="section-eyebrow">
              <ColumnsIcon size={14} />
              <span>Saved Purchase Comparison</span>
            </div>
            <h2>Compare Saved Purchase Records</h2>
            <p className="section-subtitle">
              Select two or more saved purchase records to compare product names, brands,
              quantities, shop names, discounts, GST, and fair per-unit cost side by side.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
            {records.length >= 2 ? (
              <button type="button" className="btn btn-outline btn-sm" onClick={handleSelectFirstTwo}>
                Select Latest 2
              </button>
            ) : null}
            {selectedRecordIds.length > 0 ? (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  onSelectRecords([]);
                  setSavedNotice('');
                }}
              >
                <RotateCcwIcon size={14} />
                <span>Clear ({selectedRecordIds.length})</span>
              </button>
            ) : null}
            <button type="button" className="btn btn-primary btn-sm" onClick={onGoToAddPurchase}>
              <PlusCircleIcon size={15} />
              <span>Add Purchase</span>
            </button>
          </div>
        </div>

        {records.length < 2 ? (
          <EmptyState
            title="At least 2 saved purchase records are needed"
            description="Add two or more purchases in Add Purchase to compare quantities, unit prices, taxes, discounts, and overall value."
            actionLabel="Add Purchase"
            onAction={onGoToAddPurchase}
          />
        ) : (
          <div className="record-selector-grid">
            {records.map((rec) => {
              const isSelected = selectedRecordIds.includes(rec.id);
              const qty = Math.max(1, Number(rec.quantity ?? 1));
              const total = Number(rec.finalAmountPaid ?? rec.totalAmount ?? rec.totalPaid ?? 0);
              const perUnit = total / qty;

              return (
                <button
                  key={rec.id}
                  type="button"
                  className={`record-pick-card ${isSelected ? 'selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    onToggleRecordCompare(rec.id);
                    setSavedNotice('');
                  }}
                >
                  <div className="card-top">
                    <span className="category-chip">{rec.category || 'Purchase'}</span>
                    <span className={`badge ${isSelected ? 'badge-safe' : 'badge-warn'}`}>
                      {isSelected ? (
                        <>
                          <CheckIcon size={13} />
                          <span>Selected</span>
                        </>
                      ) : (
                        <>
                          <PlusIcon size={13} />
                          <span>Select</span>
                        </>
                      )}
                    </span>
                  </div>

                  <div style={{ marginTop: '0.65rem', textAlign: 'left' }}>
                    <strong style={{ display: 'block', fontSize: '0.98rem' }}>
                      {rec.productName}
                    </strong>
                    <span style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)' }}>
                      {rec.brand || 'Unbranded'} · {rec.shopName || rec.seller}
                    </span>
                  </div>

                  <div className="record-pick-metrics">
                    <span>
                      Qty: <strong>{qty}</strong>
                    </span>
                    <span>
                      Paid: <strong>{formatCurrency(total)}</strong>
                    </span>
                    <span>
                      Per Unit: <strong>{formatCurrency(perUnit)}</strong>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {records.length >= 2 && !metrics ? (
        <section className="section" style={{ paddingTop: 0 }}>
          <EmptyState
            title="Select 2 or more records to view Comparison Results"
            description={`Currently ${selectedRecords.length} selected. Click at least ${2 - selectedRecords.length} more purchase card${2 - selectedRecords.length === 1 ? '' : 's'} above to calculate per-unit prices and price differences.`}
          />
        </section>
      ) : null}

      {metrics ? (
        <section className="section" id="record-comparison-results" style={{ paddingTop: 0 }}>
          <div className="section-header">
            <div>
              <div className="section-eyebrow">
                <TrendingDownIcon size={14} />
                <span>Comparison Results</span>
              </div>
              <h2>Comparison Results &amp; Fair Unit Analysis ({metrics.items.length} Records)</h2>
              <p className="section-subtitle">
                Fairly compares products across different quantities by dividing final paid cost by
                quantity, while weighing warranty and return rights alongside price.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={downloadComparisonCsv}>
                <DownloadIcon size={15} />
                <span>CSV</span>
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={downloadComparisonPdf}>
                <FileDownIcon size={15} />
                <span>PDF</span>
              </button>
              <button type="button" className="btn btn-accent" onClick={handleSaveSnapshot}>
                <FileTextIcon size={16} />
                <span>Save Comparison to History</span>
              </button>
            </div>
          </div>

          {savedNotice ? (
            <div className="auth-alert auth-alert-success" role="status">
              <CheckIcon size={17} />
              <span>{savedNotice}</span>
            </div>
          ) : null}

          {/* Comparison Results Summary Cards */}
          <div className="results-kpi-grid">
            <article className="card result-kpi-card">
              <div className="result-kpi-label">
                <TrendingDownIcon size={16} />
                <span>Lowest Comparable Unit Price</span>
              </div>
              <div className="result-kpi-value">
                {formatCurrency(metrics.lowestUnitItem.effectiveUnitPrice)}
                <span className="result-kpi-unit"> / unit</span>
              </div>
              <p className="result-kpi-meta">
                {metrics.lowestUnitItem.productName} ({metrics.lowestUnitItem.shopName}) · Qty{' '}
                {metrics.lowestUnitItem.quantity}
              </p>
            </article>

            <article className="card result-kpi-card">
              <div className="result-kpi-label">
                <ColumnsIcon size={16} />
                <span>Per-Unit Price Difference</span>
              </div>
              <div className="result-kpi-value">
                {formatCurrency(metrics.unitPriceSpread)}
                <span className="result-kpi-unit">
                  {' '}
                  ({metrics.unitPriceSpreadPct.toFixed(1)}% spread)
                </span>
              </div>
              <p className="result-kpi-meta">
                Between {formatCurrency(metrics.lowestUnitItem.effectiveUnitPrice)}/unit and{' '}
                {formatCurrency(metrics.highestUnitItem.effectiveUnitPrice)}/unit
              </p>
            </article>

            <article className="card result-kpi-card">
              <div className="result-kpi-label">
                <ReceiptIcon size={16} />
                <span>Total Purchase Difference</span>
              </div>
              <div className="result-kpi-value">
                {formatCurrency(metrics.totalPriceSpread)}
                <span className="result-kpi-unit">
                  {' '}
                  ({metrics.totalPriceSpreadPct.toFixed(1)}%)
                </span>
              </div>
              <p className="result-kpi-meta">
                Lowest bill {formatCurrency(metrics.lowestTotalItem.finalAmountPaid)} vs highest{' '}
                {formatCurrency(metrics.highestTotalItem.finalAmountPaid)}
              </p>
            </article>

            <article className="card result-kpi-card">
              <div className="result-kpi-label">
                <ShieldCheckIcon size={16} />
                <span>Longest Consumer Coverage</span>
              </div>
              <div className="result-kpi-value">
                {metrics.longestWarranty} mo
                <span className="result-kpi-unit"> / {metrics.longestReturn}d return</span>
              </div>
              <p className="result-kpi-meta">
                Warranty &amp; return protection must be weighed with price
              </p>
            </article>
          </div>

          {/* Value Advisory Banner */}
          <div className="value-advisory-box">
            <div className="value-advisory-title">
              <InfoIcon size={18} />
              <strong>Why Cheapest Is Not Always the Best Choice</strong>
            </div>
            <ul>
              {metrics.valueConsiderations.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>

          {/* Side-by-Side Comparison Table */}
          <div className="table-wrap" style={{ marginTop: '1.25rem' }}>
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Comparison Metric</th>
                  {metrics.items.map((item) => (
                    <th key={item.id}>
                      <div>{item.productName}</div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 500, color: '#cbd5e1' }}>
                        {item.brand} · {item.shopName}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>Brand &amp; Category</th>
                  {metrics.items.map((item) => (
                    <td key={item.id}>
                      <strong>{item.brand}</strong> · {item.category}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Shop Name &amp; Date</th>
                  {metrics.items.map((item) => (
                    <td key={item.id}>
                      <div>{item.shopName}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)' }}>
                        Purchased: {item.purchaseDate}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Quantity</th>
                  {metrics.items.map((item) => (
                    <td key={item.id}>
                      <strong>{item.quantity}</strong> unit{item.quantity > 1 ? 's' : ''}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Listed Unit Price &amp; Subtotal</th>
                  {metrics.items.map((item) => (
                    <td key={item.id}>
                      {formatCurrency(item.unitPrice)} × {item.quantity} ={' '}
                      <strong>{formatCurrency(item.subtotal)}</strong>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Discount &amp; Tax (GST)</th>
                  {metrics.items.map((item) => (
                    <td key={item.id}>
                      <span style={{ color: 'var(--color-safe)' }}>
                        -{formatCurrency(item.discountAmount)} discount
                      </span>
                      {' · '}
                      <span>+{formatCurrency(item.gstAmount)} GST</span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Total Purchase Cost (Final Paid)</th>
                  {metrics.items.map((item) => (
                    <td key={item.id} className={item.isLowestTotal ? 'winner-cell' : ''}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '1.05rem' }}>
                          {formatCurrency(item.finalAmountPaid)}
                        </strong>
                        {item.isLowestTotal ? (
                          <span className="badge badge-safe">Lowest Total</span>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
                            (+{formatCurrency(item.totalDiffFromBest)})
                          </span>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Fair Effective Price / Unit</th>
                  {metrics.items.map((item) => (
                    <td key={item.id} className={item.isLowestUnit ? 'winner-cell' : ''}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '1.05rem' }}>
                          {formatCurrency(item.effectiveUnitPrice)} / unit
                        </strong>
                        {item.isLowestUnit ? (
                          <span className="badge badge-safe">Lowest Per Unit</span>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: 'var(--color-danger)' }}>
                            +{formatCurrency(item.unitDiffFromBest)}/unit (+
                            {item.unitDiffPct.toFixed(1)}%)
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.77rem', color: 'var(--color-ink-muted)', marginTop: '0.2rem' }}>
                        {formatCurrency(item.finalAmountPaid)} ÷ {item.quantity} unit
                        {item.quantity > 1 ? 's' : ''}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Warranty &amp; Return Policy</th>
                  {metrics.items.map((item) => (
                    <td
                      key={item.id}
                      className={item.isBestWarranty && item.warrantyMonths > 0 ? 'winner-cell' : ''}
                    >
                      <div>
                        <strong>{item.warrantyMonths} months</strong> warranty ·{' '}
                        <strong>{item.returnDays} days</strong> return
                      </div>
                      {item.isBestWarranty ? (
                        <span className="badge badge-safe" style={{ marginTop: '0.3rem' }}>
                          Longest Warranty
                        </span>
                      ) : null}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Bill &amp; Proof Status</th>
                  {metrics.items.map((item) => (
                    <td key={item.id}>
                      {item.hasBillProof ? (
                        <span className="badge badge-safe">
                          <ShieldCheckIcon size={13} />
                          <span>
                            Bill {item.billNumber}
                            {item.hasReceiptAttachment ? ' + Receipt' : ''}
                          </span>
                        </span>
                      ) : (
                        <span className="badge badge-warn">
                          <AlertTriangleIcon size={13} />
                          <span>No bill proof saved</span>
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {comparisonHistory.length > 0 ? (
            <div className="card" style={{ marginTop: '1.25rem' }}>
              <h3 style={{ marginBottom: '0.65rem' }}>Recent Saved Comparisons ({comparisonHistory.length})</h3>
              <div className="history-list">
                {comparisonHistory.slice(0, 4).map((entry) => (
                  <div key={entry.id} className="history-row">
                    <div>
                      <strong>{entry.productNames.join(' vs ')}</strong>
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)' }}>
                        Lowest per unit: {entry.lowestUnitProduct} (
                        {formatCurrency(entry.lowestUnitPrice)}/unit) · Unit spread:{' '}
                        {formatCurrency(entry.unitPriceSpread)}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onSelectRecords(entry.recordIds)}
                    >
                      Load Comparison
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
