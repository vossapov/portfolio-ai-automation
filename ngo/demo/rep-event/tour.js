/* Екскурсія rep-event: ситуація → 8 кроків «Далі» → запис заходу й XLSX зі списком присутніх. Людина нічого не вводить. */
(function () {
  var O = window.OBRIY, F = O.fmt;
  var ev = O.events.filter(function (e) { return e.id === 'e1'; })[0];
  var ago = Math.abs(F.daysFromToday(ev.date));
  var town = ev.place.split(',')[0];
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var absent = O.participants.filter(function (p) { return p.id === 'p07'; })[0];
  var noConsent = O.participants.filter(function (p) { return p.id === 'p04'; })[0];

  /* Екран телефона на десктопі прокручується всередині рамки — спершу показуємо елемент там, потім веде курсор. */
  function into(t, sel) {
    return t.until(sel).then(function (el) {
      var body = document.getElementById('evBody');
      if (body && body.contains(el) && body.scrollHeight > body.clientHeight) {
        var top = el.offsetTop - body.offsetTop - body.clientHeight / 2 + el.offsetHeight / 2;
        body.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
        return t.wait(450);
      }
      return t.wait(0);
    });
  }
  function noteFilled() { var n = document.getElementById('evNote'); return !!(n && n.value.trim().length > 20); }

  /* .ot-say у kit — flex-контейнер: без обгортки <b> стає окремим стовпцем; один <span> тримає речення разом */
  function say(html) { return '<span>' + html + '</span>'; }

  window.OTour.start({
    id: 'rep-event',
    storage: ['obr-rep-event'],
    intro: {
      kicker: 'Ситуація',
      title: 'Майстерню в ' + (town === 'Очаків' ? 'Очакові' : town) + ' провели ' + ago + ' ' + F.plural(ago, 'день', 'дні', 'днів') + ' тому, а в звіті її досі немає',
      text: O.person('andrii').short + ' — координатор «Цифрової школи». Після заходу в нього лишаються список на папері, фото в телефоні й нотатки «на потім», а Ірина потім тижнями збирає їх для звіту донору. Ще й треба вручну перевірити, на кого з дітей немає згоди батьків на фото. Подивіться, як він фіксує захід з телефона за хвилину.',
      points: [
        'Присутні відмічаються зі списку реєстрації',
        'Згоди батьків на фото перевіряються самі',
        'Захід одразу потрапляє в чернетку звіту донору'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: say('Андрій відкриває застосунок на телефоні. Система вже підставила захід, який він провів і ще не зафіксував. Він тисне <b>«Так, цей захід»</b>.'),
        done: 'Захід підтверджено.',
        show: '.ev-next[data-go="1"]',
        run: function (t) { return t.click('.ev-next[data-go="1"]').then(function () { return t.until('[data-kid]'); }); }
      },
      {
        say: say('Список присутніх підтягнувся з реєстрації — відмічено всіх. ' + absent.name.split(' ')[0] + ' сьогодні не прийшла, тож Андрій знімає її відмітку й тисне <b>«Далі»</b>.'),
        done: 'Присутність відмічено: ' + absent.name.split(' ')[0] + ' — відсутня.',
        show: '[data-kid="' + absent.id + '"]',
        run: function (t) {
          var sel = '[data-kid="' + absent.id + '"]';
          return into(t, sel).then(function () { return t.click(sel); })
            .then(function () { return t.show('.ev-count'); })
            .then(function () { return t.click('.ev-next[data-go="1"]'); })
            .then(function () { return t.until('.ev-next[data-add-photos]'); });
        }
      },
      {
        say: say('Андрій додає 6 фото із заходу. Система звіряє кожну дитину в кадрі зі згодою батьків у її картці.'),
        done: 'Фото додано, діти в кадрі звірені зі згодами.',
        show: '.ev-next[data-add-photos]',
        run: function (t) {
          return t.click('.ev-next[data-add-photos]')
            .then(function () { return t.until('.ev-blur', 10000); })
            .then(function () { return t.until('.ev-next[data-go="1"]', 6000); })
            .then(function () { return into(t, '.ev-photo.is-flag'); });
        }
      },
      {
        say: say('На одному фото — ' + noConsent.name + ', згоди батьків немає. Обличчя вже розмито, тож у звіт і соцмережі фото піде без ризику. Андрій тисне <b>«Перевірено»</b>.'),
        done: 'Фото без згоди перевірено — обличчя розмито.',
        show: '.ev-photo.is-flag',
        run: function (t) {
          return into(t, '#evChat').then(function () { return t.show('#evChat .o-ai-bubble'); })
            .then(function () { return t.click('.ev-next[data-go="1"]'); })
            .then(function () { return t.until('[data-voice]'); });
        }
      },
      {
        say: say('Заняття й нові учасники зараховуються в показники гранту перемикачами. Нотатку «що вдалося» Андрій просто надиктовує.'),
        done: 'Показники відмічено, нотатку надиктовано.',
        show: '[data-voice]',
        run: function (t) {
          return into(t, '[data-voice]').then(function () { return t.click('[data-voice]'); })
            .then(function () { return t.until(function () { return noteFilled(); }, 6000); })
            .then(function () { return t.show('#evNote'); });
        }
      },
      {
        say: say('Текст нотатки з’явився сам — за потреби його можна підправити. Андрій тисне <b>«Зафіксувати захід»</b>.'),
        done: 'Захід зафіксовано.',
        show: '[data-save]',
        run: function (t) { return t.click('[data-save]').then(function () { return t.until('[data-approve]', 8000); }); }
      },
      {
        say: say('Система склала абзац для розділу «Проведені заходи», показала, як зміняться показники, і що піде в додатки. Андрій тисне <b>«Затвердити запис»</b>.'),
        done: 'Запис затверджено — Ірина бачить його в чернетці звіту.',
        show: '[data-approve]',
        run: function (t) {
          return into(t, '#evPara').then(function () { return t.show('#evPara .o-ai-bubble'); })
            .then(function () { return t.click('[data-approve]'); })
            .then(function () { return t.until('[data-xlsx]'); });
        }
      },
      {
        say: say('Запис затверджено — Ірина вже бачить захід у чернетці звіту. Для додатка до звіту завантажуємо список присутніх.'),
        show: '[data-xlsx]',
        btn: 'Завантажити список',
        run: function (t) { return t.click('[data-xlsx]').then(function () { return t.wait(900); }); }
      }
    ],
    finish: {
      title: 'Захід зафіксовано за хвилину.',
      text: 'Присутні, фото з перевіреними згодами, показники й абзац для звіту вже на місці — нічого не треба переписувати й шукати потім. Список присутніх XLSX завантажено.'
    }
  });
})();
