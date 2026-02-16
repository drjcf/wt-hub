/**
 * AI 2030 Workforce Transformation Hub — Cloud Functions
 *
 * Architecture layers (from Conceptual AI Support Model):
 *   - Smart Logic Routing: onAssetSubmitted routes content through pipelines
 *   - Central Processing: processWithAI handles Claude API calls
 *   - Firewall: editorial review endpoints enforce human approval
 *   - Monitor: scheduled functions track drift, gaps, staleness
 *   - Learning Loop: analytics and feedback collection
 */

const { onDocumentCreated, onDocumentUpdated } = require("firebase-functions/v2/firestore");
const { onRequest } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { defineSecret } = require("firebase-functions/params");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue, Timestamp } = require("firebase-admin/firestore");
const cors = require("cors")({ origin: true });

initializeApp();
const db = getFirestore();

// Secrets (set via: firebase functions:secrets:set ANTHROPIC_API_KEY)
const ANTHROPIC_KEY = defineSecret("ANTHROPIC_API_KEY");
const ALGOLIA_APP_ID = defineSecret("ALGOLIA_APP_ID");
const ALGOLIA_ADMIN_KEY = defineSecret("ALGOLIA_ADMIN_KEY");

// ===== CONTROLLED TAXONOMY =====
// This is the "controlled database" — AI can only suggest from this list
const TAXONOMY = {
  "talent-systems": {
    label: "Talent Systems",
    keywords: ["hiring", "recruitment", "performance", "compensation", "mobility", "talent", "HR", "workforce planning"],
  },
  "skills-learning": {
    label: "Skills & Learning",
    keywords: ["upskilling", "reskilling", "training", "credential", "learning", "digital literacy", "skills gap", "L&D"],
  },
  "leadership": {
    label: "Leadership",
    keywords: ["executive", "C-suite", "change management", "organizational", "strategic", "board", "governance"],
  },
  "inclusion-equity": {
    label: "Inclusion & Equity",
    keywords: ["bias", "accessibility", "equity", "diversity", "demographic", "fairness", "representation"],
  },
  "responsible-ai": {
    label: "Responsible AI",
    keywords: ["ethics", "governance", "risk", "audit", "compliance", "responsible", "trustworthy", "safety"],
  },
  "sector-healthcare": {
    label: "Healthcare",
    keywords: ["clinical", "patient", "medical", "health", "hospital", "pharmaceutical", "EHR"],
  },
  "sector-education": {
    label: "Education",
    keywords: ["school", "university", "student", "teacher", "curriculum", "academic", "edtech"],
  },
  "sector-government": {
    label: "Government",
    keywords: ["government", "policy", "regulation", "public sector", "federal", "agency"],
  },
  "sector-finance": {
    label: "Financial Services",
    keywords: ["banking", "insurance", "fintech", "investment", "financial", "trading"],
  },
  "implementation": {
    label: "Implementation",
    keywords: ["pilot", "playbook", "ROI", "vendor", "integration", "deployment", "rollout", "adoption"],
  },
};

const CONTENT_TYPES = ["insight-brief", "micro-talk", "framework", "case-study", "curated-post", "cross-sector"];

// ===== 1. SMART LOGIC ROUTING =====
// Triggered when a new asset document is created in Firestore

exports.onAssetSubmitted = onDocumentCreated(
  { document: "assets/{assetId}", secrets: [ANTHROPIC_KEY] },
  async (event) => {
    const snap = event.data;
    const asset = snap.data();
    const assetId = event.params.assetId;

    console.log(`[ROUTING] New submission: ${assetId} — type: ${asset.type}`);

    // Only process new submissions
    if (asset.status !== "submitted") return;

    try {
      // Move to processing state
      await snap.ref.update({
        status: "processing",
        processing_started_at: FieldValue.serverTimestamp(),
      });

      // Route through AI pipeline
      const aiResults = await processWithAI(asset, ANTHROPIC_KEY.value());

      // Store AI results and move to review queue
      await snap.ref.update({
        status: "in_review",
        ai_processing: {
          summary: aiResults.summary,
          suggested_tags: aiResults.tags,
          quality_estimate: aiResults.qualityEstimate,
          related_assets: aiResults.relatedAssets,
          flags: aiResults.flags,
          processed_at: FieldValue.serverTimestamp(),
          model: "claude-sonnet-4-5-20250929",
        },
        processing_completed_at: FieldValue.serverTimestamp(),
      });

      // Create review task
      await db.collection("reviews").add({
        asset_id: assetId,
        contributor_uid: asset.contributor_uid,
        status: "pending",
        ai_results: aiResults,
        created_at: FieldValue.serverTimestamp(),
      });

      console.log(`[ROUTING] Processed ${assetId} — tags: ${aiResults.tags.join(", ")}`);
    } catch (error) {
      console.error(`[ROUTING] Error processing ${assetId}:`, error);
      await snap.ref.update({
        status: "processing_error",
        error: error.message,
      });
    }
  }
);

