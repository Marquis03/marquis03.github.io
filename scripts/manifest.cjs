const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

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

function loadHomepageData(projectRoot) {
    const context = vm.createContext({ window: {} });

    for (const relativePath of contentFiles) {
        const filePath = path.join(projectRoot, relativePath);
        const source = fs.readFileSync(filePath, "utf8");
        vm.runInContext(source, context, { filename: filePath });
    }

    return context.window.HOMEPAGE_DATA;
}

module.exports = {
    contentFiles,
    loadHomepageData,
    runtimeScripts,
    scriptFiles,
    styleFiles,
};
