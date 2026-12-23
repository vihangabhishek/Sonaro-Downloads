(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const mobile = matchMedia("(max-width: 640px)");
  document.documentElement.classList.add("js");

  // Stable release discovery. Verified static links remain usable offline or on API failure.
  const repo = "vihangabhishek/Sonaro-Downloads";
  const prefix = "https://github.com/" + repo + "/releases/download/";
  fetch("https://api.github.com/repos/" + repo + "/releases/latest", {
    headers: { Accept: "application/vnd.github+json" }
  }).then(response => response.ok ? response.json() : null).then(release => {
    if (!release || release.draft || release.prerelease ||
        !/^v\d+\.\d+\.\d+$/.test(release.tag_name) || !Array.isArray(release.assets)) return;
    const allowed = asset => typeof asset.browser_download_url === "string" &&
      asset.browser_download_url.startsWith(prefix + release.tag_name + "/");
    const apk = release.assets.find(asset => /^Sonaro.*(?:arm64|universal).*\.apk$/i.test(asset.name) && allowed(asset));
    if (!apk) return;
    $$("[data-apk]").forEach(a => a.href = apk.browser_download_url);
    $$(".release-tag").forEach(tag => tag.textContent = release.tag_name);
    const meta = $("#release");
    if (meta) meta.textContent = release.tag_name + " · " + (apk.size / 1048576).toFixed(1) + " MB · Android 8.0+ · ARM64";
    const source = release.assets.find(asset => /^Sonaro.*Source\.zip$/i.test(asset.name) && allowed(asset));
    if (source) $$("[data-source]").forEach(a => a.href = source.browser_download_url);
  }).catch(() => { /* Keep the signed v1.3.18 static fallback. */ });

  const installDialog = $("#install-dialog");
  $$("[data-open-install]").forEach(button => button.addEventListener("click", () => {
    if (typeof installDialog?.showModal === "function") installDialog.showModal();
    else location.hash = "install";
  }));

  // Accessible mobile navigation with Escape, link selection and resize dismissal.
  const menu = $("#mobile-menu"), toggle = $(".menu-toggle");
  function closeMenu() {
    if (!menu || !toggle) return;
    menu.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation");
    if (mobile.matches) menu.inert = true;
  }
  function openMenu() {
    if (!menu || !toggle) return;
    menu.inert = false;
    menu.classList.add("open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close navigation");
  }
  closeMenu();
  toggle?.addEventListener("click", () => toggle.getAttribute("aria-expanded") === "true" ? closeMenu() : openMenu());
  $$("a", menu || document.createElement("nav")).forEach(a => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && toggle?.getAttribute("aria-expanded") === "true") {
      closeMenu();
      toggle.focus();
    }
  });
  mobile.addEventListener("change", () => { closeMenu(); if (!mobile.matches && menu) menu.inert = false; });

  // Scroll-reveal is progressive; content stays visible when motion is reduced.
  if ("IntersectionObserver" in window && !reduce.matches) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    }, {threshold: .08});
    $$(".section-head,.trust>div,.gallery-card,.feature,.block,.faq details,.steps article").forEach((el, i) => {
      el.classList.add("reveal");
      el.style.setProperty("--delay", Math.min(i % 3, 2) * 55 + "ms");
      observer.observe(el);
    });
  }

  // Scroll progress, active navigation, parallax and the bottom action bar.
  const header = $("header"), progress = $(".scroll-progress"), topButton = $(".back-top");
  const sticky = $(".mobile-cta"), footer = $("footer"), phone = $(".hero-phone-wrap");
  const navLinks = $$(".nav-links a,.mobile-nav a");
  const sections = ["screens", "features", "developer", "faq"].map(id => document.getElementById(id));
  if (topButton) topButton.tabIndex = -1;
  let frame = false;
  function updateScroll() {
    frame = false;
    const y = window.scrollY;
    const range = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.transform = "scaleX(" + (range > 0 ? Math.min(1, y / range) : 0) + ")";
    header?.classList.toggle("is-scrolled", y > 30);
    topButton?.classList.toggle("show", y > 480);
    if (topButton) topButton.tabIndex = y > 480 ? 0 : -1;
    if (sticky && footer) {
      const hidden = footer.getBoundingClientRect().top < innerHeight + 24;
      sticky.classList.toggle("hide", hidden);
      sticky.inert = hidden;
    }
    if (phone && !reduce.matches && !mobile.matches) {
      phone.style.setProperty("--parallax", Math.min(28, y * .055) + "px");
    } else phone?.style.removeProperty("--parallax");
    let active = "";
    const limit = (header?.offsetHeight || 70) + 100;
    for (const section of sections) if (section && section.getBoundingClientRect().top <= limit) active = section.id;
    for (const link of navLinks) {
      if (link.hash === "#" + active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
  }
  function requestUpdate() {
    if (!frame) { frame = true; requestAnimationFrame(updateScroll); }
  }
  window.addEventListener("scroll", requestUpdate, {passive: true});
  window.addEventListener("resize", requestUpdate, {passive: true});
  updateScroll();
  topButton?.addEventListener("click", () => window.scrollTo({top: 0, behavior: reduce.matches ? "instant" : "smooth"}));

  // Horizontal snap gallery; dots track the visible slide and are keyboard operable.
  const gallery = $(".gallery"), cards = $$(".gallery-card"), dots = $$(".gallery-dots button");
  function setDot(index) {
    dots.forEach((dot, i) => dot.setAttribute("aria-current", i === index ? "true" : "false"));
  }
  dots.forEach((dot, i) => dot.addEventListener("click", () => {
    if (!gallery || !cards[i]) return;
    gallery.scrollTo({left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: reduce.matches ? "instant" : "smooth"});
    setDot(i);
  }));
  gallery?.addEventListener("scroll", () => {
    const left = gallery.getBoundingClientRect().left;
    let closest = 0, distance = Infinity;
    cards.forEach((card, i) => {
      const d = Math.abs(card.getBoundingClientRect().left - left);
      if (d < distance) { distance = d; closest = i; }
    });
    setDot(closest);
  }, {passive:true});

  // Fine pointer effects use only transient CSS variables; disabled on touch/reduced motion.
  if (fine.matches && !reduce.matches && !mobile.matches) {
    $$(".feature,.gallery-card,.profile").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--px", ((event.clientX - rect.left) / rect.width * 100) + "%");
        card.style.setProperty("--py", ((event.clientY - rect.top) / rect.height * 100) + "%");
      }, {passive:true});
    });
    $$(".button").forEach(button => {
      button.addEventListener("pointermove", event => {
        const rect = button.getBoundingClientRect();
        button.style.setProperty("--mx", ((event.clientX - rect.left - rect.width / 2) * .08) + "px");
        button.style.setProperty("--my", ((event.clientY - rect.top - rect.height / 2) * .10) + "px");
      }, {passive:true});
      button.addEventListener("pointerleave", () => {
        button.style.removeProperty("--mx"); button.style.removeProperty("--my");
      });
    });
  }

  // Native details retain keyboard semantics and work without JS. Animate the height only
  // for accordion open/close, the explicit exception to transform/opacity animations.
  const faqs = $$(".faq details");
  const running = new WeakMap();
  function animateDetails(detail, open) {
    const summary = $("summary", detail);
    if (!summary || detail.open === open) return;
    running.get(detail)?.cancel();
    if (reduce.matches || !detail.animate) { detail.open = open; return; }
    const start = detail.getBoundingClientRect().height;
    if (open) detail.open = true;
    const end = open ? detail.getBoundingClientRect().height : summary.getBoundingClientRect().height + 2;
    detail.style.overflow = "hidden";
    const animation = detail.animate([{height:start + "px"}, {height:end + "px"}], {
      duration: 220, easing: "ease-out"
    });
    running.set(detail, animation);
    animation.onfinish = () => {
      detail.open = open;
      detail.style.removeProperty("overflow");
      running.delete(detail);
    };
    animation.oncancel = () => detail.style.removeProperty("overflow");
  }
  faqs.forEach(detail => {
    const summary = $("summary", detail);
    summary?.addEventListener("click", event => {
      event.preventDefault();
      const open = !detail.open;
      if (open) faqs.filter(other => other !== detail && other.open).forEach(other => animateDetails(other, false));
      animateDetails(detail, open);
    });
  });
})();
