import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BackButton, SectionHeader } from '../components/Shared.jsx';
import { CONTENT_TYPES, LICENSE_OPTIONS } from '../services/constants.js';
import { submitContent } from '../services/api.js';
import { useAuth } from '../services/auth.jsx';

export default function Submit() {
  const navigate = useNavigate();
  const { user, userProfile } = useAuth();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState('');
  const [license, setLicense] = useState('member_only');
  const [org, setOrg] = useState(userProfile?.org || '');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  if (!user) {
    return (
      <div className="slide-up">
        <BackButton onClick={() => navigate('/')} label="Back to Library" />
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔐</div>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Sign in to contribute</h2>
          <p style={{ fontSize: 14, color: '#888', marginBottom: 20 }}>
            You need to be signed in to submit content to the Transformation Library.
          </p>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/login')}>Sign In</button>
        </div>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !type) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      await submitContent({
        title: title.trim(),
        content: content.trim(),
        type,
        contributorUid: user.uid,
        contributorName: userProfile?.name || user.displayName || user.email,
        contributorOrg: org.trim(),
        licenseType: license,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="slide-up">
        <div className="card" style={{ textAlign: 'center', padding: 48, maxWidth: 500, margin: '40px auto' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
          <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>Submission Received!</h2>
          <p style={{ fontSize: 14, color: '#666', lineHeight: 1.6, marginBottom: 8 }}>
            Your content is now being processed by our AI curation pipeline.
          </p>
          <div className="callout callout-blue" style={{ textAlign: 'left', marginBottom: 24 }}>
            <strong>What happens next:</strong>
            <br />1. Claude AI generates a summary, suggests taxonomy tags, and estimates quality
            <br />2. A Hub editor reviews the AI suggestions and your content
            <br />3. Once approved, your contribution is published in the Library with full attribution
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => navigate('/')}>Browse Library</button>
            <button className="btn btn-outline" onClick={() => { setSubmitted(false); setTitle(''); setContent(''); setType(''); }}>
              Submit Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="slide-up">
      <BackButton onClick={() => navigate('/')} label="Back to Library" />

      <div className="card" style={{ padding: 32, maxWidth: 640, margin: '0 auto' }}>
        <SectionHeader
          title="Submit to Hub"
          subtitle="Contribute a framework, case study, insight brief, or other resource to the Transformation Library."
        />

        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div style={{ marginBottom: 16 }}>
            <label className="label">TITLE *</label>
            <input
              className="input"
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="E.g., Reskilling ROI Calculator for AI Training Programs"
            />
          </div>

          {/* Organization */}
          <div style={{ marginBottom: 16 }}>
            <label className="label">ORGANIZATION (optional)</label>
            <input
              className="input"
              type="text"
              value={org}
              onChange={e => setOrg(e.target.value)}
              placeholder="Your company, org, or affiliation"
            />
          </div>

          {/* Content Type */}
          <div style={{ marginBottom: 16 }}>
            <label className="label">CONTENT TYPE *</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {Object.entries(CONTENT_TYPES).map(([key, val]) => (
                <button
                  key={key}
                  type="button"
                  className={`type-pill ${type === key ? 'active' : ''}`}
                  onClick={() => setType(key)}
                  style={{ padding: '8px 14px', fontSize: 13 }}
                >
                  {val.icon} {val.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div style={{ marginBottom: 20 }}>
            <label className="label">CONTENT</label>
            <textarea
              className="input textarea"
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Paste or write your content here. For micro-talks, include a transcript or key points. For frameworks, describe the approach and include any templates."
              rows={8}
            />
          </div>

          {/* Licensing */}
          <div style={{ marginBottom: 24 }}>
            <label className="label">LICENSING</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {LICENSE_OPTIONS.map(opt => (
                <div
                  key={opt.key}
                  className={`license-option ${license === opt.key ? 'selected' : ''}`}
                  onClick={() => setLicense(opt.key)}
                >
                  <input
                    type="radio"
                    name="license"
                    checked={license === opt.key}
                    onChange={() => setLicense(opt.key)}
                    style={{ marginTop: 2 }}
                  />
                  <div>
                    <div className="license-label">{opt.label}</div>
                    <div className="license-desc">{opt.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            {license.startsWith('cc_') && (
              <div className="callout callout-yellow" style={{ marginTop: 8, fontSize: 12 }}>
                ⚠ Creative Commons licenses are irrevocable after a 7-day grace period. Please make sure you understand the terms before selecting.
              </div>
            )}
          </div>

          {error && (
            <div className="callout callout-orange" style={{ marginBottom: 16 }}>{error}</div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-lg btn-full"
            disabled={submitting || !title.trim() || !type}
          >
            {submitting ? '⏳ Submitting...' : 'Submit for AI Pre-Processing →'}
          </button>

          <p style={{ textAlign: 'center', fontSize: 12, color: '#aaa', marginTop: 12 }}>
            By submitting, you confirm you have the right to share this content and agree to AI 2030's hosting terms.
          </p>
        </form>
      </div>
    </div>
  );
}
