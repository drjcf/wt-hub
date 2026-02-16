# AI 2030 Workforce Transformation Hub

A living think-and-do lab that transforms community knowledge into discoverable, reusable workforce transformation assets. Built on Firebase/GCP with AI-assisted curation via Claude API.

## Architecture

Maps to the **Conceptual AI Support Model**:

```
Circle (HCI) → Cloud Functions (Smart Logic Routing) → Claude API (Central Processing)
     ↓                                                         ↓
  Members                                               AI Suggestions
     ↓                                                         ↓
Submissions ──→ Firestore Queue ──→ Editorial Review (Firewall) ──→ Published Library
                                          ↓                              ↓
                                   Human Approval              Algolia Search Index
                                                                        ↓
                                                              Monitor + Learning Loop
```

## Prerequisites

- Node.js 20+
- Firebase CLI: `npm install -g firebase-tools`
- A Firebase project (Blaze plan for Cloud Functions)
- Anthropic API key
- Algolia account (free tier works for demo)

## Quick Start

### 1. Clone and Configure

```bash
# Login to Firebase
firebase login

# Initialize project (select your project)
firebase use --add YOUR_PROJECT_ID

# Install function dependencies
cd functions && npm install && cd ..
```

### 2. Set Secrets

```bash
# Required
firebase functions:secrets:set ANTHROPIC_API_KEY
# Enter your Anthropic API key when prompted

# Optional (for search - can skip for demo)
firebase functions:secrets:set ALGOLIA_APP_ID
firebase functions:secrets:set ALGOLIA_ADMIN_KEY
```

### 3. Deploy

```bash
# Deploy everything
firebase deploy

# Or deploy individually
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
firebase deploy --only functions
firebase deploy --only hosting
```

### 4. Seed Data

```bash
# Set credentials for admin access
export GOOGLE_APPLICATION_CREDENTIALS=path/to/your-service-account-key.json

# Run seed script
node scripts/seed.js
```

### 5. Verify

```bash
# Check API is live
curl https://YOUR_PROJECT_ID.web.app/api/taxonomy
curl https://YOUR_PROJECT_ID.web.app/api/library
curl https://YOUR_PROJECT_ID.web.app/api/stats
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/library` | Fetch published assets (query: ?tag=, ?type=, ?license=) |
| GET | `/api/taxonomy` | Return controlled taxonomy |
| GET | `/api/stats` | Hub-wide statistics |
| GET | `/api/queue` | Editorial review queue (editors only) |
| POST | `/api/submit` | Submit new content |
| POST | `/api/review` | Editor submits review decision |
| POST | `/api/track-view` | Increment view count |

### Submit Content

```bash
curl -X POST https://YOUR_PROJECT_ID.web.app/api/submit \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Framework for AI Reskilling",
    "content": "Full content text here...",
    "type": "framework",
    "contributorUid": "user123",
    "contributorName": "Jane Smith",
    "contributorOrg": "Acme Corp",
    "licenseType": "member_only"
  }'
```

This triggers the pipeline:
1. Asset saved to Firestore (status: `submitted`)
2. `onAssetSubmitted` Cloud Function fires
3. Claude API processes content → generates summary, tags, quality estimate
4. Asset moves to `in_review` status
5. Review task created for editorial queue

### Review Content

```bash
curl -X POST https://YOUR_PROJECT_ID.web.app/api/review \
  -H "Content-Type: application/json" \
  -d '{
    "assetId": "ASSET_ID",
    "decision": "approve",
    "editorUid": "editor123",
    "editorNotes": "Great framework, minor tag adjustment",
    "tagOverrides": ["skills-learning", "implementation"],
    "summaryOverride": "Edited summary if needed"
  }'
```

## Content Pipeline

```
Submitted → Processing (AI) → In Review → Published
                                  ↓
                          Revision Requested → Resubmitted → In Review
                                  ↓
                               Rejected
```

## Frontend

