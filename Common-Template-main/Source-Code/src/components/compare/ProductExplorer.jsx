import { useState, useMemo } from 'react';
import { CATEGORIES } from '../../data/productsData';
import { filterAndSortProducts, formatCurrency, getEffectivePrice } from '../../utils/compareHelpers';
import FairnessBadge from './FairnessBadge';
import EmptyState from '../common/EmptyState';
import {
  SearchIcon,
  PlusIcon,
  CheckIcon,
  AlertTriangleIcon,
  ShieldCheckIcon,
  ColumnsIcon,
} from '../common/Icons';

export default function ProductExplorer({
  products,
  selectedIds,
  onToggleCompare,
  onInspectProduct,
}) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('fairness-desc');

  const visibleProducts = useMemo(
    () => filterAndSortProducts(products, { category, query, sortBy }),
    [products, category, query, sortBy]
  );

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">
            <ColumnsIcon size={14} />
            <span>True Cost &amp; Legal Audit</span>
          </div>
          <h2>Audit &amp; Compare Seller Offers</h2>
          <p className="section-subtitle">
            Spot drip pricing, short warranties, restocking fees, and binding arbitration before
            choosing the cheapest sticker price. Select up to 3 offers to compare side by side.
          </p>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-field">
          <span className="search-field-icon">
            <SearchIcon size={17} />
          </span>
          <input
            type="search"
            className="input"
            placeholder="Search product, seller, or warranty terms..."
            aria-label="Search products"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        <select
          className="select"
          aria-label="Filter by category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              Category: {cat}
            </option>
          ))}
        </select>

        <select
          className="select"
          aria-label="Sort products"
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value)}
        >
          <option value="fairness-desc">Sort: Highest Fairness Score</option>
          <option value="effective-asc">Sort: Lowest True Total Cost</option>
          <option value="warranty-desc">Sort: Longest Warranty</option>
          <option value="name-asc">Sort: Name (A–Z)</option>
        </select>
      </div>

      {selectedIds.length > 0 ? (
        <div className="compare-banner">
          <span>
            <strong>{selectedIds.length} of 3</strong> offers selected for side-by-side legal &amp;
            cost review.
          </span>
          <a href="#comparison-matrix" className="btn btn-primary btn-sm">
            Jump to Comparison Table
          </a>
        </div>
      ) : null}

      {visibleProducts.length === 0 ? (
        <EmptyState
          title="No matching listings"
          description="Try clearing your search filter or switching back to All categories."
          actionLabel="Reset Filters"
          onAction={() => {
            setCategory('All');
            setQuery('');
          }}
        />
      ) : (
        <div className="card-grid">
          {visibleProducts.map((product) => {
            const isSelected = selectedIds.includes(product.id);
            const effectivePrice = getEffectivePrice(product);
            const extraCost = product.hiddenFees + product.shippingFee;

            return (
              <article
                key={product.id}
                className={`card product-card ${isSelected ? 'selected' : ''}`}
              >
                <div>
                  <div className="card-top">
                    <span className="category-chip">{product.category}</span>
                    <FairnessBadge score={product.fairnessScore} />
                  </div>

                  <h3 style={{ marginTop: '0.85rem', marginBottom: '0.15rem' }}>{product.name}</h3>
                  <p className="seller-line">
                    Sold by <strong>{product.seller}</strong>
                  </p>

                  <div className="price-callout">
                    <div className="price-row">
                      <span className="price-effective">{formatCurrency(effectivePrice)}</span>
                      <span className="price-caption">True Total Cost</span>
                    </div>
                    <div className="price-listed">
                      Listed {formatCurrency(product.basePrice)}
                      {extraCost > 0
                        ? ` + ${formatCurrency(extraCost)} mandatory fees/shipping`
                        : ' · zero hidden checkout fees'}
                    </div>
                  </div>

                  <ul className="meta-list">
                    <li>
                      <span className="meta-key">Warranty</span>
                      <span className="meta-val">
                        {product.warrantyMonths > 0 ? `${product.warrantyMonths} months` : 'None'}
                      </span>
                    </li>
                    <li>
                      <span className="meta-key">Return Window</span>
                      <span className="meta-val">
                        {product.returnDays > 0 ? `${product.returnDays} days` : 'Non-refundable'}
                        {product.restockingFeePct > 0 ? ` (${product.restockingFeePct}% fee)` : ''}
                      </span>
                    </li>
                    <li>
                      <span className="meta-key">Binding Arbitration</span>
                      <span className="meta-val">
                        {product.arbitrationClause ? 'Yes (Waives court)' : 'No'}
                      </span>
                    </li>
                    <li>
                      <span className="meta-key">Auto-Renewal</span>
                      <span className="meta-val">{product.autoRenewal ? 'Yes' : 'No'}</span>
                    </li>
                  </ul>

                  {product.redFlags.length > 0 ? (
                    <div className="card-alert card-alert-danger">
                      <AlertTriangleIcon size={16} />
                      <span>
                        {product.redFlags.length} fine-print alert
                        {product.redFlags.length > 1 ? 's' : ''}: {product.redFlags[0]}
                      </span>
                    </div>
                  ) : (
                    <div className="card-alert card-alert-safe">
                      <ShieldCheckIcon size={16} />
                      <span>Transparent pricing &amp; consumer-friendly terms</span>
                    </div>
                  )}
                </div>

                <div className="card-actions">
                  <button
                    type="button"
                    className={`btn btn-sm ${isSelected ? 'btn-selected' : 'btn-primary'}`}
                    disabled={!isSelected && selectedIds.length >= 3}
                    onClick={() => onToggleCompare(product.id)}
                  >
                    {isSelected ? (
                      <>
                        <CheckIcon size={15} />
                        <span>In Comparison</span>
                      </>
                    ) : selectedIds.length >= 3 ? (
                      <span>Max 3 Selected</span>
                    ) : (
                      <>
                        <PlusIcon size={15} />
                        <span>Compare</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => onInspectProduct(product)}
                  >
                    Inspect Terms
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
