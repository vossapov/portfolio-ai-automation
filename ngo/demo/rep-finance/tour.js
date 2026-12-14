/* Екскурсія rep-finance: ситуація → 8 кроків «Далі» → XLSX «Фінзвіт_Q3_ДЕМО.xlsx». Людина нічого не вводить. */
(function () {
  var O = window.OBRIY, F = O.fmt, G = O.grant, P = G.period;
  var R = O.receipts, bad = R.filter(function (r) { return !r.ok; });
  var taxi = bad.filter(function (r) { return r.flag === 'c4.2'; })[0];
  var food = bad.filter(function (r) { return r.flag === 'c4.5'; })[0];
  var days = F.daysFromToday(P.due);
  var people = +((food.what.match(/(\d+)\s+учасник/) || [])[1] || 1);
  var limit = +((O.rule('c4.5').text.match(/(\d+)\s*грн/) || [])[1] || 0);
  var per = Math.round(food.amount / people);

  /* .ot-say у kit — flex-контейнер: без обгортки <b> стає окремим стовпцем; один <span> тримає речення разом */
  function say(html) { return '<span>' + html + '</span>'; }

  window.OTour.start({
    id: 'rep-finance',
    storage: ['obr-rep-finance'],
    intro: {
      kicker: 'Ситуація',
      title: R.length + ' чеків треба рознести по статтях і звірити з угодою — до звіту ' + days + ' ' + F.plural(days, 'день', 'дні', 'днів'),
      text: O.person('bohdan').short + ' — бухгалтер ГО «Обрій громади». Зазвичай він переписує кожен чек у таблицю вручну, а витрати, що не відповідають угоді з Фондом, донор знаходить уже після здачі звіту — і їх доводиться повертати. Подивіться, як фінзвіт складається з фото чеків.',
      points: [
        'Чеки розпізнаються з фото й самі розносяться по статтях бюджету',
        'Кожен чек звіряється з пунктами грантової угоди',
        'План, факт і залишок — готова таблиця XLSX для звіту'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: say('Богдан сфотографував чеки за квартал і додає їх усі разом — кнопка <b>«Додати фото чеків»</b>.'),
        done: 'Фото чеків додано.',
        show: '.fn-next[data-upload]',
        run: function (t) { return t.click('.fn-next[data-upload]').then(function () { return t.until('[data-go="1"]', 6000); }); }
      },
      {
        say: say('Усі ' + R.length + ' фото завантажено. Тепер <b>«Розпізнати»</b>: система прочитає дату, постачальника й суму з кожного чека.'),
        done: 'Дату, постачальника й суму з кожного чека розпізнано.',
        show: '[data-go="1"]',
        run: function (t) { return t.click('[data-go="1"]').then(function () { return t.until('[data-go="2"]', 12000); }); }
      },
      {
        say: say('Кожен чек уже віднесено до статті бюджету — за постачальником і змістом. Якщо стаття не та, її можна змінити. Далі — <b>«Перевірити за угодою»</b>.'),
        done: 'Перевірка за угодою знайшла ' + bad.length + ' сумнівні чеки.',
        show: '.fn-row .fn-select',
        run: function (t) { return t.click('[data-go="2"]').then(function () { return t.until('[data-dec="note"][data-id="' + taxi.id + '"]', 8000); }); }
      },
      {
        say: say(bad.length + ' чеки не відповідають угоді. Перший — таксі вдень (п. 4.2). Поїздка була вимушена, тож Богдан обирає <b>«Додати пояснення»</b> і пише його для Фонду.'),
        done: 'Пояснення щодо таксі додано.',
        show: '[data-dec="note"][data-id="' + taxi.id + '"]',
        run: function (t) {
          return t.click('[data-dec="note"][data-id="' + taxi.id + '"]')
            .then(function () { return t.type('[data-note="' + taxi.id + '"]', 'Денний рейс до Нової Одеси скасували, іншого транспорту до початку заняття не було. Довідка перевізника додається.'); })
            .then(function () { return t.show('[data-outcome="' + taxi.id + '"]'); });
        }
      },
      {
        say: say('Другий — обід: ' + F.money(per) + ' на людину при ліміті ' + F.money(limit) + ' (п. 4.5). Богдан переносить різницю на власні кошти організації.'),
        done: 'Різницю за обід перенесено на власні кошти.',
        show: '[data-dec="own"][data-id="' + food.id + '"]',
        run: function (t) {
          return t.click('[data-dec="own"][data-id="' + food.id + '"]')
            .then(function () { return t.show('#fnStatus'); });
        }
      },
      {
        say: say('Обидва рішення прийнято — у грант іде лише те, що відповідає угоді або має пояснення. Тиснемо <b>«До підсумку»</b>.'),
        done: 'Відкрито підсумок по статтях.',
        show: '[data-go="3"]',
        run: function (t) { return t.click('[data-go="3"]').then(function () { return t.until('[data-approve]'); }); }
      },
      {
        say: say('План, факт і залишок по кожній статті вже пораховано, змінені статті підсвічено. Богдан перевіряє таблицю й тисне <b>«Перевірено»</b>.'),
        done: 'Таблицю перевірено.',
        show: '.fn-kpi',
        run: function (t) { return t.click('[data-approve]').then(function () { return t.until('[data-xlsx]'); }); }
      },
      {
        say: say('Фінзвіт готовий. Завантажуємо XLSX з двома аркушами: «Чеки» і «По статтях».'),
        show: '[data-xlsx]',
        btn: 'Завантажити фінзвіт',
        run: function (t) { return t.click('[data-xlsx]').then(function () { return t.wait(900); }); }
      }
    ],
    finish: {
      title: 'Фінзвіт складено з фото чеків.',
      text: R.length + ' чеків розпізнано й рознесено по статтях без ручного переписування, а спірні витрати виявлено до того, як їх побачив донор. Файл XLSX завантажено.'
    }
  });
})();
