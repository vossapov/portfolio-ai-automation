/* «Екскурсія» по демо «Обрію»: людина нічого не вводить, лише тисне «Далі».
   1) Вступ поверх рамки: ситуація, яка постала перед ГО, і що покаже демо.
   2) «Почати» одразу запускає перший крок. Поки крок іде, знизу — підпис, що відбувається; курсор сам
      їде, друкує, натискає. Коли крок завершився — коротко «що відбулось» і підсвічена «Продовжити».
   3) Фінал: що отримала організація + «Пройти ще раз» / «Дослідити самостійно» / «Назад до сторінки».
   Застосунок під час екскурсії закритий прозорим шаром, щоб випадковий клік не збив сценарій.

   OTour.start({
     id, storage: ['obr-<id>'],                         // ключі стану застосунку (очищаються для «Пройти ще раз»)
     intro: { kicker, title, text, points: [..], cta }, // ситуація
     steps: [ { say: 'що зараз відбувається', done: 'що відбулось (після дії)', show: sel, btn: 'напис кнопки, що запускає ЦЕЙ крок', run: async function (t) {...} }, ... ],
     finish: { title, text }
   })
   t.click(sel) · t.type(sel, text) · t.select(sel, value) · t.wait(ms) · t.until(sel|fn, ms) · t.show(sel) · t.scroll(sel)
   Кожен метод повертає Promise; sel — CSS-селектор у межах документа. */
