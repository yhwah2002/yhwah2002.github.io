
/* ========================================
   MEMORY TRAILS
   Independent JavaScript
======================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  /* =====================================
     ELEMENTS
  ===================================== */

  const languageButtons =
    document.querySelectorAll("[data-language]");

  const translatedElements =
    document.querySelectorAll("[data-en][data-zh]");

  const menuButton =
    document.querySelector(".menu-toggle");

  const navigation =
    document.querySelector(".site-nav");


  /* =====================================
     STATIC HEADING TRANSLATIONS
  ===================================== */

  const headingTranslations = {

    "Project Overview": "專案概覽",
    "The Problem": "問題與挑戰",
    "User Research & Insights": "使用者研究與洞察",
    "Process & Approach": "設計過程與方法",
    "The Solution": "設計方案",
    "Prototype": "互動原型",
    "Outcomes & Impact": "成果與影響",
    "Reflection & Learning": "反思與收穫",

    "Design Exploration": "設計探索",
    "Experience Perspectives": "體驗觀點",
    "Three Key Design Insights": "三個核心設計洞察",
    "Design Insight → Product Response":
      "設計洞察與產品回應",

    "What I Presented": "展出內容",
    "Potential Impact": "預期影響",
    "Next Steps": "下一步",

    "City Context": "城市脈絡",
    "Experience Mapping": "體驗流程規劃",
    "Concept Development": "概念發展",

    "The Visitor": "遊客",
    "The Local Contributor": "在地參與者",

    "Visitor Perspective": "遊客觀點",
    "Local Perspective": "在地觀點",

    "Goals": "目標",
    "Motivation": "動機",
    "Needs": "需求",

    "Curiosity Drives Exploration":
      "好奇心驅動探索",

    "Details Create Connection":
      "從細節建立連結",

    "Sharing Enriches the Experience":
      "分享讓體驗更豐富",

    "DESIGN RESPONSE": "設計回應",
    "THE CHALLENGE": "設計挑戰",
    "DESIGN OPPORTUNITY": "設計機會",

    "Explore Cultural Context":
      "探索文化脈絡",

    "Design Discovery Activities":
      "設計探索任務",

    "Connect Physical & Digital":
      "連結實體與數位",

    "Build a Shared Experience":
      "創造共享體驗",

    "Connecting Physical & Digital Exploration":
      "連結實體與數位探索",

    "Interactive Exploration":
      "互動式探索",

    "Physical–Digital Interaction":
      "實體數位互動",

    "Collective Memory":
      "共同記憶",

    "More Engagement":
      "提升參與感",

    "Richer Experiences":
      "豐富體驗",

    "Shared Understanding":
      "共享理解",

    "01 · Choose an Activity":
      "01 · 選擇探索任務",

    "02 · Explore the City":
      "02 · 探索城市",

    "03 · Discover a Detail":
      "03 · 發現細節",

    "04 · Share the Experience":
      "04 · 分享體驗"
  };


  /* =====================================
     REMEMBER ORIGINAL HEADINGS
  ===================================== */

  const staticHeadings = document.querySelectorAll(
    ".section-title, " +
    ".subsection-title, " +
    ".info-card h4, " +
    ".persona-card h4, " +
    ".persona-card h5, " +
    ".persona-tag, " +
    ".insight-card h4, " +
    ".insight-label, " +
    ".process-row h4, " +
    ".support-card h4, " +
    ".outcome-card h4, " +
    ".prototype-item h4, " +
    ".callout-label"
  );

  staticHeadings.forEach(element => {

    if (!element.hasAttribute("data-en")) {
      element.dataset.originalText =
        element.textContent.trim();
    }

  });


  /* =====================================
     LANGUAGE SWITCHING
  ===================================== */

  function changeLanguage(language) {

    const lang =
      language === "zh" ? "zh" : "en";


    document.documentElement.lang =
      lang === "zh" ? "zh-Hant" : "en";


    // Translate content with data-en / data-zh

    translatedElements.forEach(element => {

      element.textContent =
        lang === "zh"
          ? element.dataset.zh
          : element.dataset.en;

    });


    // Translate static section headings

    staticHeadings.forEach(element => {

      if (!element.dataset.originalText) {
        return;
      }

      const original =
        element.dataset.originalText;

      element.textContent =
        lang === "zh"
          ? (headingTranslations[original] || original)
          : original;

    });


    // Update language buttons

    languageButtons.forEach(button => {

      const active =
        button.dataset.language === lang;

      button.classList.toggle(
        "active",
        active
      );

      button.setAttribute(
        "aria-pressed",
        String(active)
      );

    });


    // Save language preference

    try {

      localStorage.setItem(
        "preferredLanguage",
        lang
      );

    } catch (error) {

      // Continue if localStorage is unavailable

    }

  }


  /* =====================================
     LANGUAGE BUTTON EVENTS
  ===================================== */

  languageButtons.forEach(button => {

    button.addEventListener("click", () => {

      changeLanguage(
        button.dataset.language
      );

    });

  });


  /* =====================================
     RESTORE PREFERRED LANGUAGE
  ===================================== */

  let savedLanguage = "en";

  try {

    const stored =
      localStorage.getItem(
        "preferredLanguage"
      );

    if (stored === "zh") {
      savedLanguage = "zh";
    }

  } catch (error) {

    savedLanguage = "en";

  }

  changeLanguage(savedLanguage);


  /* =====================================
     INTERACTIVE PROTOTYPE (added)
     Screen buttons <-> embedded iframe
  ===================================== */

  const protoFrame = document.querySelector("#prototype-frame");
  const protoButtons = document.querySelectorAll("[data-proto-screen]");

  if (protoFrame && protoButtons.length) {

    const protoBase = protoFrame.getAttribute("src").split("#")[0];

    function markActive(key) {
      protoButtons.forEach(button => {
        const active = button.dataset.protoScreen === key;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
    }

    protoButtons.forEach(button => {
      button.addEventListener("click", () => {
        protoFrame.src = protoBase + "#" + button.dataset.protoScreen;
        markActive(button.dataset.protoScreen);
      });
    });

    window.addEventListener("message", event => {
      if (
        event.source === protoFrame.contentWindow &&
        event.data &&
        event.data.source === "memorytrails-prototype"
      ) {
        markActive(event.data.screen);
      }
    });

  }


  /* =====================================
     MOBILE MENU
  ===================================== */

  if (menuButton && navigation) {

    function closeMenu() {

      navigation.classList.remove("open");

      menuButton.setAttribute(
        "aria-expanded",
        "false"
      );

      menuButton.textContent = "☰";

    }


    menuButton.addEventListener("click", () => {

      const isOpen =
        navigation.classList.toggle("open");

      menuButton.setAttribute(
        "aria-expanded",
        String(isOpen)
      );

      menuButton.textContent =
        isOpen ? "×" : "☰";

    });


    navigation
      .querySelectorAll("a")
      .forEach(link => {

        link.addEventListener(
          "click",
          closeMenu
        );

      });


    document.addEventListener("keydown", event => {

      if (event.key === "Escape") {
        closeMenu();
      }

    });


    document.addEventListener("click", event => {

      if (
        !navigation.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        closeMenu();
      }

    });


    window.addEventListener("resize", () => {

      if (window.innerWidth > 760) {
        closeMenu();
      }

    });

  }

});
