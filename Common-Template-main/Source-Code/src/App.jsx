// Main application component for CompareBuy
import { useState, useMemo } from 'react';
import { PRODUCTS } from './data/productsData';
import { LEGAL_RIGHTS_TOPICS } from './data/rightsData';
import { INITIAL_PURCHASE_RECORDS } from './data/recordsData';
import {
  useLocalStorage,
  sanitizeArray,
  sanitizeRecords,
  sanitizeUser,
  sanitizeTab,
  sanitizeWishlist,
  sanitizeProfile,
  sanitizeSettings,
  DEFAULT_PROFILE,
  DEFAULT_APP_SETTINGS,
} from './hooks/useLocalStorage';
import { hashPassword } from './utils/validationHelpers';
import { formatCurrency, getEffectivePrice } from './utils/compareHelpers';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import HomePage from './components/home/HomePage';
import Dashboard from './components/dashboard/Dashboard';
import AddPurchase from './components/records/AddPurchase';
import PurchaseRecords from './components/records/PurchaseRecords';
import ComparePage from './components/compare/ComparePage';
import FairnessBadge from './components/compare/FairnessBadge';
import LegalAwarenessPage from './components/awareness/LegalAwarenessPage';
import LegalResourcesPage from './components/awareness/LegalResourcesPage';
import AboutUs from './components/about/AboutUs';
import RegisterPage from './components/auth/RegisterPage';
import LoginPage from './components/auth/LoginPage';
import Wishlist from './components/records/Wishlist';
import PriceCalculator from './components/tools/PriceCalculator';
import ComplaintDraft from './components/awareness/ComplaintDraft';
import AnalyticsPage from './components/analytics/AnalyticsPage';
import ProfileSettingsPage from './components/profile/ProfileSettingsPage';
import Modal from './components/common/Modal';

const ALLOWED_TABS = [
  'home',
  'dashboard',
  'analytics',
  'add-purchase',
  'records',
  'compare',
  'wishlist',
  'calculator',
  'awareness',
  'complaint-draft',
  'resources',
  'about',
  'profile',
  'login',
  'register',
];
const ALLOWED_AWARENESS_TABS = [
  'india-rights',
  'complaints',
  'rights',
  'scanner',
  'checklist',
  'quiz',
];

