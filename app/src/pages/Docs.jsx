import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TAXONOMY, CONTENT_TYPES, QUALITY_DIMENSIONS, LICENSE_OPTIONS } from '../services/constants.js';
import { Tag, LicenseBadge, QualityScore } from '../components/Shared.jsx';

const sections = [
  { id: 'overview', label: 'Overview' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'content-pipeline', label: 'Content Pipeline' },
  { id: 'taxonomy', label: 'Taxonomy' },
  { id: 'content-types', label: 'Content Types' },
  { id: 'quality', label: 'Quality Rubric' },
  { id: 'licensing', label: 'Licensing' },
  { id: 'roles', label: 'Roles & Permissions' },
  { id: 'editorial', label: 'Editorial Guide' },
  { id: 'api', label: 'API Reference' },
  { id: 'data-model', label: 'Data Model' },
  { id: 'monitoring', label: 'Monitoring' },
];

function DocNav({ active, onSelect }) {
  return (
    <nav className="doc-nav">
      {sections.map(s => (
        <button
          key={s.id}
          className={`doc-nav-item ${active === s.id ? 'active' : ''}`}
          onClick={() => onSelect(s.id)}
        >
          {s.label}
        </button>
      ))}
    </nav>
  );
}

function CodeBlock({ children }) {
  return (
    <pre className="doc-code"><code>{children}</code></pre>
  );
}

function DocSection({ id, title, children }) {
  return (
    <section id={id} className="doc-section">
      <h2 className="doc-h2">{title}</h2>
      {children}
    </section>
  );
}

