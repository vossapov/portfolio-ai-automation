/* p-tasks — «Нотатки → задачі з датами».
   5 розкиданих нотаток (MARYNA.notes, різні джерела) → автоматичний розбір у задачі з датами й прив’язкою
   до клієнтів → перевірка конфлікту «чт 15:30» із календарем → рішення Марини → завантаження .ics. */
(function () {
  'use strict';

  var M = window.MARYNA, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = M.fmt;
  var store = D.store('pp-p-tasks');

  var STEPS = ['Нотатки', 'Розбір', 'План і конфлікт', 'Календар'];
  var SCREENS = ['notes', 'parse', 'plan', 'done'];

  var EXISTING_EVENT = {
    date: '2026-12-17',
    dayLabel: 'Чт, 17 груд.',
    start: '15:00',
    end: '16:00',
    title: 'Дзвінок із постачальником плитки (Петренки)'
  };

  function note(id) { return M.notes.find(function (item) { return item.id === id; }); }

  /* Детермінований розбір 5 нотаток із MARYNA.notes у структуровані задачі (понеділок = 14.12.2026) */
  var BASE_TASKS = [
    {
      id: 'n5',
      title: 'Надіслати КП з ціною й термінами (45 м²)',
      clientId: 'c4',
      clientName: M.client('c4').name,
      date: '2026-12-15',
      dayShort: 'Вт, 15 груд.',
      start: '12:00',
      end: '12:45',
      src: note('n5').src,
      noteText: note('n5').text,
      hint: 'Запит із пошти від 09:05 (рецепція й роздягальні)'
    },
    {
      id: 'n1',
      title: 'Перерахувати розкладку плитки у ванній на 60×60',
      clientId: 'c1',
      clientName: M.client('c1').name,
      date: '2026-12-16',
      dayShort: 'Ср, 16 груд.',
      start: '11:00',
      end: '12:30',
      src: note('n1').src,
      noteText: note('n1').text,
      hint: 'Креслення: Розкладка_ванна_60x120.pdf · лист Віри Петренко'
    },
    {
      id: 'n2',
      title: 'Презентація концепції · взяти зразки дерева',
      clientId: 'c2',
      clientName: M.client('c2').name,
      date: '2026-12-17',
      dayShort: 'Чт, 17 груд.',
      start: '15:30',
      end: '16:30',
      src: note('n2').src,
      noteText: note('n2').text,
      hint: 'У листі «Зерно» запропонували четвер після 15:00'
    },
    {
      id: 'n3',
      title: 'Виїзд на об’єкт: перевірити встановлену шафу',
      clientId: 'c3',
      clientName: M.client('c3').name,
      date: '2026-12-18',
      dayShort: 'Пт, 18 груд.',
      start: '10:00',
      end: '11:30',
      src: note('n3').src,
      noteText: note('n3').text,
      hint: 'Дитяча кімната · авторський нагляд (фото з листа о 09:20)'
    },
    {
      id: 'n4',
      title: 'Звірити строки сплати ЄСВ і ЄП у кабінеті ФОП',
      clientId: null,
      clientName: 'ФОП · податки',
      date: '2026-12-18',
      dayShort: 'Пт, 18 груд.',
      start: '14:00',
      end: '14:30',
      src: note('n4').src,
      noteText: note('n4').text,
      hint: 'На папірці дата під питанням. Звірити її з пам’яткою ФОП і листом Дії.'
    }
  ];

  function fresh() {
    return { i: 0, parsed: false, resolved: null, picked: { n5: true, n1: true, n2: true, n3: true, n4: true } };
  }
  var S = Object.assign(fresh(), store.get() || {});
  function save() { store.set(S); }
  var screen = document.getElementById('screen');

  function overlapsCalendar(task) {
    return task.date === EXISTING_EVENT.date && task.start < EXISTING_EVENT.end && EXISTING_EVENT.start < task.end;
  }

  function effectiveTasks() {
    return BASE_TASKS.map(function (t) {
      var copy = Object.assign({}, t);
      if (t.id === 'n2' && S.resolved === '1630') {
        copy.start = '16:30';
        copy.end = '17:30';
      }
      return copy;
    });
  }

  function selectedTasks() {
    return effectiveTasks().filter(function (t) { return S.picked[t.id] !== false; });
  }

  function go(i) {
    S.i = i;
    save();
    render();
    window.scrollTo(0, 0);
    var h = screen.querySelector('h1');
    if (h) h.focus({ preventScroll: true });
  }

  function render() {
    var name = SCREENS[S.i] || 'notes';
    screen.innerHTML = '<div id="ptSteps"></div><div id="ptView" class="pt-view"></div>';
    K.steps(document.getElementById('ptSteps'), STEPS, S.i);
    VIEWS[name](document.getElementById('ptView'));
    Stage.state(name);
  }

  var VIEWS = {
    notes: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">5 нотаток із різних джерел</h1>' +
        '<p class="o-lead">Помічник зібрав свіжі записи Марини з телефона, голосових, фото й пошти, щоб розкласти їх по днях тижня.</p>' +
        '<div class="pt-notes">' +
        M.notes.map(function (n) {
          return '<article class="pt-note">' +
            '<p class="pt-note-text">«' + esc(n.text) + '»</p>' +
            '<div class="pt-note-meta"><span class="o-badge">' + esc(n.src) + '</span></div>' +
            '</article>';
        }).join('') +
        '</div>' +
        '<div class="pt-cal-slot">' + K.icon('calendar') +
        '<span>У календарі вже заплановано: <b>' + esc(EXISTING_EVENT.dayLabel) + ', ' + esc(EXISTING_EVENT.start) + '–' + esc(EXISTING_EVENT.end) + '</b> — ' + esc(EXISTING_EVENT.title) + '</span></div>' +
        '<div class="o-actions"><button type="button" class="o-btn pt-next" data-go="1">' + K.icon('spark') + ' Розібрати в задачі</button></div>';
    },

    parse: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Розбираємо нотатки й звіряємо календар</h1>' +
        '<p class="o-lead">Визначаємо дату, клієнта та перевіряємо, чи вільний час у розкладі.</p>' +
        '<ul class="pt-parse">' +
        BASE_TASKS.map(function (t) {
          var conflict = overlapsCalendar(t);
          var cls = S.parsed ? (conflict ? 'is-warn' : 'is-done') : '';
          var stText = S.parsed ? (conflict ? 'конфлікт ' + t.start : t.dayShort) : 'чекає';
          return '<li data-task="' + t.id + '" class="' + cls + '">' +
            '<span class="pt-parse-ic" aria-hidden="true">' + K.icon(conflict ? 'alert' : 'check') + '</span>' +
            '<span class="pt-parse-main"><b>' + esc(t.clientName) + ' · ' + esc(t.title) + '</b><span>Джерело: ' + esc(t.src) + '</span></span>' +
            '<span class="pt-parse-st">' + esc(stText) + '</span></li>';
        }).join('') +
        '</ul>' +
        '<div class="pt-chat" id="ptParseChat"></div>' +
        '<div class="o-actions"><button type="button" class="o-btn pt-next" data-go="2"' + (S.parsed ? '' : ' disabled') + '>Перевірити й вирішити конфлікт ' + K.icon('arrow') + '</button></div>';

      if (S.parsed) showParseSummary(0);
      else animateParse(v);
    },

    plan: function (v) {
      var tasks = effectiveTasks();
      var selected = selectedTasks();
      var ready = selected.length > 0 && !selected.some(overlapsCalendar);
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Перевірка плану тижня</h1>' +
        '<p class="o-lead">' + (S.resolved === '1630' ? 'Новий час презентації звірено з календарем.' :
          'Перенесіть презентацію або зніміть позначку, щоб підготувати файл без цього запису.') + '</p>' +
        '<div class="pt-tasks">' +
        tasks.map(function (t) {
          var checked = S.picked[t.id] !== false;
          var isConf = overlapsCalendar(t);
          var isFix = t.id === 'n2' && S.resolved === '1630';
          return '<section class="pt-task' + (isConf ? ' is-conflict' : isFix ? ' is-fixed' : '') + '" data-card="' + t.id + '">' +
            '<div class="pt-task-top">' +
            '<label class="pt-check-wrap">' +
            '<input type="checkbox" data-pick="' + t.id + '"' + (checked ? ' checked' : '') + '>' +
            '<span class="pt-task-info">' +
            '<span class="pt-task-title">' + esc(t.title) + '</span>' +
            '<span class="pt-sub">' + esc(t.hint) + '</span>' +
            '<span class="pt-task-badges">' +
            '<span class="o-badge">' + esc(t.clientName) + '</span>' +
            '<span class="o-badge o-badge--ai">' + esc(t.src) + '</span>' +
            (isConf ? '<span class="o-badge o-badge--bad">' + K.icon('alert') + ' накладка з дзвінком 15:00–16:00</span>' : '') +
            (isFix ? '<span class="o-badge o-badge--ok">' + K.icon('check') + ' без накладок</span>' : '') +
            '</span></span></label>' +
            '<span class="pt-task-when" tabindex="-1">' + esc(t.dayShort) + ' · ' + esc(t.start) + '–' + esc(t.end) + '</span>' +
            '</div>' +
            (isConf ? (
              '<div class="pt-conflict-box">' +
              '<p class="pt-conflict-msg"><b>Конфлікт у календарі:</b> о 15:00–16:00 вже стоїть «' + esc(EXISTING_EVENT.title) + '». У листі «Зерно» написали «зручно в четвер після 15:00» — 16:30 підходить без перенесення дзвінка.</p>' +
              '<div class="pt-conflict-acts">' +
              '<button type="button" class="o-btn o-btn--sm" data-resolve="1630">' + K.icon('clock') + ' Перенести презентацію на 16:30</button>' +
              '</div></div>'
            ) : isFix ? (
              '<span class="pt-okline">' + K.icon('check') + ' 30 хв запасу після дзвінка.</span>'
            ) : '') +
            '</section>';
        }).join('') +
        '</div>' +
        '<div class="o-actions">' +
        '<button type="button" class="o-btn o-btn--sun pt-next" data-go="3"' + (ready ? '' : ' disabled') + '>' + K.icon('check') + ' Підтвердити план (' + selected.length + ')</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-go="0">Назад до нотаток</button>' +
        '</div>';
    },

    done: function (v) {
      var list = selectedTasks();
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">План тижня готовий для календаря</h1>' +
        '<p class="o-lead">У файлі буде ' + list.length + ' ' + F.plural(list.length, 'подія', 'події', 'подій') + ' з нагадуваннями за 30 хвилин.</p>' +
        '<div class="pt-paper" aria-label="Перегляд подій для експорту в календар">' +
        '<p class="pt-paper-mark">Демо-документ · вигадані дані</p>' +
        '<p class="pt-paper-t">План тижня · 15–18 грудня 2026</p>' +
        '<p class="pt-paper-s">' + esc(M.me.name) + ' · формат .ics</p>' +
        '<ul class="pt-timeline">' +
        list.map(function (t) {
          return '<li data-final-task="' + t.id + '"><b>' + esc(t.dayShort) + '<br>' + esc(t.start) + '–' + esc(t.end) + '</b><span>' + esc(t.clientName) + ' — ' + esc(t.title) + '</span></li>';
        }).join('') +
        '</ul>' +
        '</div>' +
        '<div class="o-actions">' +
        '<button type="button" class="o-btn o-btn--sun pt-next" data-ics>' + K.icon('download') + ' Завантажити календар (.ics)</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-go="2">Повернутися до плану</button>' +
        '</div>';
    }
  };

  function showParseSummary(thinkMs) {
    var box = document.getElementById('ptParseChat');
    if (!box) return;
    K.ask(box,
      '<p>Зібрав <b>5 задач</b> із ваших нотаток і прив’язав до клієнтів. Знайшов <b>1 конфлікт у четвер о 15:30</b> (презентація «Зерна» накладається на дзвінок постачальнику) і <b>1 неточну дату</b> у папірці з холодильника («19.01»).</p>',
      { think: thinkMs, source: 'Нотатки iPhone · Голосова · Фото · Пошта · Календар Марини' }
    ).then(function () {
      var btn = screen.querySelector('[data-go="2"]');
      if (btn) btn.disabled = false;
    });
  }

  function animateParse(v) {
    var items = v.querySelectorAll('.pt-parse li'), k = 0;
    (function step() {
      if (SCREENS[S.i] !== 'parse' || !v.isConnected) return;
      if (k > 0) {
        var prev = BASE_TASKS[k - 1];
        var conflict = overlapsCalendar(prev);
        items[k - 1].className = conflict ? 'is-warn' : 'is-done';
        items[k - 1].querySelector('.pt-parse-st').textContent = conflict ? 'конфлікт ' + prev.start : prev.dayShort;
      }
      if (k === items.length) {
        S.parsed = true;
        save();
        showParseSummary(650);
        return;
      }
      items[k].className = 'is-work';
      items[k].querySelector('.pt-parse-st').innerHTML = '<span class="o-typing" aria-label="розбирається"><i></i><i></i><i></i></span>';
      k++;
      K.wait(360).then(step);
    })();
  }

  /* ───────────── генерація .ics (RFC 5545) ───────────── */
  function icsEsc(s) {
    return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  }
  function icsDt(date, hm) {
    // Усі події цього сценарію припадають на грудень, коли Україна (Europe/Kyiv) має зміщення UTC+02:00.
    return new Date(date + 'T' + hm + ':00+02:00').toISOString().replace(/[-:]/g, '').replace('.000Z', 'Z');
  }
  function foldLine(line) {
    var encoder = new TextEncoder();
    var folded = '';
    var bytes = 0;
    for (var char of line) {
      var size = encoder.encode(char).length;
      if (bytes + size > 75) {
        folded += '\r\n ';
        bytes = 1;
      }
      folded += char;
      bytes += size;
    }
    return folded;
  }
  function buildIcs() {
    var list = selectedTasks();
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//sab-ai.com.ua//Demo Personal Tasks//UK',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:Задачі Марини (ДЕМО)',
      'X-WR-TIMEZONE:Europe/Kyiv'
    ];
    list.forEach(function (t) {
      var desc = 'Клієнт: ' + t.clientName + '\nДжерело: ' + t.src + '\nНотатка: ' + t.noteText + '\n' + t.hint + '\n\nДемо-документ · вигадані дані';
      lines.push(
        'BEGIN:VEVENT',
        'UID:pp-tasks-' + t.id + '-20261214@koval.demo',
        'DTSTAMP:20261214T073000Z',
        'DTSTART:' + icsDt(t.date, t.start),
        'DTEND:' + icsDt(t.date, t.end),
        'SUMMARY:' + icsEsc(t.clientName + ': ' + t.title),
        'DESCRIPTION:' + icsEsc(desc),
        'BEGIN:VALARM',
        'TRIGGER:-PT30M',
        'ACTION:DISPLAY',
        'DESCRIPTION:' + icsEsc('Через 30 хв: ' + t.title),
        'END:VALARM',
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR');
    return new Blob([lines.map(foldLine).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
  }

  /* ───────────── події ───────────── */
  screen.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.hasAttribute('data-go')) { go(+b.getAttribute('data-go')); return; }
    if (b.hasAttribute('data-resolve')) {
      S.resolved = b.getAttribute('data-resolve');
      save();
      render();
      screen.querySelector('[data-card="n2"] .pt-task-when').focus({ preventScroll: true });
      return;
    }
    if (b.hasAttribute('data-ics')) {
      D.download(buildIcs(), 'Задачі_Марина_Коваль_15-18_грудня_ДЕМО.ics');
      if (!document.body.classList.contains('ot-on')) D.toast('Файл календаря завантажено');
    }
  });

  screen.addEventListener('change', function (e) {
    var inp = e.target;
    if (inp && inp.hasAttribute('data-pick')) {
      var id = inp.getAttribute('data-pick');
      S.picked[id] = inp.checked;
      save();
      render();
      screen.querySelector('[data-pick="' + id + '"]').focus({ preventScroll: true });
    }
  });

  Stage.action('prefill', function () {
    S.parsed = true;
    S.resolved = '1630';
    save();
    go(2);
    D.toast('Показано готовий план із вирішеним конфліктом');
  });

  render();
})();
