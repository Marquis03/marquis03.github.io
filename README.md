# Jue Hou — Academic Homepage

Personal academic website for **Jue Hou (侯爵)**, built with pure HTML5, modular CSS3, and vanilla JavaScript — zero frameworks, zero external CDN dependencies, double-click `index.html` previewable, and ready for direct GitHub Pages deployment.

Website: https://marquis03.github.io/

---

## Project Architecture

The repository is organized around strict separation of **Content**, **Presentation/Behavior**, **Static Assets**, and **Build/Validation Tooling**:

```text
marquis03.github.io/
├── index.html                 # Generated entry page (pre-rendered static HTML + progressive enhancement)
├── robots.txt                 # Auto-generated crawler & AI-agent access policy
├── sitemap.xml                # Auto-generated XML sitemap
├── llms.txt                   # Auto-generated GEO profile (LLM-friendly Markdown summary)
├── .gitattributes             # Enforces consistent LF line endings across platforms
├── .nojekyll                  # GitHub Pages direct static hosting flag
├── .github/workflows/check.yml # CI check verifying static build sync and data integrity
│
├── content/                   # [Information Layer] Edit only these files to update personal info
│   ├── site.js                # Site URL, title, description, navigation, verification & analytics
│   ├── organizations.js       # Shared institution/company entities, links, and logos
│   ├── profile.js             # Name, research interests, bio, avatar, contact & social links
│   ├── news.js                # News timeline entries and default visible count
│   ├── research.js            # Publications, venues, badges, links, and BibTeX entries
│   ├── education.js           # Education records
│   ├── experience.js          # Internship and work experience records
│   └── competitions.js        # Competition awards, rankings, and prizes
│
├── src/                       # [Template, Style & Behavior Layer] Decoupled from personal data
│   ├── template.html          # Clean HTML shell source used by scripts/build.cjs to generate index.html
│   ├── styles/
│   │   ├── tokens.css         # Light & dark theme palettes, typography, shadows, tier colors
│   │   ├── base.css           # Fonts, reset, layout shell, scroll progress, reveal motion
│   │   ├── components.css     # Navigation, hero, news, papers, BibTeX, records, dialog, footer
│   │   └── responsive.css     # Breakpoints, reduced-motion, and print styles
│   ├── templates/
│   │   └── renderers.js       # Pure HTML render functions shared by browser and static builder
│   └── scripts/
│       ├── app.js             # Client-side hydration & external link accessibility
│       ├── navigation.js      # Scroll-spy sidebar / frosted sticky top bar
│       ├── interactions.js    # Dark mode toggle, copy email/BibTeX, toggles, modal, scroll reveal
│       └── analytics.js       # Production-only Umami analytics loader & academic event tracking
│
├── assets/                    # [Static Assets] Local fonts, icons, images, logos, certificates
│   ├── certificates/
│   ├── fonts/
│   ├── icons/
│   └── images/
│
└── scripts/                   # [Local Tooling] Pure Node.js built-ins, zero npm dependencies
    ├── build.cjs              # Regenerates static HTML, JSON-LD, sitemap.xml, robots.txt, llms.txt
    ├── check.cjs              # Validates content schemas, local paths, IDs, and SEO/GEO files
    ├── manifest.cjs           # Shared entry list + auto-derivation of image dimensions & metadata
    └── image-size.cjs         # Zero-dependency PNG/JPEG/WebP/SVG dimension reader
```

---

## Local Preview (Double-Click Ready)

Simply **double-click `index.html`** to open it directly in any modern browser (`file://`).

- Content files use classic `<script defer>` assignments (`window.HOMEPAGE_DATA`) instead of `fetch()` or ES Modules, avoiding `file://` CORS restrictions.
- Modular CSS files are loaded via standard `<link rel="stylesheet">` tags in cascade order.
- Committed `index.html` already includes full pre-rendered static HTML, so content remains accessible even with JavaScript disabled.

---

## Editing & Building

1. Edit the relevant file(s) inside `content/` (or styles/templates inside `src/`).
2. Regenerate the static HTML and SEO/GEO artifacts:

```powershell
node scripts/build.cjs
```

3. Verify everything is in sync and passes all integrity checks:

```powershell
node scripts/build.cjs --check
node scripts/check.cjs
```

---

## SEO & GEO (Generative Engine Optimization)

Running `node scripts/build.cjs` keeps search-engine and AI-answer-engine artifacts automatically synchronized with `content/`:

- **Pre-rendered Semantic HTML**: Full biography, publications, education, experience, and honors are embedded directly in `index.html`.
- **Connected Schema.org `@graph` JSON-LD**: Links `WebSite`, `ProfilePage`, `Person` (`knowsAbout`, affiliations, awards, `sameAs`), and `ScholarlyArticle` nodes for every publication.
- **OpenGraph & Twitter Cards**: Structured `profile` metadata for crisp link previews.
- **`llms.txt` (`<link rel="alternate" type="text/markdown" href="llms.txt">`)**: Clean, factual Markdown summary designed for LLMs and AI search engines.
- **`robots.txt` & `sitemap.xml`**: Welcomes search and AI crawlers and points directly to `sitemap.xml` and `llms.txt`.

---

## Deployment

GitHub Pages serves the repository root directly from `main` with no CI pipeline or build framework required:

1. Run `node scripts/build.cjs` and `node scripts/check.cjs`.
2. Commit and push to `main`.
3. In GitHub **Settings → Pages**, select **Deploy from a branch** → `main` → `/(root)`.