export default function Docs() {
  const navigate = useNavigate();
  const [active, setActive] = useState('overview');

  const scrollTo = (id) => {
    setActive(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="docs-layout">
      <DocNav active={active} onSelect={scrollTo} />

      <div className="docs-content">
        {/* OVERVIEW */}
        <DocSection id="overview" title="Overview">
          <p className="doc-p">
            The <strong>AI 2030 Workforce Transformation Hub</strong> is a community-powered knowledge platform
            that transforms workforce transformation insights into discoverable, quality-assured, reusable assets.
            It combines AI-assisted processing with human editorial review to ensure every published resource
            meets rigorous quality standards.
          </p>
          <div className="doc-callout doc-callout-blue">
            <strong>Core Principle:</strong> Human-in-the-Loop. No content reaches the public library without
            editor approval. AI assists but never decides.
          </div>
          <h3 className="doc-h3">Key Capabilities</h3>
          <ul className="doc-list">
            <li><strong>Community Contributions</strong> &mdash; Members submit insights, frameworks, case studies, and more</li>
            <li><strong>AI Pre-Processing</strong> &mdash; Claude analyzes submissions: generates summaries, suggests taxonomy tags, estimates quality</li>
            <li><strong>Editorial Review</strong> &mdash; Editors score quality across 5 dimensions, refine tags, approve or revise</li>
            <li><strong>Searchable Library</strong> &mdash; Published assets are filterable by tag, type, and license</li>
            <li><strong>Analytics Dashboard</strong> &mdash; Taxonomy coverage, engagement metrics, content health monitoring</li>
            <li><strong>Controlled Taxonomy</strong> &mdash; AI can only suggest tags from the approved taxonomy, preventing drift</li>
          </ul>
        </DocSection>

        {/* ARCHITECTURE */}
        <DocSection id="architecture" title="Architecture">
          <p className="doc-p">
            The Hub follows a layered architecture based on the <strong>Conceptual AI Support Model</strong>:
          </p>
          <div className="doc-diagram">
            <div className="diagram-flow">
              <div className="diagram-node diagram-input">Community Input</div>
              <div className="diagram-arrow">&rarr;</div>
              <div className="diagram-node diagram-process">Smart Logic Routing</div>
              <div className="diagram-arrow">&rarr;</div>
              <div className="diagram-node diagram-ai">Claude AI Processing</div>
              <div className="diagram-arrow">&rarr;</div>
              <div className="diagram-node diagram-review">Editorial Firewall</div>
              <div className="diagram-arrow">&rarr;</div>
              <div className="diagram-node diagram-output">Published Library</div>
            </div>
            <div className="diagram-feedback">
              <span>Monitor + Learning Loop</span>
            </div>
          </div>

          <h3 className="doc-h3">Technology Stack</h3>
          <div className="doc-grid-2">
            <div className="doc-card-sm">
              <div className="doc-card-title">Frontend</div>
              <ul className="doc-list-compact">
                <li>React 18 (SPA)</li>
                <li>React Router v6</li>
                <li>Vite build tool</li>
                <li>Firebase Auth SDK</li>
              </ul>
            </div>
            <div className="doc-card-sm">
              <div className="doc-card-title">Backend</div>
              <ul className="doc-list-compact">
                <li>Firebase Cloud Functions (Node 20)</li>
                <li>Firestore database</li>
                <li>Anthropic Claude API</li>
                <li>Algolia search (optional)</li>
              </ul>
            </div>
            <div className="doc-card-sm">
              <div className="doc-card-title">Infrastructure</div>
              <ul className="doc-list-compact">
                <li>Firebase Hosting</li>
                <li>Firebase Auth (Email + Google OAuth)</li>
                <li>Firestore Security Rules</li>
                <li>Scheduled Cloud Functions</li>
              </ul>
            </div>
            <div className="doc-card-sm">
              <div className="doc-card-title">Design Principles</div>
              <ul className="doc-list-compact">
                <li>Constrained Competence</li>
                <li>Human-in-the-Loop</li>
                <li>Copyright-by-Default</li>
                <li>Continuous Monitoring</li>
              </ul>
            </div>
          </div>
        </DocSection>

        {/* CONTENT PIPELINE */}
        <DocSection id="content-pipeline" title="Content Pipeline">
          <p className="doc-p">
            Every submission follows a structured pipeline from contribution to publication:
          </p>

          <div className="pipeline-steps">
            <div className="pipeline-step">
              <div className="pipeline-num">1</div>
              <div className="pipeline-body">
                <div className="pipeline-title">Submission</div>
                <p className="doc-p-sm">
                  An authenticated member fills out the contribution form with a title, content type,
                  optional body text, and license selection. The asset is created with <code>status: submitted</code>.
                </p>
              </div>
            </div>
            <div className="pipeline-step">
              <div className="pipeline-num">2</div>
              <div className="pipeline-body">
                <div className="pipeline-title">AI Processing</div>
                <p className="doc-p-sm">
                  A Firestore trigger fires <code>onAssetSubmitted</code>. The Cloud Function sends the content
                  to Claude (Sonnet) which generates: a concise summary, suggested taxonomy tags, quality estimate
                  across 5 dimensions, related topics, and flags. Status moves to <code>processing</code> then <code>in_review</code>.
                </p>
              </div>
            </div>
            <div className="pipeline-step">
              <div className="pipeline-num">3</div>
              <div className="pipeline-body">
                <div className="pipeline-title">Editorial Review</div>
                <p className="doc-p-sm">
                  Editors see the asset in their queue with AI suggestions pre-populated. They can accept, modify,
                  or override AI suggestions for tags and summary. They score quality across 5 dimensions (1-3 each).
                  Minimum 10/15 required for approval.
                </p>
              </div>
            </div>
            <div className="pipeline-step">
              <div className="pipeline-num">4</div>
              <div className="pipeline-body">
                <div className="pipeline-title">Decision</div>
                <p className="doc-p-sm">
                  <strong>Approve:</strong> Asset published, synced to Algolia, visible in Library.<br/>
                  <strong>Request Revisions:</strong> Asset returned to contributor with editor notes.<br/>
                  <strong>Reject:</strong> Asset archived with reason.
                </p>
              </div>
            </div>
            <div className="pipeline-step">
              <div className="pipeline-num">5</div>
              <div className="pipeline-body">
                <div className="pipeline-title">Published Library</div>
                <p className="doc-p-sm">
                  Published assets are searchable and filterable. Views are tracked. Assets scoring 12+/15
                  are eligible for "Featured" status. Engagement metrics feed into the analytics dashboard.
                </p>
              </div>
            </div>
          </div>

          <h3 className="doc-h3">Status Flow</h3>
          <CodeBlock>{`submitted → processing → in_review → published
                                   ↘ revision_requested → (resubmit) → in_review
                                   ↘ rejected
           (on error)             → processing_error`}</CodeBlock>
        </DocSection>

        {/* TAXONOMY */}
        <DocSection id="taxonomy" title="Taxonomy">
          <p className="doc-p">
            The Hub uses a <strong>controlled taxonomy</strong> of 10 tags. AI can only suggest from this list &mdash;
            any out-of-taxonomy suggestions are automatically stripped. This prevents taxonomy drift and ensures
            consistent discoverability.
          </p>

          <div className="doc-taxonomy-grid">
            {Object.entries(TAXONOMY).map(([key, t]) => (
              <div key={key} className="doc-taxonomy-card" style={{ borderLeftColor: t.color }}>
                <Tag tagKey={key} />
                <div className="doc-taxonomy-key"><code>{key}</code></div>
              </div>
            ))}
          </div>

          <h3 className="doc-h3">Taxonomy Categories</h3>
          <div className="doc-grid-2">
            <div className="doc-card-sm">
              <div className="doc-card-title">Cross-Cutting Themes (5)</div>
              <p className="doc-p-sm">
                Talent Systems, Skills & Learning, Leadership, Inclusion & Equity, Responsible AI.
                These apply across all sectors and represent core workforce transformation dimensions.
              </p>
            </div>
            <div className="doc-card-sm">
              <div className="doc-card-title">Sector Tags (4)</div>
              <p className="doc-p-sm">
                Healthcare, Education, Government, Financial Services.
                Sector-specific tags enable cross-sector pattern matching and domain filtering.
              </p>
            </div>
            <div className="doc-card-sm">
              <div className="doc-card-title">Implementation (1)</div>
              <p className="doc-p-sm">
                Covers practical deployment: pilots, playbooks, ROI analysis, vendor evaluation,
                integration guides, and adoption strategies.
              </p>
            </div>
            <div className="doc-card-sm">
              <div className="doc-card-title">AI Keyword Mapping</div>
              <p className="doc-p-sm">
                Each tag has associated keywords used in the AI prompt. For example, "responsible-ai"
                maps to: ethics, governance, risk, audit, compliance, trustworthy, safety.
              </p>
            </div>
          </div>
        </DocSection>

        {/* CONTENT TYPES */}
        <DocSection id="content-types" title="Content Types">
          <p className="doc-p">
            Six content types accommodate different forms of workforce transformation knowledge:
          </p>
          <div className="doc-types-grid">
            {Object.entries(CONTENT_TYPES).map(([key, ct]) => (
              <div key={key} className="doc-type-card">
                <div className="doc-type-icon">{ct.icon}</div>
                <div>
                  <div className="doc-type-label">{ct.label}</div>
                  <div className="doc-type-key"><code>{key}</code></div>
                </div>
              </div>
            ))}
          </div>
          <h3 className="doc-h3">Type Descriptions</h3>
          <table className="doc-table">
            <thead>
              <tr><th>Type</th><th>Purpose</th><th>Typical Length</th></tr>
            </thead>
            <tbody>
              <tr><td>Insight Brief</td><td>Concise analysis of a trend, finding, or emerging practice</td><td>500-1500 words</td></tr>
              <tr><td>Micro-Talk</td><td>Summary of a presentation, webinar, or recorded discussion</td><td>300-800 words</td></tr>
              <tr><td>Framework</td><td>Structured model, methodology, or decision-making tool</td><td>800-2000 words</td></tr>
              <tr><td>Case Study</td><td>Real-world implementation story with outcomes and lessons</td><td>1000-3000 words</td></tr>
              <tr><td>Curated Post</td><td>Commentary on external content with community context</td><td>200-600 words</td></tr>
              <tr><td>Cross-Sector Note</td><td>Pattern or insight that bridges multiple sectors</td><td>400-1000 words</td></tr>
            </tbody>
          </table>
        </DocSection>

        {/* QUALITY RUBRIC */}
        <DocSection id="quality" title="Quality Rubric">
          <p className="doc-p">
            Every asset is scored on <strong>5 quality dimensions</strong>, each rated 1-3 by both AI and editors.
            The editor's score is final. Maximum score is 15.
          </p>

          <table className="doc-table">
            <thead>
              <tr><th>Dimension</th><th>1 (Low)</th><th>2 (Medium)</th><th>3 (High)</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Actionability</strong></td>
                <td>Abstract, no clear next steps</td>
                <td>Some practical guidance</td>
                <td>Specific, implementable recommendations</td>
              </tr>
              <tr>
                <td><strong>Evidence</strong></td>
                <td>Opinion only, no data</td>
                <td>Some supporting data or examples</td>
                <td>Strong evidence, citations, measurable outcomes</td>
              </tr>
              <tr>
                <td><strong>Transferability</strong></td>
                <td>Highly specific, not replicable</td>
                <td>Partially transferable with adaptation</td>
                <td>Broadly applicable across contexts</td>
              </tr>
              <tr>
                <td><strong>Responsible AI</strong></td>
                <td>No ethics consideration</td>
                <td>Acknowledges ethical dimensions</td>
                <td>Integrates responsible AI principles throughout</td>
              </tr>
              <tr>
                <td><strong>Clarity</strong></td>
                <td>Unclear, poorly structured</td>
                <td>Readable but could improve</td>
                <td>Well-organized, accessible to broad audience</td>
              </tr>
            </tbody>
          </table>

          <h3 className="doc-h3">Score Thresholds</h3>
          <div className="doc-grid-3">
            <div className="doc-card-sm" style={{ borderLeft: '4px solid #C62828' }}>
              <div className="doc-card-title" style={{ color: '#C62828' }}>Below 10/15</div>
              <p className="doc-p-sm">Does not meet publication standard. Request revisions or reject.</p>
            </div>
            <div className="doc-card-sm" style={{ borderLeft: '4px solid #E65100' }}>
              <div className="doc-card-title" style={{ color: '#E65100' }}>10-11/15</div>
              <p className="doc-p-sm">Meets minimum quality. Eligible for publication.</p>
            </div>
            <div className="doc-card-sm" style={{ borderLeft: '4px solid #2E7D32' }}>
              <div className="doc-card-title" style={{ color: '#2E7D32' }}>12-15/15</div>
              <p className="doc-p-sm">High quality. Eligible for "Featured" designation.</p>
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <span style={{ marginRight: 12, fontWeight: 600, fontSize: 13 }}>Live examples:</span>
            <span style={{ marginRight: 16 }}><QualityScore score={{ total: 8 }} /> </span>
            <span style={{ marginRight: 16 }}><QualityScore score={{ total: 11 }} /> </span>
            <span><QualityScore score={{ total: 14 }} /> </span>
          </div>
        </DocSection>

        {/* LICENSING */}
        <DocSection id="licensing" title="Licensing">
          <p className="doc-p">
            The Hub follows a <strong>Copyright-by-Default</strong> principle. Contributors retain full copyright
            unless they voluntarily opt into a Creative Commons license.
          </p>
          <div className="doc-license-grid">
            {LICENSE_OPTIONS.map(l => (
              <div key={l.key} className="doc-license-card">
                <LicenseBadge license={l.key} />
                <div className="doc-license-label">{l.label}</div>
                <p className="doc-p-sm">{l.desc}</p>
              </div>
            ))}
          </div>
          <div className="doc-callout doc-callout-yellow">
            <strong>Grace Period:</strong> When a contributor selects a Creative Commons license, a 7-day grace
            period is set. During this window, the contributor may request to change their license back to
            "Members Only." After 7 days, the CC license becomes irrevocable per CC terms.
          </div>
        </DocSection>

        {/* ROLES & PERMISSIONS */}
        <DocSection id="roles" title="Roles & Permissions">
          <p className="doc-p">
            Access control is enforced through Firestore Security Rules with role-based permissions stored
            in the <code>/users</code> collection.
          </p>
          <table className="doc-table">
            <thead>
              <tr><th>Role</th><th>Library</th><th>Submit</th><th>Editorial Queue</th><th>Analytics</th><th>User Management</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Visitor</strong> (unauthenticated)</td>
                <td>-</td><td>-</td><td>-</td><td>-</td><td>-</td>
              </tr>
              <tr>
                <td><strong>Member</strong> (authenticated, no role)</td>
                <td>Read</td><td>Create</td><td>-</td><td>-</td><td>Own profile</td>
              </tr>
              <tr>
                <td><strong>Editor</strong></td>
                <td>Read</td><td>Create</td><td>Full access</td><td>Read</td><td>Own profile</td>
              </tr>
              <tr>
                <td><strong>Admin</strong></td>
                <td>Read</td><td>Create</td><td>Full access</td><td>Read</td><td>All users + roles</td>
              </tr>
            </tbody>
          </table>

          <h3 className="doc-h3">Firestore Rules Summary</h3>
          <CodeBlock>{`assets:     Authenticated read published | Editor read all | Contributor read own | Auth create
reviews:    Editor or asset contributor read | Editor create/update
users:      Authenticated read | Owner or admin write | Admin-only role changes
taxonomy:   Authenticated read | Admin write
ai_queue:   Editor read | Cloud Functions only write
analytics:  Editor read | Cloud Functions only write`}</CodeBlock>
        </DocSection>

        {/* EDITORIAL GUIDE */}
        <DocSection id="editorial" title="Editorial Guide">
          <p className="doc-p">
            Editors are the quality gatekeepers of the Hub. The editorial interface provides AI-assisted
            suggestions while keeping final decisions in human hands.
          </p>

          <h3 className="doc-h3">Review Workflow</h3>
          <ol className="doc-list">
            <li>Navigate to the <strong>Editorial</strong> tab (visible to editors only)</li>
            <li>Select an asset from the queue (sorted by submission date)</li>
            <li>Review the <strong>AI Pre-Processing Panel</strong> (blue section):
              <ul className="doc-list">
                <li>Suggested tags &mdash; remove irrelevant ones, add missing ones</li>
                <li>AI-generated summary &mdash; edit for accuracy and clarity</li>
                <li>Quality estimate &mdash; reference against your own assessment</li>
                <li>Flags &mdash; AI-detected issues to investigate</li>
              </ul>
            </li>
            <li>Score each of the <strong>5 quality dimensions</strong> (1-3 scale)</li>
            <li>Write <strong>editor notes</strong> (visible in review log)</li>
            <li>Choose a decision:
              <ul className="doc-list">
                <li><strong>Approve & Publish</strong> (requires all 5 scores, total 10+)</li>
                <li><strong>Request Revisions</strong> (sends notes to contributor)</li>
                <li><strong>Reject</strong> (archives with reason)</li>
              </ul>
            </li>
          </ol>

          <div className="doc-callout doc-callout-blue">
            <strong>Constrained Competence:</strong> The AI prompt explicitly restricts tag suggestions
            to the controlled taxonomy. Any tags outside the taxonomy are stripped automatically. This ensures
            the AI assists without creating ontological drift.
          </div>
        </DocSection>

        {/* API REFERENCE */}
        <DocSection id="api" title="API Reference">
          <p className="doc-p">
            All API endpoints are served via Firebase Cloud Functions at <code>/api/*</code>.
            Requests are JSON-encoded. Responses return JSON.
          </p>

          <div className="doc-api-group">
            <div className="doc-api-card">
              <div className="doc-api-method get">GET</div>
              <code className="doc-api-path">/api/library</code>
              <p className="doc-p-sm">Fetch published assets with optional filters.</p>
              <div className="doc-api-params">
                <span className="doc-param"><code>tag</code> &mdash; Filter by taxonomy tag</span>
                <span className="doc-param"><code>type</code> &mdash; Filter by content type</span>
                <span className="doc-param"><code>license</code> &mdash; Filter by license type</span>
                <span className="doc-param"><code>limit</code> &mdash; Max results (default: 20)</span>
              </div>
            </div>

            <div className="doc-api-card">
              <div className="doc-api-method post">POST</div>
              <code className="doc-api-path">/api/submit</code>
              <p className="doc-p-sm">Submit new content. Triggers AI processing pipeline.</p>
              <CodeBlock>{`{
  "title": "string (required)",
  "content": "string",
  "type": "insight-brief | micro-talk | framework | case-study | curated-post | cross-sector",
  "contributorUid": "string (required)",
  "contributorName": "string",
  "contributorOrg": "string",
  "licenseType": "member_only | cc_by_4 | cc_by_nc_4"
}`}</CodeBlock>
            </div>

            <div className="doc-api-card">
              <div className="doc-api-method get">GET</div>
              <code className="doc-api-path">/api/queue</code>
              <p className="doc-p-sm">Fetch editorial review queue (editors only). Returns assets with status <code>in_review</code> or <code>revision_requested</code>.</p>
            </div>

            <div className="doc-api-card">
              <div className="doc-api-method post">POST</div>
              <code className="doc-api-path">/api/review</code>
              <p className="doc-p-sm">Submit editorial decision on an asset.</p>
              <CodeBlock>{`{
  "assetId": "string (required)",
  "decision": "approve | revise | reject",
  "editorUid": "string (required)",
  "editorNotes": "string",
  "tagOverrides": ["array of tag keys"],
  "summaryOverride": "string",
  "qualityScores": {
    "actionability": 1-3,
    "evidence": 1-3,
    "transferability": 1-3,
    "responsibleAI": 1-3,
    "clarity": 1-3
  }
}`}</CodeBlock>
            </div>

            <div className="doc-api-card">
              <div className="doc-api-method get">GET</div>
              <code className="doc-api-path">/api/taxonomy</code>
              <p className="doc-p-sm">Returns the full taxonomy object with tag keys, labels, and colors.</p>
            </div>

            <div className="doc-api-card">
              <div className="doc-api-method get">GET</div>
              <code className="doc-api-path">/api/stats</code>
              <p className="doc-p-sm">Returns hub-wide analytics: published count, views, taxonomy coverage, license split, featured count.</p>
            </div>

            <div className="doc-api-card">
              <div className="doc-api-method post">POST</div>
              <code className="doc-api-path">/api/track-view</code>
              <p className="doc-p-sm">Increment view counter for an asset. Fire-and-forget.</p>
              <CodeBlock>{`{ "assetId": "string (required)" }`}</CodeBlock>
            </div>
          </div>
        </DocSection>

        {/* DATA MODEL */}
        <DocSection id="data-model" title="Data Model">
          <p className="doc-p">
            All data is stored in Firestore. The primary collections are:
          </p>

          <h3 className="doc-h3">assets</h3>
          <CodeBlock>{`/assets/{assetId}
{
  title: string,
  content: string,
  type: string,                    // one of CONTENT_TYPES
  status: string,                  // submitted|processing|in_review|published|rejected|revision_requested
  contributor_uid: string,
  contributor_name: string,
  contributor_org: string,
  license_type: string,            // member_only|cc_by_4|cc_by_nc_4
  tags: string[],                  // from controlled taxonomy
  summary: string,                 // AI-generated, editor-refined
  quality_score: {
    actionability: number,         // 1-3
    evidence: number,              // 1-3
    transferability: number,       // 1-3
    responsibleAI: number,         // 1-3
    clarity: number,               // 1-3
    total: number                  // 5-15
  },
  views: number,
  featured: boolean,
  ai_processing: {
    summary: string,
    suggested_tags: string[],
    quality_estimate: object,
    related_assets: string[],
    flags: string[],
    processed_at: timestamp,
    model: string
  },
  created_at: timestamp,
  published_at: timestamp,
  published_by: string
}`}</CodeBlock>

          <h3 className="doc-h3">reviews</h3>
          <CodeBlock>{`/reviews/{reviewId}
{
  asset_id: string,
  editor_uid: string,
  decision: string,                // approve|revise|reject
  notes: string,
  tag_overrides: string[],
  quality_scores: object,
  ai_results: object,              // original AI suggestions for comparison
  created_at: timestamp
}`}</CodeBlock>

          <h3 className="doc-h3">users</h3>
          <CodeBlock>{`/users/{userId}
{
  uid: string,
  name: string,
  email: string,
  org: string,
  roles: string[],                 // ["editor"] or ["admin"]
  created_at: timestamp
}`}</CodeBlock>

          <h3 className="doc-h3">analytics</h3>
          <CodeBlock>{`/analytics/daily_monitor
{
  alerts: [{ type, severity, message }],
  total_published: number,
  run_at: timestamp
}

/analytics/{eventId}
{
  type: string,                    // view_milestone|status_change|asset_published
  asset_id: string,
  timestamp: timestamp
}`}</CodeBlock>
        </DocSection>

        {/* MONITORING */}
        <DocSection id="monitoring" title="Monitoring">
          <p className="doc-p">
            A scheduled Cloud Function (<code>contentMonitor</code>) runs daily at 09:00 and performs
            automated health checks on the Hub's content ecosystem:
          </p>
          <table className="doc-table">
            <thead>
              <tr><th>Check</th><th>Severity</th><th>Trigger</th></tr>
            </thead>
            <tbody>
              <tr><td>Taxonomy Gap</td><td style={{ color: '#C62828', fontWeight: 700 }}>HIGH</td><td>Any tag with 0 published assets</td></tr>
              <tr><td>Low Coverage</td><td style={{ color: '#E65100', fontWeight: 700 }}>MEDIUM</td><td>Any tag with fewer than 2 published assets</td></tr>
              <tr><td>Stale Content</td><td style={{ color: '#E65100', fontWeight: 700 }}>MEDIUM</td><td>Assets older than 90 days without updates</td></tr>
              <tr><td>Sector Bias</td><td style={{ color: '#37474F', fontWeight: 700 }}>LOW</td><td>Any sector tag exceeding 50% of sector-tagged content</td></tr>
            </tbody>
          </table>

          <h3 className="doc-h3">View Milestones</h3>
          <p className="doc-p">
            The <code>onAssetViewed</code> trigger tracks engagement milestones. An analytics event is logged
            when an asset crosses: <strong>50</strong>, <strong>100</strong>, <strong>250</strong>, <strong>500</strong>,
            or <strong>1,000</strong> views. These feed into the Analytics dashboard for identifying
            high-impact content.
          </p>

          <h3 className="doc-h3">Status Transition Logging</h3>
          <p className="doc-p">
            Every status change (e.g., <code>submitted</code> &rarr; <code>processing</code> &rarr; <code>in_review</code> &rarr; <code>published</code>)
            is logged as an analytics event. This enables pipeline health visualization and bottleneck detection.
          </p>
        </DocSection>

        <div className="doc-footer">
          <p>AI 2030 Workforce Transformation Hub &mdash; Documentation</p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            Back to Library
          </button>
        </div>
      </div>
    </div>
  );
}