// ===== 2. CENTRAL PROCESSING (AI Pipeline) =====

async function processWithAI(asset, apiKey) {
  const Anthropic = require("@anthropic-ai/sdk");
  const client = new Anthropic({ apiKey });

  // Build taxonomy reference for the prompt (constrained competence)
  const taxonomyRef = Object.entries(TAXONOMY)
    .map(([key, val]) => `- ${key}: ${val.label} (keywords: ${val.keywords.join(", ")})`)
    .join("\n");

  const prompt = `You are an editorial assistant for the AI 2030 Workforce Transformation Hub.
Your job is to analyze a submitted piece of content and produce structured metadata.

CRITICAL RULES:
1. You may ONLY suggest tags from the controlled taxonomy below. Do not invent new tags.
2. Your summary must be factual and based solely on the submitted content. Do not add information.
3. Quality scores must use the rubric dimensions exactly as specified.
4. Flag any concerns honestly — outdated references, missing attribution, potential bias, etc.

CONTROLLED TAXONOMY:
${taxonomyRef}

QUALITY RUBRIC (score each 1-3):
- Actionability: Can a reader adapt and apply this immediately?
- Evidence: Are there real examples, data, or documented outcomes?
- Transferability: Is this applicable across sectors/organizations?
- Responsible AI: Does it address ethics, bias, inclusion?
- Clarity: Is it well-structured, concise, and accessible?

CONTENT TO ANALYZE:
Title: ${asset.title}
Type: ${asset.type}
Content: ${asset.content?.substring(0, 8000) || "No content body provided"}

Respond in JSON only (no markdown fences):
{
  "summary": "2-3 sentence summary of the content",
  "tags": ["tag-key-1", "tag-key-2"],
  "qualityEstimate": {
    "actionability": 1-3,
    "evidence": 1-3,
    "transferability": 1-3,
    "responsibleAI": 1-3,
    "clarity": 1-3,
    "total": 5-15
  },
  "relatedTopics": ["suggested related topics for cross-linking"],
  "flags": ["any concerns or issues to flag for the editor"]
}`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-5-20250929",
    max_tokens: 1500,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content[0].text;

  // Parse JSON (strip any accidental fences)
  const clean = text.replace(/```json|```/g, "").trim();
  const result = JSON.parse(clean);

  // Validate tags against taxonomy (constrained competence enforcement)
  const validTags = result.tags.filter((t) => TAXONOMY[t]);
  if (validTags.length !== result.tags.length) {
    console.warn(`[AI] Removed invalid tags: ${result.tags.filter((t) => !TAXONOMY[t]).join(", ")}`);
  }

  return {
    summary: result.summary,
    tags: validTags,
    qualityEstimate: result.qualityEstimate,
    relatedAssets: result.relatedTopics || [],
    flags: result.flags || [],
  };
}

// ===== 3. EDITORIAL REVIEW API =====
// HTTP endpoints for the editorial dashboard

