#!/usr/bin/env node
/**
 * Seed script for Workforce Transformation Hub
 *
 * Usage:
 *   export GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account.json
 *   node scripts/seed.js
 *
 * This populates:
 *   - Taxonomy collection (controlled tag definitions)
 *   - Initial seed assets (published state, bypassing AI pipeline)
 *   - Demo user accounts
 */

const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore, FieldValue, Timestamp } = require("firebase-admin/firestore");

// Initialize with default credentials or service account
initializeApp();
const db = getFirestore();

// ===== TAXONOMY =====
const TAXONOMY = {
  "talent-systems": {
    label: "Talent Systems",
    description: "AI-augmented hiring, recruitment, performance management, compensation, and internal mobility",
    keywords: ["hiring", "recruitment", "performance", "compensation", "mobility", "talent", "HR", "workforce planning"],
    created_at: FieldValue.serverTimestamp(),
  },
  "skills-learning": {
    label: "Skills & Learning",
    description: "Upskilling programs, credential frameworks, learning platforms, digital literacy initiatives",
    keywords: ["upskilling", "reskilling", "training", "credential", "learning", "digital literacy", "skills gap", "L&D"],
    created_at: FieldValue.serverTimestamp(),
  },
  "leadership": {
    label: "Leadership",
    description: "AI literacy for executives, change management, organizational design, strategic workforce planning",
    keywords: ["executive", "C-suite", "change management", "organizational", "strategic", "board", "governance"],
    created_at: FieldValue.serverTimestamp(),
  },
  "inclusion-equity": {
    label: "Inclusion & Equity",
    description: "Bias in AI hiring, accessibility, cross-sector equity, demographic impact, workforce diversity",
    keywords: ["bias", "accessibility", "equity", "diversity", "demographic", "fairness", "representation"],
    created_at: FieldValue.serverTimestamp(),
  },
  "responsible-ai": {
    label: "Responsible AI",
    description: "Governance frameworks, risk assessment, ethical deployment, regulatory compliance, audit methods",
    keywords: ["ethics", "governance", "risk", "audit", "compliance", "responsible", "trustworthy", "safety"],
    created_at: FieldValue.serverTimestamp(),
  },
  "sector-healthcare": {
    label: "Healthcare",
    description: "Clinical decision support, patient safety, medical AI, health system transformation",
    keywords: ["clinical", "patient", "medical", "health", "hospital", "pharmaceutical", "EHR"],
    created_at: FieldValue.serverTimestamp(),
  },
  "sector-education": {
    label: "Education",
    description: "EdTech, academic AI, student support, curriculum transformation, teacher augmentation",
    keywords: ["school", "university", "student", "teacher", "curriculum", "academic", "edtech"],
    created_at: FieldValue.serverTimestamp(),
  },
  "sector-government": {
    label: "Government",
    description: "Public sector AI adoption, policy, regulation, government workforce transformation",
    keywords: ["government", "policy", "regulation", "public sector", "federal", "agency"],
    created_at: FieldValue.serverTimestamp(),
  },
  "sector-finance": {
    label: "Financial Services",
    description: "Banking AI, insurance automation, fintech workforce, compliance automation",
    keywords: ["banking", "insurance", "fintech", "investment", "financial", "trading"],
    created_at: FieldValue.serverTimestamp(),
  },
  "implementation": {
    label: "Implementation",
    description: "Pilot design, change management playbooks, ROI measurement, vendor selection, integration patterns",
    keywords: ["pilot", "playbook", "ROI", "vendor", "integration", "deployment", "rollout", "adoption"],
    created_at: FieldValue.serverTimestamp(),
  },
};

