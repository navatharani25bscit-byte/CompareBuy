import { useMemo, useState } from 'react';
import { COMPLAINT_GUIDANCE_PROBLEMS, LEGAL_DISCLAIMER } from '../../data/rightsData';
import { formatCurrency } from '../../utils/compareHelpers';
import { getRecordDisplayFields } from '../../utils/recordsHelpers';
import { downloadBlob } from '../../utils/exportHelpers';
import { FileTextIcon, CopyIcon, PrinterIcon, DownloadIcon, CheckIcon, AlertTriangleIcon } from '../common/Icons';

export default function ComplaintDraft({ records }) {
  const [recordId, setRecordId] = useState(records[0]?.id || '');
  const [issueId, setIssueId] = useState(COMPLAINT_GUIDANCE_PROBLEMS[0].id);
  const [consumerName, setConsumerName] = useState('');
  const [contact, setContact] = useState('');
  const [details, setDetails] = useState('');
  const [copied, setCopied] = useState('');

  const selectedRecord = useMemo(() => records.find((r) => r.id === recordId) || null, [records, recordId]);
  const issue = useMemo(() => COMPLAINT_GUIDANCE_PROBLEMS.find((p) => p.id === issueId) || COMPLAINT_GUIDANCE_PROBLEMS[0], [issueId]);
  const fields = selectedRecord ? getRecordDisplayFields(selectedRecord) : null;

  const draft = useMemo(() => {
    const today = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
    const name = consumerName.trim() || '[Your Full Name]';
    const contactLine = contact.trim() || '[Email / Phone]';
    const productLine = selectedRecord ? `${selectedRecord.productName} (${selectedRecord.brand || 'N/A'}, ${selectedRecord.category || 'N/A'})` : '[Product Name]';
    const sellerLine = selectedRecord ? (fields?.shopName || 'Seller') : '[Seller/Shop Name]';
    const billLine = selectedRecord ? `${fields?.billNumber || 'N/A'} dated ${selectedRecord.purchaseDate || 'N/A'} for ${formatCurrency(fields?.totalPrice || 0)} (Qty: ${fields?.quantity || 1})` : '[Bill No / Date / Amount]';
    const extra = details.trim() || '[Describe what happened, dates, and any prior communication.]';
    return `Date: ${today}
To,
The Customer Support / Grievance Officer
${sellerLine}

Subject: Complaint regarding ${issue.title.toLowerCase()} - ${productLine}

Dear Sir/Madam,

I, ${name} (${contactLine}), am writing to formally raise a complaint regarding the following purchase:
- Product: ${productLine}
- Seller/Shop: ${sellerLine}
- Invoice/Bill: ${billLine}

Issue: ${issue.title}
${issue.description}

Details of the complaint:
${extra}

I request you to kindly provide an appropriate resolution (repair/replacement/refund/corrected bill as applicable) within a reasonable time. Please treat this as a written notice and acknowledge receipt of this complaint.

If the issue is not resolved, I may escalate the matter to the National Consumer Helpline (1915 / consumerhelpline.gov.in) and/or the appropriate Consumer Commission under the Consumer Protection Act, 2019, with supporting documents.

Documents enclosed/available: ${(issue.requiredDocuments || []).slice(0, 4).join('; ')}.

Sincerely,
${name}
${contactLine}`;
  }, [consumerName, contact, selectedRecord, fields, issue, details]);

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied('Draft copied to clipboard.');
    } catch {
      setCopied('Copy failed. Please select and copy manually.');
    }
  }

  function downloadDraft() {
    downloadBlob(`complaint-draft-${(selectedRecord?.productName || 'purchase').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.txt`, draft, 'text/plain;charset=utf-8');
    setCopied('Draft downloaded as a text file.');
  }

  function printDraft() {
    const w = window.open('', '_blank', 'width=900,height=700');
    if (!w) return;
    w.document.write(`<html><head><title>Complaint Draft</title><style>body{font-family:Arial,sans-serif;padding:28px;line-height:1.6;color:#111}pre{white-space:pre-wrap;font-family:inherit}</style></head><body><pre>${draft.replace(/</g, '&lt;')}</pre></body></html>`);
    w.document.close();
    w.focus();
    w.print();
  }

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow"><FileTextIcon size={14} /><span>Dispute Assistance</span></div>
          <h2>Complaint Draft Generator</h2>
          <p className="section-subtitle">Generate a ready-to-send consumer complaint draft using your saved purchase record and the issue type. Review and edit details before sending.</p>
        </div>
      </div>

      {!records.length ? (
        <div className="card"><p style={{ margin: 0 }}>Add a purchase record first to auto-fill complaint details. You can still read complaint guidance in Legal Awareness.</p></div>
      ) : null}

      <div className="analyzer-grid">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>1. Complaint Details</h3>
          <div className="record-form-grid">
            <div>
              <label className="field-label" htmlFor="cd-record">Purchase Record</label>
              <select id="cd-record" className="select" style={{ width: '100%' }} value={recordId} onChange={(e) => setRecordId(e.target.value)}>
                <option value="">Select a saved record (optional)</option>
                {records.map((r) => { const f = getRecordDisplayFields(r); return <option key={r.id} value={r.id}>{r.productName} - {f.shopName} ({r.purchaseDate})</option>; })}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="cd-issue">Issue Type</label>
              <select id="cd-issue" className="select" style={{ width: '100%' }} value={issueId} onChange={(e) => setIssueId(e.target.value)}>
                {COMPLAINT_GUIDANCE_PROBLEMS.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="cd-name">Your Name</label>
              <input id="cd-name" className="input" style={{ width: '100%' }} value={consumerName} onChange={(e) => setConsumerName(e.target.value)} placeholder="Full name" />
            </div>
            <div>
              <label className="field-label" htmlFor="cd-contact">Email / Phone</label>
              <input id="cd-contact" className="input" style={{ width: '100%' }} value={contact} onChange={(e) => setContact(e.target.value)} placeholder="name@example.com / +91..." />
            </div>
          </div>

          <div style={{ marginTop: '0.9rem' }}>
            <label className="field-label" htmlFor="cd-details">What happened? (facts, dates, prior chats/calls)</label>
            <textarea id="cd-details" className="input" style={{ width: '100%', minHeight: 120, resize: 'vertical' }} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Example: On delivery the product was damaged. I emailed support on ... but no refund was issued." />
          </div>

          <div className="action-box" style={{ marginTop: '1rem' }}>
            <strong>Suggested lawful steps ({issue.title}):</strong>
            <ol className="guidance-steps-list" style={{ marginTop: '0.5rem' }}>{issue.lawfulSteps.slice(0, 3).map((s) => <li key={s}>{s}</li>)}</ol>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '1rem' }}>
            <button type="button" className="btn btn-primary" onClick={copyDraft}><CopyIcon size={15} /><span>Copy Draft</span></button>
            <button type="button" className="btn btn-outline" onClick={downloadDraft}><DownloadIcon size={15} /><span>Download .txt</span></button>
            <button type="button" className="btn btn-outline" onClick={printDraft}><PrinterIcon size={15} /><span>Print</span></button>
          </div>
          {copied ? <div className="auth-alert auth-alert-success" style={{ marginTop: '0.75rem' }}><CheckIcon size={16} /><span>{copied}</span></div> : null}
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>2. Generated Draft (Review before sending)</h3>
          <textarea className="input" style={{ width: '100%', minHeight: 420, resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.55 }} value={draft} readOnly aria-label="Generated complaint draft" />
          <div className="disclaimer-banner" style={{ marginTop: '0.85rem' }}><AlertTriangleIcon size={16} /><span>{LEGAL_DISCLAIMER}</span></div>
        </div>
      </div>
    </section>
  );
}
