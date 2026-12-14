/* Екскурсія it-brief: ситуація → 6 кроків → ТЗ у DOCX. Людина нічого не вводить. */
(function () {
  var L = window.LIKHTAR, F = L.fmt;
  var days = F.daysFromToday('2026-12-22');

  window.OTour.start({
    id: 'it-brief',
    storage: ['pp-it-brief'],
    intro: {
      kicker: 'Ситуація',
      title: 'Бриф зимового магазину — один абзац у чаті, а макети треба здати за ' + days + ' ' + F.plural(days, 'день', 'дні', 'днів'),
      text: 'Софія — арт-лідка «Ліхтар Games». Продюсер Тарас написав: «треба зимовий магазин, три набори, таймер, поп-ап… дедлайн 22 грудня». Зазвичай з такого брифу дизайнери вгадують, а потім переробляють. Подивіться, як помічник за кілька хвилин робить із нього ТЗ.',
      points: [
        'Помічник розбирає бриф і показує, чого бракує',
        'Ставить Тарасу три точні питання замість десятка в чаті',
        'Збирає ТЗ: екрани, стани, формати iPhone/iPad, терміни — Софія затверджує'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'У чаті — бриф від Тараса одним абзацом. Софія просить помічника <b>розібрати бриф</b>.',
        done: 'Помічник знайшов 7 вимог і 3 речі, яких бракує.',
        show: '[data-parse]',
        run: function (t) {
          return t.click('[data-parse]').then(function () { return t.until('[data-go="1"]', 8000); })
            .then(function () { return t.scroll('#ibChat .o-ai'); });
        }
      },
      {
        say: 'Без цін, кнопки «Відновити покупки» й тривалості акції дизайнерам доведеться вгадувати. Помічник надсилає Тарасу три питання.',
        done: 'Тарас відповів на всі три питання.',
        show: '[data-go="1"]',
        run: function (t) {
          return t.click('[data-go="1"]').then(function () { return t.click('[data-ask]'); })
            .then(function () { return t.until('[data-spec]', 10000); })
            .then(function () { return t.scroll('[data-ask-row="timer"]'); });
        }
      },
      {
        say: 'Тепер усього досить. Помічник складає ТЗ з брифу, відповідей Тараса й гайдів відділу.',
        done: 'ТЗ складено: мета, екрани й набори з цінами.',
        show: '[data-spec]',
        run: function (t) {
          return t.click('[data-spec]').then(function () { return t.until('[data-approve]'); })
            .then(function () { return t.wait(500); })
            .then(function () { return t.show('.ib-sec[data-sec="screens"]'); });
        }
      },
      {
        say: 'Далі — стани кнопки за правилами неймінгу, формати для iPhone і iPad за хендоф-гайдом і терміни.',
        done: 'Стани, формати й терміни — з посиланням на гайди.',
        show: '.ib-sec[data-sec="states"]',
        run: function (t) {
          return t.show('.ib-sec[data-sec="formats"]').then(function () { return t.show('.ib-sec[data-sec="timeline"]'); });
        }
      },
      {
        say: 'Софія перевіряє ТЗ: макети веде Анна. <b>Затверджує</b>.',
        done: 'ТЗ затверджено, Анна — відповідальна.',
        show: '#ibOwner',
        run: function (t) {
          return t.select('#ibOwner', 'anna').then(function () { return t.click('[data-approve]'); })
            .then(function () { return t.until('[data-docx]'); });
        }
      },
      {
        say: 'ТЗ готове до роботи. Завантажуємо DOCX — його можна закріпити в задачі чи надіслати команді.',
        show: '[data-docx]',
        btn: 'Завантажити ТЗ',
        run: function (t) { return t.click('[data-docx]').then(function () { return t.wait(900); }); }
      }
    ],
    finish: {
      title: 'З абзацу в чаті — ТЗ за кілька хвилин.',
      text: 'Три точні питання замість дня переписки, кожен пункт — з джерелом, рішення за Софією. Файл DOCX завантажено.'
    }
  });
})();
