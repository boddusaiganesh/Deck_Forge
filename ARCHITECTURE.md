DeckForge → Gamma-Killer: Complete Transformation Blueprint
How Gamma Works (Reverse-Engineered) & The Plan to Build Better
Table of Contents
How Gamma Actually Works — End to End
Where DeckForge Must Go — Gap Analysis
New System Architecture
Phase 1 — Foundation Overhaul
Phase 2 — AI Generation Pipeline
Phase 3 — The Editor Experience
Phase 4 — AI Image & Media Pipeline
Phase 5 — Export Engine (Pixel-Perfect)
Phase 6 — Collaboration & Sharing
Phase 7 — Analytics & Intelligence
Phase 8 — Import Pipeline
Phase 9 — Templates & Marketplace
Phase 10 — Performance & Scale
Database Schema
API Architecture
AI Prompt Engineering Bible
Deployment & Infrastructure
Monetization Strategy
Complete File Structure
Implementation Timeline
1. How Gamma Actually Works — End to End
text

┌─────────────────────────────────────────────────────────────────────────────┐
│                    GAMMA'S COMPLETE WORKFLOW (REVERSE-ENGINEERED)           │
└─────────────────────────────────────────────────────────────────────────────┘

STEP 1: USER ONBOARDING
─────────────────────────
User lands on gamma.app → Signs up (Google/Email)
→ Sees dashboard with past presentations
→ Clicks "Create New" or "AI Generate"

       │
       ▼
STEP 2: GENERATION MODE SELECTION
──────────────────────────────────
User chooses:
┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  Generate    │  │   Paste      │  │   Import     │  │   Blank      │
│  (AI from    │  │  (from text, │  │  (PPTX, PDF, │  │  (start from │
│   topic)     │  │   URL, doc)  │  │   Google     │  │   scratch)   │
│              │  │              │  │   Slides)    │  │              │
└──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘

       │ (AI Generate selected)
       ▼
STEP 3: TOPIC & CONTEXT INPUT
──────────────────────────────
┌─────────────────────────────────────────────────────────────┐
│  What would you like to create?                            │
│                                                             │
│  Topic: [The Future of Quantum Computing________________] │
│                                                             │
│  Additional context (optional):                            │
│  [Focus on practical applications, include market data,   │
│   target audience is C-suite executives________________]  │
│                                                             │
│  Content type: ● Presentation ○ Document ○ Webpage        │
│                                                             │
│  Number of cards: [8-12 ▼]                                │
│                                                [Continue →] │
└─────────────────────────────────────────────────────────────┘

       │
       ▼
STEP 4: AI GENERATES OUTLINE (Critical Step - Gamma's Secret Sauce)
────────────────────────────────────────────────────────────────────
AI generates a structured outline FIRST, NOT the full presentation.
User can edit the outline before generation:

┌─────────────────────────────────────────────────────────────┐
│  Generated Outline                            [Regenerate] │
│                                                             │
│  ☐ 1. Title: Quantum Computing Revolution                 │
│     └── Hook + key statistic                               │
│                                                             │
│  ☐ 2. What is Quantum Computing?                          │
│     └── Basic concepts, qubits vs bits                     │
│                                                             │
│  ☐ 3. Current State of the Industry                       │
│     └── Major players: IBM, Google, Microsoft              │
│                                                             │
│  ☐ 4. Key Applications                                    │
│     └── Drug discovery, cryptography, finance              │
│                                                             │
│  ☐ 5. Market Size & Growth                                │
│     └── $1.3B → $65B by 2030                              │
│                                                             │
│  ☐ 6. Challenges & Barriers                               │
│     └── Error rates, cooling, talent gap                   │
│                                                             │
│  ☐ 7. Timeline: What's Next                               │
│     └── 2025-2030 milestones                               │
│                                                             │
│  ☐ 8. Call to Action                                      │
│     └── Investment opportunities, next steps               │
│                                                             │
│  [+ Add card]  [↕ Drag to reorder]  [✎ Edit any point]   │
│                                                             │
│  User can:                                                 │
│  • Delete cards (uncheck)                                  │
│  • Add new cards                                           │
│  • Edit card titles and descriptions                       │
│  • Reorder via drag-and-drop                               │
│  • Regenerate specific cards                               │
│                                                [Continue →] │
└─────────────────────────────────────────────────────────────┘

       │
       ▼
STEP 5: THEME SELECTION
────────────────────────
┌─────────────────────────────────────────────────────────────┐
│  Pick a theme                                              │
│                                                             │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐        │
│  │ Sleek   │ │ Vibrant │ │ Minimal │ │ Bold    │        │
│  │ ░░░░░░░ │ │ ▓▓▓▓▓▓▓ │ │         │ │ ███████ │        │
│  │ ─────── │ │ ─────── │ │ ─────── │ │ ─────── │        │
│  │ ─────── │ │ ─────── │ │ ─────── │ │ ─────── │        │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘        │
│                                                             │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐        │
│  │ Dark    │ │ Nature  │ │ Tech    │ │ Custom  │        │
│  │ ▓▓▓▓▓▓▓ │ │ ▒▒▒▒▒▒▒ │ │ ░▓░▓░▓░ │ │ ? ? ? ? │        │
│  │ ─────── │ │ ─────── │ │ ─────── │ │ ─────── │        │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘        │
│                                                             │
│  Brand colors: [#______] [#______]                        │
│  Font: [Inter ▼]                                          │
│                                                [Generate →] │
└─────────────────────────────────────────────────────────────┘

       │
       ▼
STEP 6: FULL PRESENTATION GENERATION (Progressive)
─────────────────────────────────────────────────────
┌─────────────────────────────────────────────────────────────┐
│  ⟳ Generating your presentation...                        │
│                                                             │
│  Card 1/8: Title Slide ✓                                  │
│  Card 2/8: What is Quantum Computing? ✓                   │
│  Card 3/8: Current State ✓                                │
│  Card 4/8: Key Applications ⟳ Generating...              │
│  Card 5/8: Market Size ○                                  │
│  Card 6/8: Challenges ○                                   │
│  Card 7/8: Timeline ○                                     │
│  Card 8/8: Call to Action ○                               │
│                                                             │
│  ████████████░░░░░░░░░░ 50%                               │
│                                                             │
│  [Cards appear in real-time as they're generated]         │
└─────────────────────────────────────────────────────────────┘

KEY INSIGHT: Gamma generates cards PROGRESSIVELY using streaming.
Each card appears as soon as it's ready.
The AI generates RICH content for each card:
  - Headings, subheadings
  - Body text (not just bullets)
  - AI-generated images (via Unsplash/DALL-E/Stable Diffusion)
  - Data visualizations (charts, stats)
  - Icons and visual elements
  - Proper layout selection per card
  - Color-coordinated with theme

       │
       ▼
STEP 7: EDITOR (Block-Based, Like Notion)
──────────────────────────────────────────
┌─────────────────────────────────────────────────────────────────────────────┐
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ TOOLBAR                                                              │  │
│  │ [Undo] [Redo] | [B] [I] [U] | [H1] [H2] | [Image] [Embed]       │  │
│  │ [Chart] [Table] [Columns] | [AI Edit ✨] | [Theme] [Present]      │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                            │
│  ┌─────────┐  ┌────────────────────────────────────────────────────────┐  │
│  │ CARDS   │  │ ACTIVE CARD (Block-based editing)                     │  │
│  │         │  │                                                        │  │
│  │ ┌─────┐ │  │  ┌────────────────────────────────────────────────┐   │  │
│  │ │  1  │ │  │  │ Quantum Computing Revolution                  │   │  │
│  │ │Title│ │  │  │ ─────────────────────────────────              │   │  │
│  │ └─────┘ │  │  │                                                │   │  │
│  │ ┌─────┐ │  │  │  By 2030, the quantum computing market       │   │  │
│  │ │  2  │ │  │  │  will reach $65 billion.                      │   │  │
│  │ │What │ │  │  │                                                │   │  │
│  │ │is QC│ │  │  │  ┌─────────────┐  ┌─────────────────────┐    │   │  │
│  │ └─────┘ │  │  │  │ [AI Image]  │  │ Key Takeaway:        │    │   │  │
│  │ ┌─────┐ │  │  │  │ quantum     │  │ Quantum supremacy   │    │   │  │
│  │ │  3  │ │  │  │  │ computer    │  │ was achieved in 2019│    │   │  │
│  │ │State│ │  │  │  │ chip        │  │ by Google           │    │   │  │
│  │ └─────┘ │  │  │  └─────────────┘  └─────────────────────┘    │   │  │
│  │ ┌─────┐ │  │  │                                                │   │  │
│  │ │  4  │ │  │  │  Click any element to edit inline              │   │  │
│  │ │Apps │ │  │  │  Drag blocks to reorder                        │   │  │
│  │ └─────┘ │  │  │  Type "/" for block menu                       │   │  │
│  │         │  │  └────────────────────────────────────────────────┘   │  │
│  │ ┌─────┐ │  │                                                        │  │
│  │ │  5  │ │  │  ┌────────────────────────────────────────────────┐   │  │
│  │ │Mkt  │ │  │  │ BLOCK MENU (triggered by "/" or button)        │   │  │
│  │ └─────┘ │  │  │                                                │   │  │
│  │         │  │  │  📝 Text          📊 Chart                    │   │  │
│  │ [+Add] │  │  │  📋 Bullet List   📈 Stats                    │   │  │
│  │         │  │  │  🖼️ Image         📹 Video Embed              │   │  │
│  └─────────┘  │  │  📐 Columns       📊 Table                    │   │  │
│               │  │  💡 Callout       🔗 Embed (URL)              │   │  │
│               │  │  ➗ Equation       📋 Code Block              │   │  │
│               │  │  ✨ AI Generate    📎 File                     │   │  │
│               │  └────────────────────────────────────────────────┘   │  │
│               └────────────────────────────────────────────────────────┘  │
│                                                                            │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ AI ASSISTANT (Right sidebar or floating)                             │  │
│  │                                                                      │  │
│  │ ✨ What would you like to change?                                    │  │
│  │                                                                      │  │
│  │ Quick actions:                                                       │  │
│  │ [Make shorter] [Make longer] [More visual]                          │  │
│  │ [Add data] [Simplify] [Make professional]                           │  │
│  │ [Translate to Spanish] [Add speaker notes]                          │  │
│  │                                                                      │  │
│  │ Or type a custom instruction:                                        │  │
│  │ [________________________________________________]                  │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘

       │
       ▼
STEP 8: AI EDITING (Gamma's Killer Feature)
────────────────────────────────────────────
User can:
a) SELECT ANY BLOCK → Right-click → "Edit with AI"
   - "Rewrite this paragraph to be more concise"
   - "Add a chart showing market growth"
   - "Replace this image with something about quantum"

b) SELECT ENTIRE CARD → "Edit card with AI"
   - "Redesign this card with a two-column layout"
   - "Make this more visual, less text"
   - "Add an infographic"

c) GLOBAL AI COMMANDS
   - "Make the whole presentation shorter"
   - "Add a new card about quantum error correction"
   - "Change the tone to be more casual"
   - "Add speaker notes to all cards"

d) AI IMAGE GENERATION
   - Type "/image" → Describe what you want
   - AI generates image inline
   - Can regenerate, edit, or upload custom

       │
       ▼
STEP 9: PRESENT / SHARE / EXPORT
──────────────────────────────────
┌─────────────────────────────────────────────────────────────┐
│  PRESENTATION MODE:                                        │
│  • Fullscreen with animations                              │
│  • Card-by-card navigation                                 │
│  • Nested cards expand/collapse                            │
│  • Speaker notes in separate window                        │
│  • Audience Q&A mode                                       │
│  • Timer                                                    │
│  • Laser pointer                                           │
│                                                             │
│  SHARING:                                                  │
│  • Public link (anyone can view)                           │
│  • Password-protected link                                  │
│  • Embed code for websites                                 │
│  • Custom domain                                           │
│  • SEO-optimized web page                                  │
│                                                             │
│  EXPORT:                                                   │
│  • PowerPoint (.pptx)                                      │
│  • PDF                                                      │
│  • Google Slides                                           │
│  • Images (PNG/JPG per card)                              │
│                                                             │
│  ANALYTICS:                                                │
│  • View count                                              │
│  • Time spent per card                                     │
│  • Engagement heatmap                                      │
│  • Viewer locations                                        │
│  • Click tracking on CTAs                                  │
└─────────────────────────────────────────────────────────────┘
2. Gap Analysis — DeckForge vs Gamma
text

┌─────────────────────────────────────────────────────────────────────────────┐
│                    GAP ANALYSIS: DECKFORGE vs GAMMA                         │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────┬──────────────┬──────────────┬──────────────┐
│ FEATURE                      │ GAMMA        │ DECKFORGE    │ GAP SEVERITY │
├──────────────────────────────┼──────────────┼──────────────┼──────────────┤
│ User Authentication          │ ✅ Full      │ ❌ None      │ 🔴 CRITICAL  │
│ Dashboard/Project Management │ ✅ Full      │ ❌ None      │ 🔴 CRITICAL  │
│ AI Outline Generation        │ ✅ Editable  │ ❌ None      │ 🔴 CRITICAL  │
│ Progressive Generation       │ ✅ Streaming │ ❌ Blocking  │ 🔴 CRITICAL  │
│ Block-Based Editor           │ ✅ Notion    │ ❌ None      │ 🔴 CRITICAL  │
│ Inline Editing (WYSIWYG)     │ ✅ Rich      │ ❌ None      │ 🔴 CRITICAL  │
│ AI Image Generation          │ ✅ DALL-E    │ ❌ None      │ 🔴 CRITICAL  │
│ Auto-save & Persistence      │ ✅ Cloud     │ ❌ None      │ 🔴 CRITICAL  │
│ Sharing via Link             │ ✅ Full      │ ❌ None      │ 🔴 CRITICAL  │
│ Import (PPTX, PDF, URL)      │ ✅ Full      │ ❌ None      │ 🟡 HIGH      │
│ Rich Content Blocks          │ ✅ 20+ types │ ❌ Fixed     │ 🟡 HIGH      │
│ AI Edit Any Block            │ ✅ Context   │ ⚠️ Chat only │ 🟡 HIGH      │
│ Theme System                 │ ✅ Rich      │ ⚠️ 3 themes │ 🟡 HIGH      │
│ Drag-and-Drop Reorder        │ ✅ Full      │ ❌ None      │ 🟡 HIGH      │
│ Responsive Cards             │ ✅ Web-first │ ❌ Fixed     │ 🟡 HIGH      │
│ Export to PPTX               │ ✅ Good      │ ⚠️ Basic    │ 🟡 HIGH      │
│ Real-time Collaboration      │ ✅ Multi     │ ❌ None      │ 🟠 MEDIUM    │
│ Analytics                    │ ✅ Full      │ ❌ None      │ 🟠 MEDIUM    │
│ Version History              │ ✅ Full      │ ⚠️ Backend  │ 🟠 MEDIUM    │
│ Custom Branding              │ ✅ Pro       │ ❌ None      │ 🟠 MEDIUM    │
│ Embed Support                │ ✅ 10+ types │ ❌ None      │ 🟠 MEDIUM    │
│ Speaker Notes                │ ✅ Full      │ ⚠️ Display  │ 🟢 LOW       │
│ Keyboard Shortcuts           │ ✅ Full      │ ⚠️ Basic    │ 🟢 LOW       │
│ Presentation Mode            │ ✅ Full      │ ✅ Basic     │ 🟢 LOW       │
│ Mobile Responsive            │ ✅ Full      │ ❌ None      │ 🟢 LOW       │
└──────────────────────────────┴──────────────┴──────────────┴──────────────┘
3. New System Architecture
text

┌─────────────────────────────────────────────────────────────────────────────┐
│                    DECKFORGE 2.0 — COMPLETE SYSTEM ARCHITECTURE             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                    │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                  React 18 + TypeScript + Vite                        │    │
│  │                                                                     │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────────┐ │    │
│  │  │ Auth     │ │Dashboard │ │ Editor   │ │ Present  │ │ Viewer  │ │    │
│  │  │ Pages    │ │  Page    │ │  Page    │ │  Mode    │ │ (Public)│ │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └─────────┘ │    │
│  │                                                                     │    │
│  │  ┌────────────────────────────────────────────────────────────────┐│    │
│  │  │                    STATE MANAGEMENT (Zustand)                  ││    │
│  │  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐ ││    │
│  │  │  │ authStore│ │ deckStore│ │ uiStore  │ │ collaborationStr │ ││    │
│  │  │  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘ ││    │
│  │  └────────────────────────────────────────────────────────────────┘│    │
│  │                                                                     │    │
│  │  ┌────────────────────────────────────────────────────────────────┐│    │
│  │  │                    BLOCK EDITOR ENGINE                        ││    │
│  │  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       ││    │
│  │  │  │ TipTap/  │ │ Block    │ │ Drag &   │ │ AI       │       ││    │
│  │  │  │ ProseMrr │ │ Registry │ │ Drop     │ │ Commands │       ││    │
│  │  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘       ││    │
│  │  └────────────────────────────────────────────────────────────────┘│    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────┬──────────────────────────────────────────┘
                                   │
                          HTTP/WebSocket/SSE
                                   │
┌──────────────────────────────────┴──────────────────────────────────────────┐
│                              API GATEWAY                                     │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                     FASTAPI APPLICATION                             │    │
│  │                                                                     │    │
│  │  MIDDLEWARE:                                                        │    │
│  │  [CORS] → [Auth JWT] → [Rate Limit] → [Logging] → [Compression]  │    │
│  │                                                                     │    │
│  │  ROUTES:                                                            │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐             │    │
│  │  │ /auth    │ │ /decks   │ │/generate │ │ /export  │             │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘             │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐             │    │
│  │  │ /ai      │ │ /media   │ │ /share   │ │/analytics│             │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘             │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐                          │    │
│  │  │ /import  │ │/templates│ │ /ws      │                          │    │
│  │  └──────────┘ └──────────┘ └──────────┘                          │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────┬──────────────────────────────────────────┘
                                   │
         ┌─────────────────────────┼──────────────────────────┐
         ▼                         ▼                          ▼
┌─────────────────┐    ┌──────────────────┐    ┌──────────────────────┐
│   AI SERVICES   │    │  MEDIA SERVICES  │    │  DATA SERVICES       │
│                 │    │                  │    │                      │
│ ┌─────────────┐│    │ ┌──────────────┐ │    │ ┌──────────────────┐ │
│ │ Gemini API  ││    │ │ Image Gen    │ │    │ │ PostgreSQL       │ │
│ │ (Primary)   ││    │ │(DALL-E/SDXL) │ │    │ │ (Core data)      │ │
│ └─────────────┘│    │ └──────────────┘ │    │ └──────────────────┘ │
│ ┌─────────────┐│    │ ┌──────────────┐ │    │ ┌──────────────────┐ │
│ │ OpenAI GPT  ││    │ │ Unsplash API │ │    │ │ Redis            │ │
│ │ (Fallback)  ││    │ │ (Stock imgs) │ │    │ │ (Cache/Sessions) │ │
│ └─────────────┘│    │ └──────────────┘ │    │ └──────────────────┘ │
│ ┌─────────────┐│    │ ┌──────────────┐ │    │ ┌──────────────────┐ │
│ │ Claude      ││    │ │ S3/Cloudflare│ │    │ │ Celery/Bull      │ │
│ │ (Fallback)  ││    │ │ R2 (Storage) │ │    │ │ (Job Queue)      │ │
│ └─────────────┘│    │ └──────────────┘ │    │ └──────────────────┘ │
│ ┌─────────────┐│    │ ┌──────────────┐ │    │ ┌──────────────────┐ │
│ │ Perplexity  ││    │ │ Playwright   │ │    │ │ Liveblocks/Yjs   │ │
│ │ (Research)  ││    │ │ (Screenshots)│ │    │ │ (Real-time sync) │ │
│ └─────────────┘│    │ └──────────────┘ │    │ └──────────────────┘ │
└─────────────────┘    └──────────────────┘    └──────────────────────┘
4. Phase 1 — Foundation Overhaul (Weeks 1-4)
4.1 Frontend Architecture Rewrite
text

┌─────────────────────────────────────────────────────────────────────────────┐
│                PHASE 1: FOUNDATION — WHAT TO BUILD                         │
└─────────────────────────────────────────────────────────────────────────────┘

GOAL: Restructure the codebase, add TypeScript, auth, routing, and 
      state management before adding any new features.
4.1.1 Add TypeScript
Bash

# Install TypeScript
cd D:\DeckForge\frontend
npm install -D typescript @types/react @types/react-dom

# Rename files
# App.jsx → App.tsx
# main.jsx → main.tsx
# All components .jsx → .tsx
Core Type Definitions (src/types/index.ts):

TypeScript

// ═══════════════════════════════════════════════════════════════
// CORE DATA TYPES
// ═══════════════════════════════════════════════════════════════

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  plan: 'free' | 'pro' | 'team' | 'enterprise';
  created_at: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  default_theme: string;
  default_model: string;
  default_audience: string;
  keyboard_shortcuts: boolean;
  auto_save: boolean;
  language: string;
}

// ═══════════════════════════════════════════════════════════════
// DECK / PRESENTATION TYPES
// ═══════════════════════════════════════════════════════════════

export interface Deck {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  thumbnail_url?: string;
  theme: ThemeConfig;
  cards: Card[];
  metadata: DeckMetadata;
  sharing: SharingConfig;
  created_at: string;
  updated_at: string;
  version: number;
  is_deleted: boolean;
}

export interface DeckMetadata {
  topic: string;
  audience: string;
  style: string;
  model_used: string;
  generation_mode: 'ai' | 'manual' | 'import';
  word_count: number;
  estimated_duration_minutes: number;
  tags: string[];
}

export interface SharingConfig {
  is_public: boolean;
  share_id?: string;         // Short unique ID for share URL
  password?: string;
  allow_duplication: boolean;
  allow_comments: boolean;
  custom_domain?: string;
  seo_title?: string;
  seo_description?: string;
  og_image_url?: string;
}

// ═══════════════════════════════════════════════════════════════
// CARD TYPES (Cards = Slides in Gamma's terminology)
// ═══════════════════════════════════════════════════════════════

export interface Card {
  id: string;
  deck_id: string;
  order: number;              // Position in deck
  layout: CardLayout;
  background: BackgroundConfig;
  blocks: Block[];            // Content blocks within the card
  speaker_notes: string;
  transition: TransitionConfig;
  metadata: CardMetadata;
}

export type CardLayout = 
  | 'full'                    // Full width single column
  | 'two-column'             // 50/50 split
  | 'two-column-wide-left'   // 60/40 split
  | 'two-column-wide-right'  // 40/60 split
  | 'three-column'           // 33/33/33
  | 'hero-image-left'        // Image left, content right
  | 'hero-image-right'       // Content left, image right
  | 'hero-image-top'         // Image top, content bottom
  | 'hero-image-bottom'      // Content top, image bottom
  | 'hero-image-full'        // Full background image
  | 'blank';                 // No predefined layout

export interface BackgroundConfig {
  type: 'solid' | 'gradient' | 'image' | 'pattern' | 'video';
  value: string;              // Color, gradient CSS, image URL, pattern name
  opacity?: number;
  overlay?: string;           // Dark/light overlay for readability
}

export interface TransitionConfig {
  type: 'fade' | 'slide' | 'zoom' | 'flip' | 'none';
  duration: number;           // milliseconds
  direction?: 'left' | 'right' | 'up' | 'down';
}

export interface CardMetadata {
  ai_generated: boolean;
  last_ai_edit?: string;
  custom_css?: string;
  custom_html?: string;
}

