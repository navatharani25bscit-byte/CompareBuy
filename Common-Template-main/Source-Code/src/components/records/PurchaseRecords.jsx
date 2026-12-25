import { useState, useMemo } from 'react';
import { PURCHASE_CATEGORIES } from '../../data/recordsData';
import { formatCurrency } from '../../utils/compareHelpers';
import { validatePurchase } from '../../utils/validationHelpers';
import { filterPurchaseRecords, getRecordDisplayFields } from '../../utils/recordsHelpers';
import { getWarrantyExpiryDate, getReturnExpiryDate, getDaysLeft, getExpiryStatus, formatShortDate } from '../../utils/dateHelpers';
import { downloadBlob, toCsv, downloadPdfReport, buildReportLines } from '../../utils/exportHelpers';
import EmptyState from '../common/EmptyState';
import Modal from '../common/Modal';
import {
  ReceiptIcon,
  PlusCircleIcon,
  SearchIcon,
  TrashIcon,
  ShieldCheckIcon,
  AlertTriangleIcon,
  PaperclipIcon,
  EyeIcon,
  EditIcon,
  LayoutGridIcon,
  TableIcon,
  CheckIcon,
  RotateCcwIcon,
  ColumnsIcon,
  PrinterIcon,
  BellIcon,
  DownloadIcon,
  FileDownIcon,
} from '../common/Icons';

function getWarrantyStatus(purchaseDate, warrantyMonths) {
  const expiry = getWarrantyExpiryDate(purchaseDate, warrantyMonths);
  if (!expiry) return { label: 'No Warranty', variant: 'warn', daysLeft: null, expiry: null };
  const daysLeft = getDaysLeft(expiry);
  const status = getExpiryStatus(daysLeft);
  const label = daysLeft < 0 ? `Expired (${Math.abs(daysLeft)}d ago)` : status === 'soon' ? `Expiring in ${daysLeft}d` : `Until ${expiry.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`;
  return { label, variant: status === 'expired' ? 'danger' : status === 'soon' ? 'warn' : 'safe', daysLeft, expiry };
}

function getReturnStatus(purchaseDate, returnDays) {
  const expiry = getReturnExpiryDate(purchaseDate, returnDays);
  if (!expiry) return { label: 'No return window', variant: 'warn', daysLeft: null, expiry: null };
  const daysLeft = getDaysLeft(expiry);
  const status = getExpiryStatus(daysLeft);
  const label = daysLeft < 0 ? `Expired (${Math.abs(daysLeft)}d ago)` : status === 'soon' ? `Ends in ${daysLeft}d` : `${daysLeft}d left`;
  return { label, variant: status === 'expired' ? 'danger' : status === 'soon' ? 'warn' : 'safe', daysLeft, expiry };
}

const PURCHASE_REPORT_COLUMNS = [
  { label: 'Product', value: (r) => r.productName || '' },
  { label: 'Brand', value: (r) => r.brand || '' },
  { label: 'Category', value: (r) => r.category || 'Other' },
  { label: 'Shop', value: (r) => getRecordDisplayFields(r).shopName },
  { label: 'Purchase Date', value: (r) => r.purchaseDate || '' },
  { label: 'Quantity', value: (r) => getRecordDisplayFields(r).quantity },
  { label: 'Unit Price', value: (r) => getRecordDisplayFields(r).unitPrice },
  { label: 'Subtotal', value: (r) => getRecordDisplayFields(r).subtotal },
  { label: 'GST', value: (r) => getRecordDisplayFields(r).gstAmount },
  { label: 'Discount', value: (r) => getRecordDisplayFields(r).discountAmount },
  { label: 'Final Paid', value: (r) => getRecordDisplayFields(r).totalPrice },
  { label: 'Warranty Months', value: (r) => r.warrantyMonths || 0 },
  { label: 'Return Days', value: (r) => r.returnDays || 0 },
  { label: 'Bill Number', value: (r) => getRecordDisplayFields(r).billNumber },
  { label: 'Notes', value: (r) => r.notes || '' },
];

function buildPurchaseReportLines(rows) {
  const total = rows.reduce((sum, rec) => sum + Number(getRecordDisplayFields(rec).totalPrice), 0);
  return [
    `Filtered records: ${rows.length}`,
    `Filtered spend: ${formatCurrency(total)}`,
    ...buildReportLines(
      'CompareBuy Purchase Records Report',
      PURCHASE_REPORT_COLUMNS,
      rows,
      ['Amounts are shown in the currency used by the app.', 'Report contains only the records currently visible after filters.']
    ),
  ];
}

