import { TAXONOMY, CONTENT_TYPES, getQualityColor, getLicenseInfo } from '../services/constants.js';

// ===== Tag =====
export function Tag({ tagKey, small }) {
  const t = TAXONOMY[tagKey];
  if (!t) return null;
  return (
    <span className={`tag ${small ? 'tag-sm' : ''} tag-${tagKey}`}>
      {t.label}
    </span>
  );
}

// ===== License Badge =====
export function LicenseBadge({ license }) {
  const info = getLicenseInfo(license);
  return <span className={`badge ${info.badge}`}>{info.badgeText}</span>;
}

// ===== Featured Badge =====
export function FeaturedBadge() {
  return <span className="badge badge-featured">★ FEATURED</span>;
}

// ===== Content Type Label =====
export function TypeLabel({ type }) {
  const ct = CONTENT_TYPES[type];
  if (!ct) return null;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#888', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
      <span style={{ fontSize: 14 }}>{ct.icon}</span> {ct.label}
    </span>
  );
}

// ===== Quality Score Bar =====
export function QualityScore({ score }) {
  if (score == null) return null;
  const total = typeof score === 'object' ? score.total : score;
  if (total == null) return null;
  const pct = (total / 15) * 100;
  const color = getQualityColor(total);
  return (
    <div className="quality-bar">
      <div className="quality-track">
        <div className="quality-fill" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      <span className="quality-label" style={{ color }}>{total}/15</span>
    </div>
  );
}

// ===== Back Button =====
export function BackButton({ onClick, label = 'Back' }) {
  return (
    <button className="btn btn-outline" onClick={onClick} style={{ marginBottom: 20 }}>
      ← {label}
    </button>
  );
}

// ===== Empty State =====
export function EmptyState({ icon = '📭', title, message }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: '#888' }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6, color: '#666' }}>{title}</div>
      <div style={{ fontSize: 13 }}>{message}</div>
    </div>
  );
}

// ===== Loading Spinner =====
export function Loading({ message = 'Loading...' }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: '#888' }}>
      <div style={{ fontSize: 32, marginBottom: 12, animation: 'pulse 1.5s infinite' }}>⏳</div>
      <div style={{ fontSize: 14 }}>{message}</div>
    </div>
  );
}

// ===== Section Header =====
export function SectionHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#1a1a1a', margin: '0 0 4px' }}>{title}</h2>
        {subtitle && <p style={{ margin: 0, fontSize: 13, color: '#888' }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
