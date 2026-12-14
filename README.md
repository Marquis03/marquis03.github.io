# Jue Hou — Academic Homepage

Personal academic website for **Jue Hou (侯爵)**, built with pure HTML5, modular CSS3, and vanilla JavaScript — zero frameworks, zero external CDN dependencies, double-click `index.html` previewable, and ready for direct GitHub Pages deployment.

Website: https://marquis03.github.io/

---

## Editing the homepage

Use Node.js 22 to match CI. No package installation is needed.

```sh
node scripts/build.cjs
node scripts/build.cjs --check
node scripts/check.cjs
```

Open `index.html` directly to preview the site. The browser renders local content edits on reload. Rebuild after editing citations, templates or the asset manifest, and before publishing. Commit the generated files together with the sources.

### Adding a publication

Choose a unique, stable ID in lowercase kebab-case. Use it for all three parts of the publication.

| Purpose | Example |
| --- | --- |
| Title, authors, venue, links and selection | `id: "g-skill"` in `content/publications.js` |
| One complete BibTeX entry | `content/citations/g-skill.bib` |
| Overview figure | `assets/images/publications/g-skill.webp` |

Keep the original BibTeX key inside the file. Reordering publications does not affect citation matching. The build checks for duplicate IDs, duplicate citation keys, missing files and unused entries. It embeds the citation text in `index.html` so local previews work offline without fetching files.

### Finding the right file

| Directory | Contents |
| --- | --- |
| `content/` | Site settings, profile, institutions, news, publications, education, experience and competitions |
| `src/templates/` | HTML shell in `page.html` and shared markup functions in `sections.js` |
| `src/client/` | Local preview, navigation, interactions and production analytics |
| `src/styles/` | Design tokens, base rules, component styles by section and responsive overrides |
| `assets/` | Fonts, icons, images, organization logos and award certificates |
| `scripts/` | Build, validation, citation loading, image dimensions and the ordered asset manifest |

Register styles and scripts once in `scripts/manifest.cjs`. The build inserts them into the HTML in order. Use lowercase kebab-case for source and asset names. For certificates include the year, event and result, for example `2023-icpc-sichuan-gold.png`.

The GitHub Pages fallback in `404.html` forwards browser visits to renamed assets when JavaScript is enabled. Use the new paths for embedded images and direct downloads.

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
