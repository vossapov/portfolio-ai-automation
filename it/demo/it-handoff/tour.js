(() => {
  'use strict';

  window.OTour.start({
    id: 'it-handoff',
    storage: ['pp-it-handoff'],
    intro: {
      kicker: 'Ситуація',
      title: 'Десять компонентів магазину треба передати Ігорю до 22 грудня',
      text: 'Ігор Бойко, Unity-розробник «Ліхтар Games», готується зібрати зимовий магазин Garden Merge 2.4. Коли назви, розміри й порядок шарів доводиться звіряти вручну, збірка чекає. Подивіться, як помічник готує пакет, а арт-лідка Софія затверджує передачу.',
      points: [
        'Помічник перевіряє назви, 9-slice, розміри @2x і габарити атласу.',
        'Маніфест фіксує порядок шарів згори вниз.',
        'Ігор отримує ZIP із маніфестом, PNG та атласом.'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Софія запускає перевірку десяти компонентів. Помічник звіряє їх із правилами називання й експорту.',
        done: 'Знайдено чотири групи правок.',
        show: '[data-check]',
        run: async t => { await t.click('[data-check]'); await t.until('[data-correct]'); }
      },
      {
        say: 'Софія підтверджує правки. Помічник уточнює назви кнопок, додає рамку 9-slice, оновлює PNG монети та перепаковує атлас.',
        done: 'Чотири перевірки пройдено. Атлас — 2048 × 1024 px.',
        show: '[data-correct]',
        run: async t => { await t.click('[data-correct]'); await t.until('[data-manifest]'); await t.scroll('[data-checks-heading]'); }
      },
      {
        say: 'У маніфесті Ігор бачить, у якому порядку розміщувати шари, і може звірити їхні розміри з атласом.',
        done: 'Порядок шарів і розміри зафіксовано в маніфесті.',
        show: '[data-manifest]',
        run: async t => {
          await t.click('[data-manifest]');
          await t.show('.handoff-atlas-panel');
          await t.scroll('.handoff-manifest');
        }
      },
      {
        say: 'Софія затверджує пакет і передає його Ігорю. У пакеті є окремі PNG, атлас і маніфест.',
        done: 'Пакет передано Ігорю в демо.',
        show: '[data-approve]',
        run: async t => { await t.click('[data-approve]'); await t.scroll('[data-zip]'); }
      },
      {
        say: 'Завантажуємо ZIP із маніфестом, десятьма PNG-заглушками й атласом.',
        show: '[data-zip]',
        btn: 'Завантажити пакет',
        run: async t => {
          await t.click('[data-zip]');
          await t.until('[data-zip][data-downloaded]');
          await t.scroll('[data-receipt]');
        }
      }
    ],
    finish: {
      title: 'Пакет Unity завантажено.',
      text: 'Ігор має десять компонентів, атлас і порядок шарів у маніфесті.'
    }
  });
})();