// ═══════════════════════════════════════════════════════════════
// BLOCK TYPES (Content elements within a card)
// ═══════════════════════════════════════════════════════════════

export type BlockType = 
  | 'heading'
  | 'text'
  | 'bullet_list'
  | 'numbered_list'
  | 'image'
  | 'ai_image'
  | 'video'
  | 'embed'
  | 'chart'
  | 'table'
  | 'code'
  | 'quote'
  | 'callout'
  | 'divider'
  | 'spacer'
  | 'icon_grid'
  | 'stat_card'
  | 'timeline'
  | 'comparison'
  | 'button'
  | 'columns'
  | 'equation';

export interface Block {
  id: string;
  type: BlockType;
  content: BlockContent;
  style: BlockStyle;
  order: number;
  column?: number;            // For multi-column layouts
}

export interface BlockStyle {
  alignment: 'left' | 'center' | 'right';
  padding?: string;
  margin?: string;
  max_width?: string;
  custom_class?: string;
  animation?: AnimationConfig;
}

export interface AnimationConfig {
  type: 'fade-in' | 'slide-up' | 'slide-left' | 'zoom-in' | 'bounce' | 'none';
  delay: number;
  duration: number;
  stagger?: number;           // For list items
}

// Block content types (discriminated union)
export type BlockContent = 
  | HeadingContent
  | TextContent
  | ListContent
  | ImageContent
  | VideoContent
  | EmbedContent
  | ChartContent
  | TableContent
  | CodeContent
  | QuoteContent
  | CalloutContent
  | StatContent
  | TimelineContent
  | ComparisonContent
  | ColumnsContent
  | EquationContent
  | DividerContent
  | ButtonContent;

export interface HeadingContent {
  type: 'heading';
  level: 1 | 2 | 3 | 4;
  text: string;
  subtitle?: string;
}

export interface TextContent {
  type: 'text';
  html: string;               // Rich text as HTML
}

export interface ListContent {
  type: 'bullet_list' | 'numbered_list';
  items: Array<{
    text: string;
    icon?: string;
    sub_items?: string[];
  }>;
}

export interface ImageContent {
  type: 'image' | 'ai_image';
  url: string;
  alt: string;
  caption?: string;
  fit: 'cover' | 'contain' | 'fill';
  border_radius?: string;
  ai_prompt?: string;         // For AI-generated images
}

export interface ChartContent {
  type: 'chart';
  chart_type: 'bar' | 'line' | 'pie' | 'donut' | 'area' | 'radar';
  data: {
    labels: string[];
    datasets: Array<{
      label: string;
      values: number[];
      color?: string;
    }>;
  };
  options: {
    show_legend: boolean;
    show_grid: boolean;
    show_values: boolean;
    title?: string;
  };
}

export interface TableContent {
  type: 'table';
  headers: string[];
  rows: string[][];
  striped: boolean;
  bordered: boolean;
  highlight_header: boolean;
}

export interface StatContent {
  type: 'stat_card';
  stats: Array<{
    value: string;
    label: string;
    icon?: string;
    change?: string;          // "+15%" or "-3%"
    change_type?: 'positive' | 'negative' | 'neutral';
  }>;
}

export interface TimelineContent {
  type: 'timeline';
  items: Array<{
    date: string;
    title: string;
    description: string;
    icon?: string;
  }>;
  orientation: 'horizontal' | 'vertical';
}

export interface ComparisonContent {
  type: 'comparison';
  columns: Array<{
    title: string;
    subtitle?: string;
    items: string[];
    highlighted?: boolean;
    price?: string;
  }>;
}

export interface EmbedContent {
  type: 'embed';
  url: string;
  embed_type: 'youtube' | 'vimeo' | 'figma' | 'loom' | 'twitter' 
              | 'codepen' | 'google_maps' | 'airtable' | 'notion' | 'generic';
  aspect_ratio?: string;
}

export interface ColumnsContent {
  type: 'columns';
  columns: Array<{
    width: string;            // "50%" or "1fr"
    blocks: Block[];
  }>;
}

export interface EquationContent {
  type: 'equation';
  latex: string;
  display_mode: boolean;
}

export interface CodeContent {
  type: 'code';
  language: string;
  code: string;
  show_line_numbers: boolean;
  highlight_lines?: number[];
}

export interface QuoteContent {
  type: 'quote';
  text: string;
  attribution?: string;
  style: 'simple' | 'large' | 'bordered';
}

export interface CalloutContent {
  type: 'callout';
  variant: 'info' | 'warning' | 'success' | 'error' | 'tip';
  title?: string;
  text: string;
  icon?: string;
}

export interface DividerContent {
  type: 'divider';
  style: 'solid' | 'dashed' | 'dotted' | 'gradient';
}

export interface ButtonContent {
  type: 'button';
  text: string;
  url: string;
  variant: 'primary' | 'secondary' | 'outline' | 'ghost';
  size: 'sm' | 'md' | 'lg';
}

// ═══════════════════════════════════════════════════════════════
// THEME TYPES
// ═══════════════════════════════════════════════════════════════

export interface ThemeConfig {
  id: string;
  name: string;
  
  // Color palette
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text_primary: string;
    text_secondary: string;
    text_muted: string;
    border: string;
    success: string;
    warning: string;
    error: string;
  };
  
  // Typography
  fonts: {
    heading: string;          // Google Font name
    body: string;
    mono: string;
  };
  
  // Card styling
  card: {
    background: string;
    border_radius: string;
    shadow: string;
    padding: string;
  };
  
  // Preset gradients
  gradients: string[];
  
  // Dark or light mode
  mode: 'dark' | 'light';
}

// ═══════════════════════════════════════════════════════════════
// AI TYPES
// ═══════════════════════════════════════════════════════════════

export interface OutlineItem {
  id: string;
  title: string;
  description: string;
  suggested_layout: CardLayout;
  suggested_blocks: BlockType[];
  order: number;
  enabled: boolean;           // User can toggle
}

export interface GenerationConfig {
  topic: string;
  context?: string;
  num_cards: number;
  audience: string;
  style: string;
  tone: string;
  model: string;
  language: string;
  include_images: boolean;
  include_charts: boolean;
  include_speaker_notes: boolean;
  brand_colors?: string[];
  reference_urls?: string[];
}

export interface GenerationProgress {
  status: 'outline' | 'generating' | 'images' | 'complete' | 'error';
  current_card: number;
  total_cards: number;
  message: string;
  cards_completed: Card[];
}

// ═══════════════════════════════════════════════════════════════
// COLLABORATION TYPES
// ═══════════════════════════════════════════════════════════════

export interface Collaborator {
  user_id: string;
  name: string;
  avatar_url: string;
  role: 'owner' | 'editor' | 'viewer';
  cursor_position?: {
    card_id: string;
    block_id: string;
  };
  online: boolean;
}

export interface Comment {
  id: string;
  user_id: string;
  card_id: string;
  block_id?: string;
  text: string;
  resolved: boolean;
  created_at: string;
  replies: Comment[];
}

// ═══════════════════════════════════════════════════════════════
// ANALYTICS TYPES
// ═══════════════════════════════════════════════════════════════

export interface DeckAnalytics {
  deck_id: string;
  total_views: number;
  unique_viewers: number;
  avg_time_seconds: number;
  card_analytics: CardAnalytics[];
  viewer_locations: { country: string; count: number }[];
  view_history: { date: string; views: number }[];
  referrers: { source: string; count: number }[];
}

export interface CardAnalytics {
  card_id: string;
  card_order: number;
  views: number;
  avg_time_seconds: number;
  drop_off_rate: number;      // % of viewers who stopped here
}
4.1.2 State Management (Zustand)
TypeScript

// src/stores/deckStore.ts
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { Deck, Card, Block, ThemeConfig, OutlineItem } from '../types';

interface DeckState {
  // ── Current Deck ──────────────────────────────────
  deck: Deck | null;
  activeCardId: string | null;
  activeBlockId: string | null;
  selectedBlockIds: string[];
  
  // ── Generation ────────────────────────────────────
  outline: OutlineItem[];
  generationProgress: GenerationProgress | null;
  isGenerating: boolean;
  
  // ── History ───────────────────────────────────────
  undoStack: Deck[];
  redoStack: Deck[];
  
  // ── Actions ───────────────────────────────────────
  // Deck operations
  setDeck: (deck: Deck) => void;
  updateDeckTitle: (title: string) => void;
  updateTheme: (theme: ThemeConfig) => void;
  
  // Card operations
  setActiveCard: (cardId: string) => void;
  addCard: (card: Card, afterCardId?: string) => void;
  updateCard: (cardId: string, updates: Partial<Card>) => void;
  deleteCard: (cardId: string) => void;
  reorderCards: (fromIndex: number, toIndex: number) => void;
  duplicateCard: (cardId: string) => void;
  
  // Block operations
  setActiveBlock: (blockId: string | null) => void;
  addBlock: (cardId: string, block: Block, afterBlockId?: string) => void;
  updateBlock: (cardId: string, blockId: string, updates: Partial<Block>) => void;
  deleteBlock: (cardId: string, blockId: string) => void;
  reorderBlocks: (cardId: string, fromIndex: number, toIndex: number) => void;
  moveBlockToCard: (blockId: string, fromCardId: string, toCardId: string) => void;
  
  // Outline operations
  setOutline: (outline: OutlineItem[]) => void;
  updateOutlineItem: (id: string, updates: Partial<OutlineItem>) => void;
  reorderOutline: (fromIndex: number, toIndex: number) => void;
  
  // History
  undo: () => void;
  redo: () => void;
  saveSnapshot: () => void;
  
  // Generation
  setGenerationProgress: (progress: GenerationProgress | null) => void;
  appendGeneratedCard: (card: Card) => void;
}

export const useDeckStore = create<DeckState>()(
  devtools(
    persist(
      immer((set, get) => ({
        deck: null,
        activeCardId: null,
        activeBlockId: null,
        selectedBlockIds: [],
        outline: [],
        generationProgress: null,
        isGenerating: false,
        undoStack: [],
        redoStack: [],

        setDeck: (deck) => set((state) => {
          state.deck = deck;
          state.activeCardId = deck.cards[0]?.id || null;
          state.undoStack = [];
          state.redoStack = [];
        }),

        updateDeckTitle: (title) => set((state) => {
          if (state.deck) {
            state.deck.title = title;
            state.deck.updated_at = new Date().toISOString();
          }
        }),

        addCard: (card, afterCardId) => set((state) => {
          if (!state.deck) return;
          get().saveSnapshot();
          
          const insertIndex = afterCardId 
            ? state.deck.cards.findIndex(c => c.id === afterCardId) + 1
            : state.deck.cards.length;
          
          state.deck.cards.splice(insertIndex, 0, card);
          
          // Reindex order
          state.deck.cards.forEach((c, i) => { c.order = i; });
          state.activeCardId = card.id;
        }),

        deleteCard: (cardId) => set((state) => {
          if (!state.deck || state.deck.cards.length <= 1) return;
          get().saveSnapshot();
          
          const index = state.deck.cards.findIndex(c => c.id === cardId);
          state.deck.cards.splice(index, 1);
          state.deck.cards.forEach((c, i) => { c.order = i; });
          
          if (state.activeCardId === cardId) {
            state.activeCardId = state.deck.cards[Math.min(index, state.deck.cards.length - 1)]?.id || null;
          }
        }),

        reorderCards: (fromIndex, toIndex) => set((state) => {
          if (!state.deck) return;
          get().saveSnapshot();
          
          const [moved] = state.deck.cards.splice(fromIndex, 1);
          state.deck.cards.splice(toIndex, 0, moved);
          state.deck.cards.forEach((c, i) => { c.order = i; });
        }),

        addBlock: (cardId, block, afterBlockId) => set((state) => {
          if (!state.deck) return;
          const card = state.deck.cards.find(c => c.id === cardId);
          if (!card) return;
          get().saveSnapshot();
          
          const insertIndex = afterBlockId
            ? card.blocks.findIndex(b => b.id === afterBlockId) + 1
            : card.blocks.length;
          
          card.blocks.splice(insertIndex, 0, block);
          card.blocks.forEach((b, i) => { b.order = i; });
          state.activeBlockId = block.id;
        }),

        updateBlock: (cardId, blockId, updates) => set((state) => {
          if (!state.deck) return;
          const card = state.deck.cards.find(c => c.id === cardId);
          if (!card) return;
          
          const block = card.blocks.find(b => b.id === blockId);
          if (!block) return;
          
          Object.assign(block, updates);
        }),

        saveSnapshot: () => set((state) => {
          if (!state.deck) return;
          state.undoStack.push(JSON.parse(JSON.stringify(state.deck)));
          if (state.undoStack.length > 50) state.undoStack.shift();
          state.redoStack = [];
        }),

        undo: () => set((state) => {
          if (state.undoStack.length === 0 || !state.deck) return;
          state.redoStack.push(JSON.parse(JSON.stringify(state.deck)));
          state.deck = state.undoStack.pop()!;
        }),

        redo: () => set((state) => {
          if (state.redoStack.length === 0) return;
          state.undoStack.push(JSON.parse(JSON.stringify(state.deck!)));
          state.deck = state.redoStack.pop()!;
        }),

        appendGeneratedCard: (card) => set((state) => {
          if (!state.deck) return;
          state.deck.cards.push(card);
        }),

        // ... remaining implementations
      })),
      { name: 'deckforge-deck' }
    )
  )
);


// src/stores/authStore.ts
interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      
      login: async (email, password) => {
        set({ isLoading: true });
        const response = await api.post('/auth/login', { email, password });
        set({ 
          user: response.data.user, 
          token: response.data.access_token,
          isLoading: false 
        });
      },
      
      loginWithGoogle: async () => {
        // OAuth flow
        window.location.href = `${API_BASE}/auth/google`;
      },
      
      logout: () => {
        set({ user: null, token: null });
        localStorage.removeItem('deckforge-auth');
      },
    }),
    { name: 'deckforge-auth' }
  )
);


// src/stores/uiStore.ts
interface UIState {
  // Panels
  sidebarOpen: boolean;
  aiPanelOpen: boolean;
  notesPanelOpen: boolean;
  commentsPanelOpen: boolean;
  
  // Modals
  activeModal: string | null;     // 'generate' | 'export' | 'share' | 'theme' | null
  
  // Presentation
  isPresentMode: boolean;
  presentSlideIndex: number;
  
  // Editor
  editorTheme: string;
  showBlockMenu: boolean;
  blockMenuPosition: { x: number; y: number } | null;
  
  // Toast
  toasts: Toast[];
  
  // Actions
  toggleSidebar: () => void;
  toggleAIPanel: () => void;
  openModal: (modal: string) => void;
  closeModal: () => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  enterPresentMode: () => void;
  exitPresentMode: () => void;
}
4.1.3 Routing
TypeScript

// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/view/:shareId" element={<PublicViewerPage />} />
        
        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/deck/:deckId" element={<EditorPage />} />
          <Route path="/deck/:deckId/present" element={<PresentationPage />} />
          <Route path="/deck/:deckId/analytics" element={<AnalyticsPage />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        
        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
4.1.4 Backend Auth System
Python

# backend/app/services/auth_service.py

from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session
import httpx

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

SECRET_KEY = os.getenv("JWT_SECRET_KEY")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

class AuthService:
    def __init__(self, db: Session):
        self.db = db
    
    async def register(self, email: str, password: str, name: str) -> dict:
        # Check if user exists
        existing = self.db.query(User).filter(User.email == email).first()
        if existing:
            raise HTTPException(400, "Email already registered")
        
        # Hash password
        hashed = pwd_context.hash(password)
        
        # Create user
        user = User(
            id=str(uuid4()),
            email=email,
            name=name,
            password_hash=hashed,
            plan='free',
            created_at=datetime.utcnow()
        )
        self.db.add(user)
        self.db.commit()
        
        # Generate token
        token = self._create_token(user.id)
        
        return {
            "user": user.to_dict(),
            "access_token": token,
            "token_type": "bearer"
        }
    
    async def login(self, email: str, password: str) -> dict:
        user = self.db.query(User).filter(User.email == email).first()
        if not user or not pwd_context.verify(password, user.password_hash):
            raise HTTPException(401, "Invalid credentials")
        
        token = self._create_token(user.id)
        return {
            "user": user.to_dict(),
            "access_token": token,
            "token_type": "bearer"
        }
    
    async def google_oauth(self, code: str) -> dict:
        # Exchange code for token
        async with httpx.AsyncClient() as client:
            token_response = await client.post(
                "https://oauth2.googleapis.com/token",
                data={
                    "code": code,
                    "client_id": os.getenv("GOOGLE_CLIENT_ID"),
                    "client_secret": os.getenv("GOOGLE_CLIENT_SECRET"),
                    "redirect_uri": os.getenv("GOOGLE_REDIRECT_URI"),
                    "grant_type": "authorization_code",
                }
            )
            google_token = token_response.json()
        
        # Get user info
        async with httpx.AsyncClient() as client:
            user_info = await client.get(
                "https://www.googleapis.com/oauth2/v2/userinfo",
                headers={"Authorization": f"Bearer {google_token['access_token']}"}
            )
            google_user = user_info.json()
        
        # Find or create user
        user = self.db.query(User).filter(User.email == google_user['email']).first()
        if not user:
            user = User(
                id=str(uuid4()),
                email=google_user['email'],
                name=google_user.get('name', ''),
                avatar_url=google_user.get('picture', ''),
                plan='free',
                auth_provider='google',
                created_at=datetime.utcnow()
            )
            self.db.add(user)
            self.db.commit()
        
        token = self._create_token(user.id)
        return {"user": user.to_dict(), "access_token": token}
    
    def _create_token(self, user_id: str) -> str:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        payload = {
            "sub": user_id,
            "exp": expire,
            "iat": datetime.utcnow()
        }
        return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
5. Phase 2 — AI Generation Pipeline (Weeks 5-10)
This is the heart of DeckForge. This is what makes Gamma special.

5.1 The Three-Stage Generation Process
text

┌─────────────────────────────────────────────────────────────────────────────┐
│           GAMMA-STYLE THREE-STAGE GENERATION PIPELINE                      │
└─────────────────────────────────────────────────────────────────────────────┘

STAGE 1: OUTLINE GENERATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

User Input: Topic + Context + Config
       │
       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ AI OUTLINE GENERATOR                                                       │
│                                                                             │
│ System Prompt:                                                              │
│ "You are a presentation strategist. Given a topic, create a structured    │
│  outline for a presentation. Each card should have a clear purpose         │
│  and flow logically from the previous one."                                │
│                                                                             │
│ User Prompt:                                                                │
│ "Create an outline for a {num_cards}-card presentation about:              │
│  Topic: {topic}                                                            │
│  Context: {context}                                                        │
│  Audience: {audience}                                                      │
│  Tone: {tone}                                                              │
│                                                                             │
│  For each card, provide:                                                   │
│  1. title (max 60 chars)                                                   │
│  2. description (what this card should convey, 1-2 sentences)             │
│  3. suggested_layout (from: full, two-column, hero-image-right, etc.)    │
│  4. suggested_content_types (from: heading, text, bullet_list, chart,    │
│     stat_card, image, timeline, quote, comparison)                        │
│  5. key_points (3-5 bullet points of actual content for this card)       │
│                                                                             │
│  IMPORTANT:                                                                │
│  - First card should be a compelling title/hook                            │
│  - Include data/statistics where relevant                                  │
│  - Last card should be a call to action or summary                        │
│  - Vary layouts for visual interest                                       │
│  - Don't repeat layouts consecutively                                     │
│                                                                             │
│  Output as JSON array."                                                    │
└─────────────────────────────────────────────────────────────────────────────┘
       │
       ▼
Response: Editable outline (user can modify before proceeding)
       │
       ▼

STAGE 2: CARD-BY-CARD CONTENT GENERATION (Streaming)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

For each card in the outline (sequentially or in parallel batches):
       │
       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ AI CARD CONTENT GENERATOR                                                  │
│                                                                             │
│ System Prompt:                                                              │
│ "You are a presentation content creator and designer. Generate rich,      │
│  professional content for a single presentation card.                     │
│                                                                             │
│  You must output a JSON object with the 'blocks' array.                   │
│  Each block represents a content element on the card.                     │
│                                                                             │
│  Available block types and their JSON schemas:                             │
│                                                                             │
│  { type: 'heading', content: { level: 1|2|3, text: '...',              │
│    subtitle: '...' } }                                                     │
│                                                                             │
│  { type: 'text', content: { html: '<p>Rich text...</p>' } }             │
│                                                                             │
│  { type: 'bullet_list', content: { items: [                              │
│    { text: '...', icon: 'optional-lucide-icon-name' }                    │
│  ] } }                                                                     │
│                                                                             │
│  { type: 'image', content: { search_query: 'descriptive query for       │
│    stock image', alt: '...', caption: '...' } }                          │
│                                                                             │
│  { type: 'chart', content: { chart_type: 'bar'|'line'|'pie',           │
│    data: { labels: [...], datasets: [{ label: '...', values: [...] }]   │
│  }, options: { title: '...', show_legend: true } } }                     │
│                                                                             │
│  { type: 'stat_card', content: { stats: [                                │
│    { value: '95%', label: 'Accuracy', icon: 'target',                   │
│      change: '+12%', change_type: 'positive' }                           │
│  ] } }                                                                     │
│                                                                             │
│  { type: 'quote', content: { text: '...', attribution: '...' } }       │
│                                                                             │
│  { type: 'callout', content: { variant: 'info', title: '...',          │
│    text: '...' } }                                                         │
│                                                                             │
│  { type: 'table', content: { headers: [...], rows: [[...], ...] } }    │
│                                                                             │
│  { type: 'timeline', content: { items: [                                 │
│    { date: '2025', title: '...', description: '...' }                   │
│  ] } }                                                                     │
│                                                                             │
│  { type: 'comparison', content: { columns: [                             │
│    { title: '...', items: ['...'], highlighted: false }                  │
│  ] } }                                                                     │
│                                                                             │
│  Rules:                                                                    │
│  1. Use 2-5 blocks per card                                              │
│  2. Always start with a heading block                                     │
│  3. Use real, plausible data for charts and stats                        │
│  4. Keep text concise — presentations are visual                         │
│  5. Include image search queries that would find relevant stock photos  │
│  6. Match the layout suggested in the outline                            │
│  7. Generate speaker notes for the presenter"                            │
│                                                                             │
│ User Prompt (per card):                                                    │
│ "Generate content for card {index+1}/{total}:                            │
│  Title: {outline_item.title}                                              │
│  Description: {outline_item.description}                                  │
│  Layout: {outline_item.suggested_layout}                                 │
│  Key points to cover: {outline_item.key_points}                         │
│                                                                             │
│  Previous card context: {previous_card_summary}                          │
│  Next card preview: {next_card_title}                                    │
│  Theme colors: primary={theme.primary}, accent={theme.accent}           │
│  Audience: {audience}                                                     │
│  Tone: {tone}"                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
       │
       ▼
STREAMED via SSE (Server-Sent Events):
  - Each card sent as soon as generated
  - Frontend displays cards progressively
  - User sees presentation building in real-time
       │
       ▼

STAGE 3: MEDIA ENRICHMENT (Parallel)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

After cards are generated, process media blocks in parallel:
       │
       ├─► Image blocks: 
       │   search_query → Unsplash API → Get URL → Update block
       │   OR
       │   search_query → AI Image Generation (DALL-E/SDXL) → Upload to S3
       │
       ├─► Chart blocks:
       │   Validate data → Pre-render chart config
       │
       └─► Embed blocks:
           Validate URLs → Fetch oEmbed data → Get thumbnails
5.2 Backend Implementation
Python

# backend/app/services/generation_pipeline.py

import asyncio
import json
from typing import AsyncGenerator
from uuid import uuid4

class GenerationPipeline:
    """
    Three-stage generation pipeline matching Gamma's approach.
    """
    
    def __init__(self, ai_service, image_service, db):
        self.ai = ai_service
        self.images = image_service
        self.db = db
    
    # ─── STAGE 1: OUTLINE ──────────────────────────────────────────
    
    async def generate_outline(self, config: GenerationConfig) -> list[OutlineItem]:
        """Generate editable outline from topic."""
        
        system_prompt = self._build_outline_system_prompt()
        user_prompt = self._build_outline_user_prompt(config)
        
        response = await self.ai.generate(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            model=config.model,
            temperature=0.7,
            response_format="json"
        )
        
        outline_data = json.loads(response)
        
        outline_items = []
        for i, item in enumerate(outline_data):
            outline_items.append(OutlineItem(
                id=str(uuid4()),
                title=item['title'],
                description=item['description'],
                suggested_layout=item.get('suggested_layout', 'full'),
                suggested_blocks=item.get('suggested_content_types', ['heading', 'text']),
                key_points=item.get('key_points', []),
                order=i,
                enabled=True
            ))
        
        return outline_items
    
    # ─── STAGE 2: CARD GENERATION (Streaming) ─────────────────────
    
    async def generate_cards_stream(
        self, 
        outline: list[OutlineItem],
        theme: ThemeConfig,
        config: GenerationConfig
    ) -> AsyncGenerator[dict, None]:
        """
        Generate cards one by one, yielding each as completed.
        This powers the SSE endpoint for progressive loading.
        """
        
        enabled_items = [item for item in outline if item.enabled]
        total = len(enabled_items)
        generated_cards = []
        
        for i, item in enumerate(enabled_items):
            # Yield progress update
            yield {
                "type": "progress",
                "data": {
                    "status": "generating",
                    "current_card": i + 1,
                    "total_cards": total,
                    "message": f"Creating: {item.title}"
                }
            }
            
            try:
                # Generate card content
                card = await self._generate_single_card(
                    item=item,
                    index=i,
                    total=total,
                    previous_cards=generated_cards,
                    theme=theme,
                    config=config
                )
                
                generated_cards.append(card)
                
                # Yield completed card
                yield {
                    "type": "card",
                    "data": card.to_dict()
                }
                
            except Exception as e:
                yield {
                    "type": "error",
                    "data": {
                        "card_index": i,
                        "message": str(e)
                    }
                }
        
        # Stage 3: Enrich media
        yield {
            "type": "progress",
            "data": {
                "status": "images",
                "message": "Finding images..."
            }
        }
        
        enriched_cards = await self._enrich_media(generated_cards, config)
        
        yield {
            "type": "complete",
            "data": {
                "cards": [c.to_dict() for c in enriched_cards]
            }
        }
    
    async def _generate_single_card(
        self, item, index, total, previous_cards, theme, config
    ) -> Card:
        """Generate content for a single card."""
        
        # Build context from previous cards
        prev_context = ""
        if previous_cards:
            last = previous_cards[-1]
            prev_context = f"Previous card was about: {last.blocks[0].content.get('text', '')}"
        
        system_prompt = self._build_card_system_prompt(theme)
        user_prompt = self._build_card_user_prompt(
            item=item,
            index=index,
            total=total,
            prev_context=prev_context,
            config=config
        )
        
        response = await self.ai.generate(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            model=config.model,
            temperature=0.6,
            response_format="json"
        )
        
        card_data = json.loads(response)
        
        # Parse blocks
        blocks = []
        for j, block_data in enumerate(card_data.get('blocks', [])):
            blocks.append(Block(
                id=str(uuid4()),
                type=block_data['type'],
                content=block_data['content'],
                style=block_data.get('style', {}),
                order=j
            ))
        
        card = Card(
            id=str(uuid4()),
            order=index,
            layout=item.suggested_layout,
            background=self._get_card_background(index, theme),
            blocks=blocks,
            speaker_notes=card_data.get('speaker_notes', ''),
            transition={'type': 'fade', 'duration': 300},
            metadata={'ai_generated': True}
        )
        
        return card
    
    # ─── STAGE 3: MEDIA ENRICHMENT ────────────────────────────────
    
    async def _enrich_media(self, cards: list[Card], config: GenerationConfig) -> list[Card]:
        """Find/generate images for all image blocks in parallel."""
        
        tasks = []
        for card in cards:
            for block in card.blocks:
                if block.type == 'image' and 'search_query' in block.content:
                    tasks.append(self._enrich_image_block(block, config))
        
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)
        
        return cards
    
    async def _enrich_image_block(self, block: Block, config: GenerationConfig):
        """Find stock image or generate AI image for a block."""
        
        query = block.content.get('search_query', '')
        
        if config.include_images:
            # Try Unsplash first (free, fast)
            try:
                image_url = await self.images.search_unsplash(query)
                if image_url:
                    block.content['url'] = image_url
                    block.content['source'] = 'unsplash'
                    return
            except Exception:
                pass
            
            # Fallback to AI generation
            try:
                image_url = await self.images.generate_image(
                    prompt=f"Professional presentation image: {query}. "
                           f"Clean, modern, minimal style. No text.",
                    style="presentation"
                )
                block.content['url'] = image_url
                block.content['source'] = 'ai_generated'
            except Exception:
                # Use placeholder
                block.content['url'] = f"https://placehold.co/800x600/1a1a2e/ffffff?text={query[:20]}"
                block.content['source'] = 'placeholder'
    
    # ─── PROMPT BUILDERS ──────────────────────────────────────────
    
    def _build_outline_system_prompt(self) -> str:
        return """You are a world-class presentation strategist who has designed 
presentations for TED Talks, Fortune 500 companies, and Silicon Valley startups.

Your job is to create a compelling narrative structure for a presentation. 
Think about:
1. Hook — grab attention in the first card
2. Context — why this matters
3. Evidence — data, examples, case studies
4. Insights — what the audience should learn
5. Action — what the audience should do next

Vary card layouts for visual interest. Don't use the same layout twice in a row.

Output ONLY valid JSON — no markdown, no code blocks, no explanation."""

    def _build_outline_user_prompt(self, config: GenerationConfig) -> str:
        return f"""Create an outline for a {config.num_cards}-card presentation.

Topic: {config.topic}
Additional Context: {config.context or 'None provided'}
Target Audience: {config.audience}
Tone: {config.tone}
Style: {config.style}

Output a JSON array where each element has:
{{
  "title": "Card title (max 60 chars)",
  "description": "What this card should convey (1-2 sentences)",
  "suggested_layout": "full|two-column|two-column-wide-left|hero-image-right|hero-image-left|hero-image-full",
  "suggested_content_types": ["heading", "text", "bullet_list", "chart", "stat_card", "image", "timeline", "quote", "comparison", "callout", "table"],
  "key_points": ["point 1", "point 2", "point 3"]
}}

Rules:
- First card: compelling title with hook or startling statistic
- Last card: clear call to action or memorable takeaway
- Middle cards: alternate between data-heavy and visual cards
- Include at least one card with statistics/data
- Include at least one card with a visual element (image/chart)
- Don't use the same layout more than twice"""

    def _build_card_system_prompt(self, theme: ThemeConfig) -> str:
        return f"""You are a presentation content creator. Generate rich, professional 
content for a single presentation card.

You MUST output a JSON object with this structure:
{{
  "blocks": [
    {{ "type": "block_type", "content": {{...}}, "style": {{...}} }}
  ],
  "speaker_notes": "Notes for the presenter..."
}}

Theme context:
- Primary color: {theme.colors['primary']}
- Style: Modern, clean, professional
- Font: {theme.fonts['heading']}

Content guidelines:
1. Use 2-5 blocks per card (less is more)
2. Always start with a heading
3. Use REAL, plausible statistics and data
4. Keep text concise — max 30 words per text block
5. For images, provide a descriptive 'search_query' field
6. For charts, provide realistic data
7. Make speaker notes detailed (3-5 sentences)

Output ONLY valid JSON."""

    def _build_card_user_prompt(self, item, index, total, prev_context, config):
        return f"""Generate content for card {index + 1} of {total}.

Card Title: {item.title}
Card Purpose: {item.description}
Suggested Layout: {item.suggested_layout}
Suggested Content Types: {', '.join(item.suggested_blocks)}
Key Points to Cover:
{chr(10).join(f'  - {p}' for p in item.key_points)}

Context:
- {prev_context or 'This is the first card'}
- Audience: {config.audience}
- Tone: {config.tone}

{"Include a relevant chart with realistic data." if 'chart' in item.suggested_blocks else ""}
{"Include a search query for a relevant stock image." if 'image' in item.suggested_blocks else ""}
{"Include 3-4 statistics with values." if 'stat_card' in item.suggested_blocks else ""}"""
5.3 SSE Streaming Endpoint
Python

# backend/app/api/routes/generate.py

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
import json

router = APIRouter()

@router.post("/api/generate/outline")
async def generate_outline(
    request: OutlineRequest,
    user: User = Depends(get_current_user),
    pipeline: GenerationPipeline = Depends(get_pipeline)
):
    """Stage 1: Generate editable outline."""
    outline = await pipeline.generate_outline(request.config)
    return {"outline": [item.to_dict() for item in outline]}


@router.post("/api/generate/cards")
async def generate_cards(
    request: CardsRequest,
    user: User = Depends(get_current_user),
    pipeline: GenerationPipeline = Depends(get_pipeline)
):
    """Stage 2+3: Generate cards with streaming via SSE."""
    
    async def event_generator():
        async for event in pipeline.generate_cards_stream(
            outline=request.outline,
            theme=request.theme,
            config=request.config
        ):
            yield f"data: {json.dumps(event)}\n\n"
    
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )
5.4 Frontend SSE Consumer
TypeScript

// src/services/generation.ts

export async function generatePresentation(
  config: GenerationConfig,
  theme: ThemeConfig,
  outline: OutlineItem[],
  callbacks: {
    onProgress: (progress: GenerationProgress) => void;
    onCardGenerated: (card: Card) => void;
    onComplete: (cards: Card[]) => void;
    onError: (error: string) => void;
  }
) {
  const token = useAuthStore.getState().token;
  
  const response = await fetch(`${API_BASE}/api/generate/cards`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ outline, theme, config }),
  });

  if (!response.ok) {
    throw new Error(`Generation failed: ${response.statusText}`);
  }

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    
    // Parse SSE events
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const event = JSON.parse(line.slice(6));
          
          switch (event.type) {
            case 'progress':
              callbacks.onProgress(event.data);
              break;
            case 'card':
              callbacks.onCardGenerated(event.data);
              break;
            case 'complete':
              callbacks.onComplete(event.data.cards);
              break;
            case 'error':
              callbacks.onError(event.data.message);
              break;
          }
        } catch (e) {
          console.error('Failed to parse SSE event:', e);
        }
      }
    }
  }
}
6. Phase 3 — The Editor Experience (Weeks 8-16)
This is the most complex phase. Building a block-based editor like Gamma's.

6.1 Block Editor Architecture
text

┌─────────────────────────────────────────────────────────────────────────────┐
│                    BLOCK EDITOR ARCHITECTURE                                │
│                                                                             │
│  Built on TipTap (ProseMirror) + Custom Block Extensions                  │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    EDITOR TOOLBAR                                   │   │
│  │  [← →] [B I U S] [H1 H2 H3] [Link] [Color]                      │   │
│  │  [Align ←↔→] [List • #] [Quote] [Code]                           │   │
│  │  [Insert ▼] [AI ✨] [Theme 🎨] [Export ↗] [Present ▶]           │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────┐ ┌─────────────────────────────────────────────────────────┐   │
│  │  CARD   │ │                  ACTIVE CARD                            │   │
│  │  NAV    │ │                                                         │   │
│  │         │ │  ┌───────────────────────────────────────────────────┐ │   │
│  │ ┌─────┐ │ │  │ BLOCK: heading                                   │ │   │
│  │ │ 1 ● │ │ │  │ ┌─────────────────────────────────────────────┐ │ │   │
│  │ └─────┘ │ │  │ │ The Future of Quantum Computing|            │ │ │   │
│  │ ┌─────┐ │ │  │ └─────────────────────────────────────────────┘ │ │   │
│  │ │ 2   │ │ │  │ [Drag handle ⋮⋮] [+ Add below] [⚙ Settings]  │ │   │
│  │ └─────┘ │ │  └───────────────────────────────────────────────────┘ │   │
│  │ ┌─────┐ │ │                                                         │   │
│  │ │ 3   │ │ │  ┌───────────────────────────────────────────────────┐ │   │
│  │ └─────┘ │ │  │ BLOCK: text                                      │ │   │
│  │ ┌─────┐ │ │  │ ┌─────────────────────────────────────────────┐ │ │   │
│  │ │ 4   │ │ │  │ │ By 2030, the quantum computing market will  │ │ │   │
│  │ └─────┘ │ │  │ │ reach $65 billion, transforming industries  │ │ │   │
│  │ ┌─────┐ │ │  │ │ from drug discovery to cryptography.        │ │ │   │
│  │ │ 5   │ │ │  │ └─────────────────────────────────────────────┘ │ │   │
│  │ └─────┘ │ │  └───────────────────────────────────────────────────┘ │   │
│  │         │ │                                                         │   │
│  │ ┌─────┐ │ │  ┌───────────────────────────────────────────────────┐ │   │
│  │ │ 6   │ │ │  │ BLOCK: image                                     │ │   │
│  │ └─────┘ │ │  │ ┌─────────────────────────────────────────────┐ │ │   │
│  │ ┌─────┐ │ │  │ │     ┌──────────────────────────────┐       │ │ │   │
│  │ │ 7   │ │ │  │ │     │    [Quantum Computer Image]  │       │ │ │   │
│  │ └─────┘ │ │  │ │     │    📸 Click to replace       │       │ │ │   │
│  │ ┌─────┐ │ │  │ │     └──────────────────────────────┘       │ │ │   │
│  │ │ 8   │ │ │  │ └─────────────────────────────────────────────┘ │ │   │
│  │ └─────┘ │ │  └───────────────────────────────────────────────────┘ │   │
│  │         │ │                                                         │   │
│  │ [+Add]  │ │  ┌───────────────────────────────────────────────────┐ │   │
│  │         │ │  │ + Add block  (or type "/" for menu)               │ │   │
│  └─────────┘ │  └───────────────────────────────────────────────────┘ │   │
│              │                                                         │   │
│              └─────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  AI PANEL (Right sidebar, toggleable)                              │   │
│  │                                                                     │   │
│  │  ✨ AI Assistant                                                    │   │
│  │                                                                     │   │
│  │  Context: Editing Card 1 - "Title"                                 │   │
│  │                                                                     │   │
│  │  Quick Actions:                                                     │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐                          │   │
│  │  │ Rewrite  │ │ Shorten  │ │ Expand   │                          │   │
│  │  └──────────┘ └──────────┘ └──────────┘                          │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐                          │   │
│  │  │Add Chart │ │Add Image │ │Translate │                          │   │
│  │  └──────────┘ └──────────┘ └──────────┘                          │   │
│  │  ┌──────────┐ ┌──────────┐                                        │   │
│  │  │ Add Data │ │ Simplify │                                        │   │
│  │  └──────────┘ └──────────┘                                        │   │
│  │                                                                     │   │
│  │  Custom instruction:                                               │   │
│  │  [Make this card more visual with an infographic  ] [Send ✨]     │   │
│  │                                                                     │   │
│  │  ────────────────────────────────────────                           │   │
│  │  Chat History:                                                      │   │
│  │  🧑 "Add market size statistics"                                   │   │
│  │  🤖 "Added stat cards with market data from..."                   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
6.2 TipTap Editor Setup
TypeScript

// src/editor/EditorProvider.tsx

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Image from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import Color from '@tiptap/extension-color';
import TextStyle from '@tiptap/extension-text-style';
import Highlight from '@tiptap/extension-highlight';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';

// Custom extensions
import { SlashCommand } from './extensions/SlashCommand';
import { BlockDragHandle } from './extensions/BlockDragHandle';
import { AICommand } from './extensions/AICommand';
import { ChartBlock } from './extensions/ChartBlock';
import { StatCardBlock } from './extensions/StatCardBlock';
import { CalloutBlock } from './extensions/CalloutBlock';
import { ImageBlock } from './extensions/ImageBlock';
import { EmbedBlock } from './extensions/EmbedBlock';
import { ColumnsBlock } from './extensions/ColumnsBlock';
import { EquationBlock } from './extensions/EquationBlock';
import { TimelineBlock } from './extensions/TimelineBlock';

export function useBlockEditor(card: Card, onUpdate: (content: any) => void) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] },
      }),
      Placeholder.configure({
        placeholder: 'Type "/" for commands or start typing...',
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Color,
      TextStyle,
      Highlight.configure({ multicolor: true }),
      Underline,
      Link.configure({ openOnClick: false }),
      Image,
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      
      // Custom blocks
      SlashCommand,           // "/" menu
      BlockDragHandle,        // Drag to reorder
      AICommand,              // AI inline editing
      ChartBlock,             // Recharts integration
      StatCardBlock,          // Stats display
      CalloutBlock,           // Info/warning callouts
      ImageBlock,             // Enhanced image with AI
      EmbedBlock,             // URL embeds
      ColumnsBlock,           // Multi-column layout
      EquationBlock,          // KaTeX math
      TimelineBlock,          // Timeline visualization
    ],
    
    content: convertBlocksToTipTap(card.blocks),
    
    onUpdate: ({ editor }) => {
      const blocks = convertTipTapToBlocks(editor.getJSON());
      onUpdate(blocks);
    },
    
    editorProps: {
      attributes: {
        class: 'prose prose-lg max-w-none focus:outline-none',
      },
    },
  });
  
  return editor;
}
6.3 Slash Command Menu
TypeScript

// src/editor/extensions/SlashCommand.tsx

import { Extension } from '@tiptap/core';
import { ReactRenderer } from '@tiptap/react';
import Suggestion from '@tiptap/suggestion';
import tippy from 'tippy.js';

const COMMANDS = [
  {
    category: 'Basic',
    items: [
      { title: 'Text', icon: 'Type', description: 'Plain text block', command: 'paragraph' },
      { title: 'Heading 1', icon: 'Heading1', description: 'Large heading', command: 'heading-1' },
      { title: 'Heading 2', icon: 'Heading2', description: 'Medium heading', command: 'heading-2' },
      { title: 'Heading 3', icon: 'Heading3', description: 'Small heading', command: 'heading-3' },
      { title: 'Bullet List', icon: 'List', description: 'Unordered list', command: 'bullet-list' },
      { title: 'Numbered List', icon: 'ListOrdered', description: 'Ordered list', command: 'numbered-list' },
      { title: 'Quote', icon: 'Quote', description: 'Block quote', command: 'blockquote' },
      { title: 'Divider', icon: 'Minus', description: 'Horizontal divider', command: 'divider' },
    ]
  },
  {
    category: 'Media',
    items: [
      { title: 'Image', icon: 'Image', description: 'Upload or find an image', command: 'image' },
      { title: 'AI Image', icon: 'Sparkles', description: 'Generate image with AI', command: 'ai-image' },
      { title: 'Video', icon: 'Video', description: 'Embed YouTube, Vimeo', command: 'video' },
      { title: 'Embed', icon: 'Globe', description: 'Embed any URL', command: 'embed' },
    ]
  },
  {
    category: 'Data',
    items: [
      { title: 'Chart', icon: 'BarChart3', description: 'Bar, line, pie chart', command: 'chart' },
      { title: 'Table', icon: 'Table', description: 'Data table', command: 'table' },
      { title: 'Stats', icon: 'TrendingUp', description: 'Statistics cards', command: 'stat-card' },
      { title: 'Timeline', icon: 'Clock', description: 'Timeline/roadmap', command: 'timeline' },
      { title: 'Comparison', icon: 'Columns', description: 'Side-by-side comparison', command: 'comparison' },
    ]
  },
  {
    category: 'Layout',
    items: [
      { title: 'Two Columns', icon: 'Columns', description: '50/50 split', command: 'columns-2' },
      { title: 'Three Columns', icon: 'LayoutGrid', description: '33/33/33 split', command: 'columns-3' },
      { title: 'Icon Grid', icon: 'Grid3x3', description: 'Grid of icons with labels', command: 'icon-grid' },
    ]
  },
  {
    category: 'Callouts',
    items: [
      { title: 'Info', icon: 'Info', description: 'Informational callout', command: 'callout-info' },
      { title: 'Warning', icon: 'AlertTriangle', description: 'Warning callout', command: 'callout-warning' },
      { title: 'Success', icon: 'CheckCircle', description: 'Success callout', command: 'callout-success' },
      { title: 'Tip', icon: 'Lightbulb', description: 'Pro tip callout', command: 'callout-tip' },
    ]
  },
  {
    category: 'Advanced',
    items: [
      { title: 'Code Block', icon: 'Code', description: 'Syntax-highlighted code', command: 'code-block' },
      { title: 'Equation', icon: 'Calculator', description: 'LaTeX math equation', command: 'equation' },
      { title: 'Button', icon: 'MousePointerClick', description: 'Call-to-action button', command: 'button' },
    ]
  },
  {
    category: 'AI',
    items: [
      { title: 'AI Write', icon: 'Sparkles', description: 'Let AI write content', command: 'ai-write' },
      { title: 'AI Improve', icon: 'Wand2', description: 'Improve selected text', command: 'ai-improve' },
      { title: 'AI Continue', icon: 'ArrowRight', description: 'Continue writing', command: 'ai-continue' },
    ]
  }
];
6.4 AI Inline Editing
TypeScript

// src/services/aiEditor.ts

export class AIEditorService {
  
  /**
   * AI editing commands that work on blocks or entire cards
   */
  
  // Edit a single block with AI
  async editBlock(params: {
    block: Block;
    instruction: string;
    context: { cardTitle: string; deckTopic: string; audience: string };
    token: string;
  }): Promise<Block> {
    const response = await fetch(`${API_BASE}/api/ai/edit-block`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${params.token}`,
      },
      body: JSON.stringify({
        block: params.block,
        instruction: params.instruction,
        context: params.context,
      }),
    });
    return response.json();
  }
  
  // Edit an entire card with AI
  async editCard(params: {
    card: Card;
    instruction: string;
    context: { deckTopic: string; audience: string };
    token: string;
  }): Promise<Card> {
    const response = await fetch(`${API_BASE}/api/ai/edit-card`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${params.token}`,
      },
      body: JSON.stringify({
        card: params.card,
        instruction: params.instruction,
        context: params.context,
      }),
    });
    return response.json();
  }
  
  // Quick AI actions
  async quickAction(params: {
    action: 'rewrite' | 'shorten' | 'expand' | 'simplify' | 'formalize' 
            | 'add_data' | 'translate' | 'add_speaker_notes';
    content: string;
    language?: string;
    token: string;
  }): Promise<string> {
    const response = await fetch(`${API_BASE}/api/ai/quick-action`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${params.token}`,
      },
      body: JSON.stringify(params),
    });
    const data = await response.json();
    return data.result;
  }
  
  // Generate a new block from description
  async generateBlock(params: {
    description: string;
    blockType?: BlockType;
    cardContext: string;
    token: string;
  }): Promise<Block> {
    const response = await fetch(`${API_BASE}/api/ai/generate-block`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${params.token}`,
      },
      body: JSON.stringify(params),
    });
    return response.json();
  }
}
6.5 Drag and Drop
TypeScript

// src/editor/DragDropProvider.tsx

