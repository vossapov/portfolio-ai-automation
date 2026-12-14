/* rep-finance — «Фінзвіт із чеків».
   Богдан додає фото 8 чеків → рядки розпізнано (дата, постачальник, сума) й віднесено до статей бюджету →
   перевірка за грантовою угодою: таксі вдень (п. 4.2) і обід 170 грн/особу (п. 4.5) потребують рішення →
   план/факт/залишок по статтях → XLSX «Фінзвіт_Q3_ДЕМО.xlsx» (аркуші «Чеки», «По статтях»).
   ШІ імітований: розпізнавання й перевірки складено з OBRIY детерміновано. */
(function () {
  'use strict';

  var O = window.OBRIY, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = O.fmt, G = O.grant;
  var store = D.store('obr-rep-finance');

  var STEPS = ['Чеки', 'Розпізнано', 'Перевірка', 'Підсумок'];
  var SCREENS = ['upload', 'lines', 'check', 'summary'];
  var R = O.receipts.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  var PERIOD = G.period;
  /* Подробиці для чеків із порушеннями — виводяться з даних чека, пункту угоди й заходу того самого дня. */
  var FLAG = {};
  R.forEach(function (r) { if (!r.ok) FLAG[r.id] = flagInfo(r); });
  function flagInfo(r) {
    var rule = O.rule(r.flag), ev = O.events.filter(function (e) { return e.date === r.date && e.status === 'done'; })[0];
    if (r.flag === 'c4.2') {
      var time = (r.what.match(/(\d{1,2}:\d{2})/) || [])[1];
      return {
        rule: r.flag, own: r.amount,
        why: (time ? 'Поїздка о ' + time + ', тобто вдень. ' : '') + 'Угода покриває таксі лише для людей з інвалідністю, уночі (22:00–06:00) або коли громадського транспорту немає.',
        noteOutcome: F.money(r.amount) + ' лишаються в гранті, пояснення піде в коментар до чека.',
        note: 'Денний рейс на заняття' + (ev ? ' «' + ev.title + '» (' + ev.place + ')' : '') + ' скасували, іншого транспорту до початку не було. Довідка перевізника додається.'
      };
    }
    if (r.flag === 'c4.5') {
      var people = +((r.what.match(/(\d+)\s+учасник/) || [])[1] || 1);
      var limit = +((rule.text.match(/(\d+)\s*грн/) || [])[1] || 0);
      var per = Math.round(r.amount / people), own = Math.max(0, r.amount - people * limit);
      return {
        rule: r.flag, own: own, people: people, limit: limit,
        why: F.money(r.amount) + ' на ' + people + ' ' + F.plural(people, 'учасника', 'учасників', 'учасників') + ' — це ' + F.money(per) + ' на людину. Ліміт угоди — ' + F.money(limit) + ' на людину за захід від 3 годин.',
        ownOutcome: 'До гранту — ' + F.money(r.amount - own) + ' (' + F.money(limit) + ' × ' + people + '), ' + F.money(own) + ' — з власних коштів.',
        noteOutcome: F.money(r.amount) + ' лишаються в гранті, пояснення піде в коментар до чека.',
        note: 'Заняття тривало 6 годин, учасники отримали обід і вечерю — фактично дві видачі їжі по ' + F.money(per / 2) + '.'
      };
    }
    return { rule: r.flag, own: r.amount, why: rule.title + ': витрата не відповідає пункту угоди.', noteOutcome: F.money(r.amount) + ' лишаються в гранті, пояснення піде в коментар до чека.', note: '' };
  }
  function ownLabel(r) { return 'Перенести ' + F.money(FLAG[r.id].own) + ' на власні кошти'; }
  function ownOutcome(r) { return FLAG[r.id].ownOutcome || (FLAG[r.id].own === r.amount ? 'Чек повністю переходить на власні кошти організації: ' + F.money(r.amount) + '.' : F.money(FLAG[r.id].own) + ' — з власних коштів.'); }
  function decided(r) { var d = S.dec[r.id]; return !!d && (d.type === 'own' || (d.type === 'note' && !!(d.note || '').trim())); }
  function statusText() {
    var left = flagged().filter(function (r) { return !decided(r); }).length, all = flagged().length;
    if (!left) return all === 2 ? 'Обидва рішення прийнято.' : 'Усі рішення прийнято.';
    if (left === all) return (all === 2 ? 'Два потребують' : all + ' ' + F.plural(all, 'потребує', 'потребують', 'потребують')) + ' вашого рішення — нижче пояснення й варіанти.';
    return 'Лишилося ' + left + ' ' + F.plural(left, 'рішення', 'рішення', 'рішень') + '.';
  }

  function fresh() {
    var lines = {}; R.forEach(function (r) { lines[r.id] = r.line; });
    return { i: 0, uploaded: false, read: false, lines: lines, dec: {}, approved: false };
  }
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

  function flagged() { return R.filter(function (r) { return !r.ok; }); }
  function resolved() { return flagged().every(decided); }
  /* частини чека: скільки йде на грант, скільки — на власні кошти */
  function split(r) {
    if (r.ok) return { grant: r.amount, own: 0 };
    var d = S.dec[r.id];
    if (d && d.type === 'own') return { grant: r.amount - FLAG[r.id].own, own: FLAG[r.id].own };
    return { grant: r.amount, own: 0 };
  }
  function lineName(id) { var b = O.budgetLine(id); return b ? b.name : id; }
  function perLine() {
    return G.budget.map(function (b) {
      var add = 0;
      R.forEach(function (r) { if (S.lines[r.id] === b.id) add += split(r).grant; });
      return { id: b.id, name: b.name, plan: b.plan, before: b.spent, add: add, fact: b.spent + add, left: b.plan - b.spent - add };
    });
  }
  function totals() {
    var g = 0, o = 0, all = 0;
    R.forEach(function (r) { var s = split(r); g += s.grant; o += s.own; all += r.amount; });
    return { grant: g, own: o, all: all };
  }

  /* ───────────── ілюстрація чека (SVG) ───────────── */
  function receiptSVG(r) {
    var zig = ''; for (var x = 90; x >= 0; x -= 10) zig += ' L' + x + ' ' + (x % 20 ? 133 : 128);
    var v = r.vendor.length > 18 ? r.vendor.slice(0, 17) + '…' : r.vendor;
    return '<svg viewBox="0 0 100 136" aria-hidden="true">' +
      '<path d="M0 0 H100 V128' + zig + ' Z" fill="#fff" stroke="#d6dbe3"/>' +
      '<text x="50" y="16" text-anchor="middle" font-size="7.5" font-weight="700" fill="#172233" font-family="sans-serif">' + esc(v) + '</text>' +
      '<text x="50" y="26" text-anchor="middle" font-size="6" fill="#8a879c" font-family="sans-serif">' + esc(F.dateNum(r.date)) + '</text>' +
      '<path d="M10 34 H90" stroke="#d6dbe3" stroke-dasharray="2 2"/>' +
      [44, 54, 64, 74].map(function (y, k) { return '<rect x="10" y="' + (y - 4) + '" width="' + (46 - k * 6) + '" height="4" rx="1" fill="#e4eef8"/><rect x="' + (74 - k % 2 * 6) + '" y="' + (y - 4) + '" width="' + (16 + k % 2 * 6) + '" height="4" rx="1" fill="#e4eef8"/>'; }).join('') +
      '<path d="M10 86 H90" stroke="#d6dbe3" stroke-dasharray="2 2"/>' +
      '<text x="10" y="100" font-size="7" fill="#172233" font-family="sans-serif">СУМА</text>' +
      '<text x="90" y="100" text-anchor="end" font-size="9" font-weight="700" fill="#1f3a5f" font-family="sans-serif">' + esc(r.amount.toLocaleString('uk-UA')) + ',00</text>' +
      '<g fill="#172233">' + [0, 3, 5, 6, 9, 11, 14, 15, 18, 21, 22, 25, 28, 30, 31, 34, 37, 39, 42, 44, 45, 48].map(function (x) { return '<rect x="' + (26 + x) + '" y="108" width="' + (x % 3 ? 1 : 2) + '" height="12"/>'; }).join('') + '</g>' +
      '</svg>';
  }

  /* ───────────── екрани ───────────── */
  function go(i) {
    S.i = i; save(); render();
    var v = document.getElementById('fnView'); if (v) v.classList.add('is-enter');   /* мʼякий перехід між екранами */
    window.scrollTo(0, 0); var h = screen.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }
  function render() {
    var name = SCREENS[S.i];
    screen.innerHTML = '<div id="fnSteps"></div><div id="fnView" class="fn-view"></div>';
    K.steps(document.getElementById('fnSteps'), STEPS, S.i);
    VIEWS[name](document.getElementById('fnView'));
    Stage.state(name);
  }

  var VIEWS = {
    upload: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Додайте фото чеків</h1>' +
        '<p class="o-lead">' + esc(PERIOD.label) + ' · грант ' + esc(G.id) + '. Можна все одразу — система сама розбере, що де.</p>' +
        (S.uploaded ?
          '<div class="fn-receipts">' + R.map(function (r) { return '<figure class="fn-rc">' + receiptSVG(r) + '<figcaption>' + esc(r.vendor) + '</figcaption></figure>'; }).join('') + '</div>' +
          '<p class="fn-okline">' + K.icon('check') + ' Завантажено ' + R.length + ' фото чеків</p>' :
          '<button type="button" class="fn-drop" data-upload>' + K.icon('camera') + '<b>Додати фото чеків</b><span>сфотографуйте або перетягніть файли</span></button>') +
        '<div class="o-actions">' + (S.uploaded ? '<button type="button" class="o-btn fn-next" data-go="1">' + K.icon('spark') + ' Розпізнати</button>' : '<button type="button" class="o-btn fn-next" data-upload>' + K.icon('camera') + ' Додати фото чеків</button>') + '</div>';
    },

    lines: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Розпізнано й рознесено по статтях</h1>' +
        '<div id="fnAsk"></div>' +
        '<div class="fn-list" id="fnList">' + R.map(rowHTML).join('') + '</div>' +
        '<div class="o-actions"><button type="button" class="o-btn fn-next" data-go="2"' + (S.read ? '' : ' disabled') + '>Перевірити за угодою ' + K.icon('arrow') + '</button></div>';
      var ask = document.getElementById('fnAsk');
      var html = '<p>Розпізнала ' + R.length + ' з ' + R.length + ' чеків на ' + F.money(totals().all) + ' і віднесла кожен до статті бюджету — за постачальником і змістом. Якщо стаття не та — змініть її.</p>';
      if (S.read) { K.ask(ask, html, { think: 0, source: 'Бюджет гранту ' + G.id }); return; }
      var rows = v.querySelectorAll('.fn-row');
      rows.forEach(function (row) { row.classList.add('is-wait'); });
      var k = 0;
      (function next() {
        if (!v.isConnected) return;
        if (k < rows.length) { rows[k].classList.remove('is-wait'); rows[k].classList.add('is-in'); k++; return K.wait(160).then(next); }
        K.ask(ask, html, { think: 600, source: 'Бюджет гранту ' + G.id }).then(function () {
          S.read = true; save();
          var b = v.querySelector('[data-go="2"]'); if (b) b.disabled = false;
        });
      })();
    },

    check: function (v) {
      var ok = R.filter(function (r) { return r.ok; });
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Перевірка за грантовою угодою</h1>' +
        '<div id="fnAsk"></div>' +
        '<div id="fnFlags" class="fn-flags"></div>' +
        '<div class="o-actions"><button type="button" class="o-btn fn-next" data-go="3"' + (resolved() ? '' : ' disabled') + '>До підсумку ' + K.icon('arrow') + '</button></div>';
      var html = '<p><b>' + ok.length + ' з ' + R.length + ' чеків відповідають угоді.</b> <span id="fnStatus">' + esc(statusText()) + '</span></p>';
      var show = function () { document.getElementById('fnFlags').innerHTML = flagged().map(flagHTML).join(''); };
      if (S.dec.seen) { K.ask(document.getElementById('fnAsk'), html, { think: 0, source: 'Грантова угода ' + G.id + ', розд. 4' }); show(); return; }
      K.ask(document.getElementById('fnAsk'), html, { think: 1000, source: 'Грантова угода ' + G.id + ', розд. 4' }).then(function () { S.dec.seen = true; save(); if (v.isConnected) show(); });
    },

    summary: function (v) {
      var L = perLine(), t = totals();
      var touched = {}; R.forEach(function (r) { touched[S.lines[r.id]] = true; });
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">План, факт і залишок по статтях</h1>' +
        '<div class="fn-kpi"><div><span>До гранту</span><b>' + F.money(t.grant) + '</b></div><div><span>Власні кошти</span><b>' + F.money(t.own) + '</b></div><div><span>Чеків</span><b>' + R.length + '</b></div></div>' +
        '<div class="o-card o-card--flat fn-tablecard"><div class="o-scroll-x"><table class="o-table fn-table"><thead><tr><th>Стаття</th><th>План</th><th>Факт</th><th>Залишок</th></tr></thead><tbody>' +
        L.map(function (l) {
          var p = Math.min(100, Math.round(l.fact / l.plan * 100));
          return '<tr' + (touched[l.id] ? ' class="is-hi"' : '') + '><td><b>' + esc(l.name) + '</b><div class="o-bar fn-bar"><i style="width:' + p + '%' + (p > 95 ? ';background:var(--d-warn)' : '') + '"></i></div></td>' +
            '<td data-l="План">' + F.money(l.plan) + '</td><td data-l="Факт">' + F.money(l.fact) + (l.add ? '<span class="fn-add">+' + F.money(l.add) + ' за чеками</span>' : '') + '</td><td data-l="Залишок">' + F.money(l.left) + '</td></tr>';
        }).join('') + '</tbody></table></div></div>' +
        '<p class="fn-small">Підсвічено статті, які змінилися за цими чеками.</p>' +
        '<div id="fnDone"></div>';
      doneBlock();
    }
  };

  function rowHTML(r) {
    return '<div class="fn-row" data-r="' + r.id + '">' +
      '<span class="fn-row-thumb" aria-hidden="true">' + receiptSVG(r) + '</span>' +
      '<span class="fn-row-main"><b>' + esc(r.vendor) + '</b><span>' + esc(F.dateNum(r.date)) + ' · ' + esc(r.what) + '</span></span>' +
      '<span class="fn-row-sum">' + F.money(r.amount) + '</span>' +
      '<label class="fn-row-line"><span class="fn-vh">Стаття бюджету для чека «' + esc(r.vendor) + '»</span><select class="o-select fn-select' + (S.lines[r.id] === r.line ? ' o-prefilled' : '') + '" data-line="' + r.id + '">' +
      G.budget.map(function (b) { return '<option value="' + b.id + '"' + (S.lines[r.id] === b.id ? ' selected' : '') + '>' + esc(b.name) + '</option>'; }).join('') + '</select></label>' +
      '</div>';
  }

  function flagHTML(r) {
    var f = FLAG[r.id], rule = O.rule(f.rule), d = S.dec[r.id] || {}, done = decided(r);
    var opt = function (type, label) {
      var on = d.type === type;
      return '<button type="button" class="fn-opt" role="radio" aria-checked="' + on + '" data-dec="' + type + '" data-id="' + r.id + '"><span class="fn-opt-dot" aria-hidden="true">' + K.icon('check') + '</span>' + esc(label) + '</button>';
    };
    return '<article class="fn-flag' + (done ? ' is-done' : '') + '" data-flag="' + r.id + '">' +
      '<header class="fn-flag-h"><span class="o-badge ' + (done ? 'o-badge--ok' : 'o-badge--warn') + '">' + K.icon(done ? 'check' : 'alert') + ' ' + esc(rule.ref) + ' · ' + (done ? 'вирішено' : esc(rule.title.toLowerCase())) + '</span>' +
      '<b>' + esc(r.vendor) + ' · ' + F.money(r.amount) + '</b><span class="fn-small">' + esc(F.dateNum(r.date)) + ' · ' + esc(r.what) + '</span></header>' +
      '<div class="o-ai"><span class="o-ai-mark">' + K.icon('spark') + '</span><div class="o-ai-bubble"><p>' + esc(f.why) + '</p>' +
      '<blockquote class="fn-quote">«' + esc(rule.text) + '»</blockquote><div><span class="o-source">' + K.icon('doc') + esc(rule.doc + ', ' + rule.ref) + '</span></div></div></div>' +
      '<div class="fn-choice" role="radiogroup" aria-label="Що робимо з чеком «' + esc(r.vendor) + '»">' + opt('own', ownLabel(r)) + opt('note', 'Додати пояснення') + '</div>' +
      (d.type === 'own' ? '<p class="fn-okline">' + K.icon('check') + ' ' + esc(ownOutcome(r)) + '</p>' : '') +
      (d.type === 'note' ? '<label class="o-field fn-note"><span>Пояснення для Фонду</span><textarea class="o-textarea' + (d.prefilled ? ' o-prefilled' : '') + '" data-note="' + r.id + '" rows="3">' + esc(d.note || '') + '</textarea></label>' +
        '<p class="fn-okline" data-outcome="' + r.id + '"' + (done ? '' : ' hidden') + '>' + K.icon('check') + ' ' + esc(f.noteOutcome) + ' Остаточне рішення — за Фондом.</p>' : '') +
      '</article>';
  }

  function doneBlock() {
    var el = document.getElementById('fnDone');
    if (!el) return;
    el.innerHTML = S.approved ?
      '<p class="fn-okline">' + K.icon('check') + ' Перевірено Богданом · ' + esc(F.dateNum(O.today)) + '. Таблиця піде в розділ «Фінансовий звіт».</p>' +
      '<div class="o-actions"><button type="button" class="o-btn o-btn--sun fn-next" data-xlsx>' + K.icon('download') + ' Завантажити XLSX</button></div>' :
      '<div class="o-actions"><button type="button" class="o-btn fn-next" data-approve>' + K.icon('check') + ' Перевірено</button><button type="button" class="o-btn o-btn--ghost" data-go="2">Назад до перевірки</button></div>';
  }

  /* ───────────── XLSX (SheetJS): «Чеки» і «По статтях» ───────────── */
  function xlsx() {
    var X = window.XLSX;
    if (!X) { D.toast('Не вдалося зібрати файл', { error: true }); return; }
    var head = [['Демо-документ · вигадані дані'], [O.org.name + ' · грант ' + G.id + ' · ' + O.donor.name], ['Підготував: ' + O.person('bohdan').name + ', ' + F.dateNum(O.today)], []];
    var a = head.concat([['Дата', 'Постачальник', 'Що оплачено', 'Сума, грн', 'Стаття бюджету', 'До гранту, грн', 'Власні кошти, грн', 'Перевірка за угодою', 'Коментар']]);
    R.forEach(function (r) {
      var s = split(r), d = S.dec[r.id] || {}, rule = r.flag ? O.rule(r.flag) : null;
      a.push([F.dateNum(r.date), r.vendor, r.what, r.amount, lineName(S.lines[r.id]), s.grant, s.own,
        r.ok ? 'відповідає' : rule.ref + ' — ' + (d.type === 'own' ? 'перенесено на власні кошти' : 'з поясненням'), d.type === 'note' ? d.note : '']);
    });
    var t = totals();
    a.push([], ['Разом', '', '', t.all, '', t.grant, t.own]);
    var ws1 = X.utils.aoa_to_sheet(a);
    ws1['!cols'] = [{ wch: 11 }, { wch: 24 }, { wch: 30 }, { wch: 10 }, { wch: 28 }, { wch: 13 }, { wch: 15 }, { wch: 34 }, { wch: 60 }];
    var b = head.concat([['Стаття бюджету', 'План, грн', 'Витрачено раніше, грн', 'За цими чеками, грн', 'Факт, грн', 'Залишок, грн', 'Використано, %']]);
    var P = 0, B = 0, A = 0;
    perLine().forEach(function (l) { P += l.plan; B += l.before; A += l.add; b.push([l.name, l.plan, l.before, l.add, l.fact, l.left, Math.round(l.fact / l.plan * 1000) / 10]); });
    b.push([], ['Разом', P, B, A, B + A, P - B - A, Math.round((B + A) / P * 1000) / 10]);
    var ws2 = X.utils.aoa_to_sheet(b);
    ws2['!cols'] = [{ wch: 32 }, { wch: 12 }, { wch: 20 }, { wch: 18 }, { wch: 12 }, { wch: 13 }, { wch: 15 }];
    var wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws1, 'Чеки');
    X.utils.book_append_sheet(wb, ws2, 'По статтях');
    var out = X.write(wb, { bookType: 'xlsx', type: 'array' });
    D.download(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Фінзвіт_Q3_ДЕМО.xlsx');
    D.toast('Фінзвіт завантажено');
  }

  /* ───────────── події ───────────── */
  screen.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-go')) { go(+t.getAttribute('data-go')); return; }
    if (t.hasAttribute('data-upload')) {
      screen.querySelectorAll('[data-upload]').forEach(function (b) { b.disabled = true; });
      var drop = screen.querySelector('.fn-drop');
      if (drop) drop.innerHTML = '<span class="o-typing" aria-label="Завантаження"><i></i><i></i><i></i></span><b>Завантажуємо ' + R.length + ' фото…</b>';
      K.wait(700).then(function () { S.uploaded = true; save(); render(); var n = screen.querySelector('.fn-next'); if (n) n.focus(); });
      return;
    }
    if (t.hasAttribute('data-dec')) {
      var id = t.getAttribute('data-id'), type = t.getAttribute('data-dec');
      var prev = S.dec[id] || {};
      S.dec[id] = type === 'note' ? { type: 'note', note: prev.note || FLAG[id].note, prefilled: !prev.note || prev.prefilled } : { type: 'own', note: prev.note };
      save(); refreshFlags(id, type);
      return;
    }
    if (t.hasAttribute('data-approve')) { S.approved = true; save(); doneBlock(); var x = screen.querySelector('[data-xlsx]'); if (x) x.focus(); return; }
    if (t.hasAttribute('data-xlsx')) { xlsx(); }
  });
  screen.addEventListener('change', function (e) {
    var s = e.target.closest('[data-line]');
    if (!s) return;
    S.lines[s.getAttribute('data-line')] = s.value; save();
    s.classList.remove('o-prefilled');
  });
  screen.addEventListener('input', function (e) {
    var n = e.target.closest('[data-note]');
    if (!n) return;
    var id = n.getAttribute('data-note');
    S.dec[id].note = n.value; S.dec[id].prefilled = false; save();
    n.classList.remove('o-prefilled');
    syncStatus(id);
  });

  /* резюме вгорі, ярлик пункту й зелений рядок наслідку — без перемальовування поля, у яке друкують */
  function syncStatus(id) {
    var st = document.getElementById('fnStatus'); if (st) st.textContent = statusText();
    var b = screen.querySelector('[data-go="3"]'); if (b) b.disabled = !resolved();
    if (!id) return;
    var r = R.filter(function (x) { return x.id === id; })[0], card = screen.querySelector('[data-flag="' + id + '"]');
    if (!card) return;
    var done = decided(r), rule = O.rule(FLAG[id].rule), badge = card.querySelector('.fn-flag-h .o-badge');
    card.classList.toggle('is-done', done);
    badge.className = 'o-badge ' + (done ? 'o-badge--ok' : 'o-badge--warn');
    badge.innerHTML = K.icon(done ? 'check' : 'alert') + ' ' + esc(rule.ref) + ' · ' + (done ? 'вирішено' : esc(rule.title.toLowerCase()));
    var out = card.querySelector('[data-outcome]'); if (out) out.hidden = !done;
  }

  function refreshFlags(id, type) {
    var box = document.getElementById('fnFlags');
    if (!box) return;
    box.innerHTML = flagged().map(flagHTML).join('');
    syncStatus();
    var focus = type === 'note' ? box.querySelector('[data-note="' + id + '"]') : box.querySelector('[data-dec="' + type + '"][data-id="' + id + '"]');
    if (focus) focus.focus();
  }

  /* «Пройти з прикладом»: чеки завантажено, по порушеннях — типові рішення; лишається тиснути «Далі» */
  Stage.action('prefill', function () {
    S.uploaded = true;
    S.dec.r2 = { type: 'note', note: FLAG.r2.note, prefilled: true };
    S.dec.r3 = { type: 'own' };
    save();
    render();
    D.toast('Заповнено прикладом — тисніть «Розпізнати»');
  });

  render();
})();