// ===== SEED ASSETS =====
const ASSETS = [
  {
    title: "Responsible AI Hiring: A Framework for Removing Algorithmic Bias in Talent Screening",
    content: "This framework provides a practical 5-step approach to auditing AI-powered hiring tools...",
    type: "framework",
    contributor_uid: "seed_tonya",
    contributor_name: "Tonya Amankwatia",
    contributor_org: "AI 2030",
    tags: ["talent-systems", "responsible-ai", "inclusion-equity"],
    summary: "A practical 5-step framework for auditing AI-powered hiring tools, including bias detection checklists, vendor evaluation criteria, and remediation playbooks. Tested across 3 Fortune 500 implementations.",
    license_type: "member_only",
    status: "published",
    featured: true,
    views: 342,
    quality_score: { actionability: 3, evidence: 3, transferability: 3, responsibleAI: 3, clarity: 2, total: 14 },
  },
  {
    title: "The Constrained Competence Model: Why Information Quality Beats Processing Power",
    content: "In the rush to deploy AI across organizations, a fundamental architectural principle is being overlooked...",
    type: "insight-brief",
    contributor_uid: "seed_john",
    contributor_name: "John C. Ferguson, MD",
    contributor_org: "EdAI Systems",
    tags: ["responsible-ai", "implementation"],
    summary: "Explores why controlled content sources and human intermediation produce better outcomes than unconstrained AI systems. Draws on medical education case studies where constrained AI outperformed GPT-4 on board-style questions.",
    license_type: "cc_by_4",
    status: "published",
    featured: true,
    views: 287,
    quality_score: { actionability: 3, evidence: 3, transferability: 3, responsibleAI: 3, clarity: 3, total: 15 },
  },
  {
    title: "From Digital Literacy to Digital Fluency: A Skills Pipeline for Non-Technical Leaders",
    content: "When our organization decided to invest in AI upskilling for the executive team...",
    type: "case-study",
    contributor_uid: "seed_ro",
    contributor_name: "Rohinee Mohindroo",
    contributor_org: "Board Advisor",
    tags: ["skills-learning", "leadership"],
    summary: "Documents a 12-week executive upskilling program that moved 45 C-suite leaders from basic AI awareness to hands-on prompt engineering and governance oversight. Includes curriculum design and pre/post assessment results.",
    license_type: "member_only",
    status: "published",
    featured: false,
    views: 198,
    quality_score: { actionability: 3, evidence: 3, transferability: 2, responsibleAI: 3, clarity: 2, total: 13 },
  },
  {
    title: "Healthcare AI Workforce Transformation: Lessons from Clinical Decision Support Rollouts",
    content: "Having participated in and observed dozens of CDS implementations over the past decade...",
    type: "cross-sector",
    contributor_uid: "seed_melissa",
    contributor_name: "Melissa Gaffney",
    contributor_org: "Healthcare AI Strategist",
    tags: ["sector-healthcare", "implementation", "skills-learning"],
    summary: "Translates lessons from healthcare CDS implementations into universal workforce transformation principles. Key insight: resistance drops 60% when frontline workers participate in system design.",
    license_type: "member_only",
    status: "published",
    featured: false,
    views: 156,
    quality_score: { actionability: 3, evidence: 2, transferability: 3, responsibleAI: 2, clarity: 2, total: 12 },
  },
  {
    title: "Building an Accessible AI Content Delivery Architecture",
    content: "The challenge of delivering AI-curated knowledge to diverse audiences requires rethinking...",
    type: "framework",
    contributor_uid: "seed_george",
    contributor_name: "George Vukotich",
    contributor_org: "Independent Researcher",
    tags: ["implementation", "inclusion-equity"],
    summary: "Proposes a layered content access model ensuring AI-curated knowledge bases serve users across technical skill levels and accessibility needs. Includes architecture diagrams and implementation patterns.",
    license_type: "cc_by_nc_4",
    status: "published",
    featured: false,
    views: 134,
    quality_score: { actionability: 2, evidence: 2, transferability: 3, responsibleAI: 2, clarity: 2, total: 11 },
  },
  {
    title: "AI Governance Playbook for Mid-Market Organizations",
    content: "Most AI governance frameworks are designed for enterprises with dedicated ethics teams...",
    type: "framework",
    contributor_uid: "seed_ro",
    contributor_name: "Rohinee Mohindroo",
    contributor_org: "Board Advisor",
    tags: ["responsible-ai", "leadership", "implementation"],
    summary: "A practical governance playbook designed for organizations with 500-5,000 employees that lack dedicated AI ethics teams. Covers policy templates, risk assessment matrices, and board reporting frameworks.",
    license_type: "member_only",
    status: "published",
    featured: true,
    views: 223,
    quality_score: { actionability: 3, evidence: 3, transferability: 3, responsibleAI: 3, clarity: 2, total: 14 },
  },
  {
    title: "Micro-Talk: The 10 Billion Sensors Principle — Why Humans Still Matter in AI Systems",
    content: "In this micro-talk, I explore the evolutionary advantages humans bring to AI-augmented workflows...",
    type: "micro-talk",
    contributor_uid: "seed_john",
    contributor_name: "John C. Ferguson, MD",
    contributor_org: "EdAI Systems",
    tags: ["responsible-ai", "leadership"],
    summary: "A 4-minute talk on why human sensory and intuitive capabilities remain essential validation layers in AI-augmented workflows. Uses the 'velociraptor test' analogy to explain threat detection instincts that AI cannot replicate.",
    license_type: "cc_by_4",
    status: "published",
    featured: false,
    views: 412,
    quality_score: { actionability: 2, evidence: 3, transferability: 3, responsibleAI: 3, clarity: 2, total: 13 },
  },
  {
    title: "Cross-Sector Intelligence: What Education Can Learn from Healthcare's AI Integration Failures",
    content: "Three patterns emerge repeatedly in healthcare AI deployments that fail to transform the workforce...",
    type: "cross-sector",
    contributor_uid: "seed_melissa",
    contributor_name: "Melissa Gaffney",
    contributor_org: "Healthcare AI Strategist",
    tags: ["sector-healthcare", "sector-education", "skills-learning"],
    summary: "Identifies three common failure patterns in healthcare AI deployments and maps them to emerging risks in educational AI adoption. Actionable recommendations for education leaders.",
    license_type: "member_only",
    status: "published",
    featured: false,
    views: 89,
    quality_score: { actionability: 2, evidence: 3, transferability: 3, responsibleAI: 2, clarity: 2, total: 12 },
  },
];

