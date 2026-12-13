/* Екскурсія biz-plan: ситуація → 5 кроків → календар публікацій + XLSX / .ics. Людина нічого не вводить. */
(function () {
  'use strict';
  var L = window.LUX, F = L.fmt;
  var first = L.week[0].date, last = L.week[L.week.length - 1].date;

  window.OTour.start({
    id: 'biz-plan',
    storage: ['pp-biz-plan'],
    intro: {
      kicker: 'Ситуація',
      title: 'Понеділок, ' + F.date(L.today) + ': до завтра потрібен план усіх ' + L.week.length + ' дописів на тиждень',
      text: 'Катерина Бондар веде соцмережі будмаркету «Каштан» і планує п’ять дописів на ' + F.date(first) + ' – ' + F.date(last) + '. Щопонеділка вона витрачає 3–4 години на звірку акцій, підготовку текстів і розклад для трьох каналів. Подивіться, як помічник готує план і календар за кілька хвилин.',
      points: [
        'Помічник сам пропонує 5 дописів із датами, каналами й текстами в тоні «Каштана»',
        'Катерина змінює один допис під зимовий попит і затверджує весь тиждень',
        'Публікації стають у календар і вивантажуються у готові файли XLSX та .ics'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Тиждень, три канали й правила тону бренду «Каштана» вже підключені. Катерина натискає <b>«Скласти план на тиждень»</b>.',
        done: 'Помічник зібрав 5 дописів на тиждень.',
        show: '[data-act="generate"]',
        run: function (t) {
          return t.show('#plTone')
            .then(function () { return t.click('[data-act="generate"]'); })
            .then(function () { return t.scroll('[data-select="0"]'); });
        }
      },
      {
        say: 'Помічник запропонував 5 дописів на основі каталогу й акцій тижня. Катерина відкриває п’ятничний допис за <b>18 грудня</b> («Гірлянди й декор до свят») і просить помічника додати ціну в перший рядок та згадати лопати до снігу.',
        done: 'Допис за 18 грудня оновлено з урахуванням каталогу.',
        show: '[data-select="2"]',
        run: function (t) {
          return t.click('[data-select="2"]')
            .then(function () { return t.wait(400); })
            .then(function () { return t.click('[data-act="swap"]'); })
            .then(function () { return t.until('.pl-item.is-edited', 6000); })
            .then(function () { return t.scroll('.pl-detail-title'); });
        }
      },
      {
        say: 'Усі 5 дописів перевірено: ціна й вигода на початку тексту, жодного капслоку, потрібні хештеги. Катерина затверджує план і переносить його в календар.',
        done: 'План затверджено — усі 5 дописів стали в календар.',
        show: '[data-act="approve"]',
        run: function (t) {
          return t.click('[data-act="approve"]')
            .then(function () { return t.until('[data-act="to-done"]', 6000); })
            .then(function () { return t.scroll('.pl-slot.is-edited'); });
        }
      },
      {
        say: 'Дописи розкладено по днях і часах виходу в Instagram, Facebook та Viber — оновлений п’ятничний допис підсвічено. Переходимо до експорту.',
        done: 'Відкрито файли для команди та календаря.',
        show: '[data-act="to-done"]',
        run: function (t) {
          return t.show('.pl-slot.is-edited')
            .then(function () { return t.click('[data-act="to-done"]'); })
            .then(function () { return t.until('[data-dl="xlsx"]', 6000); });
        }
      },
      {
        say: 'План готовий: таблиця XLSX для команди й календарний файл .ics із нагадуваннями. Завантажуємо XLSX-файл плану.',
        show: '[data-dl="xlsx"]',
        btn: 'Завантажити план',
        run: function (t) {
          return t.click('[data-dl="xlsx"]')
            .then(function () { return t.wait(850); });
        }
      }
    ],
    finish: {
      title: 'План дописів на тиждень готовий.',
      text: 'Усі 5 публікацій узгоджено в тоні «Каштана» й розставлено в календарі. Таблицю XLSX завантажено (поруч доступний і .ics).'
    }
  });
})();
