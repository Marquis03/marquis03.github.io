(function exposeHomepageRenderers(root, factory) {
    const renderers = factory();

    if (typeof module === "object" && module.exports) {
        module.exports = renderers;
    }

    if (root) {
        root.HOMEPAGE_RENDERERS = renderers;
    }
})(typeof window !== "undefined" ? window : null, function createRenderers() {
    const ICONS = {
        copy: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
        zoom: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6"/><path d="M8 11h6"/></svg>',
        bibtex: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/></svg>',
        medal1: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 8.5 6 2h12l-2.5 6.5"/><circle cx="12" cy="14.5" r="6.5"/><path d="M12 11.5v6"/><path d="M10.5 13 12 11.5"/></svg>',
        medal2: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 8.5 6 2h12l-2.5 6.5"/><circle cx="12" cy="14.5" r="6.5"/><path d="M10.2 13a1.8 1.8 0 0 1 3.6.3c0 1.2-1.8 2-3.6 3.7h3.8"/></svg>',
        medal3: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 8.5 6 2h12l-2.5 6.5"/><circle cx="12" cy="14.5" r="6.5"/><path d="M10.3 12.6a1.7 1.7 0 0 1 3.3.5c0 .9-.7 1.4-1.6 1.5 1 .1 1.7.7 1.7 1.6a1.8 1.8 0 0 1-3.5.5"/></svg>',
        award: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9.5" r="5.5"/><path d="m12 6.8.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z"/><path d="M8.5 14.2 7 22l5-2.6L17 22l-1.5-7.8"/></svg>',
        rank: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20h18"/><rect x="4" y="12" width="4.5" height="8" rx="1"/><rect x="9.75" y="6" width="4.5" height="14" rx="1"/><rect x="15.5" y="15" width="4.5" height="5" rx="1"/></svg>',
        bonus: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M14.8 9A2 2 0 0 0 13 8h-2a2 2 0 1 0 0 4h2a2 2 0 1 1 0 4h-2a2 2 0 0 1-1.8-1"/><path d="M12 6v2"/><path d="M12 16v2"/></svg>',
        chevronUp: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>',
        star: '<svg class="ui-icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Zm0 2.445L6.615 5.5a.75.75 0 0 1-.564.41l-3.097.45 2.24 2.184a.75.75 0 0 1 .216.664l-.528 3.084 2.769-1.456a.75.75 0 0 1 .698 0l2.77 1.456-.53-3.084a.75.75 0 0 1 .216-.664l2.24-2.183-3.096-.45a.75.75 0 0 1-.564-.41L8 2.694Z"/></svg>',
    };

    function escapeText(value) {
        return String(value)
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#39;");
    }

    function escapeAttribute(value) {
        return escapeText(value).replace(/\r?\n/g, "&#10;");
    }

    function assetAttribute(value) {
        return escapeAttribute(String(value));
    }

    function escapeRegex(value) {
        return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    function sizeAttrs(width, height) {
        return Number(width) > 0 && Number(height) > 0
            ? ` width="${width}" height="${height}"`
            : "";
    }

    function organizationLinkMarkup(organization, useShortName) {
        const label = useShortName && organization.shortName
            ? organization.shortName
            : organization.name;
        const ariaLabel = label === organization.name
            ? ""
            : ` aria-label="${escapeAttribute(organization.name)}"`;
        return `<a class="affiliation-link" href="${assetAttribute(organization.url)}"${ariaLabel}><img src="${assetAttribute(`assets/images/logos/${organization.logo}`)}" alt="" aria-hidden="true"${sizeAttrs(organization.logoWidth, organization.logoHeight)}>${escapeText(label)}</a>`;
    }

    // Expands {{org:key}} and {{org:key:short}} placeholders in rich content strings.
    function renderRichText(value, organizations) {
        const text = String(value);
        if (!organizations) return text;
        return text.replace(
            /\{\{org:([a-zA-Z0-9_-]+)(?::(short))?\}\}/g,
            (match, key, variant) => {
                const org = organizations[key];
                return org ? organizationLinkMarkup(org, variant === "short") : match;
            },
        );
    }

    function renderAuthors(authorsText, selfName) {
        const escaped = escapeText(authorsText);
        if (!selfName) return escaped;
        const pattern = new RegExp(`(${escapeRegex(escapeText(selfName))}[*†]?)`, "g");
        return escaped.replace(pattern, '<span class="author-self">$1</span>');
    }

    function dateTime(value) {
        return escapeAttribute(String(value).replace(".", "-"));
    }

    function logoRatioClass(width, height) {
        if (!Number(width) || !Number(height)) return "";
        const ratio = width / height;
        if (ratio >= 2.2) return "record-logo--wide";
        if (ratio > 1.25) return "record-logo--landscape";
        return "record-logo--square";
    }

    function inferPaperYear(paper) {
        if (paper.year) return Number(paper.year);
        const venueYear = String(paper.venue || "").match(/\b(20\d{2})\b/);
        if (venueYear) return Number(venueYear[1]);
        const arxivId = String(paper.venue || paper.url || "").match(/\b(\d{2})(?:0[1-9]|1[0-2])\.\d{4,5}\b/);
        if (arxivId) return 2000 + Number(arxivId[1]);
        const bibYear = String(paper.bibtex || "").match(/\byear\s*=\s*[{" ]*(\d{4})/i);
        if (bibYear) return Number(bibYear[1]);
        return null;
    }

    function inferVenueType(paper) {
        if (paper.venueType === "conference" || paper.venueType === "preprint") {
            return paper.venueType;
        }
        return /^arXiv\b/i.test(String(paper.venue || "")) ? "preprint" : "conference";
    }

    function inferVenueShort(paper, venueType) {
        if (paper.venueShort) return paper.venueShort;
        if (venueType === "preprint") {
            const year = inferPaperYear(paper);
            return year ? `arXiv ${year}` : "arXiv";
        }
        return "";
    }

    function medalTier(medal) {
        if (medal === "🥇") return "gold";
        if (medal === "🥈") return "silver";
        if (medal === "🥉") return "bronze";
        return "award";
    }

    function navigationList(siteData) {
        return siteData.navigation
            .map(
                (item) =>
                    `<li><a class="section-nav__link" href="#${escapeAttribute(item.id)}">${escapeText(item.label)}</a></li>`,
            )
            .join("\n");
    }

    function footer(siteData) {
        return `
      <p class="site-footer__meta">${escapeText(siteData.footer.copyright)}</p>
      <a class="back-top" href="#about" aria-label="Back to top" title="Back to top">
        ${ICONS.chevronUp}
        <span>Top</span>
      </a>
    `;
    }

    function formatMetricCount(value) {
        const count = Number(value);
        if (!Number.isFinite(count) || count <= 0) return "";
        if (count >= 1000) {
            return `${(count / 1000).toFixed(count >= 10000 ? 0 : 1).replace(/\.0$/, "")}k`;
        }
        return String(Math.round(count));
    }

    function profileLinkMarkup(link, metrics) {
        const isMailto = String(link.url).startsWith("mailto:");
        if (isMailto) {
            const email = String(link.url).slice("mailto:".length).split("?")[0];
            return `
            <span class="profile-link-group">
              <a class="profile-link profile-link--grouped" href="${assetAttribute(link.url)}">
                <img class="profile-link-icon" src="${assetAttribute(`assets/icons/${link.icon}`)}" alt="" aria-hidden="true">
                <span>${escapeText(link.label)}</span>
              </a>
              <button class="profile-copy-btn" type="button" data-copy-email="${escapeAttribute(email)}" aria-label="Copy email address ${escapeAttribute(email)}" title="Copy ${escapeAttribute(email)}">
                ${ICONS.copy}
              </button>
            </span>
          `;
        }

        const isScholar = /scholar\.google\./i.test(String(link.url));
        const totalCitations = isScholar ? formatMetricCount(metrics?.scholar?.citations) : "";
        const metricBadge = totalCitations
            ? `<span class="pill-metric" aria-label="${escapeAttribute(totalCitations)} Google Scholar citations" title="Total Google Scholar citations: ${escapeAttribute(metrics.scholar.citations)}">${escapeText(totalCitations)}</span>`
            : "";

        return `
            <a class="profile-link" href="${assetAttribute(link.url)}">
              <img class="profile-link-icon" src="${assetAttribute(`assets/icons/${link.icon}`)}" alt="" aria-hidden="true">
              <span>${escapeText(link.label)}</span>${metricBadge}
            </a>
          `;
    }

    function profile(profileData, options) {
        const organizations = options && options.organizations;
        const metrics = options && options.metrics;
        const interests = Array.isArray(profileData.interests) && profileData.interests.length > 0
            ? `
        <ul class="profile-tags" aria-label="Research interests">
          ${profileData.interests
              .map((tag) => `<li class="profile-tag">${escapeText(tag)}</li>`)
              .join("")}
        </ul>`
            : "";

        return `
      <div class="profile-body">
        <h1 class="name">
          ${escapeText(profileData.name)}
          <span class="name-divider">/</span>
          <span class="chinese-name" lang="zh-CN">${escapeText(profileData.chineseName)}</span>
        </h1>
        ${interests}
        ${profileData.bio.map((text) => `<p class="profile-intro">${renderRichText(text, organizations)}</p>`).join("")}
        <div class="profile-links">
          ${profileData.links.map((link) => profileLinkMarkup(link, metrics)).join("")}
        </div>
      </div>
      <figure class="profile-portrait">
        <div class="avatar-frame">
          <img class="avatar" src="${assetAttribute(profileData.avatar)}" alt="${escapeAttribute(profileData.avatarAlt)}"${sizeAttrs(profileData.avatarWidth, profileData.avatarHeight)} fetchpriority="high">
        </div>
        <figcaption class="portrait-caption">${renderRichText(profileData.caption, organizations)}</figcaption>
      </figure>
    `;
    }

    function newsItems(entries, visibleCount, enhanced, organizations) {
        return entries
            .map((item, index) => {
                const isRecent = index < visibleCount;
                return `
      <li
        class="news-item"
        data-selected="${isRecent}"
        data-reveal-item
        ${enhanced && !isRecent ? "hidden" : ""}
      >
        <time datetime="${dateTime(item.date)}">${escapeText(item.date)}</time>
        <p>${renderRichText(item.content, organizations)}</p>
      </li>
    `;
            })
            .join("");
    }

    function news(newsData, options) {
        const enhanced = options && options.enhanced;
        const organizations = options && options.organizations;
        const hasMore = newsData.entries.length > newsData.visibleCount;

        return `
      <header class="section-heading" data-reveal-item>
        <h2 class="section-title" id="news-heading">News</h2>
        ${
            hasMore
                ? `<button class="research-toggle" id="news-toggle" type="button" aria-controls="news-list" hidden>View all</button>`
                : ""
        }
      </header>
      <p class="sr-only" id="news-status" role="status" aria-live="polite"></p>
      <ul class="news-list" id="news-list">${newsItems(newsData.entries, newsData.visibleCount, enhanced, organizations)}</ul>
    `;
    }

    function researchLinks(links, paper, index, paperMetrics) {
        const stars = formatMetricCount(paperMetrics?.stars);
        const citations = formatMetricCount(paperMetrics?.citations);

        const standardLinks = links
            .map((link) => {
                const isGithub = /^https?:\/\/github\.com\/[^/]+\/[^/?#]+/i.test(String(link.url));
                const starBadge = isGithub && stars
                    ? `<span class="pill-metric pill-metric--star" aria-label="${escapeAttribute(paperMetrics.stars)} GitHub stars">${ICONS.star}<span>${escapeText(stars)}</span></span>`
                    : "";
                return `
      <a class="link-with-icon" href="${assetAttribute(link.url)}">
        <img src="${assetAttribute(`assets/icons/${link.icon}`)}" alt="" aria-hidden="true">
        <span>${escapeText(link.label)}</span>${starBadge}
      </a>
    `;
            })
            .join("");

        const citedByUrl =
            paperMetrics?.citedByUrl ||
            `https://scholar.google.com/scholar?q=${encodeURIComponent(paper.title)}`;
        const citationLink = citations
            ? `
      <a class="link-with-icon" href="${assetAttribute(citedByUrl)}" title="Google Scholar citations">
        <img src="${assetAttribute("assets/icons/google-scholar.svg")}" alt="" aria-hidden="true">
        <span>Citations</span><span class="pill-metric">${escapeText(citations)}</span>
      </a>
    `
            : "";

        const bibtexButton = paper.bibtex
            ? `
      <button class="link-with-icon bibtex-toggle" type="button" aria-expanded="false" aria-controls="bibtex-${index}" data-bibtex-toggle="bibtex-${index}">
        ${ICONS.bibtex}
        <span>BibTeX</span>
      </button>
    `
            : "";

        return `${standardLinks}${citationLink}${bibtexButton}`;
    }

    function research(entries, options) {
        const enhanced = options && options.enhanced;
        const selfName = options && options.selfName;
        const papersMetrics = (options && options.metrics && options.metrics.papers) || {};
        const papers = entries
            .map((paper, index) => {
                const paperMetrics = papersMetrics[paper.id];
                const venueType = inferVenueType(paper);
                const venueShort = inferVenueShort(paper, venueType);
                const venueBadge = venueShort
                    ? `<span class="venue-badge venue-badge--${venueType}">${escapeText(venueShort)}</span>`
                    : "";
                const bibtexPanel = paper.bibtex
                    ? `
          <div class="bibtex-panel" data-publication="${escapeAttribute(paper.id)}" id="bibtex-${index}" hidden>
            <div class="bibtex-panel__header">
              <span class="bibtex-panel__label">BibTeX Citation</span>
              <button class="bibtex-copy-btn" type="button" data-copy-bibtex="${escapeAttribute(paper.bibtex)}">
                ${ICONS.copy}
                <span>Copy</span>
              </button>
            </div>
            <pre class="bibtex-code"><code>${escapeText(paper.bibtex)}</code></pre>
          </div>`
                    : "";

                return `
      <article
        class="paper-row"
        data-selected="${paper.selected}"
        data-reveal-item
        ${enhanced && !paper.selected ? "hidden" : ""}
      >
        <a class="paper-figure" href="${assetAttribute(paper.image)}" data-figure data-caption="${escapeAttribute(paper.title)}" aria-label="Preview figure for ${escapeAttribute(paper.title)}">
          <span class="paper-figure__frame">
            <img src="${assetAttribute(paper.image)}" alt="Overview figure of ${escapeAttribute(paper.title)}"${sizeAttrs(paper.imageWidth, paper.imageHeight)} loading="lazy" decoding="async">
            <span class="paper-figure__zoom" aria-hidden="true">${ICONS.zoom}</span>
          </span>
        </a>
        <div class="paper-body">
          <h3 class="papertitle"><a href="${assetAttribute(paper.url)}">${escapeText(paper.title)}</a></h3>
          <p class="authors">${renderAuthors(paper.authors, selfName)}</p>
          <p class="venue-line">${venueBadge}<span class="venue-full">${escapeText(paper.venue)}</span></p>
          <div class="paper-links-group">${researchLinks(paper.links, paper, index, paperMetrics)}</div>
          ${bibtexPanel}
        </div>
      </article>
    `;
            })
            .join("");

        return `
      <header class="section-heading research-heading" data-reveal-item>
        <h2 class="section-title" id="research-heading">${enhanced ? "Research" : "All Research"}</h2>
        <button class="research-toggle" id="research-toggle" type="button" aria-controls="research-papers" hidden>View all</button>
      </header>
      <p class="paper-meta-note" data-reveal-item>* Equal contribution &nbsp; † Corresponding author</p>
      <p class="sr-only" id="research-status" role="status" aria-live="polite"></p>
      <div id="research-papers">${papers}</div>
    `;
    }

    function tierIcon(tier) {
        if (tier === "gold") return ICONS.medal1;
        if (tier === "silver") return ICONS.medal2;
        if (tier === "bronze") return ICONS.medal3;
        return ICONS.award;
    }

    function formatCompetitionRank(rank) {
        const match = String(rank).match(
            /^(\d+)(?:st|nd|rd|th)\s+of\s+([\d,]+)\s*·\s*(Top\s+[\d.]+%)$/i,
        );
        if (!match) return `<span>${escapeText(rank)}</span>`;
        const [, place, total, topPct] = match;
        return `<span class="comp-rank-top">${escapeText(topPct)}</span><span class="comp-rank-pos">(${escapeText(place)}/${escapeText(total)})</span>`;
    }

    function competitionDetails(item) {
        const tier = medalTier(item.medal);
        return [
            item.result &&
                `<span class="comp-badge comp-badge--${tier}">${tierIcon(tier)}<span>${escapeText(item.result)}</span></span>`,
            item.rank &&
                `<span class="comp-meta comp-meta--rank">${ICONS.rank}${formatCompetitionRank(item.rank)}</span>`,
            item.bonus &&
                `<span class="comp-meta">${ICONS.bonus}<span>${escapeText(item.bonus)}</span></span>`,
        ]
            .filter(Boolean)
            .join("");
    }

    function competitions(entries, options) {
        const enhanced = options && options.enhanced;
        const orderedCompetitions = entries
            .slice()
            .sort((a, b) => b.date.localeCompare(a.date));

        const records = orderedCompetitions
            .map((item) => {
                const ratioClass = logoRatioClass(item.logoWidth, item.logoHeight);
                return `
      <article
        class="record-row competition-row"
        data-selected="${item.selected}"
        data-reveal-item
        ${enhanced && !item.selected ? "hidden" : ""}
      >
        <a class="record-logo${ratioClass ? ` ${ratioClass}` : ""}" href="${assetAttribute(item.url)}" aria-label="${escapeAttribute(item.name)}">
          <img src="${assetAttribute(`assets/images/logos/${item.logo}`)}" alt=""${sizeAttrs(item.logoWidth, item.logoHeight)} loading="lazy" decoding="async">
        </a>
        <div class="record-content">
          <div class="record-heading">
            <h3 class="record-title">
              <a href="${assetAttribute(item.url)}">${escapeText(item.name)}</a>
            </h3>
            <time class="record-date" datetime="${dateTime(item.date)}">${escapeText(item.date)}</time>
          </div>
          <div class="record-meta">
            <p class="record-details competition-details">${competitionDetails(item)}</p>
          </div>
        </div>
      </article>
    `;
            })
            .join("");

        return `
      <header class="section-heading research-heading" data-reveal-item>
        <h2 class="section-title" id="competition-heading">${enhanced ? "Competition" : "All Competition"}</h2>
        <button class="research-toggle" id="competition-toggle" type="button" aria-controls="competition-list" hidden>View all</button>
      </header>
      <p class="sr-only" id="competition-status" role="status" aria-live="polite"></p>
      <div id="competition-list">${records}</div>
    `;
    }

    function periodMarkup(period) {
        const parts = period.split(" – ");
        const start = parts[0];
        const end = parts[1];
        const startMarkup = `<time datetime="${dateTime(start)}">${escapeText(start)}</time>`;

        if (!end) return startMarkup;
        const endMarkup =
            end === "Present"
                ? escapeText(end)
                : `<time datetime="${dateTime(end)}">${escapeText(end)}</time>`;
        return `${startMarkup} – ${endMarkup}`;
    }

    function resolveInstitutionItem(item, organizations) {
        const org = item.org && organizations ? organizations[item.org] : null;
        if (!org) return item;
        const useRecordLogo = Boolean(org.recordLogo);
        return {
            ...item,
            institution: item.institution || org.name,
            url: item.url !== undefined ? item.url : org.url,
            logo: item.logo || (useRecordLogo ? org.recordLogo : org.logo),
            logoWidth: item.logoWidth || (useRecordLogo ? org.recordLogoWidth : org.logoWidth),
            logoHeight: item.logoHeight || (useRecordLogo ? org.recordLogoHeight : org.logoHeight),
        };
    }

    function institutionRows(entries, organizations) {
        return entries
            .map((rawItem) => {
                const item = resolveInstitutionItem(rawItem, organizations);
                const ratioClass = logoRatioClass(item.logoWidth, item.logoHeight);
                const logoClass = `record-logo${ratioClass ? ` ${ratioClass}` : ""}`;
                const logo = item.url
                    ? `
          <a class="${logoClass}" href="${assetAttribute(item.url)}" aria-label="${escapeAttribute(item.institution)}">
            <img src="${assetAttribute(`assets/images/logos/${item.logo}`)}" alt=""${sizeAttrs(item.logoWidth, item.logoHeight)} loading="lazy" decoding="async">
          </a>
        `
                    : `
          <div class="${logoClass}">
            <img src="${assetAttribute(`assets/images/logos/${item.logo}`)}" alt="${escapeAttribute(item.institution)}"${sizeAttrs(item.logoWidth, item.logoHeight)} loading="lazy" decoding="async">
          </div>
        `;
                const name = item.url
                    ? `<a href="${assetAttribute(item.url)}">${escapeText(item.institution)}</a>`
                    : escapeText(item.institution);

                return `
        <div
          class="record-row"
          data-reveal-item
        >
          ${logo}
          <div class="record-content">
            <div class="record-heading">
              <h3 class="record-title">${name}</h3>
              <p class="record-date">${periodMarkup(item.period)}</p>
            </div>
            <div class="record-meta">
              <p class="record-details">${escapeText(item.detail)}</p>
              <p class="record-location">${escapeText(item.location)}</p>
            </div>
          </div>
        </div>
      `;
            })
            .join("");
    }

    function institutions(entries, title, listId, options) {
        const organizations = options && options.organizations;
        return `
      <header class="section-heading" data-reveal-item>
        <h2 class="section-title">${escapeText(title)}</h2>
      </header>
      <div id="${escapeAttribute(listId)}">${institutionRows(entries, organizations)}</div>
    `;
    }

    return {
        competitions,
        footer,
        institutions,
        navigationList,
        news,
        profile,
        research,
    };
});
