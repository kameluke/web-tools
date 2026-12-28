(() => {
  'use strict';
  const root = document.getElementById('km-support');
  const page = root.dataset.page;
  const diary = page === 'diary';
  const tool = !diary && page !== 'home';
  const panel = root.querySelector('aside');
  const setting = root.querySelector('details');
  const read = key => { try { return localStorage.getItem('km:' + key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem('km:' + key, value); } catch {} };
  const quiet = diary ? 'quiet-diary' : 'quiet-tools';
  const id = ''; // GA4 measurement ID. Keep empty until a stream is configured.
  let active = false;
  function tag() { window.dataLayer.push(arguments); }
  function track(name, extra = {}) {
    if (active) tag('event', name, {send_to: id, page_id: page, ...extra});
  }
  function analytics(enabled) {
    active = enabled;
    window['ga-disable-' + id] = !enabled;
    setting.querySelector('summary').textContent = 'アクセス解析 / Analytics · ' + (enabled ? 'ON' : 'OFF');
    if (!enabled) return;
    window.dataLayer = window.dataLayer || [];
    tag('js', new Date());
    tag('config', id, {
      send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname, page_title: page, page_referrer: '',
      cookie_prefix: 'km'
    });
    track('page_view');
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  if (/^G-[A-Z0-9]+$/.test(id) && location.protocol === 'https:' && !navigator.globalPrivacyControl) {
    setting.hidden = false;
    setting.open = !read('analytics');
    analytics(read('analytics') === 'yes');
    setting.addEventListener('click', e => {
      const choice = e.target.dataset.choice;
      if (!choice) return;
      write('analytics', choice);
      if ((choice === 'yes') !== active) analytics(choice === 'yes');
      setting.open = false;
    });
  }
  function show() {
    if (!panel.hidden || Number(read(quiet)) > Date.now()) return;
    panel.hidden = false;
    track('support_view');
  }
  if (panel) panel.querySelector('button').onclick = () => {
    panel.hidden = true;
    write(quiet, Date.now() + 30 * 86400000);
  };
  if (diary) {
    document.getElementById('save').addEventListener('click', () => {
      track('pdf_download_click');
      show();
    });
  }
  if (tool) {
    let used = false;
    function use() {
      if (used) return;
      used = true;
      track('tool_use');
      const count = Number(read('uses') || 0) + 1;
      write('uses', count);
      if (count % 5 === 0) show();
    }
    document.addEventListener('input', e => {
      if (e.target.matches('input,select,textarea')) use();
    }, true);
    document.addEventListener('click', e => {
      if (e.target.closest('[data-action="copy"],[data-action="print"],[id^="copy-"],#print-page,#export-data')) use();
    }, true);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const host = a.hostname.replace(/^www\./, '');
    if (['ko-fi.com','buymeacoffee.com'].includes(host)) {
      track('support_click', {provider: host, placement: a.closest('#km-support aside') ? 'prompt' : 'footer'});
    }
  }, true);
})();