// ===== Taxonomy (mirrors backend - used for client-side rendering) =====

export const TAXONOMY = {
  'talent-systems': { label: 'Talent Systems', color: '#1B4F72', bg: '#E8F4F8' },
  'skills-learning': { label: 'Skills & Learning', color: '#2E7D32', bg: '#E8F5E9' },
  'leadership': { label: 'Leadership', color: '#6A1B9A', bg: '#F3E5F5' },
  'inclusion-equity': { label: 'Inclusion & Equity', color: '#C62828', bg: '#FFEBEE' },
  'responsible-ai': { label: 'Responsible AI', color: '#E65100', bg: '#FFF3E0' },
  'sector-healthcare': { label: 'Healthcare', color: '#00695C', bg: '#E0F2F1' },
  'sector-education': { label: 'Education', color: '#4527A0', bg: '#EDE7F6' },
  'sector-government': { label: 'Government', color: '#1565C0', bg: '#E3F2FD' },
  'sector-finance': { label: 'Financial Services', color: '#AD1457', bg: '#FCE4EC' },
  'implementation': { label: 'Implementation', color: '#37474F', bg: '#ECEFF1' },
};

export const CONTENT_TYPES = {
  'insight-brief': { label: 'Insight Brief', icon: '📄' },
  'micro-talk': { label: 'Micro-Talk', icon: '🎙️' },
  'framework': { label: 'Framework', icon: '🔧' },
  'case-study': { label: 'Case Study', icon: '📊' },
  'curated-post': { label: 'Curated Post', icon: '💬' },
  'cross-sector': { label: 'Cross-Sector Note', icon: '🔄' },
};

export const QUALITY_DIMENSIONS = [
  { key: 'actionability', label: 'Actionability' },
  { key: 'evidence', label: 'Evidence' },
  { key: 'transferability', label: 'Transferability' },
  { key: 'responsibleAI', label: 'Responsible AI' },
  { key: 'clarity', label: 'Clarity' },
];

export const LICENSE_OPTIONS = [
  {
    key: 'member_only',
    label: 'Copyright Retained (Members Only)',
    desc: 'AI 2030 can host within the Hub. You retain full copyright.',
    badge: 'badge-member',
    badgeText: 'Members Only',
  },
  {
    key: 'cc_by_4',
    label: 'Creative Commons BY 4.0',
    desc: 'Anyone can share and adapt with attribution. Includes commercial use.',
    badge: 'badge-cc-by',
    badgeText: 'CC BY 4.0',
  },
  {
    key: 'cc_by_nc_4',
    label: 'Creative Commons BY-NC 4.0',
    desc: 'Anyone can share and adapt with attribution. Non-commercial only.',
    badge: 'badge-cc-nc',
    badgeText: 'CC BY-NC 4.0',
  },
];

// ===== Helpers =====

export function formatDate(dateVal) {
  if (!dateVal) return '';
  // Handle Firestore Timestamp objects
  const date = dateVal.toDate ? dateVal.toDate() : new Date(dateVal);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getQualityColor(score) {
  if (score >= 12) return '#2E7D32';
  if (score >= 10) return '#E65100';
  return '#C62828';
}

export function getLicenseInfo(type) {
  return LICENSE_OPTIONS.find(l => l.key === type) || LICENSE_OPTIONS[0];
}
