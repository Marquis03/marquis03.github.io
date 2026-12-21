const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { readImageSize } = require("./image-size.cjs");

const { attachCitations } = require("./citations.cjs");

const contentFiles = [
    "content/site.js",
    "content/organizations.js",
    "content/profile.js",
    "content/news.js",
    "content/publications.js",
    "content/metrics.js",
    "content/education.js",
    "content/experience.js",
    "content/competitions.js",
];

const styleFiles = [
    "src/styles/tokens.css",
    "src/styles/base.css",
    "src/styles/navigation.css",
    "src/styles/profile.css",
    "src/styles/sections.css",
    "src/styles/publications.css",
    "src/styles/records.css",
    "src/styles/footer.css",
    "src/styles/overlays.css",
    "src/styles/responsive.css",
];

const scriptFiles = [
    "src/templates/sections.js",
    "src/client/homepage.js",
    "src/client/navigation.js",
    "src/client/interactions.js",
    "src/client/analytics.js",
];

const runtimeScripts = [...contentFiles, ...scriptFiles];

function probeAssetSize(projectRoot, relativePath) {
    if (!relativePath) return null;
    const absPath = path.resolve(projectRoot, relativePath);
    if (!fs.existsSync(absPath)) return null;
    return readImageSize(absPath);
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

function resolveOrgMeta(ref, organizations) {
    if (typeof ref === "string") {
        const org = organizations[ref];
        if (!org) return { name: ref };
        return {
            name: org.name,
            ...(org.chineseName ? { alternateName: org.chineseName } : {}),
            url: org.url,
        };
    }
    return ref;
}

function resolveInstitution(item, organizations) {
    const org = item.org ? organizations[item.org] : null;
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

function enrichHomepageData(data, projectRoot) {
    const organizations = data.organizations || {};

    for (const org of Object.values(organizations)) {
        if ((!org.logoWidth || !org.logoHeight) && org.logo) {
            const size = probeAssetSize(projectRoot, path.join("assets/images/logos", org.logo));
            if (size) {
                org.logoWidth = size.width;
                org.logoHeight = size.height;
            }
        }
        if (org.recordLogo && (!org.recordLogoWidth || !org.recordLogoHeight)) {
            const size = probeAssetSize(projectRoot, path.join("assets/images/logos", org.recordLogo));
            if (size) {
                org.recordLogoWidth = size.width;
                org.recordLogoHeight = size.height;
            }
        }
    }

    const profile = data.profile;
    if (profile) {
        if ((!profile.givenName || !profile.familyName) && typeof profile.name === "string") {
            const parts = profile.name.trim().split(/\s+/);
            if (parts.length >= 2) {
                profile.givenName = profile.givenName || parts[0];
                profile.familyName = profile.familyName || parts.slice(1).join(" ");
            }
        }
        if ((!profile.avatarWidth || !profile.avatarHeight) && profile.avatar) {
            const size = probeAssetSize(projectRoot, profile.avatar);
            if (size) {
                profile.avatarWidth = size.width;
                profile.avatarHeight = size.height;
            }
        }
        if (profile.metadata) {
            profile.metadata.affiliation = resolveOrgMeta(profile.metadata.affiliation, organizations);
            profile.metadata.worksFor = resolveOrgMeta(profile.metadata.worksFor, organizations);
            profile.metadata.alumniOf = resolveOrgMeta(profile.metadata.alumniOf, organizations);
            if (!profile.metadata.orcid && Array.isArray(profile.additionalProfiles)) {
                const orcidProfile = profile.additionalProfiles.find((entry) =>
                    /orcid\.org\/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])/i.test(String(entry.url || "")),
                );
                const match = orcidProfile && orcidProfile.url.match(/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])/i);
                if (match) profile.metadata.orcid = match[1];
            }
        }
    }

    if (Array.isArray(data.research)) {
        for (const paper of data.research) {
            if ((!paper.imageWidth || !paper.imageHeight) && paper.image) {
                const size = probeAssetSize(projectRoot, paper.image);
                if (size) {
                    paper.imageWidth = size.width;
                    paper.imageHeight = size.height;
                }
            }
            if (!paper.year) {
                const year = inferPaperYear(paper);
                if (year) paper.year = year;
            }
            if (!paper.venueType) {
                paper.venueType = /^arXiv\b/i.test(String(paper.venue || ""))
                    ? "preprint"
                    : "conference";
            }
        }
    }

    if (Array.isArray(data.competitions)) {
        for (const item of data.competitions) {
            if ((!item.logoWidth || !item.logoHeight) && item.logo) {
                const size = probeAssetSize(projectRoot, path.join("assets/images/logos", item.logo));
                if (size) {
                    item.logoWidth = size.width;
                    item.logoHeight = size.height;
                }
            }
        }
    }

    if (Array.isArray(data.education)) {
        data.education = data.education.map((item) => resolveInstitution(item, organizations));
    }
    if (Array.isArray(data.experience)) {
        data.experience = data.experience.map((item) => resolveInstitution(item, organizations));
    }

    if (data.site) {
        if (!data.site.lastUpdated) {
            const allMonths = [
                ...((data.news && data.news.entries) || []).map((entry) => entry.date),
                ...(data.competitions || []).map((entry) => entry.date),
            ].filter((value) => /^\d{4}\.\d{2}$/.test(String(value)));
            if (allMonths.length > 0) {
                allMonths.sort((a, b) => b.localeCompare(a));
                data.site.lastUpdated = `${allMonths[0].replace(".", "-")}-01`;
            }
        }

        const autoKeywords = [
            profile?.name,
            profile?.chineseName,
            ...(profile?.metadata?.alternateNames || []),
            ...Object.values(organizations).flatMap((org) => [org.name, org.chineseName]),
            ...(profile?.interests || []),
            ...(data.research || []).map((paper) => {
                const prefix = String(paper.title || "").split(":")[0].trim();
                return prefix && prefix.length <= 28 ? prefix : null;
            }),
            ...(data.site.keywords || []),
        ].filter(Boolean);
        data.site.resolvedKeywords = Array.from(new Set(autoKeywords));
    }

    return data;
}

function loadHomepageData(projectRoot) {
    const context = vm.createContext({ window: {} });

    for (const relativePath of contentFiles) {
        const filePath = path.join(projectRoot, relativePath);
        const source = fs.readFileSync(filePath, "utf8");
        vm.runInContext(source, context, { filename: filePath });
    }

    const data = context.window.HOMEPAGE_DATA;
    attachCitations(data.research, projectRoot);
    return enrichHomepageData(data, projectRoot);
}

module.exports = {
    contentFiles,
    loadHomepageData,
    runtimeScripts,
    scriptFiles,
    styleFiles,
};
