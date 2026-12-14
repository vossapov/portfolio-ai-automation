/* Демо gr-pipeline: «Воронка й дедлайни конкурсів» для ГО «Обрій громади».
   Ванільний JS, без мережі. Підтримує drag-and-drop і кнопки переносу. */
(function () {
  'use strict';

  var O = window.OBRIY;
  var K = window.OKit;
  var D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var store = D.store('obr-gr-pipeline');
  var esc = D.esc;
  var root = document.getElementById('screen');

  var STEP_NAMES = ['Воронка конкурсів', 'Відповідальний і нагадування', 'Календар і Telegram'];

  var STAGES = [
    { id: 'found', title: 'Знайдено', next: 'prep', nextLabel: 'Взяти в роботу →' },
    { id: 'prep', title: 'Готуємо', next: 'submitted', nextLabel: 'Подано →' },
    { id: 'submitted', title: 'Подано', next: 'result', nextLabel: 'Результат →' },
    { id: 'result', title: 'Результат', next: null, nextLabel: '' }
  ];

  var MONTHS_SHORT = ['січ', 'лют', 'бер', 'кві', 'тра', 'чер', 'лип', 'сер', 'вер', 'жов', 'лис', 'гру'];
  var VOCATIVE = { olena: 'Олено', andrii: 'Андрію', iryna: 'Ірино', marta: 'Марто', bohdan: 'Богдане' };

  var REMINDER_TEMPLATES = [
    { offset: 7, label: 'За 7 днів', task: 'Перевірити готовність чернетки заявки, бюджету та листів партнерів' },
    { offset: 3, label: 'За 3 дні', task: 'Провести фінальну вичитку, підписати листи та звірити вимоги донора' },
    { offset: 1, label: 'За 1 день', task: 'Подати заявку на портал донора до 18:00 (останній запасний день)' }
  ];

  function shiftDate(iso, deltaDays) {
    var p = iso.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2] + deltaDays);
    var mm = ('0' + (d.getMonth() + 1)).slice(-2);
    var dd = ('0' + d.getDate()).slice(-2);
    return d.getFullYear() + '-' + mm + '-' + dd;
  }

  function callById(id) {
    for (var i = 0; i < O.calls.length; i++) if (O.calls[i].id === id) return O.calls[i];
    return null;
  }

  function defaultItems() {
    var g1 = callById('g1');
    var g2 = callById('g2');
    var g3 = callById('g3');
    var g6 = callById('g6');
    return [
      { id: 'g1', title: g1.title, donor: g1.donor, amount: g1.amount, deadline: g1.deadline, stage: 'found', owner: null, reminders: [7, 3, 1] },
      { id: 'g3', title: g3.title, donor: g3.donor, amount: g3.amount, deadline: g3.deadline, stage: 'found', owner: null, reminders: [7, 3, 1] },
      { id: 'g2', title: g2.title, donor: g2.donor, amount: g2.amount, deadline: g2.deadline, stage: 'prep', owner: 'iryna', reminders: [7, 3, 1] },
      { id: 'g6', title: g6.title, donor: g6.donor, amount: g6.amount, deadline: g6.deadline, stage: 'submitted', owner: 'olena', reminders: [] },
      { id: 'pg114', title: O.grant.title, donor: O.donor.name, amount: O.fmt.money(O.grant.amount), deadline: O.grant.end, stage: 'result', owner: 'andrii', resultText: 'Грант отримано ✓', reminders: [] }
    ];
  }

  function defaultState() {
    return {
      screen: 'board',
      items: defaultItems(),
      pendingId: null,
      pendingOwner: 'olena',
      pendingOffsets: [7, 3, 1],
      lastScheduledId: null,
      selectedReminderKey: null,
      ackedReminders: {},
      focusId: 'g1'
    };
  }

  var state = defaultState();

  function load() {
    var saved = store.get();
    if (!saved || typeof saved !== 'object') return;
    var def = defaultState();
    Object.keys(def).forEach(function (k) {
      if (saved[k] !== undefined) state[k] = saved[k];
    });
    if (!Array.isArray(state.items) || !state.items.length) state.items = def.items;
    if (!state.ackedReminders || typeof state.ackedReminders !== 'object') state.ackedReminders = {};
  }

  function save() {
    store.set(state);
  }

  function itemById(id) {
    for (var i = 0; i < state.items.length; i++) if (state.items[i].id === id) return state.items[i];
    return null;
  }

  function setScreen(name) {
    var t = document.querySelector('.d-toast.visible');
    if (t) t.classList.remove('visible');
    state.screen = name;
    save();
    render();
    Stage.state(name);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderSteps(idx) {
    var nav = document.createElement('nav');
    K.steps(nav, STEP_NAMES, idx);
    root.appendChild(nav);
  }

  function daysText(iso) {
    var d = O.fmt.daysFromToday(iso);
    if (d < 0) return 'Завершено';
    if (d === 0) return 'Сьогодні';
    return 'Через ' + d + ' ' + O.fmt.plural(d, 'день', 'дні', 'днів');
  }

  function openAssign(id) {
    var item = itemById(id);
    if (!item) return;
    state.pendingId = id;
    state.pendingOwner = item.owner || 'olena';
    state.pendingOffsets = item.reminders && item.reminders.length ? item.reminders.slice() : [7, 3, 1];
    setScreen('assign');
  }

  function moveCardTo(id, targetStage) {
    var item = itemById(id);
    if (!item || item.stage === targetStage) return;
    if (targetStage === 'prep') {
      openAssign(id);
      return;
    }
    item.stage = targetStage;
    if (targetStage === 'result' && !item.resultText) {
      item.resultText = 'Очікуємо протокол комісії';
    }
    save();
    render();
    var st = STAGES.filter(function (s) { return s.id === targetStage; })[0];
    D.toast('«' + item.title + '» → ' + (st ? st.title : targetStage));
  }

  function buildAllReminders() {
    var list = [];
    state.items.forEach(function (item) {
      if (item.stage !== 'prep') return;
      var offsets = item.reminders && item.reminders.length ? item.reminders : [7, 3, 1];
      var person = O.person(item.owner || 'olena');
      offsets.forEach(function (off) {
        var tpl = REMINDER_TEMPLATES.filter(function (t) { return t.offset === off; })[0];
        if (!tpl) return;
        var dt = shiftDate(item.deadline, -off);
        list.push({
          key: item.id + ':' + off,
          item: item,
          owner: person,
          offset: off,
          offsetLabel: tpl.label,
          task: tpl.task,
          date: dt
        });
      });
    });
    list.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      return b.offset - a.offset;
    });
    return list;
  }

  /* ───── ЕКРАН 1: КАНБАН-ВОРОНКА ───── */
  function renderBoard() {
    renderSteps(0);

    var prepItems = state.items.filter(function (x) { return x.stage === 'prep'; });
    var allRem = buildAllReminders();

    var head = document.createElement('div');
    head.className = 'gp-head';
    head.innerHTML =
      '<h1 class="o-h1">Воронка грантових конкурсів</h1>' +
      '<p class="o-lead">Перетягніть картку в «Готуємо» або натисніть «Взяти в роботу», щоб призначити відповідального й увімкнути нагадування.</p>';
    root.appendChild(head);

    var bar = document.createElement('div');
    bar.className = 'gp-bar';
    bar.innerHTML =
      '<span>Сьогодні: <b>' + esc(O.fmt.dateLong(O.today)) + '</b> · У роботі: <b>' + prepItems.length + '</b> · Заплановано нагадувань: <b>' + allRem.length + '</b></span>' +
      (allRem.length ? '<button type="button" class="o-btn o-btn--ghost o-btn--sm" id="btnOpenCal">' + K.icon('calendar') + '<span>Календар (' + allRem.length + ')</span></button>' : '');
    root.appendChild(bar);

    var board = document.createElement('div');
    board.className = 'gp-board';

    var dragId = null;

    STAGES.forEach(function (st) {
      var colItems = state.items.filter(function (x) { return x.stage === st.id; });
      var col = document.createElement('section');
      col.className = 'gp-col';
      col.setAttribute('data-stage', st.id);
      col.setAttribute('aria-label', 'Колонка ' + st.title);

      col.innerHTML =
        '<div class="gp-col-head">' +
          '<h2 class="gp-col-title">' + esc(st.title) + '</h2>' +
          '<span class="gp-col-cnt">' + colItems.length + '</span>' +
        '</div>' +
        '<div class="gp-col-list"></div>';

      var listEl = col.querySelector('.gp-col-list');
      if (!colItems.length) {
        listEl.innerHTML = '<div class="gp-empty">Перетягніть картку сюди</div>';
      } else {
        colItems.forEach(function (item) {
          var p = item.owner ? O.person(item.owner) : null;
          var dLeft = O.fmt.daysFromToday(item.deadline);
          var badgeCls = st.id === 'result' ? 'o-badge--ok' : dLeft <= 14 ? 'o-badge--warn' : '';
          var badgeText = st.id === 'result'
            ? (item.resultText || 'Завершено')
            : (st.id === 'submitted' ? 'Рішення до ' + O.fmt.dateNum(item.deadline) : daysText(item.deadline) + ' · ' + O.fmt.dateNum(item.deadline));

          var card = document.createElement('article');
          card.className = 'gp-card' + (state.focusId === item.id && st.id === 'found' ? ' is-focus' : '');
          card.draggable = true;
          card.setAttribute('data-card-id', item.id);

          var ownerHtml = p
            ? '<div class="gp-owner"><span class="o-avatar o-avatar--sm" style="background:' + esc(p.color) + '">' + esc(p.initials) + '</span><span>' + esc(p.name) + '</span></div>'
            : '<div class="gp-owner gp-owner--none">Відповідального ще не обрано</div>';

          var actHtml = '';
          if (st.next) {
            var isPrimaryMove = st.id === 'found' && item.id === 'g1';
            actHtml += '<button type="button" class="o-btn ' + (isPrimaryMove ? '' : 'o-btn--ghost') + ' gp-move-btn" data-move-next="' + esc(item.id) + '">' + esc(st.nextLabel) + '</button>';
          }
          if (st.id === 'prep') {
            actHtml += '<button type="button" class="o-btn o-btn--ghost gp-move-btn" data-edit-rem="' + esc(item.id) + '">Нагадування (' + (item.reminders ? item.reminders.length : 3) + ')</button>';
          }

          card.innerHTML =
            '<span class="o-badge ' + badgeCls + '">' + esc(badgeText) + '</span>' +
            '<div class="gp-card-title">' + esc(item.title) + '</div>' +
            '<div class="gp-card-donor">' + esc(item.donor) + '</div>' +
            '<div class="gp-card-amount">' + esc(item.amount) + '</div>' +
            ownerHtml +
            (actHtml ? '<div class="gp-card-actions">' + actHtml + '</div>' : '');

          card.addEventListener('dragstart', function (e) {
            dragId = item.id;
            card.classList.add('is-dragging');
            try { e.dataTransfer.setData('text/plain', item.id); } catch (err) { /* ignore */ }
          });
          card.addEventListener('dragend', function () {
            dragId = null;
            card.classList.remove('is-dragging');
            board.querySelectorAll('.gp-col.is-over').forEach(function (c) { c.classList.remove('is-over'); });
          });

          listEl.appendChild(card);
        });
      }

      col.addEventListener('dragover', function (e) {
        e.preventDefault();
        col.classList.add('is-over');
      });
      col.addEventListener('dragleave', function (e) {
        if (!col.contains(e.relatedTarget)) col.classList.remove('is-over');
      });
      col.addEventListener('drop', function (e) {
        e.preventDefault();
        col.classList.remove('is-over');
        var id = dragId;
        if (!id) {
          try { id = e.dataTransfer.getData('text/plain'); } catch (err) { /* ignore */ }
        }
        if (id) moveCardTo(id, st.id);
      });

      board.appendChild(col);
    });

    root.appendChild(board);

    board.querySelectorAll('[data-move-next]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-move-next');
        var item = itemById(id);
        if (!item) return;
        var st = STAGES.filter(function (s) { return s.id === item.stage; })[0];
        if (st && st.next) moveCardTo(id, st.next);
      });
    });

    board.querySelectorAll('[data-edit-rem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openAssign(btn.getAttribute('data-edit-rem'));
      });
    });

    var openCalBtn = bar.querySelector('#btnOpenCal');
    if (openCalBtn) {
      openCalBtn.addEventListener('click', function () {
        setScreen('calendar');
      });
    }
  }

  /* ───── ЕКРАН 2: ХТО ВІДПОВІДАЛЬНИЙ І ГРАФІК НАГАДУВАНЬ ───── */
  function renderAssign() {
    renderSteps(1);
    var item = itemById(state.pendingId) || state.items[0];
    if (!item) { setScreen('board'); return; }

    var head = document.createElement('div');
    head.className = 'gp-head';
    head.innerHTML =
      '<h1 class="o-h1">Перенесення в «Готуємо»: відповідальний і нагадування</h1>' +
      '<p class="o-lead">Оберіть відповідального за заявку — помічник уже підставив Олену й розрахував нагадування від дедлайну.</p>';
    root.appendChild(head);

    var target = document.createElement('div');
    target.className = 'gp-target-card';
    target.innerHTML =
      '<span class="o-label">Конкурс переходить у «Готуємо»</span>' +
      '<h2>' + esc(item.title) + '</h2>' +
      '<div class="gp-target-meta">' +
        '<span>Донор: <b>' + esc(item.donor) + '</b></span>' +
        '<span>Сума: <b>' + esc(item.amount) + '</b></span>' +
        '<span>Дедлайн: <b>' + esc(O.fmt.dateNum(item.deadline)) + ' (' + esc(daysText(item.deadline).toLowerCase()) + ')</b></span>' +
      '</div>';
    root.appendChild(target);

    var aiBox = document.createElement('div');
    aiBox.className = 'gp-ai-box';
    root.appendChild(aiBox);

    K.ask(
      aiBox,
      '<p>Пропоную призначити відповідальною <b>Олену Мирошник</b>: Ірина зараз закриває квартальний звіт за III квартал до 15 грудня, а Андрій веде хакатон 13 грудня. Нагадування розставлено за 7, 3 і 1 день до дедлайну ' + esc(O.fmt.dateNum(item.deadline)) + '.</p>',
      { think: 650, source: 'Календар ГО «Обрій громади» · завантаження команди' }
    );

    /* Вибір відповідального */
    var staffCard = document.createElement('section');
    staffCard.className = 'o-card';
    var staffHtml = O.staff.map(function (p) {
      var on = state.pendingOwner === p.id;
      return (
        '<button type="button" class="gp-person' + (on ? ' is-on' : '') + '" data-owner="' + esc(p.id) + '" aria-pressed="' + on + '">' +
          '<span class="o-avatar" style="background:' + esc(p.color) + '">' + esc(p.initials) + '</span>' +
          '<span class="gp-person-info"><b>' + esc(p.name) + '</b><span>' + esc(p.role) + '</span></span>' +
        '</button>'
      );
    }).join('');
    staffCard.innerHTML =
      '<h2 class="o-h2" style="margin-bottom:10px">Хто відповідальний?</h2>' +
      '<div class="gp-staff-grid" role="group" aria-label="Вибір відповідального">' + staffHtml + '</div>';
    root.appendChild(staffCard);

    /* Графік нагадувань */
    var remCard = document.createElement('section');
    remCard.className = 'o-card';
    var remHtml = REMINDER_TEMPLATES.map(function (tpl) {
      var checked = state.pendingOffsets.indexOf(tpl.offset) > -1;
      var remDate = shiftDate(item.deadline, -tpl.offset);
      return (
        '<label class="gp-rem-opt">' +
          '<input type="checkbox" data-rem-off="' + tpl.offset + '"' + (checked ? ' checked' : '') + '>' +
          '<span class="gp-rem-body">' +
            '<span class="gp-rem-top">' +
              '<b>' + esc(O.fmt.date(remDate)) + ' (' + esc(O.fmt.dateNum(remDate)) + ', 09:00)</b>' +
              '<span class="o-badge ' + (tpl.offset === 1 ? 'o-badge--warn' : '') + '">' + esc(tpl.label) + '</span>' +
            '</span>' +
            '<span>' + esc(tpl.task) + '</span>' +
          '</span>' +
        '</label>'
      );
    }).join('');
    remCard.innerHTML =
      '<h2 class="o-h2" style="margin-bottom:10px">Автоматичний графік нагадувань у Telegram</h2>' +
      '<div class="gp-rem-list">' + remHtml + '</div>';
    root.appendChild(remCard);

    var actions = document.createElement('div');
    actions.className = 'o-actions';
    actions.innerHTML =
      '<button type="button" class="o-btn" id="btnConfirmPrep">' + K.icon('check') + '<span>Затвердити і створити нагадування</span></button>' +
      '<button type="button" class="o-btn o-btn--ghost" id="btnCancelPrep">' + K.icon('back') + '<span>Назад до воронки</span></button>';
    root.appendChild(actions);

    staffCard.querySelectorAll('[data-owner]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.pendingOwner = btn.getAttribute('data-owner');
        staffCard.querySelectorAll('[data-owner]').forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', String(on));
        });
        save();
      });
    });

    remCard.querySelectorAll('[data-rem-off]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var offs = [];
        remCard.querySelectorAll('[data-rem-off]:checked').forEach(function (c) {
          offs.push(Number(c.getAttribute('data-rem-off')));
        });
        if (!offs.length) {
          cb.checked = true;
          D.toast('Залиште хоча б одне нагадування до дедлайну', { error: true });
          return;
        }
        state.pendingOffsets = offs;
        save();
      });
    });

    actions.querySelector('#btnConfirmPrep').addEventListener('click', function () {
      item.stage = 'prep';
      item.owner = state.pendingOwner || 'olena';
      item.reminders = state.pendingOffsets.slice();
      state.lastScheduledId = item.id;
      state.selectedReminderKey = item.id + ':' + Math.max.apply(null, item.reminders);
      state.focusId = null;
      setScreen('calendar');
      D.toast('Нагадування заплановано в календарі та Telegram');
    });

    actions.querySelector('#btnCancelPrep').addEventListener('click', function () {
      setScreen('board');
    });
  }

  /* ───── ЕКРАН 3: КАЛЕНДАР НАГАДУВАНЬ + TELEGRAM-ПРЕВ'Ю + ОНОВЛЕНА ВОРОНКА ───── */
  function buildIcs(reminders) {
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//GO Obrii Hromady//Grants Pipeline Demo//UK',
      'CALSCALE:GREGORIAN',
      'X-WR-CALNAME:Дедлайни конкурсів · ГО Обрій громади (ДЕМО)'
    ];
    reminders.forEach(function (r) {
      var ymd = r.date.replace(/-/g, '');
      lines.push('BEGIN:VEVENT');
      lines.push('UID:obrii-' + r.item.id + '-' + r.offset + '@obrii.demo');
      lines.push('DTSTAMP:20261211T090000Z');
      lines.push('DTSTART:' + ymd + 'T090000');
      lines.push('DTEND:' + ymd + 'T093000');
      lines.push('SUMMARY:' + r.offsetLabel + ' до дедлайну: ' + r.item.title);
      lines.push('DESCRIPTION:Демо-документ · вигадані дані. ' + r.task + '. Відповідальна особа: ' + (r.owner ? r.owner.name : '') + '. Дедлайн: ' + O.fmt.dateNum(r.item.deadline) + '.');
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  function renderCalendar() {
    renderSteps(2);
    var reminders = buildAllReminders();
    if (!reminders.length) {
      setScreen('board');
      return;
    }

    var active = reminders.filter(function (r) { return r.key === state.selectedReminderKey; })[0] || reminders[0];
    state.selectedReminderKey = active.key;

    var head = document.createElement('div');
    head.className = 'gp-head';
    head.innerHTML =
      '<h1 class="o-h1">Календар нагадувань і оновлена воронка</h1>' +
      '<p class="o-lead">Усі нагадування по конкурсах у роботі зібрані в один графік. Натисніть будь-який пункт, щоб переглянути повідомлення в Telegram.</p>';
    root.appendChild(head);

    var lastItem = state.lastScheduledId ? itemById(state.lastScheduledId) : null;
    if (lastItem) {
      var owner = O.person(lastItem.owner || 'olena');
      var banner = document.createElement('div');
      banner.className = 'gp-done-banner';
      banner.setAttribute('role', 'status');
      banner.innerHTML = K.icon('check') + '<span>«' + esc(lastItem.title) + '» у «Готуємо» · відповідальна: ' + esc(owner ? owner.name : '') + ' · ' + lastItem.reminders.length + ' нагадування активні</span>';
      root.appendChild(banner);
    }

    var grid = document.createElement('div');
    grid.className = 'gp-cal-grid';

    /* Ліворуч: список нагадувань */
    var calCol = document.createElement('section');
    calCol.className = 'o-card';
    var itemsHtml = reminders.map(function (r) {
      var p = r.date.split('-');
      var day = Number(p[2]);
      var mon = MONTHS_SHORT[Number(p[1]) - 1];
      var isOn = r.key === active.key;
      var ack = !!state.ackedReminders[r.key];
      return (
        '<button type="button" class="gp-ev' + (isOn ? ' is-active' : '') + '" data-rem-key="' + esc(r.key) + '" aria-pressed="' + isOn + '">' +
          '<span class="gp-ev-date"><b>' + day + '</b><span>' + esc(mon) + '</span></span>' +
          '<span class="gp-ev-body">' +
            '<span class="gp-ev-top">' +
              '<span class="o-badge ' + (r.offset === 1 ? 'o-badge--warn' : '') + '">' + esc(r.offsetLabel) + '</span>' +
              (ack ? '<span class="o-badge o-badge--ok">✓ Підтверджено</span>' : '') +
            '</span>' +
            '<span class="gp-ev-title">' + esc(r.item.title) + '</span>' +
            '<span class="gp-ev-text">' + esc(r.task) + ' · ' + esc(r.owner ? r.owner.short : '') + '</span>' +
          '</span>' +
        '</button>'
      );
    }).join('');
    calCol.innerHTML =
      '<h2 class="o-h2" style="margin-bottom:10px">Календар нагадувань (' + reminders.length + ')</h2>' +
      '<div class="gp-timeline">' + itemsHtml + '</div>';

    /* Праворуч: прев'ю Telegram */
    var acked = !!state.ackedReminders[active.key];
    var tgCol = document.createElement('div');
    tgCol.className = 'gp-tg';
    tgCol.innerHTML =
      '<div class="gp-tg-head">' +
        '<span class="gp-tg-ava" aria-hidden="true">О</span>' +
        '<div class="gp-tg-meta"><b>Обрій · Нагадування дедлайнів</b><span>прев’ю повідомлення в Telegram</span></div>' +
      '</div>' +
      '<div class="gp-tg-body">' +
        '<span class="gp-tg-date">' + esc(O.fmt.date(active.date)) + ' · 09:00</span>' +
        '<div class="gp-tg-msg">' +
          '<div class="gp-tg-title">' + esc(active.offsetLabel) + ' до дедлайну конкурсу</div>' +
          '<div>Доброго ранку, ' + esc(active.owner ? (VOCATIVE[active.owner.id] || active.owner.short) : 'колего') + '! Нагадую про заявку <b>«' + esc(active.item.title) + '»</b> (' + esc(active.item.donor) + ').</div>' +
          '<div><b>Що зробити сьогодні:</b> ' + esc(active.task) + '.</div>' +
          '<div><b>Дедлайн подачі:</b> ' + esc(O.fmt.dateNum(active.item.deadline)) + ' · бюджет ' + esc(active.item.amount) + '.</div>' +
          '<span class="gp-tg-time">09:00 · ✓✓</span>' +
        '</div>' +
        '<div class="gp-tg-kbd">' +
          '<button type="button" class="gp-tg-btn' + (acked ? ' is-done' : '') + '" id="btnAckTg">' + (acked ? '✓ Прийнято в роботу' : '✓ Прийняти в роботу') + '</button>' +
          '<button type="button" class="gp-tg-btn" id="btnSnoozeTg">Нагадати о 15:00</button>' +
        '</div>' +
      '</div>';

    grid.appendChild(calCol);
    grid.appendChild(tgCol);
    root.appendChild(grid);

    /* Зведення оновленої воронки */
    var sumWrap = document.createElement('section');
    sumWrap.className = 'o-card o-card--flat';
    var stripHtml = STAGES.map(function (st) {
      var list = state.items.filter(function (x) { return x.stage === st.id; });
      var names = list.map(function (x) { return x.title; }).join(' · ') || 'Порожньо';
      return (
        '<div class="gp-sum-box' + (st.id === 'prep' ? ' is-hi' : '') + '">' +
          '<span>' + esc(st.title) + '</span>' +
          '<b>' + list.length + '</b>' +
          '<small>' + esc(names) + '</small>' +
        '</div>'
      );
    }).join('');
    sumWrap.innerHTML =
      '<div class="o-label" style="margin-bottom:8px">Оновлена воронка конкурсів</div>' +
      '<div class="gp-summary-strip">' + stripHtml + '</div>';
    root.appendChild(sumWrap);

    var actions = document.createElement('div');
    actions.className = 'o-actions';
    actions.innerHTML =
      '<button type="button" class="o-btn" id="btnDownloadIcs">' + K.icon('download') + '<span>Завантажити календар (.ics)</span></button>' +
      '<button type="button" class="o-btn o-btn--ghost" id="btnBackBoard">' + K.icon('back') + '<span>Повернутись до воронки</span></button>' +
      '<span class="o-demo-mark">Демо-документ · вигадані дані</span>';
    root.appendChild(actions);

    calCol.querySelectorAll('[data-rem-key]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.selectedReminderKey = btn.getAttribute('data-rem-key');
        save();
        render();
      });
    });

    tgCol.querySelector('#btnAckTg').addEventListener('click', function () {
      state.ackedReminders[active.key] = !state.ackedReminders[active.key];
      save();
      render();
      D.toast(state.ackedReminders[active.key] ? 'Нагадування позначено як прийняте' : 'Позначку знято');
    });

    tgCol.querySelector('#btnSnoozeTg').addEventListener('click', function () {
      D.toast('У робочому боті нагадування повториться о 15:00');
    });

    actions.querySelector('#btnDownloadIcs').addEventListener('click', function () {
      var ics = buildIcs(reminders);
      var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      D.download(blob, 'Нагадування_дедлайнів_Обрій_ДЕМО.ics');
      D.toast('Календар нагадувань (.ics) завантажено');
    });

    actions.querySelector('#btnBackBoard').addEventListener('click', function () {
      setScreen('board');
    });
  }

  function render() {
    root.innerHTML = '';
    if (state.screen === 'assign') renderAssign();
    else if (state.screen === 'calendar') renderCalendar();
    else renderBoard();
  }

  Stage.action('prefill', function () {
    state = defaultState();
    state.focusId = 'g1';
    save();
    render();
    D.toast('Підсвічено «Освітні ініціативи громад 2027» — натисніть «Взяти в роботу →»');
    var btn = root.querySelector('[data-move-next="g1"]');
    if (btn) btn.focus();
  });

  load();
  render();
  Stage.state(state.screen);
})();