import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Card-level drag and drop (sidebar)
export function CardSortableList({ cards, onReorder }: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = cards.findIndex(c => c.id === active.id);
      const newIndex = cards.findIndex(c => c.id === over!.id);
      onReorder(oldIndex, newIndex);
    }
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={cards.map(c => c.id)} strategy={verticalListSortingStrategy}>
        {cards.map(card => (
          <SortableCard key={card.id} card={card} />
        ))}
      </SortableContext>
    </DndContext>
  );
}

// Block-level drag and drop (within card)
export function BlockSortableList({ blocks, cardId, onReorder }: Props) {
  // Similar implementation for blocks within a card
}
7. Phase 4 — AI Image & Media Pipeline (Weeks 12-16)
text

┌─────────────────────────────────────────────────────────────────────────────┐
│                    AI IMAGE & MEDIA PIPELINE                                │
└─────────────────────────────────────────────────────────────────────────────┘

USER REQUESTS IMAGE
       │
       ├─── Option A: Upload from computer
       │    └── Upload to S3/R2 → Get URL → Insert block
       │
       ├─── Option B: Search stock images
       │    └── Query → Unsplash API → Show results → User picks → Insert
       │
       ├─── Option C: AI Generate
       │    └── Prompt → Backend → DALL-E 3 / Stable Diffusion XL 
       │        → Generate → Upload to S3 → Insert block
       │
       ├─── Option D: URL
       │    └── Paste URL → Validate → Proxy/cache → Insert block
       │
       └─── Option E: AI Auto (during generation)
            └── AI provides search_query → Pipeline tries:
                1. Unsplash (fast, free)
                2. AI generation (slower, better match)
                3. Placeholder (fallback)
Python

# backend/app/services/image_service.py

import httpx
import openai
from uuid import uuid4
import boto3

class ImageService:
    def __init__(self):
        self.unsplash_key = os.getenv("UNSPLASH_ACCESS_KEY")
        self.openai_client = openai.AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        self.s3 = boto3.client('s3',
            aws_access_key_id=os.getenv("AWS_ACCESS_KEY"),
            aws_secret_access_key=os.getenv("AWS_SECRET_KEY"),
            region_name=os.getenv("AWS_REGION", "us-east-1")
        )
        self.bucket = os.getenv("S3_BUCKET", "deckforge-media")
    
    # ─── UNSPLASH SEARCH ──────────────────────────────────────────
    
    async def search_unsplash(
        self, 
        query: str, 
        count: int = 6,
        orientation: str = "landscape"
    ) -> list[dict]:
        """Search Unsplash for stock images."""
        
        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://api.unsplash.com/search/photos",
                params={
                    "query": query,
                    "per_page": count,
                    "orientation": orientation,
                },
                headers={
                    "Authorization": f"Client-ID {self.unsplash_key}"
                }
            )
            
            data = response.json()
            results = []
            for photo in data.get('results', []):
                results.append({
                    "id": photo['id'],
                    "url": photo['urls']['regular'],         # 1080px
                    "thumb": photo['urls']['small'],          # 400px
                    "full": photo['urls']['full'],
                    "alt": photo.get('alt_description', ''),
                    "attribution": {
                        "name": photo['user']['name'],
                        "link": photo['user']['links']['html'],
                    },
                    "source": "unsplash",
                    "width": photo['width'],
                    "height": photo['height'],
                })
            
            return results
    
    # ─── AI IMAGE GENERATION ──────────────────────────────────────
    
    async def generate_image(
        self,
        prompt: str,
        style: str = "presentation",
        size: str = "1792x1024",     # Landscape for presentations
        quality: str = "standard"
    ) -> dict:
        """Generate image using DALL-E 3."""
        
        # Enhance prompt for presentation context
        enhanced_prompt = (
            f"{prompt}. "
            f"Style: Clean, professional, modern presentation visual. "
            f"No text or words in the image. "
            f"High-quality, well-lit, photographic or illustration style."
        )
        
        response = await self.openai_client.images.generate(
            model="dall-e-3",
            prompt=enhanced_prompt,
            size=size,
            quality=quality,
            n=1
        )
        
        image_url = response.data[0].url
        revised_prompt = response.data[0].revised_prompt
        
        # Download and upload to our storage
        async with httpx.AsyncClient() as client:
            img_response = await client.get(image_url)
            img_bytes = img_response.content
        
        # Upload to S3
        key = f"generated/{uuid4()}.png"
        self.s3.put_object(
            Bucket=self.bucket,
            Key=key,
            Body=img_bytes,
            ContentType="image/png",
            CacheControl="max-age=31536000"
        )
        
        permanent_url = f"https://{self.bucket}.s3.amazonaws.com/{key}"
        
        return {
            "url": permanent_url,
            "alt": revised_prompt,
            "source": "ai_generated",
            "original_prompt": prompt,
            "revised_prompt": revised_prompt,
            "width": int(size.split("x")[0]),
            "height": int(size.split("x")[1]),
        }
    
    # ─── FILE UPLOAD ──────────────────────────────────────────────
    
    async def upload_image(self, file: UploadFile, user_id: str) -> dict:
        """Handle user-uploaded images."""
        
        # Validate
        allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
        if file.content_type not in allowed_types:
            raise HTTPException(400, "Unsupported image type")
        
        max_size = 10 * 1024 * 1024  # 10MB
        contents = await file.read()
        if len(contents) > max_size:
            raise HTTPException(400, "Image too large (max 10MB)")
        
        # Optimize image
        from PIL import Image as PILImage
        import io
        
        img = PILImage.open(io.BytesIO(contents))
        
        # Resize if too large
        max_dimension = 2400
        if max(img.size) > max_dimension:
            img.thumbnail((max_dimension, max_dimension), PILImage.LANCZOS)
        
        # Convert to WebP for efficiency
        buffer = io.BytesIO()
        img.save(buffer, format="WebP", quality=85)
        optimized = buffer.getvalue()
        
        # Upload
        key = f"uploads/{user_id}/{uuid4()}.webp"
        self.s3.put_object(
            Bucket=self.bucket,
            Key=key,
            Body=optimized,
            ContentType="image/webp",
            CacheControl="max-age=31536000"
        )
        
        url = f"https://{self.bucket}.s3.amazonaws.com/{key}"
        
        return {
            "url": url,
            "width": img.size[0],
            "height": img.size[1],
            "source": "upload"
        }
8. Phase 5 — Export Engine (Weeks 14-18)
text

┌─────────────────────────────────────────────────────────────────────────────┐
│                    PIXEL-PERFECT EXPORT ENGINE                              │
└─────────────────────────────────────────────────────────────────────────────┘

                    ┌──────────────┐
                    │  Deck Data   │
                    │  (Cards +    │
                    │   Blocks)    │
                    └──────┬───────┘
                           │
              ┌────────────┼────────────┬────────────┐
              ▼            ▼            ▼            ▼
       ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
       │  PPTX    │ │   PDF    │ │  Images  │ │  HTML     │
       │ Export   │ │  Export  │ │  Export  │ │ Export    │
       │          │ │          │ │          │ │          │
       │python-pptx│ │Playwright│ │Playwright│ │ Jinja2   │
       │+renderer │ │ headless │ │ headless │ │ template │
       └──────────┘ └──────────┘ └──────────┘ └──────────┘
Python

# backend/app/services/export_engine_v2.py

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from io import BytesIO
import httpx

class PptxExportEngine:
    """
    Maps block-based cards to PowerPoint slides.
    This is the hardest part — HTML/CSS doesn't map 1:1 to PPTX.
    """
    
    SLIDE_WIDTH = Inches(13.333)   # 16:9 widescreen
    SLIDE_HEIGHT = Inches(7.5)
    
    def __init__(self):
        self.prs = Presentation()
        self.prs.slide_width = self.SLIDE_WIDTH
        self.prs.slide_height = self.SLIDE_HEIGHT
    
    async def export(self, deck: dict) -> bytes:
        """Export entire deck to PPTX."""
        
        theme = deck['theme']
        
        for card in deck['cards']:
            await self._add_card_slide(card, theme)
        
        # Save to bytes
        buffer = BytesIO()
        self.prs.save(buffer)
        buffer.seek(0)
        return buffer.read()
    
    async def _add_card_slide(self, card: dict, theme: dict):
        """Convert a card with blocks to a PPTX slide."""
        
        # Add blank slide
        blank_layout = self.prs.slide_layouts[6]  # Blank layout
        slide = self.prs.slides.add_slide(blank_layout)
        
        # Apply background
        await self._apply_background(slide, card.get('background', {}), theme)
        
        # Determine layout regions
        layout = card.get('layout', 'full')
        regions = self._get_layout_regions(layout)
        
        # Place blocks in regions
        blocks = card.get('blocks', [])
        await self._place_blocks(slide, blocks, regions, theme)
    
    async def _apply_background(self, slide, background: dict, theme: dict):
        """Apply background color/gradient/image to slide."""
        
        bg = slide.background
        fill = bg.fill
        
        bg_type = background.get('type', 'solid')
        
        if bg_type == 'solid':
            fill.solid()
            color = background.get('value', theme['colors']['background'])
            fill.fore_color.rgb = RGBColor.from_string(color.lstrip('#'))
        
        elif bg_type == 'gradient':
            fill.gradient()
            # Parse gradient stops
            stops = self._parse_gradient(background['value'])
            for i, stop in enumerate(stops):
                gs = fill.gradient_stops[i] if i < len(fill.gradient_stops) else fill.gradient_stops.add()
                gs.color.rgb = RGBColor.from_string(stop['color'].lstrip('#'))
                gs.position = stop['position']
        
        elif bg_type == 'image':
            image_url = background['value']
            image_bytes = await self._download_image(image_url)
            if image_bytes:
                # Set as background image
                fill.background()
                slide.shapes.add_picture(
                    BytesIO(image_bytes), 
                    Inches(0), Inches(0),
                    self.SLIDE_WIDTH, self.SLIDE_HEIGHT
                )
    
    async def _place_blocks(self, slide, blocks: list, regions: list, theme: dict):
        """Place content blocks onto the slide in appropriate positions."""
        
        current_y = Inches(0.8)  # Start position
        
        for block in blocks:
            block_type = block['type']
            content = block['content']
            
            if block_type == 'heading':
                current_y = self._add_heading(slide, content, current_y, theme)
            
            elif block_type == 'text':
                current_y = self._add_text(slide, content, current_y, theme)
            
            elif block_type == 'bullet_list':
                current_y = self._add_bullets(slide, content, current_y, theme)
            
            elif block_type == 'image':
                current_y = await self._add_image(slide, content, current_y)
            
            elif block_type == 'chart':
                current_y = self._add_chart(slide, content, current_y, theme)
            
            elif block_type == 'stat_card':
                current_y = self._add_stats(slide, content, current_y, theme)
            
            elif block_type == 'quote':
                current_y = self._add_quote(slide, content, current_y, theme)
            
            elif block_type == 'table':
                current_y = self._add_table(slide, content, current_y, theme)
            
            elif block_type == 'callout':
                current_y = self._add_callout(slide, content, current_y, theme)
    
    def _add_heading(self, slide, content: dict, y: float, theme: dict) -> float:
        """Add heading text to slide."""
        
        level = content.get('level', 1)
        font_sizes = {1: Pt(44), 2: Pt(36), 3: Pt(28), 4: Pt(22)}
        
        left = Inches(1)
        width = Inches(11.333)
        height = Inches(1.2)
        
        txBox = slide.shapes.add_textbox(left, y, width, height)
        tf = txBox.text_frame
        tf.word_wrap = True
        
        p = tf.paragraphs[0]
        p.text = content['text']
        p.font.size = font_sizes.get(level, Pt(36))
        p.font.color.rgb = RGBColor.from_string(
            theme['colors']['text_primary'].lstrip('#')
        )
        p.font.bold = level <= 2
        p.font.name = theme['fonts']['heading']
        
        # Add subtitle if present
        if content.get('subtitle'):
            p2 = tf.add_paragraph()
            p2.text = content['subtitle']
            p2.font.size = Pt(20)
            p2.font.color.rgb = RGBColor.from_string(
                theme['colors']['text_secondary'].lstrip('#')
            )
            p2.font.name = theme['fonts']['body']
            height += Inches(0.6)
        
        return y + height + Inches(0.3)
    
    def _add_stats(self, slide, content: dict, y: float, theme: dict) -> float:
        """Add stat cards as grouped shapes."""
        
        stats = content.get('stats', [])
        if not stats:
            return y
        
        num_stats = len(stats)
        card_width = Inches(11.333 / num_stats - 0.2)
        card_height = Inches(1.8)
        
        for i, stat in enumerate(stats):
            left = Inches(1 + i * (11.333 / num_stats))
            
            # Card background (rounded rectangle)
            shape = slide.shapes.add_shape(
                1,  # Rectangle
                left, y, card_width, card_height
            )
            shape.fill.solid()
            shape.fill.fore_color.rgb = RGBColor.from_string(
                theme['colors'].get('surface', '1a1a2e').lstrip('#')
            )
            shape.line.fill.background()  # No border
            
            # Value text
            txBox = slide.shapes.add_textbox(
                left + Inches(0.3), y + Inches(0.3),
                card_width - Inches(0.6), Inches(0.8)
            )
            tf = txBox.text_frame
            p = tf.paragraphs[0]
            p.text = stat['value']
            p.font.size = Pt(36)
            p.font.bold = True
            p.font.color.rgb = RGBColor.from_string(
                theme['colors']['accent'].lstrip('#')
            )
            
            # Label text
            txBox2 = slide.shapes.add_textbox(
                left + Inches(0.3), y + Inches(1.1),
                card_width - Inches(0.6), Inches(0.5)
            )
            tf2 = txBox2.text_frame
            p2 = tf2.paragraphs[0]
            p2.text = stat['label']
            p2.font.size = Pt(14)
            p2.font.color.rgb = RGBColor.from_string(
                theme['colors']['text_secondary'].lstrip('#')
            )
        
        return y + card_height + Inches(0.5)
    
    # ... (similar methods for chart, table, image, quote, callout, etc.)
    
    async def _download_image(self, url: str) -> bytes | None:
        """Download image from URL for embedding in PPTX."""
        try:
            async with httpx.AsyncClient(follow_redirects=True) as client:
                response = await client.get(url, timeout=10)
                if response.status_code == 200:
                    return response.content
        except Exception:
            return None
9. Phase 6 — Collaboration & Sharing (Weeks 18-24)
9.1 Real-Time Collaboration Architecture
text

┌─────────────────────────────────────────────────────────────────────────────┐
│                    REAL-TIME COLLABORATION ARCHITECTURE                     │
└─────────────────────────────────────────────────────────────────────────────┘

  Option A: Liveblocks (Recommended — Faster to implement)
  ────────────────────────────────────────────────────────────

  ┌──────────┐    ┌──────────┐    ┌──────────────────┐
  │ Client A │────│Liveblocks│────│    Client B      │
  │ (Editor) │    │  Cloud   │    │    (Editor)      │
  └──────────┘    │          │    └──────────────────┘
                  │ • CRDT   │
                  │ • Presence│
                  │ • Storage │
                  │ • Rooms   │
                  └──────────┘

  Option B: Yjs + WebSocket (Self-hosted — More control)
  ────────────────────────────────────────────────────────────

  ┌──────────┐    ┌──────────┐    ┌──────────────────┐
  │ Client A │────│ WebSocket│────│    Client B      │
  │ (Editor) │    │  Server  │    │    (Editor)      │
  └──────────┘    │ (Yjs)    │    └──────────────────┘
                  │          │
                  │ • CRDT   │
                  │ • Sync   │
                  │ • Persist│
                  └────┬─────┘
                       │
                  ┌────┴─────┐
                  │PostgreSQL │
                  │ (persist) │
                  └──────────┘
TypeScript

// src/collaboration/LiveblocksProvider.tsx (Option A)

import { createClient } from '@liveblocks/client';
import { createRoomContext } from '@liveblocks/react';

const client = createClient({
  publicApiKey: process.env.VITE_LIVEBLOCKS_PUBLIC_KEY!,
  authEndpoint: '/api/liveblocks-auth',
});

type Presence = {
  cursor: { x: number; y: number } | null;
  activeCardId: string | null;
  activeBlockId: string | null;
  user: { name: string; avatar: string; color: string };
};

type Storage = {
  deck: Deck;
};

export const {
  RoomProvider,
  useMyPresence,
  useOthers,
  useStorage,
  useMutation,
  useRoom,
} = createRoomContext<Presence, Storage>(client);
9.2 Sharing System
Python

# backend/app/services/sharing_service.py

import hashids
from datetime import datetime

class SharingService:
    def __init__(self, db):
        self.db = db
        self.hashids = hashids.Hashids(
            salt=os.getenv("SHARE_ID_SALT", "deckforge"),
            min_length=8,
            alphabet="abcdefghijklmnopqrstuvwxyz0123456789"
        )
    
    async def create_share_link(self, deck_id: str, user_id: str, config: dict) -> dict:
        """Create a shareable link for a deck."""
        
        # Generate short share ID
        share_id = self.hashids.encode(int(datetime.now().timestamp() * 1000))
        
        share = DeckShare(
            id=str(uuid4()),
            deck_id=deck_id,
            share_id=share_id,
            created_by=user_id,
            is_public=config.get('is_public', True),
            password_hash=pwd_context.hash(config['password']) if config.get('password') else None,
            allow_duplication=config.get('allow_duplication', False),
            allow_comments=config.get('allow_comments', False),
            expires_at=config.get('expires_at'),
            created_at=datetime.utcnow()
        )
        
        self.db.add(share)
        self.db.commit()
        
        return {
            "share_url": f"https://deckforge.app/view/{share_id}",
            "share_id": share_id,
            "embed_code": f'<iframe src="https://deckforge.app/embed/{share_id}" width="800" height="450" frameborder="0"></iframe>',
        }
    
    async def get_shared_deck(self, share_id: str, password: str = None) -> dict:
        """Retrieve a shared deck for viewing."""
        
        share = self.db.query(DeckShare).filter(DeckShare.share_id == share_id).first()
        if not share:
            raise HTTPException(404, "Presentation not found")
        
        if share.expires_at and share.expires_at < datetime.utcnow():
            raise HTTPException(410, "Share link has expired")
        
        if share.password_hash:
            if not password or not pwd_context.verify(password, share.password_hash):
                raise HTTPException(401, "Password required")
        
        # Fetch deck
        deck = self.db.query(Deck).filter(Deck.id == share.deck_id).first()
        
        # Track view
        await self._track_view(share_id)
        
        return deck.to_public_dict()  # Excludes sensitive data
10. Phase 7 — Analytics (Weeks 22-26)
Python

# backend/app/services/analytics_service.py

class AnalyticsService:
    
    async def track_view(self, share_id: str, request: Request):
        """Track a presentation view with metadata."""
        
        view = DeckView(
            id=str(uuid4()),
            share_id=share_id,
            viewer_ip=self._hash_ip(request.client.host),  # Hashed for privacy
            user_agent=request.headers.get('user-agent', ''),
            referrer=request.headers.get('referer', ''),
            country=await self._geolocate(request.client.host),
            started_at=datetime.utcnow(),
            session_id=str(uuid4()),
        )
        self.db.add(view)
        self.db.commit()
        
        return view.session_id
    
    async def track_card_view(self, session_id: str, card_id: str, duration_ms: int):
        """Track time spent on each card."""
        
        card_view = CardView(
            session_id=session_id,
            card_id=card_id,
            duration_ms=duration_ms,
            viewed_at=datetime.utcnow()
        )
        self.db.add(card_view)
        self.db.commit()
    
    async def get_deck_analytics(self, deck_id: str, days: int = 30) -> dict:
        """Get comprehensive analytics for a deck."""
        
        since = datetime.utcnow() - timedelta(days=days)
        
        views = self.db.query(DeckView).join(DeckShare).filter(
            DeckShare.deck_id == deck_id,
            DeckView.started_at >= since
        ).all()
        
        card_views = self.db.query(CardView).join(DeckView).join(DeckShare).filter(
            DeckShare.deck_id == deck_id,
            CardView.viewed_at >= since
        ).all()
        
        return {
            "total_views": len(views),
            "unique_viewers": len(set(v.viewer_ip for v in views)),
            "avg_duration_seconds": sum(v.duration_ms for v in card_views) / max(len(views), 1) / 1000,
            
            "card_analytics": self._compute_card_analytics(card_views),
            
            "daily_views": self._compute_daily_views(views, days),
            
            "top_referrers": self._compute_referrers(views),
            
            "geographic": self._compute_geography(views),
            
            "engagement_funnel": self._compute_funnel(views, card_views),
        }
11. Phase 8 — Import Pipeline (Weeks 20-24)
Python

# backend/app/services/import_service.py

class ImportService:
    """Import presentations from various sources."""
    
    async def import_pptx(self, file: UploadFile) -> Deck:
        """Import a PowerPoint file and convert to DeckForge format."""
        
        from pptx import Presentation as PptxPresentation
        
        pptx = PptxPresentation(BytesIO(await file.read()))
        
        cards = []
        for i, slide in enumerate(pptx.slides):
            blocks = []
            
            for shape in slide.shapes:
                if shape.has_text_frame:
                    for paragraph in shape.text_frame.paragraphs:
                        if paragraph.text.strip():
                            # Detect if heading or text
                            font_size = paragraph.runs[0].font.size if paragraph.runs else None
                            if font_size and font_size >= Pt(24):
                                blocks.append({
                                    "type": "heading",
                                    "content": {
                                        "level": 1 if font_size >= Pt(36) else 2,
                                        "text": paragraph.text
                                    }
                                })
                            else:
                                blocks.append({
                                    "type": "text",
                                    "content": {"html": f"<p>{paragraph.text}</p>"}
                                })
                
                elif shape.shape_type == 13:  # Picture
                    # Extract image
                    image = shape.image
                    image_bytes = image.blob
                    # Upload to S3
                    url = await self.image_service.upload_bytes(image_bytes, image.content_type)
                    blocks.append({
                        "type": "image",
                        "content": {"url": url, "alt": "Imported image"}
                    })
                
                elif shape.has_table:
                    table = shape.table
                    headers = [cell.text for cell in table.rows[0].cells]
                    rows = [[cell.text for cell in row.cells] for row in table.rows[1:]]
                    blocks.append({
                        "type": "table",
                        "content": {"headers": headers, "rows": rows}
                    })
            
            cards.append(Card(
                id=str(uuid4()),
                order=i,
                layout="full",
                blocks=blocks,
                background={"type": "solid", "value": "#0f0f1a"},
                speaker_notes=""
            ))
        
        return Deck(
            title=file.filename.replace('.pptx', ''),
            cards=cards,
            theme=DEFAULT_THEME
        )
    
    async def import_pdf(self, file: UploadFile) -> Deck:
        """Import PDF and extract text/images per page."""
        import fitz  # PyMuPDF
        
        doc = fitz.open(stream=await file.read(), filetype="pdf")
        cards = []
        
        for i, page in enumerate(doc):
            text = page.get_text()
            images = page.get_images()
            
            blocks = []
            if text.strip():
                # Use AI to structure the text into blocks
                structured = await self.ai.structure_text(text)
                blocks.extend(structured)
            
            for img in images:
                # Extract and upload images
                xref = img[0]
                base_image = doc.extract_image(xref)
                image_bytes = base_image["image"]
                url = await self.image_service.upload_bytes(image_bytes, base_image["ext"])
                blocks.append({
                    "type": "image",
                    "content": {"url": url, "alt": "Imported from PDF"}
                })
            
            cards.append(Card(id=str(uuid4()), order=i, blocks=blocks))
        
        return Deck(title=file.filename.replace('.pdf', ''), cards=cards)
    
    async def import_url(self, url: str) -> Deck:
        """Import content from a URL (article, blog post) into a presentation."""
        
        # Fetch and parse content
        async with httpx.AsyncClient() as client:
            response = await client.get(url)
            html = response.text
        
        from bs4 import BeautifulSoup
        soup = BeautifulSoup(html, 'html.parser')
        
        # Extract main content
        title = soup.find('h1').text if soup.find('h1') else 'Imported'
        content = soup.get_text(separator='\n', strip=True)
        
        # Use AI to convert article into presentation outline
        outline = await self.ai.article_to_outline(content, title)
        
        # Generate cards from outline
        cards = await self.pipeline.generate_cards_from_outline(outline)
        
        return Deck(title=title, cards=cards)
    
    async def import_text(self, text: str, title: str = "Untitled") -> Deck:
        """Import raw text/notes and convert to a presentation."""
        
        outline = await self.ai.text_to_outline(text)
        cards = await self.pipeline.generate_cards_from_outline(outline)
        return Deck(title=title, cards=cards)
