/* Duolingo Senior — interactive prototype logic.
   Views: #learn #lesson #family #send (hash routing so the portfolio page can deep-link).
   Every button on screen does something; nothing is a dead end. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- toast ---------- */
  const toastBox = $("[data-toast-box]");
  let toastTimer;
  function toast(msg) {
    toastBox.textContent = msg;
    toastBox.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastBox.classList.remove("show"), 2400);
  }
  $$("[data-toast]").forEach(b => b.addEventListener("click", () => toast(b.dataset.toast)));

  /* ---------- routing ---------- */
  const views = $$("[data-view]");
  const keys = views.map(v => v.dataset.view);
  function show(key) {
    if (!keys.includes(key)) key = "learn";
    views.forEach(v => v.classList.toggle("on", v.dataset.view === key));
    $$(".nav-btn").forEach(b => b.classList.toggle("on", b.dataset.go === key));
    $("#main").scrollTop = 0;
    try { window.parent.postMessage({ source: "duolingo-senior-prototype", screen: key }, "*"); } catch (_) { /* standalone */ }
  }
  function go(key) {
    if (location.hash.slice(1) === key) show(key);
    else location.hash = key;
  }
  window.addEventListener("hashchange", () => show(location.hash.slice(1)));
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-go]");
    if (!t) return;
    if (t.dataset.go === "lesson" && t.closest(".view[data-view='lesson']") === null && lessonDone) resetLesson();
    go(t.dataset.go);
  });

  /* ---------- senior mode ---------- */
  const senior = $("#senior");
  const applySenior = () => {
    document.documentElement.classList.toggle("senior", senior.checked);
    senior.nextElementSibling.textContent = senior.checked ? "On" : "Off";
  };
  if (params.get("senior") === "0") senior.checked = false;
  senior.addEventListener("change", () => { applySenior(); toast(senior.checked ? "Senior Mode on: larger text, slower audio" : "Senior Mode off"); });
  applySenior();

  /* ---------- speech (falls back to a toast where audio is blocked) ---------- */
  function speak(text, rate) {
    try {
      if (!("speechSynthesis" in window)) throw new Error("no tts");
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = senior.checked ? Math.min(rate, 0.8) : rate;
      speechSynthesis.speak(u);
      toast(rate < 0.8 ? "Playing slowly…" : "Playing…");
    } catch (_) { toast("Audio isn't available in this browser"); }
  }
  $$("[data-speak]").forEach(b => b.addEventListener("click", () => speak(b.dataset.speak, parseFloat(b.dataset.rate) || 0.9)));

  /* ---------- family data ---------- */
  const family = [
    { name: "David", role: "Son", xp: 30, color: "#1CB0F6" },
    { name: "Fiona", role: "Daughter-in-law", xp: 28, color: "#CE82FF" },
    { name: "Mary", role: "Me", xp: 25, color: "#58CC02", me: true },
    { name: "Vivian", role: "Granddaughter", xp: 23, color: "#FF86D0" },
    { name: "Wendy", role: "Granddaughter", xp: 18, color: "#FF9600" },
    { name: "Chloe", role: "Daughter", xp: 5, color: "#2B70C9" }
  ];
  const medal = ["#FFC800", "#B8C4D0", "#D58C4A"];
  const avatar = (p, size) => `<span class="avatar" style="background:${p.color}${size ? `;width:${size}px;height:${size}px` : ""}">${esc(p.name[0])}</span>`;
  const bolt = '<svg width="14" height="14" viewBox="0 0 24 24" fill="#FFC800" aria-hidden="true" style="display:inline;vertical-align:-2px"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>';
  function renderBoards() {
    const sorted = [...family].sort((a, b) => b.xp - a.xp);
    const row = (p, i) => `<div class="mb-row${p.me ? " me" : ""}">${i < 3 ? `<span class="medal" style="background:${medal[i]}">${i + 1}</span>` : `<i>${i + 1}</i>`}${avatar(p)}<span>${esc(p.name)}<small>${esc(p.role)}</small></span><span class="xp">${bolt} ${p.xp}</span></div>`;
    $("[data-members]").innerHTML = sorted.map(row).join("");
    $("[data-mini-board]").innerHTML = sorted.slice(0, 4).map(row).join("");
  }
  renderBoards();

  /* ---------- feed with celebrate ---------- */
  const feed = [
    { who: 0, when: "1 hour ago", text: "Completed 3 family quests this week." },
    { who: 3, when: "3 hours ago", text: "Sent Grandma a Caring Message." },
    { who: 5, when: "8 hours ago", text: "Came back to learn Spanish after 5 months!" }
  ];
  const feedBox = $("[data-feed]");
  function renderFeed() {
    feedBox.innerHTML = feed.map((f, i) => {
      const p = family[f.who];
      return `<div class="feed-item">${avatar(p, 38)}<div><b>${esc(p.name)}</b><small>${esc(f.when)}</small><p>${esc(f.text)}</p>
        <div class="cele-row"><button class="cele${f.sent ? " on" : ""}" type="button" data-cele="${i}" aria-pressed="${!!f.sent}">${f.sent ? esc(f.sent) : "Celebrate"}</button>
        <span class="react" data-react="${i}">${["Bravo!", "Hi-five", "So proud", "Love it"].map(r => `<button type="button" data-pick="${i}">${r}</button>`).join("")}</span></div></div></div>`;
    }).join("");
  }
  renderFeed();
  feedBox.addEventListener("click", e => {
    const c = e.target.closest("[data-cele]");
    if (c) {
      const i = +c.dataset.cele;
      if (feed[i].sent) { feed[i].sent = null; renderFeed(); return; }
      $$("[data-react]", feedBox).forEach(r => r.classList.toggle("show", r.dataset.react === String(i) && !r.classList.contains("show")));
      return;
    }
    const p = e.target.closest("[data-pick]");
    if (p) { const i = +p.dataset.pick; feed[i].sent = p.textContent; renderFeed(); toast(`You sent “${p.textContent}” to ${family[feed[i].who].name}`); }
  });

  /* ---------- album ---------- */
  const posts = [
    { by: 0, date: "2025/5/12", photo: "ph-baby", label: "Baby John playing with Bonnie the dog", caption: "Baby is playing with Bonnie.", tags: ["#BabyJohn", "#Puppy", "#Love"],
      comments: [{ by: 3, text: "The ball should be sanitised!" }, { by: 1, text: "Let him wear a jacket!" }, { by: 4, text: "Smile~" }] },
    { by: 3, date: "2025/5/14", photo: "ph-park", label: "Vivian walking the dog in the park", caption: "I walked the dog in the park today!", tags: ["#Park", "#Bonnie"],
      comments: [{ by: 0, text: "Good girl!" }] },
    { by: 1, date: "2025/5/18", photo: "ph-dinner", label: "Sunday family dinner", caption: "Sunday dinner at Grandma's house.", tags: ["#Family", "#Dinner"],
      comments: [{ by: 2, text: "Delicious! Come again next week." }] }
  ];
  let pi = 0;
  const commentList = $("[data-comments]");
  function renderPost() {
    const p = posts[pi], author = family[p.by];
    $("[data-post-author]").textContent = author.name;
    const av = $("[data-post-avatar]"); av.textContent = author.name[0]; av.style.background = author.color;
    $("[data-post-date]").textContent = p.date;
    $("[data-post-photo]").setAttribute("href", "#" + p.photo);
    $("[data-post-photo-label]").setAttribute("aria-label", p.label);
    $("[data-post-caption]").textContent = p.caption;
    $("[data-post-tags]").innerHTML = p.tags.map(t => `<span>${esc(t)}</span>`).join("");
    $("[data-album-count]").textContent = `${pi + 1} / ${posts.length}`;
    $("[data-dots]").innerHTML = posts.map((_, i) => `<i class="${i === pi ? "on" : ""}"></i>`).join("");
    const like = $("[data-like]");
    like.setAttribute("aria-pressed", String(!!p.liked));
    like.querySelector("use").setAttribute("fill", p.liked ? "#FF4B4B" : "#E5E5E5");
    commentList.innerHTML = p.comments.map(c => { const who = family[c.by]; return `<div class="cm">${avatar(who)}<div><p>${esc(c.text)}</p><small>${esc(who.name)}</small></div></div>`; }).join("");
    commentList.scrollTop = commentList.scrollHeight;
  }
  $("[data-prev]").addEventListener("click", () => { pi = (pi + posts.length - 1) % posts.length; renderPost(); });
  $("[data-next-post]").addEventListener("click", () => { pi = (pi + 1) % posts.length; renderPost(); });
  $("[data-like]").addEventListener("click", () => { posts[pi].liked = !posts[pi].liked; renderPost(); });
  $("[data-share]").addEventListener("click", () => toast("Shared to the family chat"));
  $("[data-comment-form]").addEventListener("submit", e => {
    e.preventDefault();
    const input = $("#cmt"), text = input.value.trim();
    if (!text) { input.focus(); toast("Write a short comment first"); return; }
    posts[pi].comments.push({ by: 2, text });
    input.value = "";
    renderPost();
  });
  renderPost();

  /* ---------- album: view all ---------- */
  const gallery = $("[data-gallery]"), galleryGrid = $("[data-gallery-grid]");
  function openGallery() {
    galleryGrid.innerHTML = posts.map((p, i) => `<button class="g-item${i === pi ? " on" : ""}" type="button" data-g="${i}" aria-label="Open: ${esc(p.caption)}">
      <div class="photo"><svg width="100%" height="100%" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#${p.photo}"/></svg></div>
      <span>${esc(p.caption)}<small>${esc(family[p.by].name)} · ${esc(p.date)} · ${p.comments.length} comment${p.comments.length === 1 ? "" : "s"}</small></span></button>`).join("");
    gallery.classList.add("show");
    const first = galleryGrid.querySelector(".g-item.on") || galleryGrid.querySelector(".g-item");
    if (first) first.focus();
  }
  const closeGallery = () => { gallery.classList.remove("show"); $("[data-view-all]").focus(); };
  $("[data-view-all]").addEventListener("click", openGallery);
  $("[data-close-gallery]").addEventListener("click", closeGallery);
  gallery.addEventListener("click", e => {
    if (e.target === gallery) { closeGallery(); return; }
    const g = e.target.closest("[data-g]");
    if (g) { pi = +g.dataset.g; renderPost(); closeGallery(); }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && gallery.classList.contains("show")) closeGallery(); });

  /* ---------- invite modal ---------- */
  const modal = $("[data-invite]");
  $$("[data-open-invite]").forEach(b => b.addEventListener("click", () => { modal.classList.add("show"); $("[data-copy]").focus(); }));
  const closeModal = () => modal.classList.remove("show");
  $("[data-close-invite]").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && modal.classList.contains("show")) closeModal(); });
  $("[data-copy]").addEventListener("click", async () => {
    const url = $("#inv-url").value;
    try { await navigator.clipboard.writeText(url); toast("Invite link copied"); }
    catch (_) { $("#inv-url").select(); toast("Link selected — press Ctrl/Cmd + C to copy"); }
  });

  /* ---------- lesson ---------- */
  const steps = $$("[data-step]");
  const bar = $("[data-progress]");
  const target = ["I", "walked", "the", "dog", "in", "the", "park", "today"];
  const bankWords = ["the", "park", "I", "today", "dog", "walked", "the", "in", "cat"];
  let picked = [], lessonDone = false, reply = null;
  function setStep(n) {
    steps.forEach(s => { s.hidden = s.dataset.step !== String(n); });
    bar.style.width = ({ 1: 10, 2: 40, 3: 75, 4: 100 })[n] + "%";
    lessonDone = n === 4;
    $("#main").scrollTop = 0;
  }
  const bank = $("[data-bank]"), answer = $("[data-answer]"), checkBar = $("[data-check-bar]");
  function renderTiles() {
    bank.innerHTML = bankWords.map((w, i) => `<button class="tile${picked.includes(i) ? " ghost" : ""}" type="button" data-w="${i}"${picked.includes(i) ? ' tabindex="-1" aria-hidden="true"' : ""}>${esc(w)}</button>`).join("");
    answer.innerHTML = picked.map((i, k) => `<button class="tile" type="button" data-a="${k}" aria-label="Remove ${esc(bankWords[i])}">${esc(bankWords[i])}</button>`).join("");
    const check = checkBar.querySelector("[data-check]");
    if (check) check.disabled = picked.length === 0;
  }
  function resetCheckBar() {
    checkBar.className = "footer-bar";
    checkBar.style.marginTop = "auto";
    checkBar.innerHTML = '<button class="btn btn-ghost" type="button" data-reset>Reset</button><button class="btn btn-green" type="button" data-check disabled>Check</button>';
  }
  const answered = () => checkBar.classList.contains("correct");
  bank.addEventListener("click", e => { const t = e.target.closest("[data-w]"); if (!t || answered()) return; picked.push(+t.dataset.w); renderTiles(); });
  answer.addEventListener("click", e => { const t = e.target.closest("[data-a]"); if (!t || answered()) return; picked.splice(+t.dataset.a, 1); renderTiles(); });
  checkBar.addEventListener("click", e => {
    if (e.target.closest("[data-reset]")) { picked = []; resetCheckBar(); renderTiles(); return; }
    if (e.target.closest("[data-check]") && picked.length) {
      feedback(picked.map(i => bankWords[i]).join(" ") === target.join(" "));
      return;
    }
    if (e.target.closest("[data-continue]")) { setStep(3); return; }
    if (e.target.closest("[data-retry]")) { resetCheckBar(); renderTiles(); }
  });
  function feedback(ok) {
    checkBar.className = "footer-bar " + (ok ? "correct" : "wrong");
    checkBar.innerHTML = ok
      ? `<div class="fb"><span class="fb-ic"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#58A700" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><div><b>Great job!</b><span>I walked the dog in the park today. <span class="zh">· 太棒了！</span></span></div></div><button class="btn btn-green" type="button" data-continue>Continue</button>`
      : `<div class="fb"><span class="fb-ic"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#EA2B2B" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></span><div><b>Almost there</b><span>Hint: start with “I walked…” <span class="zh">· 沒關係，再試一次</span></span></div></div><button class="btn btn-ghost" type="button" data-retry style="color:#EA2B2B">Try again</button>`;
    if (ok) speak(target.join(" "), 0.9);
  }
  $$("[data-next]").forEach(b => b.addEventListener("click", () => setStep(+b.dataset.next)));

  const replies = $$("[data-reply]"), sendReply = $("[data-send-reply]");
  replies.forEach(r => r.addEventListener("click", () => {
    reply = r.dataset.reply;
    replies.forEach(x => { const on = x === r; x.classList.toggle("on", on); x.setAttribute("aria-checked", String(on)); });
    sendReply.disabled = false;
    $("[data-reply-hint]").textContent = "Ready to send to Vivian.";
  }));
  let recording = false;
  $("[data-record]").addEventListener("click", () => {
    recording = !recording;
    $("[data-record-label]").textContent = recording ? "Listening… tap to stop" : "Say it out loud";
    if (!recording) toast("Nice pronunciation! (simulated)");
  });
  sendReply.addEventListener("click", () => {
    if (!reply) return;
    feed.unshift({ who: 2, when: "Just now", text: `Replied to Vivian: “${reply}”` });
    renderFeed();
    const me = family.find(p => p.me); me.xp += 15; renderBoards();
    $$("[data-words]").forEach(w => { w.textContent = "43/60"; });
    $$("[data-words-ring]").forEach(r => r.setAttribute("stroke-dashoffset", String(Math.round(226 * (1 - 43 / 60)))));
    const banner = $("[data-banner]"); if (banner) banner.hidden = true;
    setStep(4);
  });
  function resetLesson() {
    picked = []; reply = null;
    replies.forEach(x => { x.classList.remove("on"); x.setAttribute("aria-checked", "false"); });
    sendReply.disabled = true; $("[data-reply-hint]").textContent = "Pick one reply.";
    resetCheckBar(); renderTiles(); setStep(1);
  }
  $("[data-restart]").addEventListener("click", resetLesson);
  renderTiles();
  setStep(1);

  /* ---------- send (family side) ---------- */
  const recips = [
    { name: "Grandma", zh: "阿嬤", color: "#58CC02", on: true },
    { name: "Grandpa", zh: "阿公", color: "#FF9600", on: false },
    { name: "Mom", zh: "媽媽", color: "#CE82FF", on: false },
    { name: "Baby", zh: "寶寶", color: "#1CB0F6", on: false }
  ];
  const recipBox = $("[data-recips]"), allBox = $("[data-all]");
  function renderRecips() {
    recipBox.innerHTML = recips.map((r, i) => `<button class="recip${r.on ? " on" : ""}" type="button" aria-pressed="${r.on}" data-r="${i}">${avatar({ name: r.name, color: r.color })}<span>${esc(r.name)}</span><span class="zh" style="font-size:12px;color:#777">${esc(r.zh)}</span></button>`).join("");
    allBox.checked = recips.every(r => r.on);
    updateSend();
  }
  recipBox.addEventListener("click", e => { const t = e.target.closest("[data-r]"); if (!t) return; recips[+t.dataset.r].on = !recips[+t.dataset.r].on; renderRecips(); });
  allBox.addEventListener("change", () => { recips.forEach(r => { r.on = allBox.checked; }); renderRecips(); });

  const photos = {
    "ph-park": { en: "Grandma, I walked the dog in the park today!", zh: "奶奶，我今天在公園遛狗了！" },
    "ph-baby": { en: "Grandma, the baby is playing with Bonnie!", zh: "奶奶，寶寶在跟 Bonnie 玩！" },
    "ph-dinner": { en: "Grandma, thank you for the dinner. It was delicious!", zh: "奶奶，謝謝你的晚餐，好好吃！" }
  };
  let photo = "ph-park", letterReady = false;
  $$("[data-photo]").forEach(t => t.addEventListener("click", () => {
    photo = t.dataset.photo;
    $$("[data-photo]").forEach(x => { const on = x === t; x.classList.toggle("on", on); x.setAttribute("aria-checked", String(on)); });
    $("[data-send-photo]").setAttribute("href", "#" + photo);
    letterReady = false; resetPreview(); updateSend();
  }));
  const preview = $("[data-preview]");
  function resetPreview() { preview.className = "preview"; preview.textContent = "Tap “Write it” to turn your photo and keywords into a short, easy English letter."; }
  function writeLetter() {
    const kws = $("#kw").value.split(/[,，、\s]+/).map(s => s.trim()).filter(Boolean).slice(0, 4);
    const l = photos[photo];
    preview.className = "preview ready";
    preview.innerHTML = `<b>${esc(l.en)}</b><span class="zh">${esc(l.zh)}</span><br><span style="font-size:13px;color:#777">Practice words: ${kws.length ? kws.map(esc).join(" · ") : "—"} · Short sentence, large text</span>`;
    letterReady = true; updateSend();
  }
  $("[data-generate]").addEventListener("click", writeLetter);
  function updateSend() { $("[data-send]").disabled = !(letterReady && recips.some(r => r.on)); }
  $("[data-send]").addEventListener("click", () => {
    const names = recips.filter(r => r.on).map(r => r.name).join(", ");
    toast(`Sent to ${names}! It's now a lesson on their Learn page.`);
    const banner = $("[data-banner]"); if (banner) banner.hidden = false;
    resetLesson();
    setTimeout(() => go("learn"), 900);
  });
  $("[data-cancel-send]").addEventListener("click", () => { letterReady = false; resetPreview(); updateSend(); go("learn"); });
  renderRecips();

  /* ---------- states for screenshots / deep links ---------- */
  if (params.get("step")) {
    const n = +params.get("step");
    if (n >= 2 && params.has("solved")) {
      picked = [];
      target.forEach(w => picked.push(bankWords.findIndex((b, i) => b === w && !picked.includes(i))));
      renderTiles();
    }
    setStep(n);
    if (params.has("solved")) feedback(true);
  }
  if (params.has("preview")) writeLetter();
  if (params.has("gallery")) openGallery();

  show(location.hash.slice(1));
})();
