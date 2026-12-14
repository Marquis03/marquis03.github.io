const fs = require("node:fs");
const path = require("node:path");
const {
    loadHomepageData,
    runtimeScripts,
    styleFiles,
} = require("./manifest.cjs");

const projectRoot = path.resolve(__dirname, "..");
const templatePath = path.join(projectRoot, "src", "templates", "page.html");
const indexPath = path.join(projectRoot, "index.html");
const sitemapPath = path.join(projectRoot, "sitemap.xml");
const robotsPath = path.join(projectRoot, "robots.txt");
const llmsPath = path.join(projectRoot, "llms.txt");

const html = fs.readFileSync(indexPath, "utf8");
const sitemap = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, "utf8") : "";
const robots = fs.existsSync(robotsPath) ? fs.readFileSync(robotsPath, "utf8") : "";
const llmsTxt = fs.existsSync(llmsPath) ? fs.readFileSync(llmsPath, "utf8") : "";
const errors = [];

if (!fs.existsSync(templatePath)) {
    errors.push("missing source HTML template: src/templates/page.html");
}

function requireString(value, label) {
    if (typeof value !== "string" || value.trim() === "") {
        errors.push(`${label} must be a non-empty string`);
    }
}

function requirePositiveInteger(value, label) {
    if (!Number.isInteger(value) || value <= 0) {
        errors.push(`${label} must be a positive integer`);
    }
}

function requireBoolean(value, label) {
    if (typeof value !== "boolean") {
        errors.push(`${label} must be a boolean`);
    }
}

const monthPattern = /^\d{4}\.(0[1-9]|1[0-2])$/;
function requireMonth(value, label) {
    if (typeof value !== "string" || !monthPattern.test(value)) {
        errors.push(`${label} must use YYYY.MM format`);
    }
}

function requireDescending(entries, label) {
    for (let index = 1; index < entries.length; index += 1) {
        if (entries[index - 1].date.localeCompare(entries[index].date) < 0) {
            errors.push(`${label} must be sorted newest first`);
            return;
        }
    }
}

function validateInstitution(item, label) {
    requireString(item.logo, `${label}.logo`);
    requirePositiveInteger(item.logoWidth, `${label}.logoWidth`);
    requirePositiveInteger(item.logoHeight, `${label}.logoHeight`);
    requireString(item.institution, `${label}.institution`);
    requireString(item.detail, `${label}.detail`);
    requireString(item.location, `${label}.location`);
    requireString(item.period, `${label}.period`);
    if (!/^\d{4}\.(0[1-9]|1[0-2]) – (Present|\d{4}\.(0[1-9]|1[0-2]))$/.test(item.period)) {
        errors.push(`${label}.period must use YYYY.MM – YYYY.MM or Present`);
    }
    if (item.url !== undefined) requireString(item.url, `${label}.url`);
}