12. Phase 9 — Templates & Marketplace (Weeks 24-28)
Python
# backend/app/services/template_service.py

class TemplateService:
    
    # Pre-built templates
    TEMPLATES = [
        {
            "id": "pitch-deck",
            "name": "Startup Pitch Deck",
            "category": "business",
            "description": "10-card pitch deck for investors",
            "thumbnail": "/templates/pitch-deck.png",
            "cards": 10,
            "outline": [
                {"title": "Company Name", "layout": "hero-image-full"},
                {"title": "The Problem", "layout": "two-column"},
                {"title": "The Solution", "layout": "hero-image-right"},
                {"title": "Market Size", "layout": "full"},
                {"title": "Business Model", "layout": "two-column"},
                {"title": "Traction", "layout": "full"},
                {"title": "Team", "layout": "three-column"},
                {"title": "Competitive Advantage", "layout": "comparison"},
                {"title": "Financial Projections", "layout": "full"},
                {"title": "The Ask", "layout": "hero-image-full"},
            ]
        },
        {
            "id": "quarterly-review",
            "name": "Quarterly Business Review",
            "category": "business",
            "outline": [...]
        },
        {
            "id": "product-launch",
            "name": "Product Launch",
            "category": "product",
            "outline": [...]
        },
        {
            "id": "course-lesson",
            "name": "Educational Lesson",
            "category": "education",
            "outline": [...]
        },
        {
            "id": "sales-proposal",
            "name": "Sales Proposal",
            "category": "sales",
            "outline": [...]
        },
        # ... 20+ templates
    ]
13. Phase 10 — Performance & Scale (Weeks 26-32)
text

┌─────────────────────────────────────────────────────────────────────────────┐
│                    PERFORMANCE OPTIMIZATIONS                                │
└─────────────────────────────────────────────────────────────────────────────┘

1. FRONTEND PERFORMANCE
────────────────────────
• React.lazy() for route-based code splitting
• Dynamic imports for heavy components (Monaco, TipTap, Charts)
• Virtual scrolling for card list (50+ cards)
• Debounced auto-save (500ms)
• Optimistic UI updates
• Image lazy loading with blur placeholders
• Service Worker for offline access
• CDN for static assets

2. BACKEND PERFORMANCE
────────────────────────
• Redis caching for:
  - Deck metadata (5 min TTL)
  - Template data (1 hour TTL)
  - User sessions (24 hour TTL)
  - AI response cache (topic hash → response)
• Database:
  - PostgreSQL connection pooling (asyncpg)
  - Indexed queries on deck_id, user_id, share_id
  - Denormalized card count in deck table
• API:
  - Response compression (gzip/brotli)
  - Pagination for deck lists
  - Cursor-based pagination for analytics
• AI:
  - Parallel card generation (batch of 3)
  - Streaming responses via SSE
  - AI response caching (same topic + config → cached outline)
  - Model fallback chain: Gemini → GPT-4 → Claude

3. INFRASTRUCTURE
────────────────────────
• CDN (Cloudflare) for frontend + media
• Auto-scaling backend (Railway/Render/AWS ECS)
• S3/R2 for media storage
• Redis cluster for sessions + cache
• PostgreSQL with read replicas
• Queue system (Celery/Bull) for exports and AI generation
14. Database Schema
SQL

-- ═══════════════════════════════════════════════════════════════
-- DECKFORGE DATABASE SCHEMA (PostgreSQL)
-- ═══════════════════════════════════════════════════════════════

-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255),
    avatar_url TEXT,
    plan VARCHAR(20) DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'team', 'enterprise')),
    auth_provider VARCHAR(20) DEFAULT 'email' CHECK (auth_provider IN ('email', 'google', 'github')),
    preferences JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    last_login_at TIMESTAMP
);

-- Decks (Presentations)
CREATE TABLE decks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL DEFAULT 'Untitled',
    description TEXT,
    thumbnail_url TEXT,
    theme JSONB NOT NULL DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    card_count INTEGER DEFAULT 0,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMP,
    version INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_decks_user ON decks(user_id, is_deleted, updated_at DESC);

-- Cards (Slides)
CREATE TABLE cards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deck_id UUID REFERENCES decks(id) ON DELETE CASCADE,
    "order" INTEGER NOT NULL,
    layout VARCHAR(50) DEFAULT 'full',
    background JSONB DEFAULT '{"type": "solid", "value": "#0f0f1a"}',
    speaker_notes TEXT DEFAULT '',
    transition JSONB DEFAULT '{"type": "fade", "duration": 300}',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_cards_deck ON cards(deck_id, "order");

-- Blocks (Content elements within cards)
CREATE TABLE blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    card_id UUID REFERENCES cards(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    content JSONB NOT NULL DEFAULT '{}',
    style JSONB DEFAULT '{}',
    "order" INTEGER NOT NULL,
    "column" INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_blocks_card ON blocks(card_id, "order");

-- Sharing
CREATE TABLE deck_shares (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deck_id UUID REFERENCES decks(id) ON DELETE CASCADE,
    share_id VARCHAR(20) UNIQUE NOT NULL,
    created_by UUID REFERENCES users(id),
    is_public BOOLEAN DEFAULT TRUE,
    password_hash VARCHAR(255),
    allow_duplication BOOLEAN DEFAULT FALSE,
    allow_comments BOOLEAN DEFAULT FALSE,
    custom_slug VARCHAR(100) UNIQUE,
    seo_title VARCHAR(200),
    seo_description TEXT,
    og_image_url TEXT,
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_shares_share_id ON deck_shares(share_id);
CREATE INDEX idx_shares_deck ON deck_shares(deck_id);

-- Collaborators
CREATE TABLE deck_collaborators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deck_id UUID REFERENCES decks(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) DEFAULT 'viewer' CHECK (role IN ('editor', 'viewer', 'commenter')),
    invited_by UUID REFERENCES users(id),
    invited_at TIMESTAMP DEFAULT NOW(),
    accepted_at TIMESTAMP,
    UNIQUE(deck_id, user_id)
);

-- Comments
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deck_id UUID REFERENCES decks(id) ON DELETE CASCADE,
    card_id UUID REFERENCES cards(id) ON DELETE CASCADE,
    block_id UUID REFERENCES blocks(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id),
    parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Analytics: Views
CREATE TABLE deck_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    share_id VARCHAR(20) REFERENCES deck_shares(share_id),
    session_id UUID NOT NULL,
    viewer_ip_hash VARCHAR(64),
    user_agent TEXT,
    referrer TEXT,
    country VARCHAR(2),
    device_type VARCHAR(20),
    started_at TIMESTAMP DEFAULT NOW(),
    ended_at TIMESTAMP,
    total_duration_ms INTEGER DEFAULT 0
);

CREATE INDEX idx_views_share ON deck_views(share_id, started_at DESC);

-- Analytics: Card-level views
CREATE TABLE card_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES deck_views(session_id),
    card_id UUID,
    duration_ms INTEGER DEFAULT 0,
    viewed_at TIMESTAMP DEFAULT NOW()
);

-- Version History
CREATE TABLE deck_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deck_id UUID REFERENCES decks(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    snapshot JSONB NOT NULL,           -- Full deck state
    change_description TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(deck_id, version_number)
);

CREATE INDEX idx_versions_deck ON deck_versions(deck_id, version_number DESC);

-- Media (uploaded files)
CREATE TABLE media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    filename VARCHAR(500),
    url TEXT NOT NULL,
    file_type VARCHAR(50),
    file_size INTEGER,
    width INTEGER,
    height INTEGER,
    source VARCHAR(20) CHECK (source IN ('upload', 'unsplash', 'ai_generated', 'import')),
    ai_prompt TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_media_user ON media(user_id, created_at DESC);

-- Templates
CREATE TABLE templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    thumbnail_url TEXT,
    theme JSONB NOT NULL,
    outline JSONB NOT NULL,
    is_premium BOOLEAN DEFAULT FALSE,
    usage_count INTEGER DEFAULT 0,
    created_by UUID REFERENCES users(id),
    is_public BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Usage tracking for billing
CREATE TABLE usage_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(50) NOT NULL,       -- 'generate', 'ai_edit', 'ai_image', 'export'
    model VARCHAR(50),
    tokens_used INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_usage_user ON usage_log(user_id, created_at DESC);
15. API Architecture
text

┌─────────────────────────────────────────────────────────────────────────────┐
│                    COMPLETE API ENDPOINTS                                    │
└─────────────────────────────────────────────────────────────────────────────┘

AUTH
────
POST   /api/auth/register              Register new user
POST   /api/auth/login                 Login with email/password
POST   /api/auth/google                Google OAuth callback
POST   /api/auth/refresh               Refresh JWT token
POST   /api/auth/forgot-password       Send reset email
POST   /api/auth/reset-password        Reset password with token
GET    /api/auth/me                    Get current user

DECKS
─────
GET    /api/decks                      List user's decks (paginated)
POST   /api/decks                      Create new blank deck
GET    /api/decks/:id                  Get deck with cards and blocks
PUT    /api/decks/:id                  Update deck metadata
DELETE /api/decks/:id                  Soft delete deck
POST   /api/decks/:id/duplicate        Duplicate a deck
GET    /api/decks/trash                List deleted decks
POST   /api/decks/:id/restore          Restore from trash

CARDS
─────
POST   /api/decks/:id/cards            Add card to deck
PUT    /api/cards/:id                  Update card
DELETE /api/cards/:id                  Delete card
POST   /api/decks/:id/cards/reorder    Reorder cards

BLOCKS
──────
POST   /api/cards/:id/blocks           Add block to card
PUT    /api/blocks/:id                 Update block content
DELETE /api/blocks/:id                 Delete block
POST   /api/cards/:id/blocks/reorder   Reorder blocks

GENERATION
──────────
POST   /api/generate/outline           Generate editable outline
POST   /api/generate/cards             Generate cards (SSE streaming)
POST   /api/generate/card/:index       Regenerate single card

AI EDITING
──────────
POST   /api/ai/edit-block              Edit a block with AI instruction
POST   /api/ai/edit-card               Edit entire card with AI
POST   /api/ai/quick-action            Quick AI actions (rewrite, shorten, etc.)
POST   /api/ai/generate-block          Generate new block from description
POST   /api/ai/suggest-improvements    Get AI suggestions for a card

MEDIA
─────
POST   /api/media/upload               Upload image
GET    /api/media/search               Search Unsplash
POST   /api/media/generate             Generate AI image
GET    /api/media                      List user's media library

EXPORT
──────
POST   /api/export/pptx                Export as PowerPoint
POST   /api/export/pdf                 Export as PDF
POST   /api/export/images              Export cards as images
POST   /api/export/html                Export as static HTML
GET    /api/export/status/:jobId       Check export job status
GET    /api/export/download/:jobId     Download completed export

SHARING
───────
POST   /api/decks/:id/share            Create share link
PUT    /api/shares/:shareId            Update share settings
DELETE /api/shares/:shareId            Revoke share link
GET    /api/view/:shareId              Get shared deck (public)
POST   /api/view/:shareId/verify       Verify password for shared deck

COLLABORATION
─────────────
GET    /api/decks/:id/collaborators    List collaborators
POST   /api/decks/:id/collaborators    Invite collaborator
PUT    /api/collaborators/:id          Update role
DELETE /api/collaborators/:id          Remove collaborator
POST   /api/liveblocks-auth            Liveblocks auth endpoint

COMMENTS
────────
GET    /api/decks/:id/comments         List comments
POST   /api/cards/:id/comments         Add comment
PUT    /api/comments/:id               Update comment
DELETE /api/comments/:id               Delete comment
POST   /api/comments/:id/resolve       Resolve comment

ANALYTICS
─────────
GET    /api/decks/:id/analytics        Get deck analytics
POST   /api/analytics/view             Track view event
POST   /api/analytics/card-view        Track card view event

TEMPLATES
─────────
GET    /api/templates                  List templates
GET    /api/templates/:id              Get template detail
POST   /api/templates/:id/use          Create deck from template

IMPORT
──────
POST   /api/import/pptx               Import PowerPoint file
POST   /api/import/pdf                Import PDF file
POST   /api/import/url                Import from URL
POST   /api/import/text               Import from raw text

BILLING (Future)
───────
GET    /api/billing/usage              Get usage statistics
GET    /api/billing/plan               Get current plan
POST   /api/billing/upgrade            Upgrade plan
POST   /api/billing/checkout           Create Stripe checkout session
POST   /api/billing/webhook            Stripe webhook handler

MODELS
──────
GET    /api/models                     List available AI models
16. AI Prompt Engineering Bible
text

┌─────────────────────────────────────────────────────────────────────────────┐
│                    AI PROMPT ENGINEERING GUIDE                              │
│                                                                             │
│  This is the most important part. The quality of prompts determines       │
│  the quality of the entire product.                                       │
└─────────────────────────────────────────────────────────────────────────────┘
Key Principles
text

1. STRUCTURED OUTPUT
   Always ask for JSON. Never ask for markdown.
   Specify exact schema with examples.
   Include "Output ONLY valid JSON — no markdown code blocks."

2. CONTEXT INJECTION
   Tell the AI about:
   - The audience (executives vs students)
   - The tone (formal vs casual)
   - The theme (dark vs light — affects text color choices)
   - Previous cards (for narrative flow)
   - Next card title (for transitions)

3. CONSTRAINTS
   - Max character counts for headings
   - Max items for lists
   - Specific block types available
   - Required sections (speaker notes)

4. VISUAL THINKING
   - Tell AI to think in terms of "blocks on a slide"
   - Specify that presentations are VISUAL, not documents
   - Max 30 words per text block
   - Prefer data visualizations over paragraphs

5. FALLBACK HANDLING
   - Always have JSON extraction regex as backup
   - Retry with simplified prompt on failure
   - Cache successful patterns for similar requests

6. MULTI-MODEL STRATEGY
   - Primary: Gemini 1.5 Flash (fast, cheap for outline)
   - Primary: Gemini 1.5 Pro (quality for card generation)
   - Fallback: GPT-4o-mini (if Gemini fails)
   - Premium: GPT-4o (for highest quality)
   - Research: Perplexity (for data/fact-heavy content)
17. Deployment Architecture
text

┌─────────────────────────────────────────────────────────────────────────────┐
│                    DEPLOYMENT ARCHITECTURE                                  │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Cloudflare │     │   Vercel     │     │   Railway    │
│   (CDN/DNS)  │────▶│  (Frontend)  │     │  (Backend)   │
└──────────────┘     └──────────────┘     └──────┬───────┘
                                                  │
                     ┌────────────────────────────┼────────────────┐
                     ▼                            ▼                ▼
              ┌──────────────┐           ┌──────────────┐  ┌──────────────┐
              │  PostgreSQL  │           │    Redis     │  │    S3/R2     │
              │  (Supabase   │           │  (Upstash)   │  │  (Media)     │
              │   or Neon)   │           │              │  │              │
              └──────────────┘           └──────────────┘  └──────────────┘

DEVELOPMENT:
  Frontend: npm run dev → localhost:5173
  Backend:  uvicorn app.main:app --reload → localhost:8000
  DB:       Local PostgreSQL or Supabase free tier
  Redis:    Local Redis or Upstash free tier

STAGING:
  Frontend: Vercel preview branch
  Backend:  Railway staging environment
  DB:       Supabase staging project

PRODUCTION:
  Frontend: Vercel (automatic deploys from main)
  Backend:  Railway or Render (Docker, auto-scale)
  DB:       Supabase Pro or Neon Pro
  Redis:    Upstash Pro
  Media:    Cloudflare R2 (cheaper than S3)
  CDN:      Cloudflare (free tier works)

ENVIRONMENT VARIABLES:
────────────────────────
# Backend
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
JWT_SECRET_KEY=...
GOOGLE_GEMINI_API_KEY=...
OPENAI_API_KEY=...
UNSPLASH_ACCESS_KEY=...
AWS_ACCESS_KEY=...
AWS_SECRET_KEY=...
S3_BUCKET=deckforge-media
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
LIVEBLOCKS_SECRET_KEY=...
STRIPE_SECRET_KEY=...
STRIPE_WEBHOOK_SECRET=...

# Frontend
VITE_API_BASE_URL=https://api.deckforge.app
VITE_LIVEBLOCKS_PUBLIC_KEY=...
VITE_GOOGLE_CLIENT_ID=...
VITE_STRIPE_PUBLISHABLE_KEY=...
18. Monetization Strategy
text

┌─────────────────────────────────────────────────────────────────────────────┐
│                    PRICING TIERS                                            │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────┬──────────────┬──────────────┬──────────────┐
│     FREE        │     PRO      │     TEAM     │  ENTERPRISE  │
│     $0/mo       │   $10/mo     │   $20/user   │   Custom     │
├─────────────────┼──────────────┼──────────────┼──────────────┤
│ 3 decks         │ Unlimited    │ Unlimited    │ Unlimited    │
│ 10 cards/deck   │ 50 cards/deck│ 100 cards    │ Unlimited    │
│ 5 AI gen/month  │ 100 AI gen   │ 500 AI gen   │ Unlimited    │
│ No AI images    │ 50 AI images │ 200 AI images│ Unlimited    │
│ Basic themes    │ All themes   │ Custom brand │ White-label  │
│ PPTX export     │ All exports  │ All exports  │ All exports  │
│ DeckForge brand │ No branding  │ Custom domain│ Custom domain│
│ No analytics    │ Basic analyt.│ Full analyt. │ Full + API   │
│ No collaboration│ 3 editors    │ Unlimited    │ Unlimited    │
│ No import       │ All imports  │ All imports  │ Priority AI  │
│ Community supp. │ Email support│ Priority     │ Dedicated    │
└─────────────────┴──────────────┴──────────────┴──────────────┘
19. Complete File Structure
text

