import { useMemo } from 'react';
import { formatCurrency } from '../../utils/compareHelpers';
import { calculateDashboardAnalytics } from '../../utils/analyticsHelpers';
import { BarChartIcon, TrendingUpIcon, ReceiptIcon, WalletIcon, AlertTriangleIcon } from '../common/Icons';

function monthLabel(key) {
  if (!key || key.length < 7) return key || 'Unknown';
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export default function AnalyticsPage({ records }) {
  const a = useMemo(() => calculateDashboardAnalytics(records), [records]);
  const maxMonth = Math.max(1, ...a.monthlyTrend.map((m) => m.amount));
  const maxCat = Math.max(1, ...a.categoryBreakdown.map((c) => c.amount));

  return (
    <div className="container page-shell">
      <div className="page-header">
        <p className="eyebrow">
          <span className="eyebrow-icon"><BarChartIcon size={15} /></span>
          <span>Spending Analytics</span>
        </p>
        <h1 className="page-title">See where your money goes</h1>
        <p className="page-subtitle">
          All charts and totals are calculated from your saved purchase records (local data).
        </p>
      </div>

      <div className="stat-grid" style={{ marginBottom: '1.25rem' }}>
        <div className="stat-card">
          <span className="stat-icon" style={{ color: 'var(--color-brand)' }}><WalletIcon size={20} /></span>
          <div className="stat-value">{formatCurrency(a.totalSpent)}</div>
          <div className="stat-label">Total Spent</div>
        </div>
        <div className="stat-card">
          <span className="stat-icon" style={{ color: 'var(--color-brand)' }}><ReceiptIcon size={20} /></span>
          <div className="stat-value">{records.length}</div>
          <div className="stat-label">Purchases</div>
        </div>
        <div className="stat-card">
          <span className="stat-icon" style={{ color: 'var(--color-brand)' }}><TrendingUpIcon size={20} /></span>
          <div className="stat-value">{formatCurrency(a.avgPurchase)}</div>
          <div className="stat-label">Avg. per Purchase</div>
        </div>
        <div className="stat-card">
          <span className="stat-icon" style={{ color: a.momDelta > 0 ? 'var(--color-warn)' : 'var(--color-safe)' }}><TrendingUpIcon size={20} /></span>
          <div className="stat-value">{a.momDelta > 0 ? '+' : ''}{formatCurrency(a.momDelta)}</div>
          <div className="stat-label">vs Last Month</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
        <div className="card">
          <h3 style={{ marginTop: 0, marginBottom: '0.35rem' }}>Monthly Purchase Trend</h3>
          <p style={{ marginTop: 0, color: 'var(--color-ink-muted)', fontSize: '0.9rem' }}>Spending amount by month (from purchase dates).</p>
          {a.monthlyTrend.length === 0 ? (
            <p style={{ color: 'var(--color-ink-muted)' }}>No dated purchases yet. Add a purchase to see trends.</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.7rem' }}>
              {a.monthlyTrend.map((m) => (
                <div key={m.month}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', fontSize: '0.86rem', marginBottom: '0.25rem' }}>
                    <span><strong>{monthLabel(m.month)}</strong> <span style={{ color: 'var(--color-ink-muted)' }}>({m.count} purchase{m.count === 1 ? '' : 's'})</span></span>
                    <span style={{ fontWeight: 700 }}>{formatCurrency(m.amount)}</span>
                  </div>
                  <div style={{ height: 10, background: 'var(--color-surface-alt, #eef2f7)', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ width: `${Math.max(4, (m.amount / maxMonth) * 100)}%`, height: '100%', background: 'var(--color-brand)', borderRadius: 999 }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0, marginBottom: '0.35rem' }}>Category-wise Expenses</h3>
          <p style={{ marginTop: 0, color: 'var(--color-ink-muted)', fontSize: '0.9rem' }}>How much you spent in each category.</p>
          {a.categoryBreakdown.length === 0 ? (
            <p style={{ color: 'var(--color-ink-muted)' }}>No purchase data yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.7rem' }}>
              {a.categoryBreakdown.map((c) => (
                <div key={c.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', fontSize: '0.86rem', marginBottom: '0.25rem' }}>
                    <span><strong>{c.name}</strong> <span style={{ color: 'var(--color-ink-muted)' }}>({c.pct.toFixed(1)}%)</span></span>
                    <span style={{ fontWeight: 700 }}>{formatCurrency(c.amount)}</span>
                  </div>
                  <div style={{ height: 10, background: 'var(--color-surface-alt, #eef2f7)', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ width: `${Math.max(4, (c.amount / maxCat) * 100)}%`, height: '100%', background: '#0f766e', borderRadius: 999 }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginTop: 0, marginBottom: '0.75rem' }}>Spending Pattern Insights</h3>
          <ul className="meta-list">
            <li><span className="meta-key">Top category</span><span className="meta-val">{a.topCategory ? `${a.topCategory.name} (${formatCurrency(a.topCategory.amount)})` : '—'}</span></li>
            <li><span className="meta-key">Highest-spend month</span><span className="meta-val">{a.highestMonth ? `${monthLabel(a.highestMonth.month)} (${formatCurrency(a.highestMonth.amount)})` : '—'}</span></li>
            <li><span className="meta-key">Most used shop</span><span className="meta-val">{a.topShop ? `${a.topShop.name} (${formatCurrency(a.topShop.amount)})` : '—'}</span></li>
            <li><span className="meta-key">Most bought brand</span><span className="meta-val">{a.topBrand ? `${a.topBrand.name} (${formatCurrency(a.topBrand.amount)})` : '—'}</span></li>
            <li><span className="meta-key">Total GST paid</span><span className="meta-val">{formatCurrency(a.totalGst)}</span></li>
            <li><span className="meta-key">Total discounts</span><span className="meta-val">{formatCurrency(a.totalDiscount)}</span></li>
          </ul>
          {a.momDelta > 0 ? (
            <div className="notice warn" style={{ marginTop: '1rem' }}>
              <AlertTriangleIcon size={18} />
              <span>Spending is up by {formatCurrency(a.momDelta)} this month vs last month (based on saved records).</span>
            </div>
          ) : (
            <div className="notice safe" style={{ marginTop: '1rem' }}>
              <TrendingUpIcon size={18} />
              <span>{a.momDelta < 0 ? `Spending is down by ${formatCurrency(Math.abs(a.momDelta))} vs last month.` : 'Spending is stable compared to last month.'}</span>
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0, marginBottom: '0.75rem' }}>Monthly Breakdown (Table)</h3>
          {a.monthlyTrend.length === 0 ? (
            <p style={{ color: 'var(--color-ink-muted)' }}>No monthly data available.</p>
          ) : (
            <div className="table-wrap">
              <table className="records-table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Purchases</th>
                    <th>Total Spent</th>
                    <th>Avg / Purchase</th>
                  </tr>
                </thead>
                <tbody>
                  {a.monthlyTrend.slice().reverse().map((m) => (
                    <tr key={m.month}>
                      <td><strong>{monthLabel(m.month)}</strong></td>
                      <td>{m.count}</td>
                      <td>{formatCurrency(m.amount)}</td>
                      <td>{formatCurrency(m.count ? m.amount / m.count : 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p style={{ margin: '0.75rem 0 0', fontSize: '0.8rem', color: 'var(--color-ink-muted)' }}>
            Tip: For accurate trends, keep purchase dates and final amount paid filled in each record.
          </p>
        </div>
      </div>
    </div>
  );
}
