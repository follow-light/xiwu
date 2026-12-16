// 首页互动：能打勾的手机、说一句、每天早上一条、生日纪念日、八种颜色。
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

  // 物品插画：和 App 同一套软 3D 图（docs/design/item-art），只放首页用到的几张
  const art = (k) => `./assets/art/${k}.webp`;
  const ART = { 牛奶: 'milk', 鸡蛋: 'egg', 吐司: 'toast', 酸奶: 'yogurt', 牙刷头: 'brush', 布洛芬: 'ibu', 面包: 'bread', 猫粮: 'cat', 隐形眼镜: 'lens' };

  // ---------- 1 能打勾的手机 ----------
  const TODO = [
    { a: 'milk', name: '鲜牛奶', line: '过期 2 天', over: true },
    { a: 'toast', name: '全麦吐司', line: '今天到期' },
    { a: 'brush', name: '牙刷头', line: '今天该换' },
    { a: 'ibu', name: '布洛芬', line: '30 天后到期' },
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
      <span class="ph" aria-hidden="true"><img src="${art(t.a)}" alt=""></span>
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
  const pic = (name) => { const k = Object.entries(ART).find(([w]) => name.includes(w)); return k ? `<img class="pic" src="${art(k[1])}" alt="">` : ''; };
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function drawCards(text) {
    $('#cards').innerHTML = parse(text).map((c, i) => `<div class="card" style="animation-delay:${i * 60}ms">
      ${pic(c.name)}<div>${c.qty > 1 ? `<span class="q num">×${c.qty}</span>` : ''}<b>${esc(c.name)}</b>
      <span>${c.due ? `${dayText(c.due)}${c.cycle ? '该换' : '到期'}` : '选个日期'}</span></div></div>`).join('');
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

  // ---------- 4 生日纪念日：日期跟着今天走，永远是「还有几天」 ----------
  const DAYS = [
    { a: 'cake', name: '妈妈生日', sub: (d) => `${md(d)} · 58 岁`, n: 2 },
    { a: 'exam', name: '考研', sub: (d) => `倒数日 · ${md(d)}`, n: 10 },
    { a: 'cake', name: '外婆生日', sub: () => '农历 · 80 岁', n: 23 },
    { a: 'gift', name: '结婚纪念日', sub: (d) => `${md(d)} · 满 3 年`, n: 26 },
  ];
  $('#annivList').innerHTML = DAYS.map((x) => `<div class="ar"><img src="${art(x.a)}" alt=""><span class="t"><b>${x.name}</b><small>${x.sub(addDays(now, x.n))}</small></span><span class="n"><small>还有</small><b class="num">${x.n}</b><small>天</small></span></div>`).join('')
    + `<div class="ar"><img src="${art('vitc')}" alt=""><span class="t"><b>维生素 D</b><small>每天 08:00</small></span><span class="n"><small>按时吃</small></span></div>`;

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

  // ---------- 首屏按钮：手机上只显示这台手机能用的那个；电脑上两个都显示 ----------
  const os = window.Xiwu.os;
  const ctaA = $('#ctaAndroid'), ctaI = $('#ctaIos');
  if (os === 'ios') ctaA.hidden = true;
  if (os === 'android') ctaI.hidden = true;
  if (os === 'harmony') {
    ctaA.hidden = ctaI.hidden = true;
    const p = document.createElement('p');
    p.className = 'muted';
    p.textContent = '华为鸿蒙 NEXT（5.0 及以上）暂时还装不了惜物';
    ctaA.parentNode.append(p);
  }
  fetch('./downloads.json', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((m) => {
      const ios = (m?.platforms || []).find((p) => p.platform === 'ios');
      if (!ios || ios.status !== 'available' || !ios.actionUrl) return;
      ctaI.href = ios.actionUrl;
      $('#ctaIosLabel').textContent = 'App Store';
      if (os === 'android') return;
      ctaI.className = 'btn';
      ctaA.className = 'btn ghost';
      ctaI.parentNode.insertBefore(ctaI, ctaA);
    })
    .catch(() => {});
})();