export default function App() {
  const [activeTab, setActiveTab] = useLocalStorage('comparebuy_active_tab', 'home', (val) =>
    sanitizeTab(val, ALLOWED_TABS, 'home')
  );
  const [awarenessSubTab, setAwarenessSubTab] = useLocalStorage(
    'comparebuy_awareness_tab',
    'india-rights',
    (val) => sanitizeTab(val, ALLOWED_AWARENESS_TABS, 'india-rights')
  );
  const [authPrefillEmail, setAuthPrefillEmail] = useState('');

  const [selectedIds, setSelectedIds] = useLocalStorage(
    'comparebuy_selected',
    ['laptop-nova-pro', 'laptop-megadeal'],
    sanitizeArray
  );
  const [records, setRecords] = useLocalStorage(
    'comparebuy_records',
    INITIAL_PURCHASE_RECORDS,
    sanitizeRecords
  );
  const [compareRecordIds, setCompareRecordIds] = useLocalStorage(
    'comparebuy_compare_records',
    ['rec-novabook-2026', 'rec-purifier-2026'],
    sanitizeArray
  );
  const [comparisonHistory, setComparisonHistory] = useLocalStorage(
    'comparebuy_comparison_history',
    [],
    sanitizeArray
  );
  const [bookmarks, setBookmarks] = useLocalStorage(
    'comparebuy_bookmarks',
    ['warranty-vs-guarantee'],
    sanitizeArray
  );
  const [checkedIds, setCheckedIds] = useLocalStorage(
    'comparebuy_checklist',
    [],
    sanitizeArray
  );
  const [registeredUsers, setRegisteredUsers] = useLocalStorage(
    'comparebuy_users',
    [],
    sanitizeArray
  );
  const [currentUser, setCurrentUser] = useLocalStorage(
    'comparebuy_current_user',
    null,
    sanitizeUser
  );
  const [wishlist, setWishlist] = useLocalStorage('comparebuy_wishlist', [], sanitizeWishlist);
  const [profile, setProfile] = useLocalStorage('comparebuy_profile', DEFAULT_PROFILE, (v, fb) => sanitizeProfile(v, fb));
  const [settings, setSettings] = useLocalStorage('comparebuy_settings', DEFAULT_APP_SETTINGS, (v, fb) => sanitizeSettings(v, fb));
  const [budgets, setBudgets] = useLocalStorage('comparebuy_budgets', { monthly: '', category: 'Electronics', categoryAmount: '' }, (v, fb) => (v && typeof v === 'object' ? { ...fb, ...v } : fb));
  const [quizBestScore, setQuizBestScore] = useLocalStorage('comparebuy_quiz_best', 0, (v) => (Number.isFinite(Number(v)) ? Number(v) : 0));
  const [pendingPurchaseDraft, setPendingPurchaseDraft] = useState(null);
  const [inspectedProduct, setInspectedProduct] = useState(null);
  const [activeTopic, setActiveTopic] = useState(null);

  const selectedProducts = useMemo(
    () => PRODUCTS.filter((product) => selectedIds.includes(product.id)),
    [selectedIds]
  );

  const activeCompareRecordCount = useMemo(
    () => records.filter((rec) => compareRecordIds.includes(rec.id)).length,
    [records, compareRecordIds]
  );

  function handleNavigate(tab) {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: settings.reducedMotion ? 'auto' : 'smooth' });
  }

  function handleOpenScanner() {
    setAwarenessSubTab('scanner');
    handleNavigate('awareness');
  }

  function handleToggleCompare(productId) {
    setSelectedIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, productId];
    });
  }

  function handleToggleRecordCompare(recordId) {
    setCompareRecordIds((prev) =>
      prev.includes(recordId) ? prev.filter((id) => id !== recordId) : [...prev, recordId]
    );
  }

  function handleSaveComparisonHistory(entry) {
    setComparisonHistory((prev) => {
      const signature = [...entry.recordIds].sort().join('|');
      const filtered = prev.filter((item) => [...(item.recordIds || [])].sort().join('|') !== signature);
      return [entry, ...filtered].slice(0, 20);
    });
  }

  function handleLoadComparison(recordIds) {
    const validIds = recordIds.filter((id) => records.some((r) => r.id === id));
    setCompareRecordIds(validIds);
    handleNavigate('compare');
  }

  function handleAddRecord(newRecord) {
    setRecords((prev) => [newRecord, ...prev]);
  }

  function handleUpdateRecord(updatedRecord) {
    setRecords((prev) =>
      prev.map((item) => (item.id === updatedRecord.id ? updatedRecord : item))
    );
  }

  function handleDeleteRecord(recordId) {
    setRecords((prev) => prev.filter((item) => item.id !== recordId));
    setCompareRecordIds((prev) => prev.filter((id) => id !== recordId));
  }

  function handleToggleBookmark(topicId) {
    setBookmarks((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]
    );
  }

  function handleToggleChecklist(itemId) {
    setCheckedIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  }

  function handleRegisterUser(newUser) {
    setRegisteredUsers((prev) => [...prev, newUser]);
  }

  function handleLoginSuccess(user) {
    setCurrentUser(user);
    handleNavigate(sanitizeTab(settings.startupTab, ALLOWED_TABS, 'home'));
  }

  function handleLogout() {
    setCurrentUser(null);
    handleNavigate('login');
  }

  function handleSaveProfile(nextProfile) {
    const clean = sanitizeProfile(nextProfile, DEFAULT_PROFILE);
    setProfile(clean);
    if (!currentUser) return;

    const email = clean.email || currentUser.email;
    const name = clean.fullName || currentUser.name;
    setCurrentUser((prev) => ({ ...prev, ...clean, name, email }));
    setRegisteredUsers((prev) =>
      prev.map((user) =>
        user.id === currentUser.id || user.email.toLowerCase() === currentUser.email.toLowerCase()
          ? { ...user, ...clean, name, email }
          : user
      )
    );
  }

  async function handleChangePassword(currentPassword, newPassword) {
    if (!currentUser) return { ok: false, message: 'Sign in to change your password.' };
    const account = registeredUsers.find(
      (user) =>
        user.id === currentUser.id ||
        user.email.toLowerCase() === currentUser.email.toLowerCase()
    );
    if (!account) return { ok: false, message: 'Registered account not found for this session.' };

    const enteredHash = await hashPassword(currentPassword);
    if (account.passwordHash && account.passwordHash !== enteredHash) {
      return { ok: false, message: 'Your current password is incorrect.' };
    }

    const passwordHash = await hashPassword(newPassword);
    setRegisteredUsers((prev) =>
      prev.map((user) =>
        user.id === account.id || user.email.toLowerCase() === account.email.toLowerCase()
          ? { ...user, passwordHash }
          : user
      )
    );
    setCurrentUser((prev) => ({ ...prev, passwordHash }));
    return { ok: true, message: 'Password updated successfully.' };
  }

  function handleUpdateSettings(updates) {
    setSettings((prev) => sanitizeSettings({ ...prev, ...updates }, DEFAULT_APP_SETTINGS));
  }

  function handleResetSettings() {
    setSettings(DEFAULT_APP_SETTINGS);
  }

  function handleGoToLogin(email = '') {
    setAuthPrefillEmail(email);
    handleNavigate('login');
  }

  function handleGoToRegister(email = '') {
    setAuthPrefillEmail(email);
    handleNavigate('register');
  }

  function handleImportData(payload) {
    const imported = Array.isArray(payload) ? payload : payload?.records;
    if (Array.isArray(imported)) {
      const clean = imported.filter((item) => item && typeof item === 'object' && typeof item.id === 'string' && typeof item.productName === 'string');
      if (clean.length) setRecords(clean);
    }
    if (payload && typeof payload === 'object') {
      if (payload.budgets && typeof payload.budgets === 'object') setBudgets((prev) => ({ ...prev, ...payload.budgets }));
      if (Array.isArray(payload.comparisonHistory)) setComparisonHistory(payload.comparisonHistory.slice(0, 20));
      if (Array.isArray(payload.wishlist)) setWishlist(sanitizeWishlist(payload.wishlist, []));
      if (payload.profile) setProfile(sanitizeProfile(payload.profile, DEFAULT_PROFILE));
      if (payload.settings) setSettings(sanitizeSettings(payload.settings, DEFAULT_APP_SETTINGS));
    }
  }

  function handleResetLocalData() {
    setRecords(INITIAL_PURCHASE_RECORDS);
    setCompareRecordIds(['rec-novabook-2026', 'rec-purifier-2026']);
    setComparisonHistory([]);
    setWishlist([]);
    setBudgets({ monthly: '', category: 'Electronics', categoryAmount: '' });
    setQuizBestScore(0);
  }

  function handleMoveWishlistToPurchase(item) {
    const recordedPrices = Array.isArray(item.priceHistory) ? item.priceHistory : [];
    const latestPrice = recordedPrices.length
      ? recordedPrices.slice().sort((a, b) => String(a.date).localeCompare(String(b.date))).at(-1)?.price
      : item.targetPrice;
    setPendingPurchaseDraft({ productName: item.name || '', brand: item.brand || '', category: item.category || 'Electronics', shopName: item.shop || '', unitPrice: latestPrice ? String(latestPrice) : '', notes: item.notes || '' });
    handleNavigate('add-purchase');
  }

  function handleAddWishlistPrice(itemId, entry) {
    setWishlist((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, priceHistory: [...(Array.isArray(item.priceHistory) ? item.priceHistory : []), entry] }
          : item
      )
    );
  }

  function handleDeleteWishlistPrice(itemId, entryId) {
    setWishlist((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, priceHistory: (Array.isArray(item.priceHistory) ? item.priceHistory : []).filter((entry) => entry.id !== entryId) }
          : item
      )
    );
  }

  return (
    <div
      className={`app-shell ${settings.compactLayout ? 'compact-layout' : ''} ${
        settings.reducedMotion ? 'reduced-motion' : ''
      }`}
    >
      <Header
        activeTab={activeTab}
        onSelectTab={handleNavigate}
        compareCount={activeCompareRecordCount}
        recordCount={records.length}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <main className="app-main">
        <div key={activeTab} className="page-transition">
          {activeTab === 'home' ? (
            <HomePage
              onNavigate={handleNavigate}
              onOpenScanner={handleOpenScanner}
              totalProducts={PRODUCTS.length}
              totalTopics={LEGAL_RIGHTS_TOPICS.length}
              recordCount={records.length}
            />
          ) : null}

          {activeTab === 'dashboard' ? (
            <div className="container">
              <Dashboard
                records={records}
                comparisonHistory={comparisonHistory}
                selectedCompareRecordIds={compareRecordIds}
                currentUser={currentUser}
                onNavigate={handleNavigate}
                onOpenResources={() => handleNavigate('resources')}
                onLoadComparison={handleLoadComparison}
                onClearComparisonHistory={() => setComparisonHistory([])}
                budgets={budgets}
                onUpdateBudgets={setBudgets}
                onImportData={handleImportData}
                onResetData={handleResetLocalData}
                wishlistCount={wishlist.length}
                settings={settings}
                profile={profile}
                defaultCategory={settings.defaultCategory}
              />
            </div>
          ) : null}

          {activeTab === 'analytics' ? <AnalyticsPage records={records} /> : null}

          {activeTab === 'add-purchase' ? (
            <div className="container">
              <AddPurchase
                onAddRecord={(record) => { handleAddRecord(record); setPendingPurchaseDraft(null); }}
                onGoToRecords={() => handleNavigate('records')}
                initialDraft={pendingPurchaseDraft}
                defaultCategory={settings.defaultCategory}
              />
            </div>
          ) : null}

          {activeTab === 'records' ? (
            <div className="container">
              <PurchaseRecords
                records={records}
                compareRecordIds={compareRecordIds}
                onToggleCompareRecord={handleToggleRecordCompare}
                onGoToCompare={() => handleNavigate('compare')}
                onGoToAddPurchase={() => handleNavigate('add-purchase')}
                onUpdateRecord={handleUpdateRecord}
                onDeleteRecord={handleDeleteRecord}
              />
            </div>
          ) : null}

          {activeTab === 'compare' ? (
            <ComparePage
              records={records}
              selectedRecordIds={compareRecordIds}
              onToggleRecordCompare={handleToggleRecordCompare}
              onSelectRecords={setCompareRecordIds}
              onSaveComparisonHistory={handleSaveComparisonHistory}
              comparisonHistory={comparisonHistory}
              onGoToAddPurchase={() => handleNavigate('add-purchase')}
              sampleProducts={PRODUCTS}
              selectedSampleIds={selectedIds}
              selectedSampleProducts={selectedProducts}
              onToggleSampleCompare={handleToggleCompare}
              onRemoveSample={(id) => setSelectedIds((prev) => prev.filter((item) => item !== id))}
              onClearSamples={() => setSelectedIds([])}
              onInspectProduct={setInspectedProduct}
            />
          ) : null}

          {activeTab === 'wishlist' ? (
            <div className="container">
              <Wishlist
                items={wishlist}
                onAdd={(item) => setWishlist((prev) => [item, ...prev])}
                onDelete={(id) => setWishlist((prev) => prev.filter((i) => i.id !== id))}
                onAddPrice={handleAddWishlistPrice}
                onDeletePrice={handleDeleteWishlistPrice}
                onMoveToPurchase={handleMoveWishlistToPurchase}
                defaultCategory={settings.defaultCategory}
              />
            </div>
          ) : null}

          {activeTab === 'calculator' ? (
            <div className="container">
              <PriceCalculator />
            </div>
          ) : null}

          {activeTab === 'awareness' ? (
            <LegalAwarenessPage
              activeSubTab={awarenessSubTab}
              onSelectSubTab={setAwarenessSubTab}
              topics={LEGAL_RIGHTS_TOPICS}
              bookmarks={bookmarks}
              onToggleBookmark={handleToggleBookmark}
              onSelectTopic={setActiveTopic}
              checkedIds={checkedIds}
              onToggleChecklist={handleToggleChecklist}
              onResetChecklist={() => setCheckedIds([])}
              onGoToResources={() => handleNavigate('resources')}
              quizBestScore={quizBestScore}
              onSaveQuizBestScore={setQuizBestScore}
            />
          ) : null}

          {activeTab === 'complaint-draft' ? (
            <div className="container">
              <ComplaintDraft records={records} />
            </div>
          ) : null}

          {activeTab === 'resources' ? (
            <div className="container">
              <LegalResourcesPage />
            </div>
          ) : null}

          {activeTab === 'about' ? (
            <div className="container">
              <AboutUs onNavigate={handleNavigate} />
            </div>
          ) : null}

          {activeTab === 'login' ? (
            <div className="container">
              <LoginPage
                prefilledEmail={authPrefillEmail}
                registeredUsers={registeredUsers}
                currentUser={currentUser}
                onLoginSuccess={handleLoginSuccess}
                onLogout={() => setCurrentUser(null)}
                onNavigate={handleNavigate}
                onGoToRegister={handleGoToRegister}
              />
            </div>
          ) : null}

          {activeTab === 'register' ? (
            <div className="container">
              <RegisterPage
                prefilledEmail={authPrefillEmail}
                registeredUsers={registeredUsers}
                currentUser={currentUser}
                onRegisterUser={handleRegisterUser}
                onGoToLogin={handleGoToLogin}
              />
            </div>
          ) : null}

          {activeTab === 'profile' ? (
            <div className="container">
              <ProfileSettingsPage
                profile={profile}
                settings={settings}
                currentUser={currentUser}
                registeredUsers={registeredUsers}
                recordCount={records.length}
                wishlistCount={wishlist.length}
                onSaveProfile={handleSaveProfile}
                onChangePassword={handleChangePassword}
                onUpdateSettings={handleUpdateSettings}
                onResetSettings={handleResetSettings}
                onResetData={handleResetLocalData}
                onNavigate={handleNavigate}
              />
            </div>
          ) : null}
        </div>
      </main>

      <Footer onNavigate={handleNavigate} />

      <Modal
        isOpen={Boolean(inspectedProduct)}
        title={inspectedProduct ? inspectedProduct.name : ''}
        onClose={() => setInspectedProduct(null)}
      >
        {inspectedProduct ? (
          <div>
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
              <span>
                Seller: <strong>{inspectedProduct.seller}</strong>
              </span>
              <FairnessBadge score={inspectedProduct.fairnessScore} />
            </div>

            <div className="price-callout">
              <div className="price-row">
                <span className="price-effective">
                  {formatCurrency(getEffectivePrice(inspectedProduct))}
                </span>
                <span className="price-caption">True Total Cost</span>
              </div>
              <div className="price-listed">
                Base {formatCurrency(inspectedProduct.basePrice)} + Fees{' '}
                {formatCurrency(inspectedProduct.hiddenFees)} + Shipping{' '}
                {formatCurrency(inspectedProduct.shippingFee)}
              </div>
            </div>

            <p>
              <strong>Warranty:</strong> {inspectedProduct.warrantyType} (
              {inspectedProduct.warrantyMonths} months)
            </p>
            <p>
              <strong>Cancellation Policy:</strong> {inspectedProduct.cancellationPolicy}
            </p>
            <p>
              <strong>Data &amp; Privacy:</strong> {inspectedProduct.dataSharing}
            </p>

            {inspectedProduct.highlights && inspectedProduct.highlights.length > 0 ? (
              <div style={{ marginTop: '1rem' }}>
                <strong>Consumer Safeguards</strong>
                <ul>
                  {inspectedProduct.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {inspectedProduct.redFlags.length > 0 ? (
              <div style={{ marginTop: '1rem', color: 'var(--color-danger)' }}>
                <strong>Fine-Print Alerts</strong>
                <ul>
                  {inspectedProduct.redFlags.map((flag) => (
                    <li key={flag}>{flag}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>

      <Modal
        isOpen={Boolean(activeTopic)}
        title={activeTopic ? activeTopic.title : ''}
        onClose={() => setActiveTopic(null)}
      >
        {activeTopic ? (
          <div>
            <span className="category-chip">{activeTopic.category}</span>
            <p style={{ marginTop: '0.85rem' }}>{activeTopic.summary}</p>

            <h4>Your Key Consumer Rights</h4>
            <ul>
              {activeTopic.keyPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>

            <h4>Common Red Flags to Watch</h4>
            <ul style={{ color: 'var(--color-danger)' }}>
              {activeTopic.redFlags.map((flag) => (
                <li key={flag}>{flag}</li>
              ))}
            </ul>

            <div className="card-alert card-alert-safe" style={{ marginTop: '1rem' }}>
              <span>
                <strong>Recommended Action:</strong> {activeTopic.actionStep}
              </span>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
