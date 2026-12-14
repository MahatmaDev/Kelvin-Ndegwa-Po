/* ==========================================================================
   Kelvin Ndegwa — Portfolio behaviour
   Small, independent modules. Each one exits quietly if its markup is absent.
   ========================================================================== */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const EMAIL = "ndegwak6@gmail.com";

  /** localStorage can throw (private mode, blocked storage) — never let it break the page. */
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* ignore */ } },
  };

  const escapeHtml = (s) => String(s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  /* ── Scroll lock shared by the mobile menu and dialogs ─────────────── */
  const lock = (on) => document.body.classList.toggle("is-locked", on);

  /* ── Theme ─────────────────────────────────────────────────────────── */
  function initTheme() {
    const root = document.documentElement;
    const btn = $("#themeToggle");
    if (!btn) return;

    const sync = () => {
      const isLight = root.getAttribute("data-theme") === "light";
      btn.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
    };

    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      store.set("kn_theme", next);
      sync();
    });
    sync();
  }

  /* ── Mobile navigation ─────────────────────────────────────────────── */
  function initNav() {
    const toggle = $("#navToggle");
    const menu = $("#navMenu");
    if (!toggle || !menu) return;

    const desktop = window.matchMedia("(min-width: 1024px)");
    const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.classList.toggle("is-open", open);
      lock(open);
    };

    toggle.addEventListener("click", () => setOpen(!isOpen()));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });

    document.addEventListener("click", (e) => {
      if (isOpen() && !menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen()) { setOpen(false); toggle.focus(); }
    });
    desktop.addEventListener("change", (e) => { if (e.matches && isOpen()) setOpen(false); });
  }

  /* ── Scrollspy: highlight the nav link of the section in view ──────── */
  function initScrollSpy() {
    const links = new Map(
      $$(".nav__link").map((a) => [a.getAttribute("href").slice(1), a])
    );
    if (!links.size || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => { a.classList.remove("is-active"); a.removeAttribute("aria-current"); });
        const active = links.get(entry.target.id);
        if (active) { active.classList.add("is-active"); active.setAttribute("aria-current", "true"); }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });

    links.forEach((_, id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  /* ── Dialog helper (native <dialog> with light-dismiss + scroll lock) ─ */
  function setupDialog(dialog, closeBtn, onClose) {
    if (!dialog || typeof dialog.showModal !== "function") return null;
    let opener = null;

    const close = () => dialog.open && dialog.close();
    closeBtn?.addEventListener("click", close);
    dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); }); // backdrop
    dialog.addEventListener("close", () => {
      lock(false);
      onClose?.();
      opener?.focus();
    });

    return {
      open(trigger) {
        opener = trigger || null;
        dialog.showModal();
        lock(true);
        dialog.scrollTop = 0;
        closeBtn?.focus();
      },
    };
  }

  /* ── Project case studies ──────────────────────────────────────────── */
  const PROJECTS = {
    lawiesounds: {
      eyebrow: "Live production platform",
      title: "Lawie Sounds: events booking platform",
      lead: "A full-stack marketing and booking platform for an events company in Nyeri, Kenya (DJ & MC, sound, lighting, LED screens and photography). Clients browse services, build a quote and book online. The business manages everything from an admin dashboard.",
      links: [
        { label: "Visit live site", href: "https://www.lawiesounds.com", primary: true },
        { label: "Source code", href: "https://github.com/MahatmaDev/lawie-sounds-website" },
      ],
      stack: ["HTML5", "Tailwind CSS", "JavaScript (ES6+)", "Node.js", "Express", "REST API", "Supabase", "PostgreSQL", "JWT", "bcrypt", "Helmet", "express-rate-limit", "express-validator", "Nodemailer", "Docker", "GitHub Actions", "Vercel"],
      blocks: [
        { title: "The problem", body: "Bookings arrived through scattered calls and social media DMs, with no record of dates, budgets or services. The business needed one place to show its work, capture structured quote requests and follow up quickly." },
        { title: "My role", body: "Sole developer: UX and UI design, frontend, REST API, database schema and migrations, admin dashboard, deployment and SEO." },
        { title: "Backend & data", list: [
          "Express REST API for services, bookings, reviews, promo offers and banners",
          "Supabase PostgreSQL database with versioned SQL migrations",
          "Admin dashboard secured with JWT and bcrypt-hashed passwords",
          "Hardened with Helmet, rate limiting and server-side input validation",
          "Email notifications through Nodemailer",
        ] },
        { title: "Frontend & UX", list: [
          "4-step booking wizard: occasion, multiple dates, venue, services and budget band",
          "Promo-code validation and a booking reference shown on submit",
          "Booking drafts saved on the device, so visitors can leave and resume",
          "WhatsApp hand-off and Web Share API for quick replies",
          "Searchable services and gallery with clear empty and error states",
        ] },
        { title: "SEO, performance & accessibility", wide: true, list: [
          "LocalBusiness and WebSite JSON-LD, Open Graph cards, canonical URLs and an XML sitemap",
          "Lazy-loaded images, a preloaded hero image and cache-busted static assets",
          "Skip link, aria-live status messages, reduced-motion support and a larger-text toggle",
          "Deployed on Vercel; Docker for local development; scheduled GitHub Actions workflow",
        ] },
      ],
    },
    vibewave: {
      eyebrow: "Android app · Capstone project",
      title: "VibeWave",
      lead: "A full Android platform for live events: real-time song requests, audience voting, event reviews and DJ management. Built with MVVM on a Firebase backend.",
      links: [],
      stack: ["Kotlin", "Android", "MVVM", "Firebase Auth", "Firestore", "Realtime Database", "Cloud Functions", "M-Pesa Daraja API"],
      blocks: [
        { title: "The problem", body: "Audience interaction at live events is unstructured: there is no central request system, no feedback loop and no engagement layer. VibeWave addresses all three." },
        { title: "My role", body: "Product thinking, feature architecture, full Android implementation, Firebase integration, UI flow design and payment exploration with the Daraja API." },
        { title: "Engineering highlights", wide: true, list: [
          "Real-time request and voting system built on Firestore listeners",
          "MVVM architecture with a clear separation of concerns",
          "Firebase Auth with role-based access (DJ and audience)",
          "M-Pesa Daraja payment flow exploration",
        ] },
        { title: "What comes next", wide: true, body: "An analytics dashboard for DJs, moderation tools, richer event history and a deeper Daraja payment integration." },
      ],
    },
    events: {
      eyebrow: "Website",
      title: "Entertainment services website",
      lead: "A conversion-focused website for an entertainment and events services business, with a professional visual hierarchy, a mobile-first responsive layout and room to grow.",
      links: [],
      stack: ["HTML5", "CSS3", "JavaScript", "Responsive design"],
      blocks: [
        { title: "Goal", body: "A services website that looks professional, loads fast and turns visitors into enquiries." },
        { title: "My role", body: "Information architecture, visual hierarchy, layout, the full responsive build and a frontend foundation for future booking features." },
        { title: "Highlights", wide: true, list: [
          "Clear hierarchy, so visitors know what to do within seconds",
          "Mobile-first layout tested across phone, tablet and desktop",
          "Calls to action placed to drive enquiries",
          "Structured to extend into a full booking system",
        ] },
      ],
    },
  };

  const renderProject = (p) => `
    <p class="eyebrow cs__eyebrow">${escapeHtml(p.eyebrow)}</p>
    <h3 class="cs__title" id="modalTitle">${escapeHtml(p.title)}</h3>
    <p class="cs__lead">${escapeHtml(p.lead)}</p>
    ${p.links.length ? `<div class="cs__links">${p.links.map((l) => `
      <a class="btn btn--sm ${l.primary ? "btn--primary" : "btn--secondary"}" href="${escapeHtml(l.href)}" target="_blank" rel="noopener">
        ${escapeHtml(l.label)} <span aria-hidden="true">↗</span>
      </a>`).join("")}</div>` : ""}
    <ul class="tags tags--sm cs__stack" aria-label="Tech stack">
      ${p.stack.map((s) => `<li class="tag">${escapeHtml(s)}</li>`).join("")}
    </ul>
    <div class="cs__grid">
      ${p.blocks.map((b) => `
        <section class="cs__block${b.wide ? " cs__block--wide" : ""}">
          <h4>${escapeHtml(b.title)}</h4>
          ${b.list
            ? `<ul>${b.list.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`
            : `<p>${escapeHtml(b.body)}</p>`}
        </section>`).join("")}
    </div>`;

  function initProjects() {
    const content = $("#modalContent");
    const dialog = setupDialog($("#projectModal"), $("#modalClose"));
    if (!dialog || !content) return;

    $$("[data-project]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const project = PROJECTS[btn.dataset.project];
        if (!project) return;
        content.innerHTML = renderProject(project);
        dialog.open(btn);
      });
    });
  }

  /* ── Copy email ────────────────────────────────────────────────────── */
  function initCopyEmail() {
    const btn = $("#copyEmail");
    const label = btn?.querySelector("span");
    if (!btn || !label) return;
    const original = label.textContent;

    btn.addEventListener("click", async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(EMAIL); ok = true; } catch { /* fall through */ }
      label.textContent = ok ? "Email copied" : EMAIL;
      setTimeout(() => { label.textContent = original; }, 2500);
    });
  }

  /* ── Contact form: validate with visible messages, then open mail app ─ */
  function initContactForm() {
    const form = $("#contactForm");
    const status = $("#formStatus");
    if (!form) return;

    const required = ["name", "email", "message"].map((n) => form.elements.namedItem(n));

    const validate = (field) => {
      const valid = field.value.trim().length > 0 && field.checkValidity();
      field.setAttribute("aria-invalid", String(!valid));
      const err = document.getElementById(`${field.id}-err`);
      if (err) err.hidden = valid;
      return valid;
    };

    required.forEach((field) => {
      field.addEventListener("blur", () => { if (field.value) validate(field); });
      field.addEventListener("input", () => {
        if (field.getAttribute("aria-invalid") === "true") validate(field);
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const results = required.map(validate);
      const firstInvalid = required[results.indexOf(false)];
      if (firstInvalid) { firstInvalid.focus(); return; }

      const v = (n) => form.elements.namedItem(n).value.trim();
      const subject = encodeURIComponent(`${v("subject")}: from ${v("name")}`);
      const body = encodeURIComponent(`Hello Kelvin,\n\n${v("message")}\n\n—\n${v("name")}\n${v("email")}\n`);
      window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
      if (status) status.textContent = `Your email app should open now. If it doesn't, write to ${EMAIL}.`;
    });
  }

  /* ── Footer year ───────────────────────────────────────────────────── */
  function initYear() {
    const el = $("#year");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  initTheme();
  initNav();
  initScrollSpy();
  initProjects();
  initCopyEmail();
  initContactForm();
  initYear();
})();
