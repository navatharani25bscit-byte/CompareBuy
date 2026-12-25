import { formatCurrency, getEffectivePrice, getFairnessTier } from '../../utils/compareHelpers';
import { downloadBlob, toCsv, downloadPdfReport, buildReportLines } from '../../utils/exportHelpers';
import FairnessBadge from './FairnessBadge';
import EmptyState from '../common/EmptyState';
import { XIcon, ShieldCheckIcon, AlertTriangleIcon, ColumnsIcon, DownloadIcon, FileDownIcon } from '../common/Icons';

const OFFER_REPORT_COLUMNS = [
  { label: 'Product', value: (p) => p.name },
  { label: 'Seller', value: (p) => p.seller },
  { label: 'Base Price', value: (p) => p.basePrice },
  { label: 'Hidden Fees', value: (p) => p.hiddenFees },
  { label: 'Shipping', value: (p) => p.shippingFee },
  { label: 'True Total Cost', value: (p) => getEffectivePrice(p).toFixed(2) },
  { label: 'Fairness Score', value: (p) => p.fairnessScore },
  { label: 'Fairness Tier', value: (p) => getFairnessTier(p.fairnessScore).label },
  { label: 'Warranty Months', value: (p) => p.warrantyMonths },
  { label: 'Warranty Type', value: (p) => p.warrantyType },
  { label: 'Return Days', value: (p) => p.returnDays },
  { label: 'Restocking Fee %', value: (p) => p.restockingFeePct },
  { label: 'Cancellation Policy', value: (p) => p.cancellationPolicy },
  { label: 'Binding Arbitration', value: (p) => (p.arbitrationClause ? 'Yes' : 'No') },
  { label: 'Data Sharing', value: (p) => p.dataSharing },
  { label: 'Fine-Print Alerts', value: (p) => (p.redFlags || []).join('; ') },
];