function validateData(data) {
    const site = data.site;
    requireString(site?.url, "site.url");
    requireString(site?.title, "site.title");
    requireString(site?.description, "site.description");
    requireString(site?.footer?.copyright, "site.footer.copyright");
    if (!Array.isArray(site?.navigation) || site.navigation.length === 0) {
        errors.push("site.navigation must contain at least one entry");
    }

    const organizations = data.organizations;
    for (const [key, organization] of Object.entries(organizations)) {
        const label = `organizations.${key}`;
        requireString(organization.name, `${label}.name`);
        requireString(organization.shortName, `${label}.shortName`);
        requireString(organization.url, `${label}.url`);
        requireString(organization.logo, `${label}.logo`);
        requirePositiveInteger(organization.logoWidth, `${label}.logoWidth`);
        requirePositiveInteger(organization.logoHeight, `${label}.logoHeight`);
        if (organization.recordLogo !== undefined) {
            requireString(organization.recordLogo, `${label}.recordLogo`);
            requirePositiveInteger(organization.recordLogoWidth, `${label}.recordLogoWidth`);
            requirePositiveInteger(organization.recordLogoHeight, `${label}.recordLogoHeight`);
        }
    }

    const profile = data.profile;
    requireString(profile.name, "profile.name");
    requireString(profile.chineseName, "profile.chineseName");
    requireString(profile.avatar, "profile.avatar");
    requireString(profile.avatarAlt, "profile.avatarAlt");
    requirePositiveInteger(profile.avatarWidth, "profile.avatarWidth");
    requirePositiveInteger(profile.avatarHeight, "profile.avatarHeight");
    requireString(profile.metadata?.jobTitle, "profile.metadata.jobTitle");
    requireString(profile.metadata?.affiliation?.name, "profile.metadata.affiliation.name");
    requireString(profile.metadata?.affiliation?.url, "profile.metadata.affiliation.url");
    requireString(profile.metadata?.worksFor?.name, "profile.metadata.worksFor.name");
    requireString(profile.metadata?.worksFor?.url, "profile.metadata.worksFor.url");
    requireString(profile.metadata?.occupation?.name, "profile.metadata.occupation.name");
    requireString(profile.metadata?.occupation?.location, "profile.metadata.occupation.location");
    requireString(profile.metadata?.alumniOf?.name, "profile.metadata.alumniOf.name");
    requireString(profile.metadata?.alumniOf?.url, "profile.metadata.alumniOf.url");
    if (!Array.isArray(profile.bio) || profile.bio.length === 0) {
        errors.push("profile.bio must contain at least one paragraph");
    }
    if (!Array.isArray(profile.links) || profile.links.length === 0) {
        errors.push("profile.links must contain at least one link");
    }

    const news = data.news;
    if (!Number.isInteger(news.visibleCount) || news.visibleCount < 0 || news.visibleCount > news.entries.length) {
        errors.push("news.visibleCount must fit within news.entries");
    }
    news.entries.forEach((item, index) => {
        requireMonth(item.date, `news.entries[${index}].date`);
        requireString(item.content, `news.entries[${index}].content`);
    });
    requireDescending(news.entries, "news.entries");

    data.research.forEach((paper, index) => {
        const label = `research[${index}]`;
        requireString(paper.image, `${label}.image`);
        requirePositiveInteger(paper.imageWidth, `${label}.imageWidth`);
        requirePositiveInteger(paper.imageHeight, `${label}.imageHeight`);
        requireString(paper.title, `${label}.title`);
        requireString(paper.url, `${label}.url`);
        requireString(paper.authors, `${label}.authors`);
        requireString(paper.venue, `${label}.venue`);
        requireBoolean(paper.selected, `${label}.selected`);
        if (paper.year !== undefined) requirePositiveInteger(paper.year, `${label}.year`);
        if (!Array.isArray(paper.links) || paper.links.length === 0) {
            errors.push(`${label}.links must contain at least one link`);
        } else {
            paper.links.forEach((link, linkIndex) => {
                requireString(link.label, `${label}.links[${linkIndex}].label`);
                requireString(link.url, `${label}.links[${linkIndex}].url`);
                requireString(link.icon, `${label}.links[${linkIndex}].icon`);
            });
        }
    });

    data.competitions.forEach((item, index) => {
        const label = `competitions[${index}]`;
        requireString(item.logo, `${label}.logo`);
        requirePositiveInteger(item.logoWidth, `${label}.logoWidth`);
        requirePositiveInteger(item.logoHeight, `${label}.logoHeight`);
        requireString(item.name, `${label}.name`);
        requireString(item.url, `${label}.url`);
        requireString(item.result, `${label}.result`);
        requireMonth(item.date, `${label}.date`);
        requireBoolean(item.selected, `${label}.selected`);
    });
    requireDescending(data.competitions, "competitions");

    data.education.forEach((item, index) =>
        validateInstitution(item, `education[${index}]`),
    );
    data.experience.forEach((item, index) =>
        validateInstitution(item, `experience[${index}]`),
    );
}

function isLocalRef(reference) {
    return (
        Boolean(reference) &&
        !reference.startsWith("#") &&
        !reference.startsWith("//") &&
        !/^[a-z][a-z0-9+.-]*:/i.test(reference)
    );
}

const htmlReferences = Array.from(
    html.matchAll(/(?:href|src)="([^"]+)"/g),
    (match) => match[1],
);

for (const relativePath of [...runtimeScripts, ...styleFiles]) {
    const occurrences = htmlReferences.filter(
        (reference) => reference === relativePath,
    ).length;
    if (occurrences !== 1) {
        errors.push(
            `expected one clean reference ${relativePath}, found ${occurrences}`,
        );
    }
}

for (const reference of htmlReferences.filter((value) => /\?v=/.test(value))) {
    errors.push(`unexpected cache-busting query string: ${reference}`);
}