D:\DeckForge\
├── frontend/
│   ├── public/
│   │   ├── favicon.ico
│   │   ├── og-image.png
│   │   └── templates/                    # Template thumbnails
│   │
│   ├── src/
│   │   ├── main.tsx                      # Entry point
│   │   ├── App.tsx                       # Router + providers (~100 lines)
│   │   │
│   │   ├── types/
│   │   │   ├── index.ts                  # All TypeScript interfaces
│   │   │   ├── deck.ts                   # Deck, Card, Block types
│   │   │   ├── user.ts                   # User types
│   │   │   ├── theme.ts                  # Theme types
│   │   │   └── api.ts                    # API request/response types
│   │   │
│   │   ├── stores/
│   │   │   ├── authStore.ts              # Auth state (Zustand)
│   │   │   ├── deckStore.ts              # Deck/card/block state
│   │   │   ├── uiStore.ts               # UI state (modals, panels)
│   │   │   └── collaborationStore.ts     # Real-time collab state
│   │   │
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── LoginPage.tsx
│   │   │   │   ├── SignupPage.tsx
│   │   │   │   └── ForgotPasswordPage.tsx
│   │   │   ├── dashboard/
│   │   │   │   ├── DashboardPage.tsx
│   │   │   │   ├── DeckCard.tsx
│   │   │   │   └── DashboardFilters.tsx
│   │   │   ├── editor/
│   │   │   │   ├── EditorPage.tsx        # Main editor page
│   │   │   │   ├── EditorHeader.tsx      # Toolbar
│   │   │   │   ├── CardSidebar.tsx       # Card navigation
│   │   │   │   ├── CardCanvas.tsx        # Main editing area
│   │   │   │   ├── BlockRenderer.tsx     # Renders individual blocks
│   │   │   │   └── PropertyPanel.tsx     # Block/card properties
│   │   │   ├── presenter/
│   │   │   │   ├── PresentationPage.tsx
│   │   │   │   ├── PresenterView.tsx
│   │   │   │   └── SpeakerNotes.tsx
│   │   │   ├── viewer/
│   │   │   │   ├── PublicViewerPage.tsx
│   │   │   │   └── EmbedViewerPage.tsx
│   │   │   ├── analytics/
│   │   │   │   ├── AnalyticsPage.tsx
│   │   │   │   └── AnalyticsCharts.tsx
│   │   │   ├── templates/
│   │   │   │   ├── TemplatesPage.tsx
│   │   │   │   └── TemplateCard.tsx
│   │   │   └── settings/
│   │   │       ├── SettingsPage.tsx
│   │   │       ├── ProfileSettings.tsx
│   │   │       ├── BillingSettings.tsx
│   │   │       └── PreferenceSettings.tsx
│   │   │
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Select.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── Toast.tsx
│   │   │   │   ├── Tooltip.tsx
│   │   │   │   ├── Avatar.tsx
│   │   │   │   ├── Spinner.tsx
│   │   │   │   ├── Skeleton.tsx
│   │   │   │   ├── Dropdown.tsx
│   │   │   │   └── ErrorBoundary.tsx
│   │   │   │
│   │   │   ├── blocks/                   # Block type renderers
│   │   │   │   ├── HeadingBlock.tsx
│   │   │   │   ├── TextBlock.tsx
│   │   │   │   ├── ListBlock.tsx
│   │   │   │   ├── ImageBlock.tsx
│   │   │   │   ├── ChartBlock.tsx
│   │   │   │   ├── TableBlock.tsx
│   │   │   │   ├── StatBlock.tsx
│   │   │   │   ├── QuoteBlock.tsx
│   │   │   │   ├── CalloutBlock.tsx
│   │   │   │   ├── TimelineBlock.tsx
│   │   │   │   ├── ComparisonBlock.tsx
│   │   │   │   ├── EmbedBlock.tsx
│   │   │   │   ├── CodeBlock.tsx
│   │   │   │   ├── EquationBlock.tsx
│   │   │   │   ├── ColumnsBlock.tsx
│   │   │   │   ├── ButtonBlock.tsx
│   │   │   │   ├── DividerBlock.tsx
│   │   │   │   └── index.ts              # Block registry
│   │   │   │
│   │   │   ├── editor/
│   │   │   │   ├── Toolbar.tsx
│   │   │   │   ├── SlashMenu.tsx         # "/" command menu
│   │   │   │   ├── BlockDragHandle.tsx
│   │   │   │   ├── BlockToolbar.tsx      # Per-block actions
│   │   │   │   ├── InlineFormatBar.tsx   # Text formatting
│   │   │   │   └── CardBackground.tsx    # Background picker
│   │   │   │
│   │   │   ├── ai/
│   │   │   │   ├── AIPanel.tsx           # Right sidebar AI panel
│   │   │   │   ├── AIChatHistory.tsx
│   │   │   │   ├── AIQuickActions.tsx
│   │   │   │   ├── GenerationModal.tsx   # Generate new deck
│   │   │   │   ├── OutlineEditor.tsx     # Edit generated outline
│   │   │   │   ├── ProgressOverlay.tsx   # Generation progress
│   │   │   │   └── ImageSearchModal.tsx  # AI image search/generate
│   │   │   │
│   │   │   ├── theme/
│   │   │   │   ├── ThemePicker.tsx
│   │   │   │   ├── ColorPicker.tsx
│   │   │   │   ├── FontPicker.tsx
│   │   │   │   └── ThemePreview.tsx
│   │   │   │
│   │   │   ├── export/
│   │   │   │   ├── ExportModal.tsx
│   │   │   │   └── ExportProgress.tsx
│   │   │   │
│   │   │   ├── sharing/
│   │   │   │   ├── ShareModal.tsx
│   │   │   │   ├── CollaboratorList.tsx
│   │   │   │   └── EmbedCode.tsx
│   │   │   │
│   │   │   └── collaboration/
│   │   │       ├── CursorPresence.tsx    # Show other users' cursors
│   │   │       ├── UserAvatars.tsx       # Online users
│   │   │       └── CommentThread.tsx
│   │   │
│   │   ├── editor/                       # TipTap editor config
│   │   │   ├── EditorProvider.tsx
│   │   │   ├── extensions/
│   │   │   │   ├── SlashCommand.ts
│   │   │   │   ├── AICommand.ts
│   │   │   │   ├── ChartBlock.ts
│   │   │   │   ├── StatCardBlock.ts
│   │   │   │   ├── CalloutBlock.ts
│   │   │   │   ├── ImageBlock.ts
│   │   │   │   ├── EmbedBlock.ts
│   │   │   │   ├── ColumnsBlock.ts
│   │   │   │   └── EquationBlock.ts
│   │   │   └── utils/
│   │   │       ├── blockConverters.ts    # TipTap ↔ Block conversion
│   │   │       └── suggestions.ts
│   │   │
│   │   ├── services/
│   │   │   ├── api.ts                    # Axios/fetch wrapper
│   │   │   ├── auth.ts                   # Auth API calls
│   │   │   ├── decks.ts                  # Deck CRUD
│   │   │   ├── generation.ts             # AI generation + SSE
│   │   │   ├── aiEditor.ts              # AI editing calls
│   │   │   ├── media.ts                  # Image upload/search
│   │   │   ├── export.ts                # Export API calls
│   │   │   ├── sharing.ts               # Sharing API calls
│   │   │   ├── analytics.ts             # Analytics tracking
│   │   │   └── websocket.ts             # WebSocket client
│   │   │
│   │   ├── hooks/
│   │   │   ├── useKeyboardShortcuts.ts
│   │   │   ├── useAutoSave.ts
│   │   │   ├── useMediaQuery.ts
│   │   │   ├── useDebounce.ts
│   │   │   ├── useDragAndDrop.ts
│   │   │   └── useIntersectionObserver.ts
│   │   │
│   │   ├── constants/
│   │   │   ├── themes.ts                 # Theme definitions (20+)
│   │   │   ├── blockTypes.ts             # Block type registry
│   │   │   ├── layouts.ts                # Layout definitions
│   │   │   ├── models.ts                 # AI model list
│   │   │   ├── templates.ts              # Template definitions
│   │   │   └── shortcuts.ts              # Keyboard shortcuts
│   │   │
│   │   ├── utils/
│   │   │   ├── sanitize.ts              # DOMPurify wrapper
│   │   │   ├── validation.ts            # Input validation
│   │   │   ├── formatters.ts            # Date, number formatters
│   │   │   ├── colors.ts                # Color manipulation
│   │   │   ├── id.ts                    # UUID generation
│   │   │   └── cn.ts                    # clsx/tailwind-merge
│   │   │
│   │   └── styles/
│   │       ├── index.css                 # Tailwind + globals
│   │       ├── editor.css                # Editor-specific styles
│   │       └── themes.css                # Theme CSS variables
│   │
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   └── postcss.config.js
│
├── backend/
│   ├── app/
│   │   ├── main.py                       # FastAPI app creation
│   │   ├── config.py                     # Settings/env vars
│   │   ├── database.py                   # SQLAlchemy setup
│   │   │
│   │   ├── models/                       # SQLAlchemy models
│   │   │   ├── user.py
│   │   │   ├── deck.py
│   │   │   ├── card.py
│   │   │   ├── block.py
│   │   │   ├── share.py
│   │   │   ├── comment.py
│   │   │   ├── analytics.py
│   │   │   ├── media.py
│   │   │   ├── template.py
│   │   │   └── usage.py
│   │   │
│   │   ├── schemas/                      # Pydantic schemas
│   │   │   ├── auth.py
│   │   │   ├── deck.py
│   │   │   ├── card.py
│   │   │   ├── block.py
│   │   │   ├── generation.py
│   │   │   ├── export.py
│   │   │   ├── sharing.py
│   │   │   └── analytics.py
│   │   │
│   │   ├── api/
│   │   │   ├── deps.py                   # Dependency injection
│   │   │   └── routes/
│   │   │       ├── auth.py
│   │   │       ├── decks.py
│   │   │       ├── cards.py
│   │   │       ├── blocks.py
│   │   │       ├── generation.py
│   │   │       ├── ai_edit.py
│   │   │       ├── media.py
│   │   │       ├── export.py
│   │   │       ├── sharing.py
│   │   │       ├── collaboration.py
│   │   │       ├── comments.py
│   │   │       ├── analytics.py
│   │   │       ├── templates.py
│   │   │       ├── import_.py
│   │   │       ├── billing.py
│   │   │       └── models.py
│   │   │
│   │   ├── services/
│   │   │   ├── auth_service.py
│   │   │   ├── ai_service.py             # Multi-model AI client
│   │   │   ├── generation_pipeline.py    # 3-stage generation
│   │   │   ├── ai_editor_service.py      # AI block/card editing
│   │   │   ├── image_service.py          # Unsplash + DALL-E + upload
│   │   │   ├── export_engine.py          # PPTX/PDF/HTML export
│   │   │   ├── sharing_service.py
│   │   │   ├── analytics_service.py
│   │   │   ├── import_service.py         # PPTX/PDF/URL import
│   │   │   ├── template_service.py
│   │   │   ├── version_service.py
│   │   │   ├── billing_service.py
│   │   │   └── cache_service.py          # Redis caching
│   │   │
│   │   ├── middleware/
│   │   │   ├── auth.py                   # JWT verification
│   │   │   ├── rate_limit.py
│   │   │   ├── logging.py
│   │   │   └── cors.py
│   │   │
│   │   ├── core/
│   │   │   ├── security.py               # Password hashing, JWT
│   │   │   ├── prompts.py                # AI prompt templates
│   │   │   └── constants.py
│   │   │
│   │   └── workers/                      # Background jobs
│   │       ├── export_worker.py
│   │       ├── image_worker.py
│   │       └── analytics_worker.py
│   │
│   ├── migrations/                       # Alembic
│   │   ├── env.py
│   │   └── versions/
│   │
│   ├── tests/
│   │   ├── test_auth.py
│   │   ├── test_generation.py
│   │   ├── test_export.py
│   │   ├── test_sharing.py
│   │   └── test_ai.py
│   │
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── alembic.ini
│   └── pyproject.toml
│
├── docker-compose.yml
├── .github/
│   └── workflows/
│       ├── frontend-ci.yml
│       ├── backend-ci.yml
│       └── deploy.yml
│
├── ARCHITECTURE.md
└── README.md
20. Implementation Timeline
text

┌─────────────────────────────────────────────────────────────────────────────┐
│                    IMPLEMENTATION TIMELINE (32 WEEKS)                       │
└─────────────────────────────────────────────────────────────────────────────┘

PHASE 1: FOUNDATION (Weeks 1-4) ████████░░░░░░░░░░░░░░░░░░░░░░░░
──────────────────────────────────
Week 1:  TypeScript migration + project restructure
Week 2:  Zustand stores + React Router + page shells
Week 3:  Auth system (backend JWT + Google OAuth + frontend)
Week 4:  Dashboard page + deck CRUD + database schema + Alembic

DELIVERABLE: Users can sign up, log in, create/delete decks

PHASE 2: AI PIPELINE (Weeks 5-10) ░░░░████████████░░░░░░░░░░░░░░░░
──────────────────────────────────
Week 5:  Outline generation (Stage 1) — backend prompt engineering
Week 6:  Outline editor UI — drag/reorder/edit/toggle
Week 7:  Card generation (Stage 2) — streaming SSE backend
Week 8:  Progressive card display — frontend SSE consumer
Week 9:  Image enrichment (Stage 3) — Unsplash integration
Week 10: AI image generation — DALL-E / SDXL integration

DELIVERABLE: Full Gamma-style 3-stage generation pipeline

PHASE 3: BLOCK EDITOR (Weeks 8-16) ░░░░░░░░████████████████░░░░░░░░
──────────────────────────────────
Week 8:  TipTap setup + basic blocks (heading, text, list)
Week 9:  Slash command menu + block insertion
Week 10: Image block + chart block (Recharts)
Week 11: Stat card + timeline + comparison + table blocks
Week 12: Quote + callout + embed + equation blocks
Week 13: Drag-and-drop block reordering + card reordering
Week 14: Card layout system (columns, split views)
Week 15: AI inline editing 


1. Implementation Timeline — Weeks 16-32 (Missing Portion)
The blueprint cuts off at Week 15. Here's the rest:

text

PHASE 3 COMPLETION (Weeks 15-18) ░░░░░░░░░░░░░░████████░░░░░░░░░░░░
──────────────────────────────────
Week 15: AI inline editing (edit block, edit card, quick actions)
Week 16: Card background picker (solid, gradient, image, pattern)
Week 17: Undo/redo system (operation-based, not snapshot-based)
Week 18: Auto-save pipeline (debounced → API → conflict resolution)

DELIVERABLE: Full block editor with AI editing, comparable to Gamma

PHASE 4: EXPORT + PRESENT (Weeks 18-22) ░░░░░░░░░░░░░░░░░░████████░░░░░░
──────────────────────────────────
Week 18: Presentation mode (fullscreen, card-by-card, keyboard nav)
Week 19: Speaker notes window (dual-screen presenter view)
Week 20: PPTX export (block → shape mapping for all block types)
Week 21: PDF export (Playwright render → PDF) + image export
Week 22: HTML export (self-contained static site per deck)

DELIVERABLE: Users can present, export to all formats

PHASE 5: SHARING + PUBLIC VIEWER (Weeks 22-26) ░░░░░░░░░░░░░░░░░░░░░░████████
──────────────────────────────────
Week 22: Share link generation (short IDs, password protection)
Week 23: Public viewer page (responsive, SEO meta tags, OG images)
Week 24: Embed viewer (iframe-friendly, responsive, autoplay option)
Week 25: Analytics tracking (view events, card dwell time, referrers)
Week 26: Analytics dashboard UI (charts, funnel, geographic)

DELIVERABLE: Full sharing, embedding, and analytics pipeline

PHASE 6: IMPORT + TEMPLATES (Weeks 26-28) ░░░░░░░░░░░░░░░░░░░░░░░░░░████░░
──────────────────────────────────
Week 26: PPTX import (text + images + tables extraction)
Week 27: PDF import + URL import (trafilatura + AI structuring)
Week 28: Template gallery (20 built-in templates, "use" flow)

DELIVERABLE: Users can import existing content + start from templates

PHASE 7: BILLING + POLISH (Weeks 28-32) ░░░░░░░░░░░░░░░░░░░░░░░░░░░░████
──────────────────────────────────
Week 29: Stripe integration (checkout, webhooks, plan management)
Week 30: Usage enforcement (credit system, limits per tier)
Week 31: Email system (welcome, invite, password reset, weekly digest)
Week 32: Mobile responsive pass + accessibility audit + launch prep

DELIVERABLE: Monetization-ready product, launchable on Product Hunt
2. Migration Strategy — Current DeckForge → New Architecture
This is completely missing from the blueprint. You can't rebuild from scratch — you need a migration path:

text

┌─────────────────────────────────────────────────────────────────────────────┐
│              MIGRATION STRATEGY: CURRENT → NEW ARCHITECTURE                │
└─────────────────────────────────────────────────────────────────────────────┘

APPROACH: STRANGLER FIG PATTERN
───────────────────────────────
Don't rewrite everything at once. Wrap the old system and replace
piece by piece.

STEP 1 (Week 1): PARALLEL SETUP
├── Keep current App.jsx working
├── Add TypeScript config (allowJs: true for gradual migration)
├── Add React Router wrapping the existing app at "/"
├── Add new pages at new routes (/dashboard, /login)
├── Both old and new coexist

STEP 2 (Week 2-3): EXTRACT STATE
├── Move presentation state → deckStore (Zustand)
├── Move UI state → uiStore
├── App.jsx reads from stores instead of local useState
├── Components gradually import from stores
├── Test: everything still works exactly as before

STEP 3 (Week 4-5): EXTRACT COMPONENTS
├── Move layout components from App.jsx → src/components/blocks/
├── Move API calls → src/services/
├── Move constants → src/constants/
├── App.jsx shrinks from 1459 → ~300 lines
├── Test after each extraction

STEP 4 (Week 6+): NEW FEATURES ON NEW ARCHITECTURE
├── All new features (auth, generation pipeline, editor) built 
│   on new architecture
├── Old template-mode rendering still works via compatibility layer
├── Gradually convert old template layouts → new block system

COMPATIBILITY LAYER:
────────────────────
// Convert old slide format to new card/block format
function convertLegacySlide(slide: LegacySlide): Card {
    const blocks: Block[] = [];
    
    if (slide.content?.heading) {
        blocks.push({
            id: generateId(),
            type: 'heading',
            content: { 
                type: 'heading', 
                level: 1, 
                text: slide.content.heading,
                subtitle: slide.content.subheading 
            },
            style: { alignment: 'left' },
            order: 0
        });
    }
    
    if (slide.content?.bullets) {
        blocks.push({
            id: generateId(),
            type: 'bullet_list',
            content: { 
                type: 'bullet_list', 
                items: slide.content.bullets.map(b => ({ text: b })) 
            },
            style: { alignment: 'left' },
            order: 1
        });
    }
    
    if (slide.content?.stats) {
        blocks.push({
            id: generateId(),
            type: 'stat_card',
            content: { 
                type: 'stat_card', 
                stats: slide.content.stats 
            },
            style: { alignment: 'center' },
            order: 1
        });
    }
    
    // ... handle all 11 legacy layout types
    
    return {
        id: generateId(),
        deck_id: '',
        order: 0,
        layout: mapLegacyLayout(slide.layout),
        background: parseGradient(slide.gradient),
        blocks,
        speaker_notes: slide.content?.speaker_notes || '',
        transition: { type: 'fade', duration: 300 },
        metadata: { ai_generated: true }
    };
}

// Map all 11 legacy layouts to new layout system
function mapLegacyLayout(legacy: string): CardLayout {
    const map: Record<string, CardLayout> = {
        'hero_center': 'full',
        'hero_split': 'two-column',
        'content_bullets': 'full',
        'two_column': 'two-column',
        'three_column': 'three-column',
        'image_full': 'hero-image-full',
        'quote': 'full',
        'stats_grid': 'full',
        'timeline': 'full',
        'comparison': 'full',
        'closing': 'full',
        'code': 'full'
    };
    return map[legacy] || 'full';
}
3. Auto-Save System (Implementation Detail Missing)
The blueprint mentions auto-save but never specifies how:

TypeScript

// src/hooks/useAutoSave.ts

import { useEffect, useRef, useCallback } from 'react';
import { useDeckStore } from '../stores/deckStore';
import { saveDeck } from '../services/decks';
import { useDebounce } from './useDebounce';

interface AutoSaveState {
  status: 'saved' | 'saving' | 'unsaved' | 'error' | 'offline';
  lastSavedAt: Date | null;
  retryCount: number;
}

export function useAutoSave() {
  const deck = useDeckStore(state => state.deck);
  const [saveState, setSaveState] = useState<AutoSaveState>({
    status: 'saved',
    lastSavedAt: null,
    retryCount: 0
  });
  
  // Track the last saved version to detect changes
  const lastSavedVersionRef = useRef<string>('');
  const saveTimeoutRef = useRef<NodeJS.Timeout>();
  
  // Serialize deck for comparison (exclude non-data fields)
  const deckFingerprint = useMemo(() => {
    if (!deck) return '';
    return JSON.stringify({
      title: deck.title,
      theme: deck.theme,
      cards: deck.cards
    });
  }, [deck]);
  
  // Debounced save — triggers 1.5s after last change
  const debouncedSave = useDebounce(async () => {
    if (!deck || deckFingerprint === lastSavedVersionRef.current) return;
    
    setSaveState(prev => ({ ...prev, status: 'saving' }));
    
    try {
      await saveDeck(deck.id, {
        title: deck.title,
        theme: deck.theme,
        cards: deck.cards,
        version: deck.version
      });
      
      lastSavedVersionRef.current = deckFingerprint;
      setSaveState({
        status: 'saved',
        lastSavedAt: new Date(),
        retryCount: 0
      });
    } catch (error: any) {
      if (error.status === 409) {
        // VERSION CONFLICT — someone else edited
        // Show conflict resolution modal
        setSaveState(prev => ({ ...prev, status: 'error' }));
        handleConflict(error.data.server_version);
      } else if (!navigator.onLine) {
        // OFFLINE — queue for later
        setSaveState(prev => ({ ...prev, status: 'offline' }));
        queueOfflineSave(deck);
      } else {
        // RETRY with exponential backoff
        const retryCount = saveState.retryCount + 1;
        if (retryCount <= 3) {
          setSaveState(prev => ({ ...prev, status: 'error', retryCount }));
          setTimeout(() => debouncedSave(), Math.pow(2, retryCount) * 1000);
        }
      }
    }
  }, 1500);
  
  // Trigger save on deck changes
  useEffect(() => {
    if (deckFingerprint !== lastSavedVersionRef.current) {
      setSaveState(prev => ({ ...prev, status: 'unsaved' }));
      debouncedSave();
    }
  }, [deckFingerprint]);
  
  // Save before tab close
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saveState.status === 'unsaved' || saveState.status === 'saving') {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes.';
        // Attempt sync save via sendBeacon
        navigator.sendBeacon(
          `${API_BASE}/api/decks/${deck?.id}/save`,
          JSON.stringify({ cards: deck?.cards, version: deck?.version })
        );
      }
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [saveState.status, deck]);
  
  // Offline queue
  function queueOfflineSave(deck: Deck) {
    const queue = JSON.parse(localStorage.getItem('offline_save_queue') || '[]');
    queue.push({ deckId: deck.id, data: deck, timestamp: Date.now() });
    localStorage.setItem('offline_save_queue', JSON.stringify(queue));
    
    // Process queue when back online
    window.addEventListener('online', processOfflineQueue, { once: true });
  }
  
  async function processOfflineQueue() {
    const queue = JSON.parse(localStorage.getItem('offline_save_queue') || '[]');
    for (const item of queue) {
      try {
        await saveDeck(item.deckId, item.data);
      } catch {
        // Leave in queue for next attempt
        continue;
      }
    }
    localStorage.removeItem('offline_save_queue');
    setSaveState(prev => ({ ...prev, status: 'saved' }));
  }
  
  return saveState;
}
Backend conflict detection:

Python

# backend/app/api/routes/decks.py

@router.put("/api/decks/{deck_id}")
async def update_deck(
    deck_id: str,
    update: DeckUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    deck = db.query(Deck).filter(Deck.id == deck_id).first()
    
    if not deck:
        raise HTTPException(404, "Deck not found")
    
    if deck.user_id != user.id:
        raise HTTPException(403, "Not authorized")
    
    # OPTIMISTIC LOCKING — check version
    if update.version and update.version < deck.version:
        raise HTTPException(
            409,
            detail={
                "message": "Deck has been modified by another session",
                "server_version": deck.version,
                "your_version": update.version
            }
        )
    
    # Apply updates
    deck.title = update.title or deck.title
    deck.theme = update.theme or deck.theme
    deck.version += 1
    deck.updated_at = datetime.utcnow()
    
    # Update cards (full replace strategy)
    if update.cards is not None:
        # Delete existing cards and blocks
        db.query(Block).filter(
            Block.card_id.in_([c.id for c in deck.cards])
        ).delete(synchronize_session=False)
        db.query(Card).filter(Card.deck_id == deck_id).delete(
            synchronize_session=False
        )
        
        # Insert new cards and blocks
        for card_data in update.cards:
            card = Card(**card_data.dict(exclude={'blocks'}))
            card.deck_id = deck_id
            db.add(card)
            
            for block_data in card_data.blocks:
                block = Block(**block_data.dict())
                block.card_id = card.id
                db.add(block)
    
    db.commit()
    return deck.to_dict()
4. Email System (Completely Missing)
No email service is mentioned anywhere. You need it for:

text

├── Welcome email (on signup)
├── Email verification
├── Password reset
├── Collaboration invite ("X invited you to edit Y")
├── Comment notification ("X commented on your deck")
├── Weekly digest ("Your decks got 150 views this week")
├── Export ready notification (for async exports)
└── Billing emails (receipt, failed payment, plan change)
Python

# backend/app/services/email_service.py

import resend  # or sendgrid, ses

class EmailService:
    def __init__(self):
        resend.api_key = os.getenv("RESEND_API_KEY")
        self.from_email = "DeckForge <noreply@deckforge.app>"
    
    async def send_welcome(self, user_email: str, user_name: str):
        resend.Emails.send({
            "from": self.from_email,
            "to": user_email,
            "subject": "Welcome to DeckForge 🚀",
            "html": self._render_template("welcome", {
                "name": user_name,
                "dashboard_url": "https://deckforge.app/dashboard"
            })
        })
    
    async def send_password_reset(self, user_email: str, reset_token: str):
        reset_url = f"https://deckforge.app/reset-password?token={reset_token}"
        resend.Emails.send({
            "from": self.from_email,
            "to": user_email,
            "subject": "Reset your DeckForge password",
            "html": self._render_template("password_reset", {
                "reset_url": reset_url,
                "expires_in": "1 hour"
            })
        })
    
    async def send_collaboration_invite(
        self, inviter_name: str, invitee_email: str, 
        deck_title: str, deck_url: str, role: str
    ):
        resend.Emails.send({
            "from": self.from_email,
            "to": invitee_email,
            "subject": f"{inviter_name} invited you to collaborate on '{deck_title}'",
            "html": self._render_template("collaboration_invite", {
                "inviter_name": inviter_name,
                "deck_title": deck_title,
                "deck_url": deck_url,
                "role": role
            })
        })
    
    async def send_weekly_digest(self, user_email: str, stats: dict):
        if stats['total_views'] == 0:
            return  # Don't spam inactive users
        
        resend.Emails.send({
            "from": self.from_email,
            "to": user_email,
            "subject": f"Your DeckForge week: {stats['total_views']} views",
            "html": self._render_template("weekly_digest", stats)
        })
    
    def _render_template(self, template_name: str, context: dict) -> str:
        from jinja2 import Environment, FileSystemLoader
        env = Environment(loader=FileSystemLoader("app/email_templates"))
        template = env.get_template(f"{template_name}.html")
        return template.render(**context)
Add to file structure:

text

backend/
├── app/
│   ├── services/
│   │   └── email_service.py          # ← ADD
│   ├── email_templates/              # ← ADD
│   │   ├── base.html                 # Base template with header/footer
│   │   ├── welcome.html
│   │   ├── password_reset.html
│   │   ├── collaboration_invite.html
│   │   ├── comment_notification.html
│   │   └── weekly_digest.html
│   └── workers/
│       └── email_worker.py           # ← ADD (async email sending)
Environment variable needed:

text

RESEND_API_KEY=re_...
5. Monitoring & Observability (Completely Missing)
text

┌─────────────────────────────────────────────────────────────────────────────┐
│                    MONITORING STACK                                          │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│ ERROR TRACKING   │   │ PRODUCT ANALYTICS│   │ INFRASTRUCTURE   │
│                  │   │                  │   │                  │
│ Sentry           │   │ PostHog          │   │ Better Uptime    │
│ • Frontend JS    │   │ • User actions   │   │ • Uptime checks  │
│ • Backend Python │   │ • Feature usage  │   │ • Status page    │
│ • Source maps    │   │ • Funnels        │   │ • Alerts         │
│ • Performance    │   │ • Retention      │   │                  │
│ • Release track  │   │ • Self-hosted OK │   │ OR UptimeRobot   │
│                  │   │                  │   │ (free tier)      │
│ $26/mo (Team)    │   │ $0 (self-host)   │   │ $0-7/mo          │
│ or $0 (free 5K)  │   │ or $0 (free 1M)  │   │                  │
└──────────────────┘   └──────────────────┘   └──────────────────┘
TypeScript

// src/services/monitoring.ts — Frontend

import * as Sentry from '@sentry/react';
import posthog from 'posthog-js';

// ── SENTRY SETUP ──────────────────────────────────────────
export function initSentry() {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.MODE,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({
        maskAllText: false,
        blockAllMedia: false,
      }),
    ],
    tracesSampleRate: 0.1,         // 10% of transactions
    replaysSessionSampleRate: 0.01, // 1% of sessions
    replaysOnErrorSampleRate: 1.0,  // 100% of error sessions
  });
}

