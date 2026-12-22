# Academic Homepage

> A minimal, zero-framework academic homepage template built with pure HTML, modular CSS, and vanilla JavaScript — double-click previewable, SEO & GEO ready, and deployable directly on GitHub Pages.

**[Live Demo](https://marquis03.github.io/)** &nbsp;·&nbsp; [Quick Start](#quick-start) &nbsp;·&nbsp; [Customization](#customization) &nbsp;·&nbsp; [Auto Metrics](#automated-metrics) &nbsp;·&nbsp; [Architecture](#architecture)

| Light | Paper | Sage |
| :---: | :---: | :---: |
| ![Light theme preview](assets/images/preview-light.webp) | ![Paper theme preview](assets/images/preview-paper.webp) | ![Sage theme preview](assets/images/preview-sage.webp) |

---

## Highlights

- **Zero Frameworks & Zero `npm install`** — Built purely with semantic HTML5, modular CSS3, and vanilla JS; build/validation scripts use only Node.js built-ins.
- **Double-Click `file://` Preview** — Open `index.html` directly in any browser without a local server. Editing `content/*.js` updates on reload.
- **Strict Content / Presentation Decoupling** — Personal data lives exclusively in `content/`, separated from templates (`src/templates/`), styles (`src/styles/`), and client scripts (`src/client/`).
- **Thoughtful Academic UX** — Three editorial themes (**Light**, **Paper**, and **Sage**) with a direct 3-swatch selector, configurable `defaultTheme` (zero flash), multiply-blended publication figures, responsive scroll-spy navigation, expandable `.bib` citations with one-click copy, lightbox figure zoom, and optically balanced institution/award logos.
- **Automated GitHub Stars & Google Scholar Citations** — Daily GitHub Actions workflow syncs repository stars and Google Scholar citation counts into static HTML with zero client-side API calls.
- **SEO & GEO Ready** — Automatically generates pre-rendered static HTML, connected Schema.org `@graph` JSON-LD (`WebSite`, `ProfilePage`, `Person`, `ScholarlyArticle`), OpenGraph/Twitter metadata, `robots.txt`, `sitemap.xml`, and an LLM-friendly [`llms.txt`](llms.txt).

---

## Quick Start

> Requires **Node.js 22+** for static building and validation. No package installation is required.

### 1. Fork & Clone

Fork this repository and rename it to `<your-username>.github.io` (or any repository name for a project page), then clone it locally:

```sh
git clone https://github.com/<your-username>/<your-username>.github.io.git
cd <your-username>.github.io
```

### 2. Replace Personal Content

Edit the files inside `content/` and place your avatar, logos, publication figures, and certificates under `assets/`.

### 3. Build, Validate & Preview

Run the one-click update script (or individual commands):

```sh
# Windows (double-click or run in terminal)
scripts\update.bat

# macOS / Linux / Git Bash
./scripts/update.sh
```

<details>
<summary>Manual commands & script flags</summary>

```sh
# Script flags
scripts\update.bat --skip-metrics   # Build & validate offline without fetching stars/citations
scripts\update.bat --push           # Non-interactive commit & push to origin/main

# Individual Node commands
node scripts/update-metrics.cjs     # Fetch GitHub stars & Google Scholar citations
node scripts/build.cjs              # Regenerate index.html, sitemap.xml, robots.txt, llms.txt
node scripts/build.cjs --check      # Verify generated files are in sync
node scripts/check.cjs              # Validate schemas, local paths, IDs, citations & SEO/GEO
```

</details>

Double-click `index.html` to preview locally in your browser.

### 4. Deploy to GitHub Pages

1. Commit and push both source files and generated files (`index.html`, `sitemap.xml`, `robots.txt`, `llms.txt`) to `main`.
2. In your repository **Settings → Pages**, set **Source** to **GitHub Actions**. Pushing to `main` (and daily scheduled metric updates) will automatically build and deploy the site via `.github/workflows/pages.yml`.

---

## Customization

### Content Files (`content/`)

All personal information is decoupled into plain JS data files under `content/`:

| File | Purpose |
| :--- | :--- |
| `content/site.js` | Site URL, `defaultTheme` (`"light"` / `"paper"` / `"sage"`), title, SEO description/keywords, navigation order, footer, search verification & optional analytics |
| `content/organizations.js` | Shared institution & company registry (name, short/Chinese name, URL, logo) |
| `content/profile.js` | Name, research interests, bio (supports `{{org:key}}` / `{{org:key:short}}` tokens), avatar, links & `rel="me"` profiles |
| `content/news.js` | Timeline updates and default visible count |
| `content/publications.js` | Papers, authors (auto-highlights your name), venues, links & selected status |
| `content/citations/*.bib` | One standalone `.bib` file per publication (embedded into `index.html` at build time) |
| `content/metrics.js` | Auto-maintained GitHub star counts and Google Scholar citations |
| `content/education.js` | Education records (reference shared entries via `org: "<key>"`) |
| `content/experience.js` | Internships and work experience records |
| `content/competitions.js` | Competition awards, rankings, prizes, and certificate links |

> **Auto-derived fields**: Image dimensions (`width`/`height`), optical logo aspect classes, publication years, default `arXiv YYYY` badges, ORCID identifiers, and SEO keyword lists are automatically inferred during `node scripts/build.cjs` — no manual pixel measurements needed.

### Adding a Publication

Pick a unique lowercase `kebab-case` ID (e.g., `my-paper`) and use it across three files:

| Part | Location |
| :--- | :--- |
| Paper metadata | Entry with `id: "my-paper"` in `content/publications.js` |
| BibTeX entry | `content/citations/my-paper.bib` |
| Overview figure | `assets/images/publications/my-paper.webp` |

Reordering papers in `content/publications.js` will never break citation matching. `scripts/check.cjs` validates against duplicate IDs, duplicate BibTeX keys, missing figures, and unused `.bib` files.

### Automated Metrics

GitHub repository stars and Google Scholar citations (both author total and per-paper counts) are synced automatically:

- **Script**: `scripts/update-metrics.cjs` reads your GitHub repo URLs from `content/publications.js` and your Google Scholar user ID from `content/profile.js`, writing results to `content/metrics.js`.
- **Schedule**: `.github/workflows/pages.yml` runs daily at **23:53 UTC (07:53 Beijing Time)** and supports manual triggering via **Actions → Deploy Pages & Update Metrics → Run workflow**. It fetches the latest counts, rebuilds the static site, and deploys directly to GitHub Pages without creating bot commits on `main`.
- **Fallback Protection**: If any upstream request fails or is rate-limited, previous values are preserved. For guaranteed Google Scholar reliability on cloud runners, you may optionally add a free `SERPAPI_KEY` in **Settings → Secrets and variables → Actions**.

### Analytics & Search Verification (Optional)

Configure in `content/site.js` (or omit the fields to disable):

- `verification.google` / `verification.bing` — Automatically emitted as `<meta>` verification tags in `index.html`.
- `analytics` — Supports privacy-first Umami Cloud tracking (`src/client/analytics.js`), active **only** on your configured production domain(s) so local `file://` and `localhost` previews never fire external requests.

---

## Architecture

```text
.
├── index.html                        # Generated static entry page (double-click previewable)
├── 404.html                          # GitHub Pages fallback & renamed-asset redirector
├── robots.txt                        # Auto-generated crawler & AI-agent access policy
├── sitemap.xml                       # Auto-generated XML sitemap with <lastmod>
├── llms.txt                          # Auto-generated GEO Markdown profile for LLMs
├── .gitattributes                    # Cross-platform LF/CRLF & binary line-ending rules
├── .nojekyll                         # Direct GitHub Pages static publishing flag
│
├── content/                          # [Data Layer] Personal information only
│   ├── site.js
│   ├── organizations.js
│   ├── profile.js
│   ├── news.js
│   ├── publications.js
│   ├── metrics.js                    # Auto-updated GitHub stars & Scholar citations
│   ├── education.js
│   ├── experience.js
│   ├── competitions.js
│   └── citations/*.bib
│
├── src/                              # [Presentation & Behavior Layer] Reusable template
│   ├── templates/
│   │   ├── page.html                 # Clean HTML shell
│   │   └── sections.js               # Pure renderers shared by browser & static builder
│   ├── client/
│   │   ├── homepage.js               # Local preview hydration & dynamic logo normalization
│   │   ├── navigation.js             # Scroll-spy sidebar & frosted mobile sticky bar
│   │   ├── interactions.js           # Theme toggle, copy, BibTeX, filters, modal & reveal
│   │   └── analytics.js              # Production-only Umami loader & academic events
│   └── styles/                       # Modular CSS (tokens, base, per-section, responsive)
│
├── assets/                           # [Static Assets] Local fonts, icons, images & PDFs
├── scripts/                          # [Tooling] Pure Node.js built-ins + one-click scripts
│   ├── build.cjs                     # Static HTML, JSON-LD, sitemap, robots & llms.txt builder
│   ├── check.cjs                     # Schema, link, ID, citation & SEO/GEO validator
│   ├── manifest.cjs                  # Single source of truth for assets & data enrichment
│   ├── citations.cjs                 # .bib loader & validator
│   ├── image-size.cjs                # Zero-dependency PNG/JPEG/WebP/SVG dimension reader
│   ├── update-metrics.cjs            # GitHub Stars & Google Scholar citation sync
│   ├── update.bat                    # Windows one-click update script
│   └── update.sh                     # macOS / Linux one-click update script
│
└── .github/workflows/
    ├── check.yml                     # CI check on push & pull request
    └── pages.yml                     # GitHub Pages deploy & daily scheduled metrics sync (no bot commits)
```

Register any new stylesheet or client script once in `scripts/manifest.cjs`; the build automatically injects them into `index.html` in order.

---

## SEO & GEO

Every run of `node scripts/build.cjs` keeps search-engine and AI-answer-engine artifacts synchronized:

- **Pre-rendered Semantic HTML**: Full content is embedded directly in `index.html` for crawlers and no-JS browsers.
- **Connected Schema.org `@graph` JSON-LD**: Links `WebSite`, `ProfilePage`, `Person` (`knowsAbout`, affiliations, awards, `sameAs`, ORCID), and `ScholarlyArticle` nodes for every publication.
- **`llms.txt` + `<link rel="alternate" type="text/markdown">`**: Clean, factual Markdown summary designed for LLMs and AI answer engines.
- **OpenGraph, Twitter Cards, `robots.txt` & `sitemap.xml`**: Ready out of the box.

---

## License

The template code (`src/`, `scripts/`, and `.github/workflows/`) is released under the [MIT License](LICENSE). Personal content, portraits, and certificates under `content/` and `assets/` are excluded — please replace them with your own when forking.
