/* Екскурсія gr-apply: ситуація → 7 кроків «Далі» → готовий DOCX. Людина нічого не вводить. */
(function () {
  var O = window.OBRIY, F = O.fmt;
  var call = O.calls[0];
  var days = F.daysFromToday(call.deadline);

  window.OTour.start({
    id: 'gr-apply',
    storage: ['obr-gr-apply'],
    intro: {
      kicker: 'Ситуація',
      title: 'До подачі заявки на 800 000 грн — ' + days + ' ' + F.plural(days, 'день', 'дні', 'днів'),
      text: 'Олена — голова ГО «Обрій громади». У добірці знайшовся грант «Освітні ініціативи громад 2027» для «Цифрової школи», але податися треба до ' + F.date(call.deadline) + '. Зазвичай перевірка вимог, бюджет і чернетка забирають кілька вечорів. Подивіться, як вона готує повну заявку за хвилини.',
      points: [
        'Перевіряє вимоги конкурсу за документами організації',
        'Збирає чернетку й бюджет із реальних показників «Обрію»',
        'Олена редагує, затверджує розділи й завантажує DOCX'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: '<span>Олена відкриває підготовку заявки. Рекомендований конкурс уже обрано — натискаємо <b>«Перевірити вимоги конкурсу»</b>.</span>',
        done: 'Вимоги перевірено: реєстрацію й досвід із молоддю підтверджено автоматично.',
        show: '#btnToCheck',
        run: function (t) {
          return t.show('[data-pick-call="g1"]')
            .then(function () { return t.click('#btnToCheck'); })
            .then(function () { return t.until('.ga-ai-box .o-source', 8000); })
            .then(function () { return t.wait(400); })
            .then(function () { return t.scroll('[data-cofund="municipality"]'); });
        }
      },
      {
        say: '<span>Реєстрацію організації та досвід із молоддю система підтвердила сама. Олена обирає співфінансування 10% через лист підтримки громад — це одразу потрапить у заявку.</span>',
        done: 'Співфінансування 10% — лист підтримки громад — додано в заявку.',
        show: '[data-cofund="municipality"]',
        run: function (t) {
          return t.click('[data-cofund="municipality"]')
            .then(function () { return t.wait(350); })
            .then(function () { return t.scroll('#btnToDraft'); });
        }
      },
      {
        say: '<span>Усі вимоги закриті. Натискаємо <b>«Зібрати чернетку заявки»</b> — помічник підготує 4 розділи з бази «Обрію».</span>',
        done: 'Чернетку з 4 розділів зібрано з бази «Обрію».',
        show: '#btnToDraft',
        run: function (t) {
          return t.click('#btnToDraft')
            .then(function () { return t.until('.ga-ai-box .o-source', 8000); })
            .then(function () { return t.wait(400); })
            .then(function () { return t.scroll('[data-approve="problem"]'); });
        }
      },
      {
        say: '<span>Чернетка готова, під кожним блоком вказано джерело. Олена переглядає й затверджує перші три текстові розділи заявки.</span>',
        done: 'Перші три розділи затверджено.',
        show: '[data-approve="problem"]',
        run: function (t) {
          return t.click('[data-approve="problem"]')
            .then(function () { return t.wait(250); })
            .then(function () { return t.click('[data-approve="goal"]'); })
            .then(function () { return t.wait(250); })
            .then(function () { return t.click('[data-approve="activities"]'); })
            .then(function () { return t.wait(300); })
            .then(function () { return t.scroll('#bud_2'); });
        }
      },
      {
        say: '<span>У бюджеті суми підтягнулися з минулого гранту. Олена коригує оренду приміщень на 76 000 грн — запит і співфінансування 10% перераховуються самі — і затверджує бюджет.</span>',
        done: 'Оренду виправлено, суми перераховано, бюджет затверджено.',
        show: '#bud_2',
        run: function (t) {
          return t.type('#bud_2', '76 000')
            .then(function () { return t.wait(350); })
            .then(function () { return t.click('[data-approve="budget"]'); })
            .then(function () { return t.wait(300); })
            .then(function () { return t.scroll('#btnFinishDraft'); });
        }
      },
      {
        say: '<span>Усі 4 розділи затверджено. Натискаємо <b>«Перейти до завантаження DOCX»</b>, щоб перевірити готовий документ.</span>',
        done: 'Усі розділи затверджено — документ зібрано.',
        show: '#btnFinishDraft',
        run: function (t) {
          return t.click('#btnFinishDraft')
            .then(function () { return t.until('#btnDownloadDocx', 6000); })
            .then(function () { return t.wait(300); });
        }
      },
      {
        say: '<span>Заявка зібрана за структурою конкурсу з правкою бюджету й обраним співфінансуванням. Завантажуємо готовий документ DOCX.</span>',
        show: '#btnDownloadDocx',
        btn: 'Завантажити заявку',
        run: function (t) {
          return t.click('#btnDownloadDocx').then(function () { return t.wait(900); });
        }
      }
    ],
    finish: {
      title: 'Грантова заявка готова до подачі.',
      text: 'Замість кількох вечорів на таблиці й чернетки — перевірені вимоги, кошторис із перерахунком і файл DOCX.'
    }
  });
})();
