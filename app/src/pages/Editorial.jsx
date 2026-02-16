import { useState, useEffect } from 'react';
import { Tag, TypeLabel, QualityScore, SectionHeader, Loading, EmptyState, BackButton } from '../components/Shared.jsx';
import { TAXONOMY, QUALITY_DIMENSIONS, formatDate } from '../services/constants.js';
import { fetchQueue, submitReview } from '../services/api.js';
import { useAuth } from '../services/auth.jsx';

export default function Editorial() {
  const { user, userProfile, isEditor } = useAuth();
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => { loadQueue(); }, []);

  async function loadQueue() {
    try {
      setLoading(true);
      const data = await fetchQueue();
      setQueue(data.assets || []);
    } catch (err) {
      console.error('Error loading queue:', err);
    } finally {
      setLoading(false);
    }
  }

  if (!isEditor) {
    return (
      <EmptyState
        icon="🔒"
        title="Editor Access Required"
        message="The editorial dashboard is available to Hub editors and admins."
      />
    );
  }

  if (selected) {
    return (
      <ReviewDetail
        asset={selected}
        onBack={() => setSelected(null)}
        onComplete={() => { setSelected(null); loadQueue(); }}
        editorUid={user?.uid}
      />
    );
  }

  return (
    <div className="slide-up">
      <SectionHeader
        title="Editorial Queue"
        subtitle={`${queue.length} submission${queue.length !== 1 ? 's' : ''} pending review. AI pre-processing complete — verify and approve.`}
      />

      {loading && <Loading message="Loading queue..." />}

      {!loading && queue.length === 0 && (
        <EmptyState icon="✨" title="Queue is clear" message="No submissions pending review. Nice work!" />
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {queue.map((asset, idx) => (
          <div
            key={asset.id}
            className="card clickable"
            style={{
              borderColor: '#FFE082',
              boxShadow: '0 2px 8px rgba(255,152,0,0.06)',
              animation: `slideUp 0.4s ease ${idx * 0.08}s both`,
            }}
            onClick={() => setSelected(asset)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span className="badge badge-pending">
                {asset.status === 'revision_requested' ? 'REVISION REQUESTED' : 'PENDING REVIEW'}
              </span>
              <TypeLabel type={asset.type} />
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 700 }}>{asset.title}</h3>
            <div style={{ display: 'flex', gap: 12, fontSize: 12, color: '#888' }}>
              <span>Submitted {formatDate(asset.created_at)}</span>
              <span>by {asset.contributor_name}</span>
              {asset.ai_processing?.quality_estimate && (
                <span>• AI estimate: {asset.ai_processing.quality_estimate.total}/15</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ===== Review Detail =====
function ReviewDetail({ asset, onBack, onComplete, editorUid }) {
  const ai = asset.ai_processing || {};
  const [tags, setTags] = useState(ai.suggested_tags || []);
  const [summary, setSummary] = useState(ai.summary || '');
  const [scores, setScores] = useState({});
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(null);

  const setDimScore = (dim, val) => {
    setScores(prev => ({ ...prev, [dim]: val }));
  };

  const totalScore = Object.values(scores).reduce((s, v) => s + v, 0);
  const allScored = QUALITY_DIMENSIONS.every(d => scores[d.key]);

  const removeTag = (tag) => setTags(prev => prev.filter(t => t !== tag));
  const addTag = (tag) => { if (!tags.includes(tag)) setTags(prev => [...prev, tag]); };

  async function handleDecision(decision) {
    try {
      setSubmitting(true);
      await submitReview({
        assetId: asset.id,
        decision,
        editorUid,
        editorNotes: notes,
        tagOverrides: tags,
        summaryOverride: summary,
        qualityScores: { ...scores, total: totalScore },
      });
      onComplete();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setSubmitting(false);
      setShowConfirm(null);
    }
  }

  return (
    <div className="slide-up">
      <BackButton onClick={onBack} label="Back to Queue" />

      <div className="card" style={{ padding: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <span className="badge badge-pending" style={{ fontSize: 12, padding: '4px 12px' }}>EDITORIAL REVIEW</span>
          <TypeLabel type={asset.type} />
        </div>

        <h1 style={{ margin: '0 0 12px', fontSize: 22, fontWeight: 800, lineHeight: 1.3 }}>
          {asset.title}
        </h1>

        <div style={{ fontSize: 13, color: '#888', marginBottom: 24 }}>
          Submitted by <strong>{asset.contributor_name}</strong>
          {asset.contributor_org ? ` (${asset.contributor_org})` : ''}
          {' · '}{formatDate(asset.created_at)}
        </div>

        {/* AI Pre-Processing Panel */}
        <div className="ai-panel" style={{ marginBottom: 24 }}>
          <div className="ai-panel-header">
            <span style={{ fontSize: 16 }}>🤖</span>
            <span className="ai-panel-title">AI Pre-Processing Results</span>
            <span className="ai-panel-note">— review and modify before publishing</span>
          </div>

          {/* Tags */}
          <div style={{ marginBottom: 16 }}>
            <label className="label">SUGGESTED TAGS</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              {tags.map(t => (
                <span key={t} style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  padding: '4px 10px', borderRadius: 100,
                  fontSize: 12, fontWeight: 600,
                  color: TAXONOMY[t]?.color, backgroundColor: TAXONOMY[t]?.bg,
                  border: `1px solid ${TAXONOMY[t]?.color}33`,
                }}>
                  {TAXONOMY[t]?.label}
                  <span style={{ cursor: 'pointer', opacity: 0.5, fontSize: 14, lineHeight: 1 }} onClick={() => removeTag(t)}>×</span>
                </span>
              ))}
              <TagAdder existingTags={tags} onAdd={addTag} />
            </div>
          </div>

          {/* Summary */}
          <div style={{ marginBottom: 16 }}>
            <label className="label">AI-GENERATED SUMMARY</label>
            <textarea
              className="input textarea"
              value={summary}
              onChange={e => setSummary(e.target.value)}
              rows={4}
              style={{ borderColor: '#B3E5FC', background: '#fff' }}
            />
          </div>

          {/* AI Quality Estimate */}
          {ai.quality_estimate && (
            <div>
              <label className="label">AI QUALITY ESTIMATE</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <QualityScore score={ai.quality_estimate.total || ai.quality_estimate} />
                <span style={{ fontSize: 12, color: '#888' }}>
                  {(ai.quality_estimate.total || ai.quality_estimate) >= 12
                    ? 'Eligible for Featured'
                    : (ai.quality_estimate.total || ai.quality_estimate) >= 10
                    ? 'Meets minimum threshold'
                    : 'Below minimum — consider requesting revisions'}
                </span>
              </div>
            </div>
          )}

          {/* AI Flags */}
          {ai.flags && ai.flags.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <label className="label">⚠ FLAGS</label>
              {ai.flags.map((flag, i) => (
                <div key={i} className="callout callout-orange" style={{ marginBottom: 6, fontSize: 12 }}>{flag}</div>
              ))}
            </div>
          )}
        </div>

        {/* Quality Rubric */}
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700 }}>Quality Rubric Assessment</h3>
          {QUALITY_DIMENSIONS.map(dim => (
            <div key={dim.key} className="rubric-row">
              <span className="rubric-dim">{dim.label}</span>
              <div className="rubric-scores">
                {[1, 2, 3].map(val => (
                  <button
                    key={val}
                    className={`rubric-btn ${scores[dim.key] === val ? 'selected' : ''}`}
                    onClick={() => setDimScore(dim.key, val)}
                  >
                    {val}
                  </button>
                ))}
              </div>
              <span style={{ fontSize: 11, color: '#aaa', marginLeft: 8 }}>
                {scores[dim.key] === 3 ? 'Strong' : scores[dim.key] === 2 ? 'Adequate' : scores[dim.key] === 1 ? 'Needs work' : ''}
              </span>
            </div>
          ))}
          {allScored && (
            <div style={{ marginTop: 12, fontSize: 14, fontWeight: 700, color: totalScore >= 12 ? 'var(--green-600)' : totalScore >= 10 ? 'var(--orange-700)' : 'var(--red-700)' }}>
              Total: {totalScore}/15
              {totalScore >= 12 ? ' — Eligible for Featured' : totalScore >= 10 ? ' — Meets threshold' : ' — Below minimum (10)'}
            </div>
          )}
        </div>

        {/* Editor Notes */}
        <div style={{ marginBottom: 24 }}>
          <label className="label">EDITOR NOTES</label>
          <textarea
            className="input textarea"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Notes for the contributor or internal record..."
            rows={3}
          />
        </div>

        {/* Actions */}
        {showConfirm ? (
          <div className="callout callout-orange" style={{ marginBottom: 12 }}>
            <strong>Confirm {showConfirm}?</strong> This action will be recorded.
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button
                className={showConfirm === 'approve' ? 'btn btn-success' : showConfirm === 'reject' ? 'btn btn-danger-outline' : 'btn btn-warning-outline'}
                onClick={() => handleDecision(showConfirm)}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : `Yes, ${showConfirm}`}
              </button>
              <button className="btn btn-outline" onClick={() => setShowConfirm(null)}>Cancel</button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 12 }}>
            <button
              className="btn btn-success btn-lg"
              style={{ flex: 1 }}
              onClick={() => setShowConfirm('approve')}
              disabled={!allScored || totalScore < 10}
              title={!allScored ? 'Score all dimensions first' : totalScore < 10 ? 'Minimum score is 10/15' : ''}
            >
              ✓ Approve & Publish
            </button>
            <button className="btn btn-warning-outline btn-lg" style={{ flex: 1 }} onClick={() => setShowConfirm('revise')}>
              ↩ Request Revisions
            </button>
            <button className="btn btn-danger-outline btn-lg" onClick={() => setShowConfirm('reject')}>
              ✕ Reject
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ===== Tag Adder Dropdown =====
function TagAdder({ existingTags, onAdd }) {
  const [open, setOpen] = useState(false);
  const available = Object.keys(TAXONOMY).filter(k => !existingTags.includes(k));

  if (available.length === 0) return null;

  return (
    <div style={{ position: 'relative' }}>
      <button
        style={{
          padding: '4px 10px', borderRadius: 100, border: '1px dashed #aaa',
          cursor: 'pointer', fontSize: 12, color: '#888', background: 'transparent',
        }}
        onClick={() => setOpen(!open)}
      >
        + Add tag
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, marginTop: 4, zIndex: 10,
          background: '#fff', borderRadius: 10, border: '1px solid #E0E0E0',
          boxShadow: '0 4px 16px rgba(0,0,0,0.1)', padding: 6, minWidth: 180,
          animation: 'slideDown 0.2s ease',
        }}>
          {available.map(key => (
            <button
              key={key}
              style={{
                display: 'block', width: '100%', textAlign: 'left',
                padding: '6px 10px', borderRadius: 6, border: 'none', cursor: 'pointer',
                fontSize: 12, fontWeight: 600, color: TAXONOMY[key].color,
                background: 'transparent',
              }}
              onClick={() => { onAdd(key); setOpen(false); }}
              onMouseEnter={e => e.target.style.background = TAXONOMY[key].bg}
              onMouseLeave={e => e.target.style.background = 'transparent'}
            >
              {TAXONOMY[key].label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
