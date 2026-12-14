/* rep-donor — «Чернетка звіту донору».
   Ірина обирає донора й період (підставлено: Партнерство громад, Q3) → система збирає розділи за шаблоном донора
   з бази «Обрію» (заходи, показники, анкета учасниці, бюджет) → Ірина перевіряє й затверджує кожен розділ →
   DOCX «Звіт_Q3_Партнерство_громад_ДЕМО.docx». ШІ імітований: тексти складено з OBRIY за шаблонами. */
(function () {
  'use strict';

  var O = window.OBRIY, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = O.fmt, G = O.grant, P = G.period;
  var store = D.store('obr-rep-donor');

  var STEPS = ['Донор і період', 'Збір даних', 'Розділи', 'Документ'];
  var SCREENS = ['pick', 'build', 'review', 'done'];
  var PERIODS = [
    { id: 'Q1', label: 'I квартал (березень–травень 2026)', sent: '12.06.2026' },
    { id: 'Q2', label: 'II квартал (червень–серпень 2026)', sent: '11.09.2026' },
    { id: 'Q3', label: P.label, sent: null }
  ];
  var EDIT_ADD = ' Попит перевищує план: в Очакові та Воскресенському вже є списки очікування на наступний набір.';

  /* ───────────── дані періоду ───────────── */
  var inPeriod = O.events.filter(function (e) { return e.status === 'done' && e.date >= P.from && e.date <= P.to; })
    .sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  var grantEvents = inPeriod.filter(function (e) { return e.program === G.program; });
  var later = O.events.filter(function (e) { return e.status === 'done' && e.date > P.to && e.program === G.program; });
  var girl = O.participants.filter(function (p) { return p.id === 'p03'; })[0];
  var ind = {}; G.indicators.forEach(function (x) { ind[x.id] = x; });
  var IND_SRC = {
    teens: 'відмітки присутності в базі учасників',
    sessions: 'журнал заходів',
    communities: 'громади в картках учасників',
    girls: 'стать в анкетах учасників',
    projects: 'проєкти, відмічені в картках учасників'
  };
  var plan = 0, spent = 0; G.budget.forEach(function (b) { plan += b.plan; spent += b.spent; });
  var tight = G.budget.filter(function (b) { return b.spent / b.plan > 0.9; });
  var photos = grantEvents.reduce(function (s, e) { return s + (e.photos || 0); }, 0);
  var people = grantEvents.reduce(function (s, e) { return s + e.participants; }, 0);

  function towns() {
    var t = []; grantEvents.forEach(function (e) { var x = e.place.split(',')[0]; if (t.indexOf(x) < 0) t.push(x); });
    return t.length > 1 ? t.slice(0, -1).join(', ') + ' і ' + t[t.length - 1] : t.join('');
  }
  function since(d) { return F.date(d).split(' ')[1]; }
  function pct(a, b) { return Math.round(a / b * 100); }
  function summaryText() {
    return 'У ' + P.label.replace('III квартал', 'III кварталі') + ' «Цифрова школа» продовжила безкоштовні заняття для підлітків у ' + ind.communities.done + ' громадах. ' +
      'З початку проєкту проведено ' + ind.sessions.done + ' з ' + ind.sessions.target + ' занять, навчання пройшли ' + ind.teens.done + ' підлітків (план — ' + ind.teens.target + '), ' +
      ind.girls.done + ' % учасників — дівчата. У звітному періоді — ' + grantEvents.length + ' ' + F.plural(grantEvents.length, 'захід', 'заходи', 'заходів') + ' для ' + people + ' ' + F.plural(people, 'учасника', 'учасників', 'учасників') + ' (громади: ' + towns() + ').';
  }

  /* Розділи за шаблоном донора: html — для перегляду, docx — для документа, src — джерело. */
  var SECTIONS = {
    summary: {
      src: 'Журнал заходів · показники проєкту',
      from: 'показники й журнал заходів',
      html: function () {
        return '<p>' + esc(summaryText()) + (S.edit ? '<mark class="rd-edit">' + esc(EDIT_ADD) + '</mark>' : '') + '</p>' +
          (S.edit ? '<p class="rd-note">' + K.icon('user') + 'Правка Ірини</p>' : '<button type="button" class="o-btn o-btn--ghost o-btn--sm" data-edit>' + K.icon('plus') + ' Додати речення від себе</button>');
      },
      docx: function () { return [para(summaryText() + (S.edit ? EDIT_ADD : ''))]; }
    },
    activities: {
      src: 'Журнал заходів, ' + F.dateNum(P.from) + '–' + F.dateNum(P.to),
      from: 'журнал заходів',
      html: function () {
        var other = inPeriod.filter(function (e) { return e.program !== G.program; });
        return '<div class="o-scroll-x"><table class="o-table rd-table"><thead><tr><th>Дата</th><th>Захід</th><th>Учасники</th></tr></thead><tbody>' +
          grantEvents.map(function (e) {
            return '<tr><td>' + esc(F.dateNum(e.date)) + '</td><td><b>' + esc(e.title) + '</b><br><span class="rd-sub">' + esc(e.place) + '</span></td><td>' + e.participants + ' (дівчат ' + e.girls + ')</td></tr>';
          }).join('') +
          '<tr class="is-hi"><td></td><td><b>Разом</b></td><td><b>' + people + '</b></td></tr></tbody></table></div>' +
          (other.length ? '<p class="rd-sub">Не входять у звіт гранту (інша програма): ' + other.map(function (e) { return esc(e.title) + ', ' + esc(F.dateNum(e.date)); }).join('; ') + '.</p>' : '') +
          (later.length ? '<p class="rd-sub">' + later.map(function (e) { return esc(e.title) + ' (' + esc(F.dateNum(e.date)) + ')'; }).join(', ') + ' — уже після ' + esc(F.date(P.to)) + ', піде у звіт наступного кварталу.</p>' : '');
      },
      docx: function () {
        return [table(['Дата', 'Захід', 'Місце', 'Учасники'], grantEvents.map(function (e) { return [F.dateNum(e.date), e.title, e.place, e.participants + ' (дівчат ' + e.girls + ')']; }).concat([['', 'Разом', '', String(people)]]), [1400, 3400, 3200, 1600])];
      }
    },
    indicators: {
      src: 'База учасників і журнал заходів «Обрію»',
      from: 'база учасників',
      html: function () {
        return '<ul class="rd-ind">' + G.indicators.map(function (x) {
          var p = Math.min(100, pct(x.done, x.target));
          return '<li><div class="rd-ind-top"><span>' + esc(x.name) + '</span><b>' + x.done + (x.unit === '%' ? ' %' : '') + ' <span class="rd-sub">з ' + x.target + (x.unit === '%' ? ' %' : '') + '</span></b></div>' +
            '<div class="o-bar"><i style="width:' + p + '%' + (x.done >= x.target ? ';background:var(--d-ok)' : '') + '"></i></div>' +
            '<p class="rd-star">* ' + esc(IND_SRC[x.id]) + '</p></li>';
        }).join('') + '</ul>';
      },
      docx: function () {
        return [table(['Показник', 'План', 'Факт', 'Звідки цифра'], G.indicators.map(function (x) { var u = x.unit === '%' ? ' %' : ''; return [x.name, x.target + u, x.done + u, IND_SRC[x.id]]; }), [3400, 1100, 1100, 4000])];
      }
    },
    stories: {
      src: 'Анкета учасниці Дарини Олійник · згода батьків на публікацію ✓',
      from: 'анкети учасників',
      html: function () {
        return '<p><b>' + esc(girl.name) + ', ' + girl.age + ' років, ' + esc(girl.community) + '.</b> У «Цифровій школі» з ' + since(girl.since) + '. ' +
          'За два квартали пройшла курс з веброзробки й разом із подругою зробила сторінку бібліотеки для юнацтва.</p>' +
          '<blockquote class="rd-quote">«' + esc(storyQuote()) + '»</blockquote>';
      },
      docx: function () { return [para(girl.name + ', ' + girl.age + ' років, ' + girl.community + '. У «Цифровій школі» з ' + since(girl.since) + '. За два квартали пройшла курс з веброзробки й разом із подругою зробила сторінку бібліотеки для юнацтва.'), para('«' + storyQuote() + '»', { italic: true })]; }
    },
    risks: {
      src: 'Бюджет гранту · грантова угода, п. 5.3',
      from: 'бюджет і угода',
      html: function () { return '<ul class="rd-list">' + risks().map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>'; },
      docx: function () { return risks().map(function (r) { return para('— ' + r); }); }
    },
    finance: {
      src: 'Облік бухгалтерії (Богдан Кравець), станом на ' + F.dateNum(P.to),
      from: 'облік бухгалтерії',
      html: function () {
        return '<div class="o-scroll-x"><table class="o-table rd-table rd-money"><thead><tr><th>Стаття</th><th>План</th><th>Витрачено</th><th>Залишок</th></tr></thead><tbody>' +
          G.budget.map(function (b) { return '<tr><td>' + esc(b.name) + '</td><td>' + F.money(b.plan) + '</td><td>' + F.money(b.spent) + '</td><td>' + F.money(b.plan - b.spent) + '</td></tr>'; }).join('') +
          '<tr class="is-hi"><td><b>Разом</b></td><td><b>' + F.money(plan) + '</b></td><td><b>' + F.money(spent) + '</b></td><td><b>' + F.money(plan - spent) + '</b></td></tr></tbody></table></div>' +
          '<p class="rd-sub">Деталізація за чеками — у фінзвіті, який готує Богдан.</p>';
      },
      docx: function () {
        var rows = G.budget.map(function (b) { return [b.name, F.money(b.plan), F.money(b.spent), F.money(b.plan - b.spent)]; });
        rows.push(['Разом', F.money(plan), F.money(spent), F.money(plan - spent)]);
        return [table(['Стаття бюджету', 'План', 'Витрачено', 'Залишок'], rows, [3700, 2000, 2000, 2000])];
      }
    },
    annex: {
      src: 'Грантова угода, п. 7.1',
      from: 'вимоги угоди',
      html: function () { return '<ul class="rd-list">' + annex().map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>'; },
      docx: function () { return annex().map(function (r) { return para('— ' + r); }); }
    }
  };
  function storyQuote() { return 'Я вперше зрозуміла, що можу сама зробити сайт, а не лише гортати чужі. Тепер хочу вчитися на програмістку.'; }
  function risks() {
    var r = tight.map(function (b) {
      return 'Стаття «' + b.name + '» використана на ' + pct(b.spent, b.plan) + ' %; залишок ' + F.money(b.plan - b.spent) + ' плануємо на роутер для Воскресенського. За потреби перерозподілимо до 10 % суми статті без погодження Фонду (п. 5.3).';
    });
    r.push('У Воскресенському частина занять відбувалася на власних телефонах учасників: ноутбуків не вистачає. Шукаємо додаткове фінансування на обладнання.');
    return r;
  }
  function annex() {
    return ['Списки учасників ' + grantEvents.length + ' заходів (' + people + ' осіб).', 'Фото із заходів — ' + photos + ' шт.; обличчя дітей без згоди батьків розмито (п. 6.3).', 'Копії чеків за період — ' + O.receipts.length + ' шт.'];
  }

  /* ───────────── стан ───────────── */
  function fresh() { return { i: 0, period: 'Q3', built: false, open: 'summary', ok: {}, edit: false }; }
  var S = Object.assign(fresh(), store.get() || {});
  function save() { store.set(S); }
  var screen = document.getElementById('screen');

  /* Типографіка: нерозривні пробіли в сумах («3 740 грн»), у «35 → 36», «п. 4.2» і без розриву в діапазонах (22:00–06:00). */
  function typo(root) {
    if (!root || root.nodeType !== 1 || /^(TEXTAREA|INPUT|SELECT|SCRIPT|STYLE)$/.test(root.nodeName)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      if (n.parentNode && n.parentNode.nodeName === 'TEXTAREA') continue;
      var t = n.nodeValue, u = t
        .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0')
        .replace(/(\d) (грн|%|осіб|шт\.|р\.|дн\.|день|дні|днів)/g, '$1\u00a0$2')
        .replace(/(\d)\s?–\s?(\d)/g, '$1\u2060–\u2060$2')
        .replace(/(\d) → (\d)/g, '$1\u00a0→\u00a0$2')
        .replace(/(п\.|розд\.) (\d)/g, '$1\u00a0$2');
      if (u !== t) n.nodeValue = u;
    }
  }
  if (window.MutationObserver) new MutationObserver(function (ms) {
    ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (x) { typo(x.nodeType === 3 ? x.parentNode : x); }); });
  }).observe(screen, { childList: true, subtree: true });
  var T = G.reportTemplate;
  function allOk() { return T.every(function (t) { return S.ok[t.id]; }); }
  function okCount() { return T.filter(function (t) { return S.ok[t.id]; }).length; }

  function go(i) { S.i = i; save(); render(); window.scrollTo(0, 0); var h = screen.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }

  function render() {
    var name = SCREENS[S.i];
    screen.innerHTML = '<div id="rdSteps"></div><div id="rdView" class="rd-view"></div>';
    K.steps(document.getElementById('rdSteps'), STEPS, S.i);
    VIEWS[name](document.getElementById('rdView'));
    Stage.state(name);
  }

  var VIEWS = {
    pick: function (v) {
      var per = PERIODS.filter(function (p) { return p.id === S.period; })[0];
      var days = F.daysFromToday(P.due);
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Для кого готуємо звіт?</h1>' +
        '<div class="rd-pick o-card">' +
        '<label class="o-field"><span>Донор і грант</span><select class="o-select o-prefilled" id="rdDonor"><option>' + esc(O.donor.name) + ' · ' + esc(G.id) + '</option></select></label>' +
        '<label class="o-field"><span>Звітний період</span><select class="o-select' + (S.period === 'Q3' ? ' o-prefilled' : '') + '" id="rdPeriod">' +
        PERIODS.map(function (p) { return '<option value="' + p.id + '"' + (p.id === S.period ? ' selected' : '') + '>' + esc(p.label) + '</option>'; }).join('') + '</select></label>' +
        (per.sent ? '<p class="rd-warn" role="status">' + K.icon('check') + 'Цей звіт уже подано ' + esc(per.sent) + '. Оберіть III квартал.</p>' :
          '<div class="rd-due"><span class="o-badge o-badge--warn">' + K.icon('clock') + ' дедлайн ' + esc(F.dateNum(P.due)) + ' · через ' + days + ' ' + F.plural(days, 'день', 'дні', 'днів') + '</span><span class="o-badge">шаблон донора · ' + T.length + ' розділів</span></div>') +
        '</div>' +
        '<div class="o-actions"><button type="button" class="o-btn rd-next" data-go="1"' + (per.sent ? ' disabled' : '') + '>' + K.icon('spark') + ' Зібрати чернетку</button></div>';
    },

    build: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Збираємо чернетку за шаблоном донора</h1>' +
        '<p class="o-lead">Дані беруться з бази «Обрію» — нічого не треба шукати в таблицях і чатах.</p>' +
        '<ul class="rd-build">' + T.map(function (t) {
          return '<li data-sec="' + t.id + '" class="' + (S.built ? 'is-done' : '') + '"><span class="rd-build-ic" aria-hidden="true">' + K.icon('check') + '</span>' +
            '<span class="rd-build-main"><b>' + esc(t.title) + '</b><span>' + esc(SECTIONS[t.id].from) + '</span></span><span class="rd-build-st">' + (S.built ? 'готово' : 'чекає') + '</span></li>';
        }).join('') + '</ul>' +
        '<div class="o-actions"><button type="button" class="o-btn rd-next" data-go="2"' + (S.built ? '' : ' disabled') + '>Перевірити розділи ' + K.icon('arrow') + '</button></div>';
      if (!S.built) animateBuild(v);
    },

    review: function (v) {
      v.innerHTML =
        '<div class="rd-head"><h1 class="o-h1" tabindex="-1">Перевірте розділи</h1><span class="o-badge' + (allOk() ? ' o-badge--ok' : '') + '" id="rdCount" aria-live="polite">затверджено ' + okCount() + ' з ' + T.length + '</span></div>' +
        '<div class="rd-acc">' + T.map(function (t) { return sectionCard(t); }).join('') + '</div>' +
        '<div class="rd-bar"><button type="button" class="o-btn o-btn--sun rd-next" data-go="3"' + (allOk() ? '' : ' disabled') + '>' + K.icon('doc') + ' Сформувати звіт</button></div>';
      fillOpen(true);
    },

    done: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Звіт готовий до відправки</h1>' +
        '<p class="o-lead">Усі ' + T.length + ' розділів затвердила Ірина. Документ — за шаблоном Фонду, з таблицями показників і бюджету.</p>' +
        '<div class="rd-paper" aria-label="Перегляд першої сторінки звіту">' +
        '<p class="rd-paper-mark">Демо-документ · вигадані дані</p>' +
        '<p class="rd-paper-t">Звіт за ' + esc(P.label) + '</p>' +
        '<p class="rd-paper-s">' + esc(O.org.name) + ' → ' + esc(O.donor.name) + ' · грант ' + esc(G.id) + ' «' + esc(G.title) + '»</p>' +
        '<ul class="rd-paper-toc">' + T.map(function (t) { return '<li>' + esc(t.title) + (t.id === 'summary' && S.edit ? ' <span class="rd-sub">· з правкою Ірини</span>' : '') + '</li>'; }).join('') + '</ul>' +
        '</div>' +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun rd-next" data-docx>' + K.icon('download') + ' Завантажити DOCX</button><button type="button" class="o-btn o-btn--ghost" data-go="2">Повернутися до розділів</button></div>';
    }
  };

  function sectionCard(t) {
    var open = S.open === t.id, ok = !!S.ok[t.id];
    return '<section class="rd-sec' + (open ? ' is-open' : '') + (ok ? ' is-ok' : '') + '" data-sec="' + t.id + '">' +
      '<h2><button type="button" class="rd-sec-h" aria-expanded="' + open + '" aria-controls="rd-b-' + t.id + '" data-open="' + t.id + '">' +
      '<span class="rd-sec-t">' + esc(t.title) + '</span><span class="o-badge ' + (ok ? 'o-badge--ok' : 'o-badge--ai') + '">' + (ok ? K.icon('check') + ' затверджено' : 'чернетка') + '</span></button></h2>' +
      '<div class="rd-sec-b" id="rd-b-' + t.id + '"' + (open ? '' : ' hidden') + '></div></section>';
  }

  /* відкритий розділ: відповідь помічника з джерелом + «Затвердити розділ» */
  function fillOpen(instant) {
    var t = T.filter(function (x) { return x.id === S.open; })[0];
    if (!t) return;
    var b = document.getElementById('rd-b-' + t.id);
    if (!b) return;
    b.innerHTML = '<div class="rd-chat"></div><div class="o-actions rd-sec-act"></div>';
    var sec = SECTIONS[t.id];
    K.ask(b.querySelector('.rd-chat'), sec.html(), { think: instant || S.ok[t.id] ? 0 : 650, source: sec.src }).then(function () {
      b.querySelector('.rd-sec-act').innerHTML = S.ok[t.id] ? '<span class="rd-okline">' + K.icon('check') + ' Затверджено Іриною</span>' :
        '<button type="button" class="o-btn rd-approve rd-next" data-approve="' + t.id + '">' + K.icon('check') + ' Затвердити розділ</button>';
    });
  }

  function animateBuild(v) {
    var items = v.querySelectorAll('.rd-build li'), k = 0;
    (function step() {
      if (SCREENS[S.i] !== 'build' || !v.isConnected) return;
      if (k > 0) { items[k - 1].className = 'is-done'; items[k - 1].querySelector('.rd-build-st').textContent = 'готово'; }
      if (k === items.length) {
        S.built = true; save();
        var b = v.querySelector('[data-go="2"]'); if (b) { b.disabled = false; b.focus(); }
        return;
      }
      items[k].className = 'is-work'; items[k].querySelector('.rd-build-st').innerHTML = '<span class="o-typing" aria-label="збирається"><i></i><i></i><i></i></span>';
      k++;
      K.wait(420).then(step);
    })();
  }

  /* ───────────── DOCX без бібліотек, крім JSZip (WordprocessingML) ───────────── */
  function xml(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function para(text, o) {
    o = o || {};
    return '<w:p><w:pPr>' + (o.center ? '<w:jc w:val="center"/>' : '') + '<w:spacing w:after="' + (o.after == null ? 120 : o.after) + '"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>' + (o.bold ? '<w:b/>' : '') + (o.italic ? '<w:i/>' : '') +
      (o.color ? '<w:color w:val="' + o.color + '"/>' : '') + '<w:sz w:val="' + (o.size || 22) + '"/></w:rPr><w:t xml:space="preserve">' + xml(text) + '</w:t></w:r></w:p>';
  }
  function table(head, rows, widths) {
    var cell = function (t, w, b) { return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + (b ? '<w:shd w:val="clear" w:color="auto" w:fill="E4EEF8"/>' : '') + '</w:tcPr>' + para(t, { bold: b, size: 19, after: 40 }) + '</w:tc>'; };
    var border = '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (b) { return '<w:' + b + ' w:val="single" w:sz="4" w:color="A0A8B4"/>'; }).join('') + '</w:tblBorders>';
    return '<w:tbl><w:tblPr><w:tblW w:w="' + widths.reduce(function (a, b) { return a + b; }, 0) + '" w:type="dxa"/>' + border + '</w:tblPr><w:tblGrid>' + widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join('') + '</w:tblGrid>' +
      '<w:tr>' + head.map(function (h, i) { return cell(h, widths[i], true); }).join('') + '</w:tr>' +
      rows.map(function (r) { return '<w:tr>' + r.map(function (x, i) { return cell(x, widths[i]); }).join('') + '</w:tr>'; }).join('') + '</w:tbl>' + para('', { after: 60 });
  }
  function docxBlob() {
    var bodyXml = para('Демо-документ · вигадані дані', { size: 16, color: '8A879C' }) +
      para('Звіт за ' + P.label, { bold: true, size: 32, after: 80 }) +
      para(O.org.name + ' → ' + O.donor.name, { size: 22 }) +
      para('Грант ' + G.id + ' «' + G.title + '» · звітний період ' + F.dateNum(P.from) + '–' + F.dateNum(P.to), { size: 20, color: '5B5870', after: 240 });
    T.forEach(function (t) {
      bodyXml += para(t.title, { bold: true, size: 26, after: 100 });
      bodyXml += SECTIONS[t.id].docx().join('');
      bodyXml += para('Джерело даних: ' + SECTIONS[t.id].src, { size: 16, color: '6A45E0', after: 240 });
    });
    bodyXml += para('Підготувала: ' + O.person('iryna').name + ', ' + O.person('iryna').role.toLowerCase() + ' · ' + F.dateNum(O.today), { size: 20 });
    var footer = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' + para('Демо-документ · вигадані дані · ' + O.org.name, { size: 16, color: '8A879C', center: true }) + '</w:ftr>';
    var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>' + bodyXml +
      '<w:sectPr><w:footerReference w:type="default" r:id="rIdF"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="850" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>';
    var zip = new window.JSZip();
    zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>');
    zip.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    zip.file('word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdF" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>');
    zip.file('word/document.xml', doc);
    zip.file('word/footer1.xml', footer);
    return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }

  /* ───────────── події ───────────── */
  screen.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-go')) { go(+t.getAttribute('data-go')); return; }
    if (t.hasAttribute('data-open')) {
      var id = t.getAttribute('data-open');
      S.open = S.open === id ? null : id; save();
      refreshAcc();
      return;
    }
    if (t.hasAttribute('data-edit')) { S.edit = true; save(); fillOpen(true); D.toast('Речення додано — його видно в чернетці'); return; }
    if (t.hasAttribute('data-approve')) {
      S.ok[t.getAttribute('data-approve')] = true;
      var next = T.filter(function (x) { return !S.ok[x.id]; })[0];
      S.open = next ? next.id : null; save();
      refreshAcc();
      return;
    }
    if (t.hasAttribute('data-docx')) {
      if (!window.JSZip) { D.toast('Не вдалося зібрати документ', { error: true }); return; }
      t.disabled = true;
      docxBlob().then(function (blob) {
        D.download(blob, 'Звіт_Q3_Партнерство_громад_ДЕМО.docx');
        D.toast('Звіт завантажено');
        t.disabled = false;
      });
    }
  });
  screen.addEventListener('change', function (e) {
    if (e.target.id === 'rdPeriod') { S.period = e.target.value; save(); render(); var s = document.getElementById('rdPeriod'); if (s) s.focus(); }
  });

  function refreshAcc() {
    var acc = screen.querySelector('.rd-acc');
    if (!acc) return;
    acc.innerHTML = T.map(sectionCard).join('');
    var c = document.getElementById('rdCount');
    c.textContent = 'затверджено ' + okCount() + ' з ' + T.length;
    c.classList.toggle('o-badge--ok', allOk());
    screen.querySelector('[data-go="3"]').disabled = !allOk();
    fillOpen(false);
    var open = S.open && screen.querySelector('.rd-sec[data-sec="' + S.open + '"]');
    var target = open || screen.querySelector('.rd-bar');
    if (target) try { target.scrollIntoView({ block: 'start', behavior: K.reduced ? 'auto' : 'smooth' }); } catch (err) { /* old browser */ }
    if (!open) { var f = screen.querySelector('[data-go="3"]'); if (f) f.focus({ preventScroll: true }); }
  }

  /* «Пройти з прикладом»: Q3 обрано, правка-приклад у підсумку вже внесена — лишається тиснути кнопки */
  Stage.action('prefill', function () {
    S.period = 'Q3'; S.edit = true; save();
    render();
    D.toast('Заповнено прикладом — тисніть «Зібрати чернетку»');
  });

  render();
})();
