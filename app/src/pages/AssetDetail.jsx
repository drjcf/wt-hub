import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Tag, LicenseBadge, FeaturedBadge, TypeLabel, QualityScore, BackButton, Loading } from '../components/Shared.jsx';
import { formatDate, getLicenseInfo, QUALITY_DIMENSIONS } from '../services/constants.js';
import { fetchAsset, trackView } from '../services/api.js';

export default function AssetDetail() {
  const { assetId } = useParams();
  const navigate = useNavigate();
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAsset();
  }, [assetId]);

  async function loadAsset() {
    try {
      setLoading(true);
      const data = await fetchAsset(assetId);
      setAsset(data);
      // Track view
      if (data) {
        trackView(assetId).catch(() => {}); // fire and forget
      }
    } catch (err) {
      console.error('Error loading asset:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <Loading message="Loading asset..." />;
  if (!asset) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#666', marginBottom: 12 }}>Asset not found</div>
        <button className="btn btn-outline" onClick={() => navigate('/')}>← Back to Library</button>
      </div>
    );
  }

  const qs = asset.quality_score || {};
  const totalScore = typeof qs === 'object' ? qs.total : qs;
  const licenseInfo = getLicenseInfo(asset.license_type);

  return (
    <div className="slide-up">
      <BackButton onClick={() => navigate('/')} label="Back to Library" />

      <div className="card" style={{ padding: 32 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <TypeLabel type={asset.type} />
          {asset.featured && <FeaturedBadge />}
        </div>

        <h1 style={{ margin: '0 0 16px', fontSize: 24, fontWeight: 800, lineHeight: 1.3 }}>
          {asset.title}
        </h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, fontSize: 14, color: '#666', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600 }}>{asset.contributor_name}</span>
          {asset.contributor_org && <><span>•</span><span>{asset.contributor_org}</span></>}
          <span>•</span>
          <span>{formatDate(asset.created_at || asset.published_at)}</span>
        </div>

        {/* Tags + License */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          {(asset.tags || []).map(t => <Tag key={t} tagKey={t} />)}
          <LicenseBadge license={asset.license_type} />
        </div>

        {/* Metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
          <MetricBox label="QUALITY SCORE">
            <QualityScore score={totalScore} />
          </MetricBox>
          <MetricBox label="TOTAL VIEWS">
            <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--blue-600)', fontFamily: 'var(--font-mono)' }}>
              {(asset.views || 0).toLocaleString()}
            </div>
          </MetricBox>
          <MetricBox label="LICENSE">
            <div style={{ fontSize: 14, fontWeight: 600, color: '#333' }}>
              {licenseInfo.label.split('(')[0].trim()}
            </div>
          </MetricBox>
        </div>

        {/* Quality breakdown */}
        {typeof qs === 'object' && qs.total && (
          <div style={{ marginBottom: 24, padding: 16, borderRadius: 12, background: 'var(--gray-50)', border: '1px solid var(--gray-100)' }}>
            <h4 style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 700, color: 'var(--blue-600)' }}>Quality Breakdown</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
              {QUALITY_DIMENSIONS.map(dim => (
                <div key={dim.key} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-mono)', color: qs[dim.key] >= 3 ? 'var(--green-600)' : qs[dim.key] >= 2 ? 'var(--orange-700)' : 'var(--red-700)' }}>
                    {qs[dim.key] || '—'}
                  </div>
                  <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>{dim.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Summary */}
        <div style={{ padding: 20, borderRadius: 12, background: 'var(--gray-50)', border: '1px solid var(--gray-100)' }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 700, color: 'var(--blue-600)' }}>Summary</h3>
          <p style={{ margin: 0, fontSize: 14, color: '#444', lineHeight: 1.7 }}>{asset.summary}</p>
        </div>

        {/* Content placeholder */}
        {asset.content && (
          <div style={{ marginTop: 20, padding: 20, borderRadius: 12, background: '#FFFDE7', border: '1px solid #FFF9C4' }}>
            <p style={{ margin: 0, fontSize: 14, color: '#444', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{asset.content}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function MetricBox({ label, children }) {
  return (
    <div style={{ padding: 16, borderRadius: 10, background: 'var(--gray-50)', border: '1px solid var(--gray-100)' }}>
      <div style={{ fontSize: 11, color: '#888', fontWeight: 600, marginBottom: 4 }}>{label}</div>
      {children}
    </div>
  );
}
