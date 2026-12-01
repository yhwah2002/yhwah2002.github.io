/* Peach Aviation booking redesign — refined interactive prototype.
   Screens: #search #flights #passenger #seats #review #payment #done
   Course concept for a portfolio; not affiliated with Peach Aviation. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = n => "TWD " + Math.round(n).toLocaleString("en-US");
  const params = new URLSearchParams(location.search);

  /* ---------- fit 390×844 into the frame ---------- */
  const stage = $("#stage");
  function fit() {
    const s = Math.min(innerWidth / 390, innerHeight / 844);
    stage.style.transform = `translate(${(innerWidth - 390 * s) / 2}px,0) scale(${s})`;
  }
  addEventListener("resize", fit); fit();

  /* ---------- toast ---------- */
  const toastEl = $("[data-toast]"); let tt;
  function toast(m) { toastEl.textContent = m; toastEl.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove("show"), 2200); }

  /* ---------- data ---------- */
  const AIRPORTS = { TPE: "臺北", NRT: "東京", KIX: "大阪", OKA: "沖繩", FUK: "福岡" };
  const AIRPORT_FULL = { TPE: "臺北（桃園）", NRT: "東京（成田）", KIX: "大阪（關西）", OKA: "沖繩（那霸）", FUK: "福岡" };
  const FARES = [{ key: "min", name: "Minimum" }, { key: "std", name: "Standard" }, { key: "plus", name: "Standard +" }];
  const SLOTS = [["07:10", "11:35", 620], ["10:40", "15:05", 622], ["16:35", "20:00", 625], ["21:30", "01:55", 627]];
  const WD = ["日", "一", "二", "三", "四", "五", "六"];
  const dayPrice = d => 3900 + ((d.getDate() * 37 + d.getMonth() * 11) % 7) * 100;

  const S = {
    trip: "round", from: null, to: null, out: null, ret: null,
    pax: { adult: 1, child: 0, infant: 0 },
    history: [["TPE", "NRT"], ["NRT", "OKA"]],
    leg: "out", sel: { out: null, ret: null }, open: null,
    people: [], booker: 0,
    sleg: "out", paxIdx: 0, seats: { out: {}, ret: {} },
    bags: { out: { n: 0, special: 0, prio: false }, ret: { n: 0, special: 0, prio: false } },
    method: "card", points: false, pts: 500, hold: false
  };

  /* ---------- routing ---------- */
  const screens = $$("[data-screen]"), keys = screens.map(s => s.dataset.screen);
  const needs = { flights: ["search"], passenger: ["search", "flights"], seats: ["search", "flights"], review: ["search", "flights"], payment: ["search", "flights"], done: ["search", "flights"] };
  function show(key) {
    if (!keys.includes(key)) key = "search";
    ensure(key);
    closeSheet();
    screens.forEach(s => { s.hidden = s.dataset.screen !== key; });
    const r = renders[key]; if (r) r();
    const body = $(`[data-screen="${key}"] .body`); if (body) body.scrollTop = 0;
    try { parent.postMessage({ source: "peach-prototype", screen: key }, "*"); } catch (_) { /* standalone */ }
  }
  function go(key) { if (location.hash.slice(1) === key) show(key); else location.hash = key; }
  addEventListener("hashchange", () => show(location.hash.slice(1)));
  document.addEventListener("click", e => { const t = e.target.closest("[data-go]"); if (t) go(t.dataset.go); });

  /* demo data so any screen can be opened directly (portfolio tabs) */
  function ensure(key) {
    const n = needs[key] || [];
    if (n.includes("search") && !(S.from && S.to && S.out && (S.trip !== "round" || S.ret))) {
      S.trip = "round"; S.from = "TPE"; S.to = "NRT"; S.out = new Date(2025, 4, 6); S.ret = new Date(2025, 4, 16);
    }
    if (n.includes("flights") && !(S.sel.out && (S.trip !== "round" || S.sel.ret))) {
      S.sel.out = makeSel("out", 2, "std"); if (S.trip === "round") S.sel.ret = makeSel("ret", 2, "std");
    }
    syncPeople();
  }

  /* ---------- 01 search ---------- */
  function renderSearch() {
    $$("[data-trip-type]").forEach(b => b.classList.toggle("on", b.dataset.tripType === S.trip));
    $("[data-ret-field]").hidden = S.trip !== "round";
    const setV = (sel, val) => { const el = $(sel); el.textContent = val || "選擇"; el.classList.toggle("empty", !val); };
    setV("[data-from-v]", S.from && `${AIRPORTS[S.from]} ${S.from}`);
    setV("[data-to-v]", S.to && `${AIRPORTS[S.to]} ${S.to}`);
    setV("[data-out-v]", S.out && dLabel(S.out));
    setV("[data-ret-v]", S.ret && dLabel(S.ret));
    const p = S.pax; $("[data-pax-v]").textContent = [`成人 ${p.adult}`, p.child && `兒童 ${p.child}`, p.infant && `嬰幼兒 ${p.infant}`].filter(Boolean).join("・");
    $("[data-history]").innerHTML = S.history.map((h, i) => `<button class="chip" type="button" data-hist="${i}">${esc(AIRPORTS[h[0]])}－${esc(AIRPORTS[h[1]])}</button>`).join("");
    $$(".field.err").forEach(f => f.classList.remove("err"));
    $("[data-search-hint]").textContent = "";
  }
  const dLabel = d => `${d.getMonth() + 1}/${d.getDate()}（${WD[d.getDay()]}）`;
  $("[data-trip]").addEventListener("click", e => {
    const b = e.target.closest("[data-trip-type]"); if (!b) return;
    if (b.dataset.tripType === "multi") { toast("多航點：本原型示範來回與單程"); return; }
    S.trip = b.dataset.tripType; if (S.trip === "one") S.ret = null; renderSearch();
  });
  $("[data-history]").addEventListener("click", e => { const b = e.target.closest("[data-hist]"); if (!b) return; [S.from, S.to] = S.history[+b.dataset.hist]; renderSearch(); toast("已帶入歷史搜尋"); });
  $("[data-clear-history]").addEventListener("click", () => { S.history = []; renderSearch(); toast("已清除歷史搜尋紀錄"); });
  $("[data-use-location]").addEventListener("click", e => { e.stopPropagation(); S.from = "TPE"; if (S.to === "TPE") S.to = null; renderSearch(); toast("已帶入最近的機場：臺北（桃園）"); });
  $("[data-swap]").addEventListener("click", () => { [S.from, S.to] = [S.to, S.from]; renderSearch(); });
  $$("[data-open]").forEach(b => b.addEventListener("click", () => openPicker(b.dataset.open)));
  $("[data-search]").addEventListener("click", () => {
    const miss = [];
    if (!S.from) miss.push(["出發地", "[data-open=from]"]);
    if (!S.to) miss.push(["目的地", "[data-open=to]"]);
    if (!S.out) miss.push(["去程日期", "[data-open=date-out]"]);
    if (S.trip === "round" && !S.ret) miss.push(["回程日期", "[data-open=date-ret]"]);
    $$(".field.err").forEach(f => f.classList.remove("err"));
    if (miss.length) {
      miss.forEach(([, s]) => { const el = $(s); (el.closest(".field") || el).classList.add("err"); });
      $("[data-search-hint]").textContent = "請選擇：" + miss.map(m => m[0]).join("、");
      return;
    }
    const k = S.from + S.to;
    S.history = [[S.from, S.to], ...S.history.filter(h => h[0] + h[1] !== k)].slice(0, 3);
    S.sel = { out: null, ret: null }; S.leg = "out"; S.open = null; S.seats = { out: {}, ret: {} };
    go("flights");
  });

  /* ---------- sheets ---------- */
  const sheet = $("[data-sheet]"), scrim = $("[data-scrim]"), sBody = $("[data-sheet-body]");
  let calMonth = new Date(2025, 4, 1), calFor = "out";
  function openSheet(title, html) { $("[data-sheet-title]").textContent = title; sBody.innerHTML = html; scrim.classList.add("show"); sheet.classList.add("show"); const f = sBody.querySelector("button"); if (f) f.focus(); }
  function closeSheet() { sheet.classList.remove("show"); scrim.classList.remove("show"); }
  scrim.addEventListener("click", closeSheet);
  $("[data-close-sheet]").addEventListener("click", closeSheet);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });
  function openPicker(kind) {
    if (kind === "from" || kind === "to") {
      openSheet(kind === "from" ? "選擇出發地" : "選擇目的地", `<div class="airports">${Object.keys(AIRPORTS).filter(c => c !== (kind === "from" ? S.to : S.from)).map(c => `<button class="airport" type="button" data-ap="${c}" data-kind="${kind}"><span>${esc(AIRPORT_FULL[c])}</span><small>${c}</small></button>`).join("")}</div>`);
    } else if (kind === "date-out" || kind === "date-ret") {
      calFor = kind === "date-out" ? "out" : "ret";
      if (calFor === "ret" && !S.out) { toast("請先選擇去程日期"); calFor = "out"; }
      const base = (calFor === "ret" ? S.ret || S.out : S.out) || new Date(2025, 4, 1);
      calMonth = new Date(base.getFullYear(), base.getMonth(), 1);
      openSheet(calFor === "out" ? "去程日期" : "回程日期", ""); renderCal();
    } else if (kind === "pax") {
      openSheet("旅客人數", ""); renderPaxSheet();
    }
  }
  sBody.addEventListener("click", e => {
    const ap = e.target.closest("[data-ap]");
    if (ap) { S[ap.dataset.kind] = ap.dataset.ap; closeSheet(); renderSearch(); return; }
    const nav = e.target.closest("[data-cal-nav]");
    if (nav) { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + +nav.dataset.calNav, 1); renderCal(); return; }
    const day = e.target.closest("[data-day]");
    if (day) {
      const d = new Date(+day.dataset.day);
      if (calFor === "out") { S.out = d; if (S.ret && S.ret < d) S.ret = null; if (S.trip === "round" && !S.ret) { calFor = "ret"; $("[data-sheet-title]").textContent = "回程日期"; renderCal(); renderSearch(); return; } }
      else S.ret = d;
      closeSheet(); renderSearch(); return;
    }
    const st = e.target.closest("[data-step]");
    if (st) {
      const [k, d] = st.dataset.step.split(":"); const p = S.pax;
      p[k] = Math.max(k === "adult" ? 1 : 0, Math.min(k === "infant" ? p.adult : 4, p[k] + +d));
      if (p.infant > p.adult) p.infant = p.adult;
      renderPaxSheet(); renderSearch(); return;
    }
    if (e.target.closest("[data-pax-done]")) closeSheet();
  });
  function renderCal() {
    const y = calMonth.getFullYear(), m = calMonth.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    const min = calFor === "ret" && S.out ? S.out : new Date(2025, 4, 1);
    let cells = WD.map(w => `<span class="dow">${w}</span>`).join("") + "<span></span>".repeat(first);
    for (let d = 1; d <= days; d++) {
      const dt = new Date(y, m, d), t = dt.getTime(), price = dayPrice(dt);
      const sel = (S.out && t === S.out.getTime()) || (S.ret && t === S.ret.getTime());
      const inR = S.out && S.ret && t > S.out.getTime() && t < S.ret.getTime();
      cells += `<button class="day${sel ? " sel" : ""}${inR ? " in" : ""}" type="button" data-day="${t}" ${dt < min ? "disabled" : ""} aria-label="${m + 1}月${d}日 TWD ${price}"><b>${d}</b><small class="${price <= 4000 ? "low" : ""}">${(price / 1000).toFixed(1)}k</small></button>`;
    }
    sBody.innerHTML = `<div class="cal-head"><button type="button" data-cal-nav="-1" aria-label="上個月" ${y === 2025 && m <= 4 ? "disabled" : ""}>‹</button><span>${y} / ${String(m + 1).padStart(2, "0")}</span><button type="button" data-cal-nav="1" aria-label="下個月">›</button></div><div class="cal">${cells}</div><p class="hint">紫色為較低票價（單程起價）</p>`;
  }
  function renderPaxSheet() {
    const p = S.pax, row = (k, t, s, min, max) => `<div class="counter"><div><b>${t}</b><small>${s}</small></div><div class="stepper"><button type="button" data-step="${k}:-1" ${p[k] <= min ? "disabled" : ""} aria-label="減少${t}">−</button><span>${p[k]}</span><button type="button" data-step="${k}:1" ${p[k] >= max ? "disabled" : ""} aria-label="增加${t}">+</button></div></div>`;
    sBody.innerHTML = row("adult", "成人", "12 歲以上", 1, 4) + row("child", "孩童", "2–11 歲", 0, 4) + row("infant", "嬰幼兒", "0–23 個月（不佔位）", 0, p.adult) + `<button class="btn" type="button" data-pax-done style="margin-top:16px">完成</button>`;
  }

  /* ---------- 02 flights ---------- */
  const seatsCount = () => S.pax.adult + S.pax.child;
  function legInfo(leg) { return leg === "out" ? { a: S.from, b: S.to, d: S.out } : { a: S.to, b: S.from, d: S.ret }; }
  function flightsFor(leg) {
    const { d } = legInfo(leg), off = (dayPrice(d) - 3900) / 2;
    return SLOTS.map((s, i) => { const min = 1400 + i * 300 + off; return { i, dep: s[0], arr: s[1], no: "MM" + (s[2] + (leg === "ret" ? 1 : 0)), next: i === 3, price: { min, std: min + 200, plus: min + 900 } }; });
  }
  function makeSel(leg, i, fare) { const f = flightsFor(leg)[i]; return { i, fare, price: f.price[fare], dep: f.dep, arr: f.arr, no: f.no, next: f.next }; }
  function renderFlights() {
    const L = legInfo(S.leg);
    const route = (a, b) => `<div><b>${esc(AIRPORTS[a])}</b><small>${a}</small></div><span class="swap-dot"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 9h14l-3-3M20 15H6l3 3"/></svg></span><div><b>${esc(AIRPORTS[b])}</b><small>${b}</small></div>`;
    $("[data-route]").innerHTML = route(L.a, L.b);
    $("[data-dates-line]").textContent = S.trip === "round" ? `${S.out.getMonth() + 1}/${S.out.getDate()} – ${S.ret.getMonth() + 1}/${S.ret.getDate()}　${seatsCount()} 位旅客` : `${dLabel(S.out)}　單程　${seatsCount()} 位旅客`;
    const strip = []; for (let k = -2; k <= 2; k++) { const d = new Date(L.d); d.setDate(d.getDate() + k); strip.push(d); }
    $("[data-datestrip]").innerHTML = strip.map(d => `<button type="button" class="${d.getTime() === L.d.getTime() ? "on" : ""}" data-strip="${d.getTime()}"><small>${d.getMonth() + 1}/${d.getDate()} 週${WD[d.getDay()]}</small><b>${(dayPrice(d) / 1000).toFixed(1)}k</b></button>`).join("");
    const tabs = $("[data-leg-tabs]"); tabs.hidden = S.trip !== "round";
    $$("[data-leg]").forEach(b => b.classList.toggle("on", b.dataset.leg === S.leg));
    $("[data-leg-out-st]").textContent = S.sel.out ? `${S.sel.out.dep} ✓` : "未選";
    $("[data-leg-ret-st]").textContent = S.sel.ret ? `${S.sel.ret.dep} ✓` : "未選";
    const chosen = S.sel[S.leg];
    $("[data-flight-list]").innerHTML = flightsFor(S.leg).map(f => {
      const isC = chosen && chosen.i === f.i, open = S.open === f.i;
      const detail = open ? `<div class="f-detail"><span class="row-h">託運行李</span><span class="row-h">座位</span><span class="row-h">免費取消</span>
        ${FARES.map(fa => `<div><span class="${fa.key === "min" ? "no" : "ok"}">${fa.key === "min" ? "需加購" : "1 件"}</span></div>`).join("")}
        </div><div class="f-detail" style="border-top:0;padding-top:0">${FARES.map(fa => `<div style="font-size:12px"><span class="${fa.key === "plus" ? "ok" : "no"}">${fa.key === "min" ? "付費選位" : fa.key === "std" ? "標準座位" : "任選座位"}</span><br><span class="${fa.key === "plus" ? "ok" : "no"}">${fa.key === "plus" ? "可取消" : "不可取消"}</span><br><button class="f-pick${isC && chosen.fare === fa.key ? " on" : ""}" type="button" data-pick="${f.i}:${fa.key}">${isC && chosen.fare === fa.key ? "已選擇" : "選擇"}</button></div>`).join("")}</div>` : "";
      return `<div class="flight${isC ? " chosen" : ""}"><button class="f-top" type="button" data-open-flight="${f.i}" aria-expanded="${open}">
        <div class="f-meta"><span>${S.leg === "out" ? "去程" : "回程"} · ${esc(f.no)}</span><span>${isC ? "已選 " + esc(FARES.find(x => x.key === chosen.fare).name) : open ? "收合" : "點選查看票種"}</span></div>
        <div class="f-times"><b>${f.dep}</b><div class="f-line"><span>3h 25m · 直飛</span></div><b>${f.arr}${f.next ? "<small style='font-size:11px'>+1</small>" : ""}</b></div>
        <div class="fares">${FARES.map(fa => `<div class="fare ${fa.key}"><small>${fa.name}</small><b>${f.price[fa.key].toLocaleString("en-US")}</b></div>`).join("")}</div></button>${detail}</div>`;
    }).join("");
    const done = S.sel.out && (S.trip !== "round" || S.sel.ret);
    $("[data-next-flights]").disabled = !done;
    $("[data-total-fl]").textContent = fmt(totals().fares);
  }
  $("[data-leg-tabs]").addEventListener("click", e => { const b = e.target.closest("[data-leg]"); if (!b) return; S.leg = b.dataset.leg; S.open = null; renderFlights(); });
  $("[data-datestrip]").addEventListener("click", e => {
    const b = e.target.closest("[data-strip]"); if (!b) return; const d = new Date(+b.dataset.strip);
    if (S.leg === "out") { if (S.trip === "round" && d >= S.ret) { toast("去程需早於回程日期"); return; } S.out = d; } else { if (d <= S.out) { toast("回程需晚於去程日期"); return; } S.ret = d; }
    S.sel[S.leg] = null; S.open = null; renderFlights();
  });
  $("[data-flight-list]").addEventListener("click", e => {
    const p = e.target.closest("[data-pick]");
    if (p) {
      const [i, fare] = p.dataset.pick.split(":"); S.sel[S.leg] = makeSel(S.leg, +i, fare); S.open = null;
      if (S.leg === "out" && S.trip === "round" && !S.sel.ret) { renderFlights(); toast("已選擇去程，接著選回程"); setTimeout(() => { S.leg = "ret"; renderFlights(); $("[data-screen=flights] .body").scrollTop = 0; }, 450); return; }
      renderFlights(); return;
    }
    const o = e.target.closest("[data-open-flight]"); if (o) { S.open = S.open === +o.dataset.openFlight ? null : +o.dataset.openFlight; renderFlights(); }
  });
  $("[data-next-flights]").addEventListener("click", () => go("passenger"));

  /* ---------- 03 passenger ---------- */
  function syncPeople() {
    const want = []; for (let i = 0; i < S.pax.adult; i++) want.push("成人"); for (let i = 0; i < S.pax.child; i++) want.push("兒童");
    S.people = want.map((type, i) => S.people[i] && S.people[i].type === type ? S.people[i] : (i === 0
      ? { type, open: true, g: "m", first: "Shuan", last: "Lu", birth: "1996-08-12", pass: "312345678", nat: "臺灣", exp: "2031-03-01" }
      : { type, open: false, g: "f", first: "", last: "", birth: "", pass: "", nat: "臺灣", exp: "" }));
    if (S.booker >= S.people.length) S.booker = 0;
  }
  const complete = p => p.first && p.last && p.birth && p.pass;
  const pName = (p, i) => (p.first || p.last) ? `${p.first} ${p.last}`.trim() : `${p.type}旅客 ${i + 1}`;
  function renderPassenger() {
    syncPeople();
    $("[data-pax-forms]").innerHTML = S.people.map((p, i) => `<div class="acc"><button class="acc-h" type="button" data-acc="${i}" aria-expanded="${p.open}"><span>${esc(p.type)}旅客 ${i + 1}${p.first ? "：" + esc(pName(p, i)) : ""}</span><span class="st ${complete(p) ? "ok" : "todo"}">${complete(p) ? "已完成" : "待填寫"}</span></button>
      ${p.open ? `<div class="acc-b"><div class="radios" role="radiogroup" aria-label="性別"><label><input type="radio" name="g${i}" value="m" data-f="${i}:g" ${p.g === "m" ? "checked" : ""}>男性</label><label><input type="radio" name="g${i}" value="f" data-f="${i}:g" ${p.g === "f" ? "checked" : ""}>女性</label></div>
      <div class="row2"><label class="sr" for="fn${i}">名字</label><input class="input" id="fn${i}" placeholder="名字 / First name" value="${esc(p.first)}" data-f="${i}:first"><label class="sr" for="ln${i}">姓氏</label><input class="input" id="ln${i}" placeholder="姓氏 / Last name" value="${esc(p.last)}" data-f="${i}:last"></div>
      <label class="lbl" for="bd${i}">生日</label><input class="input" id="bd${i}" type="date" value="${esc(p.birth)}" data-f="${i}:birth">
      <label class="sr" for="pp${i}">護照號碼</label><input class="input" id="pp${i}" placeholder="護照號碼" value="${esc(p.pass)}" data-f="${i}:pass">
      <div class="row2"><label class="sr" for="nt${i}">國籍</label><select class="input" id="nt${i}" data-f="${i}:nat">${["臺灣", "日本", "香港", "其他"].map(n => `<option ${n === p.nat ? "selected" : ""}>${n}</option>`).join("")}</select><label class="sr" for="ex${i}">護照到期日</label><input class="input" id="ex${i}" type="date" value="${esc(p.exp)}" data-f="${i}:exp" title="護照到期日"></div></div>` : ""}</div>`).join("");
    $("[data-booker]").innerHTML = S.people.map((p, i) => `<option value="${i}" ${i === S.booker ? "selected" : ""}>訂位人：${esc(pName(p, i))}</option>`).join("");
    updatePaxProgress();
  }
  function updatePaxProgress() { $("[data-pax-progress]").textContent = `旅客資料 ${S.people.filter(complete).length} / ${S.people.length} 完成`; $("[data-total-px]").textContent = fmt(totals().all); }
  $("[data-pax-forms]").addEventListener("click", e => { const h = e.target.closest("[data-acc]"); if (!h) return; const p = S.people[+h.dataset.acc]; p.open = !p.open; renderPassenger(); });
  $("[data-pax-forms]").addEventListener("input", e => {
    const f = e.target.closest("[data-f]"); if (!f) return; const [i, k] = f.dataset.f.split(":"); S.people[+i][k] = f.value.trim();
    const st = f.closest(".acc").querySelector(".st"); const ok = complete(S.people[+i]); st.textContent = ok ? "已完成" : "待填寫"; st.className = "st " + (ok ? "ok" : "todo"); updatePaxProgress();
  });
  $("[data-pax-forms]").addEventListener("change", e => { if (e.target.matches("[data-f$=':first'],[data-f$=':last']")) $("[data-booker]").innerHTML = S.people.map((p, i) => `<option value="${i}" ${i === S.booker ? "selected" : ""}>訂位人：${esc(pName(p, i))}</option>`).join(""); });
  $("[data-booker]").addEventListener("change", e => { S.booker = +e.target.value; });
  $("[data-next-pax]").addEventListener("click", () => {
    const bad = S.people.findIndex(p => !complete(p));
    if (bad >= 0) { S.people.forEach((p, i) => { p.open = i === bad; }); renderPassenger(); toast(`請完成${S.people[bad].type}旅客 ${bad + 1} 的資料`); return; }
    if (!/\S+@\S+\.\S+/.test($("#email").value)) { $("#email").focus(); toast("請輸入有效的電子郵件"); return; }
    go("seats");
  });

  /* ---------- 04 seats & bags ---------- */
  const COLS = ["A", "B", "C", "", "D", "E"];
  const TAKEN = { out: ["1B", "1C", "2A", "3D", "3E", "4B", "5C", "5E", "6A", "7D", "8B", "9C"], ret: ["1A", "2C", "2D", "3B", "4E", "5A", "6C", "7B", "7E", "8D", "9A"] };
  const seatType = r => r <= 2 ? 1 : r <= 5 ? 2 : r <= 7 ? 3 : 4;
  const SEAT_PRICE = { 1: 400, 2: 300, 3: 200, 4: 100 };
  function renderSeats() {
    syncPeople();
    const L = legInfo(S.sleg);
    $("[data-route-seat]").innerHTML = `<div><b>${esc(AIRPORTS[L.a])}</b><small>${L.a}</small></div><span class="swap-dot"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span><div><b>${esc(AIRPORTS[L.b])}</b><small>${L.b}</small></div>`;
    const multi = S.people.length > 1;
    $("[data-pax-pill]").innerHTML = `${multi ? `<button class="x" type="button" data-pax-nav="-1" aria-label="上一位旅客" style="width:28px;height:28px">‹</button>` : ""}<span>${esc(pName(S.people[S.paxIdx], S.paxIdx))}</span>${multi ? `<button class="x" type="button" data-pax-nav="1" aria-label="下一位旅客" style="width:28px;height:28px">›</button>` : ""}`;
    $("[data-seat-leg]").hidden = S.trip !== "round";
    $$("[data-sleg]").forEach(b => b.classList.toggle("on", b.dataset.sleg === S.sleg));
    const legDone = leg => S.people.every((_, i) => S.seats[leg][i]);
    $("[data-s-out]").textContent = legDone("out") ? "✓" : "未選"; $("[data-s-ret]").textContent = legDone("ret") ? "✓" : "未選";
    const mine = S.seats[S.sleg][S.paxIdx];
    const others = Object.entries(S.seats[S.sleg]).filter(([i]) => +i !== S.paxIdx).map(([, v]) => v.id);
    let html = `<span></span>${COLS.map(c => `<span class="col-h">${c}</span>`).join("")}`;
    for (let r = 1; r <= 9; r++) {
      html += `<span class="rn">${r}</span>`;
      COLS.forEach(c => {
        if (!c) { html += "<span></span>"; return; }
        const id = r + c, taken = TAKEN[S.sleg].includes(id) || others.includes(id), isMine = mine && mine.id === id;
        html += `<button class="seat t${seatType(r)}${taken ? " taken" : ""}${isMine ? " mine" : ""}" type="button" data-seat="${id}" ${taken ? "disabled" : ""} aria-label="${id} ${taken ? "已售出" : "TWD " + SEAT_PRICE[seatType(r)]}" aria-pressed="${!!isMine}">${id}</button>`;
      });
    }
    $("[data-seatmap]").innerHTML = html;
    $("[data-seat-note]").innerHTML = mine ? `已選 <b>${mine.id}</b> · TWD ${mine.price}　再點一次可取消` : "點選座位即可選位；未選座位將於報到時分配";
    const bg = S.bags[S.sleg];
    $("[data-bag-leg]").textContent = "· " + (S.sleg === "out" ? "去程" : "回程");
    $("[data-bag-n]").textContent = bg.n;
    $("[data-bag='-1']").disabled = bg.n <= 0; $("[data-bag='1']").disabled = bg.n >= 3 * seatsCount();
    $("[data-special]").value = String(bg.special); $("[data-prio]").checked = bg.prio;
    $("[data-total-st]").textContent = fmt(totals().all);
  }
  $("[data-seat-leg]").addEventListener("click", e => { const b = e.target.closest("[data-sleg]"); if (!b) return; S.sleg = b.dataset.sleg; renderSeats(); });
  $("[data-pax-pill]").addEventListener("click", e => { const b = e.target.closest("[data-pax-nav]"); if (!b) return; S.paxIdx = (S.paxIdx + +b.dataset.paxNav + S.people.length) % S.people.length; renderSeats(); });
  $("[data-seatmap]").addEventListener("click", e => {
    const b = e.target.closest("[data-seat]"); if (!b || b.disabled) return; const id = b.dataset.seat, cur = S.seats[S.sleg][S.paxIdx];
    if (cur && cur.id === id) { delete S.seats[S.sleg][S.paxIdx]; renderSeats(); return; }
    S.seats[S.sleg][S.paxIdx] = { id, price: SEAT_PRICE[seatType(parseInt(id, 10))] };
    if (S.paxIdx < S.people.length - 1) { S.paxIdx++; toast(`已選 ${id}，接著幫下一位旅客選位`); }
    else toast(`已選 ${id}`);
    renderSeats();
  });
  $$("[data-bag]").forEach(b => b.addEventListener("click", () => { const bg = S.bags[S.sleg]; bg.n = Math.max(0, bg.n + +b.dataset.bag); renderSeats(); }));
  $("[data-special]").addEventListener("change", e => { S.bags[S.sleg].special = +e.target.value; renderSeats(); });
  $("[data-prio]").addEventListener("change", e => { S.bags[S.sleg].prio = e.target.checked; renderSeats(); });
  $("[data-next-seats]").addEventListener("click", () => {
    if (S.trip === "round" && S.sleg === "out" && !Object.keys(S.seats.ret).length) { S.sleg = "ret"; S.paxIdx = 0; renderSeats(); $("[data-screen=seats] .body").scrollTop = 0; toast("去程完成，接著選回程座位與行李"); return; }
    go("review");
  });

  /* ---------- totals ---------- */
  function totals() {
    const n = seatsCount(), legs = S.trip === "round" ? ["out", "ret"] : ["out"];
    let fares = 0, seats = 0, bags = 0; const per = {};
    legs.forEach(l => {
      const f = S.sel[l] ? S.sel[l].price * n : 0;
      const s = Object.values(S.seats[l]).reduce((a, v) => a + v.price, 0);
      const bg = S.bags[l], b = bg.n * 200 + bg.special + (bg.prio ? 200 : 0);
      per[l] = f + s + b; fares += f; seats += s; bags += b;
    });
    const tax = S.sel.out ? 459 * n : 0;
    return { fares, seats, bags, tax, per, all: fares + seats + bags + tax };
  }

  /* ---------- 05 review ---------- */
  function renderReview() {
    syncPeople();
    const b = S.people[S.booker], t = totals();
    $("[data-review-booker]").innerHTML = `<span>姓名</span><b>${esc(pName(b, S.booker))}</b><span>性別</span><b>${b.g === "m" ? "男性" : "女性"}</b><span>電子郵件</span><b>${esc($("#email").value)}</b><span>電話</span><b>${esc($("#cc").value + " " + $("#tel").value)}</b><span>國籍</span><b>${esc(b.nat)}</b>`;
    const legs = S.trip === "round" ? ["out", "ret"] : ["out"];
    $("[data-review-legs]").innerHTML = legs.map(l => {
      const L = legInfo(l), s = S.sel[l], seats = S.people.map((_, i) => S.seats[l][i] ? S.seats[l][i].id : "報到時分配").join("、"), bg = S.bags[l];
      return `<div class="leg-card"><div class="lc-top"><div><small>${s.dep}</small><b>${L.a}</b><small>${esc(AIRPORT_FULL[L.a])}</small></div><div class="lc-mid">${l === "out" ? "去程" : "回程"} · ${L.d.getFullYear()}/${L.d.getMonth() + 1}/${L.d.getDate()}<br>${esc(s.no)}</div><div style="text-align:right"><small>${s.arr}</small><b>${L.b}</b><small>${esc(AIRPORT_FULL[L.b])}</small></div></div>
        <div class="lc-bot"><div>艙等　${esc(FARES.find(f => f.key === s.fare).name)}<br>座位　${esc(seats)}<br>行李　${bg.n} 件${bg.special ? "＋特殊行李" : ""}${bg.prio ? "＋優先" : ""}</div><span>小計 <b>${fmt(t.per[l])}</b></span></div></div>`;
    }).join("");
    $("[data-breakdown]").textContent = `機票 ${fmt(t.fares)}・加購 ${fmt(t.seats + t.bags)}・稅費 ${fmt(t.tax)}`;
    $("[data-total-rv]").textContent = fmt(t.all);
  }

  /* ---------- 06 payment ---------- */
  const METHODS = [
    { k: "card", n: "信用卡", body: `<label class="sr" for="cn">卡號</label><input class="input" id="cn" inputmode="numeric" placeholder="0000 0000 0000 0000" value="4242 4242 4242 4242"><label class="sr" for="ch">持卡人姓名</label><input class="input" id="ch" placeholder="持卡人姓名" value="SHUAN LU"><div class="row2"><label class="sr" for="mm">月</label><input class="input" id="mm" placeholder="MM" value="08"><label class="sr" for="yy">年</label><input class="input" id="yy" placeholder="YY" value="28"><label class="sr" for="cvv">CVV</label><input class="input" id="cvv" placeholder="CVV" value="123"></div><span>示範資料，不會產生真實交易</span>` },
    { k: "store", n: "超商付款", body: "下一步會產生繳費代碼，請於 24 小時內至超商完成付款。" },
    { k: "bank", n: "銀行轉帳", body: "下一步會提供專屬轉帳帳號，請於 24 小時內完成轉帳。" },
    { k: "qr", n: "QR code 支付／銀聯卡", body: "下一步顯示付款 QR code，可用支援的錢包 App 掃描。" }
  ];
  function payTotal() { const t = totals().all; return Math.max(0, t - (S.points ? Math.min(+S.pts || 0, 1200, t) : 0)); }
  function renderPayment() {
    $("[data-methods]").innerHTML = METHODS.map(m => `<div class="method${S.method === m.k ? " on" : ""}"><button class="method-h" type="button" data-method="${m.k}" aria-expanded="${S.method === m.k}"><span class="rd"></span>${m.n}</button>${S.method === m.k ? `<div class="method-b">${m.body}</div>` : ""}</div>`).join("");
    $("[data-points]").checked = S.points; $("[data-points-box]").hidden = !S.points; $("#pts").value = S.pts; $("[data-hold]").checked = S.hold;
    updatePay();
  }
  function updatePay() {
    const p = payTotal();
    $("[data-pay-amount]").textContent = p.toLocaleString("en-US");
    $("[data-total-pay]").textContent = fmt(p);
    $("[data-pay]").textContent = S.hold ? "保留價位" : "付款";
    $("[data-pay-note]").textContent = S.points ? `已折抵 ${Math.min(+S.pts || 0, 1200)} 點` : S.hold ? "24 小時內完成付款" : "確認後付款";
  }
  $("[data-methods]").addEventListener("click", e => { const b = e.target.closest("[data-method]"); if (!b) return; S.method = b.dataset.method; renderPayment(); });
  $("[data-points]").addEventListener("change", e => { S.points = e.target.checked; $("[data-points-box]").hidden = !S.points; updatePay(); });
  $("#pts").addEventListener("input", e => { S.pts = Math.max(0, Math.min(1200, +e.target.value || 0)); updatePay(); });
  $("[data-pts-all]").addEventListener("click", () => { S.pts = 1200; $("#pts").value = 1200; updatePay(); });
  $("[data-hold]").addEventListener("change", e => { S.hold = e.target.checked; updatePay(); });
  $("[data-pay]").addEventListener("click", () => {
    if (S.method === "card" && !S.hold) {
      const cn = ($("#cn").value || "").replace(/\s/g, "");
      if (!/^\d{16}$/.test(cn)) { $("#cn").focus(); toast("請輸入 16 位數卡號"); return; }
      if (!$("#ch").value.trim() || !/^\d{3}$/.test($("#cvv").value)) { toast("請完成持卡人姓名與 CVV"); return; }
    }
    go("done");
  });

  /* ---------- 07 done ---------- */
  function renderDone() {
    syncPeople();
    const s = S.sel.out, L = legInfo("out"), seat = S.seats.out[0];
    $("[data-done-title]").textContent = S.hold ? "已為你保留價位 24 小時" : "付款手續已完成";
    $("[data-done-sub]").textContent = S.hold ? `請於 24 小時內完成付款（${fmt(payTotal())}）` : `電子機票已寄到 ${$("#email").value}`;
    $("[data-ticket]").innerHTML = `<div class="who">${esc(pName(S.people[0], 0))}${S.people.length > 1 ? ` 等 ${S.people.length} 人` : ""}</div>
      <div class="lc-top" style="display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:center"><div><small style="color:var(--muted);font-size:12px">${s.dep}</small><b style="display:block;font-size:22px">${L.a}</b><small style="color:var(--muted);font-size:12px">${esc(AIRPORT_FULL[L.a])}</small></div><div class="lc-mid">${esc(s.no)}</div><div style="text-align:right"><small style="color:var(--muted);font-size:12px">${s.arr}</small><b style="display:block;font-size:22px">${L.b}</b><small style="color:var(--muted);font-size:12px">${esc(AIRPORT_FULL[L.b])}</small></div></div>
      <div class="tk-row"><div>日期<b>${L.d.getFullYear()}/${L.d.getMonth() + 1}/${L.d.getDate()}</b></div><div>艙等<b>${esc(FARES.find(f => f.key === s.fare).name)}</b></div><div>座位<b>${seat ? seat.id : "報到分配"}</b></div></div>
      ${S.trip === "round" ? `<div class="tk-row" style="border-top:1px solid var(--line);padding-top:10px"><div>回程<b>${S.ret.getMonth() + 1}/${S.ret.getDate()} ${S.sel.ret.dep}</b></div><div>航班<b>${esc(S.sel.ret.no)}</b></div><div>座位<b>${S.seats.ret[0] ? S.seats.ret[0].id : "報到分配"}</b></div></div>` : ""}
      <div class="barcode"><i></i>PCH-${S.out.getMonth() + 1}${S.out.getDate()}-8Q4K2</div>`;
  }
  $("[data-download]").addEventListener("click", () => toast("示範原型：電子機票已加入下載"));
  $("[data-restart]").addEventListener("click", () => {
    Object.assign(S, { from: null, to: null, out: null, ret: null, trip: "round", leg: "out", sel: { out: null, ret: null }, open: null, sleg: "out", paxIdx: 0, seats: { out: {}, ret: {} }, bags: { out: { n: 0, special: 0, prio: false }, ret: { n: 0, special: 0, prio: false } }, method: "card", points: false, hold: false });
    go("search");
  });

  const renders = { search: renderSearch, flights: renderFlights, passenger: renderPassenger, seats: renderSeats, review: renderReview, payment: renderPayment, done: renderDone };

  /* ---------- screenshot / demo states ---------- */
  if (params.has("demo")) {
    ensure("done");
    if (params.get("demo") === "filled") { S.seats.out = { 0: { id: "4D", price: 300 } }; S.seats.ret = { 0: { id: "4D", price: 300 } }; S.bags.out.n = 1; S.bags.ret.n = 1; }
    if (params.get("demo") === "search") { S.from = "TPE"; S.to = "NRT"; S.out = new Date(2025, 4, 6); S.ret = new Date(2025, 4, 16); }
    if (params.has("open")) S.open = +params.get("open");
  }
  show(location.hash.slice(1));
})();
