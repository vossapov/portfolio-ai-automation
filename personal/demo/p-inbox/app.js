/* p-inbox — «Ранковий розбір пошти».
   Понеділок, 7 нових листів (MARYNA.inbox) → помічник розкладає їх по групах (термінове від клієнтів, новий запит,
   сьогодні, документи й податки, розсилки — сховано) → пропонує 4 дії, Марина підтверджує кожну →
   план на день → MD-файл «Підсумок_пошти_14_12_ДЕМО.md». ШІ імітований: тексти складено з даних MARYNA. */
(function () {
  'use strict';

  var M = window.MARYNA, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = M.fmt;
  var store = D.store('pp-p-inbox');

  var STEPS = ['Вхідні', 'Розбір', 'Дії', 'План на день'];
  var SCREENS = ['inbox', 'sort', 'actions', 'plan'];

  function mail(id) { return M.inbox.filter(function (m) { return m.id === id; })[0]; }
  function note(id) { return M.notes.filter(function (n) { return n.id === id; })[0]; }
  var tax = M.taxes.filter(function (t) { return t.id === 't3'; })[0];

  /* групи розбору; why — коротко, що помічник зрозумів із листа */
  var GROUPS = [
    { id: 'urgent', title: 'Клієнти — терміново', badge: 'o-badge--bad', mails: ['m1', 'm2'] },
    { id: 'lead', title: 'Новий запит', badge: 'o-badge--ai', mails: ['m4'] },
    { id: 'today', title: 'Клієнти — сьогодні', badge: '', mails: ['m6'] },
    { id: 'docs', title: 'Документи й податки', badge: 'o-badge--ok', mails: ['m3', 'm7'] },
    { id: 'promo', title: 'Розсилки — сховано', badge: '', mails: ['m5'], hidden: true }
  ];
  var WHY = {
    m1: 'Плитки 60×120 немає до лютого — Віра питає про 60×60. У вас є нотатка: «перерахувати розкладку до середи».',
    m2: 'Просять підтвердити презентацію в четвер після 15:00. У календарі чт, 17 грудня, 15:30 вільно.',
    m4: 'Рецепція й роздягальні, ≈45 м². Чекають ціну й терміни; нотатка — відповісти до вівторка.',
    m6: 'Шафу змонтовано, є фото. Звірити з проєктом дитячої — до виїзду в пʼятницю.',
    m3: 'Виписка ФОП за листопад. Збережу в «Документи / Бухгалтерія / 2026».',
    m7: 'Єдиний податок за IV квартал — до ' + F.dateNum(tax.due) + '. Додам нагадування.',
    m5: 'Рекламна розсилка. Сховано в «Акції», нічого не видалено.'
  };
  var ACTIONS = [
    { id: 'a1', mail: 'm3', title: 'Зберегти виписку за листопад', text: 'Файл «' + M.file('f6').name + '» → «Документи / Бухгалтерія / 2026».' },
    { id: 'a2', mail: 'm7', title: 'Нагадування про єдиний податок', text: 'Подія ' + F.dateNum(tax.due) + ' у календарі, нагадати за 7 днів і за 1 день. Сума за даними — ' + F.money(tax.amount) + '.' },
    { id: 'a3', mail: 'm2', title: 'Чернетка відповіді «Зерну»', text: '«Добрий день! Підтверджую презентацію концепції в четвер, 17 грудня, о 15:30. Візьму зразки дерева. Гарного дня, Марина». Надішлю лише після вашого «так».' },
    { id: 'a4', mail: 'm5', title: 'Ховати розсилки й надалі', text: 'Листи з акціями від магазинів одразу йдуть у «Акції». Раз на тиждень — коротка вижимка.' }
  ];
  var PLAN = [
    { t: '~15 хв', who: 'Віра Петренко', what: 'Відповісти про плитку 60×60. Розкладка «' + M.file('f4').name + '» уже під рукою; перерахунок — до середи, 16 грудня (' + note('n1').src + ').' },
    { t: '1 хв', who: 'Кав’ярня «Зерно»', what: 'Чернетку підтвердження на чт 15:30 готово — лишилось сказати «так». Не забути зразки дерева.' },
    { t: '~10 хв', who: 'Ірина Мельник', what: 'Переглянути фото шафи й звірити з проєктом дитячої.' },
    { t: '~30 хв', who: 'Студія йоги «Прана»', what: 'Комерційна пропозиція з ціною й термінами — до вівторка, 15 грудня.' }
  ];
  var DONE_BY_AI = ['Виписку за листопад збережено в «Документи / Бухгалтерія / 2026»', 'Нагадування про єдиний податок — ' + F.dateNum(tax.due) + ', за 7 і 1 день', 'Розсилку сховано в «Акції»'];

  /* ───────────── стан ───────────── */
  function fresh() { return { i: 0, sorted: false, ok: {} }; }
  var S = Object.assign(fresh(), store.get() || {});
  function save() { store.set(S); }
  var screen = document.getElementById('screen');

  function typo(root) {
    if (!root || root.nodeType !== 1 || /^(TEXTAREA|INPUT|SELECT|SCRIPT|STYLE)$/.test(root.nodeName)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var t = n.nodeValue, u = t.replace(/(\d) (?=\d{3}(?!\d))/g, '$1 ').replace(/(\d) (грн|%|хв|м²)/g, '$1 $2').replace(/(чт|пт|ЄП) (\d)/g, '$1 $2');
      if (u !== t) n.nodeValue = u;
    }
  }
  if (window.MutationObserver) new MutationObserver(function (ms) {
    ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (x) { typo(x.nodeType === 3 ? x.parentNode : x); }); });
  }).observe(screen, { childList: true, subtree: true });

  function decided() { return ACTIONS.filter(function (a) { return S.ok[a.id] != null; }).length; }
  function go(i) { S.i = i; save(); render(); window.scrollTo(0, 0); var h = screen.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }

  function render() {
    var name = SCREENS[S.i];
    screen.innerHTML = '<div id="piSteps"></div><div id="piView" class="pi-view pi-in"></div>';
    K.steps(document.getElementById('piSteps'), STEPS, S.i);
    VIEWS[name](document.getElementById('piView'));
    Stage.state(name);
  }

  function initials(name) { return name.replace(/[«»"]/g, '').split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase(); }
  function row(m, withWhy) {
    return '<li class="pi-mail' + (m.urgent ? ' is-urgent' : '') + '" data-mail="' + m.id + '">' +
      '<span class="pi-av pi-av--' + m.kind + '" aria-hidden="true">' + esc(initials(m.from)) + '</span>' +
      '<span class="pi-mail-main"><span class="pi-mail-top"><b>' + esc(m.from) + '</b><time>' + esc(m.time) + '</time></span>' +
      '<span class="pi-mail-subj">' + esc(m.subject) + '</span>' +
      (withWhy ? '<span class="pi-why">' + K.icon('spark') + '<span>' + esc(WHY[m.id]) + '</span></span>' : '<span class="pi-mail-snip">' + esc(m.text) + '</span>') +
      '</span></li>';
  }

  var VIEWS = {
    inbox: function (v) {
      var list = M.inbox.slice().sort(function (a, b) { return a.time < b.time ? 1 : -1; });
      v.innerHTML =
        '<div class="pi-head"><h1 class="o-h1" tabindex="-1">Вхідні</h1><span class="o-badge o-badge--warn">' + list.length + ' нових з 05:30</span></div>' +
        '<p class="o-lead">' + esc(F.dateLong(M.today).replace(/^./, function (c) { return c.toUpperCase(); })) + ', 9:30. Листи від клієнтів, банку, Дії й магазинів — упереміш.</p>' +
        '<ul class="pi-list o-card o-card--flat">' + list.map(function (m) { return row(m, false); }).join('') + '</ul>' +
        '<div class="o-actions"><button type="button" class="o-btn pi-next" data-sort>' + K.icon('spark') + ' Розібрати пошту</button></div>';
    },

    sort: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Пошту розібрано</h1>' +
        '<div class="pi-chat"></div>' +
        '<div class="pi-groups">' + GROUPS.map(function (g) {
          return '<section class="pi-group' + (g.hidden ? ' is-hidden' : '') + '" data-group="' + g.id + '">' +
            '<h2 class="pi-group-h"><span>' + esc(g.title) + '</span><span class="o-badge ' + g.badge + '" data-count>' + (S.sorted ? g.mails.length : 0) + '</span></h2>' +
            '<ul class="pi-list">' + (S.sorted ? g.mails.map(function (id) { return row(mail(id), true); }).join('') : '') + '</ul></section>';
        }).join('') + '</div>' +
        '<div class="o-actions"><button type="button" class="o-btn pi-next" data-go="2"' + (S.sorted ? '' : ' disabled') + '>Перевірити дії ' + K.icon('arrow') + '</button></div>';
      if (S.sorted) sortSummary(v, 0); else animateSort(v);
    },

    actions: function (v) {
      v.innerHTML =
        '<div class="pi-head"><h1 class="o-h1" tabindex="-1">Що помічник пропонує зробити</h1><span class="o-badge" id="piCount" aria-live="polite">вирішено ' + decided() + ' з ' + ACTIONS.length + '</span></div>' +
        '<p class="o-lead">Нічого не робиться без вас: перегляньте кожну дію й скажіть «так» або «ні».</p>' +
        '<div class="pi-acts">' + ACTIONS.map(actCard).join('') + '</div>' +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun pi-next" data-go="3"' + (decided() === ACTIONS.length ? '' : ' disabled') + '>' + K.icon('calendar') + ' Скласти план на день</button></div>';
    },

    plan: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">План на сьогодні</h1>' +
        '<div class="pi-chat"></div>' +
        '<div class="o-actions pi-dl-row" hidden><button type="button" class="o-btn o-btn--sun pi-next" data-dl>' + K.icon('download') + ' Завантажити підсумок (MD)</button><button type="button" class="o-btn o-btn--ghost" data-go="2">Повернутися до дій</button></div>';
      var html = '<p>Доброго ранку, Марино! Із 7 листів вашої уваги потребують 4 — разом близько години.</p>' +
        '<ol class="pi-plan">' + PLAN.map(function (p) { return '<li><span class="pi-plan-t">' + esc(p.t) + '</span><span><b>' + esc(p.who) + '.</b> ' + esc(p.what) + '</span></li>'; }).join('') + '</ol>' +
        '<p class="pi-sub-h">Уже зроблено з вашого дозволу</p><ul class="pi-done">' + DONE_BY_AI.filter(function (x, i) { return S.ok[['a1', 'a2', 'a4'][i]]; }).map(function (x) { return '<li>' + K.icon('check') + esc(x) + '</li>'; }).join('') + '</ul>';
      K.ask(v.querySelector('.pi-chat'), html, { think: 1100, source: '7 листів · нотатки iPhone і голосові · календар' }).then(function () {
        var r = v.querySelector('.pi-dl-row'); if (r) r.hidden = false;
      });
    }
  };

  function actCard(a) {
    var st = S.ok[a.id];
    return '<article class="pi-act o-card' + (st === true ? ' is-yes' : st === false ? ' is-no' : '') + '" data-act="' + a.id + '">' +
      '<div class="pi-act-main"><p class="pi-act-from">з листа: ' + esc(mail(a.mail).from) + '</p><h2 class="o-h2">' + esc(a.title) + '</h2><p class="pi-act-text">' + esc(a.text) + '</p></div>' +
      '<div class="pi-act-btns">' + (st == null ?
        '<button type="button" class="o-btn o-btn--sm" data-ok="' + a.id + '">' + K.icon('check') + ' Так</button><button type="button" class="o-btn o-btn--ghost o-btn--sm" data-no="' + a.id + '">Ні</button>' :
        '<span class="o-badge ' + (st ? 'o-badge--ok">' + K.icon('check') + ' зроблено' : '">не робимо') + '</span><button type="button" class="pi-undo" data-undo="' + a.id + '">змінити</button>') +
      '</div></article>';
  }

  function sortSummary(v, think) {
    var chat = v.querySelector('.pi-chat');
    if (!chat) return Promise.resolve();
    chat.innerHTML = '';
    return K.ask(chat, '<p>Розібрано 7 листів: <b>2 термінові</b> від клієнтів, 1 новий запит, 1 лист на сьогодні, виписку й нагадування від Дії. Розсилку сховано.</p>',
      { think: think, source: 'Вхідні Gmail · картки клієнтів · ваші нотатки' });
  }

  function animateSort(v) {
    var order = [];
    GROUPS.forEach(function (g) { g.mails.forEach(function (id) { order.push({ g: g.id, m: id }); }); });
    var k = 0;
    sortSummary(v, 900).then(function step() {
      if (SCREENS[S.i] !== 'sort' || !v.isConnected) return;
      if (k === order.length) {
        S.sorted = true; save();
        var b = v.querySelector('[data-go="2"]'); if (b) { b.disabled = false; b.focus({ preventScroll: true }); }
        return;
      }
      var o = order[k++], sec = v.querySelector('[data-group="' + o.g + '"]');
      sec.querySelector('.pi-list').insertAdjacentHTML('beforeend', row(mail(o.m), true));
      var c = sec.querySelector('[data-count]'); c.textContent = +c.textContent + 1;
      sec.classList.add('is-got');
      return K.wait(330).then(step);
    });
  }

  /* ───────────── підсумок у Markdown ───────────── */
  function md() {
    var L = [];
    L.push('> Демо-документ · вигадані дані', '');
    L.push('# Пошта: план на ' + F.dateLong(M.today), '');
    L.push('Розібрано 7 листів. Потребують уваги — 4, разом близько години.', '');
    L.push('## Зробити сьогодні', '');
    PLAN.forEach(function (p, i) { L.push((i + 1) + '. **' + p.who + '** (' + p.t + ') — ' + p.what); });
    L.push('', '## Як розкладено пошту', '');
    GROUPS.forEach(function (g) {
      L.push('### ' + g.title);
      g.mails.forEach(function (id) { var m = mail(id); L.push('- ' + m.time + ' · ' + m.from + ' — «' + m.subject + '». ' + WHY[id]); });
      L.push('');
    });
    L.push('## Рішення Марини щодо дій', '');
    ACTIONS.forEach(function (a) { L.push('- [' + (S.ok[a.id] ? 'x' : ' ') + '] ' + a.title + (S.ok[a.id] ? '' : ' — не робимо') + '. ' + a.text); });
    L.push('', '---', 'Помічник читає пошту й готує чернетки. Надсилає, зберігає й додає події лише з дозволу Марини.', '', 'Демо-документ · вигадані дані · Марина Коваль');
    return L.join('\n');
  }

  /* ───────────── події ───────────── */
  screen.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-sort')) { go(1); return; }
    if (t.hasAttribute('data-go')) { go(+t.getAttribute('data-go')); return; }
    var id = t.getAttribute('data-ok') || t.getAttribute('data-no') || t.getAttribute('data-undo');
    if (id) {
      if (t.hasAttribute('data-undo')) delete S.ok[id]; else S.ok[id] = t.hasAttribute('data-ok');
      save();
      var card = screen.querySelector('[data-act="' + id + '"]');
      card.outerHTML = actCard(ACTIONS.filter(function (a) { return a.id === id; })[0]);
      var c = document.getElementById('piCount'); c.textContent = 'вирішено ' + decided() + ' з ' + ACTIONS.length;
      c.classList.toggle('o-badge--ok', decided() === ACTIONS.length);
      var nb = screen.querySelector('[data-go="3"]'); nb.disabled = decided() !== ACTIONS.length;
      if (t.hasAttribute('data-ok') && id === 'a3') D.toast('Чернетку збережено — надішлеться після вашого «так»');
      return;
    }
    if (t.hasAttribute('data-dl')) {
      D.download(new Blob(['﻿' + md()], { type: 'text/markdown;charset=utf-8' }), 'Підсумок_пошти_14_12_ДЕМО.md');
      D.toast('Підсумок завантажено');
    }
  });

  /* «Пройти з прикладом»: пошту розкладено, усі дії підтверджено — одразу до плану */
  Stage.action('prefill', function () {
    S.sorted = true; ACTIONS.forEach(function (a) { S.ok[a.id] = true; }); save();
    go(2);
    D.toast('Заповнено прикладом — тисніть «Скласти план на день»');
  });

  render();
})();
