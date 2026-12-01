/* Memory Trails — interactive prototype logic.
   Screens: #explore #story #color #detail #map (hash routing, so the parent page can deep-link). */
(() => {
  "use strict";
  const stage = document.getElementById('stage');
  const screens = [...document.querySelectorAll('[data-screen]')];
  const keys = screens.map(s => s.dataset.screen);
  const params = new URLSearchParams(location.search);

  /* ---------- fit the 390×844 screen into the frame ---------- */
  function fit() {
    const scale = Math.min(window.innerWidth / 390, window.innerHeight / 844);
    const left = (window.innerWidth - 390 * scale) / 2;
    stage.style.transform = `translate(${left}px, 0) scale(${scale})`;
  }
  window.addEventListener('resize', fit);
  fit();

  /* ---------- routing ---------- */
  function show(key) {
    if (!keys.includes(key)) key = 'explore';
    screens.forEach(s => { s.hidden = s.dataset.screen !== key; });
    try { window.parent.postMessage({ source: 'memorytrails-prototype', screen: key }, '*'); } catch (_) { /* standalone */ }
  }
  window.addEventListener('hashchange', () => show(location.hash.slice(1)));
  show(location.hash.slice(1));

  /* ---------- 03 色彩漫步 ---------- */
  const colors = [
    { name: '薄荷綠', hex: '#9FD3C7', found: true },
    { name: '娘惹粉', hex: '#F2A7B5', found: false },
    { name: '鵝黃', hex: '#F3D37E', found: false },
    { name: '天藍', hex: '#9CC3E6', found: false },
    { name: '磚紅', hex: '#C8664E', found: false },
    { name: '紫丁香', hex: '#C3A6DA', found: false }
  ];
  const GOAL = 3;
  if (params.has('done')) { colors[1].found = true; colors[2].found = true; }
  const box = document.querySelector('[data-swatches]');
  const tick = '<svg class="tick" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function renderColors() {
    box.innerHTML = '';
    colors.forEach(c => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch' + (c.found ? ' found' : '');
      b.setAttribute('aria-pressed', String(c.found));
      b.innerHTML = `<span class="chip" style="background:${c.hex}">${tick}</span><span></span>`;
      b.lastElementChild.textContent = c.name;
      b.addEventListener('click', () => { c.found = !c.found; renderColors(); });
      box.appendChild(b);
    });
    const n = Math.min(colors.filter(c => c.found).length, GOAL);
    document.querySelector('[data-found]').textContent = n;
    document.querySelector('[data-bar]').style.width = Math.round(n / GOAL * 100) + '%';
    document.querySelector('[data-done-note]').classList.toggle('show', n >= GOAL);
    document.querySelector('[data-color-progress]').textContent = n >= GOAL ? '已完成 ✓' : `已找到 ${n} / ${GOAL}`;
    const mini = document.querySelector('[data-mini-color]');
    mini.style.background = n >= GOAL ? '#2E6F73' : 'transparent';
    mini.style.borderColor = n >= GOAL ? '#2E6F73' : '#B9AEA4';
  }
  renderColors();
  document.querySelector('[data-snap]').addEventListener('click', () => {
    const next = colors.find(c => !c.found);
    if (next) { next.found = true; renderColors(); }
  });

  /* ---------- 04 發現細節 ---------- */
  const save = document.querySelector('[data-save]');
  save.addEventListener('click', () => {
    const on = save.getAttribute('aria-pressed') !== 'true';
    save.setAttribute('aria-pressed', String(on));
    save.querySelector('[data-save-label]').textContent = on ? '已收藏' : '加入收藏';
    save.style.borderColor = on ? '#2E6F73' : '';
    save.style.color = on ? '#2E6F73' : '';
  });

  /* ---------- 05 記憶地圖 ---------- */
  const toast = document.querySelector('[data-toast]');
  const newStep = document.querySelector('[data-new-step]');
  const myPin = document.querySelector('[data-my-pin]');
  let toastTimer;
  function markShared(withToast) {
    newStep.hidden = false;
    newStep.classList.add('new');
    myPin.setAttribute('opacity', '1');
    if (withToast) {
      toast.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
    }
  }
  newStep.hidden = true;
  if (params.has('shared')) markShared(false);
  document.querySelector('[data-share]').addEventListener('click', () => markShared(true));

  document.querySelectorAll('[data-filters] button').forEach((b, _, all) => {
    b.addEventListener('click', () => all.forEach(x => {
      const on = x === b;
      x.classList.toggle('on', on);
      x.setAttribute('aria-pressed', String(on));
    }));
  });
})();
