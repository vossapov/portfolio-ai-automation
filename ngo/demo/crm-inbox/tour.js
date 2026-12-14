/* Екскурсія crm-inbox: ситуація → 7 кроків → XLSX зі зверненнями. Людина нічого не вводить. */
(function () {
  'use strict';
  var O = window.OBRIY;
  var M = O.person('marta');

  window.OTour.start({
    id: 'crm-inbox',
    storage: ['obr-crm-inbox'],
    intro: {
      kicker: 'Ситуація',
      title: 'П’ятниця, 14 звернень за тиждень, і три з них не можуть чекати до понеділка',
      text: M.name + ' веде комунікації ГО «Обрій громади». Звернення приходять у Telegram, на пошту й через форму сайту: запис на заняття, волонтери, родини ветеранів, партнери, журналісти, скарги. Зазвичай Марта гортає три канали, пересилає колегам і пише кожну відповідь з нуля, а щось термінове губиться. Подивіться, як вона розбирає тиждень за кілька хвилин.',
      points: [
        'Система групує звернення за темами й ставить відповідального',
        'Позначає термінові й готує чернетки коротких відповідей',
        'Марта переглядає й підтверджує кожну відповідь, а таблицю отримує в XLSX'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Усі 14 звернень із Telegram, пошти й форми сайту вже в одному списку. Марта тисне <b>«Розібрати за темами»</b>.',
        done: 'Кожне звернення отримало тему й відповідального; три позначено терміновими.',
        show: '[data-sort]',
        run: function (t) {
          return t.click('[data-sort]')
            .then(function () { return t.until('[data-go="topics"]', 12000); })
            .then(function () { return t.show('.ci-msg.is-urgent'); });
        }
      },
      {
        say: 'Огляд за темами: зверху — термінові, нижче — шість тем з відповідальними. Під поясненням видно, за якими правилами це розкладено.',
        done: 'Марта бачить тиждень цілком і переходить до чернеток.',
        show: '[data-go="topics"]',
        run: function (t) {
          return t.click('[data-go="topics"]')
            .then(function () { return t.show('.ci-urgent'); })
            .then(function () { return t.until('#ciWhy .o-source', 6000); })
            .then(function () { return t.scroll('#ciWhy'); })
            .then(function () { return t.wait(1600); })
            .then(function () { return t.click('[data-go="drafts"]'); })
            .then(function () { return t.until('[data-approve="m12"]', 6000); });
        }
      },
      {
        say: 'Перша — скарга батька з Очакова. Помічник пояснює причину з журналу заходів і пропонує, що змінити. Марта додає речення від себе й тисне <b>«Підтвердити й надіслати»</b>.',
        done: 'Відповідь на скаргу доповнено й надіслано після підтвердження.',
        show: '[data-edit]',
        run: function (t) {
          return t.click('[data-edit]')
            .then(function () { return t.wait(900); })
            .then(function () { return t.click('[data-approve="m12"]'); });
        }
      },
      {
        say: 'Ще два термінові: родині ветерана потрібен юрист до 15 грудня, а журналістка чекає коментар до суботи. Марта перевіряє чернетки й підтверджує.',
        done: 'Усі три термінові звернення отримали відповідь у п’ятницю.',
        show: '[data-approve="m7"]',
        run: function (t) {
          return t.wait(600).then(function () { return t.click('[data-approve="m7"]'); })
            .then(function () { return t.until('[data-approve="m13"]', 6000); })
            .then(function () { return t.wait(900); })
            .then(function () { return t.click('[data-approve="m13"]'); });
        }
      },
      {
        say: 'Типові звернення йдуть пакетом: чотири запити про запис, два про допомогу, два від волонтерів, дві пропозиції партнерства. Реклама — в архів.',
        done: 'Усі чернетки переглянуто й підтверджено.',
        run: function (t) {
          return ['t-zapys', 't-help', 't-vol', 't-part', 't-other'].reduce(function (p, k) {
            return p.then(function () { return t.until('[data-approve="' + k + '"]', 6000); })
              .then(function () { return t.wait(500); })
              .then(function () { return t.click('[data-approve="' + k + '"]'); });
          }, Promise.resolve());
        }
      },
      {
        say: 'Лишається зібрати таблицю тижня для команди. Марта тисне <b>«Сформувати таблицю»</b>.',
        done: 'Підсумок тижня за темами готовий.',
        show: '[data-go="done"]',
        run: function (t) { return t.click('[data-go="done"]').then(function () { return t.until('[data-xlsx]', 6000); }); }
      },
      {
        say: 'У таблиці всі 14 звернень: тема, терміновість, відповідальний, статус і текст відповіді. Завантажуємо XLSX.',
        show: '[data-xlsx]',
        btn: 'Завантажити таблицю',
        run: function (t) { return t.click('[data-xlsx]').then(function () { return t.wait(900); }); }
      }
    ],
    finish: {
      title: 'Тиждень звернень розібрано за кілька хвилин.',
      text: 'Ніхто не чекає до понеділка, а кожну відповідь перевірила людина. Таблицю XLSX завантажено.'
    }
  });
})();
