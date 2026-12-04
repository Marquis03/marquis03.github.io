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

module.exports = {
    contentFiles,
    runtimeScripts,
    scriptFiles,
    styleFiles,
};
