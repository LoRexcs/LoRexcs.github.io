/* =========================================================
   Барбершоп «Правда» — анимации и поведение
   GSAP + ScrollTrigger + Lenis. Двигаем только transform и opacity.
   ========================================================= */

/* ---------- НАСТРОЙКИ ----------
   BOOKING.url — онлайн-запись YCLIENTS. Все кнопки «Записаться» — обычные ссылки на эту форму
   (работают даже без JS). На компьютере форма открывается окном поверх сайта, на телефоне —
   в новой вкладке (так удобнее). Если ссылка поменяется — поменяйте её здесь И в href кнопок
   в HTML (поиск по «yclients»).
   Номер счётчика Яндекс Метрики — в js/consent.js. */
const BOOKING = {
  url: 'https://n1941504.yclients.com/select-city/425/select-branch?o=',
  modalMinWidth: 900,
};

(function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const reduced = !window.__forceMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const animate = !reduced && hasGsap;

  /* ---------- общее (работает всегда) ---------- */

  // Кнопки: «перекатывающийся» текст
  $$('.btn__t').forEach((el) => {
    const t = el.dataset.t || el.textContent.trim();
    el.innerHTML = `<span class="btn__roll"><span>${t}</span><span aria-hidden="true">${t}</span></span>`;
  });

  // Зубья расчёски в фоне первого экрана
  const teeth = $('.hero__teeth');
  if (teeth) {
    let html = '';
    for (let i = 0; i < 39; i++) html += `<rect x="${i * 10 + 3}" y="14" width="5" height="${i % 5 === 0 ? 46 : 36}"/>`;
    teeth.innerHTML = html;
  }

  const year = $('.js-year');
  if (year) year.textContent = new Date().getFullYear();

  // Метрика и cookie — в js/consent.js
  const goal = window.pravdaGoal || function () {};

  /* ---------- Онлайн-запись (YCLIENTS) ---------- */
  const booking = $('#booking');
  let lastFocus = null;
  function openBooking(e) {
    goal('booking');
    if (window.innerWidth < BOOKING.modalMinWidth) return; // телефон: обычный переход по ссылке
    if (e) e.preventDefault();
    // Кнопка филиала ведёт сразу в его форму, остальные — в общую (с выбором филиала)
    const url = (e && e.currentTarget && e.currentTarget.href) || BOOKING.url;
    const frame = $('.booking__frame', booking);
    let iframe = frame.querySelector('iframe');
    if (!iframe) {
      iframe = document.createElement('iframe');
      iframe.title = 'Онлайн-запись в барбершоп «Правда»';
      iframe.allow = 'geolocation';
      iframe.addEventListener('load', () => booking.classList.add('is-loaded'));
      frame.appendChild(iframe);
    }
    if (iframe.dataset.url !== url) {
      booking.classList.remove('is-loaded');
      iframe.dataset.url = url;
      iframe.src = url;
    }
    const ext = $('a[target="_blank"]', booking);
    if (ext) ext.href = url;
    lastFocus = (e && e.currentTarget) || document.activeElement;
    booking.hidden = false;
    document.body.style.overflow = 'hidden';
    if (window.__lenis) window.__lenis.stop();
    $('.booking__close', booking).focus();
  }
  function closeBooking() {
    booking.hidden = true;
    document.body.style.overflow = '';
    if (window.__lenis) window.__lenis.start();
    if (lastFocus) lastFocus.focus();
  }
  $$('.js-book').forEach((b) => b.addEventListener('click', openBooking));
  $$('[data-close]', booking).forEach((b) => b.addEventListener('click', closeBooking));
  document.addEventListener('keydown', (e) => {
    if (booking.hidden) return;
    if (e.key === 'Escape') closeBooking();
    if (e.key === 'Tab') { // держим фокус внутри окна
      const f = $$('button, a[href], iframe', booking);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.openBooking = openBooking;

  /* ---------- FAQ: плавное раскрытие ---------- */
  // <details> работает и без JS; тут только закрываем остальные пункты при открытии одного
  $$('.faq__item').forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) $$('.faq__item').forEach((o) => { if (o !== d) o.open = false; });
  }));

  // Шапка: рамка после прокрутки + линейка прогресса
  const header = $('.header');
  const rulerMark = $('.ruler__mark');
  const rulerVal = $('.ruler__val');
  const darkSecs = $$('.services, .final, .footer');
  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    const mid = header.offsetHeight / 2;
    header.classList.toggle('is-dark', darkSecs.some((s) => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; }));
    if (rulerMark && rulerMark.offsetParent !== null) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(y / max, 1) : 0;
      const h = rulerMark.parentElement.clientHeight - 2;
      rulerMark.style.transform = `translateY(${(p * h).toFixed(1)}px)`;
      rulerVal.textContent = String(Math.round(y * 0.2646)).padStart(4, '0') + ' мм';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Переключатель филиалов
  const tabs = $$('.tab');
  const places = $$('.place');
  const placesSec = $('.places');
  const tabsEl = $('.tabs');
  const pinLbl = $('.plan__lbl');
  const pinLabels = ['A · ул. Правды, 2', 'B · Парковая, 29'];
  let current = 0;
  function selectPlace(idx, focus) {
    if (idx === current) return;
    const out = places[current];
    const inn = places[idx];
    tabs.forEach((t, i) => {
      const on = i === idx;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) tabs[idx].focus();
    tabsEl.classList.toggle('is-b', idx === 1);
    placesSec.classList.toggle('is-b', idx === 1);
    pinLbl.textContent = pinLabels[idx];
    const dir = idx > current ? 1 : -1;
    current = idx;
    if (animate) {
      gsap.killTweensOf([out, inn]);
      gsap.to(out, {
        xPercent: -12 * dir, opacity: 0, duration: 0.35, ease: 'power2.in',
        onComplete() {
          out.hidden = true; out.classList.remove('is-active');
          gsap.set(out, { clearProps: 'all' });
          inn.hidden = false; inn.classList.add('is-active');
          gsap.fromTo(inn, { xPercent: 12 * dir, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.6, ease: 'power3.out' });
          gsap.fromTo($$('.place__addr, .place__info > div, .chip', inn), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.04, ease: 'power3.out', delay: 0.05 });
          gsap.fromTo('.plan__pin', { scale: 0, rotate: 45 }, { scale: 1, rotate: 45, duration: 0.7, ease: 'back.out(2.5)', delay: 0.25 });
        },
      });
    } else {
      out.hidden = true; out.classList.remove('is-active');
      inn.hidden = false; inn.classList.add('is-active');
    }
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectPlace(i));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); selectPlace(current === 0 ? 1 : 0, true); }
    });
  });

  if (!animate) {
    root.classList.remove('js-anim');
    return;
  }

  /* =========================================================
     Анимации
     ========================================================= */
  window.__animReady = true;
  root.classList.add('motion');
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });

  // ---------- плавный скролл ----------
  let lenis = null;
  if (typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const target = id === '#top' ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      const off = target === 0 ? 0 : -(parseInt(getComputedStyle(root).getPropertyValue('--header-h'), 10) || 60);
      if (lenis) lenis.scrollTo(target, { offset: off, duration: 1.4 });
      else window.scrollTo({ top: target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY + off, behavior: 'smooth' });
    });
  });

  // ---------- утилиты разбивки текста ----------
  function splitWords(el) {
    Array.from(el.childNodes).forEach((node) => {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(' '));
          else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s); }
        });
        node.replaceWith(frag);
      } else if (node.nodeType === 1) splitWords(node);
    });
  }
  function splitLines(el) {
    const parts = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = parts.map((p) => `<span class="line"><span class="line__in">${p.trim()}</span></span>`).join('');
    return $$('.line__in', el);
  }

  const mm = gsap.matchMedia();

  // Разовые появления у элементов с CSS-hover на transform: на время твина отключаем
  // CSS-переход (иначе он «тормозит» GSAP), после — очищаем transform, чтобы снова работал hover.
  function oneShot(targets, vars) {
    const els = gsap.utils.toArray(targets);
    return gsap.from(els, Object.assign({}, vars, {
      onStart() { els.forEach((e) => { e.style.transition = 'none'; }); },
      onComplete() { gsap.set(els, { clearProps: 'transform' }); els.forEach((e) => { e.style.transition = ''; }); },
    }));
  }

  // ---------- 1. Первый экран: лезвие режет строки ----------
  const title = $('.hero__title');
  const lines = $$('.hero .line__in');
  const blade = $('.blade');
  const lineEls = $$('.hero .line');
  const intro = gsap.timeline({ delay: 0.15 });
  const lineBottom = (i) => lineEls[i].offsetTop + lineEls[i].offsetHeight;
  intro
    .to(blade, { scaleX: 1, duration: 0.6, ease: 'power3.inOut' })
    .to(blade, { y: () => lineBottom(0), duration: 0.55, ease: 'power2.inOut' })
    .to(lines[0], { yPercent: 0, duration: 1, ease: 'expo.out' }, '<0.25')
    .to(blade, { y: () => lineBottom(1), duration: 0.55, ease: 'power2.inOut' }, '<0.1')
    .to(lines[1], { yPercent: 0, duration: 1, ease: 'expo.out' }, '<0.25')
    .to(blade, { scaleX: 0, transformOrigin: 'right center', duration: 0.5, ease: 'power3.in' }, '<0.2')
    .to('.dim__bar', { scaleX: 1, duration: 0.8, ease: 'power3.inOut' }, '<')
    .to('.dim__t', { opacity: 1, duration: 0.5 }, '<0.4')
    .fromTo('.hero .reveal-fade', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1 }, '<-0.2')
    .from('.hero__num, .hero__comb', { opacity: 0, duration: 1.4, ease: 'power1.out' }, 0.4)
    .from('.hero__grid', { scaleX: 0, transformOrigin: 'left center', duration: 1.4, ease: 'power3.inOut' }, 0.2);
  // В заголовке задаём начальное положение через GSAP, чтобы снять CSS-заглушку
  gsap.set(lines, { y: 0, yPercent: 105 });
  root.classList.remove('js-anim');

  // Параллакс фона от мыши (только компьютер)
  mm.add('(hover: hover) and (pointer: fine) and (min-width: 900px)', () => {
    const layers = $$('[data-depth]').map((el) => ({
      d: parseFloat(el.dataset.depth),
      x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3.out' }),
    }));
    const onMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      layers.forEach((l) => { l.x(nx * 60 * l.d); l.y(ny * 40 * l.d); });
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  });

  // Параллакс фона и мягкий уход первого экрана при скролле
  const heroST = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.hero__num--a', { yPercent: 35, ease: 'none', scrollTrigger: heroST });
  gsap.to('.hero__num--b', { yPercent: -60, ease: 'none', scrollTrigger: heroST });
  gsap.to('.hero__comb', { yPercent: -120, rotate: -4, ease: 'none', scrollTrigger: heroST });
  gsap.to('.hero__inner', { yPercent: 14, opacity: 0.25, scale: 0.97, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // ---------- 2. Бегущая строка: ускоряется от скорости скролла ----------
  const mTrack = $('.marquee__track');
  const marqueeTween = gsap.to(mTrack, { xPercent: -50, duration: 24, ease: 'none', repeat: -1 });
  let mDecay;
  ScrollTrigger.create({
    trigger: '.marquee', start: 'top bottom', end: 'bottom top',
    onUpdate(self) {
      const v = Math.min(Math.abs(self.getVelocity()) / 300, 5);
      gsap.to(marqueeTween, { timeScale: 1 + v, duration: 0.2, overwrite: true });
      clearTimeout(mDecay);
      mDecay = setTimeout(() => gsap.to(marqueeTween, { timeScale: 1, duration: 0.8, overwrite: true }), 120);
    },
    onToggle(self) { self.isActive ? marqueeTween.play() : marqueeTween.pause(); },
  });
  gsap.from('.marquee', { yPercent: 60, rotate: 3, ease: 'none', scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'top 55%', scrub: true } });

  // ---------- 3. Манифест: слова загораются, штампы зачёркиваются ----------
  const manText = $('.manifest__text');
  splitWords(manText);
  $$('.strike', manText).forEach((s) => { const l = document.createElement('span'); l.className = 'strike__line'; l.setAttribute('aria-hidden', 'true'); s.appendChild(l); });
  const words = $$('.w', manText);
  const buildManifest = (tl) => {
    const step = 0.1;
    words.forEach((w, i) => {
      tl.to(w, { opacity: 1, duration: 0.3, ease: 'none' }, i * step);
      const strike = w.closest('.strike');
      if (strike) {
        const sw = $$('.w', strike);
        if (sw[sw.length - 1] === w) {
          tl.to($('.strike__line', strike), { scaleX: 1, duration: 0.35, ease: 'power2.inOut' }, i * step + 0.2);
        }
      }
    });
    tl.to('.manifest__note', { opacity: 1, duration: 0.4 }, '>-0.1');
    return tl;
  };
  gsap.set('.manifest__note', { opacity: 0 });
  mm.add('(min-width: 900px)', () => {
    buildManifest(gsap.timeline({ scrollTrigger: { trigger: '.manifest', start: 'top top', end: '+=140%', pin: '.manifest__pin', scrub: 0.6 } }));
  });
  mm.add('(max-width: 899px)', () => {
    buildManifest(gsap.timeline({ scrollTrigger: { trigger: '.manifest__text', start: 'top 85%', end: 'bottom 45%', scrub: 0.6 } }));
  });
  gsap.from('.manifest__label', { x: -40, opacity: 0, duration: 0.8, scrollTrigger: { trigger: '.manifest', start: 'top 70%' } });

  // ---------- 4. Услуги: тёмная панель раскрывается + горизонтальная лента ----------
  gsap.fromTo('.services__panel', { scaleX: 0.9 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.services', start: 'top bottom', end: 'top top', scrub: true } });
  const svcTitle = $('.services__title');
  const svcLines = splitLines(svcTitle);
  gsap.from(svcLines, { yPercent: 110, duration: 1.1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.services', start: 'top 60%' } });
  gsap.from('.services__hint, .services__head .label-light', { opacity: 0, y: 20, duration: 0.8, stagger: 0.1, scrollTrigger: { trigger: '.services', start: 'top 60%' } });

  const track = $('.services__track');
  const viewport = $('.services__viewport');
  const tickets = $$('.ticket');

  mm.add('(min-width: 900px)', () => {
    const dist = () => {
      const pad = parseFloat(getComputedStyle(viewport).paddingLeft) || 0;
      return Math.max(0, track.scrollWidth + pad * 2 - window.innerWidth);
    };
    const skew = gsap.quickTo(track, 'skewX', { duration: 0.5, ease: 'power3.out' });
    const h = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '.services', start: 'top top', end: () => '+=' + dist(), pin: '.services__pin', scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate(self) {
          gsap.set('.services__progress span', { scaleX: self.progress });
          skew(gsap.utils.clamp(-5, 5, self.getVelocity() / -400));
        },
        onLeave: () => skew(0), onLeaveBack: () => skew(0),
      },
    });
    oneShot(tickets.slice(0, 4), { y: 120, rotate: 4, opacity: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.services', start: 'top 40%' } });
    // Содержимое карточек «доезжает» внутри карточки, когда она въезжает в кадр
    tickets.slice(3).forEach((t) => {
      gsap.from($$('.ticket__name, .ticket__desc, .ticket__price', t), { x: 70, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: t, containerAnimation: h, start: 'left right', end: 'left 55%', scrub: true } });
    });
  });
  mm.add('(max-width: 899px)', () => {
    oneShot(tickets, { x: 80, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.services__viewport', start: 'top 85%' } });
    const onSc = () => {
      const max = viewport.scrollWidth - viewport.clientWidth;
      gsap.set('.services__progress span', { scaleX: max > 0 ? viewport.scrollLeft / max : 0 });
    };
    viewport.addEventListener('scroll', onSc, { passive: true });
    return () => viewport.removeEventListener('scroll', onSc);
  });

  // ---------- 5. Счётчики-барабаны ----------
  $$('.counter').forEach((el) => {
    const value = String(el.dataset.value);
    const suffix = el.dataset.suffix || '';
    el.innerHTML = `<span class="visually-hidden">${value}${suffix}</span>` + value.split('').map((d) => {
      let col = '';
      for (let r = 0; r < 2; r++) for (let n = 0; n < 10; n++) col += `<span>${n}</span>`;
      return `<span class="digit" aria-hidden="true"><span class="digit__col" data-d="${d}">${col}</span></span>`;
    }).join('') + (suffix ? `<span aria-hidden="true">${suffix}</span>` : '');
    const cols = $$('.digit__col', el);
    gsap.set(cols, { yPercent: 0 });
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter() {
        cols.forEach((c, i) => {
          const target = 10 + parseInt(c.dataset.d, 10);
          gsap.to(c, { yPercent: -target * 5, duration: 1.8 + i * 0.25, ease: 'power4.out', delay: i * 0.08 });
        });
      },
    });
  });
  gsap.from('.fact', { y: 40, opacity: 0, duration: 1, stagger: 0.1, scrollTrigger: { trigger: '.facts', start: 'top 80%' } });

  // ---------- 6. Заголовки секций: строки выезжают из масок ----------
  $$('.js-lines').forEach((el) => {
    const ls = splitLines(el);
    gsap.from(ls, { yPercent: 110, rotate: 2, duration: 1.1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
  gsap.from('.faq__item', { y: 30, opacity: 0, duration: 0.9, stagger: 0.07, scrollTrigger: { trigger: '.faq__list', start: 'top 85%' } });
  $$('.works__head > .mono, .rules > .mono, .places__head > .mono, .faq__head > .mono, .final > .mono').forEach((el) => {
    gsap.from(el, { x: -40, opacity: 0, duration: 0.9, scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  // ---------- 7. Работы: шторка-маска + масштаб ----------
  $$('.frame').forEach((f, i) => {
    const mask = $('.frame__in', f);
    // Обёртка для «встречного» сдвига маски; сам .ph остаётся свободным для hover-зума
    const ph = $('.ph', f);
    const wrap = document.createElement('div');
    wrap.className = 'ph-wrap';
    ph.replaceWith(wrap); wrap.appendChild(ph);
    const tl = gsap.timeline({ scrollTrigger: { trigger: f, start: 'top 88%' }, defaults: { duration: 1.3, ease: 'expo.inOut' } });
    tl.fromTo(mask, { yPercent: 100 }, { yPercent: 0 })
      .fromTo(wrap, { yPercent: -100, scale: 1.35 }, { yPercent: 0, scale: 1 }, 0)
      .from($('figcaption', f), { opacity: 0, y: 10, duration: 0.6, ease: 'power2.out' }, 0.8);
  });
  mm.add('(min-width: 900px)', () => {
    gsap.to('.frame--tall .frame__in', { y: -40, ease: 'none', scrollTrigger: { trigger: '.works__grid', start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // ---------- 8. Правила: строки поднимаются из-под линий ----------
  $$('.rule').forEach((r) => {
    oneShot($$('.rule__n, .rule__t, .rule__d', r), { yPercent: 120, opacity: 0, duration: 1, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 88%' } });
  });

  // ---------- 9. Адреса ----------
  gsap.from('.tabs', { y: 30, opacity: 0, duration: 0.9, scrollTrigger: { trigger: '.tabs', start: 'top 88%' } });
  gsap.from('.places__cards, .plan', { y: 60, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: '.places__grid', start: 'top 85%' } });
  gsap.from('.plan__pin', { scale: 0, rotate: 45, duration: 0.9, ease: 'back.out(2.5)', scrollTrigger: { trigger: '.plan', start: 'top 70%' } });

  // ---------- 10. Финал и подвал ----------
  gsap.from('.final__phone-in', { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.final__phone', start: 'top 90%' } });
  gsap.from('.final__actions .btn', { y: 30, opacity: 0, duration: 0.9, stagger: 0.1, scrollTrigger: { trigger: '.final__actions', start: 'top 92%' } });
  const big = $('.footer__big');
  big.innerHTML = big.textContent.split('').map((c) => `<span style="display:inline-block">${c}</span>`).join('');
  gsap.from($$('span', big), { yPercent: 100, opacity: 0, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  // ---------- кастомный курсор и магнитные кнопки (только мышь) ----------
  if (finePointer) {
    root.classList.add('has-cursor');
    const cur = $('.cursor');
    const label = $('.cursor__label');
    const coords = $('.cursor__coords');
    const cx = gsap.quickTo('.cursor__cross', 'x', { duration: 0.12, ease: 'power3.out' });
    const cy = gsap.quickTo('.cursor__cross', 'y', { duration: 0.12, ease: 'power3.out' });
    const rx = gsap.quickTo('.cursor__ring', 'x', { duration: 0.45, ease: 'power3.out' });
    const ry = gsap.quickTo('.cursor__ring', 'y', { duration: 0.45, ease: 'power3.out' });
    const tx = gsap.quickTo('.cursor__coords', 'x', { duration: 0.2, ease: 'power3.out' });
    const ty = gsap.quickTo('.cursor__coords', 'y', { duration: 0.2, ease: 'power3.out' });
    gsap.set('.cursor__cross, .cursor__ring, .cursor__coords', { x: -100, y: -100 });
    window.addEventListener('mousemove', (e) => {
      cx(e.clientX); cy(e.clientY); rx(e.clientX); ry(e.clientY); tx(e.clientX); ty(e.clientY);
      coords.textContent = `x ${String(e.clientX).padStart(4, '0')} · y ${String(e.clientY).padStart(4, '0')}`;
    }, { passive: true });
    document.addEventListener('mouseover', (e) => {
      const t = e.target.closest('[data-cursor]');
      cur.classList.toggle('is-hover', !!t);
      if (t) label.textContent = t.dataset.cursor;
      cur.classList.toggle('is-dark', !!e.target.closest('.services, .final, .footer, .marquee'));
    });
    document.addEventListener('mouseleave', () => gsap.set('.cursor__cross, .cursor__ring, .cursor__coords', { x: -100, y: -100 }));

    $$('.btn, .chip, .header__phone').forEach((b) => {
      const qx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' });
      const qy = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
      b.addEventListener('mousemove', (e) => {
        const r = b.getBoundingClientRect();
        qx((e.clientX - r.left - r.width / 2) * 0.25);
        qy((e.clientY - r.top - r.height / 2) * 0.35);
      });
      b.addEventListener('mouseleave', () => { qx(0); qy(0); });
    });
  }

  // Пересчитать позиции после загрузки шрифтов и картинок
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