// ── POSTHOG SETUP ─────────────────────────────────────────
export function initPostHog() {
  posthog.init(import.meta.env.VITE_POSTHOG_KEY, {
    api_host: 'https://app.posthog.com',
    capture_pageview: true,
    capture_pageleave: true,
  });
}

// ── TRACKING EVENTS ───────────────────────────────────────
export const track = {
  deckCreated: (method: 'ai' | 'template' | 'blank' | 'import') => {
    posthog.capture('deck_created', { method });
  },
  
  generationStarted: (config: { topic: string; cards: number; model: string }) => {
    posthog.capture('generation_started', config);
  },
  
  generationCompleted: (duration_ms: number, card_count: number) => {
    posthog.capture('generation_completed', { duration_ms, card_count });
  },
  
  generationFailed: (error: string) => {
    posthog.capture('generation_failed', { error });
    Sentry.captureMessage(`Generation failed: ${error}`, 'warning');
  },
  
  blockAdded: (blockType: string, method: 'slash_menu' | 'toolbar' | 'ai') => {
    posthog.capture('block_added', { block_type: blockType, method });
  },
  
  aiEditUsed: (action: string) => {
    posthog.capture('ai_edit_used', { action });
  },
  
  exportCompleted: (format: 'pptx' | 'pdf' | 'html' | 'images') => {
    posthog.capture('export_completed', { format });
  },
  
  shareCreated: () => {
    posthog.capture('share_link_created');
  },
  
  presentationStarted: () => {
    posthog.capture('presentation_started');
  },
  
  userIdentified: (user: { id: string; email: string; plan: string }) => {
    posthog.identify(user.id, { email: user.email, plan: user.plan });
    Sentry.setUser({ id: user.id, email: user.email });
  }
};
Python

# backend/app/middleware/logging.py

import sentry_sdk
from sentry_sdk.integrations.fastapi import FastApiIntegration
from sentry_sdk.integrations.sqlalchemy import SqlalchemyIntegration
import structlog
import time

# ── SENTRY BACKEND ────────────────────────────────────────
def init_sentry():
    sentry_sdk.init(
        dsn=os.getenv("SENTRY_DSN"),
        environment=os.getenv("ENVIRONMENT", "development"),
        integrations=[
            FastApiIntegration(transaction_style="endpoint"),
            SqlalchemyIntegration(),
        ],
        traces_sample_rate=0.1,
    )

# ── STRUCTURED LOGGING ────────────────────────────────────
logger = structlog.get_logger()

class RequestLoggingMiddleware:
    """Log every request with timing and context."""
    
    async def __call__(self, request, call_next):
        start = time.time()
        
        response = await call_next(request)
        
        duration_ms = (time.time() - start) * 1000
        
        logger.info(
            "request",
            method=request.method,
            path=request.url.path,
            status=response.status_code,
            duration_ms=round(duration_ms, 2),
            user_id=getattr(request.state, 'user_id', None),
        )
        
        # Alert on slow requests
        if duration_ms > 5000:
            logger.warning(
                "slow_request",
                path=request.url.path,
                duration_ms=duration_ms
            )
        
        return response

# ── AI COST TRACKING ──────────────────────────────────────
class AIMetrics:
    """Track AI API costs and performance."""
    
    @staticmethod
    async def track_generation(
        model: str, 
        input_tokens: int, 
        output_tokens: int,
        duration_ms: float,
        success: bool
    ):
        logger.info(
            "ai_generation",
            model=model,
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            duration_ms=duration_ms,
            success=success,
            estimated_cost=AIMetrics._estimate_cost(model, input_tokens, output_tokens)
        )
    
    @staticmethod
    def _estimate_cost(model: str, input_tokens: int, output_tokens: int) -> float:
        rates = {
            "gemini-1.5-flash": {"input": 0.075 / 1_000_000, "output": 0.30 / 1_000_000},
            "gemini-1.5-pro": {"input": 1.25 / 1_000_000, "output": 5.00 / 1_000_000},
            "gpt-4o-mini": {"input": 0.15 / 1_000_000, "output": 0.60 / 1_000_000},
            "gpt-4o": {"input": 2.50 / 1_000_000, "output": 10.00 / 1_000_000},
        }
        r = rates.get(model, rates["gemini-1.5-flash"])
        return input_tokens * r["input"] + output_tokens * r["output"]
6. Error Handling Patterns (Missing Entirely)
TypeScript

// src/components/common/ErrorBoundary.tsx

import { Component, ReactNode } from 'react';
import * as Sentry from '@sentry/react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error) => void;
  level?: 'page' | 'card' | 'block';  // Determines what to show
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    Sentry.captureException(error, { extra: { componentStack: info.componentStack } });
    this.props.onError?.(error);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      
      switch (this.props.level) {
        case 'page':
          return <PageErrorFallback error={this.state.error} onRetry={() => this.setState({ hasError: false })} />;
        case 'card':
          return <CardErrorFallback error={this.state.error} onRetry={() => this.setState({ hasError: false })} />;
        case 'block':
          return <BlockErrorFallback error={this.state.error} onRetry={() => this.setState({ hasError: false })} />;
        default:
          return <GenericErrorFallback />;
      }
    }
    return this.props.children;
  }
}

// ── USAGE IN EDITOR ──────────────────────────────────────
// Every card gets its own error boundary
function CardCanvas({ cards }: { cards: Card[] }) {
  return (
    <>
      {cards.map(card => (
        <ErrorBoundary key={card.id} level="card" onError={(e) => {
          track.cardRenderError(card.id, e.message);
        }}>
          <CardRenderer card={card} />
        </ErrorBoundary>
      ))}
    </>
  );
}

// Every block gets its own error boundary
function CardRenderer({ card }: { card: Card }) {
  return (
    <div className="card">
      {card.blocks.map(block => (
        <ErrorBoundary key={block.id} level="block">
          <BlockRenderer block={block} />
        </ErrorBoundary>
      ))}
    </div>
  );
}
Python

# backend/app/services/ai_service.py — AI response error handling

import re
import json

class AIResponseParser:
    """
    Robust parser for AI responses that handles all common failure modes.
    """
    
    @staticmethod
    def parse_json_response(raw: str, expected_keys: list[str] = None) -> dict:
        """
        Try multiple strategies to extract valid JSON from AI response.
        """
        
        # Strategy 1: Direct parse
        try:
            data = json.loads(raw.strip())
            if expected_keys and not all(k in data for k in expected_keys):
                raise ValueError(f"Missing keys: {set(expected_keys) - set(data.keys())}")
            return data
        except (json.JSONDecodeError, ValueError):
            pass
        
        # Strategy 2: Extract from markdown code blocks
        patterns = [
            r'```json\s*([\s\S]*?)```',
            r'```\s*([\s\S]*?)```',
            r'\{[\s\S]*\}',                    # First { to last }
            r'\[[\s\S]*\]',                    # First [ to last ]
        ]
        
        for pattern in patterns:
            match = re.search(pattern, raw)
            if match:
                try:
                    candidate = match.group(1) if match.lastindex else match.group(0)
                    data = json.loads(candidate.strip())
                    return data
                except (json.JSONDecodeError, IndexError):
                    continue
        
        # Strategy 3: Fix common JSON errors
        fixed = raw.strip()
        # Remove trailing commas
        fixed = re.sub(r',\s*([\]}])', r'\1', fixed)
        # Fix single quotes
        fixed = fixed.replace("'", '"')
        # Remove comments
        fixed = re.sub(r'//.*?\n', '\n', fixed)
        
        try:
            return json.loads(fixed)
        except json.JSONDecodeError:
            pass
        
        # Strategy 4: Give up, return error structure
        raise AIParseError(
            f"Could not parse AI response as JSON. "
            f"Raw response (first 500 chars): {raw[:500]}"
        )
    
    @staticmethod
    def validate_card_response(data: dict) -> dict:
        """Validate and fix a card generation response."""
        
        if 'blocks' not in data:
            # Maybe the response IS the blocks array
            if isinstance(data, list):
                data = {'blocks': data, 'speaker_notes': ''}
            else:
                data = {'blocks': [], 'speaker_notes': ''}
        
        valid_blocks = []
        for block in data.get('blocks', []):
            if not isinstance(block, dict):
                continue
            if 'type' not in block:
                continue
            if 'content' not in block:
                block['content'] = {}
            
            # Type-specific validation
            if block['type'] == 'heading':
                block['content'].setdefault('text', 'Untitled')
                block['content'].setdefault('level', 1)
                # Truncate overly long headings
                block['content']['text'] = block['content']['text'][:200]
            
            elif block['type'] == 'bullet_list':
                items = block['content'].get('items', [])
                if isinstance(items, list) and all(isinstance(i, str) for i in items):
                    # Convert string list to proper format
                    block['content']['items'] = [{'text': i} for i in items]
            
            elif block['type'] == 'chart':
                # Validate chart data structure
                chart_data = block['content'].get('data', {})
                if not chart_data.get('labels') or not chart_data.get('datasets'):
                    continue  # Skip malformed charts
            
            elif block['type'] == 'stat_card':
                stats = block['content'].get('stats', [])
                if not isinstance(stats, list) or len(stats) == 0:
                    continue
            
            valid_blocks.append(block)
        
        data['blocks'] = valid_blocks
        
        # Ensure at least one block exists
        if not data['blocks']:
            data['blocks'] = [{
                'type': 'heading',
                'content': {'type': 'heading', 'level': 1, 'text': 'Content Generation Error'},
                'style': {'alignment': 'center'},
                'order': 0
            }]
        
        return data


class AIParseError(Exception):
    pass
7. Keyboard Shortcuts System (Not Detailed)
TypeScript

// src/hooks/useKeyboardShortcuts.ts

interface Shortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  action: () => void;
  description: string;
  context: 'global' | 'editor' | 'presentation';
}

export function useKeyboardShortcuts() {
  const deck = useDeckStore(state => state.deck);
  const ui = useUIStore();
  
  const shortcuts: Shortcut[] = [
    // ── GLOBAL ────────────────────────────────────────
    { key: 'n', ctrl: true, action: () => ui.openModal('generate'), 
      description: 'New deck with AI', context: 'global' },
    { key: 's', ctrl: true, action: () => forceSave(), 
      description: 'Force save', context: 'global' },
    { key: 'z', ctrl: true, action: () => useDeckStore.getState().undo(), 
      description: 'Undo', context: 'global' },
    { key: 'z', ctrl: true, shift: true, action: () => useDeckStore.getState().redo(), 
      description: 'Redo', context: 'global' },
    { key: 'e', ctrl: true, action: () => ui.openModal('export'), 
      description: 'Export', context: 'global' },
    { key: '/', ctrl: true, action: () => ui.openModal('shortcuts'), 
      description: 'Show shortcuts', context: 'global' },
    
    // ── EDITOR ────────────────────────────────────────
    { key: 'Enter', ctrl: true, action: () => addCardAfterCurrent(), 
      description: 'New card after current', context: 'editor' },
    { key: 'Backspace', ctrl: true, shift: true, action: () => deleteCurrentCard(), 
      description: 'Delete current card', context: 'editor' },
    { key: 'd', ctrl: true, action: () => duplicateCurrentCard(), 
      description: 'Duplicate card', context: 'editor' },
    { key: 'ArrowUp', ctrl: true, action: () => moveCardUp(), 
      description: 'Move card up', context: 'editor' },
    { key: 'ArrowDown', ctrl: true, action: () => moveCardDown(), 
      description: 'Move card down', context: 'editor' },
    { key: 'k', ctrl: true, action: () => ui.toggleAIPanel(), 
      description: 'Toggle AI panel', context: 'editor' },
    { key: '.', ctrl: true, action: () => ui.toggleSidebar(), 
      description: 'Toggle sidebar', context: 'editor' },
    
    // ── PRESENTATION ──────────────────────────────────
    { key: 'F5', action: () => ui.enterPresentMode(), 
      description: 'Start presentation', context: 'global' },
    { key: 'Escape', action: () => ui.exitPresentMode(), 
      description: 'Exit presentation', context: 'presentation' },
    { key: 'ArrowRight', action: () => nextCard(), 
      description: 'Next card', context: 'presentation' },
    { key: 'ArrowLeft', action: () => prevCard(), 
      description: 'Previous card', context: 'presentation' },
    { key: 'b', action: () => toggleBlackScreen(), 
      description: 'Black screen', context: 'presentation' },
  ];
  
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't intercept when typing in inputs
      const target = e.target as HTMLElement;
      const isEditing = target.tagName === 'INPUT' || 
                        target.tagName === 'TEXTAREA' || 
                        target.isContentEditable;
      
      for (const shortcut of shortcuts) {
        if (shortcut.key.toLowerCase() !== e.key.toLowerCase()) continue;
        if (shortcut.ctrl && !e.ctrlKey && !e.metaKey) continue;
        if (shortcut.shift && !e.shiftKey) continue;
        if (shortcut.alt && !e.altKey) continue;
        
        // Skip editor shortcuts when not editing
        if (shortcut.context === 'editor' && ui.isPresentMode) continue;
        if (shortcut.context === 'presentation' && !ui.isPresentMode) continue;
        
        // Allow Ctrl shortcuts even when editing (save, undo, etc.)
        if (!shortcut.ctrl && isEditing) continue;
        
        e.preventDefault();
        shortcut.action();
        return;
      }
    };
    
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [shortcuts]);
  
  return shortcuts; // For rendering shortcut help modal
}
8. SEO for Public Presentations (Missing)
When someone shares a deck via link, the page needs proper SEO:

TypeScript

// src/pages/viewer/PublicViewerPage.tsx

import { Helmet } from 'react-helmet-async';

function PublicViewerPage() {
  const { shareId } = useParams();
  const { data: deck } = useQuery(['shared-deck', shareId], 
    () => fetchSharedDeck(shareId!)
  );
  
  if (!deck) return <Skeleton />;
  
  return (
    <>
      <Helmet>
        <title>{deck.title} | DeckForge</title>
        <meta name="description" content={deck.sharing.seo_description || 
          `${deck.title} — A presentation created with DeckForge`} />
        
        {/* Open Graph */}
        <meta property="og:title" content={deck.title} />
        <meta property="og:description" content={deck.sharing.seo_description || deck.title} />
        <meta property="og:image" content={deck.sharing.og_image_url || deck.thumbnail_url} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`https://deckforge.app/view/${shareId}`} />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={deck.title} />
        <meta name="twitter:image" content={deck.sharing.og_image_url || deck.thumbnail_url} />
        
        {/* No index if private */}
        {!deck.sharing.is_public && <meta name="robots" content="noindex" />}
      </Helmet>
      
      <PublicDeckViewer deck={deck} />
    </>
  );
}
Backend must render meta tags server-side for crawlers:

Python

# backend/app/api/routes/sharing.py

@router.get("/view/{share_id}")
async def public_view(share_id: str, request: Request):
    """
    Serve the public viewer page.
    For bots/crawlers: return HTML with meta tags.
    For browsers: return the SPA shell (React handles the rest).
    """
    
    user_agent = request.headers.get('user-agent', '').lower()
    is_bot = any(bot in user_agent for bot in [
        'googlebot', 'bingbot', 'slurp', 'duckduckbot', 
        'twitterbot', 'facebookexternalhit', 'linkedinbot',
        'slackbot', 'discordbot', 'whatsapp'
    ])
    
    if is_bot:
        share = db.query(DeckShare).filter(DeckShare.share_id == share_id).first()
        if not share or not share.is_public:
            raise HTTPException(404)
        
        deck = db.query(Deck).filter(Deck.id == share.deck_id).first()
        
        # Return pre-rendered HTML with meta tags for bots
        return HTMLResponse(f"""
        <!DOCTYPE html>
        <html>
        <head>
            <title>{deck.title} | DeckForge</title>
            <meta property="og:title" content="{deck.title}" />
            <meta property="og:description" content="{deck.description or deck.title}" />
            <meta property="og:image" content="{share.og_image_url or deck.thumbnail_url or ''}" />
            <meta property="og:url" content="https://deckforge.app/view/{share_id}" />
            <meta property="og:type" content="article" />
            <meta name="twitter:card" content="summary_large_image" />
        </head>
        <body>
            <h1>{deck.title}</h1>
            <!-- Card content for SEO -->
            {"".join(f'<section><h2>{card.blocks[0].content.get("text", "")}</h2></section>' 
              for card in deck.cards if card.blocks)}
        </body>
        </html>
        """)
    
    # For real browsers, serve the React SPA
    # (handled by frontend deployment, e.g., Vercel)
    return RedirectResponse(f"https://deckforge.app/view/{share_id}")
9. Rate Limiting Per Tier (Not Implemented)
Python

# backend/app/middleware/rate_limit.py

from fastapi import Request, HTTPException
import redis.asyncio as redis
from datetime import timedelta

class TierRateLimiter:
    """Rate limit based on user's subscription tier."""
    
    TIER_LIMITS = {
        'free': {
            'generate': {'count': 5, 'window': timedelta(days=30)},
            'ai_edit': {'count': 20, 'window': timedelta(days=30)},
            'ai_image': {'count': 0, 'window': timedelta(days=30)},
            'export': {'count': 10, 'window': timedelta(days=30)},
            'api_calls': {'count': 100, 'window': timedelta(hours=1)},
        },
        'pro': {
            'generate': {'count': 100, 'window': timedelta(days=30)},
            'ai_edit': {'count': 500, 'window': timedelta(days=30)},
            'ai_image': {'count': 50, 'window': timedelta(days=30)},
            'export': {'count': 1000, 'window': timedelta(days=30)},
            'api_calls': {'count': 1000, 'window': timedelta(hours=1)},
        },
        'team': {
            'generate': {'count': 500, 'window': timedelta(days=30)},
            'ai_edit': {'count': 2000, 'window': timedelta(days=30)},
            'ai_image': {'count': 200, 'window': timedelta(days=30)},
            'export': {'count': 10000, 'window': timedelta(days=30)},
            'api_calls': {'count': 5000, 'window': timedelta(hours=1)},
        },
        'enterprise': {
            # Unlimited — enforced at contract level
            'generate': {'count': 999999, 'window': timedelta(days=30)},
            'ai_edit': {'count': 999999, 'window': timedelta(days=30)},
            'ai_image': {'count': 999999, 'window': timedelta(days=30)},
            'export': {'count': 999999, 'window': timedelta(days=30)},
            'api_calls': {'count': 999999, 'window': timedelta(hours=1)},
        }
    }
    
    def __init__(self, redis_client: redis.Redis):
        self.redis = redis_client
    
    async def check_limit(
        self, user_id: str, user_plan: str, action: str
    ) -> dict:
        """
        Check if user has exceeded their rate limit for an action.
        Returns { allowed: bool, remaining: int, reset_at: str }
        """
        limits = self.TIER_LIMITS.get(user_plan, self.TIER_LIMITS['free'])
        action_limit = limits.get(action)
        
        if not action_limit:
            return {'allowed': True, 'remaining': 999, 'reset_at': None}
        
        key = f"ratelimit:{user_id}:{action}"
        window_seconds = int(action_limit['window'].total_seconds())
        
        # Sliding window counter
        current = await self.redis.get(key)
        current_count = int(current) if current else 0
        
        if current_count >= action_limit['count']:
            ttl = await self.redis.ttl(key)
            return {
                'allowed': False,
                'remaining': 0,
                'reset_at': (datetime.utcnow() + timedelta(seconds=ttl)).isoformat(),
                'limit': action_limit['count'],
                'upgrade_url': '/settings/billing' if user_plan == 'free' else None
            }
        
        # Increment counter
        pipe = self.redis.pipeline()
        pipe.incr(key)
        if current_count == 0:
            pipe.expire(key, window_seconds)
        await pipe.execute()
        
        return {
            'allowed': True,
            'remaining': action_limit['count'] - current_count - 1,
            'limit': action_limit['count']
        }


# Usage in route:
@router.post("/api/generate/outline")
async def generate_outline(
    request: OutlineRequest,
    user: User = Depends(get_current_user),
    limiter: TierRateLimiter = Depends(get_limiter)
):
    limit_check = await limiter.check_limit(user.id, user.plan, 'generate')
    
    if not limit_check['allowed']:
        raise HTTPException(
            429,
            detail={
                "message": "Generation limit reached",
                "remaining": 0,
                "reset_at": limit_check['reset_at'],
                "upgrade_url": limit_check.get('upgrade_url')
            }
        )
    
    # ... proceed with generation
    
    # Include remaining credits in response header
    return JSONResponse(
        content={"outline": outline_data},
        headers={"X-RateLimit-Remaining": str(limit_check['remaining'])}
    )
10. Content Safety / Moderation (Missing)
AI-generated content needs moderation:

Python

# backend/app/services/content_moderation.py

class ContentModerator:
    """
    Prevent AI from generating inappropriate content.
    Applied BEFORE storing or returning to user.
    """
    
    BLOCKED_TOPICS = [
        'how to make weapons', 'explicit sexual', 'child exploitation',
        'terrorism', 'self-harm instructions', 'illegal drug synthesis'
    ]
    
    async def check_topic(self, topic: str) -> bool:
        """Check if the topic is appropriate."""
        topic_lower = topic.lower()
        for blocked in self.BLOCKED_TOPICS:
            if blocked in topic_lower:
                return False
        return True
    
    async def check_generated_content(self, content: str) -> dict:
        """
        Run content through moderation.
        Uses OpenAI's moderation API (free) or custom rules.
        """
        
        # Option 1: OpenAI Moderation API (free, fast)
        import openai
        client = openai.AsyncOpenAI()
        result = await client.moderations.create(input=content)
        
        flagged = result.results[0].flagged
        categories = {k: v for k, v in result.results[0].categories.__dict__.items() if v}
        
        if flagged:
            return {
                'safe': False,
                'reason': f"Content flagged for: {', '.join(categories.keys())}",
                'categories': categories
            }
        
        return {'safe': True}
    
    async def sanitize_ai_output(self, blocks: list[dict]) -> list[dict]:
        """Remove or replace inappropriate content in generated blocks."""
        
        sanitized = []
        for block in blocks:
            if block['type'] in ('text', 'heading', 'quote'):
                text = block['content'].get('text', '') or block['content'].get('html', '')
                check = await self.check_generated_content(text)
                if not check['safe']:
                    # Replace with safe placeholder
                    block['content']['text'] = '[Content removed by moderation]'
            
            sanitized.append(block)
        
        return sanitized
