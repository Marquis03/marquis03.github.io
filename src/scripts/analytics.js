(function initHomepageAnalytics() {
  const site = window.HOMEPAGE_DATA && window.HOMEPAGE_DATA.site;
  const config = site && site.analytics;
  if (!config || config.provider !== "umami" || !config.scriptUrl || !config.websiteId) {
    return;
  }

  const allowedDomains = Array.isArray(config.domains) ? config.domains : [];
  const isHttp = window.location.protocol === "https:" || window.location.protocol === "http:";
  const isAllowedHost =
    allowedDomains.length === 0 || allowedDomains.includes(window.location.hostname);

  // Never load external analytics or pollute metrics during local file:// or localhost previews.
  if (!isHttp || !isAllowedHost) return;

  function loadUmami() {
    if (document.querySelector('script[data-website-id="' + config.websiteId + '"]')) return;
    const script = document.createElement("script");
    script.async = true;
    script.defer = true;
    script.src = config.scriptUrl;
    script.dataset.websiteId = config.websiteId;
    if (allowedDomains.length > 0) {
      script.dataset.domains = allowedDomains.join(",");
    }
    document.head.appendChild(script);
  }

  function track(eventName, payload) {
    try {
      if (window.umami && typeof window.umami.track === "function") {
        window.umami.track(eventName, payload);
      }
    } catch (_) {
      // Silently ignore if blocked by privacy extensions or offline.
    }
  }

  function getPaperTitle(element) {
    const row = element.closest(".paper-row");
    const heading = row && row.querySelector(".papertitle");
    return heading ? heading.textContent.trim() : "";
  }

  function bindAcademicEvents() {
    document.addEventListener("click", function (event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      const copyEmailBtn = target.closest("[data-copy-email]");
      if (copyEmailBtn) {
        track("copy-email");
        return;
      }

      const profileLink = target.closest(".profile-link");
      if (profileLink) {
        track("profile-link", { label: profileLink.textContent.trim() });
        return;
      }

      const bibtexToggle = target.closest("[data-bibtex-toggle]");
      if (bibtexToggle) {
        const panelId = bibtexToggle.dataset.bibtexToggle;
        const panel = panelId && document.getElementById(panelId);
        // Click handler in interactions.js runs on the element first; reflect resulting state.
        const opened = panel ? !panel.hidden : true;
        if (opened) {
          track("bibtex-open", { paper: getPaperTitle(bibtexToggle) });
        }
        return;
      }

      const bibtexCopy = target.closest("[data-copy-bibtex]");
      if (bibtexCopy) {
        track("bibtex-copy", { paper: getPaperTitle(bibtexCopy) });
        return;
      }

      const paperFigure = target.closest("a[data-figure]");
      if (paperFigure) {
        track("paper-figure", {
          paper: paperFigure.dataset.caption || getPaperTitle(paperFigure),
        });
        return;
      }

      const paperLink = target.closest(".paper-row .link-with-icon, .paper-row .papertitle a");
      if (paperLink && !paperLink.hasAttribute("data-bibtex-toggle")) {
        const isTitle = Boolean(paperLink.closest(".papertitle"));
        track("paper-link", {
          paper: getPaperTitle(paperLink),
          label: isTitle ? "Title" : paperLink.textContent.trim(),
        });
        return;
      }

      const compLink = target.closest(".competition-row a");
      if (compLink) {
        const row = compLink.closest(".competition-row");
        const titleEl = row && row.querySelector(".record-title");
        const href = compLink.getAttribute("href") || "";
        track("competition-link", {
          name: titleEl ? titleEl.textContent.trim() : "",
          type: href.startsWith("assets/certificates/") ? "certificate" : "external",
        });
        return;
      }

      const sectionToggle = target.closest(".research-toggle");
      if (sectionToggle) {
        track("section-toggle", {
          section: sectionToggle.id.replace("-toggle", ""),
          expanded: sectionToggle.getAttribute("aria-expanded") === "true",
        });
        return;
      }

      const themeToggle = target.closest("#theme-toggle");
      if (themeToggle) {
        track("theme-toggle", {
          theme: document.documentElement.dataset.theme || "light",
        });
      }
    });
  }

  window.trackHomepageEvent = track;
  loadUmami();
  bindAcademicEvents();
})();
