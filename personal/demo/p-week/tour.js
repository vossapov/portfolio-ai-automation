window.OTour.start({
  id: 'p-week',
  storage: ['pp-p-week'],
  intro: {
    title: 'Понеділок, 08:00. Три зустрічі й дві відповіді на тиждень',
    text: 'Марина Коваль, архітекторка інтер’єрів, звіряє календар, пошту й нотатки перед першим виїздом. Зазвичай із кількох застосунків доводиться збирати окремий список, а в п’ятницю згадувати, що перенеслося. Подивіться, як помічник збирає це в ранковому зведенні й огляді тижня.',
    points: [
      'Три зустрічі, дві відповіді, податок і нагадування на телефоні',
      'Позначки «Зроблено» й «Перенести» та нові дати',
      'П’ятничний огляд із позначками Марини у PDF'
    ],
    cta: 'Почати'
  },
  steps: [
    {
      say: 'О 08:00 помічник збирає ранкове зведення Марини з календаря, листів і нотаток.',
      done: 'На телефоні зібрано зустрічі, листи, податок і нагадування.',
      show: '[data-open]',
      async run(t) {
        await t.click('[data-open]');
        await t.until('[data-group="meetings"]');
        await t.scroll('.pw-overview');
      }
    },
    {
      say: 'Марина перевіряє три зустрічі. У четвер о <b>15:30</b> в календарі стоїть презентація для «Зерна».',
      done: 'Зустрічі й час видно в одному списку.',
      show: '[data-group="meetings"]',
      async run(t) {
        await t.click('[data-group="meetings"]');
        await t.scroll('.pw-detail');
      }
    },
    {
      say: 'Марина вже відповіла Вірі про плитку. Вона ставить <b>«Зроблено»</b>, а відповідь для «Зерна» переносить на вівторок.',
      done: 'Відповідь Вірі позначено зробленою. Відповідь для «Зерна» перенесено на вівторок.',
      show: '[data-group="mail"]',
      async run(t) {
        await t.click('[data-group="mail"]');
        await t.click('[data-item="m1"] [data-mark="done"]');
        await t.click('[data-item="m2"] [data-mark="moved"]');
        await t.scroll('.pw-detail');
      }
    },
    {
      say: 'Марина відмічає, що звірила строк сплати податку з листом Дії, і переносить підготовку зразків дерева на середу.',
      done: 'Строк перевірено. Нагадування про зразки перенесено на середу о 09:00.',
      show: '[data-group="tax"]',
      async run(t) {
        await t.click('[data-group="tax"]');
        await t.click('[data-item="tax"] [data-mark="done"]');
        await t.click('[data-group="note"]');
        await t.click('[data-item="note"] [data-mark="moved"]');
        await t.scroll('.pw-detail');
      }
    },
    {
      say: 'У п’ятницю помічник звіряє календар і позначки Марини. В огляді видно виконане й нові дати перенесених справ.',
      done: 'Огляд зібрано з календаря та позначок Марини.',
      show: '[data-review]',
      async run(t) {
        await t.click('[data-review]');
        await t.until('[data-approve]');
        await t.scroll('[data-report="done"]');
      }
    },
    {
      say: 'Марина звіряє підсумок і затверджує огляд тижня.',
      done: 'Марина затвердила огляд. Файл готовий до завантаження.',
      show: '[data-approve]',
      async run(t) {
        await t.click('[data-approve]');
        await t.until('[data-export="pdf"]');
        await t.scroll('.pw-ready');
      }
    },
    {
      say: 'Завантажуємо <b>PDF</b> з оглядом за 14–18 грудня.',
      btn: 'Завантажити огляд',
      show: '[data-export="pdf"]',
      async run(t) {
        await t.click('[data-export="pdf"]');
        document.querySelector('[data-export="pdf"]').scrollIntoView({ block: 'center', behavior: window.OKit.reduced ? 'auto' : 'smooth' });
        await t.wait(520);
      }
    }
  ],
  finish: {
    title: 'Огляд тижня завантажено',
    text: 'У файлі зібрано події календаря, виконані справи й нові дати для двох перенесених справ.'
  }
});
