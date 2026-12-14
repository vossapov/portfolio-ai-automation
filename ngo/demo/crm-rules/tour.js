/* Екскурсія crm-rules: ситуація → 6 кроків «Далі» → DOCX-довідка з цитатами пунктів. Людина нічого не вводить. */
(function () {
  var O = window.OBRIY, F = O.fmt;
  var hack = O.events.filter(function (e) { return e.id === 'e5'; })[0];
  var hDays = F.daysFromToday(hack.date);

  /* під час екскурсії мобільна шторка документа стоїть над панеллю гіда */
  function guideH() {
    var g = document.querySelector('.ot-guide');
    document.documentElement.style.setProperty('--ot-guide-h', (g ? g.offsetHeight : 150) + 'px');
  }

  window.OTour.start({
    id: 'crm-rules',
    storage: ['obr-crm-rules'],
    intro: {
      kicker: 'Ситуація',
      title: 'Хакатон через ' + hDays + ' ' + F.plural(hDays, 'день', 'дні', 'днів') + ': чи можна купити піцу з гранту і скільки?',
      text: 'Марта з комунікацій замовляє їжу для ' + hack.expected + ' підлітків і питає Олену, чи покриє це грант. Зазвичай Олена гортає 30 сторінок угоди або пише Ірині й чекає відповіді. Помилка коштує дорого: донор не прийме чек, і витрату доведеться покривати з власних коштів. Подивіться, як помічник відповідає за хвилину — з точним пунктом договору.',
      points: [
        'Питання своїми словами — відповідь із дослівною цитатою пункту',
        'Якщо в документах такого немає, помічник так і каже',
        'Перевірена відповідь зберігається як довідка для команди'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Помічник знає лише документи «Обрію»: грантову угоду й два внутрішні положення. Олена пише питання своїми словами й тисне <b>«Запитати»</b>.',
        done: 'Помічник відповів і дослівно процитував пункт угоди.',
        show: '#q',
        run: function (t) {
          return t.show('.ru-docs')
            .then(function () { return t.type('#q', 'Чи покриває грант піцу й сік на хакатоні?'); })
            .then(function () { return t.click('#send'); })
            .then(function () { return t.until('.ru-open', 8000); })
            .then(function () { return t.wait(300); })
            .then(function () { return t.show('.ru-quote'); });
        }
      },
      {
        say: 'Так, але до 150 грн на людину — для ' + hack.expected + ' учасників це до ' + F.money(150 * hack.expected) + '. Під відповіддю дослівний пункт угоди. Ще одне часте питання — про <b>таксі</b>.',
        done: 'Про таксі — теж відповідь із пунктом угоди.',
        show: '#chips [data-q*="таксі"]',
        run: function (t) {
          return t.click('#chips [data-q*="таксі"]')
            .then(function () { return t.until(function () { return document.querySelectorAll('.ru-quote').length === 2; }, 8000); })
            .then(function () { return t.wait(300); })
            .then(function () { return t.show(document.querySelectorAll('.ru-quote')[1]); });
        }
      },
      {
        say: 'А якщо спитати про те, чого в документах немає? Помічник не вигадує — чесно каже «такого немає» і радить, кого запитати.',
        done: 'Помічник не вигадав відповідь: сказав, що в документах цього немає, і порадив, кого спитати.',
        show: '#q',
        run: function (t) {
          return t.type('#q', 'Чи можна взяти собаку на захід?')
            .then(function () { return t.click('#send'); })
            .then(function () { return t.until('.ru-badge-none', 8000); })
            .then(function () { return t.wait(300); })
            .then(function () { return t.show(document.querySelector('.ru-badge-none').closest('.o-ai-bubble')); });
        }
      },
      {
        say: 'Повернімося до піци. Джерело під відповіддю відкриває весь документ — кнопка <b>«Відкрити»</b>. Потрібний пункт підсвічено, сусідні умови видно поруч.',
        done: 'Документ відкрито, пункт 4.5 підсвічено.',
        show: '.ru-open',
        run: function (t) {
          guideH();
          return t.click('.ru-open').then(function () { return t.until('.ru-clause.is-hi', 6000); })
            .then(function () { return t.wait(450); })
            .then(function () { return t.show('.ru-clause.is-hi'); });
        }
      },
      {
        say: 'Пункт 4.5 збігається з відповіддю. Олена тисне <b>«Перевірено — зберегти довідку»</b>: без її перевірки довідка не зберігається.',
        done: 'Довідку перевірено й збережено.',
        show: '#approve',
        run: function (t) { guideH(); return t.click('#approve').then(function () { return t.until('#docx', 6000); }); }
      },
      {
        say: 'Довідка містить усі питання, відповіді й цитати пунктів з назвою документа. Завантажуємо її, щоб переслати Марті.',
        show: '#docx',
        btn: 'Завантажити довідку',
        run: function (t) { return t.click('#docx').then(function () { return t.wait(900); }); }
      }
    ],
    finish: {
      title: 'Відповідь із джерелом за хвилину.',
      text: 'Марта знає ліміт на піцу, Олена — що таксі вдень грант не покриє, а довідка DOCX з цитатами пунктів уже в команди. Не довелося гортати угоду чи чекати Ірину.'
    }
  });
})();
