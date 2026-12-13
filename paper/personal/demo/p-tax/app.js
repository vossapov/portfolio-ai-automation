(function () {
  'use strict';

  const M = window.MARYNA;
  const K = window.OKit;
  const D = window.NGODemo;
  const Stage = window.NGOStage;
  const store = D.store('pp-p-tax');
  const screen = document.querySelector('#screen');
  const mail = M.inbox.find(item => item.id === 'm7');
  const note = M.notes.find(item => item.id === 'n4');
  const taxes = M.taxes.slice().sort((a, b) => a.due.localeCompare(b.due));
  const contribution = taxes.find(item => item.id === 't1');
  const singleTax = taxes.find(item => item.id === 't3');
  const reminderDays = [7, 1];
  const mark = 'Демо-документ · вигадані дані';
  const reference = 'Демонстраційна пам’ятка ФОП';
  const source = 'Лист Дії · нотатка Марини · ' + reference;
  const state = Object.assign({ page: 'sources', reminders: false }, store.get());
  const pages = ['sources', 'check', 'calendar', 'done'];
  const steps = ['Джерела', 'Звірка дат', 'Календар', 'Файл'];

  function heading(title) {
    return '<h1 class="o-h1" tabindex="-1">' + title + '</h1>';
  }

  function actions(primary, secondary = '') {
    return '<div class="o-actions">' + primary + secondary + '</div>';
  }

  function referenceCard(title, body, icon) {
    return '<article class="o-card tx-reference"><span class="tx-icon">' + K.icon(icon) + '</span>' +
      '<div><h2>' + title + '</h2><p>' + body + '</p></div></article>';
  }

  function dateShort(item) {
    return M.fmt.dateNum(item.due).slice(0, 5);
  }

  function calendarList(compact) {
    return '<ul class="tx-calendar">' + taxes.map(item => {
      const amount = item.amount === null ? '' : '<strong>' + M.fmt.money(item.amount) + '</strong>';
      const detail = compact ? '' : '<p class="tx-muted">' + D.esc(item.note) + '</p>';
      return '<li class="tx-event"><time datetime="' + item.due + '"><b>' + dateShort(item) + '</b>' +
        '<span>' + item.due.slice(0, 4) + '</span></time><div><h2>' + D.esc(item.title) +
        '</h2>' + detail + '</div>' + amount + '</li>';
    }).join('') + '</ul>';
  }

  function reminderContent() {
    if (!state.reminders) {
      return '<button type="button" class="o-btn o-btn--sm tx-next" data-tax-add-reminders>' +
        K.icon('clock') + ' Додати нагадування</button>';
    }
    return K.icon('check') + '<span>Нагадування до кожної події</span><b>За 7 днів</b><b>За 1 день</b>';
  }

  const views = {
    sources(view) {
      view.innerHTML = heading('Які дати занести в календар?') +
        '<p class="o-lead">Марина готує календар ФОП на січень–березень 2027 року.</p>' +
        '<div class="tx-references" data-tax-sources>' +
        referenceCard('Лист Дії', D.esc(mail.text), 'doc') +
        referenceCard('Нотатка Марини', '«' + D.esc(note.text) + '»', 'camera') +
        referenceCard(reference, 'У сценарії ЄСВ за IV квартал сплачується до ' + M.fmt.date(contribution.due) +
          ', річна звітність подається до ' + M.fmt.date(taxes.find(item => item.id === 't2').due) + '.', 'calendar') +
        '</div>' +
        actions('<button type="button" class="o-btn tx-next" data-tax-go="check">' + K.icon('spark') + ' Звірити джерела</button>');
    },

    check(view) {
      view.innerHTML = heading('У нотатці збилася дата') +
        '<div id="tx-analysis" class="tx-chat"></div>' +
        '<div class="tx-correction" data-tax-correction hidden>' +
        '<div class="o-card tx-change"><span>ЄСВ за IV квартал</span><p><del>19.01</del> ' +
        K.icon('arrow') + ' <strong>' + dateShort(contribution) + '</strong></p></div>' +
        '<div class="o-card tx-change"><span>Єдиний податок за IV квартал</span><p><strong>' +
        dateShort(singleTax) + '</strong> <span class="tx-muted">за листом Дії</span></p></div></div>' +
        actions('<button type="button" class="o-btn tx-next" data-tax-go="calendar" disabled>' + K.icon('check') +
          ' Прийняти виправлення</button>', back('sources', 'Повернутися до джерел'));

      K.ask(view.querySelector('#tx-analysis'), '<p>У нотатці одна дата для двох сплат. За пам’яткою ЄСВ потрібно ' +
        'сплатити до <b>' + M.fmt.date(contribution.due) + '</b>. Лист Дії підтверджує строк для єдиного податку — ' +
        '<b>' + M.fmt.date(singleTax.due) + '</b>.</p>', { think: 900, source }).then(function () {
        if (!view.isConnected) return;
        view.querySelector('[data-tax-correction]').hidden = false;
        view.querySelector('[data-tax-go="calendar"]').disabled = false;
      });
    },

    calendar(view) {
      view.innerHTML = heading('Податкові дати на початок 2027 року') +
        '<p class="o-lead">Дві сплати та два записи для річної звітності.</p>' +
        '<div class="tx-reminders" data-tax-reminders aria-live="polite" tabindex="-1">' + reminderContent() + '</div>' +
        calendarList(false) +
        actions('<button type="button" class="o-btn o-btn--sun tx-next" data-tax-go="done"' +
          (state.reminders ? '' : ' disabled') + '>' + K.icon('check') +
          ' Затвердити календар</button>', back('check', 'Повернутися до звірки'));
    },

    done(view) {
      view.innerHTML = heading('Податковий календар готовий') +
        '<div class="o-card tx-paper" aria-label="Перегляд файла календаря">' +
        '<p class="o-demo-mark">' + mark + '</p><p class="tx-paper-title">ФОП Марина Коваль · січень–березень 2027</p>' +
        calendarList(true) + '<p class="tx-muted">Нагадування за 7 днів і за 1 день до кожної події.</p></div>' +
        actions('<button type="button" class="o-btn o-btn--sun tx-next" data-tax-download>' + K.icon('download') +
          ' Завантажити календар (.ics)</button>', back('calendar', 'Повернутися до календаря'));
    }
  };

  function back(page, label) {
    return '<button type="button" class="o-btn o-btn--ghost" data-tax-go="' + page + '">' + label + '</button>';
  }

  function render() {
    if (!pages.includes(state.page)) state.page = 'sources';
    screen.innerHTML = '<div id="tx-steps"></div><div class="tx-view"></div>';
    K.steps(screen.querySelector('#tx-steps'), steps, pages.indexOf(state.page));
    views[state.page](screen.querySelector('.tx-view'));
    Stage.state(state.page);
  }

  function go(page) {
    state.page = page;
    store.set(state);
    render();
    window.scrollTo(0, 0);
    screen.querySelector('h1').focus({ preventScroll: true });
  }

  function icsText(value) {
    return value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[,;]/g, '\\$&');
  }

  // Ліміт рядка iCalendar рахується в байтах UTF-8, включно з пробілом після перенесення.
  function foldLine(line) {
    const encoder = new TextEncoder();
    let folded = '';
    let bytes = 0;
    for (const char of line) {
      const size = encoder.encode(char).length;
      if (bytes + size > 75) {
        folded += '\r\n ';
        bytes = 1;
      }
      folded += char;
      bytes += size;
    }
    return folded;
  }

  function buildCalendar() {
    const lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//sab-ai.com.ua//Personal Tax Demo//UK',
      'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Податковий календар Марини (ДЕМО)', 'X-WR-CALDESC:' + mark
    ];
    for (const item of taxes) {
      const amount = item.amount === null ? '' : '\nСума: ' + M.fmt.money(item.amount);
      const summary = item.title + ' (ДЕМО)';
      const description = mark + '\n' + item.note + amount + '\nДжерела: ' + source;
      lines.push(
        'BEGIN:VEVENT', 'UID:p-tax-' + item.id + '-20261214@koval.demo',
        'DTSTAMP:' + M.today.replace(/-/g, '') + 'T070000Z',
        'DTSTART;VALUE=DATE:' + item.due.replace(/-/g, ''),
        'SUMMARY:' + icsText(summary), 'DESCRIPTION:' + icsText(description), 'TRANSP:TRANSPARENT'
      );
      for (const days of reminderDays) {
        lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-P' + days + 'D',
          'DESCRIPTION:' + icsText(summary), 'END:VALARM');
      }
      lines.push('END:VEVENT');
    }
    lines.push('END:VCALENDAR', '');
    return new Blob([lines.map(foldLine).join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  }

  screen.addEventListener('click', function (event) {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.dataset.taxGo) go(button.dataset.taxGo);
    if (button.hasAttribute('data-tax-add-reminders')) {
      state.reminders = true;
      store.set(state);
      const reminders = screen.querySelector('[data-tax-reminders]');
      reminders.innerHTML = reminderContent();
      reminders.focus({ preventScroll: true });
      screen.querySelector('[data-tax-go="done"]').disabled = false;
    }
    if (button.hasAttribute('data-tax-download')) {
      D.download(buildCalendar(), 'Податковий_календар_Марини_2027_ДЕМО.ics');
      if (!document.body.classList.contains('ot-on')) D.toast('Файл календаря завантажено');
    }
  });

  render();
})();
