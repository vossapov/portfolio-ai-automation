/* biz-stock — «Ранкове попередження».
   О 8:00 Олег (завідувач складу) бачить: 4 товари нижче мінімуму, прогноз «закінчиться за N днів» із продажів
   за 30 днів (лопати — з поправкою на снігопад) → замовлення, згруповані за постачальниками з урахуванням
   мінімальної суми → Олег зменшує фарбу 2,5 л, помічник пропонує добрати до мінімуму → затвердити → XLSX.
   ШІ імітований: усе пораховано з LUX.products / LUX.suppliers і констант нижче. */
(function () {
  'use strict';

  var L = window.LUX, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = L.fmt;
  var store = D.store('pp-biz-stock');

  var STEPS = ['Попередження', 'Замовлення', 'Файл'];
  var SCREENS = ['alert', 'order', 'done'];
  var oleh = L.person('oleh');

  /* закупівельні ціни з останніх накладних і кратність упаковки (у демо — константи) */
  var COST = { 'KT-10231': 899, 'KT-10232': 280, 'KT-20455': 305, 'KT-50077': 4240, 'KT-60058': 320 };
  var PACK = { 'KT-10231': 1, 'KT-10232': 6, 'KT-20455': 10, 'KT-50077': 1, 'KT-60058': 5 };
  var UNIT = { 'KT-10231': 'відро', 'KT-10232': 'шт.', 'KT-20455': 'мішок', 'KT-50077': 'бухта', 'KT-60058': 'шт.' };
  var SNOW = { sku: 'KT-60058', k: 2, note: 'Сніг із середи, 16 грудня. Торік у снігопад лопати продавались удвічі швидше.' };
  var COVER = 14; /* днів продажів після поставки */
  var ADD_SKU = 'KT-10231';
  var EDIT_SKU = 'KT-10232', EDIT_QTY = 12;

  var low = L.products.filter(function (p) { return p.stock < p.min; });
  function daily(p) { return p.sold30 / 30 * (p.sku === SNOW.sku ? SNOW.k : 1); }
  function daysLeft(p) { return Math.max(1, Math.round(p.stock / daily(p))); }
  function suggest(p) {
    var s = L.supplier(p.supplier), raw = daily(p) * (s.leadDays + COVER) + p.min - p.stock;
    return Math.ceil(raw / PACK[p.sku]) * PACK[p.sku];
  }
  function dayWord(n) { return n + ' ' + F.plural(n, 'день', 'дні', 'днів'); }
  function addDays(iso, n) { var p = iso.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function risk(p) {
    var s = L.supplier(p.supplier), left = daysLeft(p);
    if (left <= s.leadDays) return { cls: 'bad', text: 'не дочекається поставки' };
    if (left <= s.leadDays + 3) return { cls: 'warn', text: 'замовити сьогодні' };
    return { cls: '', text: 'є запас на ' + dayWord(left) };
  }
  var groups = [];
  low.forEach(function (p) {
    var g = groups.filter(function (x) { return x.id === p.supplier; })[0];
    if (!g) { g = { id: p.supplier, skus: [] }; groups.push(g); }
    g.skus.push(p.sku);
  });

  /* ───────────── стан ───────────── */
  function fresh() {
    var q = {}; low.forEach(function (p) { q[p.sku] = suggest(p); });
    return { i: 0, seen: false, qty: q, extra: false, approved: false, edited: false };
  }
  var S = Object.assign(fresh(), store.get() || {});
  function save() { store.set(S); }
  var screen = document.getElementById('screen');

  function typo(root) {
    if (!root || root.nodeType !== 1 || /^(TEXTAREA|INPUT|SELECT|SCRIPT|STYLE)$/.test(root.nodeName)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var t = n.nodeValue, u = t
        .replace(/(\d) (?=\d{3}(?!\d))/g, '$1 ')
        .replace(/(\d) (грн|%|л|шт\.|день|дні|днів|кг)/g, '$1 $2')
        .replace(/(\d) × (\d)/g, '$1 × $2');
      if (u !== t) n.nodeValue = u;
    }
  }
  if (window.MutationObserver) new MutationObserver(function (ms) {
    ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (x) { typo(x.nodeType === 3 ? x.parentNode : x); }); });
  }).observe(screen, { childList: true, subtree: true });

  function lines(g) {
    var out = g.skus.map(function (sku) { return { p: L.product(sku), qty: +S.qty[sku] || 0 }; });
    if (S.extra && g.id === L.product(ADD_SKU).supplier) out.push({ p: L.product(ADD_SKU), qty: S.qty[ADD_SKU] || 0, extra: true });
    return out;
  }
  function total(g) { return lines(g).reduce(function (s, l) { return s + l.qty * COST[l.p.sku]; }, 0); }
  function allOk() { return groups.every(function (g) { return total(g) >= L.supplier(g.id).minOrder; }); }
  function grand() { return groups.reduce(function (s, g) { return s + total(g); }, 0); }

  function go(i) { S.i = i; save(); render(); window.scrollTo(0, 0); var h = screen.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }

  function render() {
    var name = SCREENS[S.i];
    screen.innerHTML = '<div id="bsSteps"></div><div id="bsView" class="bs-view"></div>';
    K.steps(document.getElementById('bsSteps'), STEPS, S.i);
    VIEWS[name](document.getElementById('bsView'));
    Stage.state(name);
  }

  var VIEWS = {
    alert: function (v) {
      var urgent = low.filter(function (p) { return risk(p).cls === 'bad'; });
      v.innerHTML =
        '<div class="bs-notice o-card" role="status"><span class="bs-bell" aria-hidden="true">' + K.icon('alert') + '</span>' +
        '<div><p class="bs-when">' + esc(F.dateLong(L.today)) + ' · 8:00</p><p class="bs-nt"><b>' + low.length + ' ' + F.plural(low.length, 'товар', 'товари', 'товарів') + ' нижче мінімуму.</b> ' +
        urgent.length + ' ' + F.plural(urgent.length, 'закінчиться', 'закінчаться', 'закінчаться') + ' раніше, ніж приїде поставка.</p></div></div>' +
        '<h1 class="o-h1" tabindex="-1">Ранкова перевірка залишків</h1>' +
        '<div id="bsAi"></div>' +
        '<div class="o-actions"><button type="button" class="o-btn bs-next" data-go="1"' + (S.seen ? '' : ' disabled') + '>' + K.icon('spark') + ' Сформувати замовлення</button></div>';
      var html = '<p>Перевірив ' + L.products.length + ' товарів. Нижче мінімуму — ці, відсортовано за терміновістю:</p>' +
        '<ul class="bs-low">' + low.slice().sort(function (a, b) { return daysLeft(a) / L.supplier(a.supplier).leadDays - daysLeft(b) / L.supplier(b.supplier).leadDays; }).map(function (p) {
          var r = risk(p), s = L.supplier(p.supplier), pct = Math.round(p.stock / p.min * 100), left = daysLeft(p);
          return '<li data-sku="' + p.sku + '"><div class="bs-low-top"><b>' + esc(p.name) + '</b><span class="o-badge' + (r.cls ? ' o-badge--' + r.cls : '') + '">' + esc(r.text) + '</span></div>' +
            '<div class="bs-meter"><div class="o-bar"><i style="width:' + pct + '%"></i></div><span><b>' + p.stock + '</b> з мінімуму ' + p.min + '</span></div>' +
            '<p class="bs-low-f">Продається ' + (Math.round(daily(p) * 10) / 10).toString().replace('.', ',') + ' на день → вистачить на <b>' + dayWord(left) + '</b> · поставка від «' + esc(s.name.replace(/^ТОВ «|»$/g, '').replace(/^ФОП /, '')) + '» — ' + dayWord(s.leadDays) + '</p>' +
            (p.sku === SNOW.sku ? '<p class="bs-snow">' + K.icon('clock') + esc(SNOW.note) + '</p>' : '') + '</li>';
        }).join('') + '</ul>';
      K.ask(v.querySelector('#bsAi'), html, { think: S.seen ? 0 : 1200, source: 'Залишки складу на 8:00 · продажі за 30 днів · прогноз погоди' }).then(function () {
        S.seen = true; save();
        var b = v.querySelector('[data-go="1"]'); if (b) b.disabled = false;
      });
    },

    order: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Замовлення постачальникам</h1>' +
        '<p class="o-lead">Кількість — на ' + COVER + ' днів продажів після поставки, округлено до упаковки. Згруповано за постачальниками й перевірено мінімальну суму замовлення.</p>' +
        '<div class="bs-groups">' + groups.map(groupCard).join('') + '</div>' +
        '<div class="bs-bar o-card"><span>Разом: <b id="bsGrand">' + esc(F.money(grand())) + '</b></span>' +
        '<button type="button" class="o-btn o-btn--sun bs-next" data-approve' + (allOk() ? '' : ' disabled') + '>' + K.icon('check') + ' Затвердити замовлення</button></div>';
      if (S.edited && !S.extra) showHint(false);
    },

    done: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Замовлення затверджено</h1>' +
        '<p class="o-lead">' + esc(oleh.name) + ' перевірив кількості. Файл із ' + groups.length + ' замовленнями — по аркушу на постачальника — можна надсилати до 9:00.</p>' +
        '<div class="bs-sum o-card"><div class="o-scroll-x"><table class="o-table bs-table"><thead><tr><th>Постачальник</th><th>Позицій</th><th>Сума</th><th>Поставка</th></tr></thead><tbody>' +
        groups.map(function (g) { var s = L.supplier(g.id); return '<tr><td><b>' + esc(s.name) + '</b><br><span class="bs-sub">' + esc(s.contact) + '</span></td><td>' + lines(g).length + '</td><td>' + esc(F.money(total(g))) + '</td><td>' + esc(F.date(addDays(L.today, s.leadDays))) + '</td></tr>'; }).join('') +
        '<tr class="is-hi"><td><b>Разом</b></td><td></td><td><b>' + esc(F.money(grand())) + '</b></td><td></td></tr></tbody></table></div>' +
        '<p class="o-demo-mark">Демо-документ · вигадані дані</p></div>' +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun bs-next" data-xlsx>' + K.icon('download') + ' Завантажити XLSX</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-go="1">Повернутися до замовлення</button></div>';
    }
  };

  function groupCard(g) {
    var s = L.supplier(g.id), t = total(g), ok = t >= s.minOrder;
    var glue = g.skus.indexOf('KT-20455') >= 0;
    return '<section class="bs-group o-card" data-group="' + g.id + '">' +
      '<div class="bs-g-h"><div><h2>' + esc(s.name) + '</h2><span class="bs-sub">' + esc(s.contact) + ' · поставка ' + dayWord(s.leadDays) + '</span></div>' +
      '<span class="o-badge ' + (ok ? 'o-badge--ok' : 'o-badge--warn') + '" data-min>' + (ok ? 'мінімум ' + esc(F.money(s.minOrder)) + ' ✓' : 'нижче мінімуму ' + esc(F.money(s.minOrder))) + '</span></div>' +
      '<div class="bs-rows">' + lines(g).map(function (l) {
        var p = l.p;
        return '<div class="bs-row' + (l.extra ? ' is-new' : '') + '"><div class="bs-row-n"><b>' + esc(p.name) + '</b><span class="bs-sub">' + p.sku + ' · залишок ' + p.stock + ' · ' + esc(F.money(COST[p.sku])) + ' за ' + UNIT[p.sku] + (l.extra ? ' · <span class="bs-tag">додано помічником</span>' : '') + '</span></div>' +
          '<label class="bs-q"><span class="bs-sr">Кількість: ' + esc(p.name) + '</span><input class="o-input" type="number" inputmode="numeric" min="0" step="' + PACK[p.sku] + '" id="q-' + p.sku + '" data-qty="' + p.sku + '" value="' + l.qty + '"></label>' +
          '<span class="bs-row-s" data-sum="' + p.sku + '">' + esc(F.money(l.qty * COST[p.sku])) + '</span></div>';
      }).join('') + '</div>' +
      '<div class="bs-g-f"><span>Разом</span><b data-total>' + esc(F.money(t)) + '</b></div>' +
      (glue ? '<p class="bs-note">' + K.icon('alert') + 'Клею вистачить до ' + esc(F.date(addDays(L.today, daysLeft(L.product('KT-20455'))))) + ', а поставка — ' + esc(F.date(addDays(L.today, s.leadDays))) + '. Попросіть термінову доставку.</p>' : '') +
      '<div class="bs-hint" data-hint></div>' +
      '</section>';
  }

  /* живий перерахунок без перемальовування (щоб не губити фокус) */
  function refresh() {
    groups.forEach(function (g) {
      var card = screen.querySelector('[data-group="' + g.id + '"]'); if (!card) return;
      var s = L.supplier(g.id), t = total(g), ok = t >= s.minOrder;
      lines(g).forEach(function (l) { var el = card.querySelector('[data-sum="' + l.p.sku + '"]'); if (el) el.textContent = F.money(l.qty * COST[l.p.sku]); });
      card.querySelector('[data-total]').textContent = F.money(t);
      var m = card.querySelector('[data-min]');
      m.className = 'o-badge ' + (ok ? 'o-badge--ok' : 'o-badge--warn');
      m.textContent = ok ? 'мінімум ' + F.money(s.minOrder) + ' ✓' : 'нижче мінімуму ' + F.money(s.minOrder);
      card.classList.toggle('is-low', !ok);
    });
    var gr = document.getElementById('bsGrand'); if (gr) gr.textContent = F.money(grand());
    var a = screen.querySelector('[data-approve]'); if (a) a.disabled = !allOk();
  }

  /* підказка помічника, якщо замовлення впало нижче мінімальної суми */
  function showHint(think) {
    var add = L.product(ADD_SKU), s = L.supplier(add.supplier);
    var g = groups.filter(function (x) { return x.id === s.id; })[0];
    var card = screen.querySelector('[data-group="' + s.id + '"]'); if (!card || !g) return;
    var box = card.querySelector('[data-hint]');
    var gap = s.minOrder - total(g);
    if (gap <= 0 || S.extra) { box.innerHTML = ''; return; }
    var n = Math.ceil(gap / COST[ADD_SKU]);
    box.innerHTML = '';
    K.ask(box, '<p>До мінімального замовлення «Фарб-Опт» бракує <b>' + esc(F.money(gap)) + '</b>. Пропоную додати <b>' + n + ' відра фарби 10 л</b>: з ' + esc(F.date(L.promoCampaign.dates[0])) + ' на неї акція «' + esc(L.promoCampaign.title) + '», залишок ' + add.stock + ' — продажі зростуть.</p>' +
      '<div class="bs-hint-a"><button type="button" class="o-btn o-btn--sm bs-next" data-extra="' + n + '">' + K.icon('plus') + ' Додати ' + n + ' × фарба 10 л</button></div>',
      { think: think ? 1000 : 0, source: 'Умови «Фарб-Опт»: мінімум ' + F.money(s.minOrder) + ' · план акцій грудня' });
  }

  /* ───────────── XLSX ───────────── */
  function xlsx() {
    var X = window.XLSX, wb = X.utils.book_new();
    var rows = [['Демо-документ · вигадані дані'], ['Замовлення постачальникам · ' + L.org.name + ' · ' + F.dateNum(L.today)], [],
      ['Постачальник', 'Контакт', 'Артикул', 'Товар', 'Залишок', 'Мінімум', 'Продажі за 30 днів', 'Вистачить, днів', 'Кількість', 'Ціна закупівлі, грн', 'Сума, грн', 'Поставка']];
    groups.forEach(function (g) {
      var s = L.supplier(g.id);
      lines(g).forEach(function (l) {
        var p = l.p;
        rows.push([s.name, s.contact, p.sku, p.name + (l.extra ? ' (додано до мінімуму)' : ''), p.stock, p.min, p.sold30, l.extra ? '' : daysLeft(p), l.qty, COST[p.sku], l.qty * COST[p.sku], F.dateNum(addDays(L.today, s.leadDays))]);
      });
      rows.push(['', '', '', 'Разом ' + s.name + ' (мінімум ' + s.minOrder + ' грн)', '', '', '', '', '', '', total(g), '']);
    });
    rows.push([], ['', '', '', 'Разом усі замовлення', '', '', '', '', '', '', grand(), '']);
    rows.push([], ['Затвердив: ' + oleh.name + ', ' + oleh.role.toLowerCase()]);
    var ws = X.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 26 }, { wch: 22 }, { wch: 10 }, { wch: 44 }, { wch: 9 }, { wch: 9 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 12 }, { wch: 12 }, { wch: 11 }];
    X.utils.book_append_sheet(wb, ws, 'Усі замовлення');
    groups.forEach(function (g, i) {
      var s = L.supplier(g.id);
      var r = [['Демо-документ · вигадані дані'], ['Замовлення для ' + s.name + ' від ' + L.org.name], ['Контакт: ' + s.contact + ' · бажана дата поставки: ' + F.dateNum(addDays(L.today, s.leadDays))], [], ['Артикул', 'Товар', 'Кількість', 'Ціна, грн', 'Сума, грн']];
      lines(g).forEach(function (l) { r.push([l.p.sku, l.p.name, l.qty, COST[l.p.sku], l.qty * COST[l.p.sku]]); });
      r.push(['', 'Разом', '', '', total(g)]);
      var w = X.utils.aoa_to_sheet(r);
      w['!cols'] = [{ wch: 10 }, { wch: 44 }, { wch: 10 }, { wch: 10 }, { wch: 12 }];
      X.utils.book_append_sheet(wb, w, (i + 1) + ' ' + s.name.replace(/[«»"]/g, '').replace(/^(ТОВ|ФОП) /, '').slice(0, 26));
    });
    var how = X.utils.aoa_to_sheet([['Як пораховано'], ['Кількість = продажі за день × (днів поставки + ' + COVER + ') + мінімум − залишок, округлено до упаковки.'], ['Лопати для снігу: продажі за день × ' + SNOW.k + ' — ' + SNOW.note], ['Закупівельні ціни — з останніх накладних.'], ['Демо-документ · вигадані дані']]);
    how['!cols'] = [{ wch: 110 }];
    X.utils.book_append_sheet(wb, how, 'Як пораховано');
    var out = X.write(wb, { bookType: 'xlsx', type: 'array' });
    return new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  /* ───────────── події ───────────── */
  screen.addEventListener('input', function (e) {
    var sku = e.target.getAttribute && e.target.getAttribute('data-qty');
    if (!sku) return;
    S.qty[sku] = Math.max(0, parseInt(e.target.value, 10) || 0); save();
    refresh();
  });
  screen.addEventListener('change', function (e) {
    var sku = e.target.getAttribute && e.target.getAttribute('data-qty');
    if (!sku) return;
    S.edited = true; save();
    showHint(true);
  });
  screen.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-go')) { go(+t.getAttribute('data-go')); return; }
    if (t.hasAttribute('data-extra')) {
      S.extra = true; S.qty[ADD_SKU] = +t.getAttribute('data-extra'); save();
      var g = groups.filter(function (x) { return x.id === L.product(ADD_SKU).supplier; })[0];
      var card = screen.querySelector('[data-group="' + g.id + '"]');
      var tmp = document.createElement('div'); tmp.innerHTML = groupCard(g);
      card.parentNode.replaceChild(tmp.firstChild, card);
      refresh();
      return;
    }
    if (t.hasAttribute('data-approve')) { S.approved = true; save(); go(2); return; }
    if (t.hasAttribute('data-xlsx')) {
      if (!window.XLSX) { D.toast('Не вдалося підготувати файл', { error: true }); return; }
      D.download(xlsx(), 'Замовлення_постачальникам_Каштан_ДЕМО.xlsx');
      D.toast('Файл замовлень завантажено');
    }
  });

  render();
  if (S.i === 1) refresh();
})();
