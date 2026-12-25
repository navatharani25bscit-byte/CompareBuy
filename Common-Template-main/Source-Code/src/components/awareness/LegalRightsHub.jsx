import { useState, useMemo } from 'react';
import EmptyState from '../common/EmptyState';
import {
  SearchIcon,
  BookmarkIcon,
  BookOpenIcon,
  ArrowRightIcon,
} from '../common/Icons';

export default function LegalRightsHub({
  topics,
  bookmarks,
  onToggleBookmark,
  onSelectTopic,
}) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [onlySaved, setOnlySaved] = useState(false);

  const categories = useMemo(
    () => ['All', ...new Set(topics.map((topic) => topic.category))],
    [topics]
  );

  const filteredTopics = useMemo(() => {
    const query = search.trim().toLowerCase();
    return topics.filter((topic) => {
      const matchesCategory = selectedCategory === 'All' || topic.category === selectedCategory;
      const matchesSaved = !onlySaved || bookmarks.includes(topic.id);
      const matchesQuery =
        !query ||
        topic.title.toLowerCase().includes(query) ||
        topic.summary.toLowerCase().includes(query) ||
        topic.category.toLowerCase().includes(query);
      return matchesCategory && matchesSaved && matchesQuery;
    });
  }, [topics, search, selectedCategory, onlySaved, bookmarks]);

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">
            <BookOpenIcon size={14} />
            <span>Consumer Legal Literacy</span>
          </div>
          <h2>Consumer Legal Rights Hub</h2>
          <p className="section-subtitle">
            Practical, plain-English guides on warranties, hidden checkout surcharges, subscription
            traps, and dispute remedies. Bookmark key guides for quick reference.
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
            placeholder="Search legal topics (e.g. warranty, arbitration, refund)..."
            aria-label="Search legal rights topics"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          className="select"
          aria-label="Filter legal topics by category"
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              Topic: {cat}
            </option>
          ))}
        </select>

        <button
          type="button"
          className={`btn btn-sm ${onlySaved ? 'btn-accent' : 'btn-outline'}`}
          onClick={() => setOnlySaved((prev) => !prev)}
        >
          <BookmarkIcon size={15} filled={onlySaved} />
          <span>{onlySaved ? `Saved Only (${bookmarks.length})` : `Show Saved (${bookmarks.length})`}</span>
        </button>
      </div>

      {filteredTopics.length === 0 ? (
        <EmptyState
          title="No legal guides match this filter"
          description="Clear the search box or disable the Saved Only toggle to browse all consumer rights guides."
          actionLabel="Show All Guides"
          onAction={() => {
            setSearch('');
            setSelectedCategory('All');
            setOnlySaved(false);
          }}
        />
      ) : (
        <div className="card-grid">
          {filteredTopics.map((topic) => {
            const isBookmarked = bookmarks.includes(topic.id);
            return (
              <article key={topic.id} className="card product-card">
                <div>
                  <div className="card-top">
                    <span className="category-chip">{topic.category}</span>
                    <button
                      type="button"
                      className={`btn btn-sm ${isBookmarked ? 'btn-accent' : 'btn-outline'}`}
                      onClick={() => onToggleBookmark(topic.id)}
                    >
                      <BookmarkIcon size={14} filled={isBookmarked} />
                      <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>

                  <h3 style={{ marginTop: '0.85rem' }}>{topic.title}</h3>
                  <p style={{ color: 'var(--color-ink-secondary)', fontSize: '0.92rem' }}>
                    {topic.summary}
                  </p>

                  <div className="action-box">
                    <strong>Actionable step:</strong> {topic.actionStep}
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onSelectTopic(topic)}
                  >
                    <span>Read Key Rights &amp; Red Flags</span>
                    <ArrowRightIcon size={15} />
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