exports.api = onRequest(
  { secrets: [ANTHROPIC_KEY, ALGOLIA_APP_ID, ALGOLIA_ADMIN_KEY] },
  async (req, res) => {
    cors(req, res, async () => {
      const path = req.path.replace("/api", "");

      try {
        // --- GET /api/queue — fetch editorial queue ---
        if (req.method === "GET" && path === "/queue") {
          const snap = await db
            .collection("assets")
            .where("status", "in", ["in_review", "revision_requested"])
            .orderBy("created_at", "desc")
            .limit(50)
            .get();

          const assets = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          return res.json({ assets });
        }

        // --- POST /api/review — editor submits review decision ---
        if (req.method === "POST" && path === "/review") {
          const { assetId, decision, editorUid, editorNotes, tagOverrides, summaryOverride, qualityScores } = req.body;

          if (!["approve", "revise", "reject"].includes(decision)) {
            return res.status(400).json({ error: "Invalid decision" });
          }

          const assetRef = db.collection("assets").doc(assetId);
          const asset = await assetRef.get();

          if (!asset.exists) {
            return res.status(404).json({ error: "Asset not found" });
          }

          if (decision === "approve") {
            // FIREWALL GATE: Human approval required to publish
            const updateData = {
              status: "published",
              published_at: FieldValue.serverTimestamp(),
              published_by: editorUid,
              tags: tagOverrides || asset.data().ai_processing?.suggested_tags || [],
              summary: summaryOverride || asset.data().ai_processing?.summary || "",
              quality_score: qualityScores || asset.data().ai_processing?.quality_estimate || {},
              editor_notes: editorNotes || "",
            };

            // Handle licensing grace period for CC selections
            if (asset.data().license_type?.startsWith("cc_")) {
              updateData.license_grace_period_ends = Timestamp.fromDate(
                new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
              );
            }

            await assetRef.update(updateData);

            // Sync to Algolia for search
            await syncToAlgolia(assetId, {
              ...asset.data(),
              ...updateData,
            });

            // Track analytics
            await db.collection("analytics").add({
              type: "asset_published",
              asset_id: assetId,
              editor_uid: editorUid,
              timestamp: FieldValue.serverTimestamp(),
            });
          } else if (decision === "revise") {
            await assetRef.update({
              status: "revision_requested",
              revision_notes: editorNotes,
              revision_requested_by: editorUid,
              revision_requested_at: FieldValue.serverTimestamp(),
            });
          } else {
            await assetRef.update({
              status: "rejected",
              rejection_reason: editorNotes,
              rejected_by: editorUid,
              rejected_at: FieldValue.serverTimestamp(),
            });
          }

          // Log the review
          await db.collection("reviews").add({
            asset_id: assetId,
            editor_uid: editorUid,
            decision,
            notes: editorNotes,
            tag_overrides: tagOverrides,
            quality_scores: qualityScores,
            created_at: FieldValue.serverTimestamp(),
          });

          return res.json({ success: true, decision });
        }

        // --- GET /api/library — fetch published assets ---
        if (req.method === "GET" && path === "/library") {
          const { tag, type, license, limit: lim = "20" } = req.query;

          let query = db.collection("assets").where("status", "==", "published");

          if (tag) query = query.where("tags", "array-contains", tag);
          if (type) query = query.where("type", "==", type);
          if (license) query = query.where("license_type", "==", license);

          query = query.orderBy("created_at", "desc").limit(parseInt(lim));

          const snap = await query.get();
          const assets = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

          return res.json({ assets });
        }

        // --- GET /api/taxonomy — return controlled taxonomy ---
        if (req.method === "GET" && path === "/taxonomy") {
          return res.json({ taxonomy: TAXONOMY });
        }

        // --- POST /api/submit — member submits content ---
        if (req.method === "POST" && path === "/submit") {
          const { title, content, type, contributorUid, contributorName, contributorOrg, licenseType } = req.body;

          if (!title || !type || !contributorUid) {
            return res.status(400).json({ error: "Missing required fields" });
          }

          if (!CONTENT_TYPES.includes(type)) {
            return res.status(400).json({ error: `Invalid type. Must be one of: ${CONTENT_TYPES.join(", ")}` });
          }

          const assetRef = await db.collection("assets").add({
            title,
            content: content || "",
            type,
            contributor_uid: contributorUid,
            contributor_name: contributorName || "Anonymous",
            contributor_org: contributorOrg || "",
            license_type: licenseType || "member_only",
            status: "submitted",
            tags: [],
            views: 0,
            featured: false,
            created_at: FieldValue.serverTimestamp(),
          });

          return res.json({ success: true, assetId: assetRef.id });
        }

        // --- POST /api/track-view — increment view count ---
        if (req.method === "POST" && path === "/track-view") {
          const { assetId } = req.body;
          await db.collection("assets").doc(assetId).update({
            views: FieldValue.increment(1),
          });
          return res.json({ success: true });
        }

        // --- GET /api/stats — hub-wide statistics ---
        if (req.method === "GET" && path === "/stats") {
          const publishedSnap = await db.collection("assets").where("status", "==", "published").get();
          const inReviewSnap = await db.collection("assets").where("status", "==", "in_review").get();

          const published = publishedSnap.docs.map((d) => d.data());

          // Taxonomy coverage
          const coverage = {};
          for (const key of Object.keys(TAXONOMY)) {
            coverage[key] = published.filter((a) => a.tags?.includes(key)).length;
          }

          // License breakdown
          const licenses = {
            member_only: published.filter((a) => a.license_type === "member_only").length,
            cc_by_4: published.filter((a) => a.license_type === "cc_by_4").length,
            cc_by_nc_4: published.filter((a) => a.license_type === "cc_by_nc_4").length,
          };

          return res.json({
            totalPublished: published.length,
            totalInReview: inReviewSnap.size,
            totalViews: published.reduce((s, a) => s + (a.views || 0), 0),
            taxonomyCoverage: coverage,
            licenseSplit: licenses,
            featuredCount: published.filter((a) => a.featured).length,
          });
        }

        return res.status(404).json({ error: "Not found" });
      } catch (error) {
        console.error("[API] Error:", error);
        return res.status(500).json({ error: error.message });
      }
    });
  }
);

