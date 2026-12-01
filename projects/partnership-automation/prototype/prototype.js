/* Partnership Automation — interactive prototype logic.
   Screens: #form #sort #mail #files #review #notify #summary
   Recreates a workflow that was built in Power Automate (Microsoft Forms → Excel → Outlook → cloud folders).
   All companies, people, e-mail addresses and figures here are illustrative. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stage = $('#stage');
  const screens = $$('[data-screen]');
  const ORDER = ['form', 'sort', 'mail', 'files', 'review', 'notify', 'summary'];

  /* ---------- fit 1280×800 into the frame ---------- */
  function fit() {
    const s = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
    const left = Math.max(0, (window.innerWidth - 1280 * s) / 2);
    const top = Math.max(0, (window.innerHeight - 800 * s) / 2);
    stage.style.transform = `translate(${left}px, ${top}px) scale(${s})`;
  }
  window.addEventListener('resize', fit); fit();

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toastEl = $('[data-toast]'); let tt;
  function toast(m) { toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('show'), 2000); }

  /* ---------- data ---------- */
  const TYPES = {
    techday: { name: '年度創新媒合活動', short: '媒合活動', sheet: '媒合活動', icon: '★', desc: '年度媒合活動，與各子公司需求單位面對面交流。', list: ['每年一次的大型媒合會', '入選後安排 Demo 與交流', '有機會進一步 POC'] },
    tech: { name: '子公司技術合作', short: '技術合作', sheet: '技術合作', icon: '⚙', desc: '針對子公司公開的技術需求提案，共同開發與測試。', list: ['回應公開技術需求', '共同開發、測試新技術', '可延伸為長期合作'] },
    biz: { name: '商務合作', short: '商務合作', sheet: '商務合作', icon: '🤝', desc: '產品或服務的通路、推廣與行銷合作。', list: ['產品或服務採購', '品牌、通路與活動合作', '由商務窗口評估'] }
  };
  const FIELDS = ['生成式 AI 應用', '保險科技', '銀行科技', '證券科技', '資訊安全', '永續與 ESG', '數據分析'];
  const UNITS = ['銀行', '證券', '人壽', '產險', '金控創新科技處'];
  const DEFAULT = { type: 'techday', field: '生成式 AI 應用', content: '以生成式 AI 打造理財顧問助手，協助客服快速回覆常見投資問題。', company: '栩羽數據股份有限公司', contact: '王小明', title: '產品經理', email: 'ming.wang@xuyu-data.example', agree: true };
  const SEED = {
    techday: [['P-041', '08/11 10:24', '苔原森光科技', '永續與 ESG', '陳怡君', '✓ 已收到', '通過', '產險'], ['P-043', '08/12 15:02', '蒔栗智能', '數據分析', '林育成', '✓ 已收到', '未入選', '—'], ['P-045', '08/13 09:40', '霧鈴資安', '資訊安全', '張雅婷', '尚未收到', '待審核', '—']],
    tech: [['P-042', '08/11 14:18', '橡紋運算', '銀行科技', '吳承翰', '✓ 已收到', '通過', '銀行'], ['P-046', '08/14 11:05', '汀雀系統', '證券科技', '黃柏維', '✓ 已收到', '待審核', '—']],
    biz: [['P-044', '08/12 16:30', '柚樹行銷', '永續與 ESG', '李佳穎', '尚未收到', '待審核', '—'], ['P-047', '08/14 17:12', '綿貓支付', '銀行科技', '周子豪', '✓ 已收到', '通過', '銀行']]
  };

  /* ---------- state ---------- */
  let S;
  function fresh(keepType) {
    S = { ...DEFAULT, type: keepType || DEFAULT.type, id: 'P-048', time: '08/15 10:32', submitted: false, sorted: false, mailOpen: 'confirm',
      subject: '', attachments: { proposal: true, flow: false }, mailSent: false, filed: false, subjectOk: true,
      decision: '待審核', unit: '', reviewed: false, notified: false, auto: 0, done: {}, runs: {}, sheetTab: null, folder: null, sentTab: 0, sentMails: [] };
    S.subject = subjectFor();
  }
  const T = () => TYPES[S.type];
  const shortCo = () => S.company.replace(/股份有限公司|有限公司|公司/g, '') || S.company;
  const subjectFor = () => `【${TYPES[S.type].short}】${S.company}_提案`;
  function addAuto(n) { S.auto += n; $('[data-auto-count]').textContent = S.auto; }
  fresh();

  /* ---------- top steps ---------- */
  const STEP_META = [['form', 'ext', '填寫表單'], ['sort', 'auto', '報名分流'], ['mail', 'ext', '寄企劃書'], ['files', 'auto', '收集附件'], ['review', 'int', '內部審核'], ['notify', 'auto', '自動寄信'], ['summary', 'int', '流程總覽']];
  $('[data-steps]').innerHTML = STEP_META.map(([k, r, l], i) => `<button type="button" class="step ${r}" data-step="${k}"><span class="n"><i>${i + 1}</i></span><span>${l}</span></button>`).join('');
  $('[data-steps]').addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (b) location.hash = b.dataset.step; });
  function paintSteps(cur) {
    $$('[data-step]').forEach(b => { b.classList.toggle('on', b.dataset.step === cur); b.classList.toggle('done', !!S.done[b.dataset.step] && b.dataset.step !== cur); });
  }

  /* ---------- deep-link helper: fill in what earlier steps would have done ---------- */
  function ensure(key) {
    const i = ORDER.indexOf(key), at = k => ORDER.indexOf(k);
    if (i > at('form') && !S.submitted) { S.submitted = true; S.done.form = true; }
    if (i > at('sort') && !S.sorted) { S.sorted = true; S.done.sort = true; S.runs.sort = 'done'; addAuto(3); }
    if (i > at('mail') && !S.mailSent) { S.mailSent = true; S.done.mail = true; S.subject = subjectFor(); S.subjectOk = true; }
    if (i > at('files') && !S.filed) { S.filed = true; S.done.files = true; S.runs.files = 'done'; addAuto(4); }
    if (i > at('review') && !S.reviewed) { S.reviewed = true; S.decision = '通過'; S.unit = '人壽'; S.done.review = true; }
    if (i > at('notify') && !S.notified) { S.notified = true; S.done.notify = true; S.runs.notify = 'done'; buildSent(); addAuto(S.sentMails.length + 1); }
  }

  /* ================= 02 form ================= */
  const form = $('[data-form]');
  $('[data-f="field"]').innerHTML = FIELDS.map(f => `<option>${f}</option>`).join('');
  function renderForm() {
    $('[data-type-opts]').innerHTML = Object.entries(TYPES).map(([k, t]) => `<label class="type-opt ${S.type === k ? 'on' : ''}"><input type="radio" name="type" value="${k}" ${S.type === k ? 'checked' : ''}><b>${t.short}</b><small>${t.desc}</small></label>`).join('');
    ['field', 'content', 'company', 'contact', 'title', 'email'].forEach(k => { $(`[data-f="${k}"]`).value = S[k]; });
    $('[data-f="agree"]').checked = S.agree;
    $$('.invalid', form).forEach(x => x.classList.remove('invalid'));
    $('[data-form-err]').hidden = true;
    $('[data-sent-modal]').hidden = true;
  }
  $('[data-type-opts]').addEventListener('change', e => { S.type = e.target.value; S.subject = subjectFor(); $$('.type-opt').forEach(l => l.classList.toggle('on', $('input', l).checked)); });
  form.addEventListener('input', e => { const k = e.target.dataset.f; if (!k) return; S[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; e.target.classList.remove('invalid'); if (k === 'company') S.subject = subjectFor(); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const req = ['content', 'company', 'contact', 'email'];
    const bad = req.filter(k => !String(S[k]).trim());
    if (S.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(S.email)) bad.push('email');
    bad.forEach(k => $(`[data-f="${k}"]`).classList.add('invalid'));
    const err = $('[data-form-err]');
    if (bad.length) { err.textContent = '請完成標示紅框的必填欄位（Email 需為有效格式）。'; err.hidden = false; return; }
    if (!S.agree) { err.textContent = '請勾選「我了解，送出後會另外寄送書面資料」。'; err.hidden = false; return; }
    err.hidden = true;
    // a new submission restarts everything downstream
    Object.assign(S, { submitted: true, sorted: false, mailSent: false, filed: false, reviewed: false, notified: false, decision: '待審核', unit: '', runs: {}, sentMails: [], sheetTab: null, folder: null, mailOpen: 'confirm' });
    S.done = { form: true }; S.auto = 0; addAuto(0); S.subject = subjectFor();
    $('[data-sent-text]').innerHTML = `感謝 <b>${esc(S.company)}</b> 申請「${T().name}」。<br>申請編號 ${S.id}，確認信會寄到 ${esc(S.email)}。`;
    $('[data-sent-modal]').hidden = false; paintSteps('form');
  });

  /* ================= flow engine ================= */
  const timers = {};
  function runFlow(key, nodes, onDone, instant) {
    clearTimeout(timers[key]);
    const box = $(`[data-flow="${key}"]`);
    const next = $(`[data-next-btn="${key}"]`);
    box.innerHTML = nodes.map(n => `<li class="node ${n.skip ? 'skip' : ''}"><span class="ni">${n.ic}</span><div class="nb"><b>${n.t}<span class="kd">${n.kind}</span></b><small>${n.d}</small>${n.branch ? `<span class="branch">${n.branch}</span>` : ''}</div></li>`).join('');
    const items = $$('.node', box);
    if (instant) { items.forEach((li, i) => li.classList.add(nodes[i].skip ? 'skip' : nodes[i].warn ? 'warn' : 'done')); next.classList.remove('wait'); onDone(true); return; }
    next.classList.add('wait');
    let i = 0, last = -1;
    const tick = () => {
      if (last > -1) { items[last].classList.remove('run'); items[last].classList.add(nodes[last].warn ? 'warn' : 'done'); }
      while (i < items.length && nodes[i].skip) i++;
      if (i >= items.length) { next.classList.remove('wait'); onDone(false); return; }
      items[i].classList.add('run'); items[i].scrollIntoView({ block: 'nearest' });
      last = i; i++; timers[key] = setTimeout(tick, 520);
    };
    timers[key] = setTimeout(tick, 250);
  }

  /* ================= 03 sort ================= */
  function sortNodes() {
    return [
      { ic: '⚡', kind: '觸發條件', t: 'Forms 收到新的填答', d: `${S.id} · ${esc(S.company)}` },
      { ic: '⤓', kind: '動作', t: '取得回應詳細資料', d: '讀取合作類型、領域、聯絡人等 8 個欄位' },
      { ic: '⑂', kind: '條件判斷', t: '檢視填答的合作類型', d: '依三種合作類型分成三條路徑', branch: `→ ${T().short}` },
      { ic: '▦', kind: '動作', t: `寫入 Excel「${T().sheet}」工作表`, d: '新增一列並標記「待審核」' },
      { ic: '✉', kind: '動作', t: '寄送確認信給申請者', d: `表單填寫確認／企劃書寄件提醒 → ${esc(S.email)}` },
      { ic: '🔔', kind: '動作', t: '通知內部人員', d: '在團隊頻道通知有新的申請' }
    ];
  }
  function renderSheet() {
    const tab = S.sheetTab || S.type;
    $('[data-sheet-tabs]').innerHTML = Object.entries(TYPES).map(([k, t]) => `<button type="button" role="tab" aria-selected="${k === tab}" data-tab="${k}">${t.sheet}${k === S.type && S.runs.sort === 'done' ? '<span class="badge">+1</span>' : ''}</button>`).join('');
    const rows = SEED[tab].map(r => ({ r, mine: false }));
    if (tab === S.type && S.runs.sort === 'done') rows.push({ r: [S.id, S.time, shortCo(), S.field, S.contact, S.filed ? '✓ 已收到' : '尚未收到', S.reviewed ? S.decision : '待審核', S.reviewed && S.decision === '通過' ? S.unit : '—'], mine: true });
    const pill = v => v === '通過' ? `<span class="pill ok">通過</span>` : v === '未入選' ? `<span class="pill bad">未入選</span>` : v === '待審核' ? `<span class="pill wait">待審核</span>` : esc(v);
    $('[data-sheet]').innerHTML = `<table><thead><tr><th class="rn"></th><th>編號</th><th>送出時間</th><th>公司</th><th>合作領域</th><th>聯絡人</th><th>企劃書</th><th>審核結果</th><th>轉交單位</th></tr></thead><tbody>${rows.map(({ r, mine }, i) => `<tr class="${mine ? 'new' : ''}"><td class="rn">${i + 2}</td>${r.map((c, j) => `<td>${j === 6 ? pill(c) : esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    $('[data-sheet-note]').textContent = S.runs.sort === 'done' ? (tab === S.type ? `✓ 新申請已自動寫入「${T().sheet}」工作表，不需要人工複製貼上。` : `這是「${TYPES[tab].sheet}」工作表；新申請在「${T().sheet}」。`) : '流程執行中…';
  }
  $('[data-sheet-tabs]').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { S.sheetTab = b.dataset.tab; renderSheet(); } });
  function enterSort(rerun) {
    const first = S.runs.sort !== 'done';
    if (rerun) S.runs.sort = '';
    S.sheetTab = null; renderSheet();
    runFlow('sort', sortNodes(), instant => {
      if (first) addAuto(3);
      S.runs.sort = 'done'; S.sorted = true; S.done.sort = true; renderSheet(); paintSteps('sort');
      if (!instant) toast('功能一完成：已分流、寫入總表並寄出確認信');
    }, !rerun && S.runs.sort === 'done');
  }

  /* ================= 04 mail ================= */
  const MAILBOX = 'partnership@innovation-partners.example.com';
  function renderMail() {
    const items = [{ k: 'confirm', from: '創新合作平台', time: '10:33', subj: `【${T().short}】表單填寫確認／寄件提醒`, prev: `${S.contact} 您好，我們已收到您的申請…`, auto: true }];
    if (S.notified) S.sentMails.filter(m => m.toApplicant).forEach((m, i) => items.unshift({ k: 'result' + i, from: '創新合作平台', time: '16:05', subj: m.subj, prev: m.prev, auto: true }));
    $('[data-inbox-count]').textContent = items.length;
    $('[data-sent-count]').textContent = S.mailSent ? 1 : 0;
    if (!items.find(x => x.k === S.mailOpen)) S.mailOpen = items[0].k;
    $('[data-mail-list]').innerHTML = items.map(m => `<button type="button" class="mail-item ${m.k === S.mailOpen ? 'on' : ''}" data-mail-k="${m.k}"><span class="from">${m.from}<span>${m.time}</span></span><span class="subj">${esc(m.subj)}</span><span class="prev">${esc(m.prev)}</span>${m.auto ? '<span class="pill auto auto-chip">由自動化流程寄出</span>' : ''}</button>`).join('');
    const read = $('[data-mail-read]');
    if (S.mailOpen.startsWith('result')) {
      const m = S.sentMails.filter(x => x.toApplicant)[+S.mailOpen.slice(6)];
      read.innerHTML = `<h2>${esc(m.subj)}</h2><div class="meta-row"><span class="avatar">OI</span><span>創新合作平台 &lt;${MAILBOX}&gt;<br>寄給 ${esc(S.email)}</span></div><div class="mail-body">${m.body}</div>`;
      return;
    }
    read.innerHTML = `<h2>【${T().short}】表單填寫確認／寄件提醒</h2>
      <div class="meta-row"><span class="avatar">OI</span><span>創新合作平台 &lt;${MAILBOX}&gt;<br>寄給 ${esc(S.email)}</span><span class="pill auto" style="margin-left:auto">自動寄出</span></div>
      <div class="mail-body"><p>${esc(S.contact)} 您好：</p><p>感謝 ${esc(S.company)} 申請「${T().name}」，我們已收到您的表單（編號 ${S.id}）。為了加快審核，請完成以下步驟：</p>
      <p class="box">請將企劃書／開發與技術流程寄到 <b>${MAILBOX}</b><br>主旨格式：<b>【${T().short}】公司名稱_提案</b></p><p>審核完成後，系統會再寄信通知您結果。</p></div>
      ${S.mailSent ? `<div class="sent-box"><span class="ok-ring">✓</span><span>已寄出「${esc(S.subject)}」${S.subjectOk ? '' : '（主旨格式不符）'}</span><a class="primary" href="#files">看系統如何收件 →</a></div>` : `
      <div class="compose">
        <h3><span class="role-tag ext">申請者</span>回覆：寄送企劃書</h3>
        <div class="c-row"><label>收件者</label><span class="fixed">${MAILBOX}</span></div>
        <div class="c-row"><label for="subj">主旨</label><input id="subj" data-subject value="${esc(S.subject)}"></div>
        <div class="c-row"><label>附件</label><div class="att-row"><button type="button" class="att" data-att="proposal" aria-pressed="${S.attachments.proposal}">📎 提案簡報.pdf</button><button type="button" class="att" data-att="flow" aria-pressed="${S.attachments.flow}">📎 開發與技術流程.pdf</button></div></div>
        <p class="c-err" data-c-err hidden></p>
        <div class="c-foot"><small>試試把主旨改成別的格式，看看流程怎麼處理例外。</small><button type="button" class="primary" data-send>傳送</button></div>
      </div>`}`;
  }
  $('[data-mail-list]').addEventListener('click', e => { const b = e.target.closest('[data-mail-k]'); if (b) { S.mailOpen = b.dataset.mailK; renderMail(); } });
  $('[data-mail-read]').addEventListener('input', e => { if (e.target.matches('[data-subject]')) S.subject = e.target.value; });
  $('[data-mail-read]').addEventListener('click', e => {
    const a = e.target.closest('[data-att]');
    if (a) { S.attachments[a.dataset.att] = !S.attachments[a.dataset.att]; a.setAttribute('aria-pressed', S.attachments[a.dataset.att]); return; }
    if (e.target.closest('[data-send]')) {
      const err = $('[data-c-err]');
      if (!S.attachments.proposal && !S.attachments.flow) { err.textContent = '請至少附上一個檔案。'; err.hidden = false; return; }
      if (!S.subject.trim()) { err.textContent = '請填寫主旨。'; err.hidden = false; return; }
      S.subjectOk = S.subject.trim().startsWith(`【${T().short}】`) && S.subject.includes('_提案');
      S.mailSent = true; S.done.mail = true; S.filed = false; S.runs.files = '';
      renderMail(); paintSteps('mail'); toast('企劃書已寄出');
    }
  });

  /* ================= 05 files ================= */
  const atts = () => Object.entries(S.attachments).filter(([, v]) => v).map(([k]) => k === 'proposal' ? '提案簡報' : '開發與技術流程');
  const fileName = n => `${T().short}_${shortCo()}_${n}_0815.pdf`;
  function filesNodes() {
    const ok = S.subjectOk;
    return [
      { ic: '⚡', kind: '觸發條件', t: '合作信箱收到新郵件', d: `主旨：${esc(S.subject)} · ${atts().length} 個附件` },
      { ic: '⌕', kind: '條件判斷', t: '檢視 Email 主旨格式', d: '是否符合「【合作類型】公司名稱_提案」', branch: ok ? '→ 格式正確' : '→ 格式不符', warn: !ok },
      { ic: '⑂', kind: '條件判斷', t: '判斷合作類別', d: ok ? `主旨標籤為【${T().short}】` : '無法判斷類別', branch: ok ? `→ ${T().short} 資料夾` : '', skip: !ok },
      { ic: '⤓', kind: '動作', t: '下載附件並存入對應資料夾', d: ok ? `合作申請資料 / ${T().sheet}` : '略過', skip: !ok },
      { ic: '✎', kind: '動作', t: '將附件更名為統一格式', d: '合作類型_公司_文件名稱_日期.pdf', skip: !ok },
      { ic: '▦', kind: '動作', t: '更新總表「企劃書」欄位', d: '標記為「✓ 已收到」', skip: !ok },
      { ic: '⚑', kind: '例外處理', t: '移到「待確認」並通知內部人員', d: '由人工確認類別後再歸檔', skip: ok, warn: !ok }
    ];
  }
  const FOLDERS = ['媒合活動', '技術合作', '商務合作', '待確認'];
  const OLD = { '媒合活動': [['媒合活動_苔原森光科技_提案簡報_0811.pdf', '08/11'], ['媒合活動_蒔栗智能_提案簡報_0812.pdf', '08/12']], '技術合作': [['技術合作_橡紋運算_開發與技術流程_0811.pdf', '08/11']], '商務合作': [['商務合作_綿貓支付_提案簡報_0814.pdf', '08/14']], '待確認': [] };
  function target() { return S.subjectOk ? T().sheet : '待確認'; }
  function renderDrive() {
    const tgt = target(); const cur = S.folder || tgt; const ready = S.runs.files === 'done';
    $('[data-tree]').innerHTML = `<button type="button" disabled>📁 合作申請資料</button>` + FOLDERS.map(f => {
      const n = OLD[f].length + (ready && f === tgt ? atts().length : 0);
      return `<button type="button" class="child ${f === cur ? 'on' : ''}" data-folder="${f}">📁 ${f}${ready && f === tgt ? '<span class="new-dot"></span>' : ''}<span class="cnt">${n}</span></button>`;
    }).join('');
    let rows = OLD[cur].map(([n, d]) => `<tr><td><span class="fname"><span class="ext-ic">PDF</span>${n}</span></td><td>${d}</td><td>自動歸檔</td></tr>`).join('');
    if (ready && cur === tgt) rows = atts().map(n => `<tr class="new"><td><span class="fname"><span class="ext-ic">PDF</span><span>${esc(S.subjectOk ? fileName(n) : n + '.pdf')}<span class="was">${S.subjectOk ? `原檔名：${n}.pdf` : '主旨格式不符，等待人工確認'}</span></span></span></td><td>08/15</td><td>${S.subjectOk ? '自動歸檔' : '待確認'}</td></tr>`).join('') + rows;
    $('[data-files]').innerHTML = rows ? `<table><thead><tr><th>名稱</th><th>修改日期</th><th>狀態</th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="empty">這個資料夾目前沒有檔案</p>';
    $('[data-mail-mini]').innerHTML = `<span class="app-ic ol sm">O</span><span>來自 <b>${esc(S.email)}</b>：「${esc(S.subject)}」</span>`;
  }
  $('[data-tree]').addEventListener('click', e => { const b = e.target.closest('[data-folder]'); if (b) { S.folder = b.dataset.folder; renderDrive(); } });
  function enterFiles(rerun) {
    const first = S.runs.files !== 'done';
    if (rerun) S.runs.files = '';
    S.folder = null; renderDrive();
    runFlow('files', filesNodes(), instant => {
      if (first) addAuto(S.subjectOk ? 4 : 2);
      S.runs.files = 'done'; S.filed = S.subjectOk; S.done.files = true; renderDrive(); paintSteps('files');
      if (!instant) toast(S.subjectOk ? '功能三完成：附件已歸檔並重新命名' : '主旨格式不符：已移到「待確認」並通知內部人員');
    }, !rerun && S.runs.files === 'done');
  }

  /* ================= 06 review ================= */
  function renderReview() {
    $('[data-review-sheet]').textContent = `· ${T().sheet} 工作表`;
    const rows = SEED[S.type].map(r => `<tr><td class="rn"></td>${r.slice(0, 6).map(c => `<td>${esc(c)}</td>`).join('')}<td>${r[6] === '通過' ? '<span class="pill ok">通過</span>' : r[6] === '未入選' ? '<span class="pill bad">未入選</span>' : '<span class="pill wait">待審核</span>'}</td><td>${esc(r[7])}</td></tr>`);
    const unitDis = S.decision !== '通過';
    rows.push(`<tr class="mine"><td class="rn">▶</td><td>${S.id}</td><td>${S.time}</td><td>${esc(shortCo())}</td><td>${esc(S.field)}</td><td>${esc(S.contact)}</td><td>${S.filed ? '✓ 已收到' : '<span class="pill wait">待確認</span>'}</td>
      <td><select data-decision aria-label="審核結果">${['待審核', '通過', '未入選'].map(o => `<option ${o === S.decision ? 'selected' : ''}>${o}</option>`).join('')}</select></td>
      <td><select data-unit aria-label="轉交單位" ${unitDis ? 'disabled' : ''}><option value="">請選擇</option>${UNITS.map(u => `<option ${u === S.unit ? 'selected' : ''}>${u}</option>`).join('')}</select></td></tr>`);
    $('[data-review-table]').innerHTML = `<table><thead><tr><th class="rn"></th><th>編號</th><th>送出時間</th><th>公司</th><th>合作領域</th><th>聯絡人</th><th>企劃書</th><th>審核結果</th><th>轉交單位</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
    updateReviewBar();
  }
  function updateReviewBar() {
    const ready = S.decision === '未入選' || (S.decision === '通過' && S.unit);
    $('[data-review-save]').disabled = !ready;
    $('[data-review-mine]').innerHTML = S.decision === '待審核' ? `請在 <b>${S.id} ${esc(shortCo())}</b> 這一列選擇審核結果。` :
      S.decision === '通過' ? (S.unit ? `儲存後，流程會寄出<b>通過通知</b>給申請者，並把資料轉交給<b>${S.unit}</b>窗口。` : '請選擇要轉交的子公司單位。') :
        '儲存後，流程會寄出<b>未入選通知</b>給申請者，並保留資料供未來活動使用。';
  }
  $('[data-review-table]').addEventListener('change', e => {
    if (e.target.matches('[data-decision]')) { S.decision = e.target.value; if (S.decision !== '通過') S.unit = ''; renderReview(); }
    if (e.target.matches('[data-unit]')) { S.unit = e.target.value; updateReviewBar(); }
  });
  $('[data-review-save]').addEventListener('click', () => { S.reviewed = true; S.done.review = true; S.notified = false; S.runs.notify = ''; location.hash = 'notify'; });

  /* ================= 07 notify ================= */
  function buildSent() {
    const pass = S.decision === '通過';
    S.sentMails = pass ? [
      { tab: '給申請者', toApplicant: true, to: S.email, subj: `【${T().short}】報名審核結果通知`, prev: '恭喜您的申請已通過初步審核…', body: `<p>${esc(S.contact)} 您好：</p><p>恭喜 ${esc(S.company)} 的申請已通過初步審核！我們已將您的資料轉交給 <b>${S.unit}</b> 的合作窗口，對方將於 7 個工作天內與您聯繫，安排後續交流。</p><p class="box">申請編號：${S.id}<br>合作類型：${T().name}</p><p>如有任何問題，歡迎直接回覆此信。</p>` },
      { tab: `給${S.unit}窗口`, to: `${S.unit} 合作窗口`, subj: `【新增申請者】${shortCo()}｜${S.field}`, body: `<p>${S.unit}合作窗口您好：</p><p>有一位新的申請者通過初步審核，資料如下，請於 7 個工作天內與對方聯繫。</p><p class="box">公司：${esc(S.company)}<br>聯絡人：${esc(S.contact)}（${esc(S.title)}）<br>Email：${esc(S.email)}<br>合作內容：${esc(S.content)}</p><p>企劃書已存放於「合作申請資料 / ${T().sheet}」資料夾。</p>` },
      { tab: '給創新科技處', to: '金控創新科技處', subj: `【名單更新】${T().short} 新增通過名單`, body: `<p>本週新增 1 位通過審核的申請者（${esc(shortCo())}，轉交 ${S.unit}）。最新名單已更新於「合作申請總表」。</p>` }
    ] : [
      { tab: '給申請者', toApplicant: true, to: S.email, subj: `【${T().short}】報名審核結果通知`, prev: '感謝您的申請，很遺憾這次未能入選…', body: `<p>${esc(S.contact)} 您好：</p><p>感謝 ${esc(S.company)} 的申請。經過審核，這次未能入選，但我們已保留您的資料，未來若有合適的需求或活動，會再主動與您聯繫。</p><p>也歡迎持續關注平台上的最新合作需求。</p>` }
    ];
  }
  function notifyNodes() {
    const pass = S.decision === '通過';
    return [
      { ic: '⚡', kind: '觸發條件', t: '總表的審核欄位被更新', d: `${S.id} · 審核結果「${S.decision}」` },
      { ic: '⑂', kind: '條件判斷', t: '審核結果是否通過？', d: '依結果套用不同的信件範本', branch: pass ? '→ 通過' : '→ 未入選' },
      { ic: '✉', kind: '動作', t: '寄送結果通知給申請者', d: `→ ${esc(S.email)}` },
      { ic: '✉', kind: '動作', t: `通知${pass ? S.unit : '子公司'}有新增申請者`, d: '附上申請資料與企劃書位置', skip: !pass },
      { ic: '✉', kind: '動作', t: '通知創新科技處更新名單', d: '提供最新通過名單', skip: !pass },
      { ic: '▦', kind: '動作', t: '更新總表狀態', d: pass ? '標記「已通知・已轉交」' : '標記「已通知」' }
    ];
  }
  function renderSent() {
    const done = S.runs.notify === 'done';
    $('[data-notify-count]').textContent = done ? `· 共 ${S.sentMails.length} 封` : '';
    $('[data-sent-tabs]').innerHTML = done ? S.sentMails.map((m, i) => `<button type="button" role="tab" aria-selected="${i === S.sentTab}" data-sent-i="${i}">✉ ${m.tab}</button>`).join('') : '';
    const m = S.sentMails[S.sentTab];
    $('[data-sent-mail]').innerHTML = done && m ? `<h3>${esc(m.subj)}</h3><p class="to">寄件者：創新合作平台（自動）　收件者：${esc(m.to)}</p><div class="mail-body">${m.body}</div>` : '<p class="waiting">流程執行中，信件將在這裡出現…</p>';
  }
  $('[data-sent-tabs]').addEventListener('click', e => { const b = e.target.closest('[data-sent-i]'); if (b) { S.sentTab = +b.dataset.sentI; renderSent(); } });
  function enterNotify(rerun) {
    const first = S.runs.notify !== 'done';
    if (rerun) S.runs.notify = '';
    if (first || rerun) buildSent();
    S.sentTab = 0; renderSent();
    runFlow('notify', notifyNodes(), instant => {
      if (first) addAuto(S.sentMails.length + 1);
      S.runs.notify = 'done'; S.notified = true; S.done.notify = true; renderSent(); paintSteps('notify');
      if (!instant) toast(`功能二完成：已自動寄出 ${S.sentMails.length} 封信`);
    }, !rerun && S.runs.notify === 'done');
  }

  /* ================= 08 summary ================= */
  function renderSummary() {
    const pass = S.decision === '通過';
    const TL = [
      ['int', '內部人員上架需求', '在網站發布子公司合作需求與年度媒合活動'],
      ['ext', '外部人員瀏覽網頁', '在合作網站了解需求，點擊「合作申請」'],
      ['ext', '完成報名／提案', `填寫統一申請表單（${T().short}）並寄出企劃書`],
      ['auto', '自動化系統分類', `依合作類型寫入「${T().sheet}」工作表`],
      ['auto', '通知內部人員', '有新申請時自動通知'],
      ['auto', '回信給外部人員', '確認收到報名，提醒寄送企劃書'],
      ['auto', '收集企劃書', S.subjectOk ? '附件自動歸檔並重新命名' : '主旨不符，移到「待確認」由人工處理'],
      ['int', '內部人員審核', `在總表選擇「${S.decision}」${pass ? '並轉交 ' + S.unit : ''}`],
      ['auto', '自動發送結果', `寄出 ${S.sentMails.length} 封通知信`],
      ['int', '子公司最終聯繫', pass ? `${S.unit}窗口與申請者聯繫` : '本次未入選，資料保留']
    ];
    $('[data-timeline]').innerHTML = TL.map(([r, t, d], i) => `<li class="tl ${r}"><span class="tn">${i + 1}</span><span><b>${t}</b><small>${esc(d)}</small></span><span class="st">${r === 'auto' ? '<span class="pill auto">自動</span>' : ''}</span></li>`).join('');
    $('[data-sum-auto]').textContent = S.auto;
    $('[data-sum-case]').innerHTML = `這次的申請：<b>${esc(shortCo())}</b> · ${T().short}<br>審核結果：${S.decision}${pass ? '，轉交 ' + S.unit : ''}<br>企劃書：${S.subjectOk ? '自動歸檔' : '待人工確認'}`;
  }
  $('[data-try-other]').addEventListener('click', () => {
    const keys = Object.keys(TYPES); const nxt = keys[(keys.indexOf(S.type) + 1) % keys.length];
    fresh(nxt); addAuto(0); renderForm(); location.hash = 'form'; toast(`已切換為「${TYPES[nxt].short}」，送出表單再試一次`);
  });
  $$('[data-reset]').forEach(b => b.addEventListener('click', () => { fresh(); addAuto(0); renderForm(); if (location.hash === '#form') show('form'); else location.hash = 'form'; }));

  /* ---------- rerun buttons ---------- */
  $$('[data-rerun]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.rerun; ({ sort: enterSort, files: enterFiles, notify: enterNotify })[k](true); }));

  /* ---------- routing ---------- */
  function show(key) {
    if (!ORDER.includes(key)) key = 'form';
    Object.values(timers).forEach(clearTimeout); toastEl.classList.remove('show');
    ensure(key);
    if (key === 'form') renderForm();
    if (key === 'sort') enterSort(false);
    if (key === 'mail') renderMail();
    if (key === 'files') enterFiles(false);
    if (key === 'review') renderReview();
    if (key === 'notify') enterNotify(false);
    if (key === 'summary') { S.done.summary = true; renderSummary(); }
    screens.forEach(s => { s.hidden = s.dataset.screen !== key; });
    paintSteps(key);
    try { window.parent.postMessage({ source: 'partnership-prototype', screen: key }, '*'); } catch (_) { /* standalone */ }
  }
  window.addEventListener('hashchange', () => show(location.hash.slice(1)));
  show(location.hash.slice(1));
})();
