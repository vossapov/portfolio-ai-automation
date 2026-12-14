/* Екскурсія it-ask: ситуація → 6 кроків → довідка DOCX. Людина нічого не вводить. */
(function () {
  var L = window.LIKHTAR, F = L.fmt;
  var anna = L.person('anna');
  var days = F.daysFromToday('2026-12-22');

  window.OTour.start({
    id: 'it-ask',
    storage: ['pp-it-ask'],
    intro: {
      kicker: 'Ситуація',
      title: 'Кнопка покупки для зимового магазину, а правила — у ' + L.guides.length + ' різних гайдах',
      text: 'Анна — UI/UX-дизайнерка студії «Ліхтар Games». До здачі макетів ' + days + ' ' + F.plural(days, 'день', 'дні', 'днів') + ', і їй треба швидко знати, якого кольору кнопка покупки і як назвати її шари. Зазвичай це пошук по п’яти документах або питання в чат арт-лідці. Подивіться, як вона питає помічника.',
      points: [
        'Відповідь з цитатою гайду й кольорами токенів',
        'Чого немає в гайдах — помічник не вигадує, а радить спитати Софію',
        'Корисні відповіді складаються в довідку DOCX'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Анна питає: <b>«Який колір для кнопки покупки?»</b> Помічник шукає в бренд-гайді й UI-гайді.',
        done: 'Відповідь із цитатою гайду, кольорами токенів і перевіркою контрасту.',
        show: '#iaInput',
        run: function (t) {
          return t.type('#iaInput', 'Який колір для кнопки покупки?')
            .then(function () { return t.click('[data-send]'); })
            .then(function () { return t.until('[data-pin="color"]', 8000); })
            .then(function (el) { return t.scroll(el.closest('.o-ai')); });
        }
      },
      {
        say: 'Анна додає відповідь у довідку й питає, як назвати шар кнопки в натиснутому стані.',
        done: 'Помічник назвав шар за правилами неймінгу й знайшов у макеті шар із неправильною назвою.',
        show: '[data-pin="color"]',
        run: function (t) {
          return t.click('[data-pin="color"]')
            .then(function () { return t.type('#iaInput', 'Як назвати шар кнопки покупки в натиснутому стані?'); })
            .then(function () { return t.click('[data-send]'); })
            .then(function () { return t.until('[data-pin="name"]', 8000); })
            .then(function (el) { return t.scroll(el.closest('.o-ai')); });
        }
      },
      {
        say: 'Ще одне питання — про анімацію поп-апу після покупки. Такого в гайдах немає.',
        done: 'Помічник чесно сказав, що в гайдах відповіді немає, і запропонував спитати Софію.',
        show: '[data-pin="name"]',
        run: function (t) {
          return t.click('[data-pin="name"]')
            .then(function () { return t.click('[data-q="anim"]'); })
            .then(function () { return t.until('[data-ask-sofia]', 8000); })
            .then(function (el) { return t.scroll(el.closest('.o-ai')); });
        }
      },
      {
        say: 'Анна надсилає питання арт-лідці Софії. Воно потрапить у довідку як відкрите.',
        done: 'Питання надіслано Софії.',
        show: '[data-ask-sofia]',
        run: function (t) { return t.click('[data-ask-sofia]').then(function () { return t.wait(500); }); }
      },
      {
        say: 'Відкриваємо довідку: дві відповіді з джерелами й одне відкрите питання.',
        done: 'Довідку зібрано.',
        show: '[data-go-ref]',
        run: function (t) { return t.click('[data-go-ref]').then(function () { return t.until('[data-docx]'); }); }
      },
      {
        say: 'Довідка готова — її можна покласти у вікі відділу або надіслати новенькій. Завантажуємо DOCX.',
        show: '[data-docx]',
        btn: 'Завантажити довідку',
        run: function (t) { return t.click('[data-docx]').then(function () { return t.wait(900); }); }
      }
    ],
    finish: {
      title: 'Відповіді за хвилину, а не за пів дня пошуку.',
      text: 'Кожна — з джерелом у гайдах, а чого там немає, помічник не вигадує. Файл DOCX завантажено.'
    }
  });
})();
