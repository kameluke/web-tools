(() => {
  'use strict';
  const root = document.getElementById('km-support');
  const page = root.dataset.page;
  const diary = page === 'diary';
  const tool = !diary && page !== 'home';
  const panel = root.querySelector('aside');
  const setting = document.querySelector('#km-analytics details') || root.querySelector('details');
  const read = key => { try { return localStorage.getItem('km:' + key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem('km:' + key, value); } catch {} };
  const quiet = diary ? 'quiet-diary' : 'quiet-tools';
  const project = '100i2khb2ip';
  const blocked = navigator.globalPrivacyControl || navigator.doNotTrack === '1';
  const ready = /^[a-z0-9]+$/.test(project) && location.hostname === 'kameluke.github.io' && location.protocol === 'https:' && !blocked && !location.search && !location.hash;
  let active = false;
  function track(name, extra = {}) {
    if (!active) return;
    window.clarity('event', name);
    if (extra.provider) window.clarity('event', 'support_' + (extra.provider === 'ko-fi.com' ? 'kofi' : 'bmc') + '_' + extra.placement);
  }
  if (ready) {
    setting.hidden = false;
    setting.open = false;
    active = read('analytics') !== 'no';
    setting.querySelector('summary').textContent = 'アクセス解析 / Microsoft Clarity · ' + (active ? 'ON' : 'OFF');
    setting.querySelector('[data-choice="yes"]').hidden = active;
    setting.querySelector('[data-choice="no"]').hidden = !active;
    setting.addEventListener('click', e => {
      const choice = e.target.dataset.choice;
      if (!choice) return;
      write('analytics', choice);
      if (read('analytics') === choice) location.reload();
      else setting.querySelector('summary').textContent = '設定を保存できませんでした';
    });
    if (active) {
      if (tool) document.body.setAttribute('data-clarity-mask','true');
      window.clarity = window.clarity || function(){(window.clarity.q = window.clarity.q || []).push(arguments);};
      window.clarity('consentv2', {ad_Storage:'denied', analytics_Storage:'denied'});
      window.clarity('set', 'site_page', page);
      const script = document.createElement('script');
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.src = 'https://www.clarity.ms/tag/' + project;
      document.head.append(script);
    }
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
