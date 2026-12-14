/* «Ранок керівниці» — дашборд Олени: що горить цього тижня → питання помічнику → доручення Ірині → план тижня.
   Помічник імітований: відповіді складено з OBRIY (org.js) за шаблоном; стан — localStorage 'obr-crm-morning'. */
(function () {
  'use strict';

  var O = window.OBRIY, K = window.OKit, D = window.NGODemo, F = O.fmt;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var store = D.store('obr-crm-morning');
  var esc = D.esc;
  var $ = function (s, p) { return (p || document).querySelector(s); };
  var screen = $('#screen');

  var STEPS = ['Огляд дня', 'Питання помічнику', 'Доручення', 'План тижня'];
  var SCREENS = ['overview', 'ask', 'task', 'done'];
  var Q_MAIN = 'Що горить цього тижня?';
  var Q_TASK = 'Доручи Ірині підготувати чернетку звіту';

  var grant = O.grant, period = grant.period;
  var eNotReported = O.events.filter(function (e) { return e.status === 'done' && !e.reported; })[0];
  var eHack = O.events.filter(function (e) { return e.id === 'e5'; })[0];
  var eNext = O.events.filter(function (e) { return e.id === 'e6'; })[0];
  /* одне правило терміновості: ≤4 днів (і прострочене) — червоний, ≤14 — помаранчевий, решта — сірий */
  function urg(d) { var n = F.daysFromToday(d); return n <= 4 ? 'is-bad' : n <= 14 ? 'is-warn' : ''; }
  var newCalls = O.calls.slice().sort(function (a, b) { return b.fit - a.fit; }).slice(0, 2);
  var teens = grant.indicators[0];

  var DEFAULT_TASK = {
    title: 'Підготувати чернетку звіту за ' + period.id + ' для фонду «' + O.donor.short + '»',
    who: 'iryna',
    due: '2026-12-14'
  };
  var EXISTING_TASKS = [
    { title: 'Внести захід ' + F.dateNum(eNotReported.date) + ' в Очакові', who: 'andrii', due: '2026-12-12', state: 'Нова' },
    { title: 'Афіша й допис про хакатон', who: 'marta', due: '2026-12-11', state: 'В роботі' },
    { title: 'Копії чеків за листопад', who: 'bohdan', due: '2026-12-14', state: 'В роботі' }
  ];

  var S = { screen: 'overview', q: '', asked: false, delegated: false, task: null };
  (function restore() {
    var s = store.get();
    if (s && typeof s === 'object') Object.keys(S).forEach(function (k) { if (s[k] !== undefined) S[k] = s[k]; });
    if (SCREENS.indexOf(S.screen) < 0) S.screen = 'overview';
    if (!S.task) S.task = JSON.parse(JSON.stringify(DEFAULT_TASK));
  })();
  function save() { store.set(S); }

  function days(d) { var n = F.daysFromToday(d); return n === 0 ? 'сьогодні' : n === 1 ? 'завтра' : 'через ' + n + ' ' + F.plural(n, 'день', 'дні', 'днів'); }
  function weekday(d) { return F.dateLong(d).split(',')[0]; }
  var GEN = { olena: 'Олени', andrii: 'Андрія', iryna: 'Ірини', marta: 'Марти', bohdan: 'Богдана' };
  var FEM = { olena: 1, iryna: 1, marta: 1 };
  function avatar(id, sm) { var p = O.person(id); return '<span class="o-avatar' + (sm ? ' o-avatar--sm' : '') + '" style="background:' + p.color + '" title="' + esc(p.name) + '">' + esc(p.initials) + '</span>'; }

  /* ───────────── оболонка екрана ───────────── */
  function shell(i, html) {
    screen.innerHTML = '<nav class="mo-steps"></nav>' + html;
    K.steps($('.mo-steps', screen), STEPS, i);
  }
  function go(name) {
    S.screen = name; save(); render();
    window.scrollTo({ top: 0, behavior: K.reduced ? 'auto' : 'smooth' });
  }

  /* ───────────── плитки дашборда ───────────── */
  function tiles() {
    return '<div class="mo-tiles">' +
      tile('clock', 'Дедлайни', 'is-hot', [
        row('<b>Звіт ' + period.id + ' · ' + esc(O.donor.short) + '</b>', 'до ' + F.date(period.due) + ' · ' + days(period.due), urg(period.due)),
        row(esc(newCalls[0].title), 'подача ' + F.date(newCalls[0].deadline) + ' · ' + days(newCalls[0].deadline), urg(newCalls[0].deadline))
      ]) +
      tile('calendar', 'Заходи тижня', '', [
        row('<b>' + esc(eHack.title) + '</b>', weekday(eHack.date) + ', ' + F.date(eHack.date) + ' · ' + eHack.expected + ' учасників', urg(eHack.date)),
        row(esc(eNext.title), weekday(eNext.date) + ', ' + F.date(eNext.date) + ' · ' + days(eNext.date), urg(eNext.date))
      ]) +
      tile('spark', 'Нові конкурси', '', newCalls.map(function (c) {
        return row(esc(c.title), 'збіг ' + c.fit + '% · подача ' + days(c.deadline), urg(c.deadline));
      })) +
      tile('alert', 'Не звітовано', '', [
        row('<b>' + esc(eNotReported.title) + '</b>', esc(eNotReported.place.split(',')[0]) + ', ' + F.date(eNotReported.date) + ' · ' + eNotReported.participants + ' учасників · не внесено', urg(eNotReported.date))
      ]) +
      '</div>';
  }
  function tile(ic, title, cls, rows) {
    return '<section class="o-card mo-tile ' + cls + '"><h2 class="mo-tile-h"><span class="mo-ic">' + K.icon(ic) + '</span>' + esc(title) +
      '<span class="mo-count">' + rows.length + '</span></h2><ul class="mo-rows">' + rows.join('') + '</ul></section>';
  }
  function row(main, sub, badge) {
    return '<li class="mo-row' + (badge ? ' ' + badge : '') + '"><span class="mo-row-main">' + main + '</span><span class="mo-row-sub">' + sub + '</span></li>';
  }
  function taskCard(t, isNew) {
    var p = O.person(t.who);
    return '<li class="mo-task' + (isNew ? ' is-new' : '') + '">' + avatar(t.who, true) +
      '<span class="mo-task-txt"><b>' + esc(t.title) + '</b><span>' + esc(p.short) + ' · до ' + F.date(t.due) + '</span></span>' +
      '<span class="o-badge ' + (isNew ? 'o-badge--ai' : t.state === 'Нова' ? '' : 'o-badge--warn') + '">' + (isNew ? 'Щойно' : esc(t.state)) + '</span></li>';
  }
  function tasksColumn(withNew) {
    var list = (withNew ? [taskCard(S.task, true)] : []).concat(EXISTING_TASKS.map(function (t) { return taskCard(t, false); }));
    return '<aside class="o-card mo-tasks" aria-label="Задачі"><h2 class="mo-tile-h"><span class="mo-ic">' + K.icon('check') + '</span>Задачі<span class="mo-count">' + list.length + '</span></h2><ul>' + list.join('') + '</ul></aside>';
  }

  /* ───────────── екран 1: огляд дня ───────────── */
  function renderOverview() {
    shell(0,
      '<div class="mo-hello"><h1 class="o-h1">Добрий ранок, Олено</h1><p class="o-lead">' + esc(F.dateLong(O.today)) + '. Ось що потребує уваги.</p></div>' +
      '<form class="o-card mo-askbar" id="askForm">' +
        '<label class="o-field"><span>Спитати помічника</span>' +
        '<span class="mo-askrow"><input class="o-input" id="q" autocomplete="off" placeholder="Наприклад: що горить цього тижня?" value="' + esc(S.q) + '">' +
        '<button type="submit" class="o-btn js-primary">' + K.icon('spark') + 'Запитати</button></span></label>' +
        '<div class="o-chips" aria-label="Готові питання"><button type="button" class="o-chip mo-qchip" data-q="' + esc(Q_MAIN) + '">' + esc(Q_MAIN) + '</button>' +
        '<button type="button" class="o-chip mo-qchip" data-q="Які конкурси нам підходять?">Які конкурси нам підходять?</button></div>' +
      '</form>' +
      '<div class="mo-board">' + tiles() + tasksColumn(false) + '</div>');
    var q = $('#q');
    if (S.q) q.classList.add('o-prefilled');
    q.addEventListener('input', function () { S.q = q.value; q.classList.remove('o-prefilled'); save(); });
    screen.querySelectorAll('.mo-qchip').forEach(function (b) {
      b.addEventListener('click', function () { S.q = b.getAttribute('data-q'); save(); go('ask'); });
    });
    $('#askForm').addEventListener('submit', function (e) {
      e.preventDefault();
      S.q = q.value.trim() || Q_MAIN; save(); go('ask');
    });
  }

  /* ───────────── екран 2: питання помічнику ───────────── */
  var PEEK = {
    report: function () {
      return '<b>Звіт за ' + esc(period.label) + '</b><p>Донор: ' + esc(O.donor.name) + '. Подати до ' + F.dateNum(period.due) + ' (' + days(period.due) + ').</p>' +
        '<p>Шаблон донора — ' + grant.reportTemplate.length + ' розділів. Показник «' + esc(teens.name) + '»: ' + teens.done + ' з ' + teens.target + '.</p>';
    },
    event: function () {
      return '<b>' + esc(eNotReported.title) + '</b><p>' + esc(eNotReported.place) + ', ' + F.dateNum(eNotReported.date) + '. Провів ' + esc(O.person(eNotReported.lead).name) + '.</p>' +
        '<p>' + eNotReported.participants + ' учасників (' + eNotReported.girls + ' дівчат), ' + eNotReported.photos + ' фото. У базу ще не внесено.</p>';
    },
    hack: function () {
      return '<b>' + esc(eHack.title) + '</b><p>' + esc(eHack.place) + ', ' + weekday(eHack.date) + ' ' + F.dateNum(eHack.date) + '.</p><p>Очікуємо ' + eHack.expected + ' підлітків. Відповідальний — ' + esc(O.person(eHack.lead).name) + '.</p>';
    },
    call: function () {
      var c = newCalls[0];
      return '<b>' + esc(c.title) + '</b><p>' + esc(c.donor) + ', ' + esc(c.amount) + '. Подача до ' + F.dateNum(c.deadline) + '.</p><p>Чому підходить: ' + esc(c.why) + '</p>';
    }
  };
  function hotAnswer(q) {
    var low = q.toLowerCase();
    var link = function (k, label) { return '<button type="button" class="mo-link" data-peek="' + k + '" aria-expanded="false" aria-label="' + label + ': показати запис">' + label + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg></button>'; };
    var item = function (cls, html, k, label) { return '<li class="' + cls + '"><span class="mo-hot-txt">' + html + '</span>' + link(k, label) + '</li>'; };
    if (/конкурс|грант|заявк/.test(low) && !/звіт|горить/.test(low)) {
      return {
        html: '<p>З нових конкурсів вам найбільше підходять два, але спершу — звіт:</p><ul class="mo-hot">' +
          item(urg(period.due), '<b>Звіт ' + period.id + '</b> — до ' + F.date(period.due) + ', ' + days(period.due) + '.', 'report', 'Звіт') +
          newCalls.map(function (c, i) {
            var t = '<b>' + esc(c.title) + '</b> — збіг ' + c.fit + '%, подача ' + days(c.deadline) + '.';
            return i === 0 ? item(urg(c.deadline), t, 'call', 'Конкурс') : '<li class="' + urg(c.deadline) + '"><span class="mo-hot-txt">' + t + '</span></li>';
          }).join('') + '</ul>',
        source: 'База конкурсів · Грантова угода, п. 7.1'
      };
    }
    return {
      html: '<p>Цього тижня горять чотири речі:</p><ul class="mo-hot">' +
        item(urg(period.due), '<b>Звіт ' + period.id + ' для фонду «' + esc(O.donor.short) + '»</b> — до ' + F.date(period.due) + ', ' + days(period.due) + '. Чернетки ще немає.', 'report', 'Звіт') +
        item(urg(eNotReported.date), '<b>Захід ' + F.dateNum(eNotReported.date) + ' в Очакові не внесено</b> — без нього у звіті бракуватиме ' + eNotReported.participants + ' учасників.', 'event', 'Захід') +
        item(urg(eHack.date), '<b>' + esc(eHack.title) + '</b> — ' + weekday(eHack.date) + ', ' + F.date(eHack.date) + ' (' + days(eHack.date) + '), чекаємо ' + eHack.expected + ' підлітків.', 'hack', 'Хакатон') +
        item(urg(newCalls[0].deadline), '<b>Конкурс «' + esc(newCalls[0].title) + '»</b> — збіг ' + newCalls[0].fit + '%, подача ' + days(newCalls[0].deadline) + '.', 'call', 'Конкурс') +
        '</ul><p>Пропоную доручити Ірині чернетку звіту сьогодні — тоді в понеділок буде день на перевірку.</p>',
      source: 'Грантова угода, п. 7.1 · календар заходів · база конкурсів'
    };
  }
  function bindPeeks(row) {
    row.addEventListener('click', function (e) {
      var b = e.target.closest('[data-peek]');
      if (!b) return;
      var li = b.closest('li'), open = b.getAttribute('aria-expanded') === 'true';
      row.querySelectorAll('.mo-peek').forEach(function (n) { n.remove(); });
      row.querySelectorAll('[data-peek]').forEach(function (n) { n.setAttribute('aria-expanded', 'false'); });
      if (open) return;
      var div = document.createElement('div');
      div.className = 'mo-peek';
      div.id = 'peek-' + b.getAttribute('data-peek');
      div.innerHTML = PEEK[b.getAttribute('data-peek')]();
      li.appendChild(div);
      b.setAttribute('aria-controls', div.id);
      b.setAttribute('aria-expanded', 'true');
    });
  }
  function renderAsk() {
    shell(1,
      '<div class="o-card mo-chat"><div class="mo-chat-h"><span class="o-ai-mark">' + K.icon('spark') + '</span><span><b>Помічник «Обрію»</b><span class="o-muted">знає ваші договори, календар і базу</span></span></div>' +
      '<div class="mo-thread" id="thread"></div><div class="mo-next" id="next"></div></div>');
    var thread = $('#thread'), next = $('#next');
    var q = S.q || Q_MAIN, a = hotAnswer(q), fast = S.asked;
    K.me(thread, q);
    K.ask(thread, a.html, { think: fast ? 0 : 1200, source: a.source }).then(function (row) {
      bindPeeks(row);
      S.asked = true; save();
      if (S.delegated) return delegated(thread, next, true);
      next.innerHTML = '<p class="o-label">Наступна дія</p><div class="o-chips"><button type="button" class="o-btn o-btn--sun js-primary" id="delegate">' + K.icon('user') + esc(Q_TASK) + '</button></div>';
      $('#delegate').addEventListener('click', function () { next.innerHTML = ''; delegated(thread, next, false); });
    });
  }
  function delegated(thread, next, fast) {
    K.me(thread, Q_TASK);
    return K.ask(thread, '<p>Готово: склала задачу для ' + esc(GEN.iryna) + ' з дедлайном у понеділок, ' + F.date(DEFAULT_TASK.due) + ' — за день до подачі донору. Додала, що треба врахувати. Перевірте й затвердьте.</p>',
      { think: fast ? 0 : 1000, source: 'Шаблон звіту «' + O.donor.short + '» · ' + 'п. 7.1' }).then(function () {
      S.delegated = true; save();
      next.innerHTML = '<div class="o-actions"><button type="button" class="o-btn js-primary" id="toTask">Перевірити задачу' + K.icon('arrow') + '</button></div>';
      $('#toTask').addEventListener('click', function () { go('task'); });
    });
  }

  /* ───────────── екран 3: доручення ───────────── */
  function renderTask() {
    var t = S.task;
    var staffChips = O.staff.filter(function (p) { return p.id !== 'olena'; }).map(function (p) {
      return '<button type="button" class="o-chip mo-who" data-who="' + p.id + '" aria-pressed="' + (t.who === p.id) + '">' + avatar(p.id, true) + esc(p.short) + '</button>';
    }).join('');
    var include = [
      ['Шаблон донора — ' + grant.reportTemplate.length + ' розділів', 'Грантова угода, п. 7.1'],
      ['Внести захід ' + F.dateNum(eNotReported.date) + ' в Очакові (' + eNotReported.participants + ' учасників)', 'База заходів'],
      ['Показник «' + teens.name + '»: ' + teens.done + ' з ' + teens.target, 'Показники гранту'],
      ['Списки учасників, фото й копії чеків — у додатки', 'Грантова угода, п. 7.1']
    ];
    shell(2,
      '<form class="o-card mo-taskform" id="taskForm">' +
        '<div class="mo-taskform-h"><span class="o-badge o-badge--ai">' + K.icon('spark') + ' Склав помічник</span><h1 class="o-h2">Нова задача</h1></div>' +
        '<label class="o-field"><span>Що зробити</span><input class="o-input o-prefilled" id="tTitle" value="' + esc(t.title) + '"></label>' +
        '<div class="o-field" role="group" aria-labelledby="whoL"><span id="whoL">Хто відповідає</span><div class="o-chips">' + staffChips + '</div></div>' +
        '<label class="o-field mo-due"><span>Дедлайн</span><input type="date" class="o-input o-prefilled" id="tDue" value="' + esc(t.due) + '" min="' + O.today + '" max="' + period.due + '">' +
        '<small class="o-muted">Звіт треба подати до ' + F.date(period.due) + ' — лишається день на перевірку.</small></label>' +
        '<div class="o-field"><span>Що врахувати</span><ul class="mo-include">' + include.map(function (x) {
          return '<li>' + K.icon('check') + '<span>' + esc(x[0]) + '<span class="o-source">' + K.icon('doc') + esc(x[1]) + '</span></span></li>';
        }).join('') + '</ul></div>' +
        '<div class="o-actions"><button type="submit" class="o-btn js-primary">' + K.icon('check') + 'Затвердити й призначити</button>' +
        '<button type="button" class="o-btn o-btn--ghost" id="back">Назад до помічника</button></div>' +
      '</form>');
    $('#tTitle').addEventListener('input', function (e) { t.title = e.target.value; e.target.classList.remove('o-prefilled'); save(); });
    $('#tDue').addEventListener('change', function (e) { if (e.target.value) t.due = e.target.value; e.target.classList.remove('o-prefilled'); save(); });
    screen.querySelectorAll('.mo-who').forEach(function (b) {
      b.addEventListener('click', function () {
        t.who = b.getAttribute('data-who'); save();
        screen.querySelectorAll('.mo-who').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
    $('#back').addEventListener('click', function () { go('ask'); });
    $('#taskForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!t.title.trim()) { $('#tTitle').focus(); D.toast('Напишіть, що треба зробити', { error: true }); return; }
      go('done');
    });
  }

  /* ───────────── екран 4: план тижня ───────────── */
  function plan() {
    var p = O.person(S.task.who);
    return [
      { d: O.today, what: 'Доручено: ' + S.task.title, who: S.task.who, tag: 'Сьогодні' },
      { d: '2026-12-12', what: 'Внести захід ' + F.dateNum(eNotReported.date) + ' в Очакові', who: 'andrii' },
      { d: eHack.date, what: eHack.title + ' · ' + eHack.expected + ' учасників', who: 'andrii', tag: 'Захід' },
      { d: S.task.due, what: 'Чернетка звіту ' + period.id + ' — ' + p.short, who: S.task.who, tag: 'Нова задача', isNew: true },
      { d: period.due, what: 'Подати звіт ' + period.id + ' фонду «' + O.donor.short + '»', who: 'olena', tag: 'Дедлайн' }
    ].sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
  }
  function renderDone() {
    var p = O.person(S.task.who);
    var items = plan();
    shell(3,
      '<div class="mo-hello"><h1 class="o-h1">План тижня готовий</h1><p class="o-lead">Задачу призначено, ' + esc(p.short) + (FEM[S.task.who] ? ' отримала' : ' отримав') + ' сповіщення.</p></div>' +
      '<div class="mo-final">' +
        '<section class="o-card mo-plan" aria-label="План тижня"><h2 class="mo-tile-h"><span class="mo-ic">' + K.icon('calendar') + '</span>План тижня</h2><ol>' +
        items.map(function (x) {
          return '<li class="' + (x.isNew ? 'is-new' : '') + '"><span class="mo-day"><b>' + (+x.d.slice(8)) + '</b>' + esc(weekday(x.d).slice(0, 3)) + '</span>' +
            '<span class="mo-plan-txt">' + esc(x.what) + (x.tag ? ' <span class="o-badge' + (x.isNew ? ' o-badge--ai' : x.tag === 'Дедлайн' ? ' o-badge--bad' : '') + '">' + esc(x.tag) + '</span>' : '') + '</span>' + avatar(x.who, true) + '</li>';
        }).join('') + '</ol>' +
        '<div class="o-actions"><button type="button" class="o-btn js-primary" id="ics">' + K.icon('download') + 'Завантажити в календар (.ics)</button></div></section>' +
        '<div class="mo-side">' + tasksColumn(true) +
          '<section class="mo-tg" aria-label="Сповіщення в Telegram"><p class="o-label">Сповіщення · Telegram ' + esc(GEN[S.task.who]) + '</p>' +
          '<div class="mo-tg-msg"><b>Обрій · робочий простір</b><p>' + esc(p.short) + ', Олена доручила вам задачу:<br><b>' + esc(S.task.title) + '</b></p><p>Дедлайн: ' + esc(F.dateLong(S.task.due)) + '.<br>Що врахувати — у картці задачі.</p>' +
          '<span class="mo-tg-btn">Відкрити задачу</span><span class="mo-tg-time">09:14 ✓✓</span></div></section>' +
        '</div>' +
      '</div>' +
      '<div class="o-actions"><button type="button" class="o-btn o-btn--ghost" id="again">Повернутися на дашборд</button></div>');
    $('#ics').addEventListener('click', downloadIcs);
    $('#again').addEventListener('click', function () { go('overview'); });
  }

  function downloadIcs() {
    var pad = function (n) { return ('0' + n).slice(-2); };
    var dt = function (d) { return d.replace(/-/g, ''); };
    var next = function (d) { var x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + 1); return x.getFullYear() + pad(x.getMonth() + 1) + pad(x.getDate()); };
    var escI = function (s) { return String(s).replace(/\\/g, '\\\\').replace(/[,;]/g, function (c) { return '\\' + c; }).replace(/\n/g, '\\n'); };
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Obrii demo//UK', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:' + escI('План тижня · Обрій (демо)')];
    plan().forEach(function (x, i) {
      lines.push('BEGIN:VEVENT', 'UID:obrii-demo-' + i + '-' + dt(x.d) + '@obrii.demo', 'DTSTAMP:20261211T091400Z',
        'DTSTART;VALUE=DATE:' + dt(x.d), 'DTEND;VALUE=DATE:' + next(x.d),
        'SUMMARY:' + escI(x.what + ' — ' + O.person(x.who).short),
        'DESCRIPTION:' + escI('Демо-документ · вигадані дані\n' + O.org.name), 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    D.download(new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' }), 'План_тижня_Обрій_ДЕМО.ics');
    D.toast('План тижня завантажено');
  }

  function render() {
    ({ overview: renderOverview, ask: renderAsk, task: renderTask, done: renderDone })[S.screen]();
    Stage.state(S.screen);
  }

  /* «Пройти з прикладом»: питання вже в полі, задача — з типовими значеннями; лишається тиснути кнопки */
  Stage.action('prefill', function () {
    S.q = Q_MAIN;
    S.task = JSON.parse(JSON.stringify(DEFAULT_TASK));
    save();
    /* без тосту: питання стоїть у полі, кнопка «Запитати» поруч і отримує фокус */
    if (S.screen !== 'overview') S.screen = 'overview';
    render();
    var b = $('#askForm .js-primary'); if (b) b.focus();
  });

  render();
})();
