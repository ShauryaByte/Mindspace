# PROJECT ARCHITECTURE & SOURCE OF TRUTH — MINDSPACE

## 1. Product Vision
**MINDSPACE** is a premium interactive platform centered around curiosity, investigation, exploration, reasoning, self-discovery, simulation, learning, experimentation, and personal progress. It is designed to feel like a futuristic digital laboratory rather than a traditional corporate website or generic SaaS product.

---

## 2. Current Phase
**PHASE 2N — ABOUT THE DEVELOPER — PREMIUM INTERACTIVE SECTION** (Complete)

---

## 3. Tech Stack
- **Framework**: Next.js 15+ (App Router) + React 19 + TypeScript
- **Language**: TypeScript (Strict type safety)
- **Styling**: Vanilla CSS (CSS Modules + Global Tokens in `:root`)
- **Icons**: Lucide React
- **Architecture**: Modular Feature-Driven Platform Architecture
- **Infrastructure**: Low-overhead server actions & API routes (Zero mandatory paid infrastructure)

---

## 4. Folder Structure
```
the-lab/
├── src/
│   ├── app/
│   │   ├── layout.tsx                # Root layout & font definitions
│   │   ├── globals.css               # Ultra-premium Obsidian design tokens, focus rings & prefers-reduced-motion
│   │   ├── (platform)/               # Platform Shell Route Group
│   │   │   ├── layout.tsx            # App Shell wrapper (Sidebar + Header)
│   │   │   ├── page.tsx              # Platform Central Dashboard (11 Active Experiences)
│   │   │   ├── profile/page.tsx      # Profile Page (platform identity & progress)
│   │   │   ├── settings/page.tsx     # Settings Page (visual theme & AI proxy status)
│   │   │   └── ...                   # Other domain routes
│   │   └── api/
│   │       └── ai/
│   │           └── route.ts          # Server-side AI endpoint proxy
│   ├── components/
│   │   ├── shared/                   # Restrained UI Primitives
│   │   │   ├── AboutDeveloperModal.tsx# Ultra-premium glassmorphic Developer section (Shaurya Singh)
│   │   │   └── AboutDeveloperModal.module.css # Glass backdrop blur, ambient radial light keyframes & border trace
│   │   ├── shell/                    # Platform Shell Layout Components
│   │   └── framework/                # Experience Framework UI Building Blocks
│   ├── features/                     # Isolated Feature Modules (11 Active Experiences)
│   ├── services/                     # Shared Platform Services Layer
│   └── types/                        # TypeScript Domain Definitions
├── PROJECT_ARCHITECTURE.md           # Master Technical Source of Truth
└── DEVELOPMENT_LOG.md                # Development activity log
```

---

## 5. Developer Section Specifications
- **Developer Name**: `Shaurya Singh`
- **Role**: `Developer / Creator of MINDSPACE`
- **Contact Email**: `Shauryaofficialx@gmail.com`
- **Tagline**: `"Built with curiosity, experimentation, and an obsession with making the web more interesting."`
- **Avatar Emblem**: Typographic `SS` with cyan-violet gradient treatment (`linear-gradient(135deg, #38bdf8, #a855f7)`).
- **Interactions**:
  - **Single Entry Point**: About Developer is exposed only through the dedicated Sidebar action under `SYSTEM` (`Sidebar.tsx` → `AppShell.onOpenDeveloperModal`). No duplicate triggers exist on the Sidebar footer/status card, Profile, Settings, Dashboard, or Header.
  - `mailto:` link for direct email composition.
  - **COPY EMAIL** button with `navigator.clipboard` write and temporary `"COPIED ✓"` state.
  - Smooth opening & closing CSS transition (200-400ms), keyboard `Escape` closing, and responsive backdrop layout.

---

## 6. Development Rules
1. Do not guess ambiguous requirements.
2. Do not scope creep.
3. Do not rewrite working code.
4. Reuse shared components and framework building blocks.
5. Keep features isolated inside `/src/features/`.
6. No duplicate systems or metadata definitions.
7. No fake functionality (unbuilt modules remain marked `planned`).
8. No unnecessary dependencies.
9. Preserve the design system.
10. Performance first.
11. Security first.
12. Verify build clean before completing phases.

---

## 7. Known Limitations
- 1 remaining experience (*Digital Twin*) remains marked `planned` (unbuilt).

---

## 8. Next Planned Phase
**PHASE 3 — FINAL EXPERIENCE IMPLEMENTATION (DIGITAL TWIN)** or **FINAL PRODUCTION DEPLOYMENT RELEASE**.
