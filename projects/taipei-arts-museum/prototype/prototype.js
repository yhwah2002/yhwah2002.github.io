/* TFAM Museum Guide — interactive prototype logic.
   Screens: #welcome #home #map #exhibition #scan #artwork #finish #thanks
   (hash routing, so the portfolio page can deep-link and stay in sync).
   Exhibitions, artists and artworks are fictional examples made for this prototype. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stage = $('#stage');
  const screens = $$('[data-screen]');
  const keys = screens.map(s => s.dataset.screen);

  /* ---------- fit the 390×844 screen into the frame ---------- */
  function fit() {
    const scale = Math.min(window.innerWidth / 390, window.innerHeight / 844);
    const left = (window.innerWidth - 390 * scale) / 2;
    stage.style.transform = `translate(${left}px, 0) scale(${scale})`;
  }
  window.addEventListener('resize', fit);
  fit();

  /* ---------- generated artwork (original abstract compositions) ---------- */
  function rng(seed) {
    let t = seed * 9301 + 49297;
    return () => { t = (t * 9301 + 49297) % 233280; return t / 233280; };
  }
  const PALETTES = {
    objects: ['#E9E2D6', '#CFC5B4', '#8C7F6B', '#F7F3EC', '#5E564A', '#B9A27A'],
    layers: ['#1F3B4D', '#E0703A', '#F2C14E', '#E9DCC8', '#5C8D89', '#B8433A'],
    city: ['#E8E4DC', '#1D1D1D', '#C9C2B6', '#D94F30', '#7A8C99', '#F4F1EA'],
    light: ['#0F1424', '#F6E7B8', '#E9B44C', '#4A5A8C', '#FBF6E9', '#9FB1D6'],
    paper: ['#F4EFE6', '#2E5E4E', '#E2A3A3', '#F2D16B', '#3E6FB0', '#1E1E1E']
  };
  function art(style, seed, w = 400, h = 300) {
    const r = rng(seed); const p = PALETTES[style];
    const pick = () => p[Math.floor(r() * p.length)];
    let s = '';
    if (style === 'objects') {
      s += `<rect width="${w}" height="${h}" fill="${p[0]}"/>`;
      s += `<rect y="${h * .62}" width="${w}" height="${h * .38}" fill="${p[1]}"/>`;
      for (let i = 0; i < 6; i++) s += `<rect x="0" y="${h * .62 + i * h * .065}" width="${w}" height="2" fill="${p[0]}" opacity=".7"/>`;
      const cx = w * (.35 + r() * .3), cw = w * (.13 + r() * .06);
      s += `<ellipse cx="${cx}" cy="${h * .64}" rx="${cw * .9}" ry="${h * .03}" fill="${p[4]}" opacity=".25"/>`;
      s += `<rect x="${cx - cw / 2}" y="${h * .42}" width="${cw}" height="${h * .22}" rx="4" fill="${p[3]}"/>`;
      s += `<ellipse cx="${cx}" cy="${h * .42}" rx="${cw / 2}" ry="${h * .025}" fill="${p[1]}"/>`;
      s += `<rect x="${cx + cw * .1}" y="${h * .3}" width="${w * .012}" height="${h * .16}" fill="${p[5]}" transform="rotate(18 ${cx} ${h * .4})"/>`;
      s += `<rect x="${w * .05}" y="${h * .08}" width="${w * .9}" height="${h * .3}" fill="${p[2]}" opacity=".18"/>`;
    } else if (style === 'layers') {
      s += `<rect width="${w}" height="${h}" fill="${p[3]}"/>`;
      for (let i = 0; i < 7; i++) {
        const y = h * (i / 7) + r() * 10; const a = 14 + r() * 26;
        s += `<path d="M0 ${y} C ${w * .3} ${y - a}, ${w * .6} ${y + a}, ${w} ${y - a / 2} V ${h} H 0 Z" fill="${pick()}" opacity="${.55 + r() * .4}"/>`;
      }
    } else if (style === 'city') {
      s += `<rect width="${w}" height="${h}" fill="${p[0]}"/>`;
      let x = 0;
      while (x < w) {
        const bw = 26 + r() * 60, bh = h * (.25 + r() * .6);
        s += `<rect x="${x}" y="${h - bh}" width="${bw - 4}" height="${bh}" fill="${pick()}"/>`;
        for (let k = 0; k < 4; k++) s += `<rect x="${x + 6}" y="${h - bh + 10 + k * 18}" width="${bw - 16}" height="5" fill="${p[5]}" opacity=".5"/>`;
        x += bw;
      }
      s += `<circle cx="${w * (.2 + r() * .6)}" cy="${h * .22}" r="${h * .1}" fill="${p[3]}"/>`;
    } else if (style === 'light') {
      const id = 'g' + seed;
      s += `<defs><radialGradient id="${id}" cx="${30 + r() * 40}%" cy="${30 + r() * 30}%" r="70%"><stop offset="0" stop-color="${p[1]}"/><stop offset=".35" stop-color="${p[2]}"/><stop offset="1" stop-color="${p[0]}"/></radialGradient></defs>`;
      s += `<rect width="${w}" height="${h}" fill="url(#${id})"/>`;
      for (let i = 0; i < 5; i++) {
        const x = r() * w;
        s += `<polygon points="${x},0 ${x + 30 + r() * 40},0 ${x + 120 + r() * 80},${h} ${x + 60},${h}" fill="${p[4]}" opacity="${.06 + r() * .1}"/>`;
      }
    } else {
      s += `<rect width="${w}" height="${h}" fill="${p[0]}"/>`;
      for (let i = 0; i < 9; i++) {
        const x = r() * w, y = r() * h, d = 40 + r() * 110;
        s += `<polygon points="${x},${y} ${x + d},${y + d * (r() - .3)} ${x + d * (r() - .2)},${y + d}" fill="${p[1 + Math.floor(r() * 5)]}" opacity="${.75 + r() * .25}"/>`;
      }
    }
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
  }

  /* ---------- data (fictional) ---------- */
  const EX = {
    archaeology: {
      title: '日常考古', en: 'Everyday Archaeology', artist: '林予安 Lin Yu-An', style: 'objects', seed: 11,
      floor: '2F', room: '2A', people: 12, dates: '11/14 – 2/28',
      intro: '林予安收集城市中被丟棄的日常物件，以石膏翻模、再重新布置與拍攝，讓一只杯子、一段樓梯成為記憶的考古現場。展覽邀請你放慢腳步，重新看見身邊最平凡的東西。',
      route: '從一樓大廳搭電梯到 2 樓，出電梯右轉即是 2A 展廳，約 2 分鐘。',
      quote: '我想做的不是複製物件，而是留住它被使用過的那一刻。',
      works: [
        { t: '杯子', y: '2024', m: '石膏翻模、數位輸出', s: '73.8 × 59 cm', seed: 21,
          intro: '一只被遺留在階梯上的紙杯。藝術家把它翻製成石膏，再放回原本的位置拍攝，讓「被丟下」的瞬間被凝固下來。',
          p: [['撿拾', '在捷運站出口撿到這只紙杯，記錄位置與光線。'], ['翻模', '以石膏製作 1:1 的複製品，保留壓痕與摺角。'], ['重新拍攝', '回到原地，在相同時間的光線下完成拍攝。']] },
        { t: '第七號樓梯', y: '2023', m: '紙板模型、攝影', s: '120 × 90 cm', seed: 22,
          intro: '藝術家以紙板重建老公寓的第七號樓梯，只保留扶手磨亮的那一段，讓觀者想起每天上下樓的身體記憶。',
          p: [['走訪', '在拆除前的公寓中拍下 40 張樓梯細節。'], ['重建', '用紙板按比例重建樓梯，刻意省略門牌與文字。'], ['拍攝', '以單一側光拍攝，強調扶手被手掌磨亮的痕跡。']] },
        { t: '午後的桌面', y: '2025', m: '裝置、現成物', s: '尺寸依場地而定', seed: 23,
          intro: '一張停在下午三點的餐桌：吃到一半的餅乾、未闔上的書。作品邀請觀眾想像，主人為什麼突然離開。',
          p: [['徵集', '向觀眾徵集「最常出現在桌上的東西」。'], ['布置', '把收到的 60 件物品重新組合在同一張桌上。'], ['凝固', '以樹脂固定所有物件，讓午後永遠停在這裡。']] }
      ],
      related: [['陳以樂', '色彩與時間', 'layers', 31], ['吳書衡', '紙與結構', 'paper', 51], ['Mara Velden', '光與空間', 'light', 41]]
    },
    layers: {
      title: '流動的色層', en: 'Layers in Motion', artist: '陳以樂 Chen Yi-Le', style: 'layers', seed: 31,
      floor: '3F', room: '3A', people: 38, dates: '10/02 – 1/18',
      intro: '陳以樂以數十層半透明顏料堆疊出河流、潮汐與城市的時間感。每一層都是一天，觀眾在畫面前移動時，色層也像在流動。',
      route: '從一樓大廳搭電梯到 3 樓，左轉沿著走廊直走到底即是 3A 展廳，約 3 分鐘。',
      quote: '顏色會乾，但時間不會停。我只是把一天一天疊上去。',
      works: [
        { t: '潮汐日記', y: '2024', m: '壓克力、畫布', s: '180 × 140 cm', seed: 32, intro: '藝術家連續 90 天在同一張畫布上塗下一層顏色，記錄淡水河口每天的潮汐。', p: [['觀察', '每天傍晚記錄潮位與天色。'], ['疊色', '用當天的顏色塗上一層半透明顏料。'], ['刮除', '最後一天刮開局部，露出被覆蓋的日子。']] },
        { t: '城市的呼吸', y: '2025', m: '油彩、亞麻布', s: '150 × 150 cm', seed: 33, intro: '以交通尖峰的節奏決定筆觸的密度，畫面越密的地方，就是城市最擁擠的時刻。', p: [['收集', '整理一週的交通流量資料。'], ['轉譯', '把流量換算成筆觸的密度與方向。'], ['完成', '以 12 個色層完成一週的城市節奏。']] },
        { t: '第 365 層', y: '2026', m: '綜合媒材', s: '200 × 120 cm', seed: 34, intro: '一年 365 層的實驗。從側面看，畫布的厚度本身就是時間。', p: [['規則', '設定每天只能加一層、不能修改。'], ['堆疊', '連續一年不間斷地堆疊。'], ['切面', '展出時讓觀眾從側面看見厚度。']] }
      ],
      related: [['林予安', '日常物件', 'objects', 11], ['Mara Velden', '光與空間', 'light', 41], ['城市回聲群展', '聲音與城市', 'city', 61]]
    },
    city: {
      title: '城市的回聲', en: 'Echoes of the City', artist: '群展 · 6 位藝術家', style: 'city', seed: 61,
      floor: '1F', room: '1A', people: 86, dates: '11/28 – 3/15',
      intro: '六位藝術家以聲音、影像與裝置，回應我們每天經過卻很少聽見的城市聲響：早晨的鐵捲門、雨天的騎樓、深夜的便利商店。',
      route: '你就在一樓大廳。往左手邊的走廊走約 30 公尺，即是 1A 展廳。',
      quote: '城市一直在說話，我們只是忘了停下來聽。',
      works: [
        { t: '鐵捲門協奏曲', y: '2025', m: '聲音裝置', s: '12 分鐘循環', seed: 62, intro: '收錄 30 間店家早上開門的聲音，編成一首十二分鐘的協奏曲。', p: [['錄音', '清晨六點走訪 30 間店家錄下開門聲。'], ['編曲', '依聲音的高低與長短編排成樂章。'], ['裝置', '以 8 支喇叭環繞展間播放。']] },
        { t: '騎樓下的雨', y: '2024', m: '單頻道錄像', s: '8 分 40 秒', seed: 63, intro: '從騎樓下仰拍雨水落下的一場午後雷陣雨，聲音比畫面更早抵達。', p: [['等待', '在同一個騎樓等了 21 個雨天。'], ['拍攝', '以固定鏡位拍下雨的開始到結束。'], ['剪輯', '讓聲音比畫面提前兩秒出現。']] },
        { t: '24 小時', y: '2026', m: '燈箱、聲音', s: '尺寸依場地而定', seed: 64, intro: '便利商店的開門提示音被拉長成 24 小時，配合燈箱亮度變化，模擬一天的城市。', p: [['取樣', '錄下 100 間便利商店的提示音。'], ['延展', '把每段聲音拉長並重疊。'], ['同步', '讓燈箱亮度跟著聲音起伏。']] }
      ],
      related: [['林予安', '日常物件', 'objects', 11], ['陳以樂', '色彩與時間', 'layers', 31], ['吳書衡', '紙與結構', 'paper', 51]]
    },
    light: {
      title: '光的練習', en: 'Studies of Light', artist: 'Mara Velden', style: 'light', seed: 41,
      floor: 'B1', room: 'D', people: 9, dates: '09/20 – 12/29',
      intro: '荷蘭藝術家 Mara Velden 在地下展廳只用一盞燈與幾面霧面玻璃，帶你重新感受光的溫度、方向與時間。',
      route: '從一樓大廳走樓梯或搭電梯到 B1，出口正前方即是 D 展廳，約 2 分鐘。',
      quote: '光不是被看見的東西，而是讓我們看見的東西。',
      works: [
        { t: '早上七點', y: '2025', m: '燈光裝置', s: '尺寸依場地而定', seed: 42, intro: '重現藝術家工作室早上七點的光線角度與色溫，每 10 分鐘緩慢變化一次。', p: [['記錄', '連續 30 天記錄工作室的光線。'], ['調光', '以程式控制燈具重現色溫。'], ['展出', '讓觀眾在暗室中等待光的變化。']] },
        { t: '霧面窗', y: '2024', m: '玻璃、燈具', s: '240 × 160 cm', seed: 43, intro: '三片霧面玻璃讓光線模糊成色塊，觀眾的影子也成為作品的一部分。', p: [['打磨', '手工打磨三片玻璃的霧面程度。'], ['排列', '調整玻璃之間的距離與角度。'], ['互動', '讓觀眾經過時在玻璃上留下影子。']] },
        { t: '光的刻度', y: '2026', m: '黃銅、燈光', s: '60 × 60 cm', seed: 44, intro: '黃銅板上的刻度只在特定時刻被光線照亮，像一座只為光存在的時鐘。', p: [['計算', '計算展廳燈光每小時的移動。'], ['刻製', '在黃銅板上刻出對應的刻度。'], ['校準', '展出前一週每天校準光線。']] }
      ],
      related: [['陳以樂', '色彩與時間', 'layers', 31], ['林予安', '日常物件', 'objects', 11], ['吳書衡', '紙與結構', 'paper', 51]]
    },
    paper: {
      title: '紙上建築', en: 'Paper Architecture', artist: '吳書衡 Wu Shu-Heng', style: 'paper', seed: 51,
      floor: '2F', room: '2B', people: 31, dates: '12/05 – 3/30',
      intro: '吳書衡只用紙、膠與摺痕，建造出一座座無法居住的建築。展覽從平面圖開始，最後走進一座比人還高的紙構造。',
      route: '從一樓大廳搭電梯到 2 樓，出電梯左轉即是 2B 展廳，約 2 分鐘。',
      quote: '每一道摺痕，都是建築的一面牆。',
      works: [
        { t: '摺疊的家', y: '2024', m: '紙、膠', s: '90 × 90 × 60 cm', seed: 52, intro: '以一張完整的紙摺出童年住過的三房公寓，沒有剪開任何一刀。', p: [['回憶', '畫下童年公寓的平面圖。'], ['試摺', '用 200 張試作紙找出摺法。'], ['完成', '以一張 3 公尺長的紙完成作品。']] },
        { t: '彩色樓層', y: '2025', m: '色紙、木框', s: '150 × 110 cm', seed: 53, intro: '每一層樓用一種顏色，堆疊成一座只存在於紙上的彩色大樓。', p: [['配色', '為每一層樓決定一個顏色。'], ['切割', '雷射切割 48 片色紙樓層。'], ['堆疊', '以木框固定成立體結構。']] },
        { t: '走進紙裡', y: '2026', m: '紙構造', s: '320 × 260 × 400 cm', seed: 54, intro: '一座可以走進去的紙構造，光線穿過紙張，讓牆面像皮膚一樣透亮。', p: [['結構', '與結構技師一起計算紙的承重。'], ['搭建', '在展廳現場花 12 天搭建。'], ['開放', '讓觀眾走進作品內部感受光線。']] }
      ],
      related: [['林予安', '日常物件', 'objects', 11], ['Mara Velden', '光與空間', 'light', 41], ['陳以樂', '色彩與時間', 'layers', 31]]
    }
  };
  const ORDER = ['archaeology', 'layers', 'city', 'light', 'paper'];
  const ARTIST_EX = { '林予安': 'archaeology', '陳以樂': 'layers', '吳書衡': 'paper', 'Mara Velden': 'light', '城市回聲群展': 'city' };
  const NEXT = { archaeology: 'paper', layers: 'light', city: 'archaeology', light: 'layers', paper: 'light' };
  const UPCOMING = [
    { t: '海的另一邊', en: 'Across the Sea', d: '2027 / 03 / 21 起 · 3F', style: 'layers', seed: 71 },
    { t: '慢速影像', en: 'Slow Images', d: '2027 / 05 / 08 起 · B1', style: 'light', seed: 72 },
    { t: '材料的記憶', en: 'Memory of Materials', d: '2027 / 07 / 02 起 · 2F', style: 'objects', seed: 73 }
  ];
  const MOODS = ['平靜', '懷念', '好奇', '被觸動', '困惑'];

  /* ---------- state ---------- */
  const state = { ex: 'archaeology', work: 0, scanned: {}, notes: {}, sort: 'default', floor: '1F', mail: '', remind: {} };
  ORDER.forEach(id => { state.scanned[id] = []; });
  const level = n => n < 20 ? ['low', '人少'] : n < 60 ? ['mid', '適中'] : ['high', '人多'];
  const people = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/></svg>';
  const crowdPill = n => { const [c, l] = level(n); return `<span class="crowd ${c}">${people}${l} · 約 ${n} 人</span>`; };
  const toastEl = $('[data-toast]');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }
  const noteKey = (id, i) => `${id}:${i}`;

  /* ---------- welcome wall ---------- */
  const wall = $('[data-wall]');
  const styles = Object.keys(PALETTES);
  const shapes = [[1, 1.3], [1, 1], [1, 1.5], [1, .8]];
  let wh = '';
  for (let i = 0; i < 20; i++) {
    const [w, h] = shapes[i % shapes.length];
    wh += `<div class="frame ${i % 3 === 0 ? 'gold' : ''}" style="aspect-ratio:${w}/${h};${i % 2 ? 'margin-top:18px' : ''}">${art(styles[i % 5], 100 + i, 200, Math.round(200 * h))}</div>`;
  }
  wall.innerHTML = wh;

  /* ---------- home ---------- */
  function renderHome() {
    const list = [...ORDER];
    if (state.sort === 'quiet') list.sort((a, b) => EX[a].people - EX[b].people);
    $('[data-ex-list]').innerHTML = list.map(id => {
      const e = EX[id]; const done = state.scanned[id].length === e.works.length;
      return `<button type="button" class="ex-card" data-open-ex="${id}"><div class="art">${art(e.style, e.seed, 400, 110)}${done ? '<span class="done-tag">✓ 已看完</span>' : ''}</div>
        <div class="info"><div><b>${e.title}</b><small>${e.floor} · ${e.room} 展廳 · ${e.artist.split(' ')[0]}</small></div>${crowdPill(e.people)}</div></button>`;
    }).join('');
  }
  $$('[data-sort]').forEach(b => b.addEventListener('click', () => {
    state.sort = b.dataset.sort;
    $$('[data-sort]').forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
    renderHome();
    if (state.sort === 'quiet') toast('已依即時人數由少到多排序');
  }));
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open-ex]');
    if (!t) return;
    state.ex = t.dataset.openEx;
    location.hash = 'exhibition';
  });

  /* ---------- map ---------- */
  const FLOORS = {
    'B1': [['D', 30, 40, 290, 120]],
    '1F': [['1A', 30, 30, 150, 110], ['1B', 200, 30, 120, 110]],
    '2F': [['2A', 30, 30, 150, 110], ['2B', 200, 30, 120, 110]],
    '3F': [['3A', 30, 30, 150, 110], ['3B', 200, 30, 120, 110]]
  };
  const roomEx = (floor, room) => ORDER.find(id => EX[id].floor === floor && EX[id].room === room);
  const tabs = $('[data-floor-tabs]');
  tabs.innerHTML = ['B1', '1F', '2F', '3F'].map(f => `<button type="button" role="tab" data-floor="${f}">${f}</button>`).join('');
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-floor]'); if (b) { state.floor = b.dataset.floor; renderMap(); } });
  function renderMap() {
    $$('[data-floor]', tabs).forEach(b => b.setAttribute('aria-selected', String(b.dataset.floor === state.floor)));
    const col = { low: '#4F7D5B', mid: '#B7862F', high: '#B4533F' };
    let svg = `<svg viewBox="0 0 350 230" role="img" aria-label="${state.floor} 平面圖"><rect x="10" y="10" width="330" height="210" rx="14" fill="#F4F0E8" stroke="#E0D8CB"/>`;
    svg += `<rect x="30" y="160" width="290" height="44" rx="8" fill="#FFFFFF" stroke="#E0D8CB"/><text x="175" y="187" text-anchor="middle" font-size="12" fill="#6E675E">${state.floor === '1F' ? '大廳 · 服務台' : '電梯 · 樓梯'}</text>`;
    FLOORS[state.floor].forEach(([room, x, y, w, h]) => {
      const id = roomEx(state.floor, room);
      if (id) {
        const [c] = level(EX[id].people);
        svg += `<g class="room" data-open-ex="${id}" tabindex="0" role="button" aria-label="${room} ${EX[id].title}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${col[c]}" opacity=".16" stroke="${col[c]}" stroke-width="2"/><text x="${x + 14}" y="${y + 28}" font-size="15" font-weight="700" fill="#141414">${room}</text><text x="${x + 14}" y="${y + 50}" font-size="13" fill="#141414">${EX[id].title}</text><circle cx="${x + w - 20}" cy="${y + 22}" r="7" fill="${col[c]}"/></g>`;
      } else {
        svg += `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#FFFFFF" stroke="#E0D8CB" stroke-dasharray="4 4"/><text x="${x + 14}" y="${y + 28}" font-size="15" font-weight="700" fill="#9A9184">${room}</text><text x="${x + 14}" y="${y + 50}" font-size="12.5" fill="#9A9184">換展中</text></g>`;
      }
    });
    if (state.floor === '1F') svg += `<circle cx="60" cy="182" r="7" fill="#3461ff" stroke="#fff" stroke-width="3"/>`;
    svg += '</svg>';
    $('[data-floor-plan]').innerHTML = svg;
    const here = ORDER.filter(id => EX[id].floor === state.floor);
    $('[data-floor-list]').innerHTML = here.length ? here.map(id => `<button type="button" class="floor-row" data-open-ex="${id}"><b>${EX[id].room} · ${EX[id].title}</b>${crowdPill(EX[id].people)}</button>`).join('')
      : '<p class="floor-empty">這個樓層目前沒有開放的展覽。</p>';
  }
  $('[data-floor-plan]').addEventListener('keydown', e => {
    const g = e.target.closest('[data-open-ex]');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });

  /* ---------- exhibition ---------- */
  function workRows(id, inSheet) {
    const e = EX[id];
    return e.works.map((w, i) => {
      const ok = state.scanned[id].includes(i);
      return `<button type="button" class="work-row ${ok ? '' : 'locked'}" data-work="${i}" ${inSheet ? 'data-in-sheet' : ''}>
        <span class="thumb">${art(e.style, w.seed, 120, 120)}</span>
        <div><b>${ok ? w.t : '第 ' + (i + 1) + ' 件作品'}</b><small>${ok ? w.y + ' · ' + w.m : '掃描牆上的 QR Code 解鎖'}</small></div>
        <span class="st">${ok ? (state.notes[noteKey(id, i)] ? '✓ 已留感受' : '✓ 已看') : '未掃描'}</span></button>`;
    }).join('');
  }
  function renderExhibition() {
    const e = EX[state.ex]; const n = state.scanned[state.ex].length;
    $('[data-ex-banner]').innerHTML = art(e.style, e.seed, 390, 230) + $('[data-ex-banner] .icon-btn').outerHTML;
    $('[data-ex-place]').textContent = `${e.floor} · ${e.room} 展廳`;
    $('[data-ex-title]').textContent = e.title;
    $('[data-ex-en]').textContent = e.en;
    $('[data-ex-artist]').textContent = e.artist;
    $('[data-ex-crowd]').textContent = `${level(e.people)[1]} · ${e.people} 人`;
    $('[data-ex-dates]').textContent = e.dates;
    $('[data-ex-progress]').textContent = `${n} / ${e.works.length} 已看`;
    $('[data-ex-intro]').textContent = e.intro;
    $('[data-ex-route]').textContent = e.route;
    $('[data-work-list]').innerHTML = workRows(state.ex);
    $('[data-scan-label]').textContent = n === 0 ? '到展廳了，掃描第一件作品' : n < e.works.length ? `掃描下一件作品（${n}/${e.works.length}）` : '看完了，前往展覽結尾';
    $('[data-screen="exhibition"] .dock a').setAttribute('href', n < e.works.length ? '#scan' : '#finish');
  }
  document.addEventListener('click', e => {
    const row = e.target.closest('[data-work]');
    if (!row) return;
    const i = +row.dataset.work;
    if (!state.scanned[state.ex].includes(i)) { toast('請先掃描作品旁的 QR Code'); return; }
    state.work = i; closeSheet();
    if (location.hash === '#artwork') renderArtwork(); else location.hash = 'artwork';
  });

  /* ---------- scan ---------- */
  const qrBox = $('[data-qr]');
  (function drawQR() {
    const r = rng(7); let s = ''; const n = 25, c = 8;
    const finder = (x, y) => `<rect x="${x * c}" y="${y * c}" width="${7 * c}" height="${7 * c}" fill="#111"/><rect x="${(x + 1) * c}" y="${(y + 1) * c}" width="${5 * c}" height="${5 * c}" fill="#fff"/><rect x="${(x + 2) * c}" y="${(y + 2) * c}" width="${3 * c}" height="${3 * c}" fill="#111"/>`;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const inF = (x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16);
      if (!inF && r() > .52) s += `<rect x="${x * c}" y="${y * c}" width="${c}" height="${c}" fill="#111"/>`;
    }
    qrBox.innerHTML = `<svg viewBox="0 0 ${n * c} ${n * c}">${s}${finder(0, 0)}${finder(18, 0)}${finder(0, 18)}</svg>`;
  })();
  let scanTimer;
  function nextUnscanned() { const e = EX[state.ex]; return e.works.findIndex((_, i) => !state.scanned[state.ex].includes(i)); }
  function renderScan() {
    const e = EX[state.ex]; const i = nextUnscanned();
    $('[data-vf]').classList.remove('ok');
    $('[data-scan-go]').disabled = false;
    $('[data-scan-title]').textContent = e.title;
    $('[data-vf-hint]').textContent = '對準作品旁牆上的 QR Code';
    $('[data-vf-sub]').textContent = i < 0 ? '本展作品都已掃描完成' : `${e.room} 展廳 · 第 ${i + 1} / ${e.works.length} 件`;
    $('[data-scan-go]').textContent = i < 0 ? '前往展覽結尾' : '模擬掃描';
  }
  $('[data-scan-go]').addEventListener('click', () => {
    const i = nextUnscanned();
    if (i < 0) { location.hash = 'finish'; return; }
    $('[data-scan-go]').disabled = true;
    $('[data-vf]').classList.add('ok');
    $('[data-vf-hint]').textContent = '掃描成功';
    clearTimeout(scanTimer);
    scanTimer = setTimeout(() => { state.scanned[state.ex].push(i); state.work = i; location.hash = 'artwork'; }, 650);
  });

  /* ---------- artwork ---------- */
  const feel = $('[data-feel]'), save = $('[data-feel-save]'), saved = $('[data-feel-saved]');
  let mood = '';
  function renderArtwork() {
    const id = state.ex, e = EX[id];
    if (!state.scanned[id].length) state.scanned[id].push(0);
    if (!state.scanned[id].includes(state.work)) state.work = state.scanned[id][state.scanned[id].length - 1];
    const w = e.works[state.work], n = state.scanned[id].length;
    $('[data-aw-count]').textContent = `${e.title} · ${state.work + 1}/${e.works.length}`;
    $('[data-aw-art]').innerHTML = art(e.style, w.seed, 340, 280);
    $('[data-aw-caption]').textContent = `${e.artist.split(' ')[0]}，《${w.t}》，${w.y}，${w.m}，${w.s}。作品圖為原型示意。`;
    $('[data-aw-title]').textContent = `《${w.t}》`;
    $('[data-aw-intro]').textContent = w.intro;
    $('[data-aw-process]').innerHTML = w.p.map(([h, t]) => `<li><b>${h}</b>${t}</li>`).join('');
    const note = state.notes[noteKey(id, state.work)];
    mood = note ? note.mood : '';
    feel.value = note ? note.text : '';
    saved.hidden = !note;
    renderMood(); updateFeel();
    $('[data-aw-dots]').innerHTML = e.works.map((_, i) => `<i class="${state.scanned[id].includes(i) ? 'on' : ''}"></i>`).join('');
    const next = $('[data-aw-next]');
    if (n < e.works.length) { next.textContent = `掃描下一件（${n}/${e.works.length}）`; next.setAttribute('href', '#scan'); }
    else { next.textContent = '看完這個展了，前往結尾'; next.setAttribute('href', '#finish'); }
    $('[data-aw-scroll]').scrollTop = 0;
  }
  function renderMood() {
    $('[data-mood]').innerHTML = MOODS.map(m => `<button type="button" data-m="${m}" aria-pressed="${m === mood}">${m}</button>`).join('');
  }
  $('[data-mood]').addEventListener('click', e => {
    const b = e.target.closest('[data-m]'); if (!b) return;
    mood = mood === b.dataset.m ? '' : b.dataset.m; renderMood(); updateFeel(); saved.hidden = true;
  });
  function updateFeel() {
    $('[data-feel-count]').textContent = `${feel.value.length} / 140`;
    save.disabled = !feel.value.trim() && !mood;
  }
  feel.addEventListener('input', () => { updateFeel(); saved.hidden = true; });
  save.addEventListener('click', () => {
    state.notes[noteKey(state.ex, state.work)] = { text: feel.value.trim(), mood };
    saved.hidden = false; toast('已收進你的參觀小書');
  });
  const sheet = $('[data-sheet]');
  function closeSheet() { sheet.hidden = true; }
  $('[data-open-list]').addEventListener('click', () => { $('[data-sheet-list]').innerHTML = workRows(state.ex, true); sheet.hidden = false; });
  $('[data-close-list]').addEventListener('click', closeSheet);
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });

  /* ---------- finish ---------- */
  let relOpen = -1;
  function renderFinish() {
    const id = state.ex, e = EX[id];
    if (state.scanned[id].length < e.works.length) state.scanned[id] = e.works.map((_, i) => i);
    $('[data-fin-eyebrow]').textContent = `${e.floor} · ${e.room} 展廳 · 3 / 3 件作品`;
    $('[data-fin-title]').textContent = `你看完了《${e.title}》`;
    $('[data-fin-quote]').textContent = `「${e.quote}」`;
    $('[data-fin-by]').textContent = `— ${e.artist}`;
    relOpen = -1; renderRelated();
    const nx = EX[NEXT[id]];
    const a = $('[data-next]');
    a.dataset.openEx = NEXT[id];
    a.innerHTML = `<span class="thumb">${art(nx.style, nx.seed, 170, 130)}</span><div><b>${nx.title}</b><small>${nx.floor} · ${nx.room} 展廳 · ${level(nx.people)[1]}，約 ${nx.people} 人</small></div><span class="go" aria-hidden="true">→</span>`;
  }
  function renderRelated() {
    const e = EX[state.ex];
    let h = e.related.map(([n, d, st, sd], i) => `<button type="button" class="rel ${i === relOpen ? 'open' : ''}" data-rel="${i}" aria-expanded="${i === relOpen}"><span class="thumb">${art(st, sd, 140, 140)}</span><b>${n}</b><small>${d}</small></button>`).join('');
    if (relOpen > -1) {
      const [n] = e.related[relOpen]; const target = ARTIST_EX[n];
      h += `<div class="rel-detail">${n} 的作品正在《${EX[target].title}》展出，位於 ${EX[target].floor} · ${EX[target].room} 展廳。 <button type="button" class="text-link" data-open-ex="${target}" style="color:#E7DCC7">前往看看</button></div>`;
    }
    $('[data-related]').innerHTML = h;
  }
  $('[data-related]').addEventListener('click', e => {
    const b = e.target.closest('[data-rel]'); if (!b) return;
    relOpen = relOpen === +b.dataset.rel ? -1 : +b.dataset.rel; renderRelated();
  });

  /* ---------- thanks ---------- */
  function renderThanks() {
    const seen = ORDER.filter(id => state.scanned[id].length);
    const cover = EX[seen[0] || state.ex];
    const notes = Object.entries(state.notes);
    const works = seen.reduce((s, id) => s + state.scanned[id].length, 0);
    const last = notes.length ? notes[notes.length - 1][1] : null;
    $('[data-booklet]').innerHTML = `<div class="book"><div class="bart">${art(cover.style, cover.seed, 120, 120)}</div><span>My Visit<br>TFAM · 2026</span></div>
      <div class="booklet-info"><b>你的參觀小書</b><p>${seen.length ? seen.map(id => '《' + EX[id].title + '》').join('、') : '本次參觀'}<br>${works} 件作品 · ${notes.length} 則感受</p>
      ${last ? `<p class="note-q">「${last.text || last.mood}」</p>` : ''}</div>`;
    const done = !!state.mail;
    $('[data-mail]').hidden = done; $('[data-mail-done]').hidden = !done;
    if (done) $('[data-mail-msg]').textContent = `離開後會寄到 ${state.mail}`;
    $('[data-upcoming]').innerHTML = UPCOMING.map((u, i) => `<div class="up-card"><div class="art">${art(u.style, u.seed, 400, 80)}</div><div class="info"><div><b>${u.t}</b><small>${u.d}</small></div><button type="button" class="remind" data-remind="${i}" aria-pressed="${!!state.remind[i]}">${state.remind[i] ? '✓ 已提醒' : '開展提醒'}</button></div></div>`).join('');
  }
  const mailInput = $('[data-mail-input]'), mailErr = $('[data-mail-err]');
  function submitMail() {
    const v = mailInput.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { mailErr.hidden = false; mailInput.focus(); return; }
    mailErr.hidden = true; state.mail = v; renderThanks(); toast('完成！小書將在你離開後寄出');
  }
  $('[data-mail-go]').addEventListener('click', submitMail);
  mailInput.addEventListener('keydown', e => { if (e.key === 'Enter') submitMail(); });
  mailInput.addEventListener('input', () => { mailErr.hidden = true; });
  $('[data-mail-edit]').addEventListener('click', () => { mailInput.value = state.mail; state.mail = ''; renderThanks(); mailInput.focus(); });
  $('[data-upcoming]').addEventListener('click', e => {
    const b = e.target.closest('[data-remind]'); if (!b) return;
    const i = +b.dataset.remind; state.remind[i] = !state.remind[i]; renderThanks();
    toast(state.remind[i] ? `開展時會通知你《${UPCOMING[i].t}》` : '已取消提醒');
  });

  /* ---------- routing ---------- */
  const render = { home: renderHome, map: renderMap, exhibition: renderExhibition, scan: renderScan, artwork: renderArtwork, finish: renderFinish, thanks: renderThanks };
  let lastKey = '';
  function show(key) {
    if (!keys.includes(key)) key = 'welcome';
    if (key === 'map') {
      state.floor = lastKey === 'exhibition' ? EX[state.ex].floor : '1F';
      $('[data-screen="map"] .appbar .icon-btn').setAttribute('href', lastKey === 'exhibition' ? '#exhibition' : '#home');
    }
    closeSheet(); toastEl.classList.remove('show');
    if (render[key]) render[key]();
    screens.forEach(s => { s.hidden = s.dataset.screen !== key; });
    const sc = $(`[data-screen="${key}"] .scroll`); if (sc && key !== 'artwork') sc.scrollTop = 0;
    lastKey = key;
    try { window.parent.postMessage({ source: 'tfam-prototype', screen: key }, '*'); } catch (_) { /* standalone */ }
  }
  window.addEventListener('hashchange', () => show(location.hash.slice(1)));
  show(location.hash.slice(1));
})();
