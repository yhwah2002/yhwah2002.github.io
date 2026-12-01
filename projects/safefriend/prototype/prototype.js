/* Safe Friend — interactive prototype logic.
   Screens: #main #news #chat #alert #caregiver (hash routing, so links and the parent page can deep-link). */
(() => {
  "use strict";
  const stage = document.getElementById('stage');
  const screens = [...document.querySelectorAll('[data-screen]')];
  const keys = screens.map(s => s.dataset.screen);

  /* ---------- fit 390×844 screen into the frame ---------- */
  function fit() {
    const scale = Math.min(window.innerWidth / 390, window.innerHeight / 844);
    const left = (window.innerWidth - 390 * scale) / 2;
    stage.style.transform = `translate(${left}px, 0) scale(${scale})`;
  }
  window.addEventListener('resize', fit);
  fit();

  /* ---------- routing ---------- */
  function show(key) {
    if (!keys.includes(key)) key = 'main';
    screens.forEach(s => { s.hidden = s.dataset.screen !== key; });
    try { window.parent.postMessage({ source: 'safefriend-prototype', screen: key }, '*'); } catch (_) { /* standalone */ }
  }
  const fromHash = () => show(location.hash.replace('#', ''));
  window.addEventListener('hashchange', fromHash);
  fromHash();

  /* ---------- 01 首頁：今日任務 ---------- */
  const tasks = [
    { title: '跟媽媽說午餐吃什麼', tag: '生活分享', done: true },
    { title: '問小希今天的天氣', tag: '練習使用小希', done: true },
    { title: '讀一則新聞並收藏', tag: '認識世界', done: false }
  ];
  const tasksBox = document.querySelector('[data-tasks]');
  const check = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>';
  function renderTasks() {
    tasksBox.innerHTML = '';
    tasks.forEach((t, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(t.done));
      b.style.cssText = `border: 2px solid ${t.done ? '#BFDCCF' : '#E4DED4'}; background: ${t.done ? '#EAF3EF' : '#FFFFFF'}; border-radius: 18px; padding: 14px 16px; display: flex; align-items: center; gap: 14px; text-align: left; cursor: pointer; min-height: 64px`;
      b.innerHTML = `<span style="width: 32px; height: 32px; border-radius: 16px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; background: ${t.done ? '#2F7D6D' : '#FFFFFF'}; border: 2px solid ${t.done ? '#2F7D6D' : '#9AA3AD'}">${t.done ? check : ''}</span>
        <span style="display: flex; flex-direction: column; gap: 2px"><span style="font-size: 17px; font-weight: 700; color: #1E2A36"></span><span style="font-size: 14px; color: #5B6470"></span></span>`;
      const [title, tag] = b.querySelectorAll('span > span');
      title.textContent = t.title; tag.textContent = t.tag;
      b.addEventListener('click', () => { t.done = !t.done; renderTasks(); });
      tasksBox.appendChild(b);
    });
    const n = tasks.filter(t => t.done).length;
    document.querySelector('[data-done-count]').textContent = n;
    document.querySelector('[data-progress]').style.width = Math.round(n / 3 * 100) + '%';
  }
  renderTasks();

  /* ---------- 02 易讀新聞：收藏 ---------- */
  const save = document.querySelector('[data-save]');
  save.addEventListener('click', () => {
    const on = save.getAttribute('aria-pressed') !== 'true';
    save.setAttribute('aria-pressed', String(on));
    save.style.background = on ? '#22604F' : '#2F7D6D';
    save.querySelector('[data-save-label]').textContent = on ? '已收藏' : '收藏這則';
    if (on && !tasks[2].done) { tasks[2].done = true; renderTasks(); }
  });

  /* ---------- 03 問小希：輸入框送出 ---------- */
  const ask = document.getElementById('ask');
  if (ask) ask.addEventListener('keydown', e => { if (e.key === 'Enter') { ask.value = ''; } });

  /* ---------- 04 風險柵欄：封鎖 ---------- */
  document.querySelectorAll('[data-screen="alert"] button').forEach(b => {
    if (b.textContent.trim() === '封鎖這個人') b.addEventListener('click', () => { b.textContent = '已封鎖'; b.disabled = true; b.style.color = '#5B6470'; });
  });

  /* ---------- 05 陪伴者端：事件處理與陪伴程度 ---------- */
  const ev = document.querySelector('[data-ev]');
  const tag = document.querySelector('[data-tag]');
  const markDone = document.querySelector('[data-markdone]');
  let handled = false;
  markDone.addEventListener('click', () => {
    handled = !handled;
    ev.style.borderColor = handled ? '#FFFFFF' : '#F0C998';
    tag.textContent = handled ? '已處理' : '1 則待確認';
    tag.style.background = handled ? '#EAF3EF' : '#FBDDBA';
    tag.style.color = handled ? '#22604F' : '#8A4A12';
    markDone.textContent = handled ? '已標記處理' : '標記已處理';
  });

  const levels = ['高度陪伴', '逐步放手', '自主為主'];
  const desc = [
    '所有風險訊息都會先攔截，並即時通知你。',
    '低風險由小希引導 Alan 自己處理，高風險才通知你。',
    'Alan 自己判斷，你每週收到一次狀態摘要。'
  ];
  const levelsBox = document.querySelector('[data-levels]');
  const levelDesc = document.querySelector('[data-level-desc]');
  let level = 0;
  function renderLevels() {
    levelsBox.innerHTML = '';
    levels.forEach((name, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(i === level));
      b.style.cssText = `height: 44px; border-radius: 11px; border: none; background: ${i === level ? '#FFFFFF' : 'transparent'}; color: ${i === level ? '#22604F' : '#5B6470'}; font-size: 15px; font-weight: 700; cursor: pointer`;
      b.textContent = name;
      b.addEventListener('click', () => { level = i; renderLevels(); });
      levelsBox.appendChild(b);
    });
    levelDesc.textContent = desc[level];
  }
  renderLevels();
})();
