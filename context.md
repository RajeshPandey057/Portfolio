# Project Context

## Project Overview

- Personal portfolio and engineering blog for Rajesh Pandey.
- Primary goals: document production engineering experience and make first-hand technical writing easy to discover and read.
- Built with Astro 7, TypeScript, Svelte, Tailwind CSS, and Bun.
- The canonical production origin is `https://rajeshpandey.dev`.
- DNS and Netlify domain configuration are managed outside this repository.

## Architecture

- `src/pages/index.astro` is the portfolio homepage.
- `src/pages/blog/index.astro` is the editorial blog index.
- `src/pages/blog/[...slug].astro` renders published content entries and selects related posts.
- `src/layouts/BlogPost.astro` owns article metadata, responsive hero media, takeaways, table of contents, author context, and related reading.
- `src/styles/global.css` contains the shared visual system, responsive layout, light/dark tokens, motion, focus states, article typography, and code block colours. Each selector has one base rule; narrower screens override it at the end of the file.
- `src/components/CharacterField.astro` draws the homepage's animated character field on a canvas.
- `src/components/Header.astro` and `src/components/Footer.astro` provide the shared site shell.
- `src/components/BaseHead.astro` centralizes canonical, robots, Open Graph, Twitter, font, feed, sitemap, and JSON-LD output.
- `src/lib/seo.ts` builds Person, ProfilePage, WebSite, Blog, BlogPosting, and breadcrumb graphs.
- `src/pages/llms.txt.ts`, `public/robots.txt`, the sitemap integration, and RSS provide crawler and feed discovery.
- `public/count.js`, loaded from `BaseHead.astro`, sends one anonymous page view to PostHog in the EU. It uses no cookies or browser storage, makes a new random ID each time, respects Do Not Track and Global Privacy Control, and runs only on `rajeshpandey.dev`. It shares the Enma site's project and key; filter by `product` = `portfolio`. The footer tells visitors. If a Content-Security-Policy is added, allow `connect-src https://eu.i.posthog.com`.
- `scripts/generate-assets.mjs` generates the portrait-derived brand, favicon, application icon, and default social assets.

## Decisions

- Decision: present the homepage as a personal engineering dossier rather than a product or consulting landing page.
  - Rationale: a polished outcome-led redesign obscured Rajesh behind product-marketing patterns. Recruiters and engineering leaders need the person, role, ownership, technical decisions, and work samples first.
  - Implementation: personal introduction and portrait pane, sticky section index, project-led evidence, visible role and stack details, concise experience, and restrained developer-native interactions. The blog keeps its editorial reading system.
  - Status: implemented.
- Decision: keep the existing route structure and canonical production origin.
  - Rationale: protects existing links and search continuity during the redesign.
  - Status: implemented.
- Decision: lead the homepage with outcomes rather than a long résumé-style inventory.
  - Rationale: visitors need positioning, evidence, and contact paths in the first scan.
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
- Decision: use optional interactions for personality without obstructing the main information.
  - Rationale: developer portfolios benefit from memorable craft, but the primary path must remain fast, semantic, and accessible.
  - Implementation: a command palette driven by the arrow keys and Enter, and a Konami-code debug mode. Both are progressively enhanced and honor reduced-motion styling.
  - Status: implemented.
- Decision: evolve the developer-portfolio system through orientation and motion rather than adding landing-page sections.
  - Rationale: the existing content hierarchy already communicates senior engineering evidence. The highest-value polish is helping readers keep their place and making existing interactions feel intentional.
  - Implementation: section-aware sticky navigation with `aria-current`, a short staged hero introduction, command-palette transitions, and consistent hover, focus, and pressed feedback.
  - Status: implemented.
- Decision: share one terminal look with the Enma product page (`~/Developer/Personal/enma-site`).
  - Rationale: the two sites should read as one family. This one stays about a person, so name, role, proof, and contact lead, and the portrait takes the place that the product demo has on the Enma page.
  - Implementation, dark (lead theme): `#040404` ground, white text, soft greys, green `#1fe05a` as the main accent, blue `#3d8bff` and orange `#ff8a4c` as small secondary accents. No purple.
  - Implementation, light: the Catppuccin Latte variant of the same tokens, `#eff1f5` ground and `#3c3f58` text, with a darker blue and greys than the Enma page so small text passes WCAG AA. The visitor's system setting picks the theme.
  - Implementation, layout: tight bold headlines, thin rules between rows instead of cards, `❯` marks, `kbd` keys, green underlines on links, and one shared label column for experience, focus, projects, writing, and about.
  - Implementation, character field: used once, behind the portrait pane, which stays opaque. It follows the theme, pauses off screen and in hidden tabs, and stays still with reduced motion.
  - Status: implemented and live.