const checkedLocalFiles = new Set();
for (const reference of new Set(htmlReferences.filter(isLocalRef))) {
    const cleanReference = decodeURIComponent(reference.split(/[?#]/, 1)[0]);
    const filePath = path.resolve(projectRoot, cleanReference);
    const insideProject = filePath === projectRoot || filePath.startsWith(projectRoot + path.sep);
    checkedLocalFiles.add(filePath);
    if (!insideProject || !fs.existsSync(filePath)) {
        errors.push(`missing local HTML reference: ${reference}`);
    }
}

for (const styleRelPath of styleFiles) {
    const styleAbsPath = path.join(projectRoot, styleRelPath);
    const styleDir = path.dirname(styleAbsPath);
    const cssText = fs.readFileSync(styleAbsPath, "utf8");
    const cssRefs = Array.from(
        cssText.matchAll(/url\(["']?([^"')]+)["']?\)/g),
        (match) => match[1],
    ).filter(isLocalRef);

    for (const reference of new Set(cssRefs)) {
        const cleanReference = decodeURIComponent(reference.split(/[?#]/, 1)[0]);
        const filePath = path.resolve(styleDir, cleanReference);
        const insideProject = filePath === projectRoot || filePath.startsWith(projectRoot + path.sep);
        checkedLocalFiles.add(filePath);
        if (!insideProject || !fs.existsSync(filePath)) {
            errors.push(`missing local CSS reference in ${styleRelPath}: ${reference}`);
        }
    }
}

// Compare directory entries literally, including on case-insensitive file systems.
const sourcePaths = new Set();
for (const root of ["assets", "content", "src", "scripts"]) {
    const folder = path.join(projectRoot, root);
    for (const name of fs.readdirSync(folder, { recursive: true })) {
        const file = path.join(folder, name);
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+)?$/.test(path.basename(name))) {
            errors.push("expected lowercase kebab-case: " + path.relative(projectRoot, file));
        }
        if (fs.statSync(file).isFile()) sourcePaths.add(file);
    }
}
for (const file of checkedLocalFiles) {
    if (path.dirname(file) !== projectRoot && !sourcePaths.has(file)) {
        errors.push("missing file or incorrect capitalization: " + path.relative(projectRoot, file));
    }
}

const fallback = fs.readFileSync(path.join(projectRoot, "404.html"), "utf8");
const redirects = JSON.parse(fallback.match(/const redirects = (\{[\s\S]*?\});/)?.[1] ?? "null");
if (!redirects) errors.push("missing asset redirects in 404.html");
for (const target of Object.values(redirects || {})) {
    if (!sourcePaths.has(path.join(projectRoot, target))) errors.push("missing redirect target: " + target);
}

const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), (match) => match[1]);
const duplicateIds = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
for (const id of duplicateIds) errors.push(`duplicate HTML id: ${id}`);

const idSet = new Set(ids);
const hashTargets = Array.from(html.matchAll(/href="#([^"]+)"/g), (match) => match[1]);
for (const target of new Set(hashTargets)) {
    if (!idSet.has(target)) errors.push(`missing hash target: #${target}`);
}

const generatedSections = [
    "nav",
    "about",
    "news",
    "research",
    "education",
    "experience",
    "competitions",
    "footer",
];
for (const sectionId of generatedSections) {
    const startMarker = `<!-- STATIC-CONTENT:${sectionId}:START -->`;
    const endMarker = `<!-- STATIC-CONTENT:${sectionId}:END -->`;
    const content = html.split(startMarker)[1]?.split(endMarker)[0]?.trim();
    if (!content) errors.push(`missing generated content for ${sectionId}`);
}

const metadataContent = html
    .split("<!-- STATIC-METADATA:START -->")[1]
    ?.split("<!-- STATIC-METADATA:END -->")[0]
    ?.trim();
if (!metadataContent) errors.push("missing generated metadata");

if (/\{\{org:[^}]+\}\}/.test(html)) {
    errors.push("index.html contains unresolved {{org:...}} placeholder");
}
if (/\{\{org:[^}]+\}\}/.test(llmsTxt)) {
    errors.push("llms.txt contains unresolved {{org:...}} placeholder");
}

if (!sitemap) {
    errors.push("missing sitemap.xml");
} else if (!sitemap.includes("<loc>https://marquis03.github.io/</loc>")) {
    errors.push("sitemap.xml is missing the canonical homepage URL");
}

if (!robots) {
    errors.push("missing robots.txt");
} else if (!robots.includes("Sitemap: https://marquis03.github.io/sitemap.xml")) {
    errors.push("robots.txt is missing Sitemap reference");
}

if (!llmsTxt) {
    errors.push("missing llms.txt");
} else if (!llmsTxt.includes("## Publications")) {
    errors.push("llms.txt is missing Publications section");
}

const structuredData = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
if (!structuredData) {
    errors.push("missing JSON-LD metadata");
} else {
    try {
        const parsed = JSON.parse(structuredData[1]);
        if (!Array.isArray(parsed["@graph"]) || parsed["@graph"].length < 3) {
            errors.push("JSON-LD @graph must contain WebSite, ProfilePage, Person, and ScholarlyArticle nodes");
        }
    } catch (error) {
        errors.push(`invalid JSON-LD metadata: ${error.message}`);
    }
}

try {
    validateData(loadHomepageData(projectRoot));
} catch (error) {
    errors.push(`unable to load homepage data: ${error.message}`);
}

if (errors.length > 0) {
    console.error("Site validation failed:");
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
} else {
    console.log(
        `Site validation passed (${checkedLocalFiles.size} local files, ${ids.length} unique IDs, SEO/GEO outputs valid).`,
    );
}
