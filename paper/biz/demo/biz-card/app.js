/* biz-card — «З таблиці в картку товару».
   Катерина (маркетинг «Каштана») відкриває товарну таблицю → обирає рядок KT-60058 (лопата для снігу) →
   змінює залишок після поставки й ставить акційну ціну → картка товару в стилі «Каштана» оновлюється сама →
   помічник готує чернетку опису лише з даних рядка й характеристик → Катерина доповнює й затверджує →
   звірка «картка = таблиця» (ціна, акція, залишок) → справжній PNG картки (html-to-image) + XLSX таблиці.
   Без інтеграцій з обліком. ШІ імітований детерміновано з window.LUX і констант нижче. */
(function () {
  'use strict';

  var L = window.LUX, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var store = D.store('pp-biz-card');
  var esc = D.esc, F = L.fmt;
  var screenEl = document.getElementById('screen');
  var KAT = L.person('kateryna');
  var DELIV = L.rule('deliv');
  var BRAND = L.brand.colors;
  var DEMO_MARK = 'Демо-документ · вигадані дані';
  var PROMO_TILL = '2026-12-21';
  var FOCUS = 'KT-60058';

  /* рядки товарної таблиці (з каталогу «Каштана», лише читаємо) */
  var SKUS = ['KT-10231', 'KT-20455', 'KT-50120', 'KT-60033', 'KT-60058', 'KT-30102'];
  /* характеристики, яких немає в data.js — довідник магазину (вигаданий) */
  var FEAT = {
    'KT-60058': ['ківш 46\u00a0см з металевою окантовкою', 'держак 130\u00a0см', 'вага 1,1\u00a0кг'],
    'KT-60033': ['10 м, 100 LED', 'тепле біле світло', 'для приміщень'],
    'KT-10231': ['10 л', 'витрата до 8 м² з 1 л', 'колерування безкоштовно'],
    'KT-20455': ['мішок 25 кг', 'для плитки на підлогу й стіни', 'всередині приміщень'],
    'KT-50120': ['3 лампи', '10 Вт = 75 Вт розжарювання', 'цоколь E27'],
    'KT-30102': ['18 В', '2 акумулятори', 'кейс у комплекті']
  };
  function base(sku) { return L.product(sku); }
  function zoneName(id) { return L.zones.filter(function (z) { return z.id === id; })[0].name; }

  var SCREENS = ['sheet', 'desc', 'done'];
  var STEPS = ['Таблиця й картка', 'Опис', 'Звірка й файл'];

  function fresh() {
    var rows = {};
    SKUS.forEach(function (s) { var p = base(s); rows[s] = { price: p.price, promo: p.promo, stock: p.stock }; });
    return { screen: 'sheet', sel: null, rows: rows, edits: 0, at: '09:58', drafted: false, addDeliv: false, approved: false };
  }
  var S = Object.assign(fresh(), store.get() || {});
  if (SCREENS.indexOf(S.screen) < 0) S.screen = 'sheet';
  function save() { store.set(S); }
  function $(s) { return screenEl.querySelector(s); }
  function note(msg, o) { if (!document.body.classList.contains('ot-on') || (o && o.error)) D.toast(msg, o); }

  /* ───── похідні значення з рядка таблиці ───── */
  function row(sku) { return S.rows[sku]; }
  function hasPromo(r) { return r.promo != null && r.promo > 0 && r.promo < r.price; }
  function nowPrice(r) { return hasPromo(r) ? r.promo : r.price; }
  function pct(r) { return Math.round((r.price - r.promo) / r.price * 100); }
  function stockState(sku) {
    var r = row(sku), p = base(sku);
    if (!(r.stock > 0)) return { cls: 'out', txt: 'Немає в наявності' };
    if (r.stock < p.min) return { cls: 'low', txt: 'Закінчується: ' + r.stock + '\u00a0шт.' };
    return { cls: 'ok', txt: 'В наявності: ' + r.stock + '\u00a0шт.' };
  }
  function money(n) { return F.money(n); }

  /* ───── опис: лише факти з рядка й довідника ───── */
  function draftText(sku) {
    var p = base(sku), r = row(sku), f = FEAT[sku] || [];
    var a;
    if (sku === 'KT-60058') a = 'Легка пластикова лопата ' + p.brand + ' для доріжок, сходів і подвір’я: ' + f.join(', ') + '.';
    else a = p.name + ' ' + p.brand + ': ' + f.join(', ') + '.';
    var b = hasPromo(r) ? ' До ' + F.date(PROMO_TILL) + ' — ' + money(r.promo) + ' замість ' + money(r.price) + '.' : ' Ціна — ' + money(r.price) + '.';
    var c = ' Шукайте в залі «' + zoneName(p.zone) + '», ряд ' + p.zone + '-' + p.row + '.';
    return a + b + c;
  }
  var DELIV_TXT = ' Доставка по Миколаєву — 250 грн, безкоштовно від 5 000 грн.';
  function descFinal(sku) { return draftText(sku) + (S.addDeliv ? DELIV_TXT : ''); }

  /* ───── фото товарів (згенеровані студійні знімки, /paper/biz/demo/img/<артикул>.webp) ───── */
  var IMG_V = 'img-2';
  function artIMG(sku) {
    var p = base(sku);
    return '<img class="bc-c-img" src="/paper/biz/demo/img/' + sku + '.webp?v=' + IMG_V + '" width="640" height="640" alt="Фото товару: ' + esc(p.name) + '" decoding="async">';
  }
  /* перед експортом PNG чекаємо, доки фото справді завантажиться й декодується */
  function imgsReady(node) {
    return Promise.all(Array.prototype.map.call(node.querySelectorAll('img'), function (im) {
      if (im.complete && im.naturalWidth) return im.decode ? im.decode().catch(function () {}) : null;
      return new Promise(function (res) { im.onload = im.onerror = function () { res(); }; });
    }));
  }

  /* ───── картка товару в стилі «Каштана» ───── */
  function cardHTML(sku, opt) {
    opt = opt || {};
    var p = base(sku), r = row(sku), st = stockState(sku), promo = hasPromo(r);
    var desc = S.approved && S.sel === sku ? descFinal(sku) : (S.drafted && S.sel === sku ? draftText(sku) : '');
    return '<article class="bc-card' + (opt.exp ? ' bc-card--exp' : '') + '" id="' + (opt.exp ? 'bcCardExp' : 'bcCard') + '" data-sku="' + sku + '">' +
      '<header class="bc-c-top"><span class="bc-c-logo">К</span><span class="bc-c-brand">КАШТАН · БУДМАРКЕТ</span><span class="bc-c-city">' + esc(L.org.city) + '</span></header>' +
      '<div class="bc-c-art">' + artIMG(sku) + (promo ? '<span class="bc-c-pct" data-live="pct">−' + pct(r) + ' %</span>' : '') + '</div>' +
      '<div class="bc-c-body">' +
        '<span class="bc-c-sku">' + esc(p.brand) + ' · арт. ' + esc(sku) + '</span>' +
        '<h3 class="bc-c-name">' + esc(p.name) + '</h3>' +
        '<div class="bc-c-price' + (promo ? ' is-promo' : '') + '" data-f="price">' +
          (promo ? '<s data-live="old">' + esc(money(r.price)) + '</s>' : '') +
          '<b data-live="now">' + esc(money(nowPrice(r))) + '</b>' +
          (promo ? '<span class="bc-c-till">акція до ' + esc(F.date(PROMO_TILL)) + '</span>' : '') +
        '</div>' +
        '<div class="bc-c-stock is-' + st.cls + '" data-f="stock"><i aria-hidden="true"></i><span data-live="stock">' + esc(st.txt) + '</span></div>' +
        (desc ? '<p class="bc-c-desc" data-f="desc">' + esc(desc) + '</p>' : '') +
        '<span class="bc-c-place">Зал «' + esc(zoneName(p.zone)) + '» · ряд ' + p.zone + '-' + p.row + ', полиця ' + p.shelf + '</span>' +
      '</div>' +
      '<footer class="bc-c-foot"><span>' + esc(L.org.address) + ' · ' + esc(L.org.hours) + '</span><span>' + DEMO_MARK + '</span></footer>' +
      '</article>';
  }
  function syncLine() {
    return '<p class="bc-sync" id="bcSync" aria-live="polite">' + K.icon('check') + '<span>' + (S.edits ? 'Картку оновлено з таблиці · ' + esc(S.at) + ' · змін: ' + S.edits : 'Картка показує поточний рядок таблиці · ' + esc(S.at)) + '</span></p>';
  }

  /* ───── таблиця ───── */
  function cellInput(sku, f) {
    var r = row(sku), v = r[f] == null ? '' : r[f];
    var lab = { price: 'Ціна', promo: 'Акційна ціна', stock: 'Залишок' }[f] + ', ' + base(sku).name;
    return '<input class="bc-cell" type="text" inputmode="numeric" autocomplete="off" data-cell="' + sku + ':' + f + '" value="' + esc(v) + '" aria-label="' + esc(lab) + '"' + (f === 'promo' ? ' placeholder="—"' : '') + '>';
  }
  function sheetHTML() {
    return '<div class="o-card bc-sheet-card"><div class="bc-sheet-h"><span class="bc-file">' + K.icon('doc') + ' Товари_Каштан.xlsx</span><span class="o-badge">аркуш «Сайт і Viber» · ' + SKUS.length + ' рядків</span></div>' +
      '<div class="o-scroll-x"><table class="o-table bc-sheet"><thead><tr><th class="bc-col-sku">Артикул</th><th>Товар</th><th class="bc-num">Ціна, грн</th><th class="bc-num">Акція, грн</th><th class="bc-num">Залишок</th></tr></thead><tbody>' +
      SKUS.map(function (s) {
        var p = base(s);
        return '<tr class="' + (S.sel === s ? 'is-sel' : '') + '" data-row="' + s + '">' +
          '<td class="bc-col-sku"><button type="button" class="bc-pick" data-pick="' + s + '">' + esc(s) + '</button></td>' +
          '<td class="bc-name"><button type="button" class="bc-pick bc-pick--name" data-pick="' + s + '">' + esc(p.name) + '</button></td>' +
          '<td class="bc-num">' + cellInput(s, 'price') + '</td><td class="bc-num">' + cellInput(s, 'promo') + '</td><td class="bc-num">' + cellInput(s, 'stock') + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="bc-hint">Акція тижня — 15–21 грудня. Порожня клітинка «Акція» — товар без знижки.</p></div>';
  }

  /* ───── екрани ───── */
  function render() {
    screenEl.innerHTML = '<div id="bcSteps"></div><div id="bcView" class="bc-view"></div>';
    K.steps(document.getElementById('bcSteps'), STEPS, SCREENS.indexOf(S.screen));
    VIEWS[S.screen](document.getElementById('bcView'));
    Stage.state(S.screen);
  }
  function go(name) {
    S.screen = name; save(); render();
    window.scrollTo({ top: 0, behavior: K.reduced ? 'auto' : 'smooth' });
    var h = screenEl.querySelector('h1'); if (h) h.focus({ preventScroll: true });
  }

  var VIEWS = {
    sheet: function (v) {
      v.innerHTML =
        '<div class="bc-head"><h1 class="o-h1" tabindex="-1">Товарна таблиця й картки</h1>' +
        '<p class="o-lead">Змінюєте ціну, акцію чи залишок у таблиці — картка для сайту й Viber оновлюється сама. Нічого не переносите вручну.</p></div>' +
        '<div class="bc-split">' + sheetHTML() +
          '<div class="bc-side" id="bcSide">' + (S.sel ? syncLine() + cardHTML(S.sel) :
            '<div class="bc-empty">' + K.icon('arrow') + '<span>Оберіть рядок у таблиці — тут з’явиться картка товару.</span></div>') + '</div>' +
        '</div>' +
        '<div class="o-actions bc-actions"><button type="button" class="o-btn bc-primary" data-go="desc"' + (S.sel ? '' : ' disabled') + '>' + K.icon('spark') + ' Підготувати опис</button></div>';
    },

    desc: function (v) {
      var p = base(S.sel);
      v.innerHTML =
        '<div class="bc-head"><h1 class="o-h1" tabindex="-1">Опис для картки</h1>' +
        '<p class="o-lead">Помічник пише лише з рядка таблиці й довідника характеристик. Опис з’явиться на картці після вашого затвердження.</p></div>' +
        '<div class="bc-split bc-split--desc"><div class="bc-chat" id="bcChat"></div><div class="bc-side" id="bcSide">' + cardHTML(S.sel) + '</div></div>' +
        '<div class="o-actions bc-actions" id="bcDescAct"' + (S.drafted ? '' : ' hidden') + '>' +
          '<button type="button" class="o-btn o-btn--ghost" data-go="sheet">' + K.icon('back') + ' До таблиці</button>' +
          '<button type="button" class="o-btn o-btn--sun bc-primary" data-approve>' + K.icon('check') + ' Затвердити опис</button></div>';
      var chat = document.getElementById('bcChat');
      K.me(chat, 'Підготуй опис для картки ' + S.sel + ' — коротко, у тоні «Каштана».');
      var f = FEAT[S.sel] || [];
      var html = '<p class="bc-draft" id="bcDraft">' + esc(draftText(S.sel)) + (S.addDeliv ? '<mark class="bc-edit">' + esc(DELIV_TXT) + '</mark>' : '') + '</p>' +
        '<ul class="bc-facts"><li>' + K.icon('check') + 'Ціна й акція — з рядка таблиці ' + esc(S.sel) + '</li><li>' + K.icon('check') + 'Характеристики: ' + esc(f.join(', ')) + '</li>' +
        '<li class="is-warn">' + K.icon('alert') + 'Гарантії в таблиці немає — у опис її не додано</li></ul>' +
        (S.addDeliv ? '<p class="bc-note">' + K.icon('user') + 'Правка Катерини: додано умову доставки (' + esc(DELIV.doc) + ')</p>' :
          '<button type="button" class="o-btn o-btn--ghost o-btn--sm" data-deliv>' + K.icon('plus') + ' Додати умову доставки</button>');
      var src = 'Товари_Каштан.xlsx, рядок ' + S.sel + ' · довідник характеристик · ' + L.brand.tone.split('.')[0];
      K.ask(chat, html, { think: S.drafted ? 0 : 1100, source: src }).then(function () {
        if (S.screen !== 'desc') return;
        if (!S.drafted) {
          S.drafted = true; save();
          var side = document.getElementById('bcSide'); if (side) { side.innerHTML = cardHTML(S.sel); flash('desc'); }
        }
        var act = document.getElementById('bcDescAct'); if (act) act.hidden = false;
      });
      void p;
    },

    done: function (v) {
      v.innerHTML =
        '<div class="bc-head"><h1 class="o-h1" tabindex="-1">Картка відповідає таблиці</h1>' +
        '<p class="o-lead">Опис затвердила ' + esc(KAT.name) + ' · ' + esc(F.dateNum(L.today)) + '. Картку можна викласти на сайт, у Viber чи роздрукувати біля полиці.</p></div>' +
        '<div class="bc-split bc-split--done"><div class="o-card bc-check"><p class="o-label">Звірка: таблиця → картка</p><ul class="bc-cmp" id="bcCmp"></ul>' +
          '<div class="o-actions bc-dl"><button type="button" class="o-btn o-btn--sun bc-primary" data-dl="png">' + K.icon('download') + ' Завантажити картку PNG</button>' +
          '<button type="button" class="o-btn o-btn--ghost" data-dl="xlsx">' + K.icon('doc') + ' Таблиця XLSX</button></div>' +
          '<p class="o-demo-mark">' + DEMO_MARK + '</p></div>' +
        '<div class="bc-side" id="bcSide">' + cardHTML(S.sel) + '</div></div>' +
        '<div class="o-actions bc-actions"><button type="button" class="o-btn o-btn--ghost" data-go="sheet">' + K.icon('back') + ' Змінити ще рядок</button></div>';
      compare();
    }
  };

  /* звірка: читаємо те, що реально показує картка, і порівнюємо з клітинками таблиці */
  function compare() {
    var card = document.getElementById('bcCard'), ul = document.getElementById('bcCmp');
    if (!card || !ul) return;
    var r = row(S.sel), promo = hasPromo(r);
    function txt(sel) { var n = card.querySelector(sel); return n ? n.textContent : ''; }
    function num(s) { var m = String(s).replace(/\u00a0/g, '').match(/\d+/g); return m ? +m.join('') : null; }
    var lines = [
      ['Ціна', money(r.price), promo ? txt('[data-live="old"]') : txt('[data-live="now"]'), r.price === num(promo ? txt('[data-live="old"]') : txt('[data-live="now"]'))],
      ['Акційна ціна', promo ? money(r.promo) : '—', promo ? txt('[data-live="now"]') : '—', promo ? r.promo === num(txt('[data-live="now"]')) : true],
      ['Залишок', r.stock + '\u00a0шт.', txt('[data-live="stock"]'), r.stock === num(txt('[data-live="stock"]'))]
    ];
    var ok = lines.every(function (l) { return l[3]; });
    ul.innerHTML = lines.map(function (l, i) {
      return '<li class="' + (l[3] ? 'is-ok' : 'is-bad') + '" style="--i:' + i + '"><span class="bc-cmp-k">' + esc(l[0]) + '</span><span>таблиця: <b>' + esc(l[1]) + '</b></span><span>картка: <b>' + esc(l[2]) + '</b></span>' +
        '<span class="o-badge ' + (l[3] ? 'o-badge--ok' : 'o-badge--bad') + '">' + K.icon(l[3] ? 'check' : 'alert') + (l[3] ? 'збігається' : 'не збігається') + '</span></li>';
    }).join('') + '<li class="bc-cmp-sum ' + (ok ? 'is-ok' : 'is-bad') + '">' + (ok ? 'Ціна, акція й залишок у картці збігаються з таблицею.' : 'Є розбіжність — перевірте рядок таблиці.') + '</li>';
  }

  function flash(f) {
    var n = document.querySelector('#bcCard [data-f="' + f + '"]');
    if (!n) return;
    n.classList.remove('is-flash'); void n.offsetWidth; n.classList.add('is-flash');
  }
  function stamp() {
    var t = S.at.split(':'), m = +t[0] * 60 + +t[1] + 1;
    S.at = ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2);
  }

  /* оновлення картки з клітинки — без перерендеру таблиці (щоб не губився фокус) */
  function onCell(inp) {
    var a = inp.getAttribute('data-cell').split(':'), sku = a[0], f = a[1];
    var raw = inp.value.replace(/[^\d]/g, '');
    if (raw !== inp.value) inp.value = raw;
    var val = raw === '' ? (f === 'promo' ? null : 0) : +raw;
    if (row(sku)[f] === val) return;
    row(sku)[f] = val;
    if (S.sel !== sku) { S.sel = sku; markSel(); }
    if (S.lastCell !== sku + ':' + f) { S.edits++; S.lastCell = sku + ':' + f; stamp(); }
    if (S.approved || S.drafted) { S.drafted = false; S.approved = false; S.addDeliv = false; }
    save();
    var side = document.getElementById('bcSide');
    if (side) { side.innerHTML = syncLine() + cardHTML(sku); flash(f === 'stock' ? 'stock' : 'price'); }
    var b = $('[data-go="desc"]'); if (b) b.disabled = false;
  }
  function markSel() {
    Array.prototype.forEach.call(screenEl.querySelectorAll('[data-row]'), function (tr) { tr.classList.toggle('is-sel', tr.getAttribute('data-row') === S.sel); });
  }

  /* ───── файли ───── */
  function exportPNG() {
    var host = document.getElementById('exportHost');
    host.innerHTML = cardHTML(S.sel, { exp: true });
    var node = host.firstChild;
    return Promise.all([document.fonts ? document.fonts.ready : null, imgsReady(node)]).then(function () {
      return window.htmlToImage.toBlob(node, { width: 540, height: node.offsetHeight, pixelRatio: 2, cacheBust: false, backgroundColor: BRAND.light });
    }).then(function (blob) { host.innerHTML = ''; return blob; });
  }
  function xlsx() {
    var X = window.XLSX;
    var rows = [[DEMO_MARK], [L.org.name + ', ' + L.org.city + ' · аркуш «Сайт і Viber» · ' + F.dateNum(L.today)], [],
      ['Артикул', 'Товар', 'Бренд', 'Ціна, грн', 'Акція, грн', 'Акція до', 'Залишок, шт.', 'Статус на картці', 'Зал і ряд', 'Опис на картці']];
    SKUS.forEach(function (s) {
      var p = base(s), r = row(s);
      rows.push([s, p.name, p.brand, r.price, hasPromo(r) ? r.promo : '', hasPromo(r) ? F.dateNum(PROMO_TILL) : '', r.stock, stockState(s).txt,
        zoneName(p.zone) + ', ' + p.zone + '-' + p.row, S.approved && s === S.sel ? descFinal(s) : '']);
    });
    var ws = X.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 10 }, { wch: 38 }, { wch: 16 }, { wch: 10 }, { wch: 10 }, { wch: 11 }, { wch: 12 }, { wch: 24 }, { wch: 22 }, { wch: 90 }];
    ws['!autofilter'] = { ref: 'A4:J' + (4 + SKUS.length) };
    var wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws, 'Сайт і Viber');
    var out = X.write(wb, { bookType: 'xlsx', type: 'array' });
    return new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  var busy = false;
  function download(btn, kind) {
    if (busy) return;
    if (kind === 'xlsx') {
      if (!window.XLSX) { note('Не вдалося підготувати таблицю', { error: true }); return; }
      D.download(xlsx(), 'Товари_Каштан_Сайт_і_Viber_ДЕМО.xlsx'); note('Таблицю завантажено'); return;
    }
    if (!window.htmlToImage) { note('Не вдалося зібрати PNG', { error: true }); return; }
    busy = true;
    var html = btn.innerHTML; btn.disabled = true; btn.textContent = 'Готуємо PNG…';
    var name = 'Картка_' + S.sel + '_Каштан_ДЕМО.png';
    exportPNG().then(function (blob) { D.download(blob, name); note('Файл ' + name + ' завантажено'); })
      .catch(function (e) { note('Не вдалося зібрати PNG: ' + (e && e.message ? e.message : e), { error: true }); })
      .then(function () { busy = false; btn.disabled = false; btn.innerHTML = html; });
  }

  /* ───── події ───── */
  screenEl.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.hasAttribute('data-pick')) {
      var sku = b.getAttribute('data-pick');
      if (S.sel !== sku) { S.sel = sku; S.drafted = false; S.approved = false; S.addDeliv = false; save(); }
      markSel();
      var side = document.getElementById('bcSide'); if (side) side.innerHTML = syncLine() + cardHTML(sku);
      var g = $('[data-go="desc"]'); if (g) g.disabled = false;
      return;
    }
    if (b.hasAttribute('data-go')) { go(b.getAttribute('data-go')); return; }
    if (b.hasAttribute('data-deliv')) {
      S.addDeliv = true; save();
      var d = document.getElementById('bcDraft');
      if (d) { d.insertAdjacentHTML('beforeend', '<mark class="bc-edit">' + esc(DELIV_TXT) + '</mark>'); }
      b.outerHTML = '<p class="bc-note">' + K.icon('user') + 'Правка Катерини: додано умову доставки (' + esc(DELIV.doc) + ')</p>';
      note('Речення додано до опису');
      return;
    }
    if (b.hasAttribute('data-approve')) { S.approved = true; save(); go('done'); return; }
    if (b.hasAttribute('data-dl')) { download(b, b.getAttribute('data-dl')); }
  });
  screenEl.addEventListener('input', function (e) { if (e.target.hasAttribute('data-cell')) onCell(e.target); });
  screenEl.addEventListener('focusin', function (e) {
    var c = e.target.closest && e.target.closest('[data-cell]');
    if (c) { var sku = c.getAttribute('data-cell').split(':')[0]; if (S.sel !== sku) { S.sel = sku; S.drafted = false; S.approved = false; S.addDeliv = false; save(); markSel(); var side = document.getElementById('bcSide'); if (side) side.innerHTML = syncLine() + cardHTML(sku); var g = $('[data-go="desc"]'); if (g) g.disabled = false; } }
  });

  /* «Пройти з прикладом»: рядок лопати вже оновлено після поставки */
  Stage.action('prefill', function () {
    S = fresh(); S.sel = FOCUS; S.rows[FOCUS].stock = 40; S.rows[FOCUS].promo = 399; S.edits = 2; S.at = '10:00';
    save(); render();
    note('Рядок KT-60058 оновлено — тисніть «Підготувати опис»');
  });

  render();
})();
