import { useMemo, useState } from 'react';
import { formatCurrency } from '../../utils/compareHelpers';
import { CalculatorIcon, RotateCcwIcon, CheckIcon } from '../common/Icons';

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export default function PriceCalculator() {
  const [gst, setGst] = useState({ amount: '1000', gstRate: '18', mode: 'exclusive', discount: '0' });
  const [unit, setUnit] = useState({ priceA: '200', qtyA: '2', priceB: '350', qtyB: '4' });

  const gstResult = useMemo(() => {
    const amount = Math.max(0, num(gst.amount));
    const rate = Math.max(0, num(gst.gstRate));
    const discount = Math.max(0, num(gst.discount));
    if (gst.mode === 'inclusive') {
      const base = amount / (1 + rate / 100);
      const gstAmt = amount - base;
      const final = Math.max(0, amount - discount);
      return { base, gstAmt, total: amount, final };
    }
    const gstAmt = (amount * rate) / 100;
    const total = amount + gstAmt;
    const final = Math.max(0, total - discount);
    return { base: amount, gstAmt, total, final };
  }, [gst]);

  const unitResult = useMemo(() => {
    const pA = Math.max(0, num(unit.priceA));
    const qA = Math.max(1, num(unit.qtyA));
    const pB = Math.max(0, num(unit.priceB));
    const qB = Math.max(1, num(unit.qtyB));
    const perA = pA / qA;
    const perB = pB / qB;
    const diff = Math.abs(perA - perB);
    const cheaper = perA === perB ? 'Both are equal' : perA < perB ? 'Option A is cheaper per unit' : 'Option B is cheaper per unit';
    return { perA, perB, diff, cheaper };
  }, [unit]);

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow"><CalculatorIcon size={14} /><span>Quick Consumer Math</span></div>
          <h2>GST &amp; Unit Price Calculator</h2>
          <p className="section-subtitle">Calculate GST (inclusive/exclusive), discount impact, and compare per-unit value across pack sizes before you buy.</p>
        </div>
      </div>

      <div className="dashboard-charts-grid">
        <article className="card">
          <div className="card-top" style={{ marginBottom: '0.75rem' }}><h3 style={{ margin: 0 }}>GST &amp; Discount Calculator</h3><button type="button" className="btn btn-outline btn-sm" onClick={() => setGst({ amount: '1000', gstRate: '18', mode: 'exclusive', discount: '0' })}><RotateCcwIcon size={14} /><span>Reset</span></button></div>
          <div className="record-form-grid">
            <div><label className="field-label" htmlFor="gst-amt">Amount ($)</label><input id="gst-amt" className="input" style={{ width: '100%' }} type="number" min="0" step="0.01" value={gst.amount} onChange={(e) => setGst({ ...gst, amount: e.target.value })} /></div>
            <div><label className="field-label" htmlFor="gst-rate">GST Rate (%)</label><input id="gst-rate" className="input" style={{ width: '100%' }} type="number" min="0" step="0.01" value={gst.gstRate} onChange={(e) => setGst({ ...gst, gstRate: e.target.value })} /></div>
            <div><label className="field-label" htmlFor="gst-mode">GST Mode</label><select id="gst-mode" className="select" style={{ width: '100%' }} value={gst.mode} onChange={(e) => setGst({ ...gst, mode: e.target.value })}><option value="exclusive">Exclusive (add GST)</option><option value="inclusive">Inclusive (extract GST)</option></select></div>
            <div><label className="field-label" htmlFor="gst-disc">Discount ($)</label><input id="gst-disc" className="input" style={{ width: '100%' }} type="number" min="0" step="0.01" value={gst.discount} onChange={(e) => setGst({ ...gst, discount: e.target.value })} /></div>
          </div>
          <div className="results-kpi-grid" style={{ marginTop: '1rem' }}>
            <div className="card result-kpi-card"><div className="result-kpi-label">Base Amount</div><div className="result-kpi-value">{formatCurrency(gstResult.base)}</div></div>
            <div className="card result-kpi-card"><div className="result-kpi-label">GST Amount</div><div className="result-kpi-value">{formatCurrency(gstResult.gstAmt)}</div></div>
            <div className="card result-kpi-card"><div className="result-kpi-label">Total (Before Discount)</div><div className="result-kpi-value">{formatCurrency(gstResult.total)}</div></div>
            <div className="card result-kpi-card"><div className="result-kpi-label">Final Payable</div><div className="result-kpi-value" style={{ color: 'var(--color-brand)' }}>{formatCurrency(gstResult.final)}</div></div>
          </div>
          <div className="action-box" style={{ marginTop: '0.75rem' }}><strong>Bill check:</strong> Final payable = Base + GST - Discount. Always verify this on the seller invoice.</div>
        </article>

        <article className="card">
          <div className="card-top" style={{ marginBottom: '0.75rem' }}><h3 style={{ margin: 0 }}>Per-Unit / Pack Comparator</h3><button type="button" className="btn btn-outline btn-sm" onClick={() => setUnit({ priceA: '200', qtyA: '2', priceB: '350', qtyB: '4' })}><RotateCcwIcon size={14} /><span>Reset</span></button></div>
          <div className="record-form-grid">
            <div><label className="field-label" htmlFor="u-pa">Option A Price ($)</label><input id="u-pa" className="input" style={{ width: '100%' }} type="number" min="0" step="0.01" value={unit.priceA} onChange={(e) => setUnit({ ...unit, priceA: e.target.value })} /></div>
            <div><label className="field-label" htmlFor="u-qa">Option A Quantity</label><input id="u-qa" className="input" style={{ width: '100%' }} type="number" min="1" step="1" value={unit.qtyA} onChange={(e) => setUnit({ ...unit, qtyA: e.target.value })} /></div>
            <div><label className="field-label" htmlFor="u-pb">Option B Price ($)</label><input id="u-pb" className="input" style={{ width: '100%' }} type="number" min="0" step="0.01" value={unit.priceB} onChange={(e) => setUnit({ ...unit, priceB: e.target.value })} /></div>
            <div><label className="field-label" htmlFor="u-qb">Option B Quantity</label><input id="u-qb" className="input" style={{ width: '100%' }} type="number" min="1" step="1" value={unit.qtyB} onChange={(e) => setUnit({ ...unit, qtyB: e.target.value })} /></div>
          </div>
          <div className="results-kpi-grid" style={{ marginTop: '1rem' }}>
            <div className="card result-kpi-card"><div className="result-kpi-label">Option A Per Unit</div><div className="result-kpi-value">{formatCurrency(unitResult.perA)}</div></div>
            <div className="card result-kpi-card"><div className="result-kpi-label">Option B Per Unit</div><div className="result-kpi-value">{formatCurrency(unitResult.perB)}</div></div>
            <div className="card result-kpi-card" style={{ gridColumn: 'span 2' }}><div className="result-kpi-label">Difference / Unit</div><div className="result-kpi-value" style={{ color: 'var(--color-safe)' }}>{formatCurrency(unitResult.diff)}</div><p className="result-kpi-meta" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><CheckIcon size={14} />{unitResult.cheaper}</p></div>
          </div>
          <div className="action-box" style={{ marginTop: '0.75rem' }}><strong>Fair comparison:</strong> A lower pack price can still be costlier per unit. Always normalize by quantity.</div>
        </article>
      </div>
    </section>
  );
}
