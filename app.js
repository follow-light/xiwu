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
    { a: 'toast', name: '全麦吐司', place: '橱柜', line: '过期 1 天', over: true },
    { a: 'milk', name: '鲜牛奶', place: '冰箱 · × 2', line: '今天到期' },
    { a: 'brush', name: '牙刷头', place: '浴室', line: '今天该换' },
  ];
  $('#rows').innerHTML = TODO.map((t) => `
    <button class="row" aria-pressed="false">
      <span class="tick"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></span>
      <span class="ph" aria-hidden="true"><img src="${art(t.a)}" alt=""></span>
      <span class="t"><b>${t.name}</b><small>${t.place}</small></span>
      <span class="due${t.over ? ' over' : ''}">${t.line}</span>
    </button>`).join('') + `
    <div class="coming"><img src="${art('egg')}" width="38" height="38" alt="">
      <div><b>快到了 2 件</b><small>鸡蛋、原味酸奶</small></div></div>`;
  const rows = $$('#rows button');
  function drawHero() {
    const remaining = rows.filter((el) => el.getAttribute('aria-pressed') === 'false');
    const left = remaining.length;
    $('#left').textContent = left || '都处理好了';
    $('#todoLabel').hidden = !left;
    $('#ringText').textContent = `${TODO.length - left}/${TODO.length}`;
    $('#ringFg').style.strokeDashoffset = 163.4 * (left / TODO.length);
    const overdue = remaining.some((el) => el.querySelector('.over'));
    $('#mascotHero').innerHTML = mascot(left === 0 ? 'happy' : overdue ? 'worry' : 'normal');
    $('#demoTip').textContent = left === TODO.length ? '点一下物品，试试勾掉今天的待办' : '再点一次已勾选的物品，撤销操作';
  }
  rows.forEach((el) => el.addEventListener('click', () => {
    $('#rows').classList.add('touched');
    el.setAttribute('aria-pressed', el.classList.toggle('done'));
    drawHero();
  }));

  // ---------- 2 说一句（App 解析规则的简化版） ----------
  const LIB = { 牛奶: 7, 鸡蛋: 30, 吐司: 5, 酸奶: 21, 牙刷头: 90, 布洛芬: null, 面包: 3, 猫粮: 30, 隐形眼镜: 30 };
  const NUM = { 一: 1, 两: 2, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
  const cnNum = (s) => {
    if (/^\d+$/.test(s)) return Number(s);
    const m = s.match(/^([二两三四五六七八九])?十([一二三四五六七八九])?$/);
    return m ? (NUM[m[1]] ?? 1) * 10 + (NUM[m[2]] ?? 0) : NUM[s];
  };
  const after = /(\d+|[一两二三四五六七八九十]{1,3})\s*(天|周|个月)(?:以|之)?后/;
  const weekDay = /(下下|下|本|这)?个?(?:周|星期|礼拜)([一二三四五六日天])/;
  const fullDate = /(?:(\d{4})[年./-])?(\d{1,2})[月./-](\d{1,2})(?!\d|\s*(?:升|毫升|ml|l|kg|g|克|斤|元|块|米|cm|个|盒|包|瓶|袋))[日号]?/i;
  const monthOnly = /(?:\d{4}年)?\d{1,2}月(?!\d)/;
  // undefined 表示没有给日期，null 表示用户给了时间但需要核对，不能套常用天数。
  function when(s) {
    let m;
    if (/今天(?!\s*(?:刚|又|去|在)?(?:买|囤|拿|收|到货))/.test(s)) return addDays(now, 0);
    if (/明天/.test(s)) return addDays(now, 1);
    if (/大后天/.test(s)) return addDays(now, 3);
    if (/后天/.test(s)) return addDays(now, 2);
    if ((m = s.match(after))) {
      const n = cnNum(m[1]);
      if (!n || n > 36500) return null;
      if (m[2] !== '个月') return addDays(now, n * (m[2] === '周' ? 7 : 1));
      const last = new Date(now.getFullYear(), now.getMonth() + n + 1, 0);
      last.setDate(Math.min(now.getDate(), last.getDate()));
      return last;
    }
    // 放在「N 周后」之后。没说哪周、这周又已经过了的，算下周（和 App 一致）
    if ((m = s.match(weekDay))) {
      const weekday = now.getDay() || 7;
      const target = '一二三四五六日'.indexOf(m[2] === '天' ? '日' : m[2]) + 1;
      const weeks = m[1] === '下下' ? 2 : m[1] === '下' || (!m[1] && target < weekday) ? 1 : 0;
      return addDays(now, target - weekday + 7 * weeks);
    }
    if ((m = s.match(fullDate))) {
      let year = m[1] ? Number(m[1]) : now.getFullYear();
      const month = Number(m[2]) - 1, day = Number(m[3]);
      let date = new Date(year, month, day);
      if (!m[1] && date < addDays(now, -30)) date = new Date(++year, month, day);
      return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day ? date : null;
    }
    if (monthOnly.test(s)) return null;
  }
  function parse(text) {
    const out = [];
    for (const raw of text.split(/[，,、。；;]|还有|和/).map((s) => s.trim()).filter(Boolean)) {
      const d = when(raw);
      let name = raw.replace(after, '').replace(weekDay, '').replace(fullDate, '').replace(monthOnly, '')
        .replace(/买了|今天|明天|大后天|后天|过期|到期|该换|的/g, '');
      const q = name.match(/^(\d+(?![\d.]|\s*(?:升|毫升|ml|l|kg|g|克))|[一两二三四五六七八九十])\s*(盒|瓶|袋|个|包|支|罐|斤)?/);
      const qty = q ? Number(q[1]) || NUM[q[1]] || 1 : 1;
      if (q) name = name.slice(q[0].length);
      name = name.trim().slice(0, 12);
      if (!name) {
        if (d !== undefined && out.length) out[out.length - 1].due = d;
        continue;
      }
      const previous = [...out].reverse().find(x => x.name === name);
      if (!q && previous && previous.due === undefined && d !== undefined) {
        previous.due = d;
        continue;
      }
      out.push({ name, qty, due: d, cycle: /该换|牙刷/.test(raw) });
    }
    return out.slice(0, 6).map(item => {
      const days = Object.entries(LIB).find(([k]) => item.name.includes(k))?.[1];
      if (item.due === undefined && days) item.due = addDays(now, days);
      return item;
    });
  }
  const pic = (name) => { const k = Object.entries(ART).find(([w]) => name.includes(w)); return k ? `<img class="pic" src="${art(k[1])}" alt="">` : ''; };
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function drawCards(text) {
    $('#cards').innerHTML = parse(text).map((c, i) => `<div class="card" style="animation-delay:${i * 60}ms">
      ${pic(c.name)}<div>${c.qty > 1 ? `<span class="q num">×${c.qty}</span>` : ''}<b>${esc(c.name)}</b>
      <span>${c.due ? `${dayText(c.due)}${c.cycle ? '该换' : '到期'}` : '请确认日期'}</span></div></div>`).join('');
  }
  const sayInput = $('#sayInput');
  let sayTimer;
  sayInput.addEventListener('input', () => { clearTimeout(sayTimer); sayTimer = setTimeout(() => drawCards(sayInput.value), 180); });
  $$('[data-say]').forEach((b) => b.addEventListener('click', () => { sayInput.value = b.dataset.say; drawCards(b.dataset.say); }));
  // 一进来就有结果可看：先用第一句示例
  sayInput.value = $('[data-say]').dataset.say;
  drawCards(sayInput.value);

  // ---------- 3 每天早上一条 ----------
  const PLAN = {
    0: { count: 3, text: '全麦吐司过期 1 天、鲜牛奶今天到期、牙刷头今天该换', over: true },
    2: { count: 1, text: '鸡蛋今天到期、今天是妈妈 58 岁生日' },
    4: { count: 0, text: '酸奶明天到期' },
    5: { count: 1, text: '酸奶今天到期' },
  };
  function drawDay(k) {
    const items = PLAN[k];
    $$('#strip button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k == k));
    $('#lockDate').textContent = `${md(addDays(now, k))} 星期${WD[addDays(now, k).getDay()]}`;
    $('#note').classList.toggle('off', !items);
    $('#quiet').classList.toggle('on', !items);
    $('#note').setAttribute('aria-hidden', String(!items));
    $('#quiet').setAttribute('aria-hidden', String(!!items));
    if (!items) return;
    $('#noteTitle').textContent = items.count ? `今天 ${items.count} 件要处理` : '提个醒';
    $('#noteBody').textContent = items.text;
  }
  $('#strip').innerHTML = Array.from({ length: 7 }, (_, k) => {
    const d = addDays(now, k), has = PLAN[k], over = has?.over;
    return `<button data-k="${k}" aria-label="${md(d)}${has ? '有提醒' : '无提醒'}" class="${has ? 'has' : ''} ${over ? 'over' : ''}" aria-pressed="false">${k === 0 ? '今' : WD[d.getDay()]}<b class="num">${d.getDate()}</b><i></i></button>`;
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
      const available = (key) => m?.platforms?.find((p) => p.platform === key && p.status === 'available' && p.actionUrl);
      const ios = available('ios'), android = available('android');
      const label = (p) => [p.name, p.version?.split('+')[0]].filter(Boolean).join(' · ');
      if (android) $('#ctaAndroidVersion').textContent = label(android);
      if (ios) $('#ctaIosVersion').textContent = label(ios);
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
