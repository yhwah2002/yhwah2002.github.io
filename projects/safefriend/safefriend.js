/* Safe Friend — page-local language switch & mobile navigation. */
(() => {
  "use strict";
  const translations = { zh: {
  "navAbout": "關於我",
  "navExperience": "經歷",
  "navProjects": "個人專案",
  "navContact": "聯絡我",

  "back": "← 返回競賽成果",
  "eyebrow": "專案介紹 / 社會創新",
  "hero_sub": "為唐氏症成年人設計的 AI 數位陪伴助手，協助理解資訊並安全參與數位生活。",
  "meta_role": "角色",
  "meta_pm": "數位產品管理與設計",
  "meta_year": "年份",
  "meta_focus": "核心議題",
  "meta_focusv": "數位平權 · 網路安全",
  "overview_h": "從數位保護走向引導式自主",
  "overview_p1": "Safe Friend 是一款 AI 驅動的數位陪伴助手，旨在協助唐氏症成年人理解生活資訊、辨識潛在網路風險，並逐步建立數位使用信心。",
  "overview_p2": "這項概念結合使用者端的認知友善 App 與照護者端介面，透過易讀內容、引導式學習及情境安全支援，建立雙端協作的體驗。",
  "overview_p3": "我們希望數位安全能成為自主參與的橋梁，而不是另一種限制。",
  "ovf1h": "易讀資訊",
  "ovf1p": "以短句與清楚的表達降低資訊理解門檻。",
  "ovf2h": "引導式學習",
  "ovf2p": "透過小而可完成的活動練習數位技能。",
  "ovf3h": "網路安全",
  "ovf3p": "解釋風險，而非一味禁止使用。",
  "ovf4h": "照護者支持",
  "ovf4p": "在必要時提供有意義的提醒及協助。",
  "overview_title": "專案概覽",
  "problem_h": "受到保護，卻未必能自主",
  "prob_p1": "從交通資訊、公共服務到新聞與線上支付，數位服務已成為日常。然而，能使用手機不代表一定能獨立參與數位生活。",
  "prob_p2": "在研究中，受訪者熟悉的數位活動多集中於娛樂與聯繫；遇到陌生資訊、可疑訊息或線上交易時，則可能需要額外協助。",
  "prob_p3": "照護者常透過限制購物、避免陌生人互動或檢查手機來降低風險。這些措施能提供即時保護，卻可能減少練習資訊判斷的機會。",
  "prf1h": "資訊理解門檻",
  "prf1p": "複雜的文字可能使資訊難以理解及使用。",
  "prf2h": "數位風險",
  "prf2p": "詐騙與陌生互動需要更清楚的判斷引導。",
  "prf3h": "練習機會有限",
  "prf3p": "禁止行動不等於學會做出更安全的選擇。",
  "prf4h": "仰賴照護者",
  "prf4p": "持續監督難以長期維持。",
  "problem_calloutlabel": "設計挑戰",
  "problem_callout": "如何在保障數位安全的同時，協助使用者學習、參與，並逐步自主決策？",
  "problem_title": "問題與背景",
  "interviews_name": "使用者訪談",
  "interviews_descr": "了解日常手機使用習慣、資訊需求與照護者的協助方式。",
  "testing_name": "使用者測試",
  "testing_descr": "觀察數位工具互動，以及感到困惑或猶豫的情境。",
  "synthesis_name": "研究歸納",
  "synthesis_descr": "將反覆出現的需求與行為整理成兩個研究型人物誌。",
  "alanrole": "主要使用者",
  "alanage": "32 歲",
  "alandesc": "喜歡 YouTube、音樂與朋友聊天。熟悉常用手機功能，但遇到陌生資訊與線上交易時，常向家人求助。",
  "alangh": "目標",
  "alangitem0": "理解數位資訊",
  "alangitem1": "增強使用科技的信心",
  "alanph": "痛點",
  "alanpitem0": "複雜或抽象的資訊",
  "alanpitem1": "難以辨識資訊可信度",
  "alannh": "需求",
  "alannitem0": "易讀內容",
  "alannitem1": "逐步引導",
  "xiuqinrole": "照護者",
  "xiuqinage": "60 歲",
  "xiuqindesc": "Alan 的母親。透過留意陌生聯絡人與限制高風險活動來維護安全，同時希望能逐步支持他自主使用科技。",
  "xiuqingh": "目標",
  "xiuqingitem0": "維護 Alan 的數位安全",
  "xiuqingitem1": "促進自主",
  "xiuqinph": "痛點",
  "xiuqinpitem0": "需要持續監督",
  "xiuqinpitem1": "擔心未來支持不足",
  "xiuqinnh": "需求",
  "xiuqinnitem0": "有意義的風險提醒",
  "xiuqinnitem1": "無需全天候監督的支援",
  "ins1h": "有設備不代表有參與能力",
  "ins1p": "熟悉娛樂 App，不代表能理解陌生或複雜的資訊。",
  "impl1l": "設計啟示",
  "impl1p": "讓資訊以認知友善的方式呈現。",
  "ins2h": "限制不等於自主能力",
  "ins2p": "禁止高風險操作或許能即時保護，卻較難讓使用者理解危險原因。",
  "impl2l": "設計啟示",
  "impl2p": "解釋風險並引導判斷。",
  "ins3h": "照護者也需要支持",
  "ins3p": "照護者無法永遠監督所有互動，需要恰當的提醒及介入時機。",
  "impl3l": "設計啟示",
  "impl3p": "提供必要通知，而非全面監控。",
  "research_intro": "在台灣唐氏症相關協會的協助下，我透過訪談及使用者測試，了解唐氏症成年人的數位習慣、資訊理解能力、網路安全需求，以及照護者的角色。",
  "research_methods": "研究方法",
  "research_personas": "研究歸納人物誌",
  "persona_note": "Alan 和秀琴是根據研究結果歸納的人物誌，並非可識別的個別受訪者。",
  "research_insights": "三項關鍵洞察",
  "research_hmwlabel": "設計機會 · 我們如何能夠",
  "research_hmw": "協助唐氏症成年人理解資訊、辨識網路風險、逐步建立自主能力，同時為照護者提供適當支援？",
  "research_title": "使用者研究與洞察",
  "process01h": "確立設計原則",
  "process01p": "以資訊可及性、自主學習和安全支持作為設計核心。",
  "process02h": "將需求轉化為功能",
  "process02p": "讓每項功能回應訪談與測試中所發現的實際需求。",
  "process03h": "設計雙端協作體驗",
  "process03p": "透過使用者端的易用體驗與照護者端的必要提醒相互協作。",
  "process04h": "評估技術可行性",
  "process04p": "以既有 LLM API 和規則加 AI 的混合策略探索技術架構。",
  "row0a": "資訊理解障礙",
  "row0b": "易讀新聞",
  "row1a": "不熟悉的使用情境",
  "row1b": "AI 助理小希",
  "row2a": "數位練習機會有限",
  "row2b": "每日任務",
  "row3a": "照護監督負擔",
  "row3b": "風險柵欄＋照護者端",
  "process_intro_h": "從研究洞察走向產品決策",
  "process_intro_p": "我們沒有再設計一個只會禁止高風險行為的工具，而是探索結合易讀資訊、漸進式學習與適切安全支持的產品。",
  "process_map_h": "研究洞察 → 產品回應",
  "tblh1": "使用者需求",
  "tblh2": "產品回應",
  "process_title": "設計流程與方法",
  "feature-aih": "AI 助理小希",
  "feature-aip": "以簡短、具體、符合情境的方式協助理解陌生資訊。",
  "feature-aitag": "引導，而不是資訊轟炸。",
  "feature-newsh": "易讀新聞",
  "feature-newsp": "透過 LLM 執行抽取 → 簡化 → 重寫，呈現認知友善內容。",
  "feature-newstag": "理解更多，參與更多。",
  "feature-tasksh": "每日任務",
  "feature-tasksp": "以三項簡單日常任務練習資訊識讀與生活技能。",
  "feature-taskstag": "以小步驟走向自主。",
  "feature-safetyh": "風險柵欄",
  "feature-safetyp": "對可疑訊息與高風險行為提供解釋、提醒及適當協助。",
  "feature-safetytag": "透過理解建立安全。",
  "solution_intro": "四項核心功能相互配合，讓數位資訊更容易理解，並提供適當的安全支持。",
  "caregiver_h": "照護者端協作體驗",
  "caregiver_p": "透過必要的風險通知與活動摘要，讓照護者能在適當時機提供協助，而非全程監控。",
  "solution_title": "產品解決方案",
  "prototype_intro": "概念原型以 Alan 使用 Safe Friend 的第三天為情境，當時他仍處於需要較多支持的使用設定。以下四個畫面展示預期流程。",
  "prototype_note": "本原型用於展示預期體驗；產品易用性及安全效能仍需要與目標使用者和照護者進一步驗證。",
  "prototype_title": "產品原型",
  "award_year": "2025 · 第一名",
  "award_title": "永續智慧創新黑客松",
  "award_desc": "Safe Friend 以關注唐氏症成年人數位參與障礙與支持需求的產品概念獲得肯定。",
  "out_delivered": "完成的專案成果",
  "outd0h": "研究導向的產品方向",
  "outd0p": "訪談與測試結果形成兩個人物誌及產品優先方向。",
  "outd1h": "雙端協作概念",
  "outd1p": "以自主與安全為核心，連結使用者端及照護者端。",
  "outd2h": "概念原型",
  "outd2p": "以使用情境展示學習、協助及風險提醒功能。",
  "out_potential": "預期影響",
  "outi0h": "更高的自主性",
  "outi0p": "協助使用者提升資訊理解與數位使用信心。",
  "outi1h": "可持續的照護支持",
  "outi1p": "透過適時提醒降低不必要的監督負擔。",
  "outi2h": "更廣泛的數位參與",
  "outi2p": "探索可延伸至其他認知無障礙需求的模式。",
  "out_next": "下一步",
  "out_nextp": "後續可與唐氏症成年人及照護者共同評估資訊理解、任務完成率、易用性及安全提醒的清晰度。目前這些屬於預期效果，尚非經量化驗證的產品成效。",
  "outcomes_title": "成果與影響",
  "reflection_h": "重新思考數位無障礙",
  "reflection_p1": "Safe Friend 從資訊可及性的問題出發，逐漸延伸成對自主性、安全與社會參與的探索。",
  "reflection_p2": "最重要的學習是：保護使用者與賦予能力不應被視為兩個互斥的目標。全面限制陌生互動也許能避免即時風險，卻可能剝奪練習判斷的機會。",
  "reflection_p3": "作為團隊中負責數位產品管理與設計的成員，這個專案讓我更理解如何從真實使用經驗出發，在產品決策中同時兼顧使用者與照護者的需求。",
  "reflection_quote": "無障礙不只是讓科技更容易使用，更是讓每個人有更多理解資訊、參與社會與自主選擇的機會。",
  "reflection_title": "反思與學習",
  "back_end": "← 返回競賽成果",
  "top": "回到頂部 ↑",
  "footnote": "以同理、好奇心與無障礙承諾設計。",

  "live_label": "互動原型",
  "live_h": "親手試試原型",
  "live_p": "跟著 Alan 使用 Safe Friend 的第三天：從每日任務、易讀新聞，到遇到可疑訊息時詢問小希，以及媽媽如何收到事件摘要。原型介面為繁體中文。",
  "live_s1": "首頁與每日任務",
  "live_s2": "易讀新聞",
  "live_s3": "詢問小希",
  "live_s4": "風險柵欄",
  "live_s5": "照護者端",
  "live_hint": "手機畫面中的任務、收藏、事件狀態與陪伴程度都可以點擊操作。",
  "live_open": "在新分頁開啟 ↗",

  "flow_label": "核心流程 · 風險柵欄",
  "flow_h": "當陌生訊息出現時",
  "flow_p": "從「事前禁止、事後檢查」，改為「即時提醒、引導處理」。Alan 學會自己判斷，媽媽也不必一直盯著手機。",
  "flow_pr_label": "設計原則",
  "flow_pr1h": "一個畫面，一件事",
  "flow_pr1p": "單一路徑、大按鈕，減少選擇負擔。",
  "flow_pr2h": "短句加圖示",
  "flow_pr2p": "逐句拆分、具象表達，也能用聽的。",
  "flow_pr3h": "給摘要，不給監看",
  "flow_pr3p": "陪伴者只看到事件摘要，保護 Alan 的隱私。",
  "flow_step": "步驟",
  "flow_s1": "Alan 先問小希",
  "flow_s2": "風險柵欄先擋下",
  "flow_s3": "媽媽收到事件摘要"
} };
  const texts = [...document.querySelectorAll('[data-i18n]')];
  const english = new Map(texts.map(el => [el, el.textContent]));
  const langButtons = [...document.querySelectorAll('[data-language]')];
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');

  function changeLanguage(language) {
    const lang = language === 'zh' ? 'zh' : 'en';
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
    texts.forEach(el => {
      const key = el.dataset.i18n;
      el.textContent = lang === 'zh' ? (translations.zh[key] ?? english.get(el)) : english.get(el);
    });
    langButtons.forEach(btn => {
      const active = btn.dataset.language === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    try { localStorage.setItem('preferredLanguage', lang); } catch (_) { /* privacy mode */ }
  }
  langButtons.forEach(btn => btn.addEventListener('click', () => changeLanguage(btn.dataset.language)));
  let initial = 'en';
  try { initial = localStorage.getItem('preferredLanguage') || 'en'; } catch (_) { /* privacy mode */ }
  changeLanguage(initial);

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  // Interactive prototype embed: screen buttons <-> iframe (added)
  const protoFrame = document.querySelector('#prototype-frame');
  const protoButtons = [...document.querySelectorAll('[data-proto-screen]')];
  if (protoFrame && protoButtons.length) {
    const protoBase = protoFrame.getAttribute('src').split('#')[0];
    const markActive = key => protoButtons.forEach(btn => {
      const active = btn.dataset.protoScreen === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    protoButtons.forEach(btn => btn.addEventListener('click', () => {
      protoFrame.src = protoBase + '#' + btn.dataset.protoScreen;
      markActive(btn.dataset.protoScreen);
    }));
    window.addEventListener('message', e => {
      if (e.source === protoFrame.contentWindow && e.data && e.data.source === 'safefriend-prototype') markActive(e.data.screen);
    });
  }

  // Optional project cover: appears only when images/cover.png exists.
  const optionalCover = document.querySelector('#optional-cover');
  const coverImg = optionalCover?.querySelector('img');
  if (coverImg) {
    const revealCover = () => optionalCover.hidden = false;
    if (coverImg.complete && coverImg.naturalWidth > 0) revealCover();
    else coverImg.addEventListener('load', revealCover, {once: true});
  }
})();
