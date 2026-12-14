/* biz-slow — «Товар, що застоявся».
   Сергій (власник «Каштану») питає помічника, що лежить без руху → помічник рахує запас у днях продажів по всіх
   товарах і знаходить два: газонокосарки (0 продажів, 14 шт.) і свердла (3 за місяць, 140 шт.), показує
   заморожені гроші → для кожного 3 варіанти з підрахунком (повернення постачальнику за умовами договору,
   уцінка, перенесення) → Сергій обирає → план із відповідальними й датами + цінники → XLSX плану і PNG цінників.
   ШІ імітований: усе пораховано з LUX.products / LUX.suppliers і констант нижче. */
(function () {
  'use strict';

  var L = window.LUX, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = L.fmt;
  var store = D.store('pp-biz-slow');

  var STEPS = ['Аналіз', 'Рішення', 'План', 'Файли'];
  var SCREENS = ['scan', 'decide', 'plan', 'done'];
  var serhii = L.person('serhii'), oleh = L.person('oleh'), dmytro = L.person('dmytro'), kat = L.person('kateryna');
  var MOW = L.product('KT-60071'), DRL = L.product('KT-30188'), SCR = L.product('KT-30102');
  var GAR = L.product('KT-60033');

  /* закупівельні ціни й умови повернення (у демо — константи; у роботі — з накладних і договорів) */
  var COST = { 'KT-60071': 3600, 'KT-30188': 140 };
  var RET = {
    s5: { ok: true, till: '2026-12-31', keep: 10, text: 'сезонний товар приймається до 31.12 з утриманням 10 %' },
    s3: { ok: false, text: 'повернення товару належної якості не передбачено' }
  };
  var STALE_DAYS = 180;
  var HORIZON = '2027-02-14'; /* до якої дати рахуємо, скільки грошей вивільниться */
  var MONTHS_H = 2;
  var MOW_RET = 10, MOW_KEEP = MOW.stock - MOW_RET;
  var MOW_SALE = 0.2, MOW_SALE_FC = 2; /* шт. до березня */
  var DRL_FC = { 15: 15, 20: 20, 25: 26 }; /* продажів на місяць за знижки */
  var KIT_PRICE = 3449, KIT_FC = 12;

  var Q = 'Що в нас лежить без руху й заморожує гроші?';

  function pr(p, disc) { return Math.round(p.price * (1 - disc)); }
  function perDay(p) { return p.sold30 / 30; }
  function cover(p) { return p.sold30 ? Math.round(p.stock / perDay(p)) : Infinity; }
  function frozen(p) { return p.stock * COST[p.sku]; }
  function dayWord(n) { return n + ' ' + F.plural(n, 'день', 'дні', 'днів'); }
  function addDays(iso, n) { var p = iso.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  var ranked = L.products.slice().sort(function (a, b) { return cover(b) - cover(a); });
  var stale = ranked.filter(function (p) { return cover(p) > STALE_DAYS; });
  var frozenAll = stale.reduce(function (s, p) { return s + frozen(p); }, 0);

  /* ───────────── варіанти ───────────── */
  function options(sku, disc) {
    if (sku === MOW.sku) {
      var s5 = L.supplier(MOW.supplier);
      return [
        { id: 'm-ret', rec: true, title: 'Повернути ' + MOW_RET + ' шт. постачальнику, ' + MOW_KEEP + ' лишити на весну',
          text: '«' + s5.name.replace(/^ТОВ «|»$/g, '') + '»: ' + RET.s5.text + '. Чотирьох вистачить на вітрину в березні.',
          money: Math.round(MOW_RET * COST[MOW.sku] * (1 - RET.s5.keep / 100)), when: 'за тиждень' },
        { id: 'm-sale', title: 'Уцінка −' + Math.round(MOW_SALE * 100) + ' % (' + F.money(pr(MOW, MOW_SALE)) + ')',
          text: 'У грудні газонокосарки майже не купують: за минулі зими — ' + MOW_SALE_FC + ' шт. до березня.',
          money: MOW_SALE_FC * pr(MOW, MOW_SALE), when: 'до березня' },
        { id: 'm-keep', title: 'Сховати на склад до квітня',
          text: F.money(frozen(MOW)) + ' лежать ще 4 місяці. Зате в зоні F звільниться місце під лопати й гірлянди.',
          money: 0, when: '' }
      ];
    }
    var d = disc || 20, s3 = L.supplier(DRL.supplier);
    return [
      { id: 'd-sale', rec: true, title: 'Уцінка −' + d + ' % (' + F.money(pr(DRL, d / 100)) + ') і викладка біля шуруповертів',
        text: 'Покупці шуруповертів беруть і свердла. Прогноз — ' + DRL_FC[d] + ' шт. на місяць замість 3.',
        money: Math.min(DRL.stock, DRL_FC[d] * MONTHS_H) * pr(DRL, d / 100), when: 'до ' + F.date(HORIZON), disc: true },
      { id: 'd-kit', title: 'Комплект «шуруповерт + свердла» за ' + F.money(KIT_PRICE),
        text: 'Окремо — ' + F.money(SCR.price + DRL.price) + '. Шуруповертів продається ' + SCR.sold30 + ' на місяць, тож і комплектів буде близько ' + KIT_FC + '.',
        money: KIT_FC * MONTHS_H * (KIT_PRICE - SCR.price), when: 'до ' + F.date(HORIZON) },
      { id: 'd-ret', off: true, title: 'Повернути постачальнику',
        text: s3.name + ': ' + RET.s3.text + '.', money: 0, when: '' }
    ];
  }
  function chosen(sku) { var id = S.pick[sku]; return options(sku, S.disc).filter(function (o) { return o.id === id; })[0] || null; }
  function released() { return stale.reduce(function (s, p) { var o = chosen(p.sku); return s + (o ? o.money : 0); }, 0); }

  /* ───────────── стан ───────────── */
  function fresh() { return { i: 0, asked: false, pick: {}, disc: 20, approved: false }; }
  var S = Object.assign(fresh(), store.get() || {});
  function save() { store.set(S); }
  var screen = document.getElementById('screen');

  function typo(root) {
    if (!root || root.nodeType !== 1 || /^(TEXTAREA|INPUT|SELECT|SCRIPT|STYLE)$/.test(root.nodeName)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var t = n.nodeValue, u = t
        .replace(/(\d) (?=\d{3}(?!\d))/g, '$1 ')
        .replace(/(\d) (грн|%|шт\.|день|дні|днів|місяці)/g, '$1 $2');
      if (u !== t) n.nodeValue = u;
    }
  }
  if (window.MutationObserver) new MutationObserver(function (ms) {
    ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (x) { typo(x.nodeType === 3 ? x.parentNode : x); }); });
  }).observe(screen, { childList: true, subtree: true });

  function go(i) { S.i = i; save(); render(); window.scrollTo(0, 0); var h = screen.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }
  function render() {
    var name = SCREENS[S.i];
    screen.innerHTML = '<div id="slSteps"></div><div id="slView" class="sl-view"></div>';
    K.steps(document.getElementById('slSteps'), STEPS, S.i);
    VIEWS[name](document.getElementById('slView'));
    Stage.state(name);
  }

  /* ───────────── відповідь аналізу ───────────── */
  function coverText(p) { var c = cover(p); return c === Infinity ? 'продажів не було' : 'вистачить на ' + dayWord(c); }
  function scanAnswer() {
    var top = ranked.slice(0, 5);
    return '<p>Переглянув ' + L.products.length + ' товарів: залишок проти продажів за 30 днів. Без руху — <b>' + stale.length + '</b>, у них заморожено <b>' + esc(F.money(frozenAll)) + '</b> за закупівельною ціною.</p>' +
      '<div class="sl-tiles">' + stale.map(function (p) {
        return '<div class="sl-tile" data-stale="' + p.sku + '"><span class="sl-tile-n">' + esc(p.name) + '</span>' +
          '<span class="sl-tile-v">' + esc(F.money(frozen(p))) + '</span>' +
          '<span class="sl-sub">' + p.stock + ' шт. на складі · продано ' + p.sold30 + ' за місяць · ' + esc(L.zones.filter(function (z) { return z.id === p.zone; })[0].name.toLowerCase()) + ', ряд ' + p.row + '</span></div>';
      }).join('') + '</div>' +
      '<p class="sl-cap">Найбільший запас у днях продажів:</p>' +
      '<ul class="sl-rank">' + top.map(function (p) {
        var c = cover(p), w = c === Infinity ? 100 : Math.max(4, Math.min(100, Math.round(c / 1400 * 100)));
        var isStale = c > STALE_DAYS;
        return '<li class="' + (isStale ? 'is-stale' : '') + '"><span class="sl-rank-n">' + esc(p.name) + '</span>' +
          '<span class="sl-rank-b"><span class="o-bar"><i style="width:' + w + '%"></i></span><span>' + esc(coverText(p)) + '</span></span></li>';
      }).join('') + '</ul>' +
      '<p class="sl-watch">' + K.icon('clock') + '<span>' + esc(GAR.name) + ' — поки продається, але після 31 грудня попит упаде. Нагадаю ' + esc(F.date('2026-12-27')) + ', скільки лишилось.</span></p>';
  }

  var VIEWS = {
    scan: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Що лежить без руху</h1>' +
        '<p class="o-lead">Сергій раз на місяць питає помічника, де застрягли гроші. Помічник бачить залишки, продажі й закупівельні ціни.</p>' +
        '<section class="sl-chat o-card" aria-label="Розмова з помічником">' +
        '<div class="sl-feed" id="slFeed" aria-live="polite"></div>' +
        (S.asked ? '' : '<form class="sl-compose" id="slForm"><label class="sl-sr" for="slQ">Питання помічнику</label>' +
          '<input class="o-input" id="slQ" autocomplete="off" placeholder="Спитайте про залишки…">' +
          '<button type="submit" class="o-btn sl-send" data-send aria-label="Надіслати">' + K.icon('send') + '</button></form>' +
          '<div class="sl-quick"><button type="button" class="o-chip" data-quick>' + esc(Q) + '</button></div>') +
        '</section>' +
        '<div class="o-actions"><button type="button" class="o-btn sl-next" data-go="1"' + (S.asked ? '' : ' disabled') + '>' + K.icon('spark') + ' Що з ними робити?</button></div>';
      var feed = v.querySelector('#slFeed');
      feed.innerHTML = '<div class="o-ai"><span class="o-ai-mark">' + K.icon('spark') + '</span><div class="o-ai-bubble">Добрий день, ' + esc(serhii.short) + '. Можу показати, який товар не продається і скільки грошей у ньому лежить.</div></div>';
      if (S.asked) { K.me(feed, Q); K.ask(feed, scanAnswer(), { think: 0, source: SRC_SCAN }); }
    },

    decide: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Що робити з кожним товаром</h1>' +
        '<div id="slAi"></div>' +
        '<div class="sl-items">' + stale.map(itemCard).join('') + '</div>' +
        '<div class="sl-bar o-card"><span>Вивільниться до ' + esc(F.date(HORIZON)) + ': <b id="slRel">' + esc(F.money(released())) + '</b> з ' + esc(F.money(frozenAll)) + '</span>' +
        '<button type="button" class="o-btn o-btn--sun sl-next" data-go="2"' + (allPicked() ? '' : ' disabled') + '>' + K.icon('check') + ' Скласти план</button></div>';
      K.ask(v.querySelector('#slAi'), '<p>Для кожного товару — три варіанти. Я перевірив умови постачальників і порахував, скільки грошей повернеться. Рекомендований позначено, але вирішуєте ви.</p>',
        { think: S.seen2 ? 0 : 1000, source: 'Договір із «Сезон Плюс», п. 6.3 · умови ФОП Мельник · продажі за 12 місяців' }).then(function () { S.seen2 = true; save(); });
    },

    plan: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">План розпродажу</h1>' +
        '<p class="o-lead">Помічник розписав рішення Сергія на задачі з відповідальними й датами та підготував цінники.</p>' +
        '<div class="sl-plan o-card"><ul class="sl-tasks">' + tasks().map(function (t, i) {
          var p = t.who && L.person(t.who);
          return '<li style="animation-delay:' + (i * 90) + 'ms"><span class="o-avatar o-avatar--sm" style="background:' + (p ? p.color : 'var(--o-ai)') + '">' + (p ? p.initials : K.icon('spark')) + '</span>' +
            '<span class="sl-task"><b>' + esc(t.what) + '</b><span class="sl-sub">' + esc(p ? p.name : 'Помічник') + ' · до ' + esc(F.date(t.due)) + (t.money ? ' · ' + esc(t.money) : '') + '</span></span></li>';
        }).join('') + '</ul></div>' +
        '<h2 class="o-h2">Цінники</h2>' +
        '<div class="sl-tags" id="slTags">' + tags().map(tagHtml).join('') + '</div>' +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun sl-next" data-approve>' + K.icon('check') + ' Затвердити план</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-go="1">Змінити рішення</button></div>';
    },

    done: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">План затверджено</h1>' +
        '<p class="o-lead">' + esc(serhii.name) + ' погодив план. Задачі отримають Олег, Дмитро й Катерина, а помічник через два тижні перевірить продажі.</p>' +
        '<div class="sl-sum o-card">' +
        '<p class="sl-okline">' + K.icon('check') + ' Затверджено: ' + esc(serhii.name) + ', ' + esc(F.dateNum(L.today)) + '</p>' +
        '<div class="sl-sum-g"><div><span class="sl-sub">Було заморожено</span><b>' + esc(F.money(frozenAll)) + '</b></div>' +
        '<div><span class="sl-sub">Вивільниться до ' + esc(F.date(HORIZON)) + '</span><b class="sl-ok">' + esc(F.money(released())) + '</b></div>' +
        '<div><span class="sl-sub">Задач у плані</span><b>' + tasks().length + '</b></div></div>' +
        '<p class="o-demo-mark">Демо-документ · вигадані дані</p></div>' +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun sl-next" data-xlsx>' + K.icon('download') + ' План розпродажу, XLSX</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-png>' + K.icon('download') + ' Цінники, PNG</button></div>';
    }
  };
  var SRC_SCAN = 'Залишки складу на 14.12 · продажі за 30 днів · закупівельні ціни з накладних';

  function allPicked() { return stale.every(function (p) { return !!S.pick[p.sku]; }); }

  function itemCard(p) {
    var opts = options(p.sku, S.disc);
    return '<section class="sl-item o-card" data-item="' + p.sku + '">' +
      '<div class="sl-item-h"><div><h2>' + esc(p.name) + '</h2><span class="sl-sub">' + p.stock + ' шт. · заморожено ' + esc(F.money(frozen(p))) + ' · ' + esc(coverText(p)) + '</span></div></div>' +
      '<div class="sl-opts" role="radiogroup" aria-label="Варіанти: ' + esc(p.name) + '">' + opts.map(function (o) { return optHtml(p, o); }).join('') + '</div>' +
      '</section>';
  }
  function optHtml(p, o) {
    var on = S.pick[p.sku] === o.id;
    return '<div class="sl-opt' + (on ? ' is-on' : '') + (o.off ? ' is-off' : '') + '">' +
      '<button type="button" class="sl-opt-b" role="radio" aria-checked="' + on + '" data-opt="' + o.id + '" data-sku="' + p.sku + '"' + (o.off ? ' disabled' : '') + '>' +
      '<span class="sl-radio" aria-hidden="true"></span>' +
      '<span class="sl-opt-t"><b>' + esc(o.title) + '</b>' + (o.rec ? ' <span class="o-badge o-badge--ai">радить помічник</span>' : '') + (o.off ? ' <span class="o-badge o-badge--bad">недоступно</span>' : '') +
      '<span class="sl-opt-x">' + esc(o.text) + '</span>' +
      (o.off ? '' : '<span class="sl-opt-m">' + (o.money ? 'Повернеться ' + esc(F.money(o.money)) + ' ' + esc(o.when) : 'Гроші лишаються в товарі') + '</span>') + '</span></button>' +
      (o.disc && on ? '<div class="sl-disc" role="group" aria-label="Розмір знижки">' + [15, 20, 25].map(function (d) {
        return '<button type="button" class="o-chip" data-disc="' + d + '" aria-pressed="' + (S.disc === d) + '">−' + d + ' %</button>';
      }).join('') + '</div>' : '') +
      '</div>';
  }
  function refreshItem(sku) {
    var card = screen.querySelector('[data-item="' + sku + '"]'); if (!card) return;
    var tmp = document.createElement('div'); tmp.innerHTML = itemCard(L.product(sku));
    var nw = tmp.firstChild; nw.style.animation = 'none';
    card.parentNode.replaceChild(nw, card);
    var rel = document.getElementById('slRel'); if (rel) { rel.textContent = F.money(released()); rel.classList.remove('is-pop'); void rel.offsetWidth; rel.classList.add('is-pop'); }
    var b = screen.querySelector('[data-go="2"]'); if (b) b.disabled = !allPicked();
  }

  /* ───────────── план і цінники ───────────── */
  function tasks() {
    var out = [], m = S.pick[MOW.sku], d = S.pick[DRL.sku], s5 = L.supplier(MOW.supplier);
    if (m === 'm-ret') {
      out.push({ who: 'oleh', what: 'Оформити повернення ' + MOW_RET + ' газонокосарок у ' + s5.name, due: '2026-12-18', money: 'повернеться ' + F.money(chosen(MOW.sku).money) });
      out.push({ who: 'oleh', what: MOW_KEEP + ' газонокосарки — на склад, на вітрину в березні', due: '2026-12-18' });
    } else if (m === 'm-sale') {
      out.push({ who: 'dmytro', what: 'Переклеїти цінники газонокосарок: ' + F.money(pr(MOW, MOW_SALE)), due: '2026-12-15' });
    } else if (m === 'm-keep') {
      out.push({ who: 'oleh', what: 'Перенести газонокосарки із залу на склад, звільнити зону F', due: '2026-12-16' });
    }
    if (d === 'd-sale') {
      out.push({ who: 'dmytro', what: 'Переклеїти цінники свердел (−' + S.disc + ' %) і викласти їх біля шуруповертів, зона C, ряд ' + SCR.row, due: '2026-12-15' });
      out.push({ who: 'kateryna', what: 'Згадати уцінку свердел у дописі на вихідні', due: '2026-12-19' });
    } else if (d === 'd-kit') {
      out.push({ who: 'dmytro', what: 'Зібрати комплекти «шуруповерт + свердла» за ' + F.money(KIT_PRICE) + ' біля каси', due: '2026-12-16' });
      out.push({ who: 'kateryna', what: 'Допис про комплект до свят', due: '2026-12-19' });
    }
    out.push({ who: null, what: 'Перевірити продажі й підказати, чи треба більше знижки', due: '2026-12-28' });
    return out;
  }
  function tags() {
    var out = [], m = S.pick[MOW.sku], d = S.pick[DRL.sku];
    if (d === 'd-sale') out.push({ name: DRL.name, sku: DRL.sku, old: DRL.price, now: pr(DRL, S.disc / 100), note: 'Уцінка −' + S.disc + ' %' });
    if (d === 'd-kit') out.push({ name: 'Комплект: ' + SCR.name.replace(', 2 акумулятори', '') + ' + ' + DRL.name.toLowerCase(), sku: SCR.sku + ' + ' + DRL.sku, old: SCR.price + DRL.price, now: KIT_PRICE, note: 'Комплект' });
    if (m === 'm-sale') out.push({ name: MOW.name, sku: MOW.sku, old: MOW.price, now: pr(MOW, MOW_SALE), note: 'Уцінка −' + Math.round(MOW_SALE * 100) + ' %' });
    return out;
  }
  function tagHtml(t) {
    return '<figure class="sl-tag"><figcaption class="sl-tag-h"><span>' + esc(L.org.name) + '</span><span>' + esc(t.note) + '</span></figcaption>' +
      '<p class="sl-tag-n">' + esc(t.name) + '</p>' +
      '<p class="sl-tag-p"><s>' + esc(F.money(t.old)) + '</s><b>' + esc(F.money(t.now)) + '</b></p>' +
      '<p class="sl-tag-f"><span>' + esc(t.sku) + '</span><span>Демо · вигадані дані</span></p></figure>';
  }

  /* ───────────── файли ───────────── */
  function xlsx() {
    var X = window.XLSX, wb = X.utils.book_new();
    var rows = [['Демо-документ · вигадані дані'], ['План розпродажу застояного товару · ' + L.org.name + ' · ' + F.dateNum(L.today)], ['Затвердив: ' + serhii.name + ', ' + serhii.role.toLowerCase()], [],
      ['№', 'Задача', 'Відповідальний', 'Строк', 'Гроші']];
    tasks().forEach(function (t, i) { var p = t.who && L.person(t.who); rows.push([i + 1, t.what, p ? p.name + ' (' + p.role.toLowerCase() + ')' : 'Помічник', F.dateNum(t.due), t.money || '']); });
    rows.push([], ['', 'Було заморожено, грн', '', '', frozenAll], ['', 'Вивільниться до ' + F.dateNum(HORIZON) + ', грн', '', '', released()]);
    var ws = X.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 4 }, { wch: 78 }, { wch: 36 }, { wch: 11 }, { wch: 26 }];
    X.utils.book_append_sheet(wb, ws, 'План');

    var r2 = [['Демо-документ · вигадані дані'], ['Застояні товари й рішення'], [], ['Артикул', 'Товар', 'Залишок', 'Продано за 30 днів', 'Закупівельна ціна, грн', 'Заморожено, грн', 'Рішення', 'Повернеться, грн']];
    stale.forEach(function (p) { var o = chosen(p.sku); r2.push([p.sku, p.name, p.stock, p.sold30, COST[p.sku], frozen(p), o ? o.title : '', o ? o.money : 0]); });
    r2.push([], ['Як знайдено: залишок ÷ (продажі за 30 днів ÷ 30) > ' + STALE_DAYS + ' днів.']);
    var w2 = X.utils.aoa_to_sheet(r2);
    w2['!cols'] = [{ wch: 10 }, { wch: 40 }, { wch: 9 }, { wch: 12 }, { wch: 14 }, { wch: 14 }, { wch: 60 }, { wch: 14 }];
    X.utils.book_append_sheet(wb, w2, 'Застояні товари');

    var r3 = [['Демо-документ · вигадані дані'], ['Цінники для друку'], [], ['Артикул', 'Товар', 'Стара ціна, грн', 'Нова ціна, грн', 'Позначка']];
    tags().forEach(function (t) { r3.push([t.sku, t.name, t.old, t.now, t.note]); });
    var w3 = X.utils.aoa_to_sheet(r3);
    w3['!cols'] = [{ wch: 22 }, { wch: 60 }, { wch: 14 }, { wch: 14 }, { wch: 14 }];
    X.utils.book_append_sheet(wb, w3, 'Цінники');
    var out = X.write(wb, { bookType: 'xlsx', type: 'array' });
    return new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  /* цінники малюємо на canvas — без бібліотек і зовнішніх шрифтів */
  function wrap(ctx, text, maxW) {
    var words = text.split(' '), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur);
    return lines;
  }
  function tagsPng() {
    var list = tags(), W = 600, H = 400, gap = 40, pad = 40;
    var c = document.createElement('canvas');
    c.width = pad * 2 + list.length * W + (list.length - 1) * gap; c.height = H + pad * 2 + 40;
    var x = c.getContext('2d'), font = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';
    x.fillStyle = '#f6f3ee'; x.fillRect(0, 0, c.width, c.height);
    list.forEach(function (t, i) {
      var ox = pad + i * (W + gap), oy = pad;
      x.fillStyle = '#fff'; x.fillRect(ox, oy, W, H);
      x.strokeStyle = '#1d1d1f'; x.lineWidth = 2; x.strokeRect(ox, oy, W, H);
      x.fillStyle = '#c8102e'; x.fillRect(ox, oy, W, 64);
      x.fillStyle = '#fff'; x.font = '700 26px ' + font; x.textBaseline = 'middle';
      x.textAlign = 'left'; x.fillText(L.org.name, ox + 24, oy + 32);
      x.textAlign = 'right'; x.fillText(t.note, ox + W - 24, oy + 32);
      x.textAlign = 'left'; x.fillStyle = '#1d1d1f'; x.font = '600 28px ' + font; x.textBaseline = 'top';
      wrap(x, t.name, W - 48).slice(0, 3).forEach(function (ln, k) { x.fillText(ln, ox + 24, oy + 88 + k * 36); });
      x.fillStyle = '#8a879c'; x.font = '400 30px ' + font;
      var old = F.money(t.old).replace(/ /g, ' ');
      x.fillText(old, ox + 24, oy + 216);
      var ow = x.measureText(old).width;
      x.strokeStyle = '#c8102e'; x.lineWidth = 3; x.beginPath(); x.moveTo(ox + 20, oy + 232); x.lineTo(ox + 28 + ow, oy + 232); x.stroke();
      x.fillStyle = '#c8102e'; x.font = '800 84px ' + font;
      x.fillText(F.money(t.now).replace(/ /g, ' '), ox + 24, oy + 262);
      x.fillStyle = '#5b5870'; x.font = '400 20px ' + font; x.textBaseline = 'alphabetic';
      x.fillText(t.sku + ' · ' + F.dateNum(L.today), ox + 24, oy + H - 20);
    });
    x.fillStyle = '#5b5870'; x.font = '400 20px ' + font; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    x.fillText('Демо-документ · вигадані дані', pad, c.height - 24);
    return new Promise(function (res) { c.toBlob(res, 'image/png'); });
  }

  /* ───────────── події ───────────── */
  var busy = false;
  function send(q) {
    q = (q || '').trim();
    var feed = document.getElementById('slFeed');
    if (!q || !feed || busy || S.asked) return;
    busy = true;
    var form = document.getElementById('slForm'); if (form) form.remove();
    var qk = screen.querySelector('.sl-quick'); if (qk) qk.remove();
    K.me(feed, q);
    K.ask(feed, scanAnswer(), { think: 1300, source: SRC_SCAN }).then(function () {
      S.asked = true; save(); busy = false;
      var b = screen.querySelector('[data-go="1"]'); if (b) b.disabled = false;
    });
  }
  screen.addEventListener('submit', function (e) {
    if (e.target.id !== 'slForm') return;
    e.preventDefault();
    send(document.getElementById('slQ').value);
  });
  screen.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-quick')) { var inp = document.getElementById('slQ'); inp.value = Q; inp.focus(); return; }
    if (t.hasAttribute('data-go')) { go(+t.getAttribute('data-go')); return; }
    if (t.hasAttribute('data-opt')) { var sku = t.getAttribute('data-sku'); S.pick[sku] = t.getAttribute('data-opt'); save(); refreshItem(sku); return; }
    if (t.hasAttribute('data-disc')) { S.disc = +t.getAttribute('data-disc'); save(); refreshItem(DRL.sku); return; }
    if (t.hasAttribute('data-approve')) { S.approved = true; save(); go(3); return; }
    if (t.hasAttribute('data-xlsx')) {
      if (!window.XLSX) { D.toast('Не вдалося підготувати файл', { error: true }); return; }
      D.download(xlsx(), 'План_розпродажу_Каштан_ДЕМО.xlsx');
      D.toast('План розпродажу завантажено');
      return;
    }
    if (t.hasAttribute('data-png')) {
      t.disabled = true;
      tagsPng().then(function (blob) { D.download(blob, 'Цінники_Каштан_ДЕМО.png'); D.toast('Цінники завантажено'); t.disabled = false; });
    }
  });

  render();
})();
