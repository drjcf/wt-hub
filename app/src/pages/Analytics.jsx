import { useState, useEffect } from 'react';
import { SectionHeader, Loading } from '../components/Shared.jsx';
import { TAXONOMY } from '../services/constants.js';
import { fetchStats, fetchLibrary } from '../services/api.js';
import { useAuth } from '../services/auth.jsx';

export default function Analytics() {
  const { isEditor } = useAuth();
  const [stats, setStats] = useState(null);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [statsData, libraryData] = await Promise.all([
        fetchStats().catch(() => null),
        fetchLibrary({ limit: 100 }).catch(() => ({ assets: [] })),
      ]);
      if (statsData) setStats(statsData);
      setAssets(libraryData.assets || []);
    } catch (err) {
      console.error('Error loading analytics:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <Loading message="Loading analytics..." />;

  // Compute from assets if stats API unavailable
  const published = assets;
  const totalViews = published.reduce((s, a) => s + (a.views || 0), 0);
  const ccCount = published.filter(a => a.license_type?.startsWith('cc_')).length;

  // Taxonomy coverage
  const coverage = {};
  for (const key of Object.keys(TAXONOMY)) {
    coverage[key] = published.filter(a => a.tags?.includes(key)).length;
  }
  const maxCoverage = Math.max(...Object.values(coverage), 1);

  // Contributors
  const contribMap = {};
  published.forEach(a => {
    const name = a.contributor_name || 'Unknown';
    if (!contribMap[name]) contribMap[name] = { name, count: 0, views: 0 };
    contribMap[name].count++;
    contribMap[name].views += a.views || 0;
  });
  const contributors = Object.values(contribMap).sort((a, b) => b.views - a.views);

  // Content type distribution
  const typeMap = {};
  published.forEach(a => {
    typeMap[a.type] = (typeMap[a.type] || 0) + 1;
  });

  // Alerts
  const alerts = [];
  for (const [key, val] of Object.entries(TAXONOMY)) {
    if (coverage[key] === 0) {
      alerts.push({ type: 'gap', severity: 'high', color: 'var(--orange-700)', bg: 'var(--orange-100)',
        msg: `No content tagged with '${val.label}'. Consider soliciting contributions.` });
    }
  }
  const sectorKeys = Object.keys(TAXONOMY).filter(k => k.startsWith('sector-'));
  const totalSector = sectorKeys.reduce((s, k) => s + (coverage[k] || 0), 0);
  sectorKeys.forEach(key => {
    if (totalSector > 0 && coverage[key] / totalSector > 0.5) {
      alerts.push({ type: 'bias', severity: 'medium', color: '#1565C0', bg: '#E3F2FD',
        msg: `${TAXONOMY[key].label} represents ${Math.round(coverage[key] / totalSector * 100)}% of sector-tagged content. Consider diversifying.` });
    }
  });
  if (alerts.length === 0) {
    alerts.push({ type: 'ok', severity: 'low', color: 'var(--green-600)', bg: 'var(--green-100)',
      msg: 'All systems healthy. No critical gaps or bias detected.' });
  }

  const AVATAR_COLORS = ['#1B6B93', '#6A1B9A', '#2E7D32', '#C62828', '#E65100', '#00695C', '#4527A0'];

  return (
    <div className="slide-up">
      <SectionHeader
        title="Hub Analytics"
        subtitle="Content pipeline health, taxonomy coverage, and engagement metrics."
      />

      {/* Top-level stats */}
      <div className="stats-grid">
        {[
          { label: 'Published', value: published.length, color: 'var(--blue-600)' },
          { label: 'In Review', value: stats?.totalInReview || 0, color: 'var(--orange-700)' },
          { label: 'Total Views', value: totalViews.toLocaleString(), color: 'var(--green-600)' },
          { label: 'CC Licensed', value: ccCount, color: '#1565C0' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Taxonomy Coverage */}
      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>Taxonomy Coverage</h3>
        <div className="coverage-grid">
          {Object.entries(TAXONOMY).map(([key, val]) => {
            const count = coverage[key] || 0;
            const pct = (count / maxCoverage) * 100;
            return (
              <div
                key={key}
                className="coverage-card"
                style={{
                  backgroundColor: count === 0 ? 'var(--orange-100)' : val.bg,
                  border: `1px solid ${count === 0 ? 'var(--orange-700)' : val.color}22`,
                }}
              >
                <div className="coverage-label" style={{ color: val.color }}>{val.label}</div>
                <div className="coverage-value" style={{ color: val.color }}>{count}</div>
                <div className="coverage-bar" style={{ backgroundColor: `${val.color}22` }}>
                  <div className="coverage-bar-fill" style={{ width: `${pct}%`, backgroundColor: val.color }} />
                </div>
                {count === 0 && (
                  <div style={{ fontSize: 10, color: 'var(--orange-700)', marginTop: 4, fontWeight: 600 }}>⚠ GAP</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        {/* Pipeline status */}
        <div className="card">
          <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>Content Type Distribution</h3>
          {Object.entries(typeMap).sort((a, b) => b[1] - a[1]).map(([type, count]) => {
            const pct = (count / published.length) * 100;
            return (
              <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#666', width: 120 }}>
                  {type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </span>
                <div style={{ flex: 1, height: 8, borderRadius: 4, background: '#F0F0F0', overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', borderRadius: 4, background: 'var(--blue-600)', transition: 'width 0.8s ease' }} />
                </div>
                <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--blue-600)', fontFamily: 'var(--font-mono)', width: 30, textAlign: 'right' }}>{count}</span>
              </div>
            );
          })}
        </div>

        {/* Top contributors */}
        <div className="card">
          <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>Top Contributors</h3>
          {contributors.map((c, i) => (
            <div key={c.name} className="contributor-row">
              <div className="contributor-avatar" style={{ background: `linear-gradient(135deg, ${AVATAR_COLORS[i % AVATAR_COLORS.length]}, ${AVATAR_COLORS[(i + 3) % AVATAR_COLORS.length]}88)` }}>
                {c.name.charAt(0)}
              </div>
              <div style={{ flex: 1 }}>
                <div className="contributor-name">{c.name}</div>
                <div className="contributor-meta">{c.count} assets · {c.views.toLocaleString()} views</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Monitor Alerts */}
      <div className="card">
        <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>🔍 AI Monitor Alerts</h3>
        {alerts.map((alert, i) => (
          <div key={i} className="alert" style={{ backgroundColor: alert.bg, color: alert.color, border: `1px solid ${alert.color}33` }}>
            {alert.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
