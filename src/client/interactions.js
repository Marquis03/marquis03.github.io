(function initHomepageInteractions() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    window.requestAnimationFrame(function () {
      toast.classList.add("is-visible");
    });
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
      toastTimer = window.setTimeout(function () {
        toast.hidden = true;
      }, 240);
    }, 2200);
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text);
      });
    }
    return legacyCopy(text);
  }

  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (ok) resolve();
        else reject(new Error("Copy failed"));
      } catch (error) {
        reject(error);
      }
    });
  }

  (function initThemeSwitcher() {
    const switcher = document.getElementById("theme-switcher");
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (!switcher) return;

    const buttons = Array.from(switcher.querySelectorAll("[data-theme-option]"));
    const THEME_COLORS = {
      light: "#fcfcfd",
      paper: "#f6f1e7",
      sage: "#eff3ef",
    };

    function getConfiguredDefault() {
      const configured = window.HOMEPAGE_DATA && window.HOMEPAGE_DATA.site
        ? window.HOMEPAGE_DATA.site.defaultTheme
        : "";
      return THEME_COLORS[configured] ? configured : "light";
    }

    function getSavedTheme() {
      try {
        const saved = localStorage.getItem("theme");
        return THEME_COLORS[saved] ? saved : "";
      } catch (_) {
        return "";
      }
    }

    function applyTheme(themeId, persist) {
      const theme = THEME_COLORS[themeId] ? themeId : "light";
      document.documentElement.dataset.theme = theme;
      buttons.forEach(function (btn) {
        const active = btn.dataset.themeOption === theme;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-checked", String(active));
      });
      if (themeMeta) themeMeta.setAttribute("content", THEME_COLORS[theme]);
      if (persist) {
        try {
          localStorage.setItem("theme", theme);
        } catch (_) {}
      }
    }

    applyTheme(getSavedTheme() || getConfiguredDefault(), false);

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyTheme(btn.dataset.themeOption, true);
      });
    });
  })();

  (function initScrollProgress() {
    const bar = document.getElementById("scroll-progress");
    if (!bar) return;
    let ticking = false;

    function update() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      document.documentElement.style.setProperty("--scroll-progress", progress.toFixed(4));
      ticking = false;
    }

    function schedule() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    update();
  })();

  (function initCopyEmail() {
    document.querySelectorAll("[data-copy-email]").forEach(function (button) {
      button.addEventListener("click", function () {
        const email = button.dataset.copyEmail;
        if (!email) return;
        copyToClipboard(email).then(
          function () {
            showToast("Email copied: " + email);
          },
          function () {
            showToast("Email: " + email);
          },
        );
      });
    });
  })();

  (function initBibtex() {
    document.querySelectorAll("[data-bibtex-toggle]").forEach(function (button) {
      const panelId = button.dataset.bibtexToggle;
      const panel = panelId && document.getElementById(panelId);
      if (!panel) return;

      button.addEventListener("click", function () {
        const willOpen = panel.hidden;
        panel.hidden = !willOpen;
        button.setAttribute("aria-expanded", String(willOpen));
      });
    });

    document.querySelectorAll("[data-copy-bibtex]").forEach(function (button) {
      let resetTimer = null;
      button.addEventListener("click", function () {
        const bibtex = button.dataset.copyBibtex;
        if (!bibtex) return;
        const textSpan = button.querySelector("span");
        copyToClipboard(bibtex).then(
          function () {
            showToast("BibTeX copied to clipboard");
            if (textSpan) {
              window.clearTimeout(resetTimer);
              textSpan.textContent = "Copied";
              resetTimer = window.setTimeout(function () {
                textSpan.textContent = "Copy";
              }, 1800);
            }
          },
          function () {
            showToast("Please select and copy the BibTeX manually");
          },
        );
      });
    });
  })();

  (function initSelectionToggles() {
    function createToggle(config) {
      const button = document.getElementById(config.buttonId);
      const heading = document.getElementById(config.headingId);
      const status = document.getElementById(config.statusId);
      const items = Array.from(document.querySelectorAll(config.itemSelector));
      if (!button || !heading || items.length === 0) return;

      const selectedCount = items.filter(function (item) {
        return item.dataset.selected === "true";
      }).length;
      if (selectedCount === items.length) {
        button.hidden = true;
        return;
      }

      let showAll = false;
      function update(announce) {
        const enteringItems = [];
        items.forEach(function (item) {
          const wasHidden = item.hidden;
          const shouldHide = !showAll && item.dataset.selected !== "true";
          item.hidden = shouldHide;
          item.classList.remove("filter-item-enter");
          item.style.removeProperty("--filter-enter-delay");
          if (!shouldHide) {
            item.classList.remove("reveal-pending");
            item.classList.add("is-visible");
          }
          if (announce && showAll && wasHidden && !shouldHide && !reducedMotion.matches) {
            enteringItems.push(item);
          }
        });
        const visibleItems = items.filter(function (item) { return !item.hidden; });
        if (config.updateHeading !== false) {
          heading.textContent = showAll ? "All " + config.label : config.label;
        }
        button.textContent = showAll
          ? (config.collapseLabel || "Show selected")
          : "View all (" + items.length + ")";
        button.setAttribute(
          "aria-label",
          (showAll ? (config.collapseLabel || "Show selected") + " " : "View all ") + config.label.toLowerCase(),
        );
        button.setAttribute("aria-expanded", String(showAll));
        if (announce && status) {
          const count = visibleItems.length;
          status.textContent = showAll
            ? "Showing all " + count + " " + config.itemLabel + "."
            : "Showing " + count + " selected " + config.itemLabel + ".";
        }
        enteringItems.forEach(function (item, index) {
          item.style.setProperty("--filter-enter-delay", Math.min(index * 22, 110) + "ms");
          item.classList.add("filter-item-enter");
        });
      }

      button.addEventListener("click", function () {
        const headingTop = heading.getBoundingClientRect().top;
        showAll = !showAll;
        update(true);
        window.requestAnimationFrame(function preserveTogglePosition() {
          const offset = heading.getBoundingClientRect().top - headingTop;
          if (Math.abs(offset) > 1) window.scrollBy(0, offset);
        });
      });

      update(false);
      button.hidden = false;
    }

    createToggle({
      buttonId: "news-toggle",
      headingId: "news-heading",
      statusId: "news-status",
      itemSelector: "#news-list .news-item",
      label: "News",
      itemLabel: "news updates",
      collapseLabel: "Show recent",
      updateHeading: false,
    });
    createToggle({
      buttonId: "research-toggle",
      headingId: "research-heading",
      statusId: "research-status",
      itemSelector: "#research-papers .paper-row",
      label: "Research",
      itemLabel: "research items",
    });
    createToggle({
      buttonId: "competition-toggle",
      headingId: "competition-heading",
      statusId: "competition-status",
      itemSelector: "#competition-list .competition-row",
      label: "Competition",
      itemLabel: "competition entries",
    });
  })();

  (function initFigurePreview() {
    const dialog = document.getElementById("figure-dialog");
    const image = document.getElementById("figure-image");
    const caption = document.getElementById("figure-caption");
    if (!dialog || typeof dialog.showModal !== "function") return;

    let trigger = null;
    document.querySelectorAll("a[data-figure]").forEach(function (link) {
      link.addEventListener("click", function (event) {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        trigger = link;
        image.src = link.href;
        image.alt = link.dataset.caption;
        caption.textContent = link.dataset.caption;
        dialog.showModal();
      });
    });

    dialog.addEventListener("click", function (event) {
      const bounds = dialog.getBoundingClientRect();
      if (
        event.target === dialog &&
        (event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom)
      ) {
        dialog.close();
      }
    });

    dialog.addEventListener("close", function () {
      if (trigger) trigger.focus({ preventScroll: true });
    });
  })();

  (function initScrollReveal() {
    const items = Array.from(document.querySelectorAll("[data-reveal] [data-reveal-item]"))
      .filter(function (item) { return !item.hidden && item.getClientRects().length > 0; });
    if (items.length === 0 || reducedMotion.matches || !window.IntersectionObserver) return;

    const initialItems = [];
    const pendingSet = new Set();

    function revealElement(element, delayMs) {
      if (!pendingSet.has(element)) return;
      pendingSet.delete(element);
      element.style.setProperty("--reveal-delay", delayMs + "ms");
      element.classList.add("is-visible");
      observer.unobserve(element);
      window.setTimeout(function () {
        element.classList.remove("reveal-pending");
        element.style.removeProperty("--reveal-delay");
      }, 420 + delayMs);
    }

    function revealAllRemaining() {
      Array.from(pendingSet).forEach(function (element, index) {
        revealElement(element, Math.min(index * 25, 100));
      });
    }

    const observer = new IntersectionObserver(
      function (entries) {
        const entering = entries
          .filter(function (entry) { return entry.isIntersecting; })
          .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });

        entering.forEach(function (entry, index) {
          revealElement(entry.target, Math.min(index * 28, 84));
        });
      },
      {
        threshold: 0.01,
        rootMargin: "0px 0px 90px 0px",
      },
    );

    items.forEach(function (item) {
      const rect = item.getBoundingClientRect();
      if (rect.top < window.innerHeight + 40 && rect.bottom > 0) {
        initialItems.push(item);
      } else {
        item.classList.add("reveal-pending");
        pendingSet.add(item);
        observer.observe(item);
      }
    });

    initialItems.forEach(function (item, index) {
      item.style.setProperty("--reveal-delay", Math.min(100 + index * 35, 240) + "ms");
      item.classList.add("reveal-initial");
      item.addEventListener("animationend", function finishInitialReveal(event) {
        if (event.target !== item || event.animationName !== "reveal-item-enter") return;
        item.classList.remove("reveal-initial");
        item.style.removeProperty("--reveal-delay");
        item.removeEventListener("animationend", finishInitialReveal);
      });
    });

    function checkBottomReveal() {
      if (pendingSet.size === 0) return;
      const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 140;
      if (nearBottom) {
        revealAllRemaining();
      } else {
        // Also ensure anything already scrolled above or inside the viewport is never left hidden.
        Array.from(pendingSet).forEach(function (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= window.innerHeight + 60) {
            revealElement(element, 0);
          }
        });
      }
    }

    window.addEventListener("scroll", checkBottomReveal, { passive: true });
    window.addEventListener("resize", checkBottomReveal, { passive: true });

    reducedMotion.addEventListener("change", function (event) {
      if (!event.matches) return;
      observer.disconnect();
      pendingSet.clear();
      items.forEach(function (item) {
        item.classList.remove("reveal-pending", "reveal-initial");
        item.style.removeProperty("--reveal-delay");
      });
    });
  })();
})();
