/* Independent JavaScript for this case study page.
   Add project-specific animations or interactions below as needed. */
(() => {
  const langButtons = document.querySelectorAll("[data-language]");
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");

  function setLanguage(lang) {
    if (lang !== "en" && lang !== "zh") lang = "en";
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
    document.querySelectorAll("[data-en][data-zh]").forEach((element) => {
      element.textContent = lang === "zh" ? element.dataset.zh : element.dataset.en;
    });
    langButtons.forEach((button) => {
      const active = button.dataset.language === lang;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    try { localStorage.setItem("preferredLanguage", lang); } catch (_) {}
  }

  langButtons.forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.language));
  });
  let stored = "en";
  try { stored = localStorage.getItem("preferredLanguage") || "en"; } catch (_) {}
  setLanguage(stored);

  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.textContent = open ? "×" : "☰";
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.textContent = "☰";
      });
    });
  }

  /* Interactive prototype: step buttons deep-link into the iframe,
     and the iframe reports its current screen back so the buttons stay in sync. */
  const protoFrame = document.querySelector("#prototype-frame");
  const protoButtons = document.querySelectorAll("[data-proto-screen]");
  if (protoFrame && protoButtons.length) {
    const protoBase = protoFrame.getAttribute("src").split("#")[0];
    const markActive = (key) => {
      protoButtons.forEach((button) => {
        const active = button.dataset.protoScreen === key;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
    };
    protoButtons.forEach((button) => {
      button.addEventListener("click", () => {
        protoFrame.src = protoBase + "#" + button.dataset.protoScreen;
        markActive(button.dataset.protoScreen);
      });
    });
    window.addEventListener("message", (event) => {
      if (event.source === protoFrame.contentWindow && event.data && event.data.source === "partnership-prototype") {
        markActive(event.data.screen);
      }
    });
  }
})();
