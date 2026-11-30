// Cookie choice and Google Analytics, loaded only after the visitor accepts.
//
// Pages without a GA measurement ID can show the choice without loading analytics.
// The choice is kept in localStorage. Any element with [data-cookie-settings]
// (the privacy policy has one) reopens the banner.
(() => {
  const KEY = 'auditthread-cookies';
  const GA_ID = document.documentElement.dataset.gaId || '';
  const PRIVACY = '/legal/privacy/#cookies';

  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const save = (v) => { try { localStorage.setItem(KEY, v); } catch (e) { /* private mode: ask again next time */ } };

  let permission = read();
  window.auditThreadTrack = (event, fields = {}) => {
    if (permission === 'accepted' && window.auditthreadGA && GA_ID) window.gtag('event', event, fields);
  };

  function loadAnalytics() {
    if (!GA_ID) return;
    window['ga-disable-' + GA_ID] = false;
    if (window.auditthreadGA) return;
    window.auditthreadGA = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
  }

  function stopAnalytics() {
    if (GA_ID) window['ga-disable-' + GA_ID] = true;
    const host = location.hostname;
    const parts = host.split('.');
    const domains = ['', host, '.' + host];
    if (parts.length > 2) domains.push('.' + parts.slice(-2).join('.'));
    document.cookie.split(';').forEach((c) => {
      const name = c.split('=')[0].trim();
      if (!name.startsWith('_ga')) return;
      domains.forEach((d) => {
        document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  if (permission === 'accepted') loadAnalytics();

  let banner = null;

  function hide() {
    if (!banner) return;
    banner.classList.remove('is-visible');
    const b = banner;
    setTimeout(() => { b.hidden = true; }, 250);
  }

  function choose(value) {
    const previous = permission;
    permission = value;
    save(value);
    if (value === 'accepted') {
      loadAnalytics();
      const workflow = document.querySelector('.workflow-layout')?.dataset.activeWorkflow;
      if (previous !== 'accepted' && workflow) {
        window.auditThreadTrack('workflow_view', { workflow: workflow.slice(1) });
      }
    } else {
      stopAnalytics();
    }
    hide();
  }

  function build() {
    banner = document.createElement('div');
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie choice');
    banner.hidden = true;

    const text = document.createElement('p');
    text.append('We use analytics cookies to see which pages are useful. ');
    const more = document.createElement('a');
    more.href = PRIVACY;
    more.textContent = 'More';
    text.append(more);

    const actions = document.createElement('div');
    actions.className = 'cookie-actions';
    const no = document.createElement('button');
    no.type = 'button';
    no.className = 'cookie-no';
    no.textContent = 'No thanks';
    no.addEventListener('click', () => choose('declined'));
    const yes = document.createElement('button');
    yes.type = 'button';
    yes.className = 'cookie-yes';
    yes.textContent = 'Accept';
    yes.addEventListener('click', () => choose('accepted'));
    actions.append(no, yes);

    banner.append(text, actions);
    document.body.append(banner);
  }

  function show(delay) {
    if (!banner) build();
    banner.hidden = false;
    setTimeout(() => banner.classList.add('is-visible'), delay);
  }

  function start() {
    if (permission === 'accepted') loadAnalytics();
    else if (permission !== 'declined') show(700);
    document.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link) return;
      const workflow = document.querySelector('.workflow-layout')?.dataset.activeWorkflow?.slice(1);
      if (link.hostname === 'calendar.app.google') {
        window.auditThreadTrack('booking_click', { page: location.pathname, workflow, partner: Boolean(link.closest('#partners')) });
      } else if (link.matches('[data-open-output], #source-tab')) {
        window.auditThreadTrack('source_inspection', { page: location.pathname });
      }
    });
    document.addEventListener('toggle', event => {
      const detail = event.target;
      if (detail.open && detail.matches('details.source-passages, details[data-track-source]')) {
        window.auditThreadTrack('source_inspection', { page: location.pathname, workflow: detail.closest('.case-file')?.id });
      }
    }, true);

    document.querySelectorAll('[data-cookie-settings]').forEach((el) => {
      el.addEventListener('click', (e) => { e.preventDefault(); show(20); });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
