/* Peach Aviation App Redesign — standalone page interactions */
"use strict";
document.addEventListener("DOMContentLoaded", () => {
  const languageButtons = [...document.querySelectorAll("[data-language]")];
  const translated = [...document.querySelectorAll("[data-en][data-zh]")];
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  const stageButtons = [...document.querySelectorAll("[data-stage]")];
  const frame = document.querySelector("#prototype-frame");
  const title = document.querySelector("#stage-title");
  const description = document.querySelector("#stage-description");
  const refined = document.querySelector("#stage-refined");
  const compareImage = document.querySelector("#compare-image");
  const compareCaption = document.querySelector("#compare-caption");
  const compareCount = document.querySelector("#compare-count");
  const stepButtons = [...document.querySelectorAll("[data-step]")];
  const pageNumber = document.querySelector("#stage-page");

  let language = "en";
  let currentStage = "search";

  // Each stage: the refined prototype screen (#hash), the design change and what was refined.
  const stages = {
    search: {
      index: "01 / 06", screen: "search", image: "compare-search.webp",
      en: { title: "Cleaner flight search", description: "Remove duplicated buttons, align search fields, and add search history and a nearby-airport shortcut.", refined: "Working airport, date and passenger pickers; the calendar shows daily fares, and missing fields are flagged before searching." },
      zh: { title: "更清楚的航班搜尋", description: "移除重複按鈕、對齊搜尋欄位，並加入歷史搜尋紀錄與鄰近機場快捷鍵。", refined: "機場、日期與人數選單都能實際操作；日曆直接顯示每日票價，未填欄位在搜尋前就會提示。" }
    },
    flight: {
      index: "02 / 06", screen: "flights", image: "compare-flights.webp",
      en: { title: "More readable flight selection", description: "Separate outbound and return flights and put times and prices first.", refined: "Outbound/return tabs show what's selected; expanding a flight compares fare benefits, and choosing the outbound moves you to the return flight." },
      zh: { title: "更易閱讀的航班選擇", description: "將去程與回程分開呈現，時間與價格優先排列。", refined: "去／回程分頁顯示已選狀態；展開航班即可比較票種權益，選好去程後自動切到回程。" }
    },
    passenger: {
      index: "03 / 06", screen: "passenger", image: "compare-passenger.webp",
      en: { title: "Simpler passenger information", description: "Shorten notices, standardize controls, and separate traveler and booking-contact details.", refined: "One collapsible card per traveler with a completion status; the booking contact is picked from the travelers instead of retyped." },
      zh: { title: "簡化旅客資料填寫", description: "精簡提醒、統一控制項，並區分旅客與訂位人資訊。", refined: "每位旅客一張可收合的卡片並標示完成狀態；訂位人直接從旅客中選擇，不必重新輸入。" }
    },
    seats: {
      index: "04 / 06", screen: "seats", image: "compare-seats.webp",
      en: { title: "Seats and baggage in one flow", description: "Combine seat and baggage selection and move sports equipment into special baggage.", refined: "Picking a seat moves on to the next traveler, then to the return flight; bags, special items and priority baggage sit in the same view." },
      zh: { title: "座位與行李整合在同一流程", description: "合併選位與行李，並將運動用品納入特殊行李選單。", refined: "選完座位自動接續下一位旅客，再切到回程；行李、特殊行李與優先行李都在同一頁完成。" }
    },
    review: {
      index: "05 / 06", screen: "review", image: "compare-review.webp",
      en: { title: "A consolidated order review", description: "Bring booking-contact and order details together on one page.", refined: "Each flight shows its own subtotal, the total is broken down into fares, add-ons and taxes, and edit links jump straight back." },
      zh: { title: "整合的訂單確認", description: "把訂位人資料與訂單內容整合在同一頁。", refined: "每段航程顯示小計，總額拆分為機票、加購與稅費，並可直接返回修改。" }
    },
    payment: {
      index: "06 / 06", screen: "payment", image: "compare-payment.webp",
      en: { title: "Payment with a visible total", description: "Show the total amount and separate payment methods from Peach-specific options.", refined: "Points reduce the total as you type, the 24-hour fare hold changes the button and confirmation, and the flow ends with an e-ticket." },
      zh: { title: "顯示總金額的付款畫面", description: "清楚呈現總金額，並區分一般付款方式與樂桃專屬方案。", refined: "點數折抵即時反映在總額；開啟 24 小時價位保留會改變按鈕與完成畫面，最後產生電子機票。" }
    }
  };
  const screenToStage = { search: "search", flights: "flight", passenger: "passenger", seats: "seats", review: "review", payment: "payment", done: "payment" };

  function renderStage(stageId, fromFrame) {
    const stage = stages[stageId];
    if (!stage) return;
    currentStage = stageId;
    const entry = stage[language];
    const target = "./prototype/index.html#" + stage.screen;
    if (frame && !fromFrame && frame.getAttribute("src") !== target) frame.setAttribute("src", target);
    title.textContent = entry.title;
    description.textContent = entry.description;
    if (refined) refined.textContent = entry.refined;
    if (compareImage) {
      compareImage.src = `./images/${stage.image}`;
      compareImage.alt = language === "zh"
        ? `${entry.title}：原始樂桃 App 與 Redesign 對照`
        : `${entry.title}: original Peach app and redesign side by side`;
    }
    if (compareCaption) {
      compareCaption.textContent = language === "zh"
        ? "左：原始樂桃 App（2024 年截圖）；右：我的 Redesign（互動原型）。可用左右箭頭或「上一頁／下一頁」切換。"
        : "Left: the original Peach app (2024 screenshot). Right: my redesign (interactive prototype). Use the arrows or Previous / Next to switch.";
    }
    pageNumber.textContent = stage.index;
    const order = Object.keys(stages), pos = order.indexOf(stageId);
    if (compareCount) compareCount.textContent = stage.index;
    stepButtons.forEach((btn) => {
      const n = pos + Number(btn.dataset.step);
      btn.disabled = n < 0 || n >= order.length;
    });
    stageButtons.forEach((btn) => {
      const selected = btn.dataset.stage === stageId;
      btn.classList.toggle("active", selected);
      btn.setAttribute("aria-pressed", String(selected));
    });
  }

  // keep the stage buttons in sync when visitors move through the prototype
  window.addEventListener("message", (e) => {
    if (frame && e.source === frame.contentWindow && e.data && e.data.source === "peach-prototype") {
      const id = screenToStage[e.data.screen];
      if (id && id !== currentStage) renderStage(id, true);
    }
  });

  function setLanguage(value) {
    language = value === "zh" ? "zh" : "en";
    document.documentElement.lang = language === "zh" ? "zh-Hant" : "en";
    translated.forEach((el) => { el.textContent = el.dataset[language]; });
    languageButtons.forEach((btn) => {
      const selected = btn.dataset.language === language;
      btn.classList.toggle("is-active", selected);
      btn.setAttribute("aria-pressed", String(selected));
    });
    renderStage(currentStage);
    try { localStorage.setItem("preferredLanguage", language); } catch (_) {}
  }

  languageButtons.forEach((btn) => btn.addEventListener("click", () => setLanguage(btn.dataset.language)));
  stageButtons.forEach((btn) => btn.addEventListener("click", () => renderStage(btn.dataset.stage)));
  stepButtons.forEach((btn) => btn.addEventListener("click", () => {
    const order = Object.keys(stages);
    const next = order[order.indexOf(currentStage) + Number(btn.dataset.step)];
    if (next) renderStage(next);
  }));
  try { if (localStorage.getItem("preferredLanguage") === "zh") language = "zh"; } catch (_) {}
  setLanguage(language);

  function closeMenu() {
    if (!nav || !menuButton) return;
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
  }
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    });
    nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
    document.addEventListener("click", (e) => {
      if (!nav.contains(e.target) && !menuButton.contains(e.target)) closeMenu();
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
    window.addEventListener("resize", () => { if (window.innerWidth > 760) closeMenu(); });
  }
});
