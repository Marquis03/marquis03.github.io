(function mountHomepage() {
    const data = window.HOMEPAGE_DATA || {};
    const renderers = window.HOMEPAGE_RENDERERS;

    if (!renderers) {
        console.error("Homepage render templates are unavailable.");
        return;
    }

    function byId(id) {
        return document.getElementById(id);
    }

    function renderSafely(elementId, dataKey, render) {
        const element = byId(elementId);
        const sectionData = data[dataKey];
        if (!element || sectionData === undefined || sectionData === null) {
            console.warn("Missing homepage data:", dataKey);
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

    renderSafely("section-nav-list", "site", renderers.navigationList);
    renderSafely("about", "profile", renderers.profile);
    renderSafely("news", "news", (newsData) =>
        renderers.news(newsData, { enhanced: true }),
    );
    renderSafely("research", "research", (entries) =>
        renderers.research(entries, { enhanced: true }),
    );
    renderSafely("education", "education", (entries) =>
        renderers.institutions(entries, "Education", "education-list"),
    );
    renderSafely("experience", "experience", (entries) =>
        renderers.institutions(entries, "Experience", "experience-list"),
    );
    renderSafely("competition", "competitions", (entries) =>
        renderers.competitions(entries, { enhanced: true }),
    );
    renderSafely("site-footer", "site", renderers.footer);
    configureLinkTargets();
})();
