/* Екскурсія crm-morning: ситуація → 6 кроків «Далі» → план тижня у .ics. Людина нічого не вводить. */
(function () {
  var O = window.OBRIY, F = O.fmt, P = O.grant.period;
  var days = F.daysFromToday(P.due);
  var hack = O.events.filter(function (e) { return e.id === 'e5'; })[0];
  var e1 = O.events.filter(function (e) { return e.id === 'e1'; })[0];
  var hDays = F.daysFromToday(hack.date);

  window.OTour.start({
    id: 'crm-morning',
    storage: ['obr-crm-morning'],
    intro: {
      kicker: 'Ситуація',
      title: 'Пʼятниця, звіт донору через ' + days + ' ' + F.plural(days, 'день', 'дні', 'днів') + ', а в неділю — хакатон на ' + hack.expected + ' підлітків',
      text: 'Олена — голова ГО «Обрій громади». Зранку вона має зрозуміти, що горить, і роздати задачі, але дедлайни лежать у листах, заходи — у календарі, а конкурси — в закладках. Зазвичай це година переписок. Подивіться, як вона бачить усе на одному екрані й доручає звіт Ірині за дві хвилини.',
      points: [
        'Дашборд збирає дедлайни, заходи, конкурси й незвітовані заходи',
        'Помічник відповідає, що горить, і показує, звідки взяв дати',
        'Доручення Ірині з дедлайном — і план тижня у ваш календар'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Це ранковий екран Олени. Звіт за ' + P.id + ' — червоним, бо до нього ' + days + ' ' + F.plural(days, 'день', 'дні', 'днів') + '; захід ' + F.dateNum(e1.date) + ' ще не внесено. Олена питає помічника: <b>«Що горить цього тижня?»</b>',
        done: 'Помічник назвав, що горить цього тижня, і показав джерела.',
        show: '#q',
        run: function (t) {
          return t.show('.mo-tiles')
            .then(function () { return t.type('#q', 'Що горить цього тижня?'); })
            .then(function () { return t.click('#askForm .js-primary'); })
            .then(function () { return t.until('#delegate', 8000); });
        }
      },
      {
        say: 'Помічник назвав чотири речі за терміновістю й показав джерела: грантову угоду, календар, базу конкурсів. Відкриємо запис про незвітований захід — кнопка <b>«Захід»</b>.',
        done: 'Відкрито запис про захід, який ще не внесено.',
        show: '[data-peek="event"]',
        run: function (t) { return t.click('[data-peek="event"]').then(function () { return t.show('.mo-peek'); }); }
      },
      {
        say: 'Звіт горить найбільше. Олена одним реченням доручає його Ірині — кнопка <b>«Доручи Ірині підготувати чернетку звіту»</b>.',
        done: 'Помічник склав задачу для Ірини з дедлайном і джерелами.',
        show: '#delegate',
        run: function (t) {
          return t.click('#delegate').then(function () { return t.until('#toTask', 8000); })
            .then(function () { return t.click('#toTask'); })
            .then(function () { return t.until('#taskForm', 6000); });
        }
      },
      {
        say: 'Помічник склав задачу: виконавиця — Ірина, дедлайн — понеділок, за день до подачі донору, і список того, що врахувати, з джерелами. Олена перевіряє дату.',
        done: 'Дату перевірено: понеділок, за день до подачі донору.',
        show: '#tDue',
        run: function (t) { return t.show('.mo-who[aria-pressed="true"]').then(function () { return t.show('#tDue'); }).then(function () { return t.show('.mo-include'); }); }
      },
      {
        say: 'Все правильно — Олена тисне <b>«Затвердити й призначити»</b>. Задача потрапить у колонку «Задачі», Ірина отримає сповіщення.',
        done: 'Задачу призначено — Ірина вже отримала сповіщення.',
        show: '#taskForm .js-primary',
        run: function (t) {
          return t.click('#taskForm .js-primary').then(function () { return t.until('#ics', 6000); })
            .then(function () { return t.wait(500); })
            .then(function () { return t.show('.mo-task.is-new'); })
            .then(function () { return t.show('.mo-tg-msg'); });
        }
      },
      {
        say: 'План тижня готовий: внести захід, хакатон через ' + hDays + ' ' + F.plural(hDays, 'день', 'дні', 'днів') + ', чернетка Ірини, подача звіту. Завантажуємо його в календар.',
        show: '#ics',
        btn: 'Завантажити план',
        run: function (t) { return t.click('#ics').then(function () { return t.wait(900); }); }
      }
    ],
    finish: {
      title: 'Тиждень розплановано за дві хвилини.',
      text: 'Олена знає, що горить, звіт доручено Ірині з дедлайном, план тижня — у календарі (.ics). Без переписок і пошуку дат по листах.'
    }
  });
})();
