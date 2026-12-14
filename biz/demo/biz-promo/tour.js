/* Екскурсія biz-promo: ситуація → 6 кроків → ZIP із макетами PNG. Людина нічого не вводить. */
(function () {
  'use strict';
  var L = window.LUX, F = L.fmt, C = L.promoCampaign;
  var days = F.daysFromToday(C.dates[0]);

  window.OTour.start({
    id: 'biz-promo',
    storage: ['pp-biz-promo'],
    intro: {
      kicker: 'Ситуація',
      title: 'Через ' + days + ' ' + F.plural(days, 'день', 'дні', 'днів') + ' старт акції «' + C.title + '», а макетів ще немає',
      text: 'Катерина Бондар веде маркетинг будмаркету «Каштан» і до ' + F.date(C.dates[0]) + ' має підготувати три макети акції на фарбу. Зазвичай пів дня йде на завдання дизайнеру, звірку цін і правки. Подивіться, як Катерина збирає весь набір з одного речення.',
      points: [
        'Помічник знаходить товар KT-10231, перевіряє ціну, залишок і умову колерування за правилами',
        'Збирає набір макетів у стилі «Каштана»: пост 1:1, сторіз 9:16, плакат A4 та текст допису',
        'Правка словами («зроби ціну більшою») оновлює всі формати одразу — на виході готовий ZIP'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Катерина відкриває помічник і пише ідею акції одним реченням — без таблиць і формального брифу.',
        done: 'Опис акції введено й передано помічнику.',
        show: '#bpIdea',
        run: function (t) {
          return t.type('#bpIdea', C.idea)
            .then(function () { return t.wait(280); })
            .then(function () { return t.click('[data-act="parse"]'); })
            .then(function () { return t.until('[data-act="build"]', 8000); })
            .then(function () { return t.scroll('.bp-prod-row'); });
        }
      },
      {
        say: 'Помічник знайшов у каталозі товар <b>KT-10231</b>, порахував вигоду 250 грн, перевірив залишок (34 шт.) і підтвердив безкоштовне колерування за правилами (р. 4). Катерина переглядає підсумок і запускає збір макетів.',
        done: 'Дані акції перевірено, набір макетів зібрано.',
        show: '[data-act="build"]',
        run: function (t) {
          return t.show('#bpSummary')
            .then(function () { return t.click('[data-act="build"]'); })
            .then(function () { return t.until('#bpCmd', 8000); })
            .then(function () { return t.wait(300); });
        }
      },
      {
        say: 'Готові три формати у фірмових кольорах «Каштана» та текст допису. Катерина переглядає <b>Сторіз 9:16</b> і <b>А4 для залу</b>, щоб оцінити вигляд на різних носіях.',
        done: 'Переглянуто пост 1:1, сторіз 9:16 і плакат A4 для залу.',
        show: '[data-tab="story"]',
        run: function (t) {
          return t.click('[data-tab="story"]')
            .then(function () { return t.wait(600); })
            .then(function () { return t.click('[data-tab="a4"]'); })
            .then(function () { return t.scroll('#bpArt .bp-art-price'); });
        }
      },
      {
        say: 'На плакаті A4 для залу хочеться помітніший цінник. Катерина пише помічнику просто словами: <b>«зроби ціну більшою»</b>.',
        done: 'Ціну збільшено на всіх трьох макетах одразу.',
        show: '#bpCmd',
        run: function (t) {
          return t.type('#bpCmd', 'зроби ціну більшою')
            .then(function () { return t.wait(220); })
            .then(function () { return t.click('[data-act="cmd"]'); })
            .then(function () { return t.until('#bpArt.is-big-price', 6000); })
            .then(function () { return t.scroll('#bpArt .bp-art-price'); });
        }
      },
      {
        say: 'Усі вимоги брендбуку виконано: ціна й вигода в першому рядку, без капслоку, правило колерування підтверджено. Катерина затверджує набір.',
        done: 'Набір затверджено й підготовлено до вивантаження.',
        show: '[data-act="approve"]',
        run: function (t) {
          return t.show('#bpChecks')
            .then(function () { return t.click('[data-act="approve"]'); })
            .then(function () { return t.until('[data-dl="zip"]', 6000); })
            .then(function () { return t.wait(320); });
        }
      },
      {
        say: 'Усе готово до публікації й друку в залі. Завантажуємо ZIP-архів із трьома PNG-макетами та текстом допису.',
        show: '[data-dl="zip"]',
        btn: 'Завантажити макети',
        run: function (t) {
          return t.click('[data-dl="zip"]')
            .then(function () { return t.until('[data-dl="zip"]', 15000); })
            .then(function () { return t.wait(700); });
        }
      }
    ],
    finish: {
      title: 'Набір акції готовий за кілька хвилин.',
      text: 'З одного речення Катерина отримала перевірені дані, три макети в стилі «Каштана» та текст допису. ZIP-архів завантажено.'
    }
  });
})();
