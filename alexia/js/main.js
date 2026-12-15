(function () {
  var doc = document.documentElement;
  doc.classList.remove('no-js');
  doc.classList.add('js');

  /* ---------- Яндекс Метрика: грузится только после согласия ---------- */
  var METRIKA_ID = 0; // TODO: вставить номер счётчика Яндекс Метрики
  function loadMetrika() {
    if (!METRIKA_ID || window.__ymLoaded) return;
    window.__ymLoaded = true;
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      k = e.createElement(t); a = e.getElementsByTagName(t)[0];
      k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
    window.ym(METRIKA_ID, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
  }
  function goal(name) { if (window.ym && METRIKA_ID) window.ym(METRIKA_ID, 'reachGoal', name); }

  /* ---------- Cookie ---------- */
  var KEY = 'alexia_cookie_choice';
  function getChoice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  var banner = document.getElementById('cookie');
  function showBanner() { if (banner) banner.hidden = false; }
  var choice = getChoice();
  if (choice === 'all') loadMetrika();
  else if (!choice) showBanner();
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-cookie]');
    if (!t) return;
    var v = t.getAttribute('data-cookie');
    if (v === 'settings') { showBanner(); return; }
    setChoice(v);
    banner.hidden = true;
    if (v === 'all') loadMetrika();
  });

  /* ---------- Шапка и мобильное меню ---------- */
  var header = document.querySelector('.header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var burger = document.getElementById('burger');
  var mnav = document.getElementById('mobile-nav');
  function setMenu(open) {
    if (!burger || !mnav) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    mnav.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    mnav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 980) setMenu(false); });
  }

  /* Логотип — мгновенно наверх */
  document.querySelectorAll('[data-top]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (location.pathname.replace(/index\.html$/, '') !== a.pathname.replace(/index\.html$/, '')) return;
      e.preventDefault(); setMenu(false); window.scrollTo({ top: 0, behavior: 'instant' });
      if (history.replaceState) history.replaceState(null, '', location.pathname);
    });
  });

  /* ---------- Вкладки услуг ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0];
      if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); n.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    });
  });
  if (tabs.length) selectTab(tabs[0]);

  /* ---------- Карта по клику (не тормозит загрузку) ---------- */
  var mapBtn = document.getElementById('map-load');
  if (mapBtn) mapBtn.addEventListener('click', function () {
    var box = document.getElementById('map');
    var f = document.createElement('iframe');
    f.src = 'https://yandex.ru/map-widget/v1/?oid=122395165223&z=17';
    f.title = 'Карта: Севастополь, ул. Новороссийская, 2';
    f.loading = 'lazy';
    f.allowFullscreen = true;
    if (box.querySelector('iframe')) return;
    box.appendChild(f);
    mapBtn.hidden = true;
    f.addEventListener('error', function () { f.remove(); mapBtn.hidden = false; });
  });

  /* ---------- Цели Метрики на запись и звонки ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    if (/dikidi\./.test(a.hostname)) goal('booking_click');
    else if (a.protocol === 'tel:') goal('phone_click');
  });

  /* ---------- Плавное появление ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) el.classList.add('in'); else io.observe(el);
    });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }
})();
