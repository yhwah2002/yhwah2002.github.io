/* =====================================================
   SHARED SITE LAYER — Elly Wah's Portfolio
   Header behaviour, language labels for shared parts,
   scroll animations, progress bar, back-to-top and the
   homepage section navigation.
   ===================================================== */
(() => {
  "use strict";
  const root = document.documentElement;
  const isHome = document.body.classList.contains("gh-home-body");
  const isCase = document.body.classList.contains("gh-case");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.__ghReady = true;
  root.classList.add("gh-js");

  /* ---------- 1. Labels on shared parts follow the page language ---------- */
  const isZh = () => (root.lang || "").toLowerCase().startsWith("zh");
  function syncSharedLabels() {
    const zh = isZh();
    document.querySelectorAll("[data-gh-en][data-gh-zh]").forEach((el) => {
      el.textContent = zh ? el.dataset.ghZh : el.dataset.ghEn;
    });
    // Language buttons in the shared header always mirror the page language.
    document.querySelectorAll(".gh-lang [data-language]").forEach((btn) => {
      const on = (btn.dataset.language === "zh") === zh;
      btn.classList.toggle("active", on);
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    document.querySelectorAll("[data-gh-aria-en][data-gh-aria-zh]").forEach((el) => {
      el.setAttribute("aria-label", zh ? el.dataset.ghAriaZh : el.dataset.ghAriaEn);
    });
  }
  new MutationObserver(syncSharedLabels).observe(root, { attributes: true, attributeFilter: ["lang"] });
  syncSharedLabels();

  /* ---------- 2. Header: shadow on scroll + mobile menu (project pages) ---------- */
  const header = document.querySelector(".gh-header, header.header");
  const menuBtn = document.querySelector(".gh-menu");
  const nav = document.querySelector(".gh-nav");
  if (menuBtn && nav) {
    const close = () => { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.textContent = "☰"; };
    menuBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.textContent = open ? "×" : "☰";
    });
    nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    window.addEventListener("resize", () => { if (window.innerWidth > 900) close(); });
  }

  /* ---------- 3. Progress bar (case studies) + back to top (all pages) ---------- */
  let progress = null;
  if (isCase) {
    progress = document.createElement("div");
    progress.className = "gh-progress";
    progress.setAttribute("aria-hidden", "true");
    document.body.appendChild(progress);
  }
  const topBtn = document.createElement("button");
  topBtn.type = "button";
  topBtn.className = "gh-top";
  topBtn.textContent = "↑";
  topBtn.dataset.ghAriaEn = "Back to top";
  topBtn.dataset.ghAriaZh = "回到頂端";
  topBtn.setAttribute("aria-label", isZh() ? "回到頂端" : "Back to top");
  topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
  document.body.appendChild(topBtn);

  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    topBtn.classList.toggle("show", y > window.innerHeight * 0.9);
    if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    if (isHome) updateDots();
    ticking = false;
  }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);

  /* ---------- 4. Reveal on scroll ---------- */
  const homeTargets = [
    ".hero-left", ".hero-right", ".info-item",
    ".career-overview-heading", ".journey-scroll",
    ".experience-heading", ".timeline-item", ".achievement-card",
    ".sp-heading", ".sp-filters", ".sp-card",
    ".contact-intro", ".contact-links"
  ];
  const caseTargets = [
    "main > section:first-of-type",
    "main > .hero-section", "main > .hero", "main > .case-hero",
    ".case-section", ".gh-case-nav"
  ];
  const targets = [...new Set(document.querySelectorAll((isHome ? homeTargets : caseTargets).join(",")))];

  // Stagger siblings that appear together (cards, timeline items, grid cells)
  const counters = new Map();
  targets.forEach((el) => {
    const p = el.parentElement;
    const n = counters.get(p) || 0;
    counters.set(p, n + 1);
    el.style.setProperty("--gh-delay", `${(n % 4) * 80}ms`);
    el.classList.add("gh-reveal");
  });

  const finish = (el) => {
    // Remove the animation classes afterwards so hover effects keep working.
    setTimeout(() => { el.classList.remove("gh-reveal", "is-in"); el.style.removeProperty("--gh-delay"); }, 1100);
  };
  if (reduceMotion || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.remove("gh-reveal"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
        finish(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach((el) => io.observe(el));
  }

  /* ---------- 5. Homepage: section dots + scroll cue ---------- */
  let dots = [];
  const sections = isHome
    ? [["about", "About Me", "關於我"], ["experience", "Experience", "工作經歷"], ["projects", "Side Projects", "個人專案"], ["contact", "Contact", "聯絡我"]]
        .map(([id, en, zh]) => ({ el: document.getElementById(id), id, en, zh }))
        .filter((s) => s.el)
    : [];

  function updateDots() {
    if (!dots.length) return;
    const line = window.innerHeight * 0.4;
    let current = sections[0].id;
    sections.forEach((s) => { if (s.el.getBoundingClientRect().top <= line) current = s.id; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections[sections.length - 1].id;
    dots.forEach((d) => {
      const on = d.dataset.target === current;
      d.classList.toggle("is-active", on);
      d.setAttribute("aria-current", on ? "true" : "false");
    });
  }

  if (isHome && sections.length) {
    const wrap = document.createElement("nav");
    wrap.className = "gh-dots";
    wrap.dataset.ghAriaEn = "Page sections";
    wrap.dataset.ghAriaZh = "頁面區塊";
    wrap.setAttribute("aria-label", isZh() ? "頁面區塊" : "Page sections");
    sections.forEach((s) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.target = s.id;
      b.dataset.ghAriaEn = s.en;
      b.dataset.ghAriaZh = s.zh;
      b.setAttribute("aria-label", isZh() ? s.zh : s.en);
      const tip = document.createElement("span");
      tip.dataset.ghEn = s.en;
      tip.dataset.ghZh = s.zh;
      tip.textContent = isZh() ? s.zh : s.en;
      b.appendChild(tip);
      b.addEventListener("click", () => s.el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }));
      wrap.appendChild(b);
    });
    document.body.appendChild(wrap);
    dots = [...wrap.querySelectorAll("button")];

    const cue = document.querySelector(".gh-cue");
    const exp = document.getElementById("experience");
    if (cue && exp) cue.addEventListener("click", () => exp.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }));
  }


  /* ---------- 5b. Homepage: soft section snap ----------
     Scrolling is free. Only when you stop scrolling near the END of a section
     (the next section's heading is already in the top ~40% of the screen) does
     the page glide the rest of the way. Scrolling up works the same way in reverse. */
  if (isHome && !reduceMotion) {
    const snapEls = ["#about", "#experience", ".career-overview", ".experience-heading", "#projects", "#contact"]
      .map((q) => document.querySelector(q)).filter(Boolean);
    let timer = 0, lastY = window.scrollY, dir = 1, touching = false, snapping = false;
    const headerOffset = () => {
      const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--gh-header-h")) || 72;
      return v + 18;
    };
    const tops = () => snapEls.map((el) => Math.round(el.getBoundingClientRect().top + window.scrollY - headerOffset()))
      .filter((t) => t > 0).sort((a, b) => a - b);
    function settle() {
      if (touching) return;
      if (snapping) { snapping = false; return; }
      const y = window.scrollY, vh = window.innerHeight, zone = vh * 0.4;
      const maxY = document.documentElement.scrollHeight - vh;
      if (y <= 2 || y >= maxY - 2) return;
      const list = tops();
      let target = null;
      if (dir > 0) {
        const next = list.find((t) => t > y + 2);
        if (next !== undefined && next - y < zone) target = next;
      } else {
        const prev = [...list].reverse().find((t) => t < y - 2);
        if (prev !== undefined && y - prev < zone) target = prev;
      }
      if (target === null) return;
      snapping = true;
      window.scrollTo({ top: Math.min(target, maxY), behavior: "smooth" });
    }
    window.addEventListener("scroll", () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 1) dir = y > lastY ? 1 : -1;
      lastY = y;
      clearTimeout(timer);
      timer = setTimeout(settle, 180);
    }, { passive: true });
    window.addEventListener("touchstart", () => { touching = true; snapping = false; }, { passive: true });
    window.addEventListener("touchend", () => { touching = false; clearTimeout(timer); timer = setTimeout(settle, 180); }, { passive: true });
    window.addEventListener("wheel", () => { snapping = false; }, { passive: true });
    document.addEventListener("click", (e) => { if (e.target.closest("a[href^='#'], .gh-dots button, .gh-cue")) snapping = true; });
  }

  /* ---------- 6. Scale wide desktop mock-ups to fit small screens ---------- */
  const monitors = [...document.querySelectorAll(".desktop-monitor")];
  function fitMonitors() {
    monitors.forEach((m) => {
      const box = m.parentElement;
      m.style.zoom = "";
      const need = m.offsetWidth;
      const have = box.clientWidth;
      if (need > have + 1) {
        m.style.zoom = String(have / need);
        box.classList.add("gh-fit");
      } else {
        box.classList.remove("gh-fit");
      }
    });
  }
  if (monitors.length) { fitMonitors(); window.addEventListener("resize", fitMonitors); }

  onScroll();
})();