// ===== 4. ALGOLIA SEARCH SYNC =====

async function syncToAlgolia(assetId, data) {
  try {
    const algoliasearch = require("algoliasearch");
    const client = algoliasearch(ALGOLIA_APP_ID.value(), ALGOLIA_ADMIN_KEY.value());

    await client.saveObject({
      indexName: "wt_hub_assets",
      body: {
        objectID: assetId,
        title: data.title,
        summary: data.summary,
        type: data.type,
        tags: data.tags,
        contributor_name: data.contributor_name,
        contributor_org: data.contributor_org,
        license_type: data.license_type,
        quality_score: data.quality_score?.total || 0,
        featured: data.featured || false,
        published_at: data.published_at,
      },
    });
    console.log(`[ALGOLIA] Synced asset ${assetId}`);
  } catch (error) {
    console.error(`[ALGOLIA] Sync failed for ${assetId}:`, error.message);
    // Non-fatal — asset is still in Firestore
  }
}

// ===== 5. MONITORING (Scheduled) =====
// Runs daily to check content health — the "Monitor" layer

exports.contentMonitor = onSchedule(
  { schedule: "every day 09:00", timeZone: "America/New_York" },
  async () => {
    console.log("[MONITOR] Running daily content health check");

    const publishedSnap = await db.collection("assets").where("status", "==", "published").get();
    const published = publishedSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const alerts = [];

    // 1. Taxonomy gap detection
    for (const [key, val] of Object.entries(TAXONOMY)) {
      const count = published.filter((a) => a.tags?.includes(key)).length;
      if (count === 0) {
        alerts.push({
          type: "taxonomy_gap",
          severity: "high",
          message: `No published content tagged with '${val.label}'. Consider soliciting contributions.`,
          tag: key,
        });
      } else if (count < 2) {
        alerts.push({
          type: "taxonomy_gap",
          severity: "medium",
          message: `Only ${count} asset(s) tagged with '${val.label}'. Coverage is thin.`,
          tag: key,
        });
      }
    }

    // 2. Staleness detection (assets older than 90 days without updates)
    const staleThreshold = Date.now() - 90 * 24 * 60 * 60 * 1000;
    for (const asset of published) {
      const lastUpdated = asset.updated_at?.toMillis() || asset.published_at?.toMillis() || 0;
      if (lastUpdated < staleThreshold) {
        alerts.push({
          type: "stale_content",
          severity: "medium",
          message: `'${asset.title}' has not been updated in 90+ days.`,
          asset_id: asset.id,
        });
      }
    }

    // 3. Sector bias detection
    const sectorTags = Object.keys(TAXONOMY).filter((k) => k.startsWith("sector-"));
    const sectorCounts = {};
    for (const tag of sectorTags) {
      sectorCounts[tag] = published.filter((a) => a.tags?.includes(tag)).length;
    }
    const totalSectorTagged = Object.values(sectorCounts).reduce((s, c) => s + c, 0);
    for (const [tag, count] of Object.entries(sectorCounts)) {
      if (totalSectorTagged > 0 && count / totalSectorTagged > 0.5) {
        alerts.push({
          type: "sector_bias",
          severity: "low",
          message: `${TAXONOMY[tag].label} represents ${Math.round((count / totalSectorTagged) * 100)}% of sector-tagged content. Consider diversifying.`,
          tag,
        });
      }
    }

    // Store alerts
    await db.collection("analytics").doc("daily_monitor").set({
      alerts,
      total_published: published.length,
      run_at: FieldValue.serverTimestamp(),
    });

    console.log(`[MONITOR] Complete — ${alerts.length} alerts generated`);
  }
);

// ===== 6. LEARNING LOOP — Feedback Collection =====

exports.onAssetViewed = onDocumentUpdated("assets/{assetId}", async (event) => {
  const before = event.data.before.data();
  const after = event.data.after.data();

  // Track significant view milestones
  if (after.views && before.views) {
    const milestones = [50, 100, 250, 500, 1000];
    for (const m of milestones) {
      if (before.views < m && after.views >= m) {
        console.log(`[LOOP] Asset ${event.params.assetId} reached ${m} views`);
        await db.collection("analytics").add({
          type: "view_milestone",
          asset_id: event.params.assetId,
          milestone: m,
          timestamp: FieldValue.serverTimestamp(),
        });
      }
    }
  }

  // Track status transitions for pipeline analytics
  if (before.status !== after.status) {
    await db.collection("analytics").add({
      type: "status_change",
      asset_id: event.params.assetId,
      from_status: before.status,
      to_status: after.status,
      timestamp: FieldValue.serverTimestamp(),
    });
  }
});
