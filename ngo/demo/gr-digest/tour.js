/* Екскурсія gr-digest: ситуація → 6 кроків «Далі» → затверджена добірка й файл. Людина нічого не вводить. */
(function () {
  var O = window.OBRIY, F = O.fmt;
  var topCall = O.calls[0];
  var days = F.daysFromToday(topCall.deadline);

  window.OTour.start({
    id: 'gr-digest',
    storage: ['obr-gr-digest'],
    intro: {
      kicker: 'Ситуація',
      title: '214 оголошень на 37 сайтах, а до дедлайну — ' + days + ' ' + F.plural(days, 'день', 'дні', 'днів'),
      text: 'Олена — голова ГО «Обрій громади». Щотижня треба перевіряти десятки порталів донорів, щоб не проґавити грант для «Цифрової школи» чи ветеранських родин. Зазвичай це забирає пів дня, бо більшість конкурсів не з того регіону або не тієї теми. Подивіться, як помічник збирає готову добірку за хвилину.',
      points: [
        'Переглядає 37 джерел і лишає лише підхожі конкурси',
        'Показує оцінку збігу, дедлайн і пояснення, чому грант ваш',
        'Олена затверджує «Обрані» й отримує добірку в Telegram'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: '<span>Олена відкриває пошук конкурсів. Теми програм «Обрію», регіон і сума вже підставлені — лишається натиснути <b>«Зібрати добірку»</b>.</span>',
        done: 'Помічник переглянув 214 оголошень і відібрав 4 конкурси.',
        show: '#btnStartScan',
        run: function (t) {
          return t.show('#regionSelect')
            .then(function () { return t.click('#btnStartScan'); })
            .then(function () { return t.until('.gd-ai-box .o-source', 10000); })
            .then(function () { return t.wait(450); })
            .then(function () { return t.scroll('[data-fav="g2"]'); });
        }
      },
      {
        say: '<span>Помічник переглянув 214 оголошень із 37 джерел і відібрав 4 конкурси з поясненнями. Перший уже в обраних — Олена додає другий, <b>«Підтримка ветеранських родин»</b>.</span>',
        done: '«Підтримку ветеранських родин» додано в обрані.',
        show: '[data-fav="g2"]',
        run: function (t) {
          return t.click('[data-fav="g2"]')
            .then(function () { return t.wait(350); })
            .then(function () { return t.scroll('#rejectedDetails summary'); });
        }
      },
      {
        say: '<span>Два нерелевантні конкурси система відсіяла сама — можна розгорнути список і перевірити причини, щоб нічого не загубити.</span>',
        done: 'Видно, які конкурси відсіяно і чому.',
        show: '#rejectedDetails summary',
        run: function (t) {
          return t.click('#rejectedDetails summary').then(function () { return t.wait(600); });
        }
      },
      {
        say: '<span>Добірку перевірено. Натискаємо <b>«Надіслати в Telegram»</b>, щоб подивитися, як вона приходить у робочий чат щоп’ятниці.</span>',
        done: 'Добірка прийшла в робочий чат Telegram.',
        show: '#btnSendTg',
        run: function (t) {
          return t.click('#btnSendTg')
            .then(function () { return t.until('#btnApproveDigest', 6000); })
            .then(function () { return t.wait(450); })
            .then(function () { return t.scroll('#btnApproveDigest'); });
        }
      },
      {
        say: '<span>У Telegram видно короткий список і кнопки вибору. Олена натискає <b>«Затвердити обрані конкурси»</b>, щоб передати їх у підготовку.</span>',
        done: 'Обрані конкурси затверджено й передано в підготовку.',
        show: '#btnApproveDigest',
        run: function (t) {
          return t.click('#btnApproveDigest')
            .then(function () { return t.until('.gd-approved-banner', 6000); })
            .then(function () { return t.scroll('#btnDownloadTxt'); });
        }
      },
      {
        say: '<span>Обрані конкурси затверджено. Завантажуємо текстову добірку, щоб зберегти її до щотижневої наради команди.</span>',
        show: '#btnDownloadTxt',
        btn: 'Завантажити добірку',
        run: function (t) {
          return t.click('#btnDownloadTxt').then(function () { return t.wait(900); });
        }
      }
    ],
    finish: {
      title: 'Тижнева добірка готова й затверджена.',
      text: 'Замість пів дня на сайтах донорів — 4 підхожі конкурси в Telegram і готовий файл для команди.'
    }
  });
})();
