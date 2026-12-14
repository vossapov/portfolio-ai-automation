(() => {
  'use strict';

  window.OTour.start({
    id: 'it-audit',
    storage: ['pp-it-audit'],
    intro: {
      kicker: 'Ситуація',
      title: 'Зимовий магазин треба перевірити до 22 грудня',
      text: 'Софія Гнатенко, арт-лідка «Ліхтар Games», готує макет магазину до оновлення Garden Merge 2.4. Зазвичай вона звіряє шари й написи з кількома настановами вручну. Подивіться, як помічник знаходить чотири порушення, а Софія вирішує, які правки внести.',
      points: [
        'Помічник позначає місця порушень на копії макета.',
        'Під кожним зауваженням є правило й пропозиція правки.',
        'Софія затверджує рішення та отримує звіт DOCX.'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Софія відкриває робочу копію зимового магазину.',
        done: 'Відкрито копію shop_winter.',
        show: '[data-copy]',
        run: t => t.click('[data-copy]')
      },
      {
        say: 'Помічник звіряє шари, колір покупки, зону дотику й тон напису з настановами студії.',
        done: 'Чотири порушення позначено на копії.',
        show: '[data-scan]',
        run: async t => {
          await t.click('[data-scan]');
          await t.click('[data-review]');
          await t.show('.audit-pin[data-find="0"]');
          await t.click('.audit-rule summary');
          await t.scroll('.audit-grid');
        }
      },
      {
        say: 'Софія підтверджує три правки. Перейменовує шар, замінює колір покупки на зелений і збільшує зону дотику до 88 × 88 px.',
        done: 'Виправлено назву шару, колір і зону дотику.',
        show: '[data-verdict="fix"]',
        run: async t => {
          for (let index = 0; index < 3; index++) await t.click('[data-verdict="fix"]');
          await t.show('.audit-pin[data-find="3"]');
        }
      },
      {
        say: 'Софія лишає поточний напис, щоб погодити формулювання з командою. Зауваження лишається відкритим у звіті.',
        done: 'Три правки внесено. Зауваження до напису лишено.',
        show: '[data-verdict="keep"]',
        run: async t => { await t.click('[data-verdict="keep"]'); await t.show('[data-audit-summary]'); }
      },
      {
        say: 'Софія затверджує звіт із чотирма рішеннями та джерелом для кожного зауваження.',
        done: 'Звіт аудиту затверджено.',
        show: '[data-approve]',
        run: async t => { await t.click('[data-approve]'); await t.scroll('[data-docx]'); }
      },
      {
        say: 'Завантажуємо звіт DOCX із правками й відкритим зауваженням.',
        show: '[data-docx]',
        btn: 'Завантажити звіт',
        run: async t => {
          await t.click('[data-docx]');
          await t.until('[data-docx][data-downloaded]');
          await t.scroll('[data-audit-result]');
        }
      }
    ],
    finish: {
      title: 'Звіт аудиту завантажено.',
      text: 'Три правки внесено на копії. Зауваження до напису лишилось у звіті.'
    }
  });
})();
