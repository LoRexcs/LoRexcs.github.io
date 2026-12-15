/* =========================================================
   Уведомление о cookie + Яндекс Метрика (подключается на всех страницах)

   METRIKA_ID — номер счётчика: metrika.yandex.ru → «Добавить счётчик» → скопируйте число.
   Пока 0 — Метрика не грузится вообще.
   Счётчик запускается только после нажатия «Принять» в плашке о cookie.

   Цели (создайте в Метрике: Цели → JavaScript-событие, идентификатор как ниже):
     booking — клик по «Записаться»
     call    — клик по номеру телефона
     vk      — переход во ВКонтакте
     map     — открытие карты / маршрута
   ========================================================= */
var METRIKA_ID = 0;

(function () {
  'use strict';
  var KEY = 'pravda-consent';

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* приватный режим */ } }

  function loadMetrika() {
    if (!METRIKA_ID || window.ym) return;
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      k = e.createElement(t); a = e.getElementsByTagName(t)[0];
      k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
    window.ym(METRIKA_ID, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
  }

  window.pravdaGoal = function (name) {
    if (METRIKA_ID && window.ym) window.ym(METRIKA_ID, 'reachGoal', name);
  };

  var consent = get();
  if (consent === 'all') loadMetrika();

  var bar = document.getElementById('cookie');
  if (!consent && bar) {
    bar.hidden = false;
    document.documentElement.classList.add('has-cookie');
    Array.prototype.forEach.call(bar.querySelectorAll('[data-consent]'), function (b) {
      b.addEventListener('click', function () {
        set(b.getAttribute('data-consent'));
        bar.hidden = true;
        document.documentElement.classList.remove('has-cookie');
        if (b.getAttribute('data-consent') === 'all') loadMetrika();
      });
    });
  }

  // Цели: звонок, ВК, карты
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('tel:') === 0) window.pravdaGoal('call');
    else if (/vk\.(ru|com)/.test(href)) window.pravdaGoal('vk');
    else if (/yandex\.ru\/maps|2gis\.ru/.test(href)) window.pravdaGoal('map');
  });
})();
