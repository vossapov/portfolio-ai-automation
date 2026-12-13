/* Екскурсія it-refs: ТЗ → добір 6 референсів → відбір Софією (мінус 2) → PNG мудборду. */
(function () {
  var L = window.LIKHTAR, F = L.fmt;
  var days = F.daysFromToday('2026-12-22');

  window.OTour.start({
    id: 'it-refs',
    storage: ['pp-it-refs'],
    intro: {
      kicker: 'Ситуація',
      title: 'До дедлайну макетів зимового магазину ' + days + ' ' + F.plural(days, 'день', 'дні', 'днів') + ', а референсів для команди ще немає',
      text: 'Софія, арт-лідка «Ліхтар Games», має погодити добірку для зимового магазину Garden Merge 2.4 до початку макетів. На пошук прикладів і нотатки для команди зазвичай іде пів дня. Подивіться, як помічник збирає добірку з ТЗ.',
      points: [
        'Читає ТЗ і добирає 6 референсів із нотатками «що взяти»',
        'Знаходить зимові іконки валют у внутрішньому архіві студії',
        'Софія відкидає 2 зайві плитки, додає примітку й завантажує PNG мудборду'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Софія відкриває ТЗ на зимовий магазин 2.4. Вимоги й палітра вже підтягнулися — натискаємо <b>«Зібрати референси»</b>.',
        done: 'Помічник проаналізував ТЗ і зібрав 6 референсів із бібліотеки та архіву.',
        show: '[data-go="1"]',
        run: function (t) {
          return t.show('.rf-brief-quote')
            .then(function () { return t.click('[data-go="1"]'); })
            .then(function () { return t.until('[data-go="2"]', 10000); });
        }
      },
      {
        say: 'Помічник перевірив бібліотеку жанру й внутрішній архів студії 2025, привʼязав кожен референс до вимог ТЗ. Переходимо до відбору.',
        done: 'Відкрито добірку з 6 референсів із нотатками «що взяти».',
        show: '[data-go="2"]',
        run: function (t) {
          return t.click('[data-go="2"]')
            .then(function () { return t.until('[data-toggle-ref="r2"]', 6000); });
        }
      },
      {
        say: 'Софія переглядає 6 плиток і відкидає 2 зайві: <b>«Сезонний пропуск»</b> (важкі рамки) і <b>«Святковий набір, Township»</b> (дублює три картки поруч).',
        done: 'Відкинуто 2 зайві референси — у мудборді лишилося 4 найкращі.',
        show: '[data-toggle-ref="r2"]',
        run: function (t) {
          return t.click('[data-toggle-ref="r2"]')
            .then(function () { return t.wait(350); })
            .then(function () { return t.click('[data-toggle-ref="r5"]'); })
            .then(function () { return t.wait(400); });
        }
      },
      {
        say: 'Софія додає коротку примітку для Анни й Максима та затверджує мудборд із 4 плиток.',
        done: 'Примітку додано, мудборд затверджено.',
        show: '#rfNote',
        run: function (t) {
          return t.type('#rfNote', 'Рамки легкі без снігових заметів; валюти беремо з архіву 2025 і тонуємо під #FFB627.')
            .then(function () { return t.wait(350); })
            .then(function () { return t.click('[data-go="3"]'); })
            .then(function () { return t.until('[data-export-png]', 6000); });
        }
      },
      {
        say: 'Мудборд готовий: 4 відібрані композиції, палітра токенів, нотатки «що взяти» й примітка арт-лідки. Завантажуємо PNG.',
        show: '[data-export-png]',
        btn: 'Завантажити мудборд',
        run: function (t) {
          return t.click('[data-export-png]')
            .then(function () { return t.until('[data-export-ready]'); })
            .then(function () { return t.scroll('.rf-board'); });
        }
      }
    ],
    finish: {
      title: 'Мудборд готовий для старту макетів.',
      text: 'Замість пів дня пошуку — 4 узгоджені референси, палітра токенів і готовий файл PNG.'
    }
  });
})();
