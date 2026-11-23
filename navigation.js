(function initSectionNavigation() {
  const nav = document.querySelector(".section-nav");
  const list = document.getElementById("section-nav-list");
  const track = nav && nav.querySelector(".section-nav__track");
  const sections = Array.from(document.querySelectorAll("[data-nav-section]"));

  if (!nav || !list || !track || sections.length === 0) return;

  const compactLayout = window.matchMedia("(max-width: 1170px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const links = sections.map(function (section) {
    const link = list.querySelector('a[href="#' + section.id + '"]');
    return link ? { section: section, item: link.parentElement, link: link } : null;
  }).filter(Boolean);

  if (links.length === 0) return;

  let activeId = "";
  let scrollTicking = false;
  let requestedEntry = null;
  let requestedTimer = null;

  function documentTop(element) {
    return element.getBoundingClientRect().top + window.scrollY;
  }

  function positionIndicator(item) {
    nav.style.setProperty("--indicator-y", item.offsetTop + "px");
    nav.style.setProperty("--indicator-height", item.offsetHeight + "px");
    nav.style.setProperty("--indicator-x", item.offsetLeft + "px");
    nav.style.setProperty("--indicator-width", item.offsetWidth + "px");
  }

  function updateCompactOverflowCue() {
    if (!compactLayout.matches) {
      nav.classList.remove("can-scroll-prev", "can-scroll-next");
      return;
    }

    const maxScrollLeft = Math.max(0, track.scrollWidth - track.clientWidth);
    nav.classList.toggle("can-scroll-prev", track.scrollLeft > 2);
    nav.classList.toggle("can-scroll-next", track.scrollLeft < maxScrollLeft - 2);
  }

  function revealCompactLink(item) {
    if (!compactLayout.matches) return;

    const targetLeft = item.offsetLeft - (track.clientWidth - item.offsetWidth) / 2;
    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reducedMotion.matches ? "auto" : "smooth",
    });
    window.requestAnimationFrame(updateCompactOverflowCue);
  }

  function setActive(entry) {
    activeId = entry.section.id;
    links.forEach(function (candidate) {
      const isActive = candidate === entry;
      candidate.link.classList.toggle("is-active", isActive);
      if (isActive) {
        candidate.link.setAttribute("aria-current", "location");
      } else {
        candidate.link.removeAttribute("aria-current");
      }
    });

    positionIndicator(entry.item);
    revealCompactLink(entry.item);
  }

  function syncActiveSection() {
    const ordered = links.slice().sort(function (a, b) {
      return documentTop(a.section) - documentTop(b.section);
    });
    const navHeight = compactLayout.matches ? nav.getBoundingClientRect().height : 0;
    const anchorOffset = parseFloat(window.getComputedStyle(ordered[0].section).scrollMarginTop) || 0;
    const probeOffset = Math.max(navHeight + 48, anchorOffset + 24, Math.min(160, window.innerHeight * 0.22));
    const probe = window.scrollY + probeOffset;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 12;
    let current = ordered[0];

    if (requestedEntry) {
      current = requestedEntry;
    } else {
      ordered.forEach(function (entry) {
        if (documentTop(entry.section) <= probe) current = entry;
      });
      if (atBottom) {
        current = ordered[ordered.length - 1];
      }
    }

    if (current.section.id !== activeId) {
      setActive(current);
    } else {
      positionIndicator(current.item);
    }
    updateCompactOverflowCue();
    scrollTicking = false;
  }

  function scheduleSync() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(syncActiveSection);
  }

  function clearNavigationTarget() {
    window.clearTimeout(requestedTimer);
    requestedEntry = null;
    scheduleSync();
  }

  links.forEach(function (entry) {
    entry.link.addEventListener("click", function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      window.clearTimeout(requestedTimer);
      requestedEntry = entry;
      setActive(entry);
      entry.section.scrollIntoView({
        behavior: reducedMotion.matches ? "auto" : "smooth",
        block: "start",
      });
      if (window.location.hash !== entry.link.hash) {
        try {
          window.history.pushState(null, "", entry.link.hash);
        } catch (_) {
          window.location.hash = entry.link.hash;
        }
      }
      requestedTimer = window.setTimeout(function () {
        requestedEntry = null;
        scheduleSync();
      }, reducedMotion.matches ? 60 : 750);
      if (event.detail === 0) entry.section.focus({ preventScroll: true });
      else entry.link.blur();
    });
  });

  window.addEventListener("wheel", clearNavigationTarget, { passive: true });
  window.addEventListener("touchstart", clearNavigationTarget, { passive: true });
  window.addEventListener("keydown", function (event) {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) {
      clearNavigationTarget();
      window.setTimeout(scheduleSync, 120);
    }
  });
  window.addEventListener("hashchange", clearNavigationTarget);
  window.addEventListener("popstate", clearNavigationTarget);
  window.addEventListener("scroll", scheduleSync, { passive: true });
  track.addEventListener("scroll", updateCompactOverflowCue, { passive: true });
  window.addEventListener("resize", scheduleSync, { passive: true });
  window.addEventListener("pageshow", scheduleSync);
  compactLayout.addEventListener("change", scheduleSync);
  document.addEventListener("toggle", scheduleSync, true);
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(scheduleSync);
    sections.forEach(function (section) { observer.observe(section); });
  }

  syncActiveSection();
  nav.classList.add("is-ready");

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(scheduleSync);
  }
})();