// ===== DEMO USERS =====
const USERS = [
  { uid: "seed_tonya", name: "Tonya Amankwatia", org: "AI 2030", roles: ["admin", "editor"] },
  { uid: "seed_john", name: "John C. Ferguson, MD", org: "EdAI Systems", roles: ["editor"] },
  { uid: "seed_ro", name: "Rohinee Mohindroo", org: "Board Advisor", roles: ["editor"] },
  { uid: "seed_melissa", name: "Melissa Gaffney", org: "Healthcare AI Strategist", roles: ["editor"] },
  { uid: "seed_george", name: "George Vukotich", org: "Independent Researcher", roles: [] },
];

// ===== SEED FUNCTION =====
async function seed() {
  console.log("🌱 Seeding Workforce Transformation Hub...\n");

  // 1. Taxonomy
  console.log("📋 Writing taxonomy...");
  const batch1 = db.batch();
  for (const [key, data] of Object.entries(TAXONOMY)) {
    batch1.set(db.collection("taxonomy").doc(key), data);
  }
  await batch1.commit();
  console.log(`   ✓ ${Object.keys(TAXONOMY).length} taxonomy tags created\n`);

  // 2. Users
  console.log("👥 Writing demo users...");
  const batch2 = db.batch();
  for (const user of USERS) {
    batch2.set(db.collection("users").doc(user.uid), {
      ...user,
      created_at: FieldValue.serverTimestamp(),
    });
  }
  await batch2.commit();
  console.log(`   ✓ ${USERS.length} users created\n`);

  // 3. Assets
  console.log("📚 Writing seed assets...");
  for (const asset of ASSETS) {
    const ref = await db.collection("assets").add({
      ...asset,
      created_at: FieldValue.serverTimestamp(),
      published_at: FieldValue.serverTimestamp(),
    });
    console.log(`   ✓ ${asset.title.substring(0, 60)}... → ${ref.id}`);
  }

  console.log(`\n🎉 Seed complete!`);
  console.log(`   ${Object.keys(TAXONOMY).length} taxonomy tags`);
  console.log(`   ${USERS.length} users`);
  console.log(`   ${ASSETS.length} published assets`);
  console.log(`\n   Hub is ready for demo.`);
}

seed().catch(console.error);
