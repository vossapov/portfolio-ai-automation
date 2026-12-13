(function () {
  'use strict';

  window.OTour.start({
    id: 'it-states',
    storage: ['pp-it-states'],
    intro: {
      title: 'До 15:00 потрібні 4 стани кнопки покупки',
      text: 'Анна Руденко, дизайнерка інтерфейсів «Ліхтар Games», готує кнопку зимового магазину Garden Merge 2.4 до передачі розробнику. Вручну звіряти кольори, назви шарів і зони дотику довго. Подивіться, як помічник збирає стани за гайдами, а Анна виправляє контраст.',
      points: [
        'Створить чотири стани кнопки за токенами студії',
        'Перевірить контраст тексту й розміри зон дотику',
        'Анна виправить натиснутий стан і завантажить PNG та JSON'
      ]
    },
    steps: [
      {
        say: 'Анна відкриває компонент <b>shop_btn_buy</b>. Помічник бере токени палітри, радіус і шрифт із гайдів студії.',
        done: 'Зібрано звичайний, натиснутий, неактивний і заблокований стани.',
        show: '[data-generate]',
        async run(t) {
          await t.click('[data-generate]');
          await t.until('[data-check]');
          await t.scroll('[data-check]');
        }
      },
      {
        say: 'Помічник порівнює контраст із порогом 4,5:1, а зону дотику кожного стану звіряє з мінімумом 88 × 88 пкс.',
        done: 'Усі зони дотику проходять перевірку. Натиснута кнопка потребує світлішого тексту.',
        show: '[data-check]',
        async run(t) {
          await t.click('[data-check]');
          await t.until('[data-ink]');
          await t.scroll('[data-ink]');
        }
      },
      {
        say: 'Анна вибирає <b>кремовий текст</b> для натиснутого стану. Помічник одразу перераховує контраст.',
        done: 'Контраст натиснутого стану зріс із 2,57:1 до 5,05:1. Тепер усі чотири стани відповідають гайду.',
        show: '[data-ink]',
        async run(t) {
          await t.select('[data-ink]', 'color/bg');
          await t.until('[data-approve]:enabled');
          await t.scroll('[data-card="pressed"]');
        }
      },
      {
        say: 'Анна затверджує перевірені стани й готує аркуш та токени для Ігоря, розробника Unity.',
        done: 'Чотири стани затверджено. PNG і JSON готові.',
        show: '[data-approve]',
        async run(t) {
          await t.click('[data-approve]');
          await t.until('[data-png]');
        }
      },
      {
        say: 'Завантажуємо <b>PNG-аркуш</b> із чотирма станами та <b>JSON</b> із токенами й результатами перевірки.',
        btn: 'Завантажити PNG і JSON',
        show: '[data-png]',
        async run(t) {
          await t.click('[data-png]');
          await t.until('[data-png-ready]');
          await t.click('[data-json]');
          await t.scroll('.st-sheet');
        }
      }
    ],
    finish: {
      title: 'Стани кнопки готові до передачі.',
      text: 'PNG показує вигляд усіх станів. JSON містить токени, назви шарів, зони дотику й перевірені коефіцієнти контрасту.'
    }
  });
})();