The frontend is a React app (Vite) that builds into the `public/` directory for Firebase Hosting.

### Setup

```bash
cd app
cp .env.example .env
# Edit .env with your Firebase project config (from Firebase Console)
npm install
```

### Development

```bash
# Start dev server with hot reload (proxies /api to local emulator)
npm run dev

# In another terminal, run Firebase emulators for backend
firebase emulators:start
```

### Build for Production

```bash
cd app && npm run build
# Output goes to ../public/ — ready for firebase deploy --only hosting
```

### Pages

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | Library | Search, filter, browse published assets |
| `/asset/:id` | AssetDetail | Full asset view with quality breakdown |
| `/editorial` | Editorial | Review queue + AI pre-processing panel (editors only) |
| `/analytics` | Analytics | Taxonomy coverage, pipeline health, contributor stats |
| `/submit` | Submit | Content submission form with licensing selection |
| `/login` | Login | Email/password + Google auth |

## Project Structure

```
wt-hub/
├── firebase.json            # Firebase project config
├── firestore.rules          # Security rules
├── firestore.indexes.json   # Composite indexes
├── app/                     # React frontend (Vite)
│   ├── package.json
│   ├── vite.config.js       # Builds to ../public/
│   ├── .env.example         # Firebase client config template
│   ├── index.html
│   └── src/
│       ├── main.jsx         # Entry point
│       ├── App.jsx          # Router + layout
│       ├── styles.css       # Global stylesheet
│       ├── components/
│       │   ├── Header.jsx   # Navigation + user auth display
│       │   └── Shared.jsx   # Tag, Badge, QualityScore, etc.
│       ├── pages/
│       │   ├── Library.jsx  # Search + browse
│       │   ├── AssetDetail.jsx
│       │   ├── Editorial.jsx # Review queue + detail
│       │   ├── Analytics.jsx # Dashboard
│       │   ├── Submit.jsx   # Contribution form
│       │   └── Login.jsx    # Authentication
│       └── services/
│           ├── firebase.js  # Firebase client SDK config
│           ├── api.js       # API service layer
│           ├── auth.jsx     # Auth context + provider
│           └── constants.js # Taxonomy, content types, helpers
├── functions/
│   ├── package.json
│   └── index.js             # Cloud Functions (pipeline, API, monitor)
├── public/                  # Built frontend (auto-generated by Vite)
│   ├── index.html
│   └── assets/
├── scripts/
│   └── seed.js              # Database seed script
└── README.md
```

## Key Design Decisions

### Constrained Competence
AI can only suggest tags from the controlled taxonomy. If Claude suggests a tag not in the list, it's automatically stripped. This prevents taxonomy drift and ensures discoverability.

### Human-in-the-Loop (Firewall)
Nothing reaches `published` status without human editor approval. AI pre-processes to reduce editor workload, but the final decision is always human.

### Copyright-by-Default
Contributors retain full copyright. AI 2030 gets a non-exclusive hosting license. CC licensing is opt-in, per-asset, with a 7-day grace period.

### Monitoring
Daily scheduled function checks for:
- Taxonomy gaps (categories with no content)
- Stale content (90+ days without updates)
- Sector bias (any sector > 50% of sector-tagged content)

## Next Steps

- [ ] Build React frontend for library search and editorial dashboard
- [ ] Integrate Circle API webhooks for automatic content capture
- [ ] Set up Algolia search index with faceted filtering
- [ ] Implement Firebase Auth with Circle SSO
- [ ] Build contributor analytics dashboard
- [ ] Add badge/recognition system to user profiles

## Cost Estimate

| Service | Monthly (Demo) | Monthly (Scale) |
|---------|---------------|-----------------|
| Firebase (Firestore + Hosting + Auth) | Free tier | $25-100 |
| Cloud Functions | Free tier | $10-50 |
| Claude API (Sonnet) | ~$5 | $50-200 |
| Algolia | Free tier | $0-50 |
| **Total** | **~$5** | **$85-400** |