function toEditForm(record) {
  const fields = getRecordDisplayFields(record);
  return {
    id: record.id,
    productName: record.productName || '',
    brand: record.brand || 'Generic',
    category: record.category || 'Other',
    shopName: fields.shopName,
    purchaseDate: record.purchaseDate || '',
    quantity: String(fields.quantity),
    unitPrice: String(fields.unitPrice),
    totalAmount: String(fields.subtotal),
    billNumber: fields.billNumber === 'N/A' ? '' : fields.billNumber,
    sellerDetails: record.sellerDetails || '',
    gstAmount: String(fields.gstAmount),
    discountAmount: String(fields.discountAmount),
    finalAmountPaid: String(fields.totalPrice),
    warrantyMonths: String(record.warrantyMonths ?? 0),
    returnDays: String(record.returnDays ?? 0),
    notes: record.notes || '',
    receiptAttachment: record.receiptAttachment || null,
  };
}

export default function PurchaseRecords({
  records,
  compareRecordIds = [],
  onToggleCompareRecord,
  onGoToCompare,
  onGoToAddPurchase,
  onUpdateRecord,
  onDeleteRecord,
}) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [expiryFilter, setExpiryFilter] = useState('all');
  const [viewMode, setViewMode] = useState('cards');
  const [statusMessage, setStatusMessage] = useState('');

  const [viewedRecord, setViewedRecord] = useState(null);
  const [editingForm, setEditingForm] = useState(null);
  const [editErrors, setEditErrors] = useState({});
  const [deletingRecord, setDeletingRecord] = useState(null);

  const hasActiveFilters = Boolean(
    query.trim() ||
      categoryFilter !== 'All' ||
      dateFrom ||
      dateTo ||
      minPrice !== '' ||
      maxPrice !== '' ||
      expiryFilter !== 'all'
  );

  const filteredRecords = useMemo(
    () => {
      const base = filterPurchaseRecords(records, { query, category: categoryFilter, dateFrom, dateTo, minPrice, maxPrice });
      if (expiryFilter === 'all') return base;
      return base.filter((r) => {
        const ws = getWarrantyStatus(r.purchaseDate, r.warrantyMonths);
        const rs = getReturnStatus(r.purchaseDate, r.returnDays);
        const statuses = [ws, rs].filter((s) => s.daysLeft !== null);
        if (expiryFilter === 'expired') return statuses.some((s) => s.daysLeft < 0);
        if (expiryFilter === 'soon') return statuses.some((s) => s.daysLeft !== null && s.daysLeft >= 0 && s.daysLeft <= 30);
        if (expiryFilter === 'active') return statuses.some((s) => s.daysLeft > 30);
        return true;
      });
    },
    [records, query, categoryFilter, dateFrom, dateTo, minPrice, maxPrice, expiryFilter]
  );

  function resetFilters() {
    setQuery('');
    setCategoryFilter('All');
    setDateFrom('');
    setDateTo('');
    setMinPrice('');
    setMaxPrice('');
    setExpiryFilter('all');
  }

  const totalSpent = useMemo(
    () =>
      filteredRecords.reduce((sum, item) => sum + Number(getRecordDisplayFields(item).totalPrice), 0),
    [filteredRecords]
  );

  const categoryStats = useMemo(() => {
    const map = new Map();
    for (const rec of records) {
      const cat = rec.category || 'Other';
      const prev = map.get(cat) || { category: cat, count: 0, total: 0 };
      prev.count += 1;
      prev.total += Number(getRecordDisplayFields(rec).totalPrice);
      map.set(cat, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [records]);

  function openEditModal(record) {
    setViewedRecord(null);
    setEditErrors({});
    setEditingForm(toEditForm(record));
  }

  function handleEditField(field, value) {
    setEditingForm((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, [field]: value };

      if (field === 'quantity' || field === 'unitPrice') {
        const qty = Number(updated.quantity);
        const unit = Number(updated.unitPrice);
        if (updated.quantity !== '' && updated.unitPrice !== '' && !Number.isNaN(qty) && !Number.isNaN(unit)) {
          updated.totalAmount = (qty * unit).toFixed(2).replace(/\.00$/, '');
        }
      }

      if (
        field === 'quantity' ||
        field === 'unitPrice' ||
        field === 'totalAmount' ||
        field === 'gstAmount' ||
        field === 'discountAmount'
      ) {
        const total = Number(updated.totalAmount);
        const gst = Number(updated.gstAmount || 0);
        const disc = Number(updated.discountAmount || 0);
        if (updated.totalAmount !== '' && !Number.isNaN(total) && !Number.isNaN(gst) && !Number.isNaN(disc)) {
          updated.finalAmountPaid = Math.max(0, total + gst - disc)
            .toFixed(2)
            .replace(/\.00$/, '');
        }
      }

      return updated;
    });
  }

  function handleSaveEdit(event) {
    event.preventDefault();
    if (!editingForm) return;

    const validationErrors = validatePurchase(editingForm);
    setEditErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const total = Number(editingForm.totalAmount);
    const gst = Number(editingForm.gstAmount || 0);
    const discount = Number(editingForm.discountAmount || 0);
    const finalPaid = Number(editingForm.finalAmountPaid);
    const resolvedBillNo = editingForm.billNumber.trim() || 'N/A';

    const updatedRecord = {
      id: editingForm.id,
      productName: editingForm.productName.trim(),
      brand: editingForm.brand.trim(),
      category: editingForm.category,
      shopName: editingForm.shopName.trim(),
      seller: editingForm.shopName.trim(),
      sellerDetails: editingForm.sellerDetails.trim(),
      purchaseDate: editingForm.purchaseDate,
      quantity: Number(editingForm.quantity),
      unitPrice: Number(editingForm.unitPrice),
      totalAmount: total,
      gstAmount: gst,
      discountAmount: discount,
      finalAmountPaid: finalPaid,
      totalPaid: finalPaid,
      warrantyMonths: Number(editingForm.warrantyMonths) || 0,
      returnDays: Number(editingForm.returnDays) || 0,
      billNumber: resolvedBillNo,
      invoiceRef: resolvedBillNo,
      receiptAttachment: editingForm.receiptAttachment,
      notes: editingForm.notes.trim(),
    };

    onUpdateRecord(updatedRecord);
    setStatusMessage(`Updated purchase record for "${updatedRecord.productName}".`);
    setEditingForm(null);
  }

  function confirmDelete() {
    if (!deletingRecord) return;
    onDeleteRecord(deletingRecord.id);
    setStatusMessage(`Deleted purchase record "${deletingRecord.productName}".`);
    setDeletingRecord(null);
  }

  function downloadRecordsCsv() {
    downloadBlob(
      `comparebuy-purchase-records-${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv(filteredRecords, PURCHASE_REPORT_COLUMNS),
      'text/csv;charset=utf-8;'
    );
  }

  function downloadRecordsPdf() {
    downloadPdfReport(
      `comparebuy-purchase-records-${new Date().toISOString().slice(0, 10)}.pdf`,
      'CompareBuy Purchase Records Report',
      buildPurchaseReportLines(filteredRecords)
    );
  }

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">
            <ReceiptIcon size={14} />
            <span>Proof of Purchase &amp; Bill Archive</span>
          </div>
          <h2>My Records</h2>
          <p className="section-subtitle">
            View all saved purchases in organized cards or a table. Inspect full bill details, edit
            entries, or remove outdated records anytime.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
          {compareRecordIds.length >= 2 && onGoToCompare ? (
            <button type="button" className="btn btn-accent" onClick={onGoToCompare}>
              <ColumnsIcon size={16} />
              <span>Compare Selected ({compareRecordIds.length})</span>
            </button>
          ) : null}
          <button type="button" className="btn btn-outline btn-sm" onClick={downloadRecordsCsv} disabled={filteredRecords.length === 0}>
            <DownloadIcon size={15} />
            <span>CSV</span>
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={downloadRecordsPdf} disabled={filteredRecords.length === 0}>
            <FileDownIcon size={15} />
            <span>PDF</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={onGoToAddPurchase}>
            <PlusCircleIcon size={16} />
            <span>Add Purchase</span>
          </button>
        </div>
      </div>

      {statusMessage ? (
        <div
          className="auth-alert auth-alert-success"
          role="status"
          style={{
            marginBottom: '1.25rem',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckIcon size={17} />
            <span>{statusMessage}</span>
          </span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setStatusMessage('')}
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <div className="card" style={{ marginBottom: '1rem' }}>
        <div className="card-top" style={{ marginBottom: '0.75rem', alignItems: 'flex-start' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Category-wise Purchase Management</h3>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--color-ink-muted)', fontSize: '0.86rem' }}>Track spending by category and click a category to filter records.</p>
          </div>
          <button type="button" className={`btn btn-outline btn-sm ${categoryFilter === 'All' ? 'btn-selected' : ''}`} onClick={() => setCategoryFilter('All')}>All</button>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {categoryStats.map((c) => (
            <button
              key={c.category}
              type="button"
              className={`btn btn-sm ${categoryFilter === c.category ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setCategoryFilter((prev) => (prev === c.category ? 'All' : c.category))}
              title={`Filter by ${c.category}`}
            >
              <span>{c.category}</span>
              <span className="count-pill" style={{ marginLeft: '0.35rem' }}>{c.count}</span>
              <span style={{ marginLeft: '0.35rem', opacity: 0.9 }}>{formatCurrency(c.total)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="records-filter-panel">
        <div className="toolbar" style={{ marginBottom: 0, border: 'none', padding: 0, boxShadow: 'none' }}>
          <div className="search-field">
            <span className="search-field-icon">
              <SearchIcon size={17} />
            </span>
            <input
              type="search"
              className="input"
              placeholder="Search by product name, brand, or shop name..."
              aria-label="Search purchase records by product name, brand, or shop name"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <div className="view-toggle" role="group" aria-label="Records layout mode">
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'cards' ? 'active' : ''}`}
              onClick={() => setViewMode('cards')}
            >
              <LayoutGridIcon size={15} />
              <span>Cards</span>
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              <TableIcon size={15} />
              <span>Table</span>
            </button>
          </div>

          <span className="category-chip">
            {filteredRecords.length} of {records.length} record{records.length === 1 ? '' : 's'} ·{' '}
            {formatCurrency(totalSpent)}
          </span>
        </div>

        <div className="filter-grid">
          <div>
            <label className="field-label" htmlFor="filter-category">
              Category
            </label>
            <select
              id="filter-category"
              className="select"
              style={{ width: '100%' }}
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="All">All Categories</option>
              {PURCHASE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="field-label" htmlFor="filter-date-from">
              Purchase Date From
            </label>
            <input
              id="filter-date-from"
              type="date"
              className="input"
              style={{ width: '100%' }}
              value={dateFrom}
              onChange={(event) => setDateFrom(event.target.value)}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="filter-date-to">
              Purchase Date To
            </label>
            <input
              id="filter-date-to"
              type="date"
              className="input"
              style={{ width: '100%' }}
              value={dateTo}
              onChange={(event) => setDateTo(event.target.value)}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="filter-min-price">
              Min Price ($)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              step="1"
              className="input"
              style={{ width: '100%' }}
              placeholder="0"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="filter-max-price">
              Max Price ($)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              step="1"
              className="input"
              style={{ width: '100%' }}
              placeholder="Any"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="filter-expiry">
              Warranty/Return
            </label>
            <select id="filter-expiry" className="select" style={{ width: '100%' }} value={expiryFilter} onChange={(event) => setExpiryFilter(event.target.value)}>
              <option value="all">All Statuses</option>
              <option value="soon">Expiring Soon (30d)</option>
              <option value="expired">Expired</option>
              <option value="active">Active (&gt;30d)</option>
            </select>
          </div>

          <div className="filter-reset-cell">
            <button
              type="button"
              className="btn btn-outline"
              style={{ width: '100%' }}
              disabled={!hasActiveFilters}
              onClick={resetFilters}
            >
              <RotateCcwIcon size={15} />
              <span>Clear Filters</span>
            </button>
          </div>
        </div>
      </div>

      {filteredRecords.length === 0 ? (
        <EmptyState
          title="No purchase records found"
          description="Add a new purchase record or clear your search, date, category, or price range filters."
          actionLabel={records.length === 0 ? 'Add First Purchase' : 'Reset Filters'}
          onAction={() => {
            if (records.length === 0) {
              onGoToAddPurchase();
            } else {
              resetFilters();
            }
          }}
        />
      ) : viewMode === 'cards' ? (
        <div className="card-grid">
          {filteredRecords.map((record) => {
            const fields = getRecordDisplayFields(record);
            const warrantyStatus = getWarrantyStatus(record.purchaseDate, record.warrantyMonths);
            const returnStatus = getReturnStatus(record.purchaseDate, record.returnDays);
            const StatusIcon = warrantyStatus.variant === 'safe' ? ShieldCheckIcon : AlertTriangleIcon;

            return (
              <article key={record.id} className="card product-card">
                <div>
                  <div className="card-top">
                    <span className="category-chip">{record.category || 'Purchase'}</span>
                    <span className={`badge badge-${warrantyStatus.variant}`}>
                      <StatusIcon size={13} />
                      <span>{warrantyStatus.label}</span>
                    </span>
                  </div>

                  <h3 style={{ marginTop: '0.85rem', marginBottom: '0.15rem' }}>
                    {record.productName}
                  </h3>
                  <p className="seller-line">
                    Shop: <strong>{fields.shopName}</strong>
                    {record.brand ? ` · ${record.brand}` : ''}
                  </p>

                  <ul className="meta-list">
                    <li>
                      <span className="meta-key">Purchase Date</span>
                      <span className="meta-val">{record.purchaseDate}</span>
                    </li>
                    <li>
                      <span className="meta-key">Quantity</span>
                      <span className="meta-val">{fields.quantity}</span>
                    </li>
                    <li>
                      <span className="meta-key">Total Price</span>
                      <span className="meta-val">{formatCurrency(fields.totalPrice)}</span>
                    </li>
                    <li>
                      <span className="meta-key">Bill Number</span>
                      <span className="meta-val">{fields.billNumber}</span>
                    </li>
                    <li>
                      <span className="meta-key">Warranty</span>
                      <span className="meta-val">{warrantyStatus.expiry ? formatShortDate(warrantyStatus.expiry) : 'N/A'}{warrantyStatus.daysLeft !== null ? ` (${warrantyStatus.daysLeft < 0 ? 'expired' : warrantyStatus.daysLeft + 'd left'})` : ''}</span>
                    </li>
                    <li>
                      <span className="meta-key">Return Window</span>
                      <span className="meta-val"><span className={`badge badge-${returnStatus.variant}`} style={{ fontSize: '0.72rem' }}>{returnStatus.label}</span></span>
                    </li>
                  </ul>

                  {record.receiptAttachment ? (
                    <div
                      style={{
                        marginTop: '0.75rem',
                        fontSize: '0.8rem',
                        color: 'var(--color-safe)',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                      }}
                    >
                      <PaperclipIcon size={13} />
                      <span>Receipt attached ({record.receiptAttachment.name})</span>
                    </div>
                  ) : null}
                </div>

                <div className="record-card-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setViewedRecord(record)}
                  >
                    <EyeIcon size={14} />
                    <span>View</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => openEditModal(record)}
                  >
                    <EditIcon size={14} />
                    <span>Edit</span>
                  </button>
                  {onToggleCompareRecord ? (
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        compareRecordIds.includes(record.id) ? 'btn-selected' : 'btn-outline'
                      }`}
                      onClick={() => onToggleCompareRecord(record.id)}
                    >
                      <ColumnsIcon size={14} />
                      <span>{compareRecordIds.includes(record.id) ? 'Picked' : 'Compare'}</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="btn btn-outline btn-sm btn-danger-outline"
                    onClick={() => setDeletingRecord(record)}
                  >
                    <TrashIcon size={14} />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="records-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Purchase Date</th>
                <th>Shop Name</th>
                <th>Qty</th>
                <th>Total Price</th>
                <th>Bill / Warranty / Return</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => {
                const fields = getRecordDisplayFields(record);
                const warrantyStatus = getWarrantyStatus(record.purchaseDate, record.warrantyMonths);
                const returnStatus = getReturnStatus(record.purchaseDate, record.returnDays);

                return (
                  <tr key={record.id}>
                    <td>
                      <strong>{record.productName}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
                        {record.brand ? `${record.brand} · ` : ''}
                        {record.category || 'Purchase'}
                      </div>
                    </td>
                    <td>{record.purchaseDate}</td>
                    <td>{fields.shopName}</td>
                    <td>{fields.quantity}</td>
                    <td>
                      <strong>{formatCurrency(fields.totalPrice)}</strong>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.82rem', marginBottom: '0.2rem' }}>{fields.billNumber}</div>
                      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                        <span className={`badge badge-${warrantyStatus.variant}`}>W: {warrantyStatus.label}</span>
                        <span className={`badge badge-${returnStatus.variant}`}>R: {returnStatus.label}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => setViewedRecord(record)}
                        >
                          <EyeIcon size={14} />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openEditModal(record)}
                        >
                          <EditIcon size={14} />
                          <span>Edit</span>
                        </button>
                        {onToggleCompareRecord ? (
                          <button
                            type="button"
                            className={`btn btn-sm ${
                              compareRecordIds.includes(record.id) ? 'btn-selected' : 'btn-outline'
                            }`}
                            onClick={() => onToggleCompareRecord(record.id)}
                          >
                            <ColumnsIcon size={14} />
                            <span>{compareRecordIds.includes(record.id) ? 'Picked' : 'Compare'}</span>
                          </button>
                        ) : null}
                        <button
                          type="button"
                          className="btn btn-outline btn-sm btn-danger-outline"
                          onClick={() => setDeletingRecord(record)}
                        >
                          <TrashIcon size={14} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* View Full Record & Bill Modal */}
      <Modal
        isOpen={Boolean(viewedRecord)}
        title={viewedRecord ? viewedRecord.productName : ''}
        onClose={() => setViewedRecord(null)}
      >
        {viewedRecord ? (() => {
          const fields = getRecordDisplayFields(viewedRecord);
          const warrantyStatus = getWarrantyStatus(viewedRecord.purchaseDate, viewedRecord.warrantyMonths);
          const returnStatus = getReturnStatus(viewedRecord.purchaseDate, viewedRecord.returnDays);
          return (
            <div id="print-record-area">
              <div className="print-only" style={{ marginBottom: '0.75rem' }}>
                <h2 style={{ margin: 0 }}>CompareBuy – Purchase Record</h2>
                <p style={{ margin: '0.2rem 0 0', color: '#555' }}>Printed from CompareBuy records</p>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                  marginBottom: '1rem',
                }}
              >
                <span className="category-chip">{viewedRecord.category || 'Purchase'}</span>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <span className={`badge badge-${warrantyStatus.variant}`}>Warranty: {warrantyStatus.label}</span>
                  <span className={`badge badge-${returnStatus.variant}`}>Return: {returnStatus.label}</span>
                </div>
              </div>

              <div className="price-callout">
                <div className="price-row">
                  <span className="price-effective">{formatCurrency(fields.totalPrice)}</span>
                  <span className="price-caption">Total Price (Final Paid)</span>
                </div>
                <div className="price-listed">
                  {fields.quantity} × {formatCurrency(fields.unitPrice)} ={' '}
                  {formatCurrency(fields.subtotal)} subtotal · +{formatCurrency(fields.gstAmount)}{' '}
                  GST · -{formatCurrency(fields.discountAmount)} Discount
                </div>
              </div>

              <ul className="meta-list" style={{ marginBottom: '1rem' }}>
                <li>
                  <span className="meta-key">Brand</span>
                  <span className="meta-val">{viewedRecord.brand || '—'}</span>
                </li>
                <li>
                  <span className="meta-key">Shop Name</span>
                  <span className="meta-val">{fields.shopName}</span>
                </li>
                <li>
                  <span className="meta-key">Purchase Date</span>
                  <span className="meta-val">{viewedRecord.purchaseDate}</span>
                </li>
                <li>
                  <span className="meta-key">Bill Number</span>
                  <span className="meta-val">{fields.billNumber}</span>
                </li>
                <li>
                  <span className="meta-key">Warranty Expiry</span>
                  <span className="meta-val">{warrantyStatus.expiry ? formatShortDate(warrantyStatus.expiry) : 'N/A'} {warrantyStatus.daysLeft !== null ? `(${warrantyStatus.daysLeft < 0 ? Math.abs(warrantyStatus.daysLeft) + 'd overdue' : warrantyStatus.daysLeft + 'd left'})` : ''}</span>
                </li>
                <li>
                  <span className="meta-key">Return Window Ends</span>
                  <span className="meta-val">{returnStatus.expiry ? formatShortDate(returnStatus.expiry) : 'N/A'} {returnStatus.daysLeft !== null ? `(${returnStatus.daysLeft < 0 ? 'ended' : returnStatus.daysLeft + 'd left'})` : ''}</span>
                </li>
              </ul>

              {viewedRecord.sellerDetails ? (
                <p style={{ fontSize: '0.9rem' }}>
                  <strong>Seller Details:</strong> {viewedRecord.sellerDetails}
                </p>
              ) : null}

              {viewedRecord.notes ? (
                <div className="action-box" style={{ marginBottom: '1rem' }}>
                  <strong>Notes:</strong> {viewedRecord.notes}
                </div>
              ) : null}

              {viewedRecord.receiptAttachment ? (
                <div style={{ marginTop: '1rem' }}>
                  <strong style={{ display: 'block', marginBottom: '0.5rem' }}>
                    Attached Receipt ({viewedRecord.receiptAttachment.name})
                  </strong>
                  {viewedRecord.receiptAttachment.type.startsWith('image/') ? (
                    <img
                      src={viewedRecord.receiptAttachment.dataUrl}
                      alt={`Receipt for ${viewedRecord.productName}`}
                      className="receipt-modal-img"
                    />
                  ) : (
                    <a
                      href={viewedRecord.receiptAttachment.dataUrl}
                      download={viewedRecord.receiptAttachment.name}
                      className="btn btn-outline btn-sm"
                    >
                      Download PDF Receipt
                    </a>
                  )}
                </div>
              ) : null}

              <div className="no-print" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
                  <PrinterIcon size={14} />
                  <span>Print / Save PDF</span>
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => openEditModal(viewedRecord)}>
                  <EditIcon size={14} />
                  <span>Edit Record</span>
                </button>
              </div>
            </div>
          );
        })() : null}
      </Modal>

      {/* Edit Record Modal */}
      <Modal
        isOpen={Boolean(editingForm)}
        title={editingForm ? `Edit · ${editingForm.productName || 'Purchase Record'}` : ''}
        onClose={() => setEditingForm(null)}
      >
        {editingForm ? (
          <form noValidate onSubmit={handleSaveEdit}>
            <div className="record-form-grid">
              <div>
                <label className="field-label" htmlFor="edit-product">
                  Product Name *
                </label>
                <input
                  id="edit-product"
                  className={`input ${editErrors.productName ? 'input-error' : ''}`}
                  style={{ width: '100%' }}
                  value={editingForm.productName}
                  onChange={(e) => handleEditField('productName', e.target.value)}
                />
                {editErrors.productName ? (
                  <p className="field-error">{editErrors.productName}</p>
                ) : null}
              </div>

              <div>
                <label className="field-label" htmlFor="edit-brand">
                  Brand *
                </label>
                <input
                  id="edit-brand"
                  className={`input ${editErrors.brand ? 'input-error' : ''}`}
                  style={{ width: '100%' }}
                  value={editingForm.brand}
                  onChange={(e) => handleEditField('brand', e.target.value)}
                />
                {editErrors.brand ? <p className="field-error">{editErrors.brand}</p> : null}
              </div>

              <div>
                <label className="field-label" htmlFor="edit-category">
                  Category *
                </label>
                <select
                  id="edit-category"
                  className="select"
                  style={{ width: '100%' }}
                  value={editingForm.category}
                  onChange={(e) => handleEditField('category', e.target.value)}
                >
                  {PURCHASE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="field-label" htmlFor="edit-shop">
                  Shop Name *
                </label>
                <input
                  id="edit-shop"
                  className={`input ${editErrors.shopName ? 'input-error' : ''}`}
                  style={{ width: '100%' }}
                  value={editingForm.shopName}
                  onChange={(e) => handleEditField('shopName', e.target.value)}
                />
                {editErrors.shopName ? <p className="field-error">{editErrors.shopName}</p> : null}
              </div>

              <div>
                <label className="field-label" htmlFor="edit-date">
                  Purchase Date *
                </label>
                <input
                  id="edit-date"
                  type="date"
                  max={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                    .toISOString()
                    .slice(0, 10)}
                  className={`input ${editErrors.purchaseDate ? 'input-error' : ''}`}
                  style={{ width: '100%' }}
                  value={editingForm.purchaseDate}
                  onChange={(e) => handleEditField('purchaseDate', e.target.value)}
                />
                {editErrors.purchaseDate ? (
                  <p className="field-error">{editErrors.purchaseDate}</p>
                ) : null}
              </div>

              <div>
                <label className="field-label" htmlFor="edit-qty">
                  Quantity *
                </label>
                <input
                  id="edit-qty"
                  type="number"
                  min="1"
                  step="1"
                  className={`input ${editErrors.quantity ? 'input-error' : ''}`}
                  style={{ width: '100%' }}
                  value={editingForm.quantity}
                  onChange={(e) => handleEditField('quantity', e.target.value)}
                />
                {editErrors.quantity ? <p className="field-error">{editErrors.quantity}</p> : null}
              </div>

              <div>
                <label className="field-label" htmlFor="edit-unit">
                  Unit Price ($) *
                </label>
                <input
                  id="edit-unit"
                  type="number"
                  min="0.01"
                  step="0.01"
                  className={`input ${editErrors.unitPrice ? 'input-error' : ''}`}
                  style={{ width: '100%' }}
                  value={editingForm.unitPrice}
                  onChange={(e) => handleEditField('unitPrice', e.target.value)}
                />
                {editErrors.unitPrice ? (
                  <p className="field-error">{editErrors.unitPrice}</p>
                ) : null}
              </div>

              <div>
                <label className="field-label" htmlFor="edit-total">
                  Subtotal ($) *
                </label>
                <input
                  id="edit-total"
                  type="number"
                  min="0.01"
                  step="0.01"
                  className={`input ${editErrors.totalAmount ? 'input-error' : ''}`}
                  style={{ width: '100%' }}
                  value={editingForm.totalAmount}
                  onChange={(e) => handleEditField('totalAmount', e.target.value)}
                />
                {editErrors.totalAmount ? (
                  <p className="field-error">{editErrors.totalAmount}</p>
                ) : null}
              </div>

              <div>
                <label className="field-label" htmlFor="edit-bill">
                  Bill Number
                </label>
                <input
                  id="edit-bill"
                  className="input"
                  style={{ width: '100%' }}
                  value={editingForm.billNumber}
                  onChange={(e) => handleEditField('billNumber', e.target.value)}
                />
              </div>

              <div>
                <label className="field-label" htmlFor="edit-gst">
                  GST Amount ($)
                </label>
                <input
                  id="edit-gst"
                  type="number"
                  min="0"
                  step="0.01"
                  className={`input ${editErrors.gstAmount ? 'input-error' : ''}`}
                  style={{ width: '100%' }}
                  value={editingForm.gstAmount}
                  onChange={(e) => handleEditField('gstAmount', e.target.value)}
                />
                {editErrors.gstAmount ? (
                  <p className="field-error">{editErrors.gstAmount}</p>
                ) : null}
              </div>

              <div>
                <label className="field-label" htmlFor="edit-discount">
                  Discount ($)
                </label>
                <input
                  id="edit-discount"
                  type="number"
                  min="0"
                  step="0.01"
                  className={`input ${editErrors.discountAmount ? 'input-error' : ''}`}
                  style={{ width: '100%' }}
                  value={editingForm.discountAmount}
                  onChange={(e) => handleEditField('discountAmount', e.target.value)}
                />
                {editErrors.discountAmount ? (
                  <p className="field-error">{editErrors.discountAmount}</p>
                ) : null}
              </div>

              <div>
                <label className="field-label" htmlFor="edit-final">
                  Final Amount Paid ($) *
                </label>
                <input
                  id="edit-final"
                  type="number"
                  min="0"
                  step="0.01"
                  className={`input ${editErrors.finalAmountPaid ? 'input-error' : ''}`}
                  style={{ width: '100%' }}
                  value={editingForm.finalAmountPaid}
                  onChange={(e) => handleEditField('finalAmountPaid', e.target.value)}
                />
                {editErrors.finalAmountPaid ? (
                  <p className="field-error">{editErrors.finalAmountPaid}</p>
                ) : null}
              </div>

              <div>
                <label className="field-label" htmlFor="edit-warranty">
                  Warranty (Months)
                </label>
                <input
                  id="edit-warranty"
                  type="number"
                  min="0"
                  className="input"
                  style={{ width: '100%' }}
                  value={editingForm.warrantyMonths}
                  onChange={(e) => handleEditField('warrantyMonths', e.target.value)}
                />
              </div>

              <div>
                <label className="field-label" htmlFor="edit-return">
                  Return Window (Days)
                </label>
                <input
                  id="edit-return"
                  type="number"
                  min="0"
                  className="input"
                  style={{ width: '100%' }}
                  value={editingForm.returnDays}
                  onChange={(e) => handleEditField('returnDays', e.target.value)}
                />
              </div>
            </div>

            <div style={{ marginTop: '0.9rem' }}>
              <label className="field-label" htmlFor="edit-seller-details">
                Seller Details
              </label>
              <input
                id="edit-seller-details"
                className="input"
                style={{ width: '100%' }}
                value={editingForm.sellerDetails}
                onChange={(e) => handleEditField('sellerDetails', e.target.value)}
              />
            </div>

            <div style={{ marginTop: '0.9rem' }}>
              <label className="field-label" htmlFor="edit-notes">
                Notes
              </label>
              <input
                id="edit-notes"
                className="input"
                style={{ width: '100%' }}
                value={editingForm.notes}
                onChange={(e) => handleEditField('notes', e.target.value)}
              />
            </div>

            <div
              style={{
                marginTop: '1.25rem',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '0.6rem',
              }}
            >
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setEditingForm(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Changes
              </button>
            </div>
          </form>
        ) : null}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingRecord)}
        title="Delete Purchase Record?"
        onClose={() => setDeletingRecord(null)}
      >
        {deletingRecord ? (
          <div>
            <p>
              Are you sure you want to remove <strong>{deletingRecord.productName}</strong> from{' '}
              <strong>{getRecordDisplayFields(deletingRecord).shopName}</strong>? This action cannot
              be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setDeletingRecord(null)}
              >
                Cancel
              </button>
              <button type="button" className="btn btn-danger" onClick={confirmDelete}>
                <TrashIcon size={15} />
                <span>Delete Record</span>
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}
