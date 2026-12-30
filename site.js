// 惜物官网各页共用：配色（和 App 的 kSkins 一致，选择记在本机）、小鲜、进场动画、导航高亮。
(function () {
  const SKINS = [
    { key: 'oat', name: '燕麦', bg: '#F7F1EB', tint: '#B05E3F', dark: '#CF8F78', sw: ['#E9D7C5', '#B86242'] },
    { key: 'paper', name: '宣纸', bg: '#F4F1EC', tint: '#2F4366', dark: '#9DB0D1', sw: ['#F1E5DA', '#2B3953'] },
    { key: 'charcoal', name: '炭黑', bg: '#F2EFE9', tint: '#9F623B', dark: '#CA9471', sw: ['#25201E', '#9F623B'] },
    { key: 'sakura', name: '樱花', bg: '#F7EBED', tint: '#D33E59', dark: '#E38496', sw: ['#FBDEE4', '#E28092'] },
    { key: 'rose', name: '豆沙', bg: '#F7ECEB', tint: '#A55459', dark: '#C89296', sw: ['#E2B1AC', '#A55459'] },
    { key: 'lavender', name: '薰衣草', bg: '#F0EBF7', tint: '#7D68AD', dark: '#A596C6', sw: ['#E3D7F6', '#7D68AD'] },
    { key: 'peach', name: '蜜桃', bg: '#F7F0EB', tint: '#D34216', dark: '#EE8261', sw: ['#FDD8C1', '#EE7E5C'] },
    { key: 'berry', name: '莓果', bg: '#F7F4EB', tint: '#C24668', dark: '#D98BA0', sw: ['#FDEBBA', '#C24668'] },
  ];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = ($('.logo')?.getAttribute('href') || './').replace(/\/?$/, '/');
  const iconSrc = (s) => `${root}assets/icons/${s.key}.png`;

  function mix(hex, to, t) {
    const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
    const c = [16, 8, 0].map((s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t));
    return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
  }

  // 小鲜：和 App 的 Mascot 同一套画法
  function mascot(mood = 'happy') {
    const tint = getComputedStyle(document.documentElement).getPropertyValue('--tint').trim() || '#B05E3F';
    const mk = '#1C1B1A', light = mix(tint, '#ffffff', 0.45), belly = mix(tint, '#ffffff', 0.84);
    const y = 77, l = 42, r = 78;
    let face = `<ellipse cx="${l - 11.5}" cy="${y + 11}" rx="7.5" ry="4.8" fill="#FF9DB0" opacity=".8"/><ellipse cx="${r + 11.5}" cy="${y + 11}" rx="7.5" ry="4.8" fill="#FF9DB0" opacity=".8"/>`;
    if (mood === 'happy') {
      face += `<path d="M${l - 6.5} ${y + 2}q6.5-9 13 0M${r - 6.5} ${y + 2}q6.5-9 13 0" fill="none" stroke="${mk}" stroke-width="3.2" stroke-linecap="round"/><path d="M53.5 ${y + 6.5}q6.5 10 13 0z" fill="#FF8FA3" stroke="${mk}" stroke-width="2.6" stroke-linejoin="round"/>`;
    } else {
      face += `<ellipse cx="${l}" cy="${y}" rx="5.2" ry="5.8" fill="${mk}"/><ellipse cx="${r}" cy="${y}" rx="5.2" ry="5.8" fill="${mk}"/><circle cx="${l + 1.8}" cy="${y - 2.2}" r="2" fill="#fff"/><circle cx="${r + 1.8}" cy="${y - 2.2}" r="2" fill="#fff"/>`;
      face += mood === 'worry'
        ? `<path d="M${l - 8} ${y - 10}l10-3.5M${r + 8} ${y - 10}l-10-3.5" stroke="${mk}" stroke-width="2.8" stroke-linecap="round"/><path d="M55 ${y + 12.5}q5-5 10 0" fill="none" stroke="${mk}" stroke-width="2.6" stroke-linecap="round"/>`
        : `<path d="M54.5 ${y + 7.5}q5.5 5.5 11 0" fill="none" stroke="${mk}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    return `<svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="46" cy="108" rx="8" ry="4.5" fill="#fff" stroke="${mk}" stroke-width="2.6"/><ellipse cx="74" cy="108" rx="8" ry="4.5" fill="#fff" stroke="${mk}" stroke-width="2.6"/>
      <path d="M60 36C60 29 58.5 24 55.5 20" fill="none" stroke="${mk}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M55.5 21C46 21.5 39.5 15.5 39.5 8 48 7.5 55.5 12 55.5 21z" fill="${light}" stroke="${mk}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M56 21C58 9 70 3.5 83 6.5 83.5 19 72.5 27 56 21z" fill="${tint}" stroke="${mk}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M60 35C86 35 105 52 105 76 105 98 88 109 60 109 32 109 15 98 15 76 15 52 34 35 60 35z" fill="#fff" stroke="${mk}" stroke-width="2.6"/>
      <path d="M101.5 82C98 99 83 105.5 60 105.5 44 105.5 31 102 22.5 94 33 99.5 46 101 60 101 80 101 95 96 101.5 82z" fill="${belly}"/>
      <ellipse cx="37" cy="54" rx="9" ry="4.5" transform="rotate(-38 37 54)" fill="#fff" opacity=".75"/>${face}</svg>`;
  }

  const listeners = [];
  function applySkin(key, { save = false } = {}) {
    const s = SKINS.find((x) => x.key === key) || SKINS[0];
    const r = document.documentElement.style;
    r.setProperty('--tint', s.tint);
    r.setProperty('--tint-dark', s.dark);
    // 背景用配色的底色再提亮一半，整页更通透
    const bg = mix(s.bg, '#ffffff', 0.6);
    r.setProperty('--bg', bg);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
    $$('#logoIcon, [data-skin-icon]').forEach((img) => (img.src = iconSrc(s)));
    if (save) {
      try { localStorage.setItem('xiwu.skin', s.key); } catch (_) { /* 无痕模式等：不记也能用 */ }
    }
    listeners.forEach((fn) => fn(s));
    return s;
  }
  let saved = 'oat';
  try { saved = localStorage.getItem('xiwu.skin') || 'oat'; } catch (_) { /* 忽略 */ }

  // 进场动画
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: 0.15 })
    : null;
  if (io) document.documentElement.classList.add('js');
  const observe = () => $$('.reveal:not(.in)').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));

  // 导航高亮当前页
  const page = $('main')?.id;
  $$('.top nav a').forEach((a) => a.dataset.page === page && a.setAttribute('aria-current', 'page'));

  const query = $('#faqQuery');
  if (query) {
    const entries = $$('.faq details');
    const reset = $('#faqReset');
    $('.faq-search').hidden = false;
    function filter() {
      const word = query.value.trim().toLowerCase();
      let matches = 0;
      entries.forEach((entry) => {
        entry.hidden = !entry.textContent.toLowerCase().includes(word);
        if (!entry.hidden) matches++;
      });
      reset.hidden = !word;
      $('#faqStatus').textContent = !word ? '' : matches ? `找到 ${matches} 个相关问题` : '没有找到相关问题。可以换个关键词，或用邮件联系我们。';
    }
    query.addEventListener('input', filter);
    reset.addEventListener('click', () => {
      query.value = '';
      filter();
      query.focus();
    });
    filter();
  }

  // 目录从协议正文生成，避免更新条款时维护两份标题。
  const article = $('.doc');
  if (article) {
    const nav = document.createElement('nav');
    nav.className = 'contents';
    nav.setAttribute('aria-label', '本页目录');
    const title = document.createElement('b');
    title.textContent = '本页目录';
    nav.append(title);
    $$('.doc h2').forEach((heading, index) => {
      heading.id ||= 'section-' + (index + 1);
      heading.tabIndex = -1;
      const a = document.createElement('a');
      a.href = '#' + heading.id;
      a.textContent = heading.textContent;
      nav.append(a);
    });
    const layout = document.createElement('div');
    layout.className = 'reading';
    article.before(layout);
    layout.append(nav, article);
    const back = document.createElement('a');
    back.className = 'back-top';
    back.href = '#policy';
    back.textContent = '回到目录 ↑';
    article.after(back);
    const target = document.getElementById(location.hash.slice(1));
    if (target && article.contains(target)) target.scrollIntoView();
  }

  // 统计：只记「哪天、哪个页面、几次」，不记 IP、不用 Cookie、不给访客编号（服务端见 xiwu-server worker/src/stats.ts）。
  // 「今天第一次来」「头一回来」「今天第一次点」都只看本机浏览器里记的标记，服务端不认人。
  const live = /(^|\.)xiwuapp\.cn$/.test(location.hostname);
  function track(data) {
    if (!live || !navigator.sendBeacon) return;
    try { navigator.sendBeacon('https://api.xiwuapp.cn/hit', JSON.stringify(data)); } catch (_) { /* 统计失败不影响页面 */ }
  }
  const today = new Date().toDateString();
  function trackView() {
    let first = true, fresh = true;
    try {
      const seen = localStorage.getItem('xiwu.seen');
      first = seen !== today;
      fresh = !seen && !localStorage.getItem('xiwu.visited'); // 这个浏览器头一回来
      localStorage.setItem('xiwu.seen', today);
      localStorage.setItem('xiwu.visited', '1');
    } catch (_) { /* 无痕模式：每次都算新访客 */ }
    let ref = '';
    try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (_) { /* 忽略 */ }
    track({ p: location.pathname, u: first, n: fresh, r: ref });
  }
  // 点击：每次都报次数；这个人今天第一次点这个按钮时带 u，用来算人数
  function trackClick(e) {
    let first = true;
    try {
      const c = JSON.parse(localStorage.getItem('xiwu.clicked') || '{}');
      const keys = c.day === today ? c.keys || [] : [];
      first = !keys.includes(e);
      if (first) localStorage.setItem('xiwu.clicked', JSON.stringify({ day: today, keys: [...keys, e] }));
    } catch (_) { /* 忽略 */ }
    track({ e, u: first });
  }
  // 去爱发电买 Plus 的点击（任何页面上的爱发电链接）
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href*="afdian.com"]');
    if (a) trackClick('afdian');
  });

  // 访问设备：iPadOS 的 Safari 自称 Macintosh，靠触屏认出来；鸿蒙 NEXT（5.0+）不能装安卓安装包，单独认
  const ua = navigator.userAgent;
  const os = /OpenHarmony|ArkWeb/.test(ua) ? 'harmony'
    : /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios'
    : /Android/.test(ua) ? 'android' : 'desktop';
  window.Xiwu = { SKINS, $, $$, root, iconSrc, mascot, applySkin, onSkin: (fn) => listeners.push(fn), current: () => saved, track, trackClick, os };
  document.addEventListener('DOMContentLoaded', () => {
    applySkin(saved);
    observe();
    trackView();
  });
})();
