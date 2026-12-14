// 首页四个互动：能打勾的手机、说一句、每天早上一条、八种颜色。
(function () {
  const { $, $$, SKINS, mascot, applySkin, onSkin, current } = window.Xiwu;
  const now = new Date();
  const WD = ['日', '一', '二', '三', '四', '五', '六'];
  const md = (d) => `${d.getMonth() + 1}月${d.getDate()}日`;
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  // 和 App 一样：60 天以内写「12月9日」，更远写全年份
  const dayText = (d) => ((d - now) / 864e5 > 60 ? `${d.getFullYear()}年${md(d)}` : md(d));
  $('#today').textContent = `${md(now)} 星期${WD[now.getDay()]}`;
  $('#lockDate').textContent = `${md(now)} 星期${WD[now.getDay()]}`;

  // ---------- 1 能打勾的手机 ----------
  const TODO = [
    { e: '🥛', name: '鲜牛奶', line: '过期 2 天', over: true },
    { e: '🍞', name: '全麦吐司', line: '今天到期' },
    { e: '🪥', name: '牙刷头', line: '今天该换' },
    { e: '💊', name: '布洛芬', line: '30 天后到期' },
  ];
  let left = TODO.length;
  const heroMood = () => (left === 0 ? 'happy' : TODO.some((t, i) => t.over && !$$('.row')[i]?.classList.contains('done')) ? 'worry' : 'normal');
  function drawHero() {
    $('#left').textContent = left;
    $('#ringFg').style.strokeDashoffset = 163.4 * (left / TODO.length);
    $('#mascotHero').innerHTML = mascot(heroMood());
  }
  $('#rows').innerHTML = TODO.map((t, i) => `
    <button class="row" data-i="${i}" aria-pressed="false">
      <span class="tick"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></span>
      <span class="ph" aria-hidden="true">${t.e}</span>
      <span class="t"><b>${t.name}</b><small class="${t.over ? 'over' : ''}">${t.line}</small></span>
    </button>`).join('');
  $$('.row').forEach((el) => el.addEventListener('click', () => {
    $('#rows').classList.add('touched');
    const done = el.classList.toggle('done');
    el.setAttribute('aria-pressed', done);
    left += done ? -1 : 1;
    drawHero();
  }));

  // ---------- 2 说一句（App 解析规则的简化版） ----------
  const LIB = { 牛奶: 7, 鸡蛋: 30, 吐司: 5, 酸奶: 21, 牙刷头: 90, 布洛芬: null, 面包: 3, 猫粮: 30, 隐形眼镜: 30 };
  const NUM = { 一: 1, 两: 2, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
  function when(s) {
    let m;
    if (/今天/.test(s)) return addDays(now, 0);
    if (/明天/.test(s)) return addDays(now, 1);
    if (/后天/.test(s)) return addDays(now, 2);
    if ((m = s.match(/(\d+|[一两二三四五六七八九十])\s*天后/))) return addDays(now, Number(m[1]) || NUM[m[1]]);
    if ((m = s.match(/下周([一二三四五六日天])/))) { const t = '日一二三四五六'.indexOf(m[1] === '天' ? '日' : m[1]); return addDays(now, 7 - now.getDay() + t); }
    if ((m = s.match(/(\d{4})年(\d{1,2})月(?:(\d{1,2})日)?/))) return m[3] ? new Date(+m[1], m[2] - 1, +m[3]) : new Date(+m[1], +m[2], 0);
    if ((m = s.match(/(\d{1,2})月(\d{1,2})日/))) return new Date(now.getFullYear(), m[1] - 1, +m[2]);
    return null;
  }
  function parse(text) {
    const out = [];
    for (const raw of text.split(/[，,、。；;]|还有|和/).map((s) => s.trim()).filter(Boolean)) {
      const d = when(raw);
      let name = raw.replace(/买了|今天|明天|后天|下周.|\d+\s*天后|[一两二三四五六七八九十]\s*天后|\d{4}年\d{1,2}月(\d{1,2}日)?|\d{1,2}月\d{1,2}日|过期|到期|该换|的/g, '');
      let qty = 1;
      const q = name.match(/^(\d+|[一两二三四五六七八九十])\s*(盒|瓶|袋|个|包|支|罐|斤)?/);
      if (q) { qty = Number(q[1]) || NUM[q[1]] || 1; name = name.slice(q[0].length); }
      name = name.trim().slice(0, 12);
      if (!name) { if (d && out.length) out[out.length - 1].due = d; continue; }
      const days = Object.entries(LIB).find(([k]) => name.includes(k));
      out.push({ name, qty, due: d ?? (days && days[1] ? addDays(now, days[1]) : null), cycle: /该换|牙刷/.test(raw) });
    }
    return out.slice(0, 6);
  }
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function drawCards(text) {
    $('#cards').innerHTML = parse(text).map((c, i) => `<div class="card" style="animation-delay:${i * 60}ms">
      ${c.qty > 1 ? `<span class="q num">×${c.qty}</span>` : ''}<b>${esc(c.name)}</b>
      <span>${c.due ? `${dayText(c.due)}${c.cycle ? '该换' : '到期'}` : '选个日期'}</span></div>`).join('');
  }
  const sayInput = $('#sayInput');
  let sayTimer;
  sayInput.addEventListener('input', () => { clearTimeout(sayTimer); sayTimer = setTimeout(() => drawCards(sayInput.value), 180); });
  $$('[data-say]').forEach((b) => b.addEventListener('click', () => { sayInput.value = b.dataset.say; drawCards(b.dataset.say); }));
  // 一进来就有结果可看：先用第一句示例
  drawCards($('[data-say]').dataset.say);

  // ---------- 3 每天早上一条 ----------
  const PLAN = { 0: [['鲜牛奶过期 2 天', true], ['全麦吐司今天到期'], ['牙刷头今天该换']], 2: [['鸡蛋 后天到期']], 5: [['猫粮 5 天后到期'], ['酸奶 5 天后到期']] };
  function drawDay(k) {
    const items = PLAN[k];
    $$('#strip button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k == k));
    $('#lockDate').textContent = `${md(addDays(now, k))} 星期${WD[addDays(now, k).getDay()]}`;
    $('#note').classList.toggle('off', !items);
    $('#quiet').classList.toggle('on', !items);
    if (!items) return;
    $('#noteTitle').textContent = `今天 ${items.length} 件要处理`;
    $('#noteBody').textContent = items.map((x) => x[0]).join('、');
  }
  $('#strip').innerHTML = Array.from({ length: 7 }, (_, k) => {
    const d = addDays(now, k), has = PLAN[k], over = has && has.some((x) => x[1]);
    return `<button data-k="${k}" class="${has ? 'has' : ''} ${over ? 'over' : ''}" aria-pressed="false">${k === 0 ? '今' : WD[d.getDay()]}<b class="num">${d.getDate()}</b><i></i></button>`;
  }).join('');
  $$('#strip button').forEach((b) => b.addEventListener('click', () => drawDay(+b.dataset.k)));
  drawDay(0);

  // ---------- 5 八种颜色：整页换主色，图标跟着换，选择记在本机 ----------
  $('#dots').innerHTML = SKINS.map((s) => `<button class="dot" data-k="${s.key}" aria-label="${s.name}" aria-pressed="false"><span style="background:linear-gradient(135deg,${s.sw[0]} 50%,${s.sw[1]} 50%)"></span></button>`).join('');
  $$('.dot').forEach((d) => d.addEventListener('click', () => {
    applySkin(d.dataset.k, { save: true });
    const ic = $('#iconBig');
    ic.classList.add('bump');
    setTimeout(() => ic.classList.remove('bump'), 180);
  }));
  onSkin((s) => {
    $('#skinName').textContent = s.name;
    $$('.dot').forEach((d) => d.setAttribute('aria-pressed', d.dataset.k === s.key));
    $('#mascotQuiet').innerHTML = mascot('happy');
    drawHero();
  });
  if (!current()) drawHero();

  // ---------- 首屏按钮：iPhone 上架后自动换成 App Store 为主 ----------
  fetch('./downloads.json', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((m) => {
      const ios = (m?.platforms || []).find((p) => p.platform === 'ios');
      if (!ios || ios.status !== 'available' || !ios.actionUrl) return;
      const a = $('#ctaIos'), d = $('#ctaAndroid');
      a.href = ios.actionUrl;
      $('#ctaIosLabel').textContent = 'App Store';
      a.className = 'btn';
      d.className = 'btn ghost';
      a.parentNode.insertBefore(a, d);
    })
    .catch(() => {});
})();
