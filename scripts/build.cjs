const fs = require("node:fs");
const path = require("node:path");
const { loadHomepageData, runtimeScripts, styleFiles } = require("./manifest.cjs");

const projectRoot = path.resolve(__dirname, "..");
const templatePath = path.join(projectRoot, "src", "templates", "page.html");
const notFoundTemplatePath = path.join(projectRoot, "src", "templates", "not-found.html");
const indexPath = path.join(projectRoot, "index.html");
const notFoundPath = path.join(projectRoot, "404.html");
const sitemapPath = path.join(projectRoot, "sitemap.xml");
const robotsPath = path.join(projectRoot, "robots.txt");
const llmsPath = path.join(projectRoot, "llms.txt");

const IMAGE_MIME_TYPES = {
    ".webp": "image/webp",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".avif": "image/avif",
    ".svg": "image/svg+xml",
};

function renderPagePreloads(data) {
    const favicon = data.site.favicon || "assets/images/favicon.ico";
    const lines = [
        `<link rel="icon" href="${escapeAttribute(favicon)}">`,
        `<link rel="preload" href="assets/fonts/outfit-latin.woff2" as="font" type="font/woff2" crossorigin>`,
    ];
    if (data.profile && data.profile.avatar) {
        const ext = path.extname(data.profile.avatar).toLowerCase();
        const typeAttr = IMAGE_MIME_TYPES[ext] ? ` type="${IMAGE_MIME_TYPES[ext]}"` : "";
        lines.push(
            `<link rel="preload" href="${escapeAttribute(data.profile.avatar)}" as="image"${typeAttr} fetchpriority="high">`,
        );
    }
    return lines.join("\n  ");
}

function renderNotFoundPage(data) {
    const lang = escapeAttribute(data.site.language || "en");
    const favicon = escapeAttribute(data.site.favicon || "assets/images/favicon.ico");
    return fs
        .readFileSync(notFoundTemplatePath, "utf8")
        .replace("<!-- NOT-FOUND-LANG -->", lang)
        .replace("<!-- NOT-FOUND-FAVICON -->", favicon);
}

function expandOrgPlainText(value, organizations) {
    return String(value).replace(
        /\{\{org:([a-zA-Z0-9_-]+)(?::(short))?\}\}/g,
        (match, key, variant) => {
            const org = organizations && organizations[key];
            if (!org) return match;
            return variant === "short" && org.shortName ? org.shortName : org.name;
        },
    );
}

