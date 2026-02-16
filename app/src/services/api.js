/**
 * API service for the Workforce Transformation Hub
 * All calls go through the Cloud Functions API endpoints
 */

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(error.error || `API error: ${res.status}`);
  }

  return res.json();
}

// ===== Library =====

export async function fetchLibrary({ tag, type, license, limit } = {}) {
  const params = new URLSearchParams();
  if (tag) params.set('tag', tag);
  if (type) params.set('type', type);
  if (license) params.set('license', license);
  if (limit) params.set('limit', String(limit));
  const qs = params.toString();
  return request(`/library${qs ? '?' + qs : ''}`);
}

export async function fetchAsset(assetId) {
  // For now, fetch from library and filter. In production, add /api/asset/:id endpoint
  const { assets } = await fetchLibrary({ limit: 100 });
  return assets.find(a => a.id === assetId) || null;
}

// ===== Taxonomy =====

export async function fetchTaxonomy() {
  return request('/taxonomy');
}

// ===== Stats =====

export async function fetchStats() {
  return request('/stats');
}

// ===== Editorial Queue =====

export async function fetchQueue() {
  return request('/queue');
}

export async function submitReview({ assetId, decision, editorUid, editorNotes, tagOverrides, summaryOverride, qualityScores }) {
  return request('/review', {
    method: 'POST',
    body: JSON.stringify({ assetId, decision, editorUid, editorNotes, tagOverrides, summaryOverride, qualityScores }),
  });
}

// ===== Submissions =====

export async function submitContent({ title, content, type, contributorUid, contributorName, contributorOrg, licenseType }) {
  return request('/submit', {
    method: 'POST',
    body: JSON.stringify({ title, content, type, contributorUid, contributorName, contributorOrg, licenseType }),
  });
}

// ===== Views =====

export async function trackView(assetId) {
  return request('/track-view', {
    method: 'POST',
    body: JSON.stringify({ assetId }),
  });
}
