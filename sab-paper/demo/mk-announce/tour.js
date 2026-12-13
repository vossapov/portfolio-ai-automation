/* Екскурсія mk-announce: ситуація → 6 кроків «Далі» → готова афіша PNG. Людина нічого не вводить. */
(function () {
  'use strict';
  var O = window.OBRIY, F = O.fmt;
  var ev = O.events.filter(function (e) { return e.id === 'e5'; })[0];
  var days = F.daysFromToday(ev.date);
  var evName = ev.title.charAt(0).toLowerCase() + ev.title.slice(1);

  window.OTour.start({
    id: 'mk-announce',
    storage: ['obr-mk-announce'],
    intro: {
      kicker: 'Ситуація',
      title: 'Через ' + days + ' ' + F.plural(days, 'день', 'дні', 'днів') + ' подія на ' + ev.expected + ' учасників, а афіші й допису ще немає',
      text: 'Марта Левченко веде комунікації ГО «Обрій громади». На неділю, ' + F.date(ev.date) + ', у Білій Церкві заплановано ' + evName + ' — треба терміново випустити допис, афішу A3 для друку та сторіз із логотипом донора за договором. Зазвичай це пів дня листування з дизайнером і звірки вимог гранту — подивіться, як Марта готує весь набір за кілька хвилин.',
      points: [
        'Система бере дату, час і місце з календаря та сама ставить логотип Фонду за угодою',
        'Афіша A3, сторіз і макет допису оновлюються просто під час редагування заголовка',
        'Автоматична перевірка стежить за згадкою донора й тоном брендбуку'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Марта відкриває розділ анонсів. Найближчу подію з календаря «Обрію» вже підставлено з датою, часом і місцем — лишається натиснути <b>«Далі»</b>.',
        done: 'Подію з календаря обрано.',
        show: '[data-act="next"]',
        run: function (t) {
          return t.show('[data-pick="event"][data-id="e5"]')
            .then(function () { return t.click('[data-act="next"]'); })
            .then(function () { return t.until('[data-pick="audience"][data-id="parents"]', 6000); });
        }
      },
      {
        say: 'Цей анонс піде в батьківські спільноти громади — від вибору аудиторії залежать початок тексту й заклик до дії. Марта обирає <b>«Батьки підлітків»</b> і тисне <b>«Далі»</b>.',
        done: 'Аудиторію обрано: батьки підлітків.',
        show: '[data-pick="audience"][data-id="parents"]',
        run: function (t) {
          return t.click('[data-pick="audience"][data-id="parents"]')
            .then(function () { return t.wait(220); })
            .then(function () { return t.click('[data-act="next"]'); })
            .then(function () { return t.until('[data-act="generate"]', 6000); });
        }
      },
      {
        say: 'Головний акцент для батьків уже підібрано: участь безкоштовна, досвід не потрібен. Марта натискає <b>«Створити набір»</b> — система збирає тексти й макети за брендбуком і грантовою угодою.',
        done: 'Набір зібрано: афіша, сторіз і текст за брендбуком.',
        show: '[data-act="generate"]',
        run: function (t) {
          return t.show('[data-pick="idea"][data-id="free"]')
            .then(function () { return t.click('[data-act="generate"]'); })
            .then(function () { return t.until('#fHeadline', 8000); })
            .then(function () { return t.wait(360); });
        }
      },
      {
        say: 'Помічник додав рівновеликий логотип і згадку Фонду за п. 6.1 угоди. Марта уточнює заголовок — афіша поруч оновлюється наживо — і відкриває вкладку <b>«Сторіз 9:16»</b>.',
        done: 'Заголовок уточнено, афіша оновилась, відкрито сторіз.',
        show: '#fHeadline',
        run: function (t) {
          return t.type('#fHeadline', 'Хакатон «Громада онлайн» 2026')
            .then(function () { return t.wait(300); })
            .then(function () { return t.click('[data-tab="story"]'); })
            .then(function () { return t.wait(400); });
        }
      },
      {
        say: 'Усі вимоги виконано: логотип донора, згадка Фонду в тексті й тон звертання на «ви» позначені зеленим. Марта переглядає макет у вкладці <b>«Допис»</b> і тисне <b>«Затвердити набір»</b>.',
        done: 'Набір затверджено.',
        show: '[data-tab="post"]',
        run: function (t) {
          return t.click('[data-tab="post"]')
            .then(function () { return t.wait(450); })
            .then(function () { return t.show('#mkChecks'); })
            .then(function () { return t.click('[data-act="approve"]'); })
            .then(function () { return t.until('[data-dl="poster"]', 6000); })
            .then(function () { return t.wait(320); });
        }
      },
      {
        say: 'Набір затверджено: готові друкована афіша A3, вертикальна сторіз і текст для соцмереж із хештегами. Натискаємо <b>«Завантажити афішу»</b>.',
        show: '[data-dl="poster"]',
        btn: 'Завантажити афішу',
        run: function (t) {
          return t.click('[data-dl="poster"]')
            .then(function () { return t.until('[data-dl="poster"]', 15000); })
            .then(function () { return t.wait(500); });
        }
      }
    ],
    finish: {
      title: 'Набір анонсу готовий за кілька хвилин.',
      text: 'Замість пів дня верстки й звірок із договором Марта отримала афішу A3, сторіз і перевірений текст допису з маркуванням донора. Файл афіші завантажено.'
    }
  });
})();
