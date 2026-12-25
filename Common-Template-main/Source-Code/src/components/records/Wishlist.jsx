import { useState } from 'react';
import { PURCHASE_CATEGORIES } from '../../data/recordsData';
import { formatCurrency } from '../../utils/compareHelpers';
import EmptyState from '../common/EmptyState';
import {
  PlusCircleIcon,
  TrashIcon,
  ArrowRightIcon,
  HeartIcon,
  TargetIcon,
  CheckIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  CalendarIcon,
} from '../common/Icons';

function getTodayDate() {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}

function blank(defaultCategory = 'Electronics') {
  return {
    name: '',
    brand: '',
    category: defaultCategory,
    targetPrice: '',
    currentPrice: '',
    shop: '',
    priority: 'Medium',
    notes: '',
  };
}

function getHistory(item) {
  if (!Array.isArray(item.priceHistory)) return [];
  return item.priceHistory
    .filter((entry) => entry && Number.isFinite(Number(entry.price)) && Number(entry.price) > 0)
    .map((entry) => ({
      id: entry.id || `price-${entry.date || 'history'}-${entry.price}`,
      date: entry.date || '',
      price: Number(entry.price),
      shop: entry.shop || item.shop || '',
    }))
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

function getPriceStats(item) {
  const history = getHistory(item);
  if (history.length === 0) {
    return { history, latest: null, lowest: null, highest: null, change: 0, changePct: 0 };
  }
  const prices = history.map((entry) => entry.price);
  const latest = prices[prices.length - 1];
  const first = prices[0];
  const lowest = Math.min(...prices);
  const highest = Math.max(...prices);
  const change = latest - first;
  const changePct = first > 0 ? (change / first) * 100 : 0;
  return { history, latest, lowest, highest, change, changePct };
}

function formatHistoryDate(value) {
  if (!value) return 'Date not set';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function Wishlist({ items, onAdd, onDelete, onMoveToPurchase, onAddPrice, onDeletePrice, defaultCategory = 'Electronics' }) {
  const [form, setForm] = useState(() => blank(defaultCategory));
  const [priceDrafts, setPriceDrafts] = useState({});
  const [msg, setMsg] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      setMsg('Product name is required.');
      return;
    }
    const currentPrice = Number(form.currentPrice);
    const priceHistory =
      Number.isFinite(currentPrice) && currentPrice > 0
        ? [
            {
              id: `price-${Date.now()}`,
              date: getTodayDate(),
              price: currentPrice,
              shop: form.shop.trim(),
            },
          ]
        : [];

    onAdd({
      id: `wish-${Date.now()}`,
      name: form.name.trim(),
      brand: form.brand.trim(),
      category: form.category,
      targetPrice: Number(form.targetPrice) || 0,
      shop: form.shop.trim(),
      priority: form.priority,
      notes: form.notes.trim(),
      createdAt: new Date().toISOString(),
      priceHistory,
    });
    setForm(blank(defaultCategory));
    setMsg(
      priceHistory.length > 0
        ? 'Saved to wishlist with the first recorded price.'
        : 'Saved to wishlist. Record a price to start price tracking.'
    );
  }

  function updatePriceDraft(itemId, field, value) {
    setPriceDrafts((prev) => ({
      ...prev,
      [itemId]: {
        date: getTodayDate(),
        price: '',
        ...(prev[itemId] || {}),
        [field]: value,
      },
    }));
  }

  function submitPrice(e, item) {
    e.preventDefault();
    const draft = priceDrafts[item.id] || { date: getTodayDate(), price: '' };
    const price = Number(draft.price);
    if (!Number.isFinite(price) || price <= 0) {
      setMsg('Enter a valid price greater than 0.');
      return;
    }
    onAddPrice(item.id, {
      id: `price-${Date.now()}`,
      date: draft.date || getTodayDate(),
      price,
      shop: item.shop || '',
    });
    setPriceDrafts((prev) => ({ ...prev, [item.id]: { date: getTodayDate(), price: '' } }));
    setMsg(`Recorded ${formatCurrency(price)} for "${item.name}".`);
  }

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow"><HeartIcon size={14} /><span>Plan Before You Buy</span></div>
          <h2>Wishlist / Planned Purchases</h2>
          <p className="section-subtitle">Save products you plan to buy, record prices over time, compare with your target price, and move items to Add Purchase when ready.</p>
        </div>
      </div>

      <div className="analyzer-grid">
        <form className="card" onSubmit={submit}>
          <h3 style={{ marginTop: 0 }}>Add Planned Item</h3>
          <div className="record-form-grid">
            <div><label className="field-label" htmlFor="w-name">Product Name *</label><input id="w-name" className="input" style={{ width: '100%' }} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Mixer Grinder 750W" /></div>
            <div><label className="field-label" htmlFor="w-brand">Brand</label><input id="w-brand" className="input" style={{ width: '100%' }} value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="Brand (optional)" /></div>
            <div><label className="field-label" htmlFor="w-cat">Category</label><select id="w-cat" className="select" style={{ width: '100%' }} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{PURCHASE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
            <div><label className="field-label" htmlFor="w-price">Target Price ($)</label><input id="w-price" className="input" style={{ width: '100%' }} type="number" min="0" step="0.01" value={form.targetPrice} onChange={(e) => setForm({ ...form, targetPrice: e.target.value })} placeholder="0.00" /></div>
            <div><label className="field-label" htmlFor="w-current-price">Current Recorded Price ($)</label><input id="w-current-price" className="input" style={{ width: '100%' }} type="number" min="0" step="0.01" value={form.currentPrice} onChange={(e) => setForm({ ...form, currentPrice: e.target.value })} placeholder="e.g. 499" /></div>
            <div><label className="field-label" htmlFor="w-shop">Preferred Shop</label><input id="w-shop" className="input" style={{ width: '100%' }} value={form.shop} onChange={(e) => setForm({ ...form, shop: e.target.value })} placeholder="Shop / website" /></div>
            <div><label className="field-label" htmlFor="w-pri">Priority</label><select id="w-pri" className="select" style={{ width: '100%' }} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}><option>High</option><option>Medium</option><option>Low</option></select></div>
          </div>
          <div style={{ marginTop: '0.9rem' }}><label className="field-label" htmlFor="w-notes">Notes (features to check, warranty needed, etc.)</label><input id="w-notes" className="input" style={{ width: '100%' }} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="e.g. Need 2-year warranty, check GST invoice" /></div>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary"><PlusCircleIcon size={16} /><span>Save to Wishlist</span></button>
            {msg ? <span style={{ color: 'var(--color-safe)', fontSize: '0.86rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><CheckIcon size={14} />{msg}</span> : null}
          </div>
        </form>

        <div className="card auth-aside">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}><TargetIcon size={20} /><h3 style={{ margin: 0 }}>Smart Pre-Buy Tip</h3></div>
          <p style={{ color: 'var(--color-ink-secondary)', fontSize: '0.92rem' }}>Record prices each time you check a product. The price history helps you see whether today's offer is actually cheaper than past prices.</p>
          <div className="action-box"><strong>Use with:</strong> Compare Products, Pre-Buy Checklist, and GST/Unit Price Calculator.</div>
        </div>
      </div>

      <div style={{ marginTop: '1.35rem' }}>
        <div className="card-top" style={{ marginBottom: '0.85rem' }}><h3 style={{ margin: 0 }}>Saved Planned Items ({items.length})</h3></div>
        {items.length === 0 ? <EmptyState title="No planned purchases yet" description="Add items you intend to buy so you can track target prices and purchase them mindfully." /> : (
          <div className="card-grid">
            {items.map((item) => {
              const stats = getPriceStats(item);
              const chartHistory = stats.history.slice(-8);
              const chartMin = stats.lowest ?? 0;
              const chartMax = stats.highest ?? 0;
              const draft = priceDrafts[item.id] || { date: getTodayDate(), price: '' };
              const atTarget = stats.latest !== null && item.targetPrice > 0 && stats.latest <= item.targetPrice;

              return (
                <article key={item.id} className="card product-card">
                  <div>
                    <div className="card-top"><span className="category-chip">{item.category}</span><span className={`badge ${item.priority === 'High' ? 'badge-danger' : item.priority === 'Low' ? 'badge-safe' : 'badge-warn'}`}>{item.priority} priority</span></div>
                    <h3 style={{ marginTop: '0.8rem', marginBottom: '0.1rem' }}>{item.name}</h3>
                    <p className="seller-line">{item.brand || 'Any brand'}{item.shop ? ` • ${item.shop}` : ''}</p>
                    <ul className="meta-list">
                      <li><span className="meta-key">Target Price</span><span className="meta-val">{item.targetPrice ? formatCurrency(item.targetPrice) : '—'}</span></li>
                      <li><span className="meta-key">Latest Recorded</span><span className="meta-val">{stats.latest !== null ? formatCurrency(stats.latest) : '—'}</span></li>
                      <li><span className="meta-key">Lowest / Highest</span><span className="meta-val">{stats.lowest !== null ? `${formatCurrency(stats.lowest)} / ${formatCurrency(stats.highest)}` : '—'}</span></li>
                      <li>
                        <span className="meta-key">Price Change</span>
                        <span className="meta-val">
                          {stats.history.length > 1 ? (
                            <span className={`badge ${stats.change > 0 ? 'badge-danger' : stats.change < 0 ? 'badge-safe' : 'badge-warn'}`}>
                              {stats.change > 0 ? <TrendingUpIcon size={12} /> : stats.change < 0 ? <TrendingDownIcon size={12} /> : null}
                              {stats.change > 0 ? '+' : ''}{formatCurrency(stats.change)} ({stats.changePct.toFixed(1)}%)
                            </span>
                          ) : '—'}
                        </span>
                      </li>
                      <li><span className="meta-key">Target Status</span><span className="meta-val">{atTarget ? <span className="badge badge-safe"><CheckIcon size={12} /> At or below target</span> : stats.latest !== null ? 'Above target / no target' : 'No price recorded'}</span></li>
                      <li><span className="meta-key">Notes</span><span className="meta-val">{item.notes || '—'}</span></li>
                    </ul>
                  </div>

                  {chartHistory.length > 0 ? (
                    <div style={{ marginTop: '0.9rem' }}>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)', marginBottom: '0.35rem' }}>Recorded Price Trend ({chartHistory.length} point{chartHistory.length === 1 ? '' : 's'})</div>
                      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.35rem', height: '74px', padding: '0.35rem', border: '1px solid var(--color-border)', borderRadius: '10px' }}>
                        {chartHistory.map((entry) => {
                          const span = chartMax - chartMin;
                          const height = span > 0 ? 12 + ((entry.price - chartMin) / span) * 76 : 62;
                          return (
                            <div key={entry.id} title={`${formatHistoryDate(entry.date)}: ${formatCurrency(entry.price)}`} style={{ flex: 1, minWidth: '10px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%' }}>
                              <div style={{ height: `${height}%`, background: 'var(--color-brand)', borderRadius: '5px 5px 0 0' }} />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}

                  {stats.history.length > 0 ? (
                    <div style={{ marginTop: '0.8rem' }}>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-ink-muted)', marginBottom: '0.3rem' }}>Recent Price Records</div>
                      <div style={{ display: 'grid', gap: '0.35rem' }}>
                        {stats.history.slice(-5).reverse().map((entry) => (
                          <div key={entry.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.82rem', borderBottom: '1px dashed var(--color-border)', paddingBottom: '0.25rem' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}><CalendarIcon size={12} />{formatHistoryDate(entry.date)}</span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                              <strong>{formatCurrency(entry.price)}</strong>
                              <button type="button" className="btn btn-outline btn-sm" style={{ minHeight: '24px', padding: '0.1rem 0.35rem' }} onClick={() => onDeletePrice(item.id, entry.id)} aria-label={`Delete price record from ${formatHistoryDate(entry.date)}`}><TrashIcon size={12} /></button>
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <form style={{ marginTop: '0.85rem', display: 'grid', gap: '0.45rem' }} onSubmit={(e) => submitPrice(e, item)}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
                      <div><label className="field-label" htmlFor={`price-${item.id}`}>Price ($)</label><input id={`price-${item.id}`} className="input" style={{ width: '100%' }} type="number" min="0" step="0.01" value={draft.price} onChange={(e) => updatePriceDraft(item.id, 'price', e.target.value)} placeholder="0.00" /></div>
                      <div><label className="field-label" htmlFor={`price-date-${item.id}`}>Date</label><input id={`price-date-${item.id}`} className="input" style={{ width: '100%' }} type="date" max={getTodayDate()} value={draft.date} onChange={(e) => updatePriceDraft(item.id, 'date', e.target.value)} /></div>
                    </div>
                    <button type="submit" className="btn btn-outline btn-sm"><PlusCircleIcon size={14} /><span>Record Price</span></button>
                  </form>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => onMoveToPurchase(item)}><ArrowRightIcon size={14} /><span>Move to Add Purchase</span></button>
                    <button type="button" className="btn btn-outline btn-sm btn-danger-outline" onClick={() => onDelete(item.id)}><TrashIcon size={14} /><span>Remove</span></button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
