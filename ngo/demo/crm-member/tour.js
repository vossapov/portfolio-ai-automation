/* Екскурсія crm-member: ситуація → 7 кроків «Далі» → картка, показник гранту й XLSX-список. Людина нічого не вводить. */
(function () {
  var O = window.OBRIY, F = O.fmt;
  var hack = O.events.filter(function (e) { return e.id === 'e5'; })[0];
  var teens = O.grant.indicators[0];

  /* підпис «пальцем»: синтетичні pointer-події по канвасу, лінія малюється наживо */
  function sign(t) {
    return t.show('#sig').then(function () {
      var c = document.getElementById('sig'), r = c.getBoundingClientRect();
      var pts = [];
      for (var i = 0; i <= 60; i++) {
        var k = i / 60, x = 0.1 + 0.8 * k;
        pts.push([r.left + r.width * x, r.top + r.height * (0.55 - 0.22 * Math.sin(k * Math.PI * 5) * (1 - k * 0.4))]);
      }
      function ev(type, p) { c.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: p[0], clientY: p[1], buttons: type === 'pointerup' ? 0 : 1 })); }
      ev('pointerdown', pts[0]);
      return pts.slice(1).reduce(function (p, pt) { return p.then(function () { ev('pointermove', pt); return t.wait(14); }); }, Promise.resolve())
        .then(function () { ev('pointerup', pts[pts.length - 1]); return t.wait(300); });
    });
  }

  window.OTour.start({
    id: 'crm-member',
    storage: ['obr-crm-member'],
    intro: {
      kicker: 'Ситуація',
      title: 'За два дні хакатон, зареєстровано ' + hack.expected + ' підлітків — і заявки досі приходять',
      text: 'Андрій — координатор «Цифрової школи». Зазвичай кожну заявку він переписує з паперу в таблицю, окремо збирає згоди батьків на фото, а наприкінці кварталу вручну рахує, скільки підлітків пройшли навчання для звіту донору. Подивіться, як новий учасник реєструється з телефона, а все інше система робить сама.',
      points: [
        'Реєстрація з телефона: три короткі екрани і згода батьків з підписом',
        'Картка учасника в базі — без переписування',
        'Відмітка присутності сама оновлює показник гранту'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Ярина побачила афішу й відкрила форму на телефоні. Перший екран — три питання: ім’я, вік і громада. Громаду вже підставлено за місцем хакатону.',
        done: 'Ярина заповнила перший екран: ім’я, вік і громаду.',
        show: '#name',
        run: function (t) {
          return t.type('#name', 'Ярина Коваленко')
            .then(function () { return t.click('[data-g="age"][data-v="15"]'); })
            .then(function () { return t.show('[data-g="community"][aria-pressed="true"]'); })
            .then(function () { return t.click('#f .js-primary'); })
            .then(function () { return t.until('#parent', 6000); });
        }
      },
      {
        say: 'Контакти батьків. Телефон одразу форматується, а відповідь про ноутбук координатор побачить у списку — знатиме, скільки техніки везти.',
        done: 'Контакти батьків внесено, телефон відформатовано.',
        show: '#parent',
        run: function (t) {
          return t.type('#parent', 'Оксана Коваленко')
            .then(function () { return t.type('#phone', '0000000000'); })
            .then(function () { return t.show('[data-g="laptop"][aria-pressed="true"]'); })
            .then(function () { return t.click('#f .js-primary'); })
            .then(function () { return t.until('#agree', 6000); });
        }
      },
      {
        say: 'Згода батьків — частина реєстрації. Мама ставить галочку, згоду на фото лишає, розписується пальцем і тисне <b>«Зареєструвати»</b>.',
        done: 'Мама дала згоду й підписала її — Ярину зареєстровано.',
        show: '#agree',
        run: function (t) {
          return t.click('#agree')
            .then(function () { return sign(t); })
            .then(function () { return t.click('#f .js-primary'); })
            .then(function () { return t.until('.me-card', 6000); });
        }
      },
      {
        say: 'В «Обрії» вже з’явилася картка Ярини: дані, заходи й згода. Відкриємо вкладку <b>«Згода на фото»</b> — там підпис і пункт угоди, на який спирається правило.',
        done: 'Відкрито згоду на фото: підпис і пункт угоди поруч.',
        show: '[data-tab="photo"]',
        run: function (t) { return t.click('[data-tab="photo"]').then(function () { return t.show('.me-consent'); }); }
      },
      {
        say: 'Тепер список хакатону — кнопка <b>«Відкрити список хакатону»</b>. Лічильник учасників оновиться сам.',
        done: 'Ярина вже в списку хакатону, лічильник оновився сам.',
        show: '#toEvent',
        run: function (t) {
          return t.click('#toEvent').then(function () { return t.until('#presentMe', 6000); })
            .then(function () { return t.wait(700); })
            .then(function () { return t.show('.me-counter'); });
        }
      },
      {
        say: 'Неділя, день хакатону. Андрій відмічає присутність Ярини — і система сама додає її до показника «' + teens.name + '»: ' + teens.done + ' → ' + (teens.done + 1) + '. Хто вже навчався раніше, вдруге не рахується.',
        done: 'Присутність відмічено — показник «' + teens.name + '» тепер ' + (teens.done + 1) + '.',
        show: '#presentMe',
        run: function (t) {
          return t.click('#presentMe').then(function () { return t.until('#xlsx', 6000); })
            .then(function () { return t.wait(500); })
            .then(function () { return t.show('#ind'); });
        }
      },
      {
        say: 'Список учасників із присутністю й згодами на фото донор просить у додатках до звіту. Завантажуємо його.',
        show: '#xlsx',
        btn: 'Завантажити список',
        run: function (t) { return t.click('#xlsx').then(function () { return t.wait(900); }); }
      }
    ],
    finish: {
      title: 'Учасника зареєстровано без паперу.',
      text: 'Картка зі згодою батьків у базі, у списку хакатону 41 людина, показник гранту оновився сам, XLSX для звіту завантажено. Андрію не довелося нічого переписувати.'
    }
  });
})();
