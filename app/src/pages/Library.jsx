import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tag, LicenseBadge, FeaturedBadge, TypeLabel, QualityScore, Loading, EmptyState, SectionHeader } from '../components/Shared.jsx';
import { TAXONOMY, CONTENT_TYPES, formatDate } from '../services/constants.js';
import { fetchLibrary } from '../services/api.js';

export default function Library() {
  const navigate = useNavigate();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedType, setSelectedType] = useState(null);

  useEffect(() => {
    loadAssets();
  }, []);

  async function loadAssets() {
    try {
      setLoading(true);
      const data = await fetchLibrary({ limit: 50 });
      setAssets(data.assets || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const toggleTag = (tag) => {
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  // Client-side filtering (supplements server-side)
  const filtered = assets.filter(a => {
    const matchesSearch = !searchQuery ||
      a.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.summary?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.contributor_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTags = selectedTags.length === 0 || selectedTags.some(t => a.tags?.includes(t));
    const matchesType = !selectedType || a.type === selectedType;
    return matchesSearch && matchesTags && matchesType;
  });

  // Stats
  const totalViews = assets.reduce((s, a) => s + (a.views || 0), 0);
  const ccCount = assets.filter(a => a.license_type?.startsWith('cc_')).length;
  const featuredCount = assets.filter(a => a.featured).length;

  return (
    <div className="slide-up">
      {/* Search & Filters */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              className="input input-search"
              type="text"
              placeholder="Search frameworks, case studies, briefs..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/submit')}>
            + Submit Content
          </button>
        </div>

        {/* Taxonomy filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
          {Object.entries(TAXONOMY).map(([key, val]) => (
            <button
              key={key}
              className={`filter-pill ${selectedTags.includes(key) ? 'active' : ''}`}
              style={{
                backgroundColor: selectedTags.includes(key) ? val.color : val.bg,
                color: selectedTags.includes(key) ? '#fff' : val.color,
                borderColor: `${val.color}33`,
              }}
              onClick={() => toggleTag(key)}
            >
              {val.label}
            </button>
          ))}
          {selectedTags.length > 0 && (
            <button className="filter-pill" onClick={() => setSelectedTags([])}>Clear all</button>
          )}
        </div>

        {/* Content type filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {Object.entries(CONTENT_TYPES).map(([key, val]) => (
            <button
              key={key}
              className={`type-pill ${selectedType === key ? 'active' : ''}`}
              onClick={() => setSelectedType(selectedType === key ? null : key)}
            >
              {val.icon} {val.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {[
          { label: 'Published Assets', value: assets.length, color: 'var(--blue-600)' },
          { label: 'Total Views', value: totalViews.toLocaleString(), color: 'var(--green-600)' },
          { label: 'CC Licensed', value: ccCount, color: 'var(--orange-700)' },
          { label: 'Featured', value: featuredCount, color: 'var(--purple-700)' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Results */}
      <div style={{ fontSize: 13, color: '#888', fontWeight: 500, marginBottom: 12 }}>
        {filtered.length} asset{filtered.length !== 1 ? 's' : ''} found
      </div>

      {loading && <Loading message="Loading library..." />}
      {error && <div className="callout callout-orange" style={{ marginBottom: 16 }}>Error: {error}. Showing cached data.</div>}

      {!loading && filtered.length === 0 && (
        <EmptyState
          icon="🔍"
          title="No assets found"
          message="Try adjusting your search or filters"
        />
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((asset, idx) => (
          <AssetCard key={asset.id} asset={asset} index={idx} onClick={() => navigate(`/asset/${asset.id}`)} />
        ))}
      </div>
    </div>
  );
}

function AssetCard({ asset, index, onClick }) {
  return (
    <div
      className={`card clickable ${asset.featured ? 'featured' : ''}`}
      onClick={onClick}
      style={{ animationDelay: `${index * 0.04}s`, animation: 'slideUp 0.4s ease both' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <TypeLabel type={asset.type} />
            {asset.featured && <FeaturedBadge />}
            <LicenseBadge license={asset.license_type} />
          </div>
          <h3 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 700, color: '#1a1a1a', lineHeight: 1.3 }}>
            {asset.title}
          </h3>
          <p style={{ margin: '0 0 10px', fontSize: 13, color: '#666', lineHeight: 1.5 }}>
            {(asset.summary || '').slice(0, 200)}{(asset.summary?.length || 0) > 200 ? '...' : ''}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {(asset.tags || []).map(t => <Tag key={t} tagKey={t} small />)}
          </div>
        </div>
        <div style={{ textAlign: 'right', minWidth: 90, flexShrink: 0 }}>
          <div style={{ fontSize: 12, color: '#888', marginBottom: 6, fontWeight: 500 }}>
            {asset.contributor_name}
          </div>
          <div style={{ fontSize: 11, color: '#aaa', marginBottom: 8 }}>
            {formatDate(asset.created_at || asset.published_at)}
          </div>
          <QualityScore score={asset.quality_score} />
          <div style={{ fontSize: 11, color: '#aaa', marginTop: 6 }}>
            {(asset.views || 0).toLocaleString()} views
          </div>
        </div>
      </div>
    </div>
  );
}
