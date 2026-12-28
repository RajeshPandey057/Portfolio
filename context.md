# Project Context

## Project Overview

- Personal portfolio and engineering blog for Rajesh Pandey.
- Primary goals: communicate senior engineering hireability, document production experience, and make first-hand technical writing easy to discover and read.
- Built with Astro 7, TypeScript, Svelte, Tailwind CSS, and Bun.
- The canonical production origin is `https://rajeshpandey.dev`.
- DNS and Netlify domain configuration are managed outside this repository.

## Architecture

- `src/pages/index.astro` is the portfolio homepage and hiring funnel.
- `src/pages/blog/index.astro` is the editorial blog index.
- `src/pages/blog/[...slug].astro` renders published content entries and selects related posts.
- `src/layouts/BlogPost.astro` owns article metadata, responsive hero media, takeaways, table of contents, author context, and related reading.
- `src/styles/global.css` contains the shared visual system, responsive layout, light/dark tokens, motion, focus states, and article typography.
- `src/components/Header.astro` and `src/components/Footer.astro` provide the shared site shell.
- `src/components/BaseHead.astro` centralizes canonical, robots, Open Graph, Twitter, font, feed, sitemap, and JSON-LD output.
- `src/lib/seo.ts` builds Person, ProfilePage, WebSite, Blog, BlogPosting, and breadcrumb graphs.
- `src/pages/llms.txt.ts`, `public/robots.txt`, the sitemap integration, and RSS provide crawler and feed discovery.
- `scripts/generate-assets.mjs` generates the portrait-derived brand, favicon, application icon, and default social assets.

## Decisions

- Decision: present the homepage as a personal engineering dossier rather than a product or consulting landing page.
  - Rationale: a polished outcome-led redesign obscured Rajesh behind product-marketing patterns. Recruiters and engineering leaders need the person, role, ownership, technical decisions, and work samples first.
  - Implementation: personal introduction and compact portrait, sticky section index, project-led evidence, visible role and stack details, concise experience, and restrained developer-native interactions. The blog keeps its editorial reading system.
  - Status: implemented.
- Decision: keep the existing route structure and canonical production origin.
  - Rationale: protects existing links and search continuity during the redesign.
  - Status: implemented.
- Decision: lead the homepage with outcomes rather than a long résumé-style inventory.
  - Rationale: hiring managers need positioning, evidence, and contact paths in the first scan.
  - Status: implemented.
- Decision: use article-specific editorial illustrations and responsive derivatives.
  - Rationale: improves visual discovery, social previews, and representative Article structured data.
  - Status: implemented for both published posts.
- Decision: omit global sitemap `lastmod`, `changefreq`, and `priority`.
  - Rationale: a build timestamp is not an accurate content modification date, and synthetic freshness signals reduce crawler trust.
  - Status: implemented.
- Decision: keep `llms.txt` as supplemental discovery content rather than treating it as a ranking mechanism.
  - Rationale: search and generative discovery still depend primarily on crawlability, original content, structure, internal links, and authority.
  - Status: current convention.
- Decision: use optional interactions for personality without obstructing hiring information.
  - Rationale: developer portfolios benefit from memorable craft, but the primary path must remain fast, semantic, and accessible.
  - Implementation: a keyboard-accessible command palette and a Konami-code debug mode. Both are progressively enhanced and honor reduced-motion styling.
  - Status: implemented.
- Decision: evolve the developer-portfolio system through orientation and motion rather than adding landing-page sections.
  - Rationale: the existing content hierarchy already communicates senior engineering evidence. The highest-value polish is helping readers keep their place and making existing interactions feel intentional.
  - Implementation: section-aware sticky navigation with `aria-current`, a staged hero introduction, unified motion tokens, command-palette entry and exit transitions, and consistent hover, focus, and pressed feedback.
  - Status: implemented.
