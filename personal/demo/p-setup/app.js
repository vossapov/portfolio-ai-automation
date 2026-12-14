/* p-setup — «Підключення за 5 хвилин».
   Майстер налаштування особистого помічника Марини Коваль: пристрої й час ранкового зведення → доступи до
   сервісів (перемикачі, банк лишається вимкненим) → тон листів (до/після на прикладі листа Віри Петренко) →
   підсумок «що помічник робить сам / лише з вашого дозволу» → PDF (і TXT) пам’ятки налаштувань.
   ШІ імітований детерміновано з даних MARYNA; мережі немає. */
(function () {
  'use strict';

  var M = window.MARYNA, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = M.fmt;
  var store = D.store('pp-p-setup');

  var STEPS = ['Пристрої', 'Доступи', 'Тон листів', 'Пам’ятка'];
  var SCREENS = ['devices', 'access', 'tone', 'summary'];

  var DEVICES = [
    { id: 'mac', name: M.me.devices[0], icon: 'laptop', role: 'Пошта, документи й креслення. Тут помічник готує чернетки й шукає файли.' },
    { id: 'phone', name: M.me.devices[1], icon: 'phone', role: 'Ранкове зведення, нагадування й голосові нотатки в дорозі.' },
    { id: 'pad', name: M.me.devices[2], icon: 'tablet', role: 'Перегляд розкладок і фото з об’єктів під час зустрічей.' }
  ];
  var TIMES = ['07:30', '08:00', '09:00'];
  var DEV_IC = {
    laptop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2.5 19h19"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
    tablet: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="3" width="15" height="18" rx="2.5"/><path d="M11 18h2"/></svg>'
  };

  /* Пропозиції помічника щодо доступів (з data.js), режим банку — лише через виписки в пошті. */
  var ACC = M.accounts;
  var RECOMMEND = {}; ACC.forEach(function (a) { RECOMMEND[a.id] = a.on; });

  var m1 = M.inbox.filter(function (x) { return x.id === 'm1'; })[0];
  var TONES = [
    { id: 'formal', name: 'Офіційний', hint: 'Як у листах до банку чи податкової.' },
    { id: 'mine', name: 'Як пишу я', hint: 'Ввічливо й коротко, на «ви».' },
    { id: 'short', name: 'Дуже коротко', hint: 'Два речення, без вступу.' }
  ];
  var BEFORE = 'Шановна Віро!\n\nДякуємо за Ваше звернення. Повідомляємо, що заміна плитки можлива. Розглянемо питання та надамо відповідь у найкоротші терміни.\n\nЗ повагою,\nМарина Коваль';
  var AFTER = {
    formal: 'Шановна Віро, добрий день!\n\nЗаміна плитки 60×120 на 60×60 можлива. Я перерахую розкладку для ванної кімнати й надішлю оновлене креслення до середи.\n\nЗ повагою,\nМарина Коваль',
    mine: 'Віро, добрий день!\n\nТак, 60×60 підійде. Шви стануть частішими, а на стіні біля ванни зміниться підрізка. Перерахую розкладку й надішлю до середи, тоді вирішимо разом.\n\nГарного дня, Марина',
    short: 'Віро, 60×60 підійде. Нову розкладку надішлю до середи.\n\nМарина'
  };
  var RULES = ['На «ви», без канцеляриту й «Шановна».', 'Одразу відповідь, потім що зміниться і коли.', 'Підпис: «Гарного дня, Марина».'];
  var toneSource = 'Побажання Марини щодо тону · лист Віри Петренко · розкладка ванної · нотатка про термін';

  /* ───────────── стан ───────────── */
  function fresh() { return { i: 0, dev: {}, time: '', acc: {}, rec: false, tone: '', ok: false }; }
  var S = Object.assign(fresh(), store.get() || {});
  function save() { store.set(S); }
  var screen = document.getElementById('screen');

  function devCount() { return DEVICES.filter(function (d) { return S.dev[d.id]; }).length; }
  function accOn(id) { return S.acc[id] === true; }
  function onList() { return ACC.filter(function (a) { return accOn(a.id); }); }

  function go(i) { S.i = i; save(); render(); window.scrollTo(0, 0); var h = screen.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }

  function render() {
    var name = SCREENS[S.i];
    screen.innerHTML = '<div id="psSteps"></div><div id="psView" class="ps-view"></div>';
    K.steps(document.getElementById('psSteps'), STEPS, S.i);
    VIEWS[name](document.getElementById('psView'));
    Stage.state(name);
  }

  var VIEWS = {
    devices: function (v) {
      v.innerHTML =
        '<div class="ps-head"><h1 class="o-h1" tabindex="-1">Де працюватиме помічник?</h1>' +
        '<p class="o-lead">Оберіть пристрої та час ранкового зведення.</p></div>' +
        '<div class="ps-dev-grid">' + DEVICES.map(function (d) {
          var on = !!S.dev[d.id];
          return '<button type="button" class="ps-dev-card' + (on ? ' is-on' : '') + '" data-dev="' + d.id + '" aria-pressed="' + on + '">' +
            '<span class="ps-dev-top"><span class="ps-dev-ic">' + DEV_IC[d.icon] + '</span>' +
            '<span class="o-badge' + (on ? ' o-badge--ok' : '') + '">' + (on ? K.icon('check') + ' підключено' : 'не підключено') + '</span></span>' +
            '<span class="ps-dev-name">' + esc(d.name) + '</span><span class="ps-dev-role">' + esc(d.role) + '</span></button>';
        }).join('') + '</div>' +
        '<div class="ps-schedule o-card"><div class="ps-schedule-top"><b>Ранкове зведення</b><span class="o-muted">листи, зустрічі й нагадування</span></div>' +
        '<div class="o-chips" role="group" aria-label="Час зведення">' + TIMES.map(function (t) {
          return '<button type="button" class="o-chip" data-time="' + t + '" aria-pressed="' + (S.time === t) + '">' + K.icon('clock') + ' ' + t + '</button>';
        }).join('') + '</div></div>' +
        '<div class="o-actions"><button type="button" class="o-btn js-primary" data-go="1"' + (devCount() && S.time ? '' : ' disabled') + '>Далі: доступи ' + K.icon('arrow') + '</button>' +
        '<span class="o-muted" aria-live="polite">' + (devCount() ? 'Підключено ' + devCount() + ' з 3' : 'Оберіть хоча б один пристрій') + (S.time ? ' · зведення о ' + S.time : '') + '</span></div>';
    },

    access: function (v) {
      v.innerHTML =
        '<div class="ps-head"><h1 class="o-h1" tabindex="-1">Що помічнику можна бачити й робити</h1>' +
        '<p class="o-lead">Кожен сервіс — окремим перемикачем. Вимкнути можна будь-коли.</p></div>' +
        '<div class="ps-ai-box" id="psAccAi"></div>' +
        '<div class="ps-acc-list">' + ACC.map(accRow).join('') + '</div>' +
        '<div class="o-actions"><button type="button" class="o-btn js-primary" data-go="2"' + (S.rec ? '' : ' disabled') + '>Далі: тон листів ' + K.icon('arrow') + '</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-go="0">' + K.icon('back') + ' Пристрої</button></div>';
      var html = '<p>Раджу підключити пошту, календар, документи й нотатки для зведення, чернеток і нагадувань. Виписки ФОП уже надходять до пошти, тож доступ до банку можна лишити вимкненим.</p>' +
        (S.rec ? '' : '<div class="o-actions" style="margin-top:10px"><button type="button" class="o-btn o-btn--sm" data-recommend>' + K.icon('spark') + ' Застосувати пораду</button></div>');
      K.ask(document.getElementById('psAccAi'), html, { think: S.rec ? 0 : 850, source: 'Перелік сервісів Марини · лист «Виписка за листопад»' });
    },

    tone: function (v) {
      var t = S.tone;
      v.innerHTML =
        '<div class="ps-head"><h1 class="o-h1" tabindex="-1">Як помічник пише від вашого імені</h1>' +
        '<p class="o-lead">Віра Петренко питає, як плитка 60×60 змінить розкладку у ванній.</p></div>' +
        '<div class="ps-tone-opts" role="group" aria-label="Тон листів">' + TONES.map(function (x) {
          return '<button type="button" class="ps-tone-btn' + (t === x.id ? ' is-on' : '') + '" data-tone="' + x.id + '" aria-pressed="' + (t === x.id) + '"><b>' + esc(x.name) + '</b><span>' + esc(x.hint) + '</span></button>';
        }).join('') + '</div>' +
        '<div class="ps-compare">' +
        '<div class="ps-sample ps-sample--before"><div class="ps-sample-head"><span class="o-badge">До: шаблонна відповідь</span><span class="ps-sample-subj">' + esc(m1.subject) + '</span></div><div class="ps-sample-body">' + esc(BEFORE) + '</div></div>' +
        '<div class="ps-sample ps-sample--after" id="psAfter"><div class="ps-sample-head"><span class="o-badge o-badge--ai">Після: ' + (t ? esc(toneName().toLowerCase()) : 'оберіть тон') + '</span><span class="ps-sample-subj">Відповідь Вірі Петренко</span></div>' +
        '<div class="ps-rules-box" id="psRules">' + (t ? '' : '<p class="o-muted">Тут з’явиться чернетка в обраному тоні.</p>') + '</div></div>' +
        '</div>' +
        '<div class="o-actions"><button type="button" class="o-btn js-primary" data-go="3" disabled>Далі: підсумок ' + K.icon('arrow') + '</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-go="1">' + K.icon('back') + ' Доступи</button></div>';
      if (t) {
        K.ask(v.querySelector('#psRules'), '<p class="ps-sample-body">' + esc(AFTER[t]) + '</p>', { think: 800, source: toneSource }).then(function () {
          var next = v.querySelector('[data-go="3"]');
          if (next && v.isConnected) next.disabled = false;
        });
      }
    },

    summary: function (v) {
      var on = onList(), gate = gateList(), self = selfList();
      v.innerHTML =
        '<div class="ps-head"><h1 class="o-h1" tabindex="-1">Що помічник робить сам, а що — лише з вашого дозволу</h1>' +
        '<p class="o-lead">Перевірте дозволи та розклад перед затвердженням.</p></div>' +
        '<p class="ps-access-summary"><b>Доступні джерела:</b> ' + esc(on.map(function (a) { return a.name; }).join(', ') || 'жодного') + '.</p>' +
        '<div class="ps-bounds">' +
        '<div class="o-card ps-bound-card ps-bound-card--ok"><b class="o-h2">Робить сам</b><ul class="ps-bound-list">' + self.map(li).join('') + '</ul></div>' +
        '<div class="o-card ps-bound-card ps-bound-card--gate"><b class="o-h2">Лише після вашого «так»</b><ul class="ps-bound-list">' + gate.map(li).join('') + '</ul></div>' +
        '</div>' + (accOn('bank') ? '' : '<p class="o-muted">Доступ до банку вимкнено. Платежі Марина робить самостійно.</p>') +
        (S.ok ? doneBlock(on) :
          '<div class="o-actions"><button type="button" class="o-btn o-btn--sun js-primary" data-approve>' + K.icon('check') + ' Затвердити налаштування</button>' +
          '<button type="button" class="o-btn o-btn--ghost" data-go="2">' + K.icon('back') + ' Тон листів</button></div>');
    }
  };

  function li(x) { return '<li><span class="ps-bound-ic">' + K.icon('check') + '</span><span>' + esc(x) + '</span></li>'; }
  function accRow(a) {
    var on = accOn(a.id);
    return '<div class="ps-acc-row' + (on ? ' is-on' : '') + (a.id === 'bank' && !on ? ' is-bank-off' : '') + '" data-row="' + a.id + '">' +
      '<div class="ps-acc-main"><div class="ps-acc-title"><b id="psAcc-' + a.id + '">' + esc(a.name) + '</b>' +
      '<span class="o-badge' + (on ? ' o-badge--ok' : '') + '">' + (on ? 'увімкнено' : 'вимкнено') + '</span></div>' +
      '<span class="ps-acc-desc" id="psAccess-' + a.id + '">' + esc(accessDescription(a)) + '</span></div>' +
      '<button type="button" class="ps-switch" role="switch" aria-checked="' + on + '" aria-labelledby="psAcc-' + a.id + '" aria-describedby="psAccess-' + a.id + '" data-acc="' + a.id + '"></button></div>';
  }
  function accessDescription(a) {
    if (a.id === 'bank' && accOn('bank')) return 'Перегляд операцій. Платежі Марина робить самостійно.';
    return a.access;
  }
  function devNames() { return DEVICES.filter(function (d) { return S.dev[d.id]; }).map(function (d) { return d.name; }); }
  function toneName() { var t = TONES.filter(function (x) { return x.id === S.tone; })[0]; return t ? t.name : '—'; }
  function selfList() {
    var r = [];
    if (onList().length) r.push('Щоранку о ' + S.time + ' готує зведення з підключених джерел.');
    if (accOn('mail')) r.push('Сортує пошту й готує чернетки відповідей у вашому тоні.');
    if (accOn('drive')) r.push('Читає й шукає файли в Google Диску й на Mac.');
    if (accOn('cal')) r.push('Показує зустрічі й додає особисті нагадування.');
    if (accOn('notes')) r.push('Перетворює нотатки iPhone на задачі з датами.');
    if (accOn('bank')) r.push('Переглядає банківські операції.');
    return r.length ? r : ['Нічого: усі сервіси вимкнено.'];
  }
  function gateList() {
    var r = [];
    if (accOn('mail')) r.push('Надіслати будь-який лист клієнтові.');
    if (accOn('cal')) r.push('Перенести чи скасувати зустріч з людьми.');
    return r.length ? r : ['Надсилання листів і зміни зустрічей доступні після підключення відповідних сервісів.'];
  }

  function doneBlock(on) {
    return '<div class="ps-approved-banner" role="status">' + K.icon('check') + ' Налаштування затверджено Мариною</div>' +
      '<div class="ps-paper" data-setup-file aria-label="Перегляд пам’ятки">' +
      '<span class="ps-paper-mark">Демо-документ · вигадані дані</span>' +
      '<b class="o-h2">Пам’ятка налаштувань помічника</b>' +
      '<div class="ps-paper-meta">' +
      '<div><span>Власниця</span><b>' + esc(M.me.name) + '</b></div>' +
      '<div><span>Пристрої</span><b>' + esc(devNames().join(', ')) + '</b></div>' +
      '<div><span>Ранкове зведення</span><b>щодня о ' + esc(S.time) + '</b></div>' +
      '<div><span>Тон листів</span><b>' + esc(toneName()) + '</b></div>' +
      '</div>' +
      '<div class="ps-paper-sec"><b>Підключено</b><span>' + esc(on.map(function (a) { return a.name; }).join(', ') || '—') + '</span></div>' +
      '<div class="ps-paper-sec"><b>Не підключено</b><span>' + esc(ACC.filter(function (a) { return !accOn(a.id); }).map(function (a) { return a.name; }).join(', ') || '—') + '</span></div>' +
      '</div>' +
      '<div class="o-actions"><button type="button" class="o-btn o-btn--sun js-primary" data-pdf>' + K.icon('download') + ' Завантажити PDF</button>' +
      '<button type="button" class="o-btn o-btn--ghost" data-txt>' + K.icon('doc') + ' Завантажити TXT</button>' +
      '<button type="button" class="o-btn o-btn--ghost" data-go="0">Змінити налаштування</button></div>';
  }

  /* ───────────── документ ───────────── */
  function docBlocks() {
    var b = [
      { t: 'mark', x: 'Демо-документ · вигадані дані' },
      { t: 'h1', x: 'Пам’ятка налаштувань особистого помічника' },
      { t: 'sub', x: M.me.name + ' · ' + M.me.job.toLowerCase() + ' · ' + F.dateLong(M.today) },
      { t: 'h2', x: 'Пристрої й розклад' },
      { t: 'li', x: 'Пристрої: ' + devNames().join(', ') + '.' },
      { t: 'li', x: 'Ранкове зведення: щодня о ' + S.time + '.' },
      { t: 'li', x: 'Тон листів: ' + toneName().toLowerCase() + (S.tone === 'mine' ? ' — ' + RULES.join(' ') : '.') },
      { t: 'h2', x: 'Доступи' }
    ];
    ACC.forEach(function (a) { b.push({ t: 'li', x: a.name + ': ' + (accOn(a.id) ? 'увімкнено. ' + accessDescription(a) : 'вимкнено.') }); });
    b.push({ t: 'h2', x: 'Робить сам' });
    selfList().forEach(function (x) { b.push({ t: 'li', x: x }); });
    b.push({ t: 'h2', x: 'Лише після вашого «так»' });
    gateList().forEach(function (x) { b.push({ t: 'li', x: x }); });
    b.push({ t: 'h2', x: 'Як змінити' });
    b.push({ t: 'p', x: 'Будь-який доступ вимикається в налаштуваннях помічника одним перемикачем. Дані лишаються на ваших пристроях і у ваших акаунтах.' });
    b.push({ t: 'sub', x: 'Затвердила: ' + M.me.name + ' · ' + F.dateNum(M.today) });
    return b;
  }
  function txt() {
    return docBlocks().map(function (x) {
      return x.t === 'h1' ? x.x.toUpperCase() + '\n' : x.t === 'h2' ? '\n' + x.x + '\n' + x.x.replace(/./g, '-') : x.t === 'li' ? '— ' + x.x : x.x;
    }).join('\n') + '\n';
  }

  /* PDF: сторінки A4 малюються на canvas системним шрифтом (кирилиця без вбудовування шрифтів) і кладуться в jsPDF. */
  function pdfBlob(blocks, footer) {
    var W = 1240, H = 1754, MX = 110, top = 120, bottom = H - 130;
    var ST = { mark: [22, 400, '#8a879c', 34], h1: [44, 700, '#1f3a5f', 58], sub: [24, 400, '#5b5870', 40], h2: [30, 700, '#1f3a5f', 44], p: [25, 400, '#1d2433', 38], li: [25, 400, '#1d2433', 38] };
    var pages = [], c, g, y;
    function page() {
      c = document.createElement('canvas'); c.width = W; c.height = H; g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
      g.font = '400 20px system-ui, "Segoe UI", Roboto, Arial, sans-serif'; g.fillStyle = '#8a879c'; g.textAlign = 'center';
      g.fillText(footer, W / 2, H - 70); g.textAlign = 'left';
      pages.push(c); y = top;
    }
    function wrap(text, maxW) {
      var words = String(text).split(' '), lines = [], cur = '';
      words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
      if (cur) lines.push(cur);
      return lines;
    }
    page();
    blocks.forEach(function (b) {
      var s = ST[b.t] || ST.p, indent = b.t === 'li' ? 34 : 0;
      g.font = s[1] + ' ' + s[0] + 'px system-ui, "Segoe UI", Roboto, Arial, sans-serif';
      if (b.t === 'h2') y += 22;
      var lines = wrap(b.x, W - MX * 2 - indent);
      if (y + lines.length * s[3] > bottom) { page(); g.font = s[1] + ' ' + s[0] + 'px system-ui, "Segoe UI", Roboto, Arial, sans-serif'; }
      g.fillStyle = s[2];
      lines.forEach(function (ln, k) {
        if (b.t === 'li' && k === 0) { g.fillStyle = '#f28c38'; g.beginPath(); g.arc(MX + 10, y + s[0] * 0.62, 5, 0, 7); g.fill(); g.fillStyle = s[2]; }
        g.fillText(ln, MX + indent, y + s[0]); y += s[3];
      });
      if (b.t === 'h1') y += 8;
      if (b.t === 'h2') { g.fillStyle = '#e4eef8'; g.fillRect(MX, y - 4, W - MX * 2, 2); y += 10; }
      y += 6;
    });
    var doc = new window.jspdf.jsPDF({ format: 'a4', unit: 'mm', orientation: 'portrait' });
    pages.forEach(function (p, i) { if (i) doc.addPage(); doc.addImage(p.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297); });
    return doc.output('blob');
  }

  /* ───────────── анімація поради щодо доступів ───────────── */
  async function applyRecommend(button) {
    var switches = screen.querySelectorAll('[data-acc]');
    button.disabled = true;
    switches.forEach(function (control) { control.disabled = true; });
    // Зберігаємо налаштування разом, а перемикачі показуємо по черзі.
    S.acc = Object.assign({}, RECOMMEND);
    S.rec = true;
    S.ok = false;
    save();
    for (var control of switches) {
      if (!button.isConnected) return;
      var on = accOn(control.dataset.acc);
      var row = control.closest('[data-row]');
      row.classList.toggle('is-on', on);
      var badge = row.querySelector('.o-badge');
      badge.classList.toggle('o-badge--ok', on);
      badge.textContent = on ? 'увімкнено' : 'вимкнено';
      control.setAttribute('aria-checked', on);
      await K.wait(220);
    }
    if (!button.isConnected) return;
    switches.forEach(function (control) { control.disabled = false; });
    button.closest('.o-actions').remove();
    screen.querySelector('[data-go="2"]').disabled = false;
    focusSel('[data-go="2"]');
    D.toast('Підключено 4 сервіси. Доступ до банку вимкнено.');
  }

  /* ───────────── події ───────────── */
  screen.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-go')) { go(+t.getAttribute('data-go')); return; }
    if (t.hasAttribute('data-dev')) { var d = t.getAttribute('data-dev'); S.dev[d] = !S.dev[d]; S.ok = false; save(); render(); focusSel('[data-dev="' + d + '"]'); return; }
    if (t.hasAttribute('data-time')) { S.time = t.getAttribute('data-time'); S.ok = false; save(); render(); focusSel('[data-time="' + S.time + '"]'); return; }
    if (t.hasAttribute('data-recommend')) { applyRecommend(t); return; }
    if (t.hasAttribute('data-acc')) {
      var a = t.getAttribute('data-acc');
      S.acc[a] = !accOn(a); S.ok = false; save();
      var row = screen.querySelector('[data-row="' + a + '"]');
      row.outerHTML = accRow(ACC.filter(function (x) { return x.id === a; })[0]);
      focusSel('[data-acc="' + a + '"]');
      if (a === 'bank' && S.acc.bank) D.toast('Банк увімкнено. Помічник лише читатиме операції, платежі — тільки ви.');
      if (!S.rec) { S.rec = true; save(); var nx = screen.querySelector('[data-go="2"]'); if (nx) nx.disabled = false; }
      return;
    }
    if (t.hasAttribute('data-tone')) {
      S.tone = t.getAttribute('data-tone'); S.ok = false; save();
      render(); focusSel('[data-tone="' + S.tone + '"]');
      return;
    }
    if (t.hasAttribute('data-approve')) {
      S.ok = true;
      save();
      render();
      if (!document.body.classList.contains('ot-on')) screen.querySelector('[data-pdf]').focus();
      return;
    }
    if (t.hasAttribute('data-pdf')) {
      if (!window.jspdf) { D.toast('Не вдалося зібрати PDF', { error: true }); return; }
      t.disabled = true;
      setTimeout(function () {
        D.download(pdfBlob(docBlocks(), 'Демо-документ · вигадані дані · ' + M.me.name), 'Пам’ятка_налаштувань_помічника_ДЕМО.pdf');
        D.toast('Пам’ятку завантажено'); t.disabled = false;
      }, 30);
      return;
    }
    if (t.hasAttribute('data-txt')) { D.download(new Blob([txt()], { type: 'text/plain;charset=utf-8' }), 'Пам’ятка_налаштувань_помічника_ДЕМО.txt'); D.toast('TXT завантажено'); }
  });
  function focusSel(sel) { var el = screen.querySelector(sel); if (el) el.focus({ preventScroll: true }); }

  /* «Заповнити приклад»: усі пристрої, 8:00, порада щодо доступів, тон «як пишу я» */
  Stage.action('prefill', function () {
    DEVICES.forEach(function (d) { S.dev[d.id] = true; });
    S.time = '08:00'; ACC.forEach(function (a) { S.acc[a.id] = RECOMMEND[a.id]; }); S.rec = true; S.tone = 'mine'; S.ok = false;
    save(); render();
    D.toast('Заповнено прикладом — тисніть «Далі»');
  });

  render();
})();