(function () {
  'use strict';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, reduced ? Math.min(ms, 60) : ms); }); }
  function $(sel) { return typeof sel === 'string' ? document.querySelector(sel) : sel; }

  var cfg, idx = -1, busy = false, stopped = false, ui = {}, cursor, shield;
  var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* ───── курсор ───── */
  function ensureCursor() {
    if (cursor) return cursor;
    cursor = document.createElement('div');
    cursor.className = 'ot-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 3l13 8.2-6.1 1.3 3.6 6.6-2.6 1.4-3.6-6.6L5 18.4z"/></svg><i class="ot-ripple"></i>';
    document.body.appendChild(cursor);
    var fr = document.querySelector('.demo-frame').getBoundingClientRect();
    place(fr.left + fr.width / 2, window.scrollY + fr.top + 120, true);
    return cursor;
  }
  function place(x, y, instant) {
    cursor.style.transition = instant || reduced ? 'none' : '';
    cursor.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
  }
  function centre(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + window.scrollX + Math.min(r.width / 2, 60), y: r.top + window.scrollY + r.height / 2 };
  }
  function scrollTo(el) {
    var r = el.getBoundingClientRect(), guideH = ui.guide ? ui.guide.offsetHeight : 0;
    var top = 90, bottom = window.innerHeight - guideH - 24;
    if (r.top >= top && r.bottom <= bottom) return sleep(0);
    var y = window.scrollY + r.top - Math.max(top, (bottom - top - r.height) / 2 + top);
    window.scrollTo({ top: Math.max(0, y), behavior: reduced ? 'auto' : 'smooth' });
    return sleep(520);
  }
  function moveTo(el) {
    ensureCursor();
    cursor.classList.remove('is-idle');
    return scrollTo(el).then(function () {
      var c = centre(el);
      place(c.x, c.y);
      return sleep(650);
    });
  }
  function ripple() {
    cursor.classList.remove('is-click'); void cursor.offsetWidth; cursor.classList.add('is-click');
    return sleep(220);
  }
  function until(sel, ms) {
    var t0 = Date.now(); ms = ms || 8000;
    return new Promise(function (res, rej) {
      (function poll() {
        if (stopped) return rej(new Error('stopped'));
        var el = typeof sel === 'function' ? sel() : $(sel);
        if (el && (el === true || (!el.disabled && el.offsetParent !== null))) return res(el);
        if (Date.now() - t0 > ms) return rej(new Error('Не дочекались: ' + sel));
        setTimeout(poll, 80);
      })();
    });
  }
  function glow(el) {
    el.classList.add('ot-glow');
    setTimeout(function () { el.classList.remove('ot-glow'); }, 1400);
  }

  var T = {
    wait: sleep,
    until: until,
    scroll: function (sel) { return until(sel).then(scrollTo); },
    show: function (sel) { return until(sel).then(function (el) { return moveTo(el).then(function () { glow(el); return sleep(500); }); }); },
    click: function (sel) {
      return until(sel).then(function (el) {
        return moveTo(el).then(ripple).then(function () { glow(el); el.click(); return sleep(380); });
      });
    },
    type: function (sel, text) {
      return until(sel).then(function (el) {
        return moveTo(el).then(ripple).then(function () {
          el.focus({ preventScroll: true });
          var proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
          var setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
          var i = 0, base = '';
          setter.call(el, base); el.dispatchEvent(new Event('input', { bubbles: true }));
          return new Promise(function (res) {
            (function tick() {
              if (reduced) i = text.length; else i = Math.min(text.length, i + 1 + (Math.random() < .3 ? 1 : 0));
              setter.call(el, text.slice(0, i));
              el.dispatchEvent(new Event('input', { bubbles: true }));
              if (i >= text.length) { el.dispatchEvent(new Event('change', { bubbles: true })); return res(); }
              setTimeout(tick, 28 + Math.random() * 30);
            })();
          }).then(function () { return sleep(300); });
        });
      });
    },
    select: function (sel, value) {
      return until(sel).then(function (el) {
        return moveTo(el).then(ripple).then(function () {
          el.value = value; el.dispatchEvent(new Event('change', { bubbles: true })); glow(el); return sleep(400);
        });
      });
    }
  };

  /* ───── розмітка ───── */
  var CHECK = '<svg class="ot-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function build() {
    var body = document.querySelector('.demo-frame-body');
    shield = document.createElement('div');
    shield.className = 'ot-shield';
    shield.title = 'Демо йде саме — тисніть «Продовжити» внизу';
    body.appendChild(shield);
    shield.addEventListener('click', nudge);

    var intro = cfg.intro;
    ui.intro = document.createElement('div');
    ui.intro.className = 'ot-intro';
    ui.intro.setAttribute('role', 'dialog');
    ui.intro.setAttribute('aria-modal', 'true');
    ui.intro.setAttribute('aria-labelledby', 'otIntroT');
    ui.intro.innerHTML =
      '<div class="ot-intro-card">' +
      '<p class="ot-kicker">' + esc(intro.kicker || 'Ситуація') + '</p>' +
      '<h1 class="ot-intro-t" id="otIntroT">' + esc(intro.title) + '</h1>' +
      '<p class="ot-intro-x">' + esc(intro.text) + '</p>' +
      (intro.points ? '<p class="ot-intro-h">Що покаже демо</p><ol class="ot-intro-p">' + intro.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol>' : '') +
      '<div class="ot-intro-a"><button type="button" class="ot-btn ot-btn--go" data-ot="start">' + esc(intro.cta || 'Почати') + ARROW + '</button>' +
      '<span class="ot-intro-note">' + cfg.steps.length + ' ' + plural(cfg.steps.length) + ' · усе заповниться саме</span></div>' +
      '</div>';
    document.body.appendChild(ui.intro);

    ui.guide = document.createElement('aside');
    ui.guide.className = 'ot-guide';
    ui.guide.setAttribute('aria-label', 'Гід по демо');
    ui.guide.hidden = true;
    ui.guide.innerHTML =
      '<div class="ot-guide-in">' +
      '<div class="ot-dots" aria-hidden="true">' + cfg.steps.map(function () { return '<i></i>'; }).join('') + '</div>' +
      '<p class="ot-say" role="status" aria-live="polite"></p>' +
      '<div class="ot-acts"></div>' +
      '<p class="ot-free-row" hidden><button type="button" class="ot-free" data-ot="free">Дослідити самостійно</button>' +
      '<span class="ot-free-note">Демо зупиниться, і ви зможете натискати все самі.</span></p>' +
      '</div>';
    document.body.appendChild(ui.guide);
    ui.say = ui.guide.querySelector('.ot-say');
    ui.acts = ui.guide.querySelector('.ot-acts');
    ui.dots = ui.guide.querySelectorAll('.ot-dots i');
    ui.free = ui.guide.querySelector('.ot-free-row');

    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-ot]');
      if (!b) return;
      var a = b.getAttribute('data-ot');
      if (a === 'start') startTour();
      else if (a === 'next') next();
      else if (a === 'again') again();
      else if (a === 'free' || a === 'explore') free();
    });
    window.addEventListener('resize', guideH);
    document.body.classList.add('ot-on');
  }
  function plural(n) { var a = n % 100, b = n % 10; return a > 10 && a < 20 ? 'кроків' : b === 1 ? 'крок' : b >= 2 && b <= 4 ? 'кроки' : 'кроків'; }
  /* людина клацає по інтерфейсу під час екскурсії: підсвічуємо «Продовжити» і пропонуємо вийти в самостійний режим */
  function nudge() {
    if (stopped || ui.guide.hidden) return;
    ui.guide.classList.add('ot-tried');
    if (ui.free.hidden) { ui.free.hidden = false; requestAnimationFrame(guideH); }
    ui.guide.classList.remove('ot-nudge'); void ui.guide.offsetWidth; ui.guide.classList.add('ot-nudge');
  }
  function guideH() { if (ui.guide && !ui.guide.hidden) document.body.style.setProperty('--ot-guide-h', ui.guide.offsetHeight + 'px'); }
  function setSay(html) {
    ui.say.innerHTML = html;
    ui.say.classList.remove('is-new'); void ui.say.offsetWidth; ui.say.classList.add('is-new');
    requestAnimationFrame(guideH);
  }
  function dots(n, now) { Array.prototype.forEach.call(ui.dots, function (d, i) { d.className = i < n ? 'is-done' : i === now ? 'is-now' : ''; }); }
  function readTime(html) {
    var len = String(html).replace(/<[^>]+>/g, '').length;
    return Math.min(3200, 900 + len * 14);
  }

  function startTour() {
    ui.intro.classList.add('is-out');
    document.body.classList.remove('ot-intro-on');
    setTimeout(function () { ui.intro.hidden = true; }, reduced ? 0 : 420);
    ui.guide.hidden = false;
    requestAnimationFrame(function () { ui.guide.classList.add('is-in'); });
    runStep(0);
  }
  /* крок: підпис «що зараз відбувається» → дія з курсором → «що відбулось» + підсвічена «Продовжити» */
  function runStep(i) {
    idx = i;
    var s = cfg.steps[i];
    busy = true;
    clearTarget();
    ui.guide.classList.remove('is-done');
    ui.guide.classList.add('is-running');
    ui.acts.innerHTML = '<span class="ot-busy" aria-hidden="true"><i></i><i></i><i></i></span>';
    dots(i, i);
    setSay(s.say);
    var pre = sleep(readTime(s.say));
    if (s.show) pre = Promise.all([pre, until(s.show, 6000).then(function (el) { el.classList.add('ot-target'); return moveTo(el); }).catch(function () {})]);
    pre.then(function () { clearTarget(); return s.run ? s.run(T) : null; })
      .catch(function (err) { if (window.console) console.warn(err); })
      .then(function () {
        if (stopped) return;
        busy = false;
        ui.guide.classList.remove('is-running');
        if (i >= cfg.steps.length - 1) return finish();
        var nx = cfg.steps[i + 1];
        dots(i + 1, -1);
        ui.guide.classList.add('is-done');
        setSay(CHECK + '<span class="ot-done">' + (s.done || 'Готово.') + '</span>');
        ui.acts.innerHTML = '<button type="button" class="ot-btn ot-btn--next" data-ot="next">' + esc(nx.btn || 'Продовжити') + ARROW + '</button>';
        if (cursor) cursor.classList.add('is-idle');
        var b = ui.acts.querySelector('button');
        if (b) b.focus({ preventScroll: true });
      });
  }
  function clearTarget() { Array.prototype.forEach.call(document.querySelectorAll('.ot-target'), function (x) { x.classList.remove('ot-target'); }); }
  function next() {
    if (busy || idx + 1 >= cfg.steps.length) return;
    runStep(idx + 1);
  }
  function finish() {
    var f = cfg.finish || {};
    dots(cfg.steps.length, -1);
    ui.guide.classList.add('is-done', 'is-final');
    setSay(CHECK + '<span class="ot-done"><b>' + esc(f.title || 'Готово') + '</b> ' + esc(f.text || '') + '</span>');
    var back = document.querySelector('[data-stage-back]');
    ui.acts.innerHTML =
      '<button type="button" class="ot-btn ot-btn--ghost" data-ot="again">Пройти ще раз</button>' +
      '<button type="button" class="ot-btn ot-btn--ghost" data-ot="explore">Дослідити самостійно</button>' +
      (back ? '<a class="ot-btn ot-btn--go" href="' + esc(back.getAttribute('href')) + '">До сторінки' + ARROW + '</a>' : '');
    if (cursor) cursor.classList.add('is-gone');
    shield.hidden = true;
    ui.free.hidden = true;
    requestAnimationFrame(guideH);
  }
  function again() {
    (cfg.storage || []).forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { /* unavailable */ } });
    try { sessionStorage.setItem('ot-skip-intro:' + cfg.id, '1'); } catch (e) { /* unavailable */ }
    window.location.reload();
  }
  function free() {
    stopped = true; busy = false;
    clearTarget();
    if (shield) shield.hidden = true;
    if (cursor) cursor.classList.add('is-gone');
    ui.guide.classList.remove('is-in');
    setTimeout(function () { ui.guide.hidden = true; }, 300);
    document.body.classList.remove('ot-on');
  }

  function start(c) {
    cfg = c;
    /* екскурсія завжди йде з чистого стану застосунку */
    (cfg.storage || []).forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { /* unavailable */ } });
    var ready = function () {
      build();
      var skip = false;
      try { skip = sessionStorage.getItem('ot-skip-intro:' + cfg.id) === '1'; sessionStorage.removeItem('ot-skip-intro:' + cfg.id); } catch (e) { /* unavailable */ }
      if (skip) { ui.intro.hidden = true; startTour(); }
      else document.body.classList.add('ot-intro-on');
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
  }

  window.OTour = { start: start, helpers: T };
})();
