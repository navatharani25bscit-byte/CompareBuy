import { useState } from 'react';
import { ColumnsIcon, ReceiptIcon } from '../common/Icons';
import RecordComparisonSection from './RecordComparisonSection';
import ProductExplorer from './ProductExplorer';
import ComparisonTable from './ComparisonTable';

export default function ComparePage({
  records,
  selectedRecordIds,
  onToggleRecordCompare,
  onSelectRecords,
  onSaveComparisonHistory,
  comparisonHistory,
  onGoToAddPurchase,
  sampleProducts,
  selectedSampleIds,
  selectedSampleProducts,
  onToggleSampleCompare,
  onRemoveSample,
  onClearSamples,
  onInspectProduct,
}) {
  const [compareMode, setCompareMode] = useState('records');

  return (
    <div>
      <div className="subnav-bar">
        <div className="container subnav-inner">
          <div>
            <strong>Product Comparison Workspace</strong>
            <span className="subnav-hint">
              Compare your saved purchase records by per-unit cost &amp; value, or audit sample
              marketplace listings.
            </span>
          </div>

          <div className="subnav-pills" role="tablist" aria-label="Comparison mode">
            <button
              type="button"
              role="tab"
              aria-selected={compareMode === 'records'}
              className={`subnav-pill ${compareMode === 'records' ? 'active' : ''}`}
              onClick={() => setCompareMode('records')}
            >
              <ReceiptIcon size={15} />
              <span>Saved Purchase Comparison ({selectedRecordIds.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={compareMode === 'offers'}
              className={`subnav-pill ${compareMode === 'offers' ? 'active' : ''}`}
              onClick={() => setCompareMode('offers')}
            >
              <ColumnsIcon size={15} />
              <span>Marketplace Offer Audit ({selectedSampleProducts.length})</span>
            </button>
          </div>
        </div>
      </div>

      <div className="container">
        {compareMode === 'records' ? (
          <RecordComparisonSection
            records={records}
            selectedRecordIds={selectedRecordIds}
            onToggleRecordCompare={onToggleRecordCompare}
            onSelectRecords={onSelectRecords}
            onSaveComparisonHistory={onSaveComparisonHistory}
            comparisonHistory={comparisonHistory}
            onGoToAddPurchase={onGoToAddPurchase}
          />
        ) : (
          <>
            <ProductExplorer
              products={sampleProducts}
              selectedIds={selectedSampleIds}
              onToggleCompare={onToggleSampleCompare}
              onInspectProduct={onInspectProduct}
            />
            <ComparisonTable
              selectedProducts={selectedSampleProducts}
              onRemove={onRemoveSample}
              onClearAll={onClearSamples}
            />
          </>
        )}
      </div>
    </div>
  );
}