- Decision: give light and dark modes distinct but complementary color identities.
  - Rationale: cobalt with cool mineral neutrals communicates clinical trust and technical precision more clearly than warm cream, cold monochrome, or wellness-adjacent forest. The warm terracotta dark theme remains the stronger low-light expression.
  - Implementation: light mode uses cobalt accents over blue-gray surfaces; dark mode retains its existing charcoal and terracotta tokens.
  - Status: implemented.
- Decision: describe Medsi as a side project built alongside full-time employment at TCS, with Rajesh's role titled Founding Engineer.
  - Rationale: this preserves the acquisition and engineering outcomes without implying overlapping full-time employment or an inaccurate co-founder title.
  - Implementation: the homepage and résumé use the Founding Engineer title; the homepage, Medsi article, and `llms.txt` use the clarified side-project chronology.
  - Status: implemented.

## Current Tasks

- The Enma section, footer link, and command menu entry are on the local `enma-section` branch. They link to `https://enma.rajeshpandey.dev/` (`ENMA_URL` in `src/consts.ts`), so merge only after that site is live.

## Completed Work

- Reframed the homepage around Rajesh as an engineer: personal introduction, selected engineering work, ownership and decision evidence, experience, technical focus, side projects, writing, about, and contact.
- Aligned career and project claims across the homepage, articles, discovery copy, and résumé: Medsi's side-project chronology and Founding Engineer title, five-plus years of professional shipping, the formal TCS Developer title, the billing migration boundary, integration count, and campus leadership scale.
- Added OrderHive to side projects as a shipped SvelteKit/Firebase/DocuSign sales-operations platform and refreshed the résumé.
- Added functional keyboard navigation through `Cmd/Ctrl+K`, command filtering, direct résumé/GitHub/contact actions, and a hidden debug-mode easter egg.
- Replaced the nested desktop scroller, rotating title, count-up metrics, aurora, animated grid, glowing status dot, and spinning border treatment with normal document flow and restrained motion.
- Unified navigation and footer behavior across every route, including a skip link, visible focus states, mobile navigation, and current-page semantics.
- Rebuilt the blog index with a clear editorial hierarchy, featured article, topics, reading time, RSS discovery, and semantic article headings.
- Rebuilt article pages with a visible deck, responsive hero art, key takeaways, table of contents, readable typography, author context, related reading, and internal links.
- Added concise search titles, updated descriptions, article update dates, topic-specific cover art, descriptive alt text, and three structured-data image aspect ratios per post.
- Removed the ignored global meta-keywords output and inaccurate global sitemap freshness fields.
- Recalibrated light mode to a cool cobalt and mineral-white palette, while preserving the warm terracotta dark theme.
- Simplified the homepage hero to two distinct actions: selected work and résumé. GitHub remains available in the global navigation.
- Added active-section feedback to the desktop portfolio index so long-form scanning keeps a clear sense of location.
- Refined the motion system with a restrained hero sequence, faster section reveals, tactile project and writing states, and a smoothly animated command palette.
- Raised visible navigation and standalone action targets to a 44px minimum and increased dark-surface muted-text contrast above the WCAG AA threshold.
- Replaced the blog blockquote's heavy side accent with a quieter editorial rule treatment.
- Verified a production build, built redirect artifact, generated sitemap, canonical metadata, responsive image output, mobile overflow, heading structure, image alt text, and article table-of-contents links.

## Important Discoveries

