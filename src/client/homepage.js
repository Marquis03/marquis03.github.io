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

    function applyLogoRatioClass(container, img) {
        if (!img.naturalWidth || !img.naturalHeight) return;
        const ratio = img.naturalWidth / img.naturalHeight;
        const cls =
            ratio >= 2.2
                ? "record-logo--wide"
                : ratio > 1.25
                  ? "record-logo--landscape"
                  : "record-logo--square";
        container.classList.add(cls);
    }

    function normalizeDynamicLogoPlates() {
        document.querySelectorAll(".record-logo").forEach((container) => {
            if (
                container.classList.contains("record-logo--square") ||
                container.classList.contains("record-logo--landscape") ||
                container.classList.contains("record-logo--wide")
            ) {
                return;
            }
            const img = container.querySelector("img");
            if (!img) return;
            if (img.complete) applyLogoRatioClass(container, img);
            else img.addEventListener("load", () => applyLogoRatioClass(container, img), { once: true });
        });
    }

    // file:// previews cannot fetch .bib files. Reuse the built citations by ID,
    // so reordering the local publication list cannot swap references.
    function withCitations(entries) {
        const citations = new Map();
        document.querySelectorAll("[data-publication] code").forEach((code) => {
            citations.set(code.closest("[data-publication]").dataset.publication, code.textContent);
        });
        return entries.map((paper) => ({ ...paper, bibtex: citations.get(paper.id) }));
    }

    const organizations = data.organizations;
    const selfName = data.profile && data.profile.name;
    const metrics = data.metrics;

    renderIfNeeded("section-nav-list", "site", renderers.navigationList);
    renderIfNeeded("about", "profile", (profileData) =>
        renderers.profile(profileData, { organizations, metrics }),
    );
    renderIfNeeded("news", "news", (newsData) =>
        renderers.news(newsData, { enhanced: true, organizations }),
    );
    renderIfNeeded("research", "research", (entries) =>
        renderers.research(withCitations(entries), { enhanced: true, selfName, metrics }),
    );
    renderIfNeeded("education", "education", (entries) =>
        renderers.institutions(entries, "Education", "education-list", { organizations }),
    );
    renderIfNeeded("experience", "experience", (entries) =>
        renderers.institutions(entries, "Experience", "experience-list", { organizations }),
    );
    renderIfNeeded("competition", "competitions", (entries) =>
        renderers.competitions(entries, { enhanced: true }),
    );
    renderIfNeeded("site-footer", "site", renderers.footer);
    normalizeDynamicLogoPlates();
    configureLinkTargets();
})();
