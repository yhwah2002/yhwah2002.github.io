
/* ==========================================
   DUOLINGO SENIOR
   Language + Mobile Menu + Live Prototype
========================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  /* =====================================
     LANGUAGE SWITCHING
  ===================================== */

  const languageButtons =
    document.querySelectorAll("[data-language]");

  const translatedElements =
    document.querySelectorAll("[data-en][data-zh]");

  function changeLanguage(language) {
    const lang = language === "zh" ? "zh" : "en";

    document.documentElement.lang =
      lang === "zh" ? "zh-Hant" : "en";

    translatedElements.forEach(element => {
      const translation =
        lang === "zh"
          ? element.dataset.zh
          : element.dataset.en;

      if (typeof translation === "string") {
        element.textContent = translation;
      }
    });

    languageButtons.forEach(button => {
      const active = button.dataset.language === lang;

      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    try {
      localStorage.setItem("preferredLanguage", lang);
    } catch (error) {
      // Continue without saved preference.
    }
  }

  languageButtons.forEach(button => {
    button.addEventListener("click", () => {
      changeLanguage(button.dataset.language);
    });
  });

  let initialLanguage = "en";

  try {
    if (
      localStorage.getItem("preferredLanguage") === "zh"
    ) {
      initialLanguage = "zh";
    }
  } catch (error) {
    initialLanguage = "en";
  }

  changeLanguage(initialLanguage);


  /* =====================================
     MOBILE MENU
  ===================================== */

  const menuButton =
    document.querySelector(".menu-toggle");

  const navigation =
    document.querySelector(".site-nav");

  if (menuButton && navigation) {

    function closeMenu() {
      navigation.classList.remove("open");

      menuButton.setAttribute(
        "aria-expanded",
        "false"
      );

      menuButton.setAttribute(
        "aria-label",
        "Open menu"
      );

      menuButton.textContent = "☰";
    }

    menuButton.addEventListener("click", () => {
      const open = navigation.classList.toggle("open");

      menuButton.setAttribute(
        "aria-expanded",
        String(open)
      );

      menuButton.textContent = open ? "×" : "☰";
    });

    navigation.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", event => {
      if (
        !navigation.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) closeMenu();
    });
  }


  /* =====================================
     LIVE PROTOTYPE
     Learn / Family Hall switching
  ===================================== */

  const prototypeBase = "./prototype/index.html";

  const prototypePages = {
    learn:  { address: "duolingo-senior / learn",          title: "Duolingo Senior interactive prototype: Learn" },
    lesson: { address: "duolingo-senior / caring-message", title: "Duolingo Senior interactive prototype: Caring Message lesson" },
    family: { address: "duolingo-senior / family-hall",    title: "Duolingo Senior interactive prototype: Family Hall" },
    send:   { address: "duolingo-senior / send-message",   title: "Duolingo Senior interactive prototype: family member's view" }
  };

  Object.keys(prototypePages).forEach(key => {
    prototypePages[key].url = prototypeBase + "#" + key;
  });

  const prototypeTabs =
    document.querySelectorAll(".prototype-tab");

  const prototypeFrame =
    document.getElementById("prototype-iframe");

  const prototypeAddress =
    document.getElementById("prototype-address");

  const prototypeOpenLink =
    document.getElementById("prototype-open-link");

  function switchPrototype(pageName, fromFrame) {

    const page = prototypePages[pageName];

    if (!page || !prototypeFrame) return;

    // Update the embedded prototype (only the #screen changes, no reload)
    if (!fromFrame && prototypeFrame.getAttribute("src") !== page.url) {
      prototypeFrame.setAttribute("src", page.url);
    }

    prototypeFrame.title = page.title;

    // Update browser-style address display
    if (prototypeAddress) {
      prototypeAddress.textContent = page.address;
    }

    // Update external fallback link
    if (prototypeOpenLink) {
      prototypeOpenLink.href = page.url;
    }

    // Update selected tab appearance
    prototypeTabs.forEach(tab => {

      const active =
        tab.dataset.prototype === pageName;

      tab.classList.toggle("active", active);

      tab.setAttribute(
        "aria-pressed",
        String(active)
      );

    });
  }

  prototypeTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      switchPrototype(tab.dataset.prototype);
    });
  });

  // Keep tabs in sync when the visitor navigates inside the prototype
  window.addEventListener("message", event => {
    if (
      prototypeFrame &&
      event.source === prototypeFrame.contentWindow &&
      event.data &&
      event.data.source === "duolingo-senior-prototype"
    ) {
      switchPrototype(event.data.screen, true);
    }
  });

  // Default: Learn interface
  switchPrototype("learn");

});