- Decision: set the interface, headings, and code in Maple Mono, and article body text in Atkinson Hyperlegible.
  - Rationale: mono suits short, scannable text but slows long reading. Atkinson has clear letter shapes and sits well beside the mono.
  - Alternatives: Maple Mono everywhere, as on the Enma page; rejected for long articles.
  - Status: implemented. Manrope, Newsreader, and JetBrains Mono were removed.
- Decision: describe Medsi as a side project built alongside full-time employment at TCS, with Rajesh's role titled Founding Engineer.
  - Rationale: this preserves the acquisition and engineering outcomes without implying overlapping full-time employment or an inaccurate co-founder title.
  - Implementation: the homepage and résumé use the Founding Engineer title; the homepage, Medsi article, and `llms.txt` use the clarified side-project chronology.
  - Status: implemented.

- Decision: greet visitors as "Raj" and keep "Rajesh Pandey" in the kicker, page titles, structured data, résumé, and author box.
  - Rationale: Raj is the name used day to day; the full name is what people search for.
- Decision: show Brello first in selected work, and use its public App Store ratings in the highlights in place of Medsi consultations.
  - Rationale: it is the most recent large project, and anyone can check the number. Checked 2026-12-29: 5,621 US ratings at 4.6 stars, Google Play 4.6. Use only public store figures. Say "led the team that built it", because others wrote a large part of the code.

- Decision: the public contact address is hello@rajeshpandey.dev (iCloud custom domain, mail records at Netlify DNS). Keep the MX, SPF and DKIM records when changing DNS.
- Decision: the billing migration article is withdrawn. `public/_redirects` sends its address to `/blog/` with a temporary 302.
- `public/resume.pdf` is the public one-page résumé, built from the Typst source in the private career repository.

- Decision: present Enma as released. Version 0.1.0 came out on 2026-12-30: free, GPL-3.0, signed and notarized by Apple, macOS 14 or later on Apple silicon, about 4 MB.
  - Implementation: `ENMA_URL` and `ENMA_SOURCE_URL` in `src/consts.ts` feed the homepage section, footer, command menu, and `llms.txt`. The iPhone app is only planned, so give no price or date.

## Current Tasks

- The private résumé source (`Rajesh-Pandey-Public-Resume.typ`) still says Enma is "In development". `public/resume.pdf` says "Free and open source". Make the same change in the source before the next résumé build.

## Completed Work

- Reframed the homepage around Rajesh as an engineer: personal introduction, selected engineering work, ownership and decision evidence, experience, technical focus, side projects, writing, about, and contact.
- Aligned career and project claims across the homepage, articles, discovery copy, and résumé: Medsi's side-project chronology and Founding Engineer title, six-plus years of professional shipping, the formal TCS Developer title, the billing migration boundary, integration count, and campus leadership scale.
- Added OrderHive to side projects as a shipped SvelteKit/Firebase/DocuSign sales-operations platform and refreshed the résumé.
- Added functional keyboard navigation through `Cmd/Ctrl+K`, command filtering, direct résumé/GitHub/contact actions, and a hidden debug-mode easter egg.
- Replaced the nested desktop scroller, rotating title, count-up metrics, aurora, animated grid, glowing status dot, and spinning border treatment with normal document flow and restrained motion.
- Unified navigation and footer behavior across every route, including a skip link, visible focus states, mobile navigation, and current-page semantics.
- Rebuilt the blog index with a clear editorial hierarchy, featured article, topics, reading time, RSS discovery, and semantic article headings.
- Rebuilt article pages with a visible deck, responsive hero art, key takeaways, table of contents, readable typography, author context, related reading, and internal links.
- Added concise search titles, updated descriptions, article update dates, topic-specific cover art, descriptive alt text, and three structured-data image aspect ratios per post.
- Removed the ignored global meta-keywords output and inaccurate global sitemap freshness fields.
- Restyled every route, the icons, and the default social card to the terminal look, and replaced the layered stylesheet with a single pass of rules.
- Styled article tables and restored list markers, which the CSS reset had removed.
- Simplified the homepage hero to two distinct actions: selected work and résumé. GitHub remains available in the global navigation.
- Added active-section feedback to the desktop portfolio index so long-form scanning keeps a clear sense of location.
- Raised visible navigation and standalone action targets to a 44px minimum and keep all text above the WCAG AA contrast threshold in both themes.
- Verified a production build, built redirect artifact, generated sitemap, canonical metadata, responsive image output, mobile overflow, heading structure, image alt text, and article table-of-contents links.

## Important Discoveries

