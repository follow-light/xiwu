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
    $('.dl-get').classList.toggle('one', android !== ios);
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
      show(true, true);
      more.hidden = true;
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

  fetch('../downloads.json', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((m) => {
      const a = (m.platforms || []).find((p) => p.platform === 'android');
      const i = (m.platforms || []).find((p) => p.platform === 'ios');
      if (a) {
        set('android.line', [ver(a.version), mb(a.size)].filter(Boolean).join(' · '));
        if (a.minimumSystem) set('android.minimumSystem', a.minimumSystem);
        set('android.sha256', a.sha256 || '—');
        if (a.status === 'available' && a.actionUrl) {
          const link = $('#apkLink');
          enable(link, a.actionUrl);
          link.addEventListener('click', () => window.Xiwu.trackClick(`apk:${a.version}`));
        }
      }
      if (i) {
        if (i.minimumSystem) set('ios.minimumSystem', i.minimumSystem);
        if (i.status === 'available' && i.actionUrl) {
          set('ios.line', ver(i.version));
          enable($('#iosLink'), i.actionUrl);
        } else set('ios.line', '即将上架');
      }
    })
    .catch(() => {
      // 清单读不到：按钮保持不可点（避免下到错的版本），但要告诉人怎么办
      set('android.line', '暂时读不到');
      set('ios.line', '暂时读不到');
      const tip = document.createElement('p');
      tip.className = 'dl-note';
      tip.setAttribute('role', 'status');
      tip.textContent = '暂时拿不到版本信息，刷新一下再试；还不行就发邮件到 freshcycle@163.com。';
      $('.dl-get').after(tip);
    });
})();
