const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const contentFiles = [
    "content/site.js",
    "content/organizations.js",
    "content/profile.js",
    "content/news.js",
    "content/research.js",
    "content/education.js",
    "content/experience.js",
    "content/competitions.js",
];

const styleFiles = [
    "src/styles/tokens.css",
    "src/styles/base.css",
    "src/styles/components.css",
    "src/styles/responsive.css",
];

const scriptFiles = [
    "src/templates/renderers.js",
    "src/scripts/app.js",
    "src/scripts/navigation.js",
    "src/scripts/interactions.js",
    "src/scripts/analytics.js",
];

const runtimeScripts = [...contentFiles, ...scriptFiles];
const versionedEntryFiles = [...runtimeScripts, ...styleFiles];

function listFilesRecursively(directory) {
    if (!fs.existsSync(directory)) return [];

    return fs
        .readdirSync(directory, { withFileTypes: true })
        .flatMap((entry) => {
            const entryPath = path.join(directory, entry.name);
            return entry.isDirectory()
                ? listFilesRecursively(entryPath)
                : [entryPath];
        })
        .sort((left, right) => left.localeCompare(right));
}

function versionSourceFiles(projectRoot) {
    const assetFiles = listFilesRecursively(path.join(projectRoot, "assets"))
        .map((filePath) => path.relative(projectRoot, filePath).replaceAll(path.sep, "/"));
    return [...versionedEntryFiles, ...assetFiles];
}

function calculateRuntimeVersion(projectRoot) {
    const hash = crypto.createHash("sha256");

    for (const relativePath of versionSourceFiles(projectRoot)) {
        hash.update(relativePath);
        hash.update("\0");
        hash.update(fs.readFileSync(path.join(projectRoot, relativePath)));
        hash.update("\0");
    }

    return hash.digest("hex").slice(0, 12);
}

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function versionRuntimeReferences(document, projectRoot) {
    const version = calculateRuntimeVersion(projectRoot);

    for (const relativePath of runtimeScripts) {
        const pattern = new RegExp(
            `(\\bsrc=")${escapeRegex(relativePath)}(?:\\?v=[^"]*)?(")`,
            "g",
        );
        let replacements = 0;

        document = document.replace(pattern, (_match, prefix, suffix) => {
            replacements += 1;
            return `${prefix}${relativePath}?v=${version}${suffix}`;
        });

        if (replacements !== 1) {
            throw new Error(
                `Expected one script reference for ${relativePath}, found ${replacements}.`,
            );
        }
    }

    for (const relativePath of styleFiles) {
        const pattern = new RegExp(
            `(\\bhref=")${escapeRegex(relativePath)}(?:\\?v=[^"]*)?(")`,
            "g",
        );
        let replacements = 0;

        document = document.replace(pattern, (_match, prefix, suffix) => {
            replacements += 1;
            return `${prefix}${relativePath}?v=${version}${suffix}`;
        });

        if (replacements !== 1) {
            throw new Error(
                `Expected one stylesheet reference for ${relativePath}, found ${replacements}.`,
            );
        }
    }

    document = document.replace(
        /(\b(?:href|src)=")(assets\/[^"?#]+)(?:\?v=[^"#]*)?(")/g,
        `$1$2?v=${version}$3`,
    );

    return { document, version };
}

module.exports = {
    calculateRuntimeVersion,
    contentFiles,
    runtimeScripts,
    scriptFiles,
    styleFiles,
    versionRuntimeReferences,
};
