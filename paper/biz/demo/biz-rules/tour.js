/* Екскурсія biz-rules: ситуація → 5 кроків → DOCX пам’ятки для каси. Людина нічого не вводить. */
(function () {
  var L = window.LUX, d = L.person('dmytro');
  var Q1 = 'Клієнт хоче повернути колеровану фарбу 2,5 л, 15 м кабелю й валик. Купував у п’ятницю, чек є. Що можна?';
  var Q2 = 'Приніс шуруповерт Dnipro-M, купував у березні — не заряджається. Що робити?';

  window.OTour.start({
    id: 'biz-rules',
    storage: ['pp-biz-rules'],
    intro: {
      kicker: 'Ситуація',
      title: 'На касі черга, а покупець хоче повернути колеровану фарбу й 15 метрів кабелю',
      text: d.name + ' — продавець-консультант «Каштану». Покупець приніс три товари з чеком і вимагає гроші назад. Правила повернення — у папці в підсобці, старший зміни на обіді, суперечка затягується. Подивіться, як Дмитро за хвилину відповідає за правилами — і збирає з цього пам’ятку для каси.',
      points: [
        'Відповідь із цитатою правил: що можна повернути, а що ні',
        'Готова фраза, як спокійно пояснити покупцю',
        'Пам’ятка для каси з двох відповідей — у DOCX'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Дмитро пише помічнику з телефона просто словами, що хоче покупець.',
        done: 'Помічник відповів за правилами: валик повертаємо, колеровану фарбу й відрізаний кабель — ні.',
        show: '#brQ',
        run: function (t) {
          return t.type('#brQ', Q1).then(function () { return t.click('[data-send]'); })
            .then(function () { return t.until('[data-add="ret"]', 8000); })
            .then(function () { return t.scroll('.br-say'); });
        }
      },
      {
        say: 'Під відповіддю — цитати з р. 3 і р. 4 правил і готова фраза для покупця. Дмитро додає відповідь у пам’ятку для каси.',
        done: 'Відповідь про повернення — у пам’ятці.',
        show: '[data-add="ret"]',
        run: function (t) { return t.click('[data-add="ret"]').then(function () { return t.show('.br-memo'); }); }
      },
      {
        say: 'Наступний покупець приніс шуруповерт, що не заряджається. Дмитро питає так само.',
        done: 'Гарантія діє до березня 2028 — помічник розписав, що робити, і відповідь теж пішла в пам’ятку.',
        show: '#brQ',
        run: function (t) {
          return t.type('#brQ', Q2).then(function () { return t.click('[data-send]'); })
            .then(function () { return t.until('[data-add="warr"]', 8000); })
            .then(function () { return t.wait(900); })
            .then(function () { return t.click('[data-add="warr"]'); });
        }
      },
      {
        say: 'Обидві відповіді в пам’ятці. Дмитро відкриває аркуш, перечитує й затверджує.',
        done: 'Пам’ятку затверджено.',
        show: '[data-go="2"]',
        run: function (t) {
          return t.click('[data-go="2"]').then(function () { return t.until('[data-approve]', 6000); })
            .then(function () { return t.scroll('.br-paper-sec:last-of-type'); })
            .then(function () { return t.wait(600); })
            .then(function () { return t.click('[data-approve]'); })
            .then(function () { return t.until('[data-docx]', 6000); });
        }
      },
      {
        say: 'Аркуш готовий: правила повернення, гарантія, фрази для покупця й пункти, звідки це взято. Завантажуємо DOCX.',
        show: '[data-docx]',
        btn: 'Завантажити пам’ятку',
        run: function (t) { return t.click('[data-docx]').then(function () { return t.wait(900); }); }
      }
    ],
    finish: {
      title: 'Відповідь за правилами — за хвилину.',
      text: 'Без папки з підсобки й суперечок на касі. Пам’ятку DOCX завантажено — її можна роздрукувати для всієї зміни.'
    }
  });
})();
