// 下载页：认出访问设备，把对应的卡片放第一并标「你的手机」；版本、大小、校验值来自 ../downloads.json。
(function () {
  const { $, $$ } = window.Xiwu;
  const os = window.Xiwu.os;

  [['android', '#optAndroid'], ['ios', '#optIos']].forEach(([k, sel]) => {
    const el = $(sel), mine = k === os;
    el.classList.toggle('mine', mine);
    $('.badge', el).hidden = !mine;
  });
  $('.opts').prepend(os === 'ios' ? $('#optIos') : $('#optAndroid'));
  $('.scan').style.display = os === 'desktop' ? '' : 'none';
  // 手机上只留这台手机能用的那张卡片；想看另一个系统的点「其他设备」
  const other = os === 'ios' ? $('#optAndroid') : os === 'android' ? $('#optIos') : null;
  if (other || os === 'harmony') {
    $('.opts').classList.add('one');
    if (other) other.hidden = true;
    if (os === 'harmony') {
      $('#optAndroid').hidden = $('#optIos').hidden = true;
      const p = document.createElement('p');
      p.className = 'lead';
      p.textContent = '华为鸿蒙 NEXT（5.0 及以上）不能安装安卓安装包，惜物暂时还不支持。';
      $('.opts').before(p);
    }
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'more-os';
    more.textContent = '其他设备';
    more.addEventListener('click', () => {
      $$('.opt').forEach((el) => (el.hidden = false));
      $('.opts').classList.remove('one');
      more.hidden = true;
    });
    $('.opts').after(more);
  }

  const ver = (v) => String(v || '').split('+')[0] || '—';
  const mb = (n) => (n ? `${Math.round(n / 1048576)} MB` : '—');
  const day = (s) => {
    const d = s ? new Date(s + 'T00:00:00') : null;
    return d && !isNaN(d) ? `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日` : '—';
  };
  const set = (k, v) => $$(`[data-f="${k}"]`).forEach((el) => (el.textContent = v));

  fetch('../downloads.json', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((m) => {
      const a = (m.platforms || []).find((p) => p.platform === 'android');
      const i = (m.platforms || []).find((p) => p.platform === 'ios');
      if (a) {
        set('android.version', ver(a.version));
        set('android.size', mb(a.size));
        set('android.minimumSystem', a.minimumSystem || 'Android 9 及以上');
        set('android.updated', day(a.updated));
        set('android.sha256', a.sha256 || '—');
        const link = $('#apkLink');
        if (a.status === 'available' && a.actionUrl) {
          link.href = a.actionUrl;
          link.addEventListener('click', () => window.Xiwu.trackClick(`apk:${a.version}`));
          link.removeAttribute('aria-disabled');
          link.removeAttribute('tabindex');
        }
      }
      if (i) {
        set('ios.version', ver(i.version));
        set('ios.minimumSystem', i.minimumSystem || 'iOS 15 及以上');
        const link = $('#iosLink');
        if (i.status === 'available' && i.actionUrl) {
          link.href = i.actionUrl;
          link.textContent = '去 App Store';
          link.removeAttribute('aria-disabled');
          link.removeAttribute('tabindex');
          $('#optIos').classList.remove('coming');
        }
      }
    })
    .catch(() => {
      // 清单读不到：按钮保持不可点（避免下到错的版本），但要告诉人怎么办
      const tip = document.createElement('p');
      tip.className = 'lead muted';
      tip.style.textAlign = 'center';
      tip.setAttribute('role', 'status');
      tip.textContent = '暂时拿不到版本信息，刷新一下再试；还不行就发邮件到 freshcycle@163.com。';
      $('.opts').before(tip);
    });
})();