export default function ComparisonTable({ selectedProducts, onRemove, onClearAll }) {
  function downloadOfferCsv() {
    downloadBlob(
      `comparebuy-offer-comparison-${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv(selectedProducts, OFFER_REPORT_COLUMNS),
      'text/csv;charset=utf-8;'
    );
  }

  function downloadOfferPdf() {
    downloadPdfReport(
      `comparebuy-offer-comparison-${new Date().toISOString().slice(0, 10)}.pdf`,
      'CompareBuy Marketplace Offer Comparison Report',
      [
        `Compared offers: ${selectedProducts.length}`,
        `Lowest true total: ${formatCurrency(Math.min(...selectedProducts.map(getEffectivePrice)))}`,
        `Highest fairness score: ${Math.max(...selectedProducts.map((item) => item.fairnessScore))}`,
        ...buildReportLines('Compared Offers', OFFER_REPORT_COLUMNS, selectedProducts, [
          'True total cost includes base price, mandatory fees, and shipping.',
        ]),
      ]
    );
  }

  if (selectedProducts.length === 0) {
    return (
      <section className="section" id="comparison-matrix" aria-label="Side-by-side comparison">
        <EmptyState
          title="No offers selected for comparison"
          description="Select 2 or 3 offers above to compare true total cost, warranty rights, return policies, and legal red flags side by side."
        />
      </section>
    );
  }

  const lowestEffective = Math.min(...selectedProducts.map(getEffectivePrice));
  const highestFairness = Math.max(...selectedProducts.map((item) => item.fairnessScore));

  return (
    <section className="section" id="comparison-matrix" aria-label="Side-by-side comparison">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">
            <ColumnsIcon size={14} />
            <span>Side-by-Side Matrix</span>
          </div>
          <h2>Legal &amp; Total Cost Comparison ({selectedProducts.length}/3)</h2>
          <p className="section-subtitle">
            Best total cost and highest consumer-fairness score are highlighted in green. Scroll
            horizontally on smaller screens while factor labels stay pinned.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={downloadOfferCsv}>
            <DownloadIcon size={15} />
            <span>CSV</span>
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={downloadOfferPdf}>
            <FileDownIcon size={15} />
            <span>PDF</span>
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClearAll}>
            <XIcon size={15} />
            <span>Clear Selection</span>
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="compare-table">
          <thead>
            <tr>
              <th>Comparison Factor</th>
              {selectedProducts.map((product) => (
                <th key={product.id}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '0.5rem',
                    }}
                  >
                    <span>{product.name}</span>
                    <button
                      type="button"
                      className="btn btn-hero-outline btn-sm"
                      style={{ minHeight: '28px', padding: '0.2rem 0.45rem' }}
                      onClick={() => onRemove(product.id)}
                      aria-label={`Remove ${product.name}`}
                    >
                      <XIcon size={14} />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>Seller</th>
              {selectedProducts.map((product) => (
                <td key={product.id}>{product.seller}</td>
              ))}
            </tr>
            <tr>
              <th>Headline Base Price</th>
              {selectedProducts.map((product) => (
                <td key={product.id}>{formatCurrency(product.basePrice)}</td>
              ))}
            </tr>
            <tr>
              <th>Mandatory Fees + Shipping</th>
              {selectedProducts.map((product) => (
                <td key={product.id}>
                  {formatCurrency(product.hiddenFees)} fees + {formatCurrency(product.shippingFee)}{' '}
                  shipping
                </td>
              ))}
            </tr>
            <tr>
              <th>True Total Cost</th>
              {selectedProducts.map((product) => {
                const total = getEffectivePrice(product);
                const isBest = total === lowestEffective;
                return (
                  <td key={product.id} className={isBest ? 'winner-cell' : ''}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '1.04rem' }}>{formatCurrency(total)}</strong>
                      {isBest ? <span className="badge badge-safe">Lowest Total</span> : null}
                    </div>
                  </td>
                );
              })}
            </tr>
            <tr>
              <th>Legal Fairness Score</th>
              {selectedProducts.map((product) => (
                <td
                  key={product.id}
                  className={product.fairnessScore === highestFairness ? 'winner-cell' : ''}
                >
                  <FairnessBadge score={product.fairnessScore} />
                </td>
              ))}
            </tr>
            <tr>
              <th>Warranty Coverage</th>
              {selectedProducts.map((product) => (
                <td key={product.id}>
                  <strong>
                    {product.warrantyMonths > 0 ? `${product.warrantyMonths} months` : 'None'}
                  </strong>
                  <div style={{ fontSize: '0.84rem', color: 'var(--color-ink-muted)' }}>
                    {product.warrantyType}
                  </div>
                </td>
              ))}
            </tr>
            <tr>
              <th>Return &amp; Restocking Rules</th>
              {selectedProducts.map((product) => (
                <td key={product.id}>
                  {product.returnDays > 0 ? `${product.returnDays}-day return` : 'No returns'} ·{' '}
                  {product.restockingFeePct}% restocking fee
                </td>
              ))}
            </tr>
            <tr>
              <th>Cancellation Policy</th>
              {selectedProducts.map((product) => (
                <td key={product.id}>{product.cancellationPolicy}</td>
              ))}
            </tr>
            <tr>
              <th>Binding Arbitration</th>
              {selectedProducts.map((product) => (
                <td key={product.id}>
                  {product.arbitrationClause ? (
                    <span className="badge badge-danger">
                      <AlertTriangleIcon size={13} />
                      <span>Mandatory Arbitration</span>
                    </span>
                  ) : (
                    <span className="badge badge-safe">
                      <ShieldCheckIcon size={13} />
                      <span>Court Rights Preserved</span>
                    </span>
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <th>Data &amp; Privacy Terms</th>
              {selectedProducts.map((product) => (
                <td key={product.id}>{product.dataSharing}</td>
              ))}
            </tr>
            <tr>
              <th>Key Fine-Print Alerts</th>
              {selectedProducts.map((product) => (
                <td key={product.id}>
                  {product.redFlags.length === 0 ? (
                    <span style={{ color: 'var(--color-safe)', fontWeight: 600 }}>
                      No red flags detected
                    </span>
                  ) : (
                    <ul style={{ margin: 0, paddingLeft: '1.1rem', color: 'var(--color-danger)' }}>
                      {product.redFlags.map((flag) => (
                        <li key={flag}>{flag}</li>
                      ))}
                    </ul>
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
