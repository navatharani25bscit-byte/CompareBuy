import { useMemo, useState } from "react";
import { formatCurrency } from "../../utils/compareHelpers";
import { getRecordDisplayFields } from "../../utils/recordsHelpers";
import { getExpiryStatus, formatShortDate } from "../../utils/dateHelpers";
import { calculateDashboardAnalytics, getBudgetStatus } from "../../utils/analyticsHelpers";
import { downloadBlob, toCsv, buildReminderIcs } from "../../utils/exportHelpers";
import { PURCHASE_CATEGORIES } from "../../data/recordsData";
import EmptyState from "../common/EmptyState";
import {
  BarChartIcon, ReceiptIcon, ColumnsIcon, ShieldCheckIcon, PlusCircleIcon, ArrowRightIcon,
  TrendingDownIcon, BookOpenIcon, LandmarkIcon, RotateCcwIcon, BellIcon, WalletIcon,
  DownloadIcon, UploadIcon, PrinterIcon, CalendarIcon, DatabaseIcon, AlertTriangleIcon,
  CheckIcon, TargetIcon, TrendingUpIcon, FileDownIcon
} from "../common/Icons";

export default function Dashboard({
  records, comparisonHistory, selectedCompareRecordIds, currentUser, onNavigate, onOpenResources,
  onLoadComparison, onClearComparisonHistory, budgets, onUpdateBudgets, onImportData, onResetData,
  wishlistCount, settings = {}, profile = {}, defaultCategory = "Electronics",
}) {
  const [importMsg, setImportMsg] = useState("");
  const [budgetDraft, setBudgetDraft] = useState({ monthly: budgets?.monthly || "", category: budgets?.category || defaultCategory, categoryAmount: budgets?.categoryAmount || "" });
  const reminderLeadDays = Number.isFinite(Number(settings.reminderLeadDays)) ? Number(settings.reminderLeadDays) : 7;


  const stats = useMemo(() => {
    const categoryTotals = {};
    const monthlyTotals = {};
    let totalSpent = 0; let totalGst = 0; let totalDiscount = 0; let totalUnits = 0; let receiptCount = 0;
    const expiring = [];
    for (const rec of records) {
      const fields = getRecordDisplayFields(rec);
      const amount = Number(fields.totalPrice) || 0;
      const gst = Number(fields.gstAmount) || 0;
      const discount = Number(fields.discountAmount) || 0;
      const qty = Math.max(1, Number(fields.quantity) || 1);
      totalSpent += amount; totalGst += gst; totalDiscount += discount; totalUnits += qty;
      if (rec.receiptAttachment) receiptCount += 1;
      const cat = rec.category || "Other";
      categoryTotals[cat] = (categoryTotals[cat] || 0) + amount;
      const monthKey = typeof rec.purchaseDate === "string" && rec.purchaseDate.length >= 7 ? rec.purchaseDate.slice(0, 7) : "Unknown";
      monthlyTotals[monthKey] = (monthlyTotals[monthKey] || 0) + amount;
      const ex = getExpiryStatus(rec.purchaseDate, rec.warrantyMonths, rec.returnDays);
      const warn = ex.warranty.daysLeft != null && ex.warranty.daysLeft <= reminderLeadDays;
      const rWarn = ex.returnWindow.daysLeft != null && ex.returnWindow.daysLeft <= reminderLeadDays;

      if (warn || rWarn) expiring.push({ id: rec.id, name: rec.productName, warranty: ex.warranty, returnWindow: ex.returnWindow });
    }
    const categoryBreakdown = Object.entries(categoryTotals).map(([category, amount]) => ({ category, amount, sharePct: totalSpent > 0 ? (amount / totalSpent) * 100 : 0 })).sort((a, b) => b.amount - a.amount);
    const monthlySeries = Object.entries(monthlyTotals).sort(([a], [b]) => a.localeCompare(b)).slice(-6).map(([month, amount]) => ({ month, amount }));
    const maxMonthly = Math.max(...monthlySeries.map((m) => m.amount), 1);
    const recentPurchases = [...records].sort((a, b) => String(b.purchaseDate || "").localeCompare(String(a.purchaseDate || "")));
    return { totalRecords: records.length, totalSpent, totalGst, totalDiscount, totalUnits, receiptCount, categoryBreakdown, monthlySeries, maxMonthly, recentPurchases: recentPurchases.slice(0, 5), expiring: expiring.slice(0, 6) };
  }, [records, reminderLeadDays]);

  const analytics = useMemo(() => calculateDashboardAnalytics(records), [records]);

  const monthlyBudgetStatus = useMemo(() => getBudgetStatus(analytics.currentMonthSpend, budgets?.monthly), [analytics.currentMonthSpend, budgets]);
  const selectedCategorySpend = useMemo(() => records.filter(r => (r.category || "Other") === (budgets?.category || defaultCategory)).reduce((s, r) => s + Number(getRecordDisplayFields(r).totalPrice || 0), 0), [records, budgets, defaultCategory]);

  const categoryBudgetStatus = useMemo(() => getBudgetStatus(selectedCategorySpend, budgets?.categoryAmount), [selectedCategorySpend, budgets]);

  function handleExportJson() {
    const payload = { app: "comparebuy-legal-awareness", exportedAt: new Date().toISOString(), records, budgets, comparisonHistory, wishlist, profile, settings };

    downloadBlob("comparebuy-backup.json", JSON.stringify(payload, null, 2), "application/json");
  }
  function handleExportCsv() {
    const cols = [
      { label: "Product", value: (r) => r.productName }, { label: "Brand", value: (r) => r.brand },
      { label: "Category", value: (r) => r.category }, { label: "Shop", value: (r) => r.shopName || r.seller },
      { label: "Date", value: (r) => r.purchaseDate }, { label: "Qty", value: (r) => r.quantity },
      { label: "Unit Price", value: (r) => r.unitPrice }, { label: "GST", value: (r) => r.gstAmount },
      { label: "Discount", value: (r) => r.discountAmount }, { label: "Final Paid", value: (r) => r.finalAmountPaid ?? r.totalAmount },
      { label: "Bill No", value: (r) => r.billNumber || r.invoiceRef }, { label: "Warranty Months", value: (r) => r.warrantyMonths },
      { label: "Return Days", value: (r) => r.returnDays },
    ];
    downloadBlob("comparebuy-records.csv", toCsv(records, cols), "text/csv;charset=utf-8;");
  }
  function handleExportReminders() {
    const { ics, count } = buildReminderIcs(records, reminderLeadDays);

    if (count === 0) { setImportMsg("No warranty/return dates found to export."); return; }
    downloadBlob("comparebuy-reminders.ics", ics, "text/calendar;charset=utf-8");
    setImportMsg(`Calendar reminders exported (${count} events).`);
  }
  function handleImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const imported = Array.isArray(parsed) ? parsed : parsed.records;
        if (!Array.isArray(imported)) throw new Error("Invalid backup format");
        onImportData(parsed);
        setImportMsg(`Imported ${imported.length} record(s) from backup.`);
      } catch (err) {
        setImportMsg(`Import failed: ${err.message || "invalid file"}`);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }
  function saveBudgets(e) {
    e.preventDefault();
    onUpdateBudgets({ monthly: budgetDraft.monthly, category: budgetDraft.category, categoryAmount: budgetDraft.categoryAmount });
    setImportMsg("Budget settings saved.");
  }
  function printReport() { window.print(); }

  const budgetBar = (status, label) => (
    <div style={{ marginTop: "0.75rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem", marginBottom: "0.25rem" }}>
        <span>{label}</span>
        <strong>{status.budget > 0 ? `${formatCurrency(status.spent)} / ${formatCurrency(status.budget)}` : "No budget set"}</strong>
      </div>
      <div className="chart-bar-track" aria-hidden="true">
        <div className="chart-bar-fill" style={{ width: `${Math.min(100, status.pct || 0)}%`, background: status.state === "over" ? "var(--color-danger)" : status.state === "warn" ? "var(--color-gold)" : "linear-gradient(90deg, var(--color-brand), #60a5fa)" }} />
      </div>
      {status.budget > 0 ? <div style={{ fontSize: "0.78rem", color: status.state === "over" ? "var(--color-danger)" : "var(--color-ink-muted)", marginTop: "0.2rem" }}>
        {status.state === "over" ? `Over budget by ${formatCurrency(status.overBy)}` : `${formatCurrency(status.remaining)} remaining (${status.pct.toFixed(0)}%)`}
      </div> : null}
    </div>
  );

  return (
    <section className="section print-area">
      <div className="section-header">
        <div>
          <div className="section-eyebrow"><BarChartIcon size={14} /><span>Personal Overview</span></div>
          <h2>{currentUser ? `${currentUser.name.split(/\s+/)[0]}'s Dashboard` : "Consumer Dashboard"}</h2>
          <p className="section-subtitle">Live summary calculated from your saved purchase records, bill breakdowns, budgets, and comparison activities stored locally in your browser.</p>
        </div>
        <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate("add-purchase")}><PlusCircleIcon size={15} /><span>Add Purchase</span></button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigate("compare")}><ColumnsIcon size={15} /><span>Compare Products</span></button>
          <button type="button" className="btn btn-outline btn-sm no-print" onClick={printReport}><PrinterIcon size={15} /><span>Print Report</span></button>
        </div>
      </div>

      <div className="dashboard-kpi-grid">
        <article className="card dash-kpi-card"><div className="dash-kpi-head"><span>Total Purchase Records</span><span className="dash-kpi-icon"><ReceiptIcon size={18} /></span></div><div className="dash-kpi-value">{stats.totalRecords}</div><div className="dash-kpi-sub">{stats.totalUnits} total units • {stats.receiptCount} receipt{stats.receiptCount === 1 ? "" : "s"} attached</div></article>
        <article className="card dash-kpi-card"><div className="dash-kpi-head"><span>Total Amount Spent</span><span className="dash-kpi-icon dash-kpi-icon-gold"><TrendingDownIcon size={18} /></span></div><div className="dash-kpi-value">{formatCurrency(stats.totalSpent)}</div><div className="dash-kpi-sub">Includes {formatCurrency(stats.totalGst)} GST &amp; {formatCurrency(stats.totalDiscount)} discounts</div></article>
        <article className="card dash-kpi-card"><div className="dash-kpi-head"><span>Comparison Activities</span><span className="dash-kpi-icon dash-kpi-icon-safe"><ColumnsIcon size={18} /></span></div><div className="dash-kpi-value">{comparisonHistory.length}</div><div className="dash-kpi-sub">{selectedCompareRecordIds.length} record{selectedCompareRecordIds.length === 1 ? "" : "s"} queued • {wishlistCount || 0} wishlist item{(wishlistCount||0)===1?"":"s"}</div></article>
        <article className="card dash-kpi-card"><div className="dash-kpi-head"><span>Legal Readiness</span><span className="dash-kpi-icon"><ShieldCheckIcon size={18} /></span></div><div className="dash-kpi-value">{stats.totalRecords > 0 ? `${Math.round((records.filter((r) => (r.billNumber || r.invoiceRef) && r.warrantyMonths > 0).length / stats.totalRecords) * 100)}%` : "0%"}</div><div className="dash-kpi-sub">Records with bill # and warranty period logged</div></article>
      </div>

      {/* Feature 6: Advanced Spend Analytics */}
      <div className="dashboard-kpi-grid" style={{ marginTop: "1rem" }}>
        <article className="card dash-kpi-card"><div className="dash-kpi-head"><span>Total GST Paid</span><span className="dash-kpi-icon"><WalletIcon size={18} /></span></div><div className="dash-kpi-value">{formatCurrency(analytics.totalGst)}</div><div className="dash-kpi-sub">Tax tracked across all saved bills</div></article>
        <article className="card dash-kpi-card"><div className="dash-kpi-head"><span>Discounts Saved</span><span className="dash-kpi-icon dash-kpi-icon-safe"><CheckIcon size={18} /></span></div><div className="dash-kpi-value">{formatCurrency(analytics.totalDiscount)}</div><div className="dash-kpi-sub">Total discount captured on bills</div></article>
        <article className="card dash-kpi-card"><div className="dash-kpi-head"><span>Avg. Cost / Unit</span><span className="dash-kpi-icon"><TargetIcon size={18} /></span></div><div className="dash-kpi-value">{formatCurrency(analytics.avgUnitCost)}</div><div className="dash-kpi-sub">Across {analytics.totalUnits} purchased unit(s)</div></article>
        <article className="card dash-kpi-card"><div className="dash-kpi-head"><span>Month-over-Month</span><span className="dash-kpi-icon">{analytics.momDelta > 0 ? <TrendingUpIcon size={18} /> : <TrendingDownIcon size={18} />}</span></div><div className="dash-kpi-value" style={{ color: analytics.momDelta > 0 ? "var(--color-danger)" : "var(--color-safe)" }}>{analytics.momDelta > 0 ? "+" : ""}{formatCurrency(analytics.momDelta)}</div><div className="dash-kpi-sub">{analytics.currentMonthKey}: {formatCurrency(analytics.currentMonthSpend)} vs prev {formatCurrency(analytics.prevMonthSpend)}</div></article>
      </div>

      <div className="dashboard-charts-grid">
        <article className="card">
          <div className="card-top" style={{ marginBottom: "1rem" }}><div><h3 style={{ margin: 0 }}>Spending by Category</h3><span style={{ fontSize: "0.82rem", color: "var(--color-ink-muted)" }}>Actual final paid amounts across your categories</span></div><span className="category-chip">{stats.categoryBreakdown.length} categories</span></div>
          {stats.categoryBreakdown.length === 0 ? <EmptyState title="No spending data yet" description="Add a purchase to visualize spending across categories." actionLabel="Add Purchase" onAction={() => onNavigate("add-purchase")} /> : (
            <div className="chart-bars-list">{stats.categoryBreakdown.map((row) => (<div key={row.category} className="chart-bar-row"><div className="chart-bar-labels"><strong>{row.category}</strong><span>{formatCurrency(row.amount)} ({row.sharePct.toFixed(0)}%)</span></div><div className="chart-bar-track" aria-hidden="true"><div className="chart-bar-fill" style={{ width: `${Math.max(4, row.sharePct)}%` }} /></div></div>))}</div>
          )}
        </article>
        <article className="card">
          <div className="card-top" style={{ marginBottom: "1rem" }}><div><h3 style={{ margin: 0 }}>Monthly Purchase Spend</h3><span style={{ fontSize: "0.82rem", color: "var(--color-ink-muted)" }}>Spend trend grouped by purchase month</span></div><span className="category-chip">Last {stats.monthlySeries.length} months</span></div>
          {stats.monthlySeries.length === 0 ? <EmptyState title="No monthly history yet" description="Purchases logged with dates will appear in this timeline chart." /> : (
            <div className="vertical-chart" role="img" aria-label="Monthly purchase spending chart">{stats.monthlySeries.map((point) => { const heightPct = Math.max(12, Math.round((point.amount / stats.maxMonthly) * 100)); return (<div key={point.month} className="vbar-col"><span className="vbar-val">{formatCurrency(point.amount)}</span><div className="vbar-track"><div className="vbar-fill" style={{ height: `${heightPct}%` }} /></div><span className="vbar-label">{point.month}</span></div>); })}</div>
          )}
        </article>
      </div>

      {/* Feature 2: Budget Planner & Overspend Alerts */}
      <div className="dashboard-charts-grid" style={{ marginTop: "1.35rem" }}>
        <article className="card">
          <div className="card-top" style={{ marginBottom: "0.75rem" }}><div><h3 style={{ margin: 0 }}>Budget Planner & Overspend Alerts</h3><span style={{ fontSize: "0.82rem", color: "var(--color-ink-muted)" }}>Set monthly/category limits and track spend in real time</span></div><span className="category-chip"><WalletIcon size={13} /> Budget</span></div>
          {budgetBar(monthlyBudgetStatus, `This month (${analytics.currentMonthKey})`)}
          {budgetBar(categoryBudgetStatus, `${budgets?.category || "Electronics"} category total`)}
          <form onSubmit={saveBudgets} style={{ marginTop: "1rem", display: "grid", gap: "0.6rem" }} className="no-print">
            <div className="record-form-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
              <div><label className="field-label" htmlFor="bud-month">Monthly Budget ($)</label><input id="bud-month" className="input" style={{ width: "100%" }} type="number" min="0" value={budgetDraft.monthly} onChange={(e) => setBudgetDraft({ ...budgetDraft, monthly: e.target.value })} placeholder="e.g. 1000" /></div>
              <div><label className="field-label" htmlFor="bud-cat">Category</label><select id="bud-cat" className="select" style={{ width: "100%" }} value={budgetDraft.category} onChange={(e) => setBudgetDraft({ ...budgetDraft, category: e.target.value })}>{PURCHASE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
              <div><label className="field-label" htmlFor="bud-cat-amt">Category Budget ($)</label><input id="bud-cat-amt" className="input" style={{ width: "100%" }} type="number" min="0" value={budgetDraft.categoryAmount} onChange={(e) => setBudgetDraft({ ...budgetDraft, categoryAmount: e.target.value })} placeholder="e.g. 500" /></div>
            </div>
            <div><button type="submit" className="btn btn-primary btn-sm"><CheckIcon size={14} /><span>Save Budget</span></button></div>
          </form>
          {settings.showBudgetAlerts === false ? null : monthlyBudgetStatus.state === "over" || categoryBudgetStatus.state === "over" ? (
            <div className="auth-alert auth-alert-error" style={{ marginTop: "0.75rem" }}><AlertTriangleIcon size={16} /><span>Overspend alert: one or more budgets are exceeded. Review spending or adjust limits.</span></div>
          ) : monthlyBudgetStatus.state === "warn" || categoryBudgetStatus.state === "warn" ? (
            <div className="card-alert card-alert-warn" style={{ marginTop: "0.75rem" }}><AlertTriangleIcon size={16} /><span>Warning: you have used 80%+ of a budget limit.</span></div>
          ) : null}

        </article>

        {/* Feature 1: Warranty/Return Expiry Alerts */}
        {settings.showExpiryAlerts === false ? null : (
          <article className="card">
            <div className="card-top" style={{ marginBottom: "0.75rem" }}><div><h3 style={{ margin: 0 }}>Warranty & Return Expiry Alerts</h3><span style={{ fontSize: "0.82rem", color: "var(--color-ink-muted)" }}>Items expiring within {reminderLeadDays} day{reminderLeadDays === 1 ? "" : "s"} or already expired</span></div><span className="category-chip"><BellIcon size={13} /> Alerts</span></div>
            {stats.expiring.length === 0 ? <EmptyState title="No expiry alerts" description="Warranty and return windows that are expiring soon (or expired) will appear here." /> : (
              <div className="history-list">
                {stats.expiring.map((item) => (
                  <div key={item.id} className="history-row">
                    <div><strong>{item.name}</strong><div style={{ fontSize: "0.8rem", color: "var(--color-ink-muted)" }}>
                      {item.warranty.daysLeft != null ? <>Warranty: <span className={`badge badge-${item.warranty.variant}`}>{item.warranty.label}{item.warranty.daysLeft >= 0 ? ` (${item.warranty.daysLeft}d left)` : ` (${Math.abs(item.warranty.daysLeft)}d ago)`}</span></> : null}
                      {" "}{item.returnWindow.daysLeft != null ? <>Return: <span className={`badge badge-${item.returnWindow.variant}`}>{item.returnWindow.label}{item.returnWindow.daysLeft >= 0 ? ` (${item.returnWindow.daysLeft}d left)` : ` (${Math.abs(item.returnWindow.daysLeft)}d ago)`}</span></> : null}
                    </div></div>
                    <span style={{ fontSize: "0.78rem", color: "var(--color-ink-muted)" }}>{formatShortDate(item.warranty.expiry || item.returnWindow.expiry)}</span>
                  </div>
                ))}
              </div>
            )}
          </article>
        )}

      </div>

      <div className="dashboard-charts-grid" style={{ marginTop: "1.35rem" }}>
        <article className="card">
          <div className="card-top" style={{ marginBottom: "1rem" }}><h3 style={{ margin: 0 }}>Recently Added Purchases</h3><button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigate("records")}><span>View All</span><ArrowRightIcon size={14} /></button></div>
          {stats.recentPurchases.length === 0 ? <EmptyState title="No saved purchases yet" description="Log your first product purchase to start tracking receipts and warranties." actionLabel="Add Purchase" onAction={() => onNavigate("add-purchase")} /> : (
            <div className="history-list">{stats.recentPurchases.map((rec) => { const fields = getRecordDisplayFields(rec); return (<div key={rec.id} className="history-row"><div><strong>{rec.productName}</strong><div style={{ fontSize: "0.82rem", color: "var(--color-ink-muted)" }}>{fields.shopName} • {rec.purchaseDate} • Qty {fields.quantity}</div></div><div style={{ textAlign: "right" }}><strong>{formatCurrency(fields.totalPrice)}</strong><div style={{ fontSize: "0.78rem", color: "var(--color-ink-muted)" }}>{formatCurrency(fields.totalPrice / Math.max(1, fields.quantity))}/unit</div></div></div>); })}</div>
          )}
        </article>
        <article className="card">
          <div className="card-top" style={{ marginBottom: "1rem" }}><h3 style={{ margin: 0 }}>Comparison Activities</h3>{comparisonHistory.length > 0 ? <button type="button" className="btn btn-outline btn-sm no-print" onClick={onClearComparisonHistory}><RotateCcwIcon size={14} /><span>Clear History</span></button> : null}</div>
          {comparisonHistory.length === 0 ? <EmptyState title="No saved comparisons yet" description="Select 2 or more purchase records in Compare Products and save a comparison to see your activity log here." actionLabel="Compare Products" onAction={() => onNavigate("compare")} /> : (
            <div className="history-list">{comparisonHistory.slice(0, 5).map((entry) => (<div key={entry.id} className="history-row"><div><strong>{entry.productNames.join(" vs ")}</strong><div style={{ fontSize: "0.82rem", color: "var(--color-ink-muted)" }}>Lowest/unit: {entry.lowestUnitProduct} ({formatCurrency(entry.lowestUnitPrice)}) • Diff: {formatCurrency(entry.unitPriceSpread)}/unit</div></div><button type="button" className="btn btn-primary btn-sm no-print" onClick={() => onLoadComparison(entry.recordIds)}>Re-open</button></div>))}</div>
          )}
        </article>
      </div>

      {/* Feature 3 & 9: Backup/Restore + Reminders export */}
      <div className="card no-print" style={{ marginTop: "1.35rem" }}>
        <div className="card-top" style={{ marginBottom: "0.75rem" }}><div><h3 style={{ margin: 0 }}>Data Backup, Restore & Reminders</h3><span style={{ fontSize: "0.82rem", color: "var(--color-ink-muted)" }}>Export/import your local data (JSON/CSV) and download calendar reminders (.ics) for warranty/return dates.</span></div><span className="category-chip"><DatabaseIcon size={13} /> Privacy-first</span></div>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center" }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleExportJson}><DownloadIcon size={14} /><span>Export Backup (JSON)</span></button>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleExportCsv}><FileDownIcon size={14} /><span>Export Records (CSV)</span></button>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleExportReminders}><CalendarIcon size={14} /><span>Export Reminders (.ics)</span></button>
          <label className="btn btn-outline btn-sm" style={{ cursor: "pointer" }}><UploadIcon size={14} /><span>Import Backup (JSON)</span><input type="file" accept="application/json,.json" className="sr-only" onChange={handleImportFile} /></label>
          <button type="button" className="btn btn-outline btn-sm btn-danger-outline" onClick={() => { if (window.confirm("Reset local CompareBuy data (records, budgets, wishlist, history)? This cannot be undone.")) { onResetData(); setImportMsg("Local data was reset."); } }}><RotateCcwIcon size={14} /><span>Reset Local Data</span></button>
        </div>
        {importMsg ? <div className="auth-alert auth-alert-success" style={{ marginTop: "0.75rem" }}><CheckIcon size={16} /><span>{importMsg}</span></div> : null}
        <p style={{ marginTop: "0.75rem", fontSize: "0.8rem", color: "var(--color-ink-muted)" }}>Backups include records, budgets, and comparison history stored in this browser. Receipt images are included only when present in records.</p>
      </div>

      <div className="card no-print" style={{ marginTop: "1.35rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.85rem" }}>
          <div><h3 style={{ marginBottom: "0.2rem" }}>Need Help With a Purchase Issue?</h3><span style={{ fontSize: "0.9rem", color: "var(--color-ink-secondary)" }}>Review Indian consumer rights, complaint filing steps, draft a complaint, or open official government portals.</span></div>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigate("awareness")}><BookOpenIcon size={15} /><span>Legal Awareness</span></button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigate("complaint-draft")}><ShieldCheckIcon size={15} /><span>Complaint Draft</span></button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenResources}><LandmarkIcon size={15} /><span>Official Legal Resources</span></button>
          </div>
        </div>
      </div>
    </section>
  );
}
