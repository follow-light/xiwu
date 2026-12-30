// 下载页：认出访问设备，手机上只给这台手机能用的那个按钮；电脑上两个都给，再加二维码。
// 版本、大小、校验值来自 ../downloads.json。
(function () {
  const { $, $$ } = window.Xiwu;
  const os = window.Xiwu.os;
  $('#download').dataset.os = os;

  const show = (android, ios) => {
    $('#optAndroid').hidden = !android;
    $('#optIos').hidden = !ios;
    $('#howAndroid').hidden = !android;
    $('.hash').hidden = !android;
    $('.dl-panel').hidden = !android && !ios;
  };
  if (os === 'android') show(true, false);
  else if (os === 'ios') show(false, true);
  else if (os === 'harmony') {
    show(false, false);
    $('#harmonyTip').hidden = false;
  } else show(true, true);

  // 手机上想看另一个系统的：点「其他设备」
  const more = $('#moreOs');
  if (os !== 'desktop') {
    more.hidden = false;
    more.addEventListener('click', () => {
      const expanded = more.getAttribute('aria-expanded') !== 'true';
      more.setAttribute('aria-expanded', String(expanded));
      more.textContent = expanded ? '收起其他设备' : '查看其他设备';
      show(expanded || os === 'android', expanded || os === 'ios');
    });
  }

  const ver = (v) => String(v || '').split('+')[0] || '—';
  const mb = (n) => (n ? `${Math.round(n / 1048576)} MB` : '');
  const set = (k, v) => $$(`[data-f="${k}"]`).forEach((el) => (el.textContent = v));
  const enable = (link, url) => {
    link.href = url;
    link.removeAttribute('aria-disabled');
    link.removeAttribute('tabindex');
  };

  const status = $('.download-status');
  async function loadVersions() {
    status.hidden = true;
    set('android.line', '读取版本中…');
    set('ios.line', '读取版本中…');
    try {
      const response = await fetch('../downloads.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('manifest');
      const { platforms } = await response.json();
      if (!Array.isArray(platforms) || !platforms.length) throw new Error('platforms');
      for (const platform of ['android', 'ios']) {
        const p = platforms.find((item) => item.platform === platform);
        const android = platform === 'android';
        if (p?.minimumSystem) set(platform + '.minimumSystem', p.minimumSystem);
        if (p?.status !== 'available' || !p.actionUrl) {
          set(platform + '.line', '暂未开放下载');
          continue;
        }
        const link = $(android ? '#apkLink' : '#iosLink');
        enable(link, p.actionUrl);
        set(platform + '.line', [ver(p.version), android && mb(p.size)].filter(Boolean).join(' · '));
        if (android) {
          set('android.sha256', p.sha256 || '—');
          link.onclick = () => window.Xiwu.trackClick(`apk:${p.version}`);
        }
      }
    } catch {
      set('android.line', '无法读取版本');
      set('ios.line', '无法读取版本');
      status.hidden = false;
    }
  }
  $('#retry').addEventListener('click', loadVersions);
  loadVersions();
})();