- The portfolio already contained strong evidence: 250,000+ Medsi downloads, 5,000+ consultations, a 2024 acquisition, order and subscription migration work, and 7+ production integrations. The main issue was prioritization, not a lack of credible material.
- Outcome-led hero copy, oversized case imagery, capability cards, and repeated conversion CTAs made the first redesign feel like a product or agency site. Developer identity is clearer when the page leads with the person and makes each claim resolve into role, system, decision, and result.
- The previous blog inherited generic Bear/Astro styling and conflicted with the homepage theme.
- Both posts had no hero image, so article listings and social metadata fell back to generic branding.
- All fonts are local files, so builds no longer download fonts.
- Maple Mono has no ⌘ or ⌥ glyph. Those keys come from the system font.
- The Enma page's Maple Mono subset lacks é and ↗, so this repository has its own wider subset, cut from Maple Mono NF CN 7.900 with `fonttools subset` (Latin, Latin Extended-A, punctuation, arrows, box drawing, ❯). A new symbol outside those ranges needs a new subset.
- Article cover images are dark with a coral accent. They work on both themes, and their alt text names the coral colour.
- Explicit font preloads produced unused-resource warnings in Firefox even though the same self-hosted faces were declared and applied. The preload hints were removed; Astro still emits the font-face declarations and optimized fallbacks.
- The homepage did not need another visual concept or content section. Responsive review showed that section orientation, motion timing, and undersized text-link targets were the remaining high-value design gaps.
- `public/_redirects` continues to be copied unchanged to `dist/_redirects`.
- Full-time employment chronology is non-overlapping. Medsi was a side project during the TCS period and its transition overlapped the first three months of the post-acquisition HelloWellness role; Allia Health Group followed HelloWellness.

## Technical Debt

- The blog has only two articles. Search visibility will depend more on publishing deeper first-hand material and earning relevant links than on additional metadata.
- Tag archive or search routes are intentionally deferred until the article library is large enough to justify them.
- The existing posts can grow into deeper case studies with architecture diagrams, anonymized failure examples, reconciliation details, and primary-source references.
- The README still contains the original Astro starter content and should be rewritten as project-specific documentation.
- Playwright is installed, but the repository has no test, type-check, or lint scripts and no tracked automated tests.

## Open Questions

- After deployment, confirm whether production hosting normalizes trailing-slash variants consistently before changing Astro's permissive `trailingSlash: 'ignore'` setting.

## Working Agreements

- Use Bun for package scripts and builds.
- Commit with the GitHub noreply address, set in this repository's own Git config. Check `git config user.email` in a new clone.
- History was rewritten on 2026-12-29. Clones from before that date must be replaced, not merged or pushed.
- Start development servers with `astro dev --background`.
- Preserve existing public route slugs unless a redirect plan is approved.
- Keep canonical head metadata in `src/components/BaseHead.astro` and structured-data builders in `src/lib/seo.ts`.
- Use shared visual tokens and components from `src/styles/global.css`; do not reintroduce unrelated page-local themes.
- Give every published post an article-specific image, meaningful alt text, concise search title, takeaways, tags, and accurate publication/update dates.
- Regenerate portrait-derived brand and SEO assets with `node scripts/generate-assets.mjs`; do not hand-edit generated raster assets. The social card needs Maple Mono installed on the machine.
- Exclude draft blog posts from builds, listings, sitemap, RSS, and `llms.txt`.
- Keep structured data aligned with visible claims.
- Keep role titles, employment chronology, résumé content, article copy, and `llms.txt` synchronized when career facts change.

## Handoff Notes

- Current objective: maintain and extend the personal developer portfolio and editorial engineering blog without diluting its developer-first character.
- Current status: the terminal look, the Enma section with its release links, page view counting and the Brello entry are live. `main` publishes through Netlify in under a minute. Career claims align with `public/resume.pdf`.
- Blockers: none.
- Next steps:
  1. Update the Enma line in the private résumé source, as listed under Current Tasks.
  2. Validate live article URLs in Google Rich Results Test and Search Console URL Inspection.
  3. Submit or refresh the sitemap in Google Search Console and Bing Webmaster Tools.
  4. Monitor Core Web Vitals, search queries, generative-search visibility, and contact conversions.
  5. Publish additional evidence-rich articles in the four established topic clusters.
- Relevant files: `src/pages/index.astro`, `src/pages/blog/index.astro`, `src/layouts/BlogPost.astro`, `src/styles/global.css`, `src/components/CharacterField.astro`, `src/content/blog/`, `src/components/BaseHead.astro`, `src/lib/seo.ts`, `src/pages/llms.txt.ts`, `public/robots.txt`, `public/resume.pdf`.
- Useful commands: `./node_modules/.bin/astro dev --background`, `bun run build`, `node scripts/generate-assets.mjs`, and `git diff --check`.
