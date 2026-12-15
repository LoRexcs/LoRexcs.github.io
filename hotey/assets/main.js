(function () {
  "use strict";
  var DIKIDI = "https://dikidi.net/1938398?p=0.pi";
  var METRIKA_ID = 0; // ← вписать номер счётчика Яндекс Метрики
  document.documentElement.classList.add("js");

  /* Меню на телефоне */
  var burger = document.querySelector(".burger"), nav = document.getElementById("nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open);
      burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
    });
  }
  var logo = document.querySelector(".logo");
  if (logo && (location.pathname === "/" || /index\.html$/.test(location.pathname))) {
    logo.addEventListener("click", function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: "auto" }); });
  }

  /* Вкладки услуг */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  function select(t) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute("aria-selected", on);
      x.tabIndex = on ? 0 : -1;
      var pn = document.getElementById(x.getAttribute("aria-controls"));
      pn.hidden = !on;
      if (on && inited) { pn.classList.remove("show"); void pn.offsetWidth; pn.classList.add("show"); }
    });
  }
  var inited = false;
  document.querySelectorAll(".price").forEach(function (ul) { Array.prototype.forEach.call(ul.children, function (li, i) { li.style.setProperty("--i", Math.min(i, 14)); }); });
  if (tabs.length) select(tabs[0]);
  inited = true;
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(t); });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      var n = tabs[(i + d + tabs.length) % tabs.length];
      select(n); n.focus(); n.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
  });

  /* Окно записи DIKIDI */
  var dlg = document.getElementById("booking"), body = dlg && dlg.querySelector(".booking-body"), lastFocus;
  function openBooking() {
    if (!dlg || typeof dlg.showModal !== "function") { window.open(DIKIDI, "_blank", "noopener"); return; }
    lastFocus = document.activeElement;
    if (!body.querySelector("iframe")) {
      var f = document.createElement("iframe");
      f.src = DIKIDI; f.title = "Онлайн-запись в салон «Хотэй» через DIKIDI";
      f.allow = "geolocation; clipboard-write";
      f.addEventListener("load", function () { var l = body.querySelector(".loader"); if (l) l.remove(); });
      body.appendChild(f);
    }
    dlg.showModal();
    document.documentElement.style.overflow = "hidden";
    goal("booking_open");
  }
  function closeBooking() { dlg.close(); }
  if (dlg) {
    dlg.addEventListener("close", function () { document.documentElement.style.overflow = ""; if (lastFocus) lastFocus.focus(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) closeBooking(); });
    dlg.querySelector("[data-close]").addEventListener("click", closeBooking);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-book]");
    if (b) { e.preventDefault(); openBooking(); }
  });
  if (location.hash === "#booking") openBooking();

  /* Карта грузится, только когда до неё долистали */
  var map = document.getElementById("map");
  if (map && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      var f = document.createElement("iframe");
      f.src = map.dataset.src; f.title = "Салон «Хотэй» на карте 2ГИС"; f.loading = "lazy";
      map.appendChild(f); io.disconnect();
    }, { rootMargin: "300px" });
    io.observe(map);
  }

  /* Cookie и Яндекс Метрика */
  var KEY = "hotey-cookie", box = document.getElementById("cookie");
  function getChoice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function loadMetrika() {
    if (!METRIKA_ID || window.ym) return;
    (function (m, e, t, r, i, k, a) { m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); }; m[i].l = 1 * new Date();
      k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
    window.ym(METRIKA_ID, "init", { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
  }
  function goal(name) { if (window.ym && METRIKA_ID) window.ym(METRIKA_ID, "reachGoal", name); }
  var c = getChoice();
  if (c === "all") loadMetrika(); else if (!c && box) box.hidden = false;
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-cookie]");
    if (b) { setChoice(b.dataset.cookie); box.hidden = true; if (b.dataset.cookie === "all") loadMetrika(); }
    if (e.target.closest("[data-cookie-settings]") && box) { box.hidden = false; box.querySelector("button").focus(); }
    var t = e.target.closest('a[href^="tel:"]'); if (t) goal("phone_click");
    var m = e.target.closest('a[href*="wa.me"], a[href*="t.me"]'); if (m) goal("messenger_click");
  });

  /* ===== Динамика ===== */
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var top = document.querySelector(".top");
  function onScroll() { if (top) top.classList.toggle("scrolled", window.scrollY > 10); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  function countUp(el) {
    var end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suf || "";
    var fmt = function (v) { return v.toFixed(dec).replace(".", ",") + suf; };
    if (reduce) { el.textContent = fmt(end); return; }
    var t0 = null;
    function step(t) { if (!t0) t0 = t; var k = Math.min((t - t0) / 1400, 1); k = 1 - Math.pow(1 - k, 3); el.textContent = fmt(end * k); if (k < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window && !reduce) {
    document.documentElement.classList.add("js-anim");
    var groups = new Map();
    document.querySelectorAll(".rv").forEach(function (el) {
      var p = el.parentElement, n = groups.get(p) || 0; groups.set(p, n + 1);
      el.style.setProperty("--d", Math.min(n, 6) * 90 + "ms");
    });
    var ro = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        x.target.classList.add("in");
        x.target.querySelectorAll("[data-count]").forEach(countUp);
        var b = x.target.querySelector(".bars"); if (b) b.classList.add("in");
        ro.unobserve(x.target);
      });
    }, { threshold: .15, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".rv").forEach(function (el) { ro.observe(el); });
    var pill = document.querySelector(".rating-pill [data-count]"); if (pill) setTimeout(function () { countUp(pill); }, 400);
    setTimeout(function () { document.querySelectorAll(".rv:not(.in)").forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); }); }, 1500);
  }

  /* Лента работ: сама плывёт, можно тянуть мышкой и пальцем */
  var strip = document.querySelector(".works-strip");
  if (strip) {
    var paused = false, down = false, sx = 0, sl = 0, half = 0;
    function measure() { half = strip.querySelector("ul").scrollWidth / 2; }
    measure(); window.addEventListener("resize", measure);
    function loop() {
      if (!paused && !down && !reduce && half) { strip.scrollLeft += 0.6; if (strip.scrollLeft >= half) strip.scrollLeft -= half; }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    strip.addEventListener("mouseenter", function () { paused = true; });
    strip.addEventListener("mouseleave", function () { paused = false; down = false; strip.classList.remove("drag"); });
    strip.addEventListener("touchstart", function () { paused = true; }, { passive: true });
    strip.addEventListener("touchend", function () { setTimeout(function () { paused = false; }, 2500); });
    strip.addEventListener("focus", function () { paused = true; });
    strip.addEventListener("blur", function () { paused = false; });
    strip.addEventListener("mousedown", function (e) { down = true; sx = e.pageX; sl = strip.scrollLeft; strip.classList.add("drag"); e.preventDefault(); });
    window.addEventListener("mouseup", function () { down = false; strip.classList.remove("drag"); });
    strip.addEventListener("mousemove", function (e) { if (down) strip.scrollLeft = sl - (e.pageX - sx); });
  }
})();
