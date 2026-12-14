/* Екскурсія it-wire: ТЗ → 3 варіанти SVG-вайрфреймів → вибір Б → правка словами → iPad → PNG. */
(function () {
  window.OTour.start({
    id: 'it-wire',
    storage: ['pp-it-wire'],
    intro: {
      kicker: 'Ситуація',
      title: 'До зустрічі о 16:00 потрібні 3 розкладки зимового магазину',
      text: 'Софія, арт-лідка «Ліхтар Games», має показати продюсеру три розкладки магазину Garden Merge 2.4 для iPhone та iPad. Вручну на такі чернетки йде пів дня. Подивіться, як помічник збирає їх із ТЗ і вносить правку Софії.',
      points: [
        'Збирає 3 варіанти розкладки з поясненням',
        'Софія обирає варіант Б і словами просить збільшити середній набір',
        'Показує вигляд на iPad і завантажує аркуш PNG'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Софія відкриває вимоги ТЗ на зимовий магазин 2.4: три набори, таймер акції, зона дотику від 88 × 88 пкс. Натискаємо <b>«Зібрати 3 варіанти»</b>.',
        done: 'Готові три розкладки: список, три колонки й великий набір угорі.',
        show: '[data-go="1"]',
        run: function (t) {
          return t.show('.wr-specs')
            .then(function () { return t.click('[data-go="1"]'); })
            .then(function () { return t.scroll('.wr-opts'); });
        }
      },
      {
        say: 'Софія обирає <b>варіант Б</b>. У ньому три ціни видно поруч, а позначка вигоди веде до середнього набору.',
        done: 'Обрано варіант Б — переходимо до правки композиції.',
        show: '[data-pick-var="B"]',
        run: function (t) {
          return t.click('[data-pick-var="B"]')
            .then(function () { return t.wait(350); })
            .then(function () { return t.click('[data-go="2"]'); })
            .then(function () { return t.until('#wrPrompt', 6000); });
        }
      },
      {
        say: 'Софія просить помічника словами: <b>«Зроби середній набір більшим і підніми позначку вигоди вище»</b>.',
        done: 'Вайрфрейм оновлено: середній набір +18% висоти, зона дотику збережена.',
        show: '#wrPrompt',
        run: function (t) {
          return t.type('#wrPrompt', 'Зроби середній набір більшим і підніми позначку вигоди вище')
            .then(function () { return t.wait(300); })
            .then(function () { return t.click('[data-apply-edit]'); })
            .then(function () { return t.until('.wr-diff', 8000); })
            .then(function () { return t.wait(450); });
        }
      },
      {
        say: 'Перевіряємо, як оновлений варіант Б виглядає на планшеті — перемикаємо схему на <b>iPad</b>.',
        done: 'На iPad усі три картки й таймер помістилися. Мінімальна зона дотику збережена.',
        show: '[data-device="ipad"]',
        run: function (t) {
          return t.click('[data-device="ipad"]').then(function () { return t.wait(500); });
        }
      },
      {
        say: 'Композиція підходить для ревʼю з продюсером. Софія затверджує вайрфрейм.',
        done: 'Вайрфрейм затверджено — аркуш готовий до експорту.',
        show: '[data-go="3"]',
        run: function (t) {
          return t.click('[data-go="3"]').then(function () { return t.until('[data-export-png]', 6000); });
        }
      },
      {
        say: 'На аркуші поруч версії iPhone та iPad і журнал правки Софії. Завантажуємо PNG вайрфреймів.',
        show: '[data-export-png]',
        btn: 'Завантажити PNG',
        run: function (t) {
          return t.click('[data-export-png]')
            .then(function () { return t.until('[data-export-ready]'); })
            .then(function () { return t.scroll('.wr-sheet'); });
        }
      }
    ],
    finish: {
      title: 'Вайрфрейми готові до перегляду.',
      text: 'PNG містить затверджені схеми під iPhone та iPad, зони дотику й правку Софії.'
    }
  });
})();
