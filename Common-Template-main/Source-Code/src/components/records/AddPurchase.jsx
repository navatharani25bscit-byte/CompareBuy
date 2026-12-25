import { useState, useMemo, useRef, useEffect } from 'react';
import { PURCHASE_CATEGORIES } from '../../data/recordsData';
import { formatCurrency } from '../../utils/compareHelpers';
import { validatePurchase } from '../../utils/validationHelpers';
import {
  PlusCircleIcon,
  CheckIcon,
  ArrowRightIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  AlertTriangleIcon,
  RotateCcwIcon,
  UploadIcon,
  ImageIcon,
  PaperclipIcon,
  TrashIcon,
} from '../common/Icons';

const MAX_RECEIPT_BYTES = 2 * 1024 * 1024;
const ALLOWED_RECEIPT_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
];

function getTodayDate() {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}

function formatNumberInput(value) {
  if (Number.isNaN(value)) return '';
  return value.toFixed(2).replace(/\.00$/, '');
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function createInitialForm(defaultCategory = 'Electronics') {
  return {
    productName: '',
    brand: '',
    category: defaultCategory,

    shopName: '',
    purchaseDate: getTodayDate(),
    quantity: '1',
    unitPrice: '',
    totalAmount: '',
    billNumber: '',
    sellerDetails: '',
    gstAmount: '0',
    discountAmount: '0',
    finalAmountPaid: '',
    warrantyMonths: '12',
    returnDays: '30',
    notes: '',
  };
}

export default function AddPurchase({ onAddRecord, onGoToRecords, initialDraft = null, defaultCategory = 'Electronics' }) {
  const [form, setForm] = useState(() => ({ ...createInitialForm(defaultCategory), ...(initialDraft || {}) }));
  useEffect(() => { if (initialDraft) { setForm((prev) => ({ ...createInitialForm(defaultCategory), ...prev, ...initialDraft })); } }, [initialDraft, defaultCategory]);

  const [isManualTotal, setIsManualTotal] = useState(false);
  const [isManualFinal, setIsManualFinal] = useState(false);
  const [receiptAttachment, setReceiptAttachment] = useState(null);
  const [receiptError, setReceiptError] = useState('');
  const [touched, setTouched] = useState({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [formBannerError, setFormBannerError] = useState('');
  const [savedRecord, setSavedRecord] = useState(null);
  const fileInputRef = useRef(null);

  const errors = useMemo(() => validatePurchase(form), [form]);

  function computeBillFinal(totalStr, gstStr, discountStr) {
    if (totalStr === '') return '';
    const total = Number(totalStr);
    const gst = Number(gstStr || 0);
    const discount = Number(discountStr || 0);
    if (Number.isNaN(total) || Number.isNaN(gst) || Number.isNaN(discount)) return '';
    return formatNumberInput(Math.max(0, total + gst - discount));
  }

  function handleFieldChange(field, nextValue) {
    setForm((prev) => {
      const updated = { ...prev, [field]: nextValue };

      if ((field === 'quantity' || field === 'unitPrice') && !isManualTotal) {
        const qty = Number(updated.quantity);
        const unit = Number(updated.unitPrice);
        if (
          updated.quantity !== '' &&
          updated.unitPrice !== '' &&
          !Number.isNaN(qty) &&
          !Number.isNaN(unit)
        ) {
          updated.totalAmount = formatNumberInput(qty * unit);
        } else if (updated.unitPrice === '') {
          updated.totalAmount = '';
        }
      }

      if (
        (field === 'quantity' ||
          field === 'unitPrice' ||
          field === 'totalAmount' ||
          field === 'gstAmount' ||
          field === 'discountAmount') &&
        !isManualFinal
      ) {
        updated.finalAmountPaid = computeBillFinal(
          updated.totalAmount,
          updated.gstAmount,
          updated.discountAmount
        );
      }

      return updated;
    });

    if (field === 'totalAmount') {
      setIsManualTotal(true);
    }
    if (field === 'finalAmountPaid') {
      setIsManualFinal(true);
    }
    if (formBannerError) setFormBannerError('');
    if (savedRecord) setSavedRecord(null);
  }

  function handleSyncTotal() {
    const qty = Number(form.quantity);
    const unit = Number(form.unitPrice);
    setIsManualTotal(false);
    if (!Number.isNaN(qty) && !Number.isNaN(unit) && form.unitPrice !== '') {
      const nextTotal = formatNumberInput(qty * unit);
      setForm((prev) => ({
        ...prev,
        totalAmount: nextTotal,
        finalAmountPaid: isManualFinal
          ? prev.finalAmountPaid
          : computeBillFinal(nextTotal, prev.gstAmount, prev.discountAmount),
      }));
    }
  }

  function handleSyncFinal() {
    setIsManualFinal(false);
    setForm((prev) => ({
      ...prev,
      finalAmountPaid: computeBillFinal(prev.totalAmount, prev.gstAmount, prev.discountAmount),
    }));
  }

  function handleReceiptChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setReceiptError('');
    if (!ALLOWED_RECEIPT_TYPES.includes(file.type)) {
      setReceiptError('Unsupported file type. Upload a PNG, JPG, WEBP, GIF image or PDF receipt.');
      event.target.value = '';
      return;
    }
    if (file.size > MAX_RECEIPT_BYTES) {
      setReceiptError('File is too large. Please upload a receipt smaller than 2 MB.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setReceiptAttachment({
        name: file.name,
        type: file.type,
        size: file.size,
        dataUrl: reader.result,
      });
    };
    reader.onerror = () => {
      setReceiptError('Could not read the selected file. Please try another receipt.');
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveReceipt() {
    setReceiptAttachment(null);
    setReceiptError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function shouldShowError(field) {
    return (touched[field] || submittedOnce) && Boolean(errors[field]);
  }

  function handleReset() {
    setForm(createInitialForm(defaultCategory));

    setIsManualTotal(false);
    setIsManualFinal(false);
    handleRemoveReceipt();
    setTouched({});
    setSubmittedOnce(false);
    setFormBannerError('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmittedOnce(true);
    setTouched({
      productName: true,
      brand: true,
      category: true,
      shopName: true,
      purchaseDate: true,
      quantity: true,
      unitPrice: true,
      totalAmount: true,
      gstAmount: true,
      discountAmount: true,
      finalAmountPaid: true,
    });

    if (Object.keys(errors).length > 0 || receiptError) {
      setSavedRecord(null);
      setFormBannerError('Please fix the highlighted fields below before saving your purchase.');
      return;
    }

    const total = Number(form.totalAmount);
    const gst = Number(form.gstAmount || 0);
    const discount = Number(form.discountAmount || 0);
    const finalPaid = Number(form.finalAmountPaid);
    const resolvedBillNo = form.billNumber.trim() || `BILL-${String(Date.now()).slice(-5)}`;

    const newRecord = {
      id: `rec-${Date.now()}`,
      productName: form.productName.trim(),
      brand: form.brand.trim(),
      category: form.category,
      shopName: form.shopName.trim(),
      seller: form.shopName.trim(),
      sellerDetails: form.sellerDetails.trim(),
      purchaseDate: form.purchaseDate,
      quantity: Number(form.quantity),
      unitPrice: Number(form.unitPrice),
      totalAmount: total,
      gstAmount: gst,
      discountAmount: discount,
      finalAmountPaid: finalPaid,
      totalPaid: finalPaid,
      warrantyMonths: Number(form.warrantyMonths) || 0,
      returnDays: Number(form.returnDays) || 0,
      billNumber: resolvedBillNo,
      invoiceRef: resolvedBillNo,
      receiptAttachment,
      notes: form.notes.trim(),
    };

    onAddRecord(newRecord);
    setSavedRecord(newRecord);
    setFormBannerError('');
    handleReset();
  }

  const computedTotal =
    form.quantity !== '' && form.unitPrice !== ''
      ? Number(form.quantity) * Number(form.unitPrice)
      : null;

  const computedFinal =
    form.totalAmount !== ''
      ? Math.max(
          0,
          Number(form.totalAmount) + Number(form.gstAmount || 0) - Number(form.discountAmount || 0)
        )
      : null;

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">
            <PlusCircleIcon size={14} />
            <span>Log Purchase &amp; Bill</span>
          </div>
          <h2>Add Purchase</h2>
          <p className="section-subtitle">
            Enter purchase details, bill breakdown (bill number, seller details, GST, discount,
            final paid), and attach a receipt image or PDF for your personal records.
          </p>
        </div>

        <button type="button" className="btn btn-outline" onClick={onGoToRecords}>
          <ReceiptIcon size={16} />
          <span>View My Records</span>
        </button>
      </div>

      {savedRecord ? (
        <div
          className="auth-alert auth-alert-success"
          role="status"
          style={{
            marginBottom: '1.35rem',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckIcon size={18} />
            <span>
              Saved <strong>{savedRecord.productName}</strong> ({savedRecord.brand}) Â· Bill{' '}
              <strong>{savedRecord.billNumber}</strong> Â· Final Paid{' '}
              <strong>{formatCurrency(savedRecord.finalAmountPaid)}</strong>
              {savedRecord.receiptAttachment ? ' (with receipt attached)' : ''}.
            </span>
          </span>
          <button type="button" className="btn btn-primary btn-sm" onClick={onGoToRecords}>
            <span>Open My Records</span>
            <ArrowRightIcon size={14} />
          </button>
        </div>
      ) : null}

      {formBannerError ? (
        <div className="auth-alert auth-alert-error" role="alert" style={{ marginBottom: '1.25rem' }}>
          <AlertTriangleIcon size={18} />
          <span>{formBannerError}</span>
        </div>
      ) : null}

      <div className="analyzer-grid">
        <form className="card" noValidate onSubmit={handleSubmit}>
          <h3 style={{ marginBottom: '1rem' }}>1. Purchase Information</h3>
          <div className="record-form-grid">
            <div>
              <label className="field-label" htmlFor="add-product">
                Product Name *
              </label>
              <input
                id="add-product"
                className={`input ${shouldShowError('productName') ? 'input-error' : ''}`}
                style={{ width: '100%' }}
                placeholder="e.g. UltraSharp Monitor 27&quot;"
                value={form.productName}
                aria-invalid={shouldShowError('productName')}
                aria-describedby={shouldShowError('productName') ? 'err-productName' : undefined}
                onChange={(e) => handleFieldChange('productName', e.target.value)}
                onBlur={() => handleBlur('productName')}
              />
              {shouldShowError('productName') ? (
                <p id="err-productName" className="field-error">
                  {errors.productName}
                </p>
              ) : null}
            </div>

            <div>
              <label className="field-label" htmlFor="add-brand">
                Brand *
              </label>
              <input
                id="add-brand"
                className={`input ${shouldShowError('brand') ? 'input-error' : ''}`}
                style={{ width: '100%' }}
                placeholder="e.g. Dell, Sony, PureHome"
                value={form.brand}
                aria-invalid={shouldShowError('brand')}
                aria-describedby={shouldShowError('brand') ? 'err-brand' : undefined}
                onChange={(e) => handleFieldChange('brand', e.target.value)}
                onBlur={() => handleBlur('brand')}
              />
              {shouldShowError('brand') ? (
                <p id="err-brand" className="field-error">
                  {errors.brand}
                </p>
              ) : null}
            </div>

            <div>
              <label className="field-label" htmlFor="add-category">
                Category *
              </label>
              <select
                id="add-category"
                className={`select ${shouldShowError('category') ? 'input-error' : ''}`}
                style={{ width: '100%' }}
                value={form.category}
                aria-invalid={shouldShowError('category')}
                aria-describedby={shouldShowError('category') ? 'err-category' : undefined}
                onChange={(e) => handleFieldChange('category', e.target.value)}
                onBlur={() => handleBlur('category')}
              >
                <option value="">Select category</option>
                {PURCHASE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {shouldShowError('category') ? (
                <p id="err-category" className="field-error">
                  {errors.category}
                </p>
              ) : null}
            </div>

            <div>
              <label className="field-label" htmlFor="add-shop">
                Shop Name *
              </label>
              <input
                id="add-shop"
                className={`input ${shouldShowError('shopName') ? 'input-error' : ''}`}
                style={{ width: '100%' }}
                placeholder="e.g. Nova Electronics Official"
                value={form.shopName}
                aria-invalid={shouldShowError('shopName')}
                aria-describedby={shouldShowError('shopName') ? 'err-shopName' : undefined}
                onChange={(e) => handleFieldChange('shopName', e.target.value)}
                onBlur={() => handleBlur('shopName')}
              />
              {shouldShowError('shopName') ? (
                <p id="err-shopName" className="field-error">
                  {errors.shopName}
                </p>
              ) : null}
            </div>

            <div>
              <label className="field-label" htmlFor="add-date">
                Purchase Date *
              </label>
              <input
                id="add-date"
                type="date"
                max={getTodayDate()}
                className={`input ${shouldShowError('purchaseDate') ? 'input-error' : ''}`}
                style={{ width: '100%' }}
                value={form.purchaseDate}
                aria-invalid={shouldShowError('purchaseDate')}
                aria-describedby={shouldShowError('purchaseDate') ? 'err-purchaseDate' : undefined}
                onChange={(e) => handleFieldChange('purchaseDate', e.target.value)}
                onBlur={() => handleBlur('purchaseDate')}
              />
              {shouldShowError('purchaseDate') ? (
                <p id="err-purchaseDate" className="field-error">
                  {errors.purchaseDate}
                </p>
              ) : null}
            </div>

            <div>
              <label className="field-label" htmlFor="add-qty">
                Quantity *
              </label>
              <input
                id="add-qty"
                type="number"
                min="1"
                step="1"
                className={`input ${shouldShowError('quantity') ? 'input-error' : ''}`}
                style={{ width: '100%' }}
                placeholder="1"
                value={form.quantity}
                aria-invalid={shouldShowError('quantity')}
                aria-describedby={shouldShowError('quantity') ? 'err-quantity' : undefined}
                onChange={(e) => handleFieldChange('quantity', e.target.value)}
                onBlur={() => handleBlur('quantity')}
              />
              {shouldShowError('quantity') ? (
                <p id="err-quantity" className="field-error">
                  {errors.quantity}
                </p>
              ) : null}
            </div>

            <div>
              <label className="field-label" htmlFor="add-unit-price">
                Unit Price ($) *
              </label>
              <input
                id="add-unit-price"
                type="number"
                min="0.01"
                step="0.01"
                className={`input ${shouldShowError('unitPrice') ? 'input-error' : ''}`}
                style={{ width: '100%' }}
                placeholder="199.99"
                value={form.unitPrice}
                aria-invalid={shouldShowError('unitPrice')}
                aria-describedby={shouldShowError('unitPrice') ? 'err-unitPrice' : undefined}
                onChange={(e) => handleFieldChange('unitPrice', e.target.value)}
                onBlur={() => handleBlur('unitPrice')}
              />
              {shouldShowError('unitPrice') ? (
                <p id="err-unitPrice" className="field-error">
                  {errors.unitPrice}
                </p>
              ) : null}
            </div>

            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                <label className="field-label" htmlFor="add-total">
                  Total Amount ($) *
                </label>
                {isManualTotal && computedTotal !== null && !Number.isNaN(computedTotal) ? (
                  <button type="button" className="link-inline-btn" onClick={handleSyncTotal}>
                    Reset to {formatCurrency(computedTotal)}
                  </button>
                ) : null}
              </div>
              <input
                id="add-total"
                type="number"
                min="0.01"
                step="0.01"
                className={`input ${shouldShowError('totalAmount') ? 'input-error' : ''}`}
                style={{ width: '100%' }}
                placeholder="Subtotal (Qty Ã— Unit Price)"
                value={form.totalAmount}
                aria-invalid={shouldShowError('totalAmount')}
                aria-describedby={shouldShowError('totalAmount') ? 'err-totalAmount' : undefined}
                onChange={(e) => handleFieldChange('totalAmount', e.target.value)}
                onBlur={() => handleBlur('totalAmount')}
              />
              {shouldShowError('totalAmount') ? (
                <p id="err-totalAmount" className="field-error">
                  {errors.totalAmount}
                </p>
              ) : null}
            </div>
          </div>

          <div className="bill-section-divider">
            <h3 style={{ marginBottom: '0.35rem' }}>2. Purchase Bill Information</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--color-ink-muted)', marginBottom: '1rem' }}>
              Record your tax invoice breakdown and attach a photo or PDF copy of the bill.
            </p>

            <div className="record-form-grid">
              <div>
                <label className="field-label" htmlFor="add-bill-number">
                  Bill Number
                </label>
                <input
                  id="add-bill-number"
                  className="input"
                  style={{ width: '100%' }}
                  placeholder="e.g. BILL-2026-4829"
                  value={form.billNumber}
                  onChange={(e) => handleFieldChange('billNumber', e.target.value)}
                />
              </div>

              <div>
                <label className="field-label" htmlFor="add-seller-details">
                  Seller Details (Address / Tax ID / Contact)
                </label>
                <input
                  id="add-seller-details"
                  className="input"
                  style={{ width: '100%' }}
                  placeholder="e.g. GSTIN 27AABCN1234F1Z5 Â· Downtown Branch"
                  value={form.sellerDetails}
                  onChange={(e) => handleFieldChange('sellerDetails', e.target.value)}
                />
              </div>

              <div>
                <label className="field-label" htmlFor="add-gst">
                  GST Amount ($)
                </label>
                <input
                  id="add-gst"
                  type="number"
                  min="0"
                  step="0.01"
                  className={`input ${shouldShowError('gstAmount') ? 'input-error' : ''}`}
                  style={{ width: '100%' }}
                  value={form.gstAmount}
                  aria-invalid={shouldShowError('gstAmount')}
                  aria-describedby={shouldShowError('gstAmount') ? 'err-gstAmount' : undefined}
                  onChange={(e) => handleFieldChange('gstAmount', e.target.value)}
                  onBlur={() => handleBlur('gstAmount')}
                />
                {shouldShowError('gstAmount') ? (
                  <p id="err-gstAmount" className="field-error">
                    {errors.gstAmount}
                  </p>
                ) : null}
              </div>

              <div>
                <label className="field-label" htmlFor="add-discount">
                  Discount ($)
                </label>
                <input
                  id="add-discount"
                  type="number"
                  min="0"
                  step="0.01"
                  className={`input ${shouldShowError('discountAmount') ? 'input-error' : ''}`}
                  style={{ width: '100%' }}
                  value={form.discountAmount}
                  aria-invalid={shouldShowError('discountAmount')}
                  aria-describedby={
                    shouldShowError('discountAmount') ? 'err-discountAmount' : undefined
                  }
                  onChange={(e) => handleFieldChange('discountAmount', e.target.value)}
                  onBlur={() => handleBlur('discountAmount')}
                />
                {shouldShowError('discountAmount') ? (
                  <p id="err-discountAmount" className="field-error">
                    {errors.discountAmount}
                  </p>
                ) : null}
              </div>

              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <label className="field-label" htmlFor="add-final-paid">
                    Final Amount Paid ($) *
                  </label>
                  {isManualFinal && computedFinal !== null && !Number.isNaN(computedFinal) ? (
                    <button type="button" className="link-inline-btn" onClick={handleSyncFinal}>
                      Reset to {formatCurrency(computedFinal)}
                    </button>
                  ) : null}
                </div>
                <input
                  id="add-final-paid"
                  type="number"
                  min="0"
                  step="0.01"
                  className={`input ${shouldShowError('finalAmountPaid') ? 'input-error' : ''}`}
                  style={{ width: '100%' }}
                  placeholder="Subtotal + GST - Discount"
                  value={form.finalAmountPaid}
                  aria-invalid={shouldShowError('finalAmountPaid')}
                  aria-describedby={
                    shouldShowError('finalAmountPaid') ? 'err-finalAmountPaid' : undefined
                  }
                  onChange={(e) => handleFieldChange('finalAmountPaid', e.target.value)}
                  onBlur={() => handleBlur('finalAmountPaid')}
                />
                {shouldShowError('finalAmountPaid') ? (
                  <p id="err-finalAmountPaid" className="field-error">
                    {errors.finalAmountPaid}
                  </p>
                ) : null}
              </div>

              <div>
                <label className="field-label" htmlFor="add-warranty">
                  Warranty / Return Window (Months / Days)
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <input
                    id="add-warranty"
                    type="number"
                    min="0"
                    className="input"
                    aria-label="Warranty months"
                    placeholder="12 mo"
                    value={form.warrantyMonths}
                    onChange={(e) => handleFieldChange('warrantyMonths', e.target.value)}
                  />
                  <input
                    id="add-return"
                    type="number"
                    min="0"
                    className="input"
                    aria-label="Return window days"
                    placeholder="30 d"
                    value={form.returnDays}
                    onChange={(e) => handleFieldChange('returnDays', e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div style={{ marginTop: '1rem' }}>
              <label className="field-label" htmlFor="add-receipt-upload">
                Attach Bill Image or Upload Receipt (PNG, JPG, WEBP, PDF Â· max 2 MB)
              </label>

              <div className="receipt-upload-box">
                <input
                  ref={fileInputRef}
                  id="add-receipt-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
                  className="sr-only"
                  onChange={handleReceiptChange}
                />
                <div className="receipt-upload-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <UploadIcon size={15} />
                    <span>{receiptAttachment ? 'Replace Receipt' : 'Upload Bill / Receipt'}</span>
                  </button>
                  <span style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)' }}>
                    Stored locally in your browser for personal records
                  </span>
                </div>

                {receiptError ? <p className="field-error">{receiptError}</p> : null}

                {receiptAttachment ? (
                  <div className="receipt-preview-card">
                    <div className="receipt-preview-info">
                      {receiptAttachment.type.startsWith('image/') ? (
                        <img
                          src={receiptAttachment.dataUrl}
                          alt={`Preview of ${receiptAttachment.name}`}
                          className="receipt-thumb"
                        />
                      ) : (
                        <span className="receipt-pdf-badge" aria-hidden="true">
                          <PaperclipIcon size={18} />
                        </span>
                      )}
                      <div>
                        <strong style={{ fontSize: '0.88rem', display: 'block' }}>
                          {receiptAttachment.name}
                        </strong>
                        <span style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)' }}>
                          {receiptAttachment.type === 'application/pdf' ? 'PDF Document' : 'Image'} Â·{' '}
                          {formatFileSize(receiptAttachment.size)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={handleRemoveReceipt}
                    >
                      <TrashIcon size={14} />
                      <span>Remove</span>
                    </button>
                  </div>
                ) : null}
              </div>
            </div>

            <div style={{ marginTop: '0.95rem' }}>
              <label className="field-label" htmlFor="add-notes">
                Notes
              </label>
              <input
                id="add-notes"
                className="input"
                style={{ width: '100%' }}
                placeholder="e.g. Paid via credit card; tax invoice verified"
                value={form.notes}
                onChange={(e) => handleFieldChange('notes', e.target.value)}
              />
            </div>
          </div>

          <div
            style={{
              marginTop: '1.25rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--color-border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <div>
              <span style={{ fontSize: '0.84rem', color: 'var(--color-ink-muted)' }}>
                Final Amount Paid:{' '}
              </span>
              <strong style={{ fontSize: '1.2rem' }}>
                {form.finalAmountPaid !== '' && !Number.isNaN(Number(form.finalAmountPaid))
                  ? formatCurrency(Number(form.finalAmountPaid))
                  : '$0'}
              </strong>
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-outline" onClick={handleReset}>
                <RotateCcwIcon size={15} />
                <span>Reset</span>
              </button>
              <button type="submit" className="btn btn-primary">
                <PlusCircleIcon size={16} />
                <span>Save Purchase</span>
              </button>
            </div>
          </div>
        </form>

        <aside className="card auth-aside">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <ShieldCheckIcon size={20} />
            <h3 style={{ margin: 0 }}>Why Save Your Bill &amp; Receipt?</h3>
          </div>
          <p style={{ color: 'var(--color-ink-secondary)', fontSize: '0.92rem' }}>
            A complete tax bill with GST breakdown, seller details, and an uploaded receipt image is
            your strongest evidence for warranty service, defective returns, and billing disputes.
          </p>

          <ul className="feature-bullets" style={{ marginTop: '0.75rem' }}>
            <li>
              <CheckIcon size={15} />
              <span>Tracks subtotal, GST, discount, and final amount paid</span>
            </li>
            <li>
              <CheckIcon size={15} />
              <span>Stores seller details and bill number for quick lookup</span>
            </li>
            <li>
              <CheckIcon size={15} />
              <span>Attaches bill images or PDF receipts viewable in My Records</span>
            </li>
            <li>
              <CheckIcon size={15} />
              <span>Kept privately in your browser without server uploads</span>
            </li>
          </ul>

          <div className="action-box" style={{ marginTop: '1.1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.25rem' }}>
              <ImageIcon size={16} />
              <strong>Receipt Tip</strong>
            </div>
            Thermal paper receipts fade quicklyâ€”attaching a quick photo keeps the bill number and
            GST details readable throughout your warranty period.
          </div>
        </aside>
      </div>
    </section>
  );
}



