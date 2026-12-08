(function () {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const LANGS = ["ru", "en"];
  const DEFAULT_LANG = "ru";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function getInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const queryLang = params.get("lang");
    if (queryLang && LANGS.includes(queryLang)) return queryLang;

    try {
      const saved = window.localStorage.getItem("lang");
      if (saved && LANGS.includes(saved)) return saved;
    } catch (error) {
      /* localStorage may be unavailable */
    }

    return DEFAULT_LANG;
  }

  function dictionary() {
    return I18N[document.documentElement.lang] || I18N.ru;
  }

  function updateMeta(lang) {
    const page = document.body.dataset.page;
    if (!page) return;

    const dict = I18N[lang];
    const title = dict["meta." + page + ".title"];
    const description = dict["meta." + page + ".desc"];

    if (title) document.title = title;

    if (description) {
      const metaDescription = $('meta[name="description"]');
      const ogDescription = $('meta[property="og:description"]');
      const twitterDescription = $('meta[name="twitter:description"]');

      if (metaDescription) metaDescription.setAttribute("content", description);
      if (ogDescription) ogDescription.setAttribute("content", description);
      if (twitterDescription) twitterDescription.setAttribute("content", description);
    }

    if (title) {
      const ogTitle = $('meta[property="og:title"]');
      const twitterTitle = $('meta[name="twitter:title"]');
      if (ogTitle) ogTitle.setAttribute("content", title);
      if (twitterTitle) twitterTitle.setAttribute("content", title);
    }
  }

  function updateUrl(lang) {
    if (!/^https?:$/.test(window.location.protocol)) return;

    try {
      const url = new URL(window.location.href);
      if (lang === DEFAULT_LANG) {
        url.searchParams.delete("lang");
      } else {
        url.searchParams.set("lang", lang);
      }
      window.history.replaceState(null, "", url);
    } catch (error) {
      /* ignore */
    }
  }

  function applyLanguage(lang, changeUrl) {
    if (!LANGS.includes(lang)) lang = DEFAULT_LANG;

    const dict = I18N[lang];
    document.documentElement.lang = lang;

    $$("[data-i18n]").forEach((element) => {
      const value = dict[element.dataset.i18n];
      if (typeof value === "string") element.textContent = value;
    });

    $$("[data-i18n-html]").forEach((element) => {
      const value = dict[element.dataset.i18nHtml];
      if (typeof value === "string") element.innerHTML = value;
    });

    $$("[data-i18n-placeholder]").forEach((element) => {
      const value = dict[element.dataset.i18nPlaceholder];
      if (typeof value === "string") element.setAttribute("placeholder", value);
    });

    $$("[data-i18n-aria-label]").forEach((element) => {
      const value = dict[element.dataset.i18nAriaLabel];
      if (typeof value === "string") element.setAttribute("aria-label", value);
    });

    $$("[data-lang]").forEach((button) => {
      const isActive = button.dataset.lang === lang;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    const menuToggle = $("#menuToggle");
    if (menuToggle) {
      const menuIsOpen = document.body.classList.contains("menu-open");
      menuToggle.setAttribute("aria-label", dict[menuIsOpen ? "aria.close" : "aria.menu"]);
    }

    updateMeta(lang);

    try {
      window.localStorage.setItem("lang", lang);
    } catch (error) {
      /* ignore */
    }

    if (changeUrl) updateUrl(lang);

    window.__lang = lang;
    document.dispatchEvent(new CustomEvent("languagechange", { detail: { lang } }));
  }

  function initLanguage() {
    const initial = getInitialLang();
    applyLanguage(initial, false);

    $$("[data-lang]").forEach((button) => {
      button.addEventListener("click", () => {
        if (button.dataset.lang !== document.documentElement.lang) {
          applyLanguage(button.dataset.lang, true);
        }
      });
    });
  }

  function initHeader() {
    const header = $(".site-header");
    const toTop = $("#toTop");

    function onScroll() {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
      if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 600);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (toTop) {
      toTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      });
    }

    const hideZones = [document.querySelector(".contact"), document.querySelector(".site-footer")].filter(Boolean);
    if (toTop && hideZones.length && "IntersectionObserver" in window) {
      const visibleZones = new Set();
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) visibleZones.add(entry.target);
            else visibleZones.delete(entry.target);
          });
          toTop.classList.toggle("is-hidden", visibleZones.size > 0);
        },
        { threshold: 0 }
      );
      hideZones.forEach((zone) => observer.observe(zone));
    }
  }

  function initMobileMenu() {
    const toggle = $("#menuToggle");
    const menu = $("#mobileMenu");
    if (!toggle || !menu) return;

    function setMenu(open) {
      document.body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));

      const dict = dictionary();
      toggle.setAttribute("aria-label", dict[open ? "aria.close" : "aria.menu"]);

      if (open) {
        const firstLink = menu.querySelector("a, button");
        if (firstLink) window.setTimeout(() => firstLink.focus(), 250);
      } else {
        toggle.focus();
      }
    }

    toggle.addEventListener("click", () => {
      setMenu(!document.body.classList.contains("menu-open"));
    });

    $$("a", menu).forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      const isOpen = document.body.classList.contains("menu-open");
      if (!isOpen) return;

      if (event.key === "Escape") {
        setMenu(false);
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = $$(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
        menu
      ).filter((element) => element.offsetParent !== null);

      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1080 && document.body.classList.contains("menu-open")) {
        setMenu(false);
      }
    });
  }

  function initActiveNav() {
    const sections = $$("main section[id]");
    const links = $$('.site-nav a[href^="#"]');
    if (!sections.length || !links.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          links.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }

  function initReveals() {
    const elements = $$(".reveal");
    if (!elements.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    elements.forEach((element) => observer.observe(element));
  }

  function initFaq() {
    $$(".faq-item").forEach((item) => {
      item.addEventListener("toggle", () => {
        if (!item.open) return;
        $$(".faq-item").forEach((other) => {
          if (other !== item) other.open = false;
        });
      });
    });
  }

  function contactValue(key) {
    if (key === "telegram") return CONFIG.telegramUrl;
    if (key === "email") return CONFIG.email;
    if (key === "phone") return CONFIG.phone;
    if (key === "github") return CONFIG.githubUrl;
    return "";
  }

  function contactLabel(key, value) {
    if (key === "telegram") return CONFIG.telegramLabel || "Telegram";
    if (key === "phone") return CONFIG.phoneLabel || value;
    if (key === "github") return CONFIG.githubLabel || value.replace(/^https?:\/\//, "");
    return value.replace(/^mailto:/, "");
  }

  function hydrateContacts() {
    $$("[data-contact]").forEach((element) => {
      const key = element.dataset.contact;
      const value = contactValue(key);
      const item = element.closest("[data-contact-item]");

      if (!value) {
        if (item) item.remove();
        else element.remove();
        return;
      }

      if (element.tagName === "A") {
        if (key === "email") element.href = "mailto:" + value;
        else if (key === "phone") element.href = "tel:" + value.replace(/[^\d+]/g, "");
        else element.href = value;

        if (key === "telegram" || key === "github") {
          element.target = "_blank";
          element.rel = "noopener noreferrer";
        }
      }

      element.textContent = contactLabel(key, value);
    });
  }

  function init() {
    initLanguage();
    initHeader();
    initMobileMenu();
    initActiveNav();
    initReveals();
    initFaq();
    hydrateContacts();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
