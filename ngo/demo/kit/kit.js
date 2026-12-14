/* Спільні помічники демо «Обрію». Потребує /ai/nonprofit/demo/demo.js (NGODemo) і kit/org.js (OBRIY).
   ШІ в демо ІМІТОВАНИЙ: відповіді заздалегідь складені з демо-даних, мережі немає.
     OKit.ask(container, htmlAnswer, opts) → Promise  — показує «друкує…», потім відповідь бульбашкою
     OKit.me(container, text)                         — бульбашка користувача
     OKit.wait(ms) → Promise
     OKit.icon(name) → svg-рядок (spark, check, arrow, doc, download, clock, alert, user, calendar)
     OKit.steps(el, names, currentIndex)              — рядок кроків із назвами (без цифр)
     OKit.reduced                                     — prefers-reduced-motion */
(function () {
  'use strict';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return window.NGODemo ? window.NGODemo.esc(s) : String(s); };

  var P = {
    spark: '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9L12 3.5z"/>',
    check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    camera: '<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    send: '<path d="M21 4L3 11l6.5 2.5L12 20l3-5.5L21 4zM9.5 13.5L21 4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>'
  };
  function icon(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (P[name] || P.spark) + '</svg>'; }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduced ? 0 : ms); }); }

  function scrollIntoView(el) { try { el.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }); } catch (e) { /* old browser */ } }

  function me(container, text) {
    var row = document.createElement('div');
    row.className = 'o-me';
    row.innerHTML = '<div class="o-me-bubble">' + esc(text) + '</div>';
    container.appendChild(row);
    scrollIntoView(row);
    return row;
  }

  /* opts.think — мс «друкує…» (типово 900), opts.source — підпис джерела під відповіддю */
  function ask(container, html, opts) {
    opts = opts || {};
    var row = document.createElement('div');
    row.className = 'o-ai';
    row.innerHTML = '<span class="o-ai-mark">' + icon('spark') + '</span><div class="o-ai-bubble" aria-live="polite"><span class="o-typing" aria-label="Помічник думає"><i></i><i></i><i></i></span></div>';
    container.appendChild(row);
    scrollIntoView(row);
    var bubble = row.querySelector('.o-ai-bubble');
    return wait(opts.think == null ? 900 : opts.think).then(function () {
      bubble.innerHTML = html + (opts.source ? '<div><span class="o-source">' + icon('doc') + esc(opts.source) + '</span></div>' : '');
      scrollIntoView(row);
      return row;
    });
  }

  function steps(el, names, current) {
    el.classList.add('o-steps');
    el.setAttribute('aria-label', 'Кроки');
    el.innerHTML = names.map(function (n, i) {
      var cls = i < current ? 'is-done' : i === current ? 'is-now' : '';
      return '<span class="o-step ' + cls + '"' + (i === current ? ' aria-current="step"' : '') + '>' + (i < current ? icon('check') : '') + esc(n) + '</span>';
    }).join('');
  }

  window.OKit = { ask: ask, me: me, wait: wait, icon: icon, steps: steps, reduced: reduced };
})();