function stripHtml(value, organizations) {
    return expandOrgPlainText(value, organizations)
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<[^>]+>/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

function indentBlock(html, indentation) {
    const lines = html
        .replace(/^\s*\n/, "")
        .replace(/\n\s*$/, "")
        .split("\n");

    let inPre = false;
    const preMask = lines.map((line) => {
        const inside = inPre;
        if (/<pre\b/i.test(line) && !/<\/pre>/i.test(line)) {
            inPre = true;
        } else if (/<\/pre>/i.test(line)) {
            inPre = false;
        }
        return inside;
    });

    const nonEmptyOutsidePre = lines.filter(
        (line, index) => !preMask[index] && line.trim().length > 0,
    );
    const minimumIndent = nonEmptyOutsidePre.length > 0
        ? Math.min(...nonEmptyOutsidePre.map((line) => line.match(/^\s*/)[0].length))
        : 0;

    return lines
        .map((line, index) => {
            if (preMask[index]) return line;
            return line.trim().length > 0
                ? indentation + line.slice(minimumIndent)
                : "";
        })
        .join("\n");
}

function replaceGeneratedBlock(document, sectionId, html, indentation = "      ") {
    const startMarker = `<!-- STATIC-CONTENT:${sectionId}:START -->`;
    const endMarker = `<!-- STATIC-CONTENT:${sectionId}:END -->`;
    const start = document.indexOf(startMarker);
    const end = document.indexOf(endMarker);

    if (start === -1 || end === -1 || end < start) {
        throw new Error(`Missing static-content markers for ${sectionId}.`);
    }

    const contentStart = start + startMarker.length;
    const generated = `\n${indentBlock(html, indentation)}\n${indentation}`;
    return document.slice(0, contentStart) + generated + document.slice(end);
}

function escapeAttribute(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll('"', "&quot;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
}

function parseAuthors(authorsHtml, selfName, personId) {
    return stripHtml(authorsHtml)
        .split(",")
        .map((name) => name.replace(/[*†]/g, "").trim())
        .filter(Boolean)
        .map((name) =>
            name === selfName
                ? { "@id": personId }
                : { "@type": "Person", name },
        );
}

function buildStructuredData(data) {
    const siteUrl = new URL(data.site.url).href;
    const personId = `${siteUrl}#person`;
    const websiteId = `${siteUrl}#website`;
    const profilePageId = `${siteUrl}#profilepage`;
    const profile = data.profile;
    const metadata = profile.metadata;
    const imageUrl = new URL(profile.avatar, siteUrl);

    const email = profile.links.find((link) => link.url.startsWith("mailto:"));
    const allProfiles = [
        ...profile.links,
        ...(Array.isArray(profile.additionalProfiles) ? profile.additionalProfiles : []),
    ];
    const sameAs = Array.from(
        new Set(
            allProfiles
                .map((link) => link.url)
                .filter((url) => /^https?:\/\//i.test(url)),
        ),
    );
    const alternateNames =
        Array.isArray(metadata.alternateNames) && metadata.alternateNames.length > 0
            ? metadata.alternateNames
            : profile.chineseName;

    const awards = data.competitions.map((item) =>
        [item.result, item.name, item.rank ? `(${item.rank})` : ""]
            .filter(Boolean)
            .join(" — "),
    );

    const personNode = {
        "@type": "Person",
        "@id": personId,
        name: profile.name,
        ...(profile.givenName ? { givenName: profile.givenName } : {}),
        ...(profile.familyName ? { familyName: profile.familyName } : {}),
        alternateName: alternateNames,
        ...(metadata.orcid
            ? {
                  identifier: {
                      "@type": "PropertyValue",
                      propertyID: "ORCID",
                      value: metadata.orcid,
                      url: `https://orcid.org/${metadata.orcid}`,
                  },
              }
            : {}),
        url: siteUrl,
        image: imageUrl.href,
        description: data.site.description,
        ...(email ? { email: email.url } : {}),
        jobTitle: metadata.jobTitle,
        ...(Array.isArray(profile.interests) && profile.interests.length > 0
            ? { knowsAbout: profile.interests }
            : {}),
        affiliation: {
            "@type": "CollegeOrUniversity",
            ...metadata.affiliation,
        },
        worksFor: {
            "@type": "Organization",
            ...metadata.worksFor,
        },
        hasOccupation: {
            "@type": "Occupation",
            name: metadata.occupation.name,
            occupationLocation: {
                "@type": "City",
                name: metadata.occupation.location,
            },
        },
        alumniOf: {
            "@type": "CollegeOrUniversity",
            ...metadata.alumniOf,
        },
        ...(awards.length > 0 ? { award: awards } : {}),
        sameAs,
    };

    const websiteNode = {
        "@type": "WebSite",
        "@id": websiteId,
        name: data.site.title,
        url: siteUrl,
        inLanguage: data.site.language || "en",
        publisher: { "@id": personId },
    };

    const profilePageNode = {
        "@type": "ProfilePage",
        "@id": profilePageId,
        url: siteUrl,
        name: data.site.title,
        description: data.site.description,
        inLanguage: data.site.language || "en",
        ...(data.site.lastUpdated ? { dateModified: data.site.lastUpdated } : {}),
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
    };

    const articleNodes = data.research.map((paper, index) => {
        const paperImageUrl = new URL(paper.image, siteUrl);
        const externalLinks = paper.links
            .map((link) => link.url)
            .filter((url) => /^https?:\/\//i.test(url) && url !== paper.url);

        return {
            "@type": "ScholarlyArticle",
            "@id": `${siteUrl}#paper-${index + 1}`,
            headline: paper.title,
            name: paper.title,
            url: paper.url,
            image: paperImageUrl.href,
            ...(paper.year ? { datePublished: String(paper.year) } : {}),
            author: parseAuthors(paper.authors, profile.name, personId),
            isPartOf: {
                "@type":
                    paper.venueType === "conference"
                        ? "PublicationEvent"
                        : "Periodical",
                name: paper.venue,
            },
            ...(externalLinks.length > 0 ? { sameAs: externalLinks } : {}),
        };
    });

    return {
        "@context": "https://schema.org",
        "@graph": [websiteNode, profilePageNode, personNode, ...articleNodes],
    };
}

function renderMetadata(data) {
    const site = data.site;
    const profile = data.profile;
    const siteUrl = new URL(site.url).href;
    const title = site.title;
    const imageUrl = new URL(profile.avatar, siteUrl);
    const structuredData = JSON.stringify(
        buildStructuredData(data),
        null,
        2,
    ).replaceAll("<", "\\u003c");

    const googleVerification = site.verification?.google
        ? `<meta name="google-site-verification" content="${escapeAttribute(site.verification.google)}">\n`
        : "";
    const bingVerification = site.verification?.bing
        ? `<meta name="msvalidate.01" content="${escapeAttribute(site.verification.bing)}">\n`
        : "";
    const keywordsList =
        Array.isArray(site.resolvedKeywords) && site.resolvedKeywords.length > 0
            ? site.resolvedKeywords
            : site.keywords;
    const keywordsMeta =
        Array.isArray(keywordsList) && keywordsList.length > 0
            ? `<meta name="keywords" content="${escapeAttribute(keywordsList.join(", "))}">\n`
            : "";
    const relMeUrls = Array.from(
        new Set(
            [
                ...profile.links,
                ...(Array.isArray(profile.additionalProfiles)
                    ? profile.additionalProfiles
                    : []),
            ]
                .map((link) => link.url)
                .filter((url) => /^https?:\/\//i.test(url)),
        ),
    );
    const relMeTags = relMeUrls
        .map((url) => `<link rel="me" href="${escapeAttribute(url)}">`)
        .join("\n");

    return `<meta name="author" content="${escapeAttribute(title)}">
<meta name="description" content="${escapeAttribute(site.description)}">
${keywordsMeta}<meta name="robots" content="index, follow, max-image-preview:large">
${googleVerification}${bingVerification}<title>${escapeAttribute(title)}</title>
<link rel="canonical" href="${escapeAttribute(siteUrl)}">
<link rel="alternate" type="text/markdown" href="llms.txt" title="LLM-friendly academic profile">
${relMeTags}
<meta property="og:type" content="profile">
<meta property="og:site_name" content="${escapeAttribute(title)}">
<meta property="og:title" content="${escapeAttribute(title)}">
<meta property="og:description" content="${escapeAttribute(site.description)}">
<meta property="og:url" content="${escapeAttribute(siteUrl)}">
<meta property="og:image" content="${escapeAttribute(imageUrl.href)}">
<meta property="og:image:width" content="${profile.avatarWidth}">
<meta property="og:image:height" content="${profile.avatarHeight}">
<meta property="og:image:alt" content="${escapeAttribute(profile.avatarAlt)}">
<meta property="og:locale" content="${escapeAttribute(site.locale || "en_US")}">
${profile.givenName ? `<meta property="profile:first_name" content="${escapeAttribute(profile.givenName)}">\n` : ""}${profile.familyName ? `<meta property="profile:last_name" content="${escapeAttribute(profile.familyName)}">\n` : ""}<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${escapeAttribute(title)}">
<meta name="twitter:description" content="${escapeAttribute(site.description)}">
<meta name="twitter:image" content="${escapeAttribute(imageUrl.href)}">
<meta name="twitter:image:alt" content="${escapeAttribute(profile.avatarAlt)}">
<script type="application/ld+json">
${structuredData}
</script>`;
}

function renderSitemap(siteUrl, lastUpdated) {
    const homepageUrl = new URL(siteUrl).href;
    const lastmodTag = lastUpdated
        ? `\n    <lastmod>${escapeAttribute(lastUpdated)}</lastmod>`
        : "";
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${escapeAttribute(homepageUrl)}</loc>${lastmodTag}
  </url>
</urlset>
`;
}

function renderRobots(siteUrl) {
    const canonicalRoot = new URL(siteUrl).href;
    const sitemapUrl = new URL("sitemap.xml", canonicalRoot).href;
    const llmsUrl = new URL("llms.txt", canonicalRoot).href;

    return `# Search engines and AI answer engines are welcome to index this academic homepage.
User-agent: *
Allow: /

Sitemap: ${sitemapUrl}
# LLM-friendly structured profile: ${llmsUrl}
`;
}

function renderLlmsTxt(data) {
    const siteUrl = new URL(data.site.url).href;
    const profile = data.profile;
    const metadata = profile.metadata;
    const orderedCompetitions = data.competitions
        .slice()
        .sort((a, b) => b.date.localeCompare(a.date));

    const lines = [
        `# ${profile.name} (${profile.chineseName})`,
        "",
        `> ${data.site.description}`,
        "",
        "## Overview",
        `- Canonical Homepage: ${siteUrl}`,
        `- Current Role: ${metadata.jobTitle} at ${metadata.affiliation.name}${metadata.affiliation.alternateName ? ` (${metadata.affiliation.alternateName})` : ""} (${metadata.affiliation.url})`,
        ...(metadata.advisor
            ? [`- Advisor: ${metadata.advisor.name} (${metadata.advisor.url})`]
            : []),
        `- Current Internship: ${metadata.occupation.name} at ${metadata.worksFor.name}${metadata.worksFor.alternateName ? ` (${metadata.worksFor.alternateName})` : ""} (${metadata.worksFor.url}), ${metadata.occupation.location}`,
        ...(metadata.orcid ? [`- ORCID: https://orcid.org/${metadata.orcid}`] : []),
        ...(Array.isArray(profile.interests) && profile.interests.length > 0
            ? [`- Research Interests: ${profile.interests.join(", ")}`]
            : []),
        "",
        "## Contact & Profiles",
        ...profile.links.map((link) => `- ${link.label}: ${link.url}`),
        ...(Array.isArray(profile.additionalProfiles)
            ? profile.additionalProfiles.map((link) => `- ${link.label}: ${link.url}`)
            : []),
        "",
        "## Publications",
        ...data.research.flatMap((paper) => {
            const linksSummary = paper.links
                .map((link) => `[${link.label}](${link.url})`)
                .join(" | ");
            return [
                `- **${paper.title}**${paper.selected ? " *(Selected)*" : ""}`,
                `  - Authors: ${stripHtml(paper.authors)}`,
                `  - Venue: ${paper.venue}`,
                `  - Links: ${linksSummary}`,
            ];
        }),
        "",
        "## Education",
        ...data.education.map(
            (item) =>
                `- **${item.institution}** (${item.period}, ${item.location}): ${item.detail}`,
        ),
        "",
        "## Experience",
        ...data.experience.map(
            (item) =>
                `- **${item.institution}** (${item.period}, ${item.location}): ${item.detail}`,
        ),
        "",
        "## Honors & Competitions",
        ...orderedCompetitions.map((item) => {
            const details = [item.result, item.rank, item.bonus]
                .filter(Boolean)
                .join(" · ");
            return `- **${item.name}** (${item.date})${item.selected ? " *(Selected)*" : ""}: ${details}`;
        }),
        "",
        "## Recent News",
        ...data.news.entries
            .slice(0, Math.max(data.news.visibleCount, 5))
            .map((item) => `- ${item.date}: ${stripHtml(item.content, data.organizations)}`),
        "",
    ];

    return lines.join("\n");
}

function replaceMetadataBlock(document, html) {
    const startMarker = "<!-- STATIC-METADATA:START -->";
    const endMarker = "<!-- STATIC-METADATA:END -->";
    const start = document.indexOf(startMarker);
    const end = document.indexOf(endMarker);

    if (start === -1 || end === -1 || end < start) {
        throw new Error("Missing static metadata markers.");
    }

    const contentStart = start + startMarker.length;
    const generated = `\n${indentBlock(html, "  ")}\n  `;
    return document.slice(0, contentStart) + generated + document.slice(end);
}

function readIfExists(filePath) {
    return fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
}

function build() {
    const data = loadHomepageData(projectRoot);
    const renderers = require(path.join(projectRoot, "src", "templates", "sections.js"));
    const organizations = data.organizations;
    const selfName = data.profile.name;
    const metrics = data.metrics;

    const blocks = [
        ["nav", renderers.navigationList(data.site), "          "],
        ["about", renderers.profile(data.profile, { organizations, metrics }), "      "],
        ["news", renderers.news(data.news, { enhanced: false, organizations }), "      "],
        ["research", renderers.research(data.research, { enhanced: false, selfName, metrics }), "      "],
        [
            "education",
            renderers.institutions(data.education, "Education", "education-list", { organizations }),
            "      ",
        ],
        [
            "experience",
            renderers.institutions(data.experience, "Experience", "experience-list", { organizations }),
            "      ",
        ],
        [
            "competitions",
            renderers.competitions(data.competitions, { enhanced: false }),
            "      ",
        ],
        ["footer", renderers.footer(data.site), "      "],
    ];

    const assets = [
        ...styleFiles.map((file) => `<link rel="stylesheet" href="${file}">`),
        ...runtimeScripts.map((file) => `<script src="${file}" defer></script>`),
    ];
    const template = fs.readFileSync(templatePath, "utf8")
        .replace("<!-- PAGE-LANG -->", escapeAttribute(data.site.language || "en"))
        .replace("<!-- PAGE-PRELOADS -->", renderPagePreloads(data))
        .replace("<!-- PAGE-ASSETS -->", assets.join("\n  "));
    const originalIndex = readIfExists(indexPath);
    const withMetadata = replaceMetadataBlock(template, renderMetadata(data));
    const generatedIndex = blocks.reduce(
        (document, [sectionId, html, indent]) =>
            replaceGeneratedBlock(document, sectionId, html, indent),
        withMetadata,
    );

    const targets = [
        { filePath: indexPath, expected: generatedIndex, current: originalIndex },
        {
            filePath: notFoundPath,
            expected: renderNotFoundPage(data),
            current: readIfExists(notFoundPath),
        },
        {
            filePath: sitemapPath,
            expected: renderSitemap(data.site.url, data.site.lastUpdated),
            current: readIfExists(sitemapPath),
        },
        {
            filePath: robotsPath,
            expected: renderRobots(data.site.url),
            current: readIfExists(robotsPath),
        },
        {
            filePath: llmsPath,
            expected: renderLlmsTxt(data),
            current: readIfExists(llmsPath),
        },
    ];

    const outdated = targets.filter((target) => target.expected !== target.current);

    if (process.argv.includes("--check")) {
        if (outdated.length > 0) {
            const names = outdated
                .map((target) => path.relative(projectRoot, target.filePath))
                .join(", ");
            console.error(
                `Generated site files are out of date (${names}). Run: node scripts/build.cjs`,
            );
            process.exitCode = 1;
            return;
        }
        console.log("index.html, 404.html, sitemap.xml, robots.txt, and llms.txt are up to date.");
        return;
    }

    if (outdated.length === 0) {
        console.log("Generated site files are already up to date.");
        return;
    }

    for (const target of outdated) {
        fs.writeFileSync(target.filePath, target.expected, "utf8");
    }
    console.log("Generated static homepage, 404.html, sitemap, robots.txt, and llms.txt.");
}

build();
