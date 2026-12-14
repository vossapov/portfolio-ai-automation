/* Екскурсія rep-donor: ситуація → 6 кроків «Далі» → готовий DOCX. Людина нічого не вводить. */
(function () {
  var O = window.OBRIY, F = O.fmt, G = O.grant, P = G.period;
  var days = F.daysFromToday(P.due);
  var T = G.reportTemplate;

  window.OTour.start({
    id: 'rep-donor',
    storage: ['obr-rep-donor'],
    intro: {
      kicker: 'Ситуація',
      title: 'До звіту донору ' + days + ' ' + F.plural(days, 'день', 'дні', 'днів') + ', а дані розкидані по таблицях і чатах',
      text: 'Ірина — менеджерка проєктів ГО «Обрій громади». До ' + F.date(P.due) + ' треба здати Фонду «Партнерство громад» звіт за квартал: заходи, показники, історії учасників, фінанси. Зазвичай на це йде тиждень: шукати цифри, фото, чеки. Подивіться, як вона робить це за кілька хвилин.',
      points: [
        'Система сама збирає розділи за шаблоном донора',
        'Під кожною цифрою — джерело, нічого не вигадано',
        'Ірина перевіряє, затверджує й завантажує готовий документ'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Ірина відкриває звітність. Донор і період уже підставлені — їй лишається натиснути <b>«Зібрати чернетку»</b>.',
        done: 'Чернетку зібрано за шаблоном Фонду.',
        show: '[data-go="1"]',
        run: function (t) {
          return t.show('#rdPeriod').then(function () { return t.click('[data-go="1"]'); })
            .then(function () { return t.until('[data-go="2"]', 12000); });
        }
      },
      {
        say: 'Система пройшла всі ' + T.length + ' розділів шаблону Фонду й узяла дані з бази «Обрію»: заходи, відмітки присутності, анкети, бюджет. Переходимо до перевірки.',
        done: 'Відкрито перевірку розділів.',
        show: '[data-go="2"]',
        run: function (t) { return t.click('[data-go="2"]').then(function () { return t.until('[data-approve="summary"]', 6000); }); }
      },
      {
        say: 'Перший розділ — підсумок. Під текстом видно джерело даних. Ірина додає речення від себе і затверджує розділ.',
        done: 'Підсумок доповнено й затверджено.',
        show: '[data-edit]',
        run: function (t) {
          return t.click('[data-edit]').then(function () { return t.wait(700); })
            .then(function () { return t.click('[data-approve="summary"]'); });
        }
      },
      {
        say: 'Решту розділів Ірина так само переглядає й затверджує: заходи, показники, історію учасниці, ризики, фінанси, додатки.',
        done: 'Усі розділи затверджено.',
        run: function (t) {
          var ids = T.map(function (x) { return x.id; }).filter(function (id) { return id !== 'summary'; });
          return ids.reduce(function (p, id) {
            return p.then(function () { return t.until('[data-approve="' + id + '"]', 6000); })
              .then(function () { return t.wait(350); })
              .then(function () { return t.click('[data-approve="' + id + '"]'); });
          }, Promise.resolve());
        }
      },
      {
        say: 'Усі ' + T.length + ' розділів затверджено. Формуємо звіт.',
        done: 'Звіт сформовано.',
        show: '[data-go="3"]',
        run: function (t) { return t.click('[data-go="3"]').then(function () { return t.until('[data-docx]'); }); }
      },
      {
        say: 'Звіт готовий: титул, зміст за шаблоном донора, таблиці показників і бюджету. Завантажуємо DOCX.',
        show: '[data-docx]',
        btn: 'Завантажити звіт',
        run: function (t) { return t.click('[data-docx]').then(function () { return t.wait(900); }); }
      }
    ],
    finish: {
      title: 'Звіт готовий за кілька хвилин.',
      text: 'Замість тижня пошуку — перевірка й затвердження. Файл DOCX завантажено.'
    }
  });
})();
