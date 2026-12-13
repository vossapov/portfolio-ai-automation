(() => {
  const invoice = window.LUX.invoice;
  const action = (name) => '[data-action="' + name + '"]';

  window.OTour.start({
    id: 'biz-invoice',
    storage: ['pp-biz-invoice'],
    intro: {
      kicker: 'Ситуація',
      title: '24 години на претензію за накладною ' + invoice.no,
      text: 'Олег Ковтун, завідувач складу «Каштана», приймає поставку. Поки триває розвантаження, йому треба вручну звірити паперову накладну із замовленням. Подивіться, як помічник знаходить розбіжності й готує чернетку претензії.',
      points: [
        'Розпізнає рядки накладної зі знімка',
        'Перевірить кількість і ціну за замовленням',
        'Підготує таблицю розбіжностей і претензію на затвердження'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Олег наводить камеру на паперову накладну й робить знімок.',
        done: 'Знімок ' + invoice.no + ' додано.',
        show: action('capture'),
        async run(t) {
          await t.click(action('capture'));
          await t.scroll('[data-heading]');
        }
      },
      {
        say: 'Помічник зчитує артикули, фактичну кількість і ціну за одиницю.',
        done: 'Розпізнано всі три рядки накладної.',
        show: action('read'),
        async run(t) {
          await t.click(action('read'));
          await t.until(action('compare'));
          await t.scroll('[data-chat]');
        }
      },
      {
        say: 'Помічник знаходить замовлення ' + invoice.order + ' і зіставляє рядки за артикулами.',
        done: 'Бракує 6 мішків клею. Ґрунтовка дорожча на 24 грн за одиницю.',
        show: action('compare'),
        async run(t) {
          await t.click(action('compare'));
          await t.until(action('claim'));
          await t.scroll('[data-result]');
        }
      },
      {
        say: 'Помічник готує претензію з вимогами про допоставку й виправлення ціни. Пункт 5.4 дає 24 години від поставки.',
        done: 'Чернетка готова. Строк подання — 15 грудня о 09:00.',
        show: action('claim'),
        async run(t) {
          await t.click(action('claim'));
          await t.until(action('files'));
          await t.scroll('[data-heading]');
        }
      },
      {
        say: 'Олег перевіряє вимоги й затверджує текст претензії.',
        done: 'Претензію затверджено. Обидва файли готові до завантаження.',
        show: action('files'),
        async run(t) {
          await t.click(action('files'));
          await t.until(action('xlsx'));
          await t.scroll('[data-heading]');
        }
      },
      {
        say: 'Завантажуємо XLSX. У ньому обидві розбіжності з кількістю та цінами за документами.',
        done: 'Таблицю розбіжностей завантажено.',
        btn: 'Завантажити таблицю',
        show: action('xlsx'),
        async run(t) {
          await t.click(action('xlsx'));
          await t.until(action('xlsx') + '[data-downloaded]');
        }
      },
      {
        say: 'Завантажуємо затверджену претензію у форматі DOCX.',
        btn: 'Завантажити претензію',
        show: action('docx'),
        async run(t) {
          await t.click(action('docx'));
          await t.until(action('docx') + '[data-downloaded]');
          await t.scroll('[data-heading]');
        }
      }
    ],
    finish: {
      title: 'Обидва файли завантажено.',
      text: 'Таблиця розбіжностей для обліку й претензія до постачальника готові.'
    }
  });
})();