11. Presenter View / Dual-Screen (Missing)
Gamma has a presenter view with notes on one screen and slides on another:

TypeScript

// src/pages/presenter/PresenterView.tsx

function PresenterView() {
  const { deckId } = useParams();
  const deck = useDeckStore(state => state.deck);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  
  // Open presentation window on second screen
  const presentWindow = useRef<Window | null>(null);
  
  function openPresentationWindow() {
    presentWindow.current = window.open(
      `/deck/${deckId}/present?controlled=true`,
      'presentation',
      'width=1920,height=1080'
    );
  }
  
  // Sync slide changes to presentation window
  useEffect(() => {
    if (presentWindow.current) {
      presentWindow.current.postMessage({
        type: 'NAVIGATE',
        index: currentIndex
      }, '*');
    }
  }, [currentIndex]);
  
  // Timer
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);
  
  const currentCard = deck?.cards[currentIndex];
  const nextCard = deck?.cards[currentIndex + 1];
  
  return (
    <div className="h-screen bg-gray-950 text-white grid grid-cols-2 grid-rows-[1fr_auto] gap-4 p-4">
      
      {/* Current slide preview */}
      <div className="border border-gray-800 rounded-lg overflow-hidden">
        <div className="text-xs text-gray-500 p-2">
          Current ({currentIndex + 1}/{deck?.cards.length})
        </div>
        <CardPreview card={currentCard} />
      </div>
      
      {/* Next slide preview */}
      <div className="border border-gray-800 rounded-lg overflow-hidden">
        <div className="text-xs text-gray-500 p-2">Next</div>
        {nextCard ? (
          <CardPreview card={nextCard} />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-600">
            End of presentation
          </div>
        )}
      </div>
      
      {/* Speaker notes */}
      <div className="border border-gray-800 rounded-lg p-4 overflow-y-auto">
        <h3 className="text-sm font-semibold text-gray-400 mb-2">Speaker Notes</h3>
        <p className="text-lg leading-relaxed">
          {currentCard?.speaker_notes || 'No notes for this card.'}
        </p>
      </div>
      
      {/* Controls */}
      <div className="border border-gray-800 rounded-lg p-4 flex flex-col justify-between">
        {/* Timer */}
        <div className="text-center">
          <div className="text-4xl font-mono">
            {Math.floor(elapsedTime / 60).toString().padStart(2, '0')}:
            {(elapsedTime % 60).toString().padStart(2, '0')}
          </div>
          <div className="text-sm text-gray-500 mt-1">
            Est. remaining: {Math.max(0, (deck?.cards.length || 0) - currentIndex) * 2} min
          </div>
        </div>
        
        {/* Navigation */}
        <div className="flex gap-4 justify-center">
          <button onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
                  className="px-6 py-3 bg-gray-800 rounded-lg">
            ← Previous
          </button>
          <button onClick={() => setCurrentIndex(i => Math.min((deck?.cards.length || 1) - 1, i + 1))}
                  className="px-6 py-3 bg-indigo-600 rounded-lg">
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}
12. OG Image Generation (Missing)
When sharing a deck link, you need an auto-generated preview image:

Python

# backend/app/services/og_image_service.py

from playwright.async_api import async_playwright

class OGImageService:
    """Generate Open Graph preview images for shared decks."""
    
    async def generate_og_image(self, deck: dict) -> str:
        """
        Render the first card as a 1200x630 image for social sharing.
        """
        
        first_card = deck['cards'][0] if deck['cards'] else None
        title = deck['title']
        card_count = len(deck['cards'])
        
        html = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{
                    margin: 0;
                    width: 1200px;
                    height: 630px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: linear-gradient(135deg, #0f0f1a 0%, #1a1a3e 100%);
                    font-family: 'Inter', sans-serif;
                    color: white;
                }}
                .container {{
                    text-align: center;
                    padding: 60px;
                }}
                h1 {{
                    font-size: 56px;
                    font-weight: 800;
                    margin-bottom: 20px;
                    line-height: 1.1;
                }}
                .meta {{
                    font-size: 24px;
                    color: rgba(255,255,255,0.6);
                }}
                .brand {{
                    position: absolute;
                    bottom: 30px;
                    right: 40px;
                    font-size: 18px;
                    color: rgba(255,255,255,0.4);
                }}
            </style>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@800&display=swap" rel="stylesheet">
        </head>
        <body>
            <div class="container">
                <h1>{title[:80]}</h1>
                <div class="meta">{card_count} cards</div>
            </div>
            <div class="brand">Made with DeckForge</div>
        </body>
        </html>
        """
        
        async with async_playwright() as p:
            browser = await p.chromium.launch()
            page = await browser.new_page(viewport={'width': 1200, 'height': 630})
            await page.set_content(html)
            await page.wait_for_load_state('networkidle')
            
            screenshot = await page.screenshot(type='png')
            await browser.close()
        
        # Upload to S3
        key = f"og/{deck['id']}.png"
        self.s3.put_object(
            Bucket=self.bucket,
            Key=key,
            Body=screenshot,
            ContentType="image/png",
            CacheControl="max-age=86400"
        )
        
        return f"https://media.deckforge.app/{key}"
13. CI/CD Pipeline (Missing)
YAML

# .github/workflows/frontend-ci.yml

name: Frontend CI
on:
  push:
    branches: [main, develop]
    paths: ['frontend/**']
  pull_request:
    branches: [main]
    paths: ['frontend/**']

jobs:
  lint-and-type-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
          cache-dependency-path: frontend/package-lock.json
      - run: cd frontend && npm ci
      - run: cd frontend && npx tsc --noEmit
      - run: cd frontend && npx eslint src/ --ext .ts,.tsx

  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: cd frontend && npm ci
      - run: cd frontend && npm test -- --coverage
      - uses: codecov/codecov-action@v3
        with:
          files: frontend/coverage/lcov.info

  build:
    runs-on: ubuntu-latest
    needs: [lint-and-type-check, test]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: cd frontend && npm ci
      - run: cd frontend && npm run build
      - uses: actions/upload-artifact@v4
        with:
          name: frontend-build
          path: frontend/dist
YAML

# .github/workflows/backend-ci.yml

name: Backend CI
on:
  push:
    branches: [main, develop]
    paths: ['backend/**']
  pull_request:
    branches: [main]
    paths: ['backend/**']

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - run: pip install ruff
      - run: cd backend && ruff check .

  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_DB: deckforge_test
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
        ports: ['5432:5432']
        options: --health-cmd pg_isready --health-interval 10s --health-timeout 5s --health-retries 5
      redis:
        image: redis:7
        ports: ['6379:6379']
    
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - run: cd backend && pip install -r requirements.txt
      - run: cd backend && pip install pytest pytest-asyncio httpx
      - run: cd backend && pytest tests/ -v --tb=short
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/deckforge_test
          REDIS_URL: redis://localhost:6379
          JWT_SECRET_KEY: test-secret
          GOOGLE_GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}

  deploy:
    runs-on: ubuntu-latest
    needs: [lint, test]
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      # Deploy to Railway/Render/Fly.io
      - uses: railwayapp/github-cli@v1
        with:
          railway_token: ${{ secrets.RAILWAY_TOKEN }}
          command: up
14. Accessibility Implementation (Missing)
TypeScript

// src/components/common/AccessibleHelpers.tsx

// ── SCREEN READER ANNOUNCEMENTS ───────────────────────
export function LiveRegion({ message }: { message: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"  // visually hidden, screen reader visible
    >
      {message}
    </div>
  );
}

// ── KEYBOARD TRAP FOR MODALS ──────────────────────────
export function FocusTrap({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    
    const focusable = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0] as HTMLElement;
    const last = focusable[focusable.length - 1] as HTMLElement;
    
    first?.focus();
    
    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      
      if (e.shiftKey) {
        if (document.activeElement === first) {
          last?.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === last) {
          first?.focus();
          e.preventDefault();
        }
      }
    };
    
    container.addEventListener('keydown', handler);
    return () => container.removeEventListener('keydown', handler);
  }, []);
  
  return <div ref={containerRef}>{children}</div>;
}

// ── REQUIRED ARIA ATTRIBUTES ──────────────────────────
// Every interactive element in the app needs these:

// Buttons with only icons:
<button aria-label="Delete card" title="Delete card">
  <TrashIcon />
</button>

// Modal dialogs:
<div role="dialog" aria-modal="true" aria-labelledby="modal-title">
  <h2 id="modal-title">Generate Presentation</h2>
</div>

// Card navigation:
<nav aria-label="Card navigation">
  <ol role="list">
    {cards.map((card, i) => (
      <li key={card.id}>
        <button
          role="tab"
          aria-selected={i === activeIndex}
          aria-label={`Card ${i + 1}: ${card.blocks[0]?.content?.text || 'Untitled'}`}
        />
      </li>
    ))}
  </ol>
</nav>

// Progress announcements during generation:
<LiveRegion message={
  isGenerating 
    ? `Generating card ${progress.current} of ${progress.total}` 
    : ''
} />

// Slide content in presentation mode:
<main role="main" aria-roledescription="slide" aria-label={
  `Card ${currentIndex + 1} of ${total}: ${currentCard.blocks[0]?.content?.text}`
}>
15. Stripe Billing Implementation (Missing Detail)
Python

# backend/app/services/billing_service.py

import stripe

stripe.api_key = os.getenv("STRIPE_SECRET_KEY")

PRICE_IDS = {
    'pro_monthly': 'price_xxxxx',
    'pro_yearly': 'price_xxxxx',
    'team_monthly': 'price_xxxxx',
    'team_yearly': 'price_xxxxx',
}

class BillingService:
    
    async def create_checkout_session(
        self, user_id: str, user_email: str, plan: str, interval: str
    ) -> str:
        """Create a Stripe Checkout session."""
        
        price_id = PRICE_IDS.get(f"{plan}_{interval}")
        if not price_id:
            raise HTTPException(400, "Invalid plan")
        
        session = stripe.checkout.Session.create(
            customer_email=user_email,
            line_items=[{"price": price_id, "quantity": 1}],
            mode="subscription",
            success_url="https://deckforge.app/settings/billing?success=true",
            cancel_url="https://deckforge.app/settings/billing?cancelled=true",
            metadata={"user_id": user_id},
            subscription_data={"metadata": {"user_id": user_id}},
        )
        
        return session.url
    
    async def handle_webhook(self, payload: bytes, signature: str):
        """Handle Stripe webhook events."""
        
        event = stripe.Webhook.construct_event(
            payload, signature, os.getenv("STRIPE_WEBHOOK_SECRET")
        )
        
        if event['type'] == 'checkout.session.completed':
            session = event['data']['object']
            user_id = session['metadata']['user_id']
            
            # Update user plan
            user = self.db.query(User).filter(User.id == user_id).first()
            user.plan = 'pro'  # or parse from subscription
            user.stripe_customer_id = session.get('customer')
            user.stripe_subscription_id = session.get('subscription')
            self.db.commit()
        
        elif event['type'] == 'customer.subscription.deleted':
            subscription = event['data']['object']
            user_id = subscription['metadata'].get('user_id')
            
            user = self.db.query(User).filter(User.id == user_id).first()
            if user:
                user.plan = 'free'
                self.db.commit()
        
        elif event['type'] == 'invoice.payment_failed':
            subscription = event['data']['object']
            user_id = subscription['metadata'].get('user_id')
            
            # Send email about failed payment
            await self.email_service.send_payment_failed(user_id)
    
    async def create_customer_portal(self, user_id: str) -> str:
        """Create a Stripe Customer Portal session for managing subscription."""
        
        user = self.db.query(User).filter(User.id == user_id).first()
        
        session = stripe.billing_portal.Session.create(
            customer=user.stripe_customer_id,
            return_url="https://deckforge.app/settings/billing",
        )
        
        return session.url
Add to database schema:

SQL

-- ADD to users table:
ALTER TABLE users ADD COLUMN stripe_customer_id VARCHAR(255);
ALTER TABLE users ADD COLUMN stripe_subscription_id VARCHAR(255);
ALTER TABLE users ADD COLUMN plan_expires_at TIMESTAMP;
16. User Onboarding Flow (Missing)
TypeScript

// src/pages/onboarding/OnboardingPage.tsx

const ONBOARDING_STEPS = [
  {
    id: 'use_case',
    title: 'What will you use DeckForge for?',
    options: [
      { value: 'business', label: 'Business presentations', icon: 'Briefcase' },
      { value: 'sales', label: 'Sales proposals', icon: 'TrendingUp' },
      { value: 'education', label: 'Education & training', icon: 'GraduationCap' },
      { value: 'marketing', label: 'Marketing decks', icon: 'Megaphone' },
      { value: 'personal', label: 'Personal projects', icon: 'User' },
      { value: 'other', label: 'Other', icon: 'MoreHorizontal' },
    ]
  },
  {
    id: 'experience',
    title: 'How often do you create presentations?',
    options: [
      { value: 'daily', label: 'Every day' },
      { value: 'weekly', label: 'A few times a week' },
      { value: 'monthly', label: 'A few times a month' },
      { value: 'rarely', label: 'Occasionally' },
    ]
  },
  {
    id: 'first_action',
    title: 'How would you like to start?',
    options: [
      { value: 'generate', label: 'Generate with AI', icon: 'Sparkles', primary: true },
      { value: 'template', label: 'Start from a template', icon: 'Layout' },
      { value: 'blank', label: 'Blank deck', icon: 'Plus' },
      { value: 'import', label: 'Import existing file', icon: 'Upload' },
    ]
  }
];

function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const navigate = useNavigate();
  
  async function completeOnboarding() {
    // Save preferences
    await api.put('/api/auth/me', {
      preferences: {
        use_case: answers.use_case,
        experience: answers.experience,
        onboarding_completed: true
      }
    });
    
    // Route based on first_action choice
    switch (answers.first_action) {
      case 'generate':
        navigate('/dashboard?modal=generate');
        break;
      case 'template':
        navigate('/templates');
        break;
      case 'import':
        navigate('/dashboard?modal=import');
        break;
      default:
        navigate('/dashboard');
    }
  }
  
  // ... render steps
}
17. Search System (Missing)
Python

# backend/app/api/routes/search.py

@router.get("/api/search")
async def search(
    q: str = Query(..., min_length=1, max_length=200),
    type: str = Query("all", regex="^(all|decks|templates)$"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Full-text search across user's decks."""
    
    results = {'decks': [], 'templates': []}
    
    if type in ('all', 'decks'):
        decks = db.query(Deck).filter(
            Deck.user_id == user.id,
            Deck.is_deleted == False,
            or_(
                Deck.title.ilike(f'%{q}%'),
                Deck.description.ilike(f'%{q}%'),
            )
        ).order_by(Deck.updated_at.desc()).limit(20).all()
        
        results['decks'] = [d.to_summary_dict() for d in decks]
    
    if type in ('all', 'templates'):
        templates = db.query(Template).filter(
            Template.is_public == True,
            or_(
                Template.name.ilike(f'%{q}%'),
                Template.description.ilike(f'%{q}%'),
                Template.category.ilike(f'%{q}%'),
            )
        ).limit(10).all()
        
        results['templates'] = [t.to_dict() for t in templates]
    
    return results
Add to API endpoints:

text

SEARCH
──────
GET    /api/search?q=quantum&type=all    Search decks and templates
18. Complete Environment Variables (Consolidated)
The blueprint scatters env vars across sections. Here's the complete list:

Bash

# ═══════════════════════════════════════════════════════════
# BACKEND ENVIRONMENT VARIABLES (COMPLETE)
# ═══════════════════════════════════════════════════════════

# ── Core ──────────────────────────────────────────────────
ENVIRONMENT=production                 # development | staging | production
DATABASE_URL=postgresql://user:pass@host:5432/deckforge
REDIS_URL=redis://default:pass@host:6379
JWT_SECRET_KEY=<random-64-char-string>
CORS_ORIGINS=https://deckforge.app,https://www.deckforge.app

# ── AI Providers ──────────────────────────────────────────
GOOGLE_GEMINI_API_KEY=AIza...
OPENAI_API_KEY=sk-...                  # For DALL-E + GPT fallback
ANTHROPIC_API_KEY=sk-ant-...           # For Claude fallback (optional)

# ── OAuth ─────────────────────────────────────────────────
GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-...
GOOGLE_REDIRECT_URI=https://api.deckforge.app/api/auth/google/callback

# ── Media Storage ─────────────────────────────────────────
STORAGE_PROVIDER=r2                    # s3 | r2
AWS_ACCESS_KEY=...
AWS_SECRET_KEY=...
AWS_REGION=us-east-1
S3_BUCKET=deckforge-media
CLOUDFLARE_R2_ACCOUNT_ID=...          # If using R2
MEDIA_CDN_URL=https://media.deckforge.app

# ── Image APIs ────────────────────────────────────────────
UNSPLASH_ACCESS_KEY=...

# ── Email ─────────────────────────────────────────────────
RESEND_API_KEY=re_...
FROM_EMAIL=DeckForge <noreply@deckforge.app>

# ── Billing ───────────────────────────────────────────────
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_PRO_MONTHLY=price_...
STRIPE_PRICE_PRO_YEARLY=price_...
STRIPE_PRICE_TEAM_MONTHLY=price_...
STRIPE_PRICE_TEAM_YEARLY=price_...

# ── Monitoring ────────────────────────────────────────────
SENTRY_DSN=https://xxx@sentry.io/xxx

# ── Collaboration (optional) ─────────────────────────────
LIVEBLOCKS_SECRET_KEY=sk_...

# ── Security ──────────────────────────────────────────────
SHARE_ID_SALT=<random-string>
RATE_LIMIT_ENABLED=true


# ═══════════════════════════════════════════════════════════
# FRONTEND ENVIRONMENT VARIABLES (COMPLETE)
# ═══════════════════════════════════════════════════════════

VITE_API_BASE_URL=https://api.deckforge.app
VITE_GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
VITE_LIVEBLOCKS_PUBLIC_KEY=pk_...
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
VITE_SENTRY_DSN=https://xxx@sentry.io/xxx
VITE_POSTHOG_KEY=phc_...
VITE_MEDIA_CDN_URL=https://media.deckforge.app
19. Missing Database Additions
SQL

-- ADDITIONS TO SCHEMA (not in original blueprint)

-- User onboarding state
ALTER TABLE users ADD COLUMN onboarding_completed BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN use_case VARCHAR(50);

-- Stripe billing columns
ALTER TABLE users ADD COLUMN stripe_customer_id VARCHAR(255);
ALTER TABLE users ADD COLUMN stripe_subscription_id VARCHAR(255);
ALTER TABLE users ADD COLUMN plan_expires_at TIMESTAMP;

-- Password reset tokens
CREATE TABLE password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Email verification
CREATE TABLE email_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    verified_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE users ADD COLUMN email_verified BOOLEAN DEFAULT FALSE;

-- Notifications (in-app)
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,           -- 'comment', 'invite', 'export_ready', 'billing'
    title VARCHAR(500) NOT NULL,
    body TEXT,
    link VARCHAR(500),
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, read, created_at DESC);

-- Deck favorites / pinning
ALTER TABLE decks ADD COLUMN is_pinned BOOLEAN DEFAULT FALSE;
ALTER TABLE decks ADD COLUMN is_favorited BOOLEAN DEFAULT FALSE;

-- Deck folders / organization
CREATE TABLE folders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    parent_id UUID REFERENCES folders(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE decks ADD COLUMN folder_id UUID REFERENCES folders(id) ON DELETE SET NULL;
CREATE INDEX idx_decks_folder ON decks(folder_id);

-- AI generation cache (avoid duplicate API calls)
CREATE TABLE generation_cache (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    topic_hash VARCHAR(64) NOT NULL,     -- SHA256 of topic + config
    config_hash VARCHAR(64) NOT NULL,
    response JSONB NOT NULL,
    model VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP DEFAULT NOW() + INTERVAL '7 days'
);

CREATE INDEX idx_gen_cache ON generation_cache(topic_hash, config_hash);
20. Final Additions to File Structure
text

backend/
├── app/
│   ├── services/
│   │   ├── email_service.py              # ← NEW
│   │   ├── billing_service.py            # ← NEW
│   │   ├── content_moderation.py         # ← NEW
│   │   ├── og_image_service.py           # ← NEW
│   │   ├── search_service.py             # ← NEW
│   │   └── notification_service.py       # ← NEW
│   │
│   ├── email_templates/                  # ← NEW
│   │   ├── base.html
│   │   ├── welcome.html
│   │   ├── password_reset.html
│   │   ├── collaboration_invite.html
│   │   ├── comment_notification.html
│   │   ├── payment_failed.html
│   │   └── weekly_digest.html
│   │
│   ├── api/routes/
│   │   ├── search.py                     # ← NEW
│   │   ├── notifications.py              # ← NEW
│   │   └── onboarding.py                 # ← NEW
│   │
│   └── middleware/
│       └── logging.py                    # ← NEW (structured logging + Sentry)

frontend/
├── src/
│   ├── pages/
│   │   ├── onboarding/
│   │   │   └── OnboardingPage.tsx        # ← NEW
│   │   └── presenter/
│   │       └── PresenterView.tsx         # ← NEW
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── AccessibleHelpers.tsx     # ← NEW
│   │   │   └── FocusTrap.tsx             # ← NEW
│   │   ├── notifications/
│   │   │   ├── NotificationBell.tsx      # ← NEW
│   │   │   └── NotificationList.tsx      # ← NEW
│   │   └── billing/
│   │       ├── PricingTable.tsx           # ← NEW
│   │       ├── UsageMeter.tsx             # ← NEW
│   │       └── UpgradePrompt.tsx          # ← NEW
│   │
│   └── services/
│       └── monitoring.ts                 # ← NEW (Sentry + PostHog)

.github/
└── workflows/
    ├── frontend-ci.yml                   # ← NEW
    ├── backend-ci.yml                    # ← NEW
    └── deploy.yml                        # ← NEW
Summary: What Was Missing
#	Missing Piece	Severity	Phase
1	Migration strategy (old → new)	🔴 CRITICAL	Phase 1
2	Auto-save with conflict resolution	🔴 CRITICAL	Phase 3
3	Error handling patterns (frontend + backend)	🔴 CRITICAL	Phase 1
4	AI response parsing with fallbacks	🔴 CRITICAL	Phase 2
5	Rate limiting per subscription tier	🔴 CRITICAL	Phase 2
6	Email system	🟡 HIGH	Phase 4
7	Stripe billing implementation	🟡 HIGH	Phase 7
8	Monitoring (Sentry + PostHog)	🟡 HIGH	Phase 1
9	CI/CD pipelines	🟡 HIGH	Phase 1
10	Content moderation	🟡 HIGH	Phase 2
11	SEO for public presentations	🟡 HIGH	Phase 5
12	OG image generation	🟠 MEDIUM	Phase 5
13	Keyboard shortcuts system	🟠 MEDIUM	Phase 3
14	Presenter view (dual-screen)	🟠 MEDIUM	Phase 4
15	User onboarding flow	🟠 MEDIUM	Phase 1
16	Accessibility implementation	🟠 MEDIUM	Phase 3
17	Search system	🟢 LOW	Phase 6
18	Notification system	🟢 LOW	Phase 5
19	Folder organization	🟢 LOW	Phase 6
20	Timeline weeks 16-32	🔴 CRITICAL	All