/* p-reply — «Відповідь клієнтці у вашому тоні».
   Лист Віри Петренко (MARYNA.inbox m1: плитки 60×120 немає до лютого, чи можна 60×60) → помічник збирає контекст:
   розкладку f4, нотатку n1 (перерахувати до середи), тон Марини → порівняння розкладок на стіні → чернетка у тоні Марини
   з варіантами «Докладно / Коротше» → Марина обирає коротший → «Надіслати» → перепитування → «Так» → лист .eml / .txt.
   ШІ імітований: тексти складено з даних MARYNA. Розміри стіни — константи демо (у data.js їх немає). */
(function () {
  'use strict';

  var M = window.MARYNA, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = M.fmt;
  var store = D.store('pp-p-reply');

  var STEPS = ['Лист Віри', 'Контекст', 'Чернетка', 'Надіслано'];
  var SCREENS = ['letter', 'context', 'draft', 'sent'];

  var MAIL = M.inbox.filter(function (m) { return m.id === 'm1'; })[0];
  var NOTE = M.notes.filter(function (n) { return n.id === 'n1'; })[0];
  var PLAN = M.file('f4');
  var VIRA = { name: MAIL.from, email: 'vira.petrenko@mail.demo' };
  var WALL = { w: 170, h: 240, name: 'стіна за ванною' };       /* см, з розкладки f4 (демо) */
  var DUE_TO = 'до середи, 16 грудня', DUE_ON = 'на середу, 16 грудня';
  var SUBJECT = 'Re: ' + MAIL.subject;

  var CONTEXT = [
    { id: 'mail', ic: 'send', t: 'Лист Віри', d: '«' + MAIL.subject + '», сьогодні о\u00a0' + MAIL.time, src: 'Вхідні Gmail' },
    { id: 'plan', ic: 'doc', t: PLAN.name, d: PLAN.type + ' від ' + F.dateNum(PLAN.date) + ' · ' + WALL.name + ' ' + WALL.w + '×' + WALL.h + ' см', src: PLAN.where },
    { id: 'note', ic: 'clock', t: 'Ваша нотатка', d: '«' + NOTE.text + '»', src: NOTE.src },
    { id: 'tone', ic: 'user', t: 'Ваш тон листів', d: M.me.tone, src: 'з 40 ваших листів клієнтам' }
  ];

  var DRAFT = {
    full: ['Віро, добрий день!', '',
      'Так, 60×60 підійде, проєкт від цього не постраждає. Що зміниться:',
      '— швів стане вдвічі більше, тому затирку візьмемо в тон плитки, щоб стіна не виглядала «в клітинку»;',
      '— на стіні за ванною розкладку почнемо від центру: по краях будуть однакові підрізки по 25 см, без вузьких смужок;',
      '— плитки знадобиться стільки ж, але запас краще взяти 10 % замість 7 % — підрізок більше.', '',
      'Оновлену розкладку надішлю до середи, 16 грудня. Якщо постачальник запропонує конкретну колекцію 60×60 — надішліть назву, перевірю відтінок і калібр.', '',
      'Гарного дня, Марина'].join('\n'),
    short: ['Віро, добрий день!', '',
      'Так, 60×60 підійде. Швів буде більше — затирку візьмемо в тон плитки, а розкладку почнемо від центру стіни, щоб по краях не було вузьких підрізок. Запас — 10 %.', '',
      'Оновлену розкладку надішлю до середи, 16 грудня.', '',
      'Гарного дня, Марина'].join('\n')
  };
  var VARIANTS = [{ id: 'full', label: 'Докладно' }, { id: 'short', label: 'Коротше' }];

  /* ───────────── стан ───────────── */
  function fresh() { return { i: 0, ctx: false, ver: 'full', text: '', confirm: false, sentAt: '' }; }
  var S = Object.assign(fresh(), store.get() || {});
  function save() { store.set(S); }
  var screen = document.getElementById('screen');
  function body() { return S.text || DRAFT[S.ver]; }

  function typo(root) {
    if (!root || root.nodeType !== 1 || /^(TEXTAREA|INPUT|SELECT|SCRIPT|STYLE)$/.test(root.nodeName)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      if (n.parentNode && n.parentNode.nodeName === 'TEXTAREA') continue;
      var t = n.nodeValue, u = t.replace(/(\d) (%|см|м²|грн)/g, '$1 $2').replace(/(\d) (грудня|лютого)/g, '$1 $2');
      if (u !== t) n.nodeValue = u;
    }
  }
  if (window.MutationObserver) new MutationObserver(function (ms) {
    ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (x) { typo(x.nodeType === 3 ? x.parentNode : x); }); });
  }).observe(screen, { childList: true, subtree: true });

  function go(i) { S.i = i; save(); render(); window.scrollTo(0, 0); var h = screen.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }
  function render() {
    var name = SCREENS[S.i];
    screen.innerHTML = '<div id="prSteps"></div><div id="prView" class="pr-view pr-in"></div>';
    K.steps(document.getElementById('prSteps'), STEPS, S.i);
    VIEWS[name](document.getElementById('prView'));
    Stage.state(name);
  }

  /* схема стіни: шви від центру; tw×th — плитка, см */
  function wall(tw, th, label, hi) {
    var W = WALL.w, H = WALL.h, s = 0.62, pad = 6, lines = '';
    for (var x = W / 2 % tw; x < W; x += tw) if (x > 0) lines += '<line x1="' + x * s + '" y1="0" x2="' + x * s + '" y2="' + H * s + '"/>';
    for (var y = H - th; y > 0; y -= th) lines += '<line x1="0" y1="' + y * s + '" x2="' + W * s + '" y2="' + y * s + '"/>';
    var cut = Math.round((W - Math.floor(W / 2 / tw) * 2 * tw) / 2);
    return '<figure class="pr-wall' + (hi ? ' is-new' : '') + '"><svg viewBox="' + (-pad) + ' ' + (-pad) + ' ' + (W * s + pad * 2) + ' ' + (H * s + pad * 2) + '" role="img" aria-label="' + esc(label + ': плитка ' + tw + '×' + th + ' см') + '">' +
      '<rect x="0" y="0" width="' + W * s + '" height="' + H * s + '" rx="2"/><g>' + lines + '</g></svg>' +
      '<figcaption><b>' + esc(label) + '</b><span>' + tw + '×' + th + ' см · ' + (H / th) + ' ' + F.plural(H / th, 'ряд', 'ряди', 'рядів') + ' · підрізки з боків по ' + cut + ' см</span></figcaption></figure>';
  }

  var VIEWS = {
    letter: function (v) {
      var c = M.client(MAIL.client);
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Лист від Віри Петренко</h1>' +
        '<article class="pr-mail o-card">' +
        '<div class="pr-mail-h"><span class="pr-av" aria-hidden="true">ВП</span><span class="pr-mail-who"><b>' + esc(MAIL.from) + '</b><span>' + esc(c.project) + ' · ' + esc(c.stage.toLowerCase()) + '</span></span><time>' + esc(MAIL.time) + '</time></div>' +
        '<p class="pr-mail-s">' + esc(MAIL.subject) + '</p>' +
        '<p class="pr-mail-b">' + esc(MAIL.text) + '</p></article>' +
        '<p class="o-muted">Щоб відповісти по суті, треба відкрити розкладку, згадати, що вже обіцяли, і підібрати слова. Зазвичай — хвилин 15–20.</p>' +
        '<div class="o-actions"><button type="button" class="o-btn pr-next" data-draft>' + K.icon('spark') + ' Підготувати відповідь</button></div>';
    },

    context: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Що помічник врахує</h1>' +
        '<p class="o-lead">Відповідь складається не «з голови», а з ваших файлів, нотаток і манери писати.</p>' +
        '<ul class="pr-ctx">' + CONTEXT.map(function (x) {
          return '<li class="o-card' + (S.ctx ? ' is-got' : '') + '" data-ctx="' + x.id + '"><span class="pr-ctx-ic" aria-hidden="true">' + K.icon(x.ic) + '</span>' +
            '<span class="pr-ctx-m"><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span><small>' + esc(x.src) + '</small></span>' +
            '<span class="pr-ctx-st">' + (S.ctx ? K.icon('check') : '<span class="o-typing" aria-label="читає"><i></i><i></i><i></i></span>') + '</span></li>';
        }).join('') + '</ul>' +
        '<section class="pr-cmp o-card"' + (S.ctx ? '' : ' hidden') + '><h2 class="o-h2">Що зміниться на стіні за ванною</h2>' +
        '<div class="pr-walls">' + wall(60, 120, 'Було в проєкті', false) + wall(60, 60, 'Якщо 60×60', true) + '</div>' +
        '<p class="pr-cmp-n">' + K.icon('alert') + '<span>Розкладку від центру зберігаємо, рядів стає вдвічі більше. Перерахунок — ' + esc(DUE_TO) + ' (ваша нотатка).</span></p></section>' +
        '<div class="o-actions"><button type="button" class="o-btn pr-next" data-go="2"' + (S.ctx ? '' : ' disabled') + '>Показати чернетку ' + K.icon('arrow') + '</button></div>';
      if (!S.ctx) animateContext(v);
    },

    draft: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Чернетка відповіді</h1>' +
        '<div class="pr-chat"></div>' +
        '<div class="pr-work" hidden>' +
        '<div class="pr-vars" role="group" aria-label="Варіант листа">' + VARIANTS.map(function (x) {
          return '<button type="button" class="o-chip pr-var" data-var="' + x.id + '" aria-pressed="' + (S.ver === x.id) + '">' + esc(x.label) + '</button>';
        }).join('') + '<span class="pr-len" id="prLen" aria-live="polite"></span></div>' +
        '<article class="pr-letter o-card">' +
        '<div class="pr-letter-row"><span>Кому</span><b>' + esc(VIRA.name) + '</b></div>' +
        '<div class="pr-letter-row"><span>Тема</span><b>' + esc(SUBJECT) + '</b></div>' +
        '<label class="pr-letter-b"><span class="o-label">Текст листа — можна правити</span><textarea class="o-textarea pr-text" id="prText" rows="12">' + esc(body()) + '</textarea></label>' +
        '</article>' +
        '<div class="pr-confirm o-card" id="prConfirm"' + (S.confirm ? '' : ' hidden') + '><p><b>Надіслати лист Вірі Петренко?</b></p><p class="o-muted">Помічник нічого не надсилає без вашого «так».</p>' +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun pr-next" data-approve>' + K.icon('check') + ' Так, надіслати</button><button type="button" class="o-btn o-btn--ghost" data-cancel>Ще ні</button></div></div>' +
        '<div class="o-actions" id="prSendRow"' + (S.confirm ? ' hidden' : '') + '><button type="button" class="o-btn pr-next" data-send>' + K.icon('send') + ' Надіслати</button></div>' +
        '</div>';
      K.ask(v.querySelector('.pr-chat'), '<p>Склав відповідь у вашому тоні: на «ви», без канцеляриту, з підписом. Пояснив Вірі, що зміниться, і пообіцяв розкладку до середи — як у вашій нотатці.</p>',
        { think: S.ver === 'full' && !S.text ? 1100 : 0, source: 'Лист Віри · ' + PLAN.name + ' · ' + NOTE.src + ' · ваші листи' }).then(function () {
        var w = v.querySelector('.pr-work'); if (w) { w.hidden = false; len(); }
      });
    },

    sent: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Відповідь надіслано</h1>' +
        '<p class="pr-ok">' + K.icon('check') + ' ' + esc(VIRA.name) + ' · «' + esc(SUBJECT) + '» · сьогодні о ' + esc(S.sentAt || '09:47') + '</p>' +
        '<article class="pr-final o-card"><p class="o-demo-mark">Демо-документ · вигадані дані</p><div class="pr-final-b">' + esc(body()).replace(/\n/g, '<br>') + '</div></article>' +
        '<p class="pr-next-line">' + K.icon('calendar') + '<span>Нагадування «Петренки: розкладка 60×60» стоїть ' + esc(DUE_ON) + ', 10:00.</span></p>' +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun pr-next" data-eml>' + K.icon('download') + ' Завантажити лист (.eml)</button><button type="button" class="o-btn o-btn--ghost" data-txt>' + K.icon('doc') + ' Текстом (.txt)</button></div>';
    }
  };

  function len() {
    var el = document.getElementById('prLen'); if (!el) return;
    var w = body().split(/\s+/).filter(Boolean).length;
    el.textContent = w + ' ' + F.plural(w, 'слово', 'слова', 'слів');
  }

  function animateContext(v) {
    var items = v.querySelectorAll('.pr-ctx li'), k = 0;
    (function step() {
      if (SCREENS[S.i] !== 'context' || !v.isConnected) return;
      if (k === items.length) {
        S.ctx = true; save();
        var c = v.querySelector('.pr-cmp'); c.hidden = false;
        var b = v.querySelector('[data-go="2"]'); b.disabled = false; b.focus({ preventScroll: true });
        return;
      }
      var li = items[k++];
      li.classList.add('is-got');
      li.querySelector('.pr-ctx-st').innerHTML = K.icon('check');
      K.wait(450).then(step);
    })();
  }

  function setVariant(id) {
    if (S.ver === id && !S.text) return;
    S.ver = id; S.text = ''; save();
    screen.querySelectorAll('[data-var]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-var') === id); });
    var ta = document.getElementById('prText'), letter = screen.querySelector('.pr-letter');
    letter.classList.add('is-busy');
    screen.querySelectorAll('[data-var],[data-send]').forEach(function (b) { b.disabled = true; });
    K.wait(700).then(function () {
      ta.value = DRAFT[id]; len();
      letter.classList.remove('is-busy');
      screen.querySelectorAll('[data-var],[data-send]').forEach(function (b) { b.disabled = false; });
    });
  }

  /* ───────────── файли ───────────── */
  function b64u(str) { var a = new TextEncoder().encode(str), s = ''; for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }
  function hdr(s) { return '=?UTF-8?B?' + b64u(s) + '?='; }
  function quoted() { return '\n\n' + MAIL.time + ', ' + MAIL.from + ' пише:\n> ' + MAIL.text; }
  function eml() {
    return ['From: ' + hdr(M.me.name) + ' <' + M.me.email + '>', 'To: ' + hdr(VIRA.name) + ' <' + VIRA.email + '>', 'Subject: ' + hdr(SUBJECT),
      'Date: Mon, 14 Dec 2026 ' + (S.sentAt || '09:47') + ':00 +0200', 'X-Demo: ' + hdr('Демо-документ · вигадані дані'), 'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '',
      b64u('Демо-документ · вигадані дані\n\n' + body() + quoted() + '\n').replace(/.{1,76}/g, '$&\r\n')].join('\r\n');
  }
  function txt() {
    return '﻿Демо-документ · вигадані дані\r\n\r\nКому: ' + VIRA.name + ' <' + VIRA.email + '>\r\nТема: ' + SUBJECT + '\r\nНадіслано: 14.12.2026, ' + (S.sentAt || '09:47') + '\r\n\r\n' +
      (body() + quoted()).replace(/\n/g, '\r\n') + '\r\n';
  }

  /* ───────────── події ───────────── */
  screen.addEventListener('input', function (e) {
    if (e.target.id === 'prText') { S.text = e.target.value === DRAFT[S.ver] ? '' : e.target.value; save(); len(); }
  });
  screen.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-draft')) { go(1); return; }
    if (t.hasAttribute('data-go')) { go(+t.getAttribute('data-go')); return; }
    if (t.hasAttribute('data-var')) { setVariant(t.getAttribute('data-var')); return; }
    if (t.hasAttribute('data-send')) {
      S.confirm = true; save();
      document.getElementById('prSendRow').hidden = true;
      var c = document.getElementById('prConfirm'); c.hidden = false;
      try { c.scrollIntoView({ block: 'nearest', behavior: K.reduced ? 'auto' : 'smooth' }); } catch (err) { /* old browser */ }
      c.querySelector('[data-approve]').focus({ preventScroll: true });
      return;
    }
    if (t.hasAttribute('data-cancel')) {
      S.confirm = false; save();
      document.getElementById('prConfirm').hidden = true; document.getElementById('prSendRow').hidden = false;
      return;
    }
    if (t.hasAttribute('data-approve')) {
      S.confirm = false; S.sentAt = '09:47'; /* у демо «сьогодні» — понеділок, ранок */
      go(3); D.toast('Відповідь надіслано Вірі Петренко');
      return;
    }
    if (t.hasAttribute('data-eml')) {
      D.download(new Blob([eml()], { type: 'message/rfc822' }), 'Відповідь_Вірі_Петренко_ДЕМО.eml');
      D.toast('Лист завантажено');
      return;
    }
    if (t.hasAttribute('data-txt')) {
      D.download(new Blob([txt()], { type: 'text/plain;charset=utf-8' }), 'Відповідь_Вірі_Петренко_ДЕМО.txt');
      D.toast('Текст листа завантажено');
    }
  });

  /* «Пройти з прикладом»: контекст зібрано, обрано коротший варіант — одразу до чернетки */
  Stage.action('prefill', function () {
    S.ctx = true; S.ver = 'short'; S.text = ''; S.confirm = false; save();
    go(2);
    D.toast('Заповнено прикладом — тисніть «Надіслати»');
  });

  render();
})();
