/* Екскурсія biz-slow: ситуація → 6 кроків → XLSX плану розпродажу + PNG цінників. Людина нічого не вводить. */
(function () {
  var L = window.LUX, s = L.person('serhii');

  window.OTour.start({
    id: 'biz-slow',
    storage: ['pp-biz-slow'],
    intro: {
      kicker: 'Ситуація',
      title: '14 газонокосарок у грудні й 140 наборів свердел: у залишках застрягло 70\u00a0000\u00a0грн',
      text: s.name + ' — власник «Каштану». Перед закупівлею до сезону йому бракує обігових грошей, а частина їх лежить у товарі, який місяцями не продається. Щоб це побачити, зазвичай треба вивантажити залишки й продажі та пів дня сидіти над таблицею. Подивіться, як помічник знаходить такий товар і пропонує, що з ним робити.',
      points: [
        'Який товар лежить без руху і скільки грошей у ньому заморожено',
        'Три варіанти на кожен товар з урахуванням умов постачальників',
        'Сергій обирає — план із задачами й цінники в XLSX і PNG'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Сергій питає помічника словами, що лежить на складі без руху.',
        done: 'Без руху два товари: газонокосарки (жодного продажу) і свердла (3 за місяць). Разом заморожено 70 000 грн.',
        show: '#slQ',
        run: function (t) {
          return t.type('#slQ', 'Що в нас лежить без руху й заморожує гроші?').then(function () { return t.click('[data-send]'); })
            .then(function () { return t.until('.sl-watch', 8000); })
            .then(function () { return t.scroll('.sl-rank'); })
            .then(function () { return t.wait(800); });
        }
      },
      {
        say: 'Сергій просить варіанти. Помічник перевіряє умови постачальників і рахує, скільки грошей повернеться.',
        done: 'Для кожного товару — три варіанти. Свердла постачальник назад не прийме, тож цей варіант недоступний.',
        show: '[data-go="1"]',
        run: function (t) {
          return t.click('[data-go="1"]').then(function () { return t.until('[data-opt="m-ret"]', 6000); })
            .then(function () { return t.wait(900); });
        }
      },
      {
        say: 'Газонокосарки: Сергій погоджується з порадою — 10 повернути «Сезон Плюс» до кінця року, 4 лишити на весну.',
        done: 'За тиждень повернеться 32 400 грн.',
        show: '[data-opt="m-ret"]',
        run: function (t) { return t.click('[data-opt="m-ret"]').then(function () { return t.wait(500); }); }
      },
      {
        say: 'Свердла: уцінка й викладка біля шуруповертів. Але Сергій бере знижку більшу — −25 %, щоб продати швидше.',
        done: 'Помічник перерахував: свердла по 164 грн, близько 26 на місяць. Сума внизу оновилась.',
        show: '[data-opt="d-sale"]',
        run: function (t) {
          return t.click('[data-opt="d-sale"]').then(function () { return t.click('[data-disc="25"]'); })
            .then(function () { return t.show('#slRel'); });
        }
      },
      {
        say: 'Помічник розписує рішення на задачі для Олега, Дмитра й Катерини та готує цінники. Сергій перевіряє й затверджує.',
        done: 'План затверджено: 5 задач із датами, цінники з новою ціною.',
        show: '[data-go="2"]',
        run: function (t) {
          return t.click('[data-go="2"]').then(function () { return t.until('[data-approve]', 6000); })
            .then(function () { return t.scroll('.sl-tags'); })
            .then(function () { return t.wait(900); })
            .then(function () { return t.click('[data-approve]'); })
            .then(function () { return t.until('[data-xlsx]', 6000); });
        }
      },
      {
        say: 'Завантажуємо план розпродажу в XLSX і цінники для друку в PNG.',
        show: '[data-xlsx]',
        btn: 'Завантажити файли',
        run: function (t) {
          return t.click('[data-xlsx]').then(function () { return t.wait(500); })
            .then(function () { return t.click('[data-png]'); })
            .then(function () { return t.wait(900); });
        }
      }
    ],
    finish: {
      title: 'Застояний товар знайдено за хвилину.',
      text: 'Помічник показав, де лежать гроші, і порахував варіанти, а вирішив Сергій. План розпродажу (XLSX) і цінники (PNG) завантажено.'
    }
  });
})();