- The portfolio already contained strong evidence: 250,000+ Medsi downloads, 5,000+ consultations, a 2024 acquisition, a WooCommerce order migration plus Stripe subscription handover, and 7+ production integrations. The main issue was prioritization, not a lack of credible material.
- Outcome-led hero copy, oversized case imagery, capability cards, and repeated conversion CTAs made the first redesign feel like a product or agency site. Developer identity is clearer when the page leads with the person and makes each claim resolve into role, system, decision, and result.
- The previous blog inherited generic Bear/Astro styling and conflicted with the homepage theme.
- Both posts had no hero image, so article listings and social metadata fell back to generic branding.
- Astro's font and image pipeline requires local network access during builds in the restricted development environment.
- Explicit font preloads produced unused-resource warnings in Firefox even though the same self-hosted faces were declared and applied. The preload hints were removed; Astro still emits the font-face declarations and optimized fallbacks.
- The homepage did not need another visual concept or content section. Responsive review showed that section orientation, motion timing, and undersized text-link targets were the remaining high-value design gaps.
- `public/_redirects` continues to be copied unchanged to `dist/_redirects`.
- Full-time employment chronology is non-overlapping. Medsi was a side project during the TCS period and its transition overlapped the first three months of the post-acquisition HelloWellness role; Allia Health Group followed HelloWellness.
- Before this context refresh, the repository was clean on `main`; local `HEAD` and `origin/main` were both `7b95f1b` as of 2026-09-02.

## Technical Debt

- The blog has only two articles. Search visibility will depend more on publishing deeper first-hand material and earning relevant links than on additional metadata.
- Tag archive or search routes are intentionally deferred until the article library is large enough to justify them.
- The existing posts can grow into deeper case studies with architecture diagrams, anonymized failure examples, reconciliation details, and primary-source references.
- The README still contains the original Astro starter content and should be rewritten as project-specific documentation.
- Playwright is installed, but the repository has no test, type-check, or lint scripts and no tracked automated tests.

## Open Questions

- Decide whether future homepage conversion should prioritize consulting engagements, full-time senior roles, or both. The current design supports consulting without hiding broader hireability.
- After deployment, confirm whether production hosting normalizes trailing-slash variants consistently before changing Astro's permissive `trailingSlash: 'ignore'` setting.

## Working Agreements

- Use Bun for package scripts and builds.
- Start development servers with `astro dev --background`.
- Preserve existing public route slugs unless a redirect plan is approved.
- Keep canonical head metadata in `src/components/BaseHead.astro` and structured-data builders in `src/lib/seo.ts`.
- Use shared visual tokens and components from `src/styles/global.css`; do not reintroduce unrelated page-local themes.
- Give every published post an article-specific image, meaningful alt text, concise search title, takeaways, tags, and accurate publication/update dates.
- Regenerate portrait-derived brand and SEO assets with `node scripts/generate-assets.mjs`; do not hand-edit generated raster assets.
- Exclude draft blog posts from builds, listings, sitemap, RSS, and `llms.txt`.
- Keep structured data aligned with visible claims.
- Keep role titles, employment chronology, résumé content, article copy, and `llms.txt` synchronized when career facts change.

## Handoff Notes

- Current objective: maintain and extend the personal developer portfolio and editorial engineering blog without diluting its developer-first character.
- Current status: the portfolio polish and content-consistency fixes are committed and pushed to `main`. Career tenure, role titles, chronology, billing architecture, integration count, and leadership metrics now align with `public/resume.pdf`. A fresh production build passed on 2026-09-02. No production deployment has been verified from this repository session.
- Blockers: none.
- Next steps:
  1. Deploy through the existing hosting workflow.
  2. Validate live article URLs in Google Rich Results Test and Search Console URL Inspection.
  3. Submit or refresh the sitemap in Google Search Console and Bing Webmaster Tools.
  4. Monitor Core Web Vitals, search queries, generative-search visibility, and contact conversions.
  5. Publish additional evidence-rich articles in the four established topic clusters.
- Relevant files: `src/pages/index.astro`, `src/pages/blog/index.astro`, `src/layouts/BlogPost.astro`, `src/styles/global.css`, `src/content/blog/`, `src/components/BaseHead.astro`, `src/lib/seo.ts`, `src/pages/llms.txt.ts`, `public/robots.txt`, `public/resume.pdf`.
- Useful commands: `./node_modules/.bin/astro dev --background`, `bun run build`, `node scripts/generate-assets.mjs`, and `git diff --check`.
