/* Екскурсія gr-pipeline: ситуація → 5 кроків «Далі» → оновлена воронка й календар .ics. Людина нічого не вводить. */
(function () {
  var O = window.OBRIY, F = O.fmt;
  var call = O.calls[0];
  var days = F.daysFromToday(call.deadline);

  window.OTour.start({
    id: 'gr-pipeline',
    storage: ['obr-gr-pipeline'],
    intro: {
      kicker: 'Ситуація',
      title: 'У воронці 5 конкурсів, а до дедлайну — ' + days + ' ' + F.plural(days, 'день', 'дні', 'днів'),
      text: 'Олена — голова ГО «Обрій громади». Коли команда веде кілька грантів одночасно, заявки губляться між чатами й таблицями, а про дедлайн згадують в останній день. Зазвичай доводиться вручну перевіряти відповідальних і строки. Подивіться, як воронка сама планує роботу й нагадування.',
      points: [
        'Усі конкурси на одній дошці: від «Знайдено» до «Результат»',
        'Радить відповідального і ставить нагадування за 7, 3 і 1 день',
        'Показує повідомлення в Telegram і формує календар (.ics)'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: '<span>Олена відкриває воронку конкурсів. У колонці «Знайдено» чекає «Освітні ініціативи громад 2027» — натискаємо <b>«Взяти в роботу →»</b>.</span>',
        done: 'Конкурс узято в роботу, помічник запропонував відповідальну.',
        show: '[data-move-next="g1"]',
        run: function (t) {
          return t.click('[data-move-next="g1"]')
            .then(function () { return t.until('.gp-ai-box .o-source', 8000); })
            .then(function () { return t.wait(450); })
            .then(function () { return t.scroll('#btnConfirmPrep'); });
        }
      },
      {
        say: '<span>Помічник перевірив завантаження команди й запропонував Олену, бо Ірина закриває звіт, а Андрій веде хакатон. Натискаємо <b>«Затвердити і створити нагадування»</b>.</span>',
        done: 'Олену призначено, нагадування створено.',
        show: '#btnConfirmPrep',
        run: function (t) {
          return t.show('[data-owner="olena"]')
            .then(function () { return t.click('#btnConfirmPrep'); })
            .then(function () { return t.until('#btnAckTg', 6000); })
            .then(function () { return t.wait(350); })
            .then(function () { return t.scroll('#btnAckTg'); });
        }
      },
      {
        say: '<span>У календарі зібралися всі 6 нагадувань для конкурсів у роботі, а поруч — прев’ю повідомлення в Telegram. Олена натискає <b>«Прийняти в роботу»</b> для найближчого нагадування.</span>',
        done: 'Нагадування прийнято просто з Telegram.',
        show: '#btnAckTg',
        run: function (t) {
          return t.click('#btnAckTg')
            .then(function () { return t.wait(400); })
            .then(function () { return t.scroll('[data-rem-key="g1:1"]'); });
        }
      },
      {
        say: '<span>Переглянемо й нагадування за 1 день до дедлайну — бот заздалегідь попередить подати заявку на портал до 18:00.</span>',
        done: 'Перед дедлайном бот ще раз нагадає подати заявку.',
        show: '[data-rem-key="g1:1"]',
        run: function (t) {
          return t.click('[data-rem-key="g1:1"]')
            .then(function () { return t.wait(450); })
            .then(function () { return t.scroll('#btnDownloadIcs'); });
        }
      },
      {
        say: '<span>Усі дати й відповідальні зафіксовані в оновленій воронці. Завантажуємо файл календаря (.ics), щоб додати дедлайни в робочий календар команди.</span>',
        show: '#btnDownloadIcs',
        btn: 'Завантажити календар',
        run: function (t) {
          return t.click('#btnDownloadIcs').then(function () { return t.wait(900); });
        }
      }
    ],
    finish: {
      title: 'Воронка оновлена, а нагадування налаштовані.',
      text: 'Жоден дедлайн не загубиться в чатах: відповідальна призначена, бот готовий, файл календаря (.ics) завантажено.'
    }
  });
})();
