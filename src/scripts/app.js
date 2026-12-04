(function mountHomepage() {
    const data = window.HOMEPAGE_DATA || {};
    const renderers = window.HOMEPAGE_RENDERERS;

    if (!renderers) {
        console.error("Homepage render templates are unavailable.");
        return;
    }

    const isLocalPreview =
        window.location.protocol === "file:" ||
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";

    function byId(id) {
        return document.getElementById(id);
    }

    // In production, reuse pre-rendered static HTML to avoid redundant DOM rewrites and reflow.
    // During local file:// or localhost previews (or if a container is empty), render live from content/*.js.
    function renderIfNeeded(elementId, dataKey, render) {
        const element = byId(elementId);
        const sectionData = data[dataKey];
        if (!element || sectionData === undefined || sectionData === null) {
            return;
        }
        if (!isLocalPreview && element.children.length > 0) {
            return;
        }

        try {
            element.innerHTML = render(sectionData);
        } catch (error) {
            console.error("Failed to render homepage section:", elementId, error);
        }
    }

    function configureLinkTargets() {
        const descriptionId = "new-tab-description";
        let description = document.getElementById(descriptionId);

        document.querySelectorAll("a[href]").forEach((link) => {
            const href = link.getAttribute("href").trim();
            const staysInCurrentContext =
                !href ||
                href.startsWith("#") ||
                href.startsWith("mailto:") ||
                href.startsWith("tel:");

            if (staysInCurrentContext) return;
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            if (!description) {
                description = document.createElement("span");
                description.id = descriptionId;
                description.className = "sr-only";
                description.textContent = "Opens in a new tab.";
                document.body.append(description);
            }

            const descriptions = new Set(
                (link.getAttribute("aria-describedby") || "")
                    .split(/\s+/)
                    .filter(Boolean),
            );
            descriptions.add(descriptionId);
            link.setAttribute("aria-describedby", Array.from(descriptions).join(" "));
        });
    }

    const organizations = data.organizations;
    const selfName = data.profile && data.profile.name;

    renderIfNeeded("section-nav-list", "site", renderers.navigationList);
    renderIfNeeded("about", "profile", (profileData) =>
        renderers.profile(profileData, { organizations }),
    );
    renderIfNeeded("news", "news", (newsData) =>
        renderers.news(newsData, { enhanced: true, organizations }),
    );
    renderIfNeeded("research", "research", (entries) =>
        renderers.research(entries, { enhanced: true, selfName }),
    );
    renderIfNeeded("education", "education", (entries) =>
        renderers.institutions(entries, "Education", "education-list"),
    );
    renderIfNeeded("experience", "experience", (entries) =>
        renderers.institutions(entries, "Experience", "experience-list"),
    );
    renderIfNeeded("competition", "competitions", (entries) =>
        renderers.competitions(entries, { enhanced: true }),
    );
    renderIfNeeded("site-footer", "site", renderers.footer);
    configureLinkTargets();
})();
