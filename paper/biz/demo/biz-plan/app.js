/* biz-plan — «План дописів на тиждень».
   Помічник пропонує 5 дописів (LUX.week) з датами, каналами й текстами в тоні бренду →
   Катерина змінює один допис, затверджує → дописи стають у календар публікацій →
   справжній XLSX плану та .ics календар. ШІ імітований з даних window.LUX. */
(function () {
  'use strict';

  var L = window.LUX, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var store = D.store('pp-biz-plan');
  var esc = D.esc, F = L.fmt;
  var screenEl = document.getElementById('screen');

  var KAT = L.person('kateryna');
  var BRAND = L.brand;
  var DEMO_MARK = 'Демо-документ · вигадані дані';

  var STEPS = ['Параметри', 'План на тиждень', 'Календар', 'Експорт'];
  var SCREENS = ['setup', 'plan', 'calendar', 'done'];

  /* готові тексти в тоні «Каштана» для всіх 5 дописів з LUX.week */
  var POST_META = [
    {
      time: '10:00',
      sku: 'KT-10231',
      src: 'Акція «Тиждень фарби» · Каталог KT-10231 · Правила, р. 4',
      text: 'Фарба «Снєжка» 10 л за 999 грн замість 1 249 грн — вигода 250 грн і безкоштовне колерування.\n\nУ четвер, 17 грудня, у «Каштані» стартує «Тиждень фарби». Підберемо потрібний відтінок за 15 хвилин при купівлі від 2,5 л.\n\nЧекаємо вас: ' + L.org.address + ', щодня ' + L.org.hours + '.\n\n' + BRAND.hashtags.join(' ')
    },
    {
      time: '12:00',
      sku: 'KT-20410',
      src: 'Каталог KT-20410 · Нотатка консультанта Дмитра',
      text: 'Шпаклівка фінішна Ceresit CT 127 (20 кг) за 465 грн — рівна стіна під фарбування без зайвого шліфування.\n\nДмитро з відділу «Сухі суміші» (ряд B-1) ділиться простим правилом: для фінішного шару під матову фарбу беріть полімерну шпаклівку, вона не дає усадки.\n\nЗаходьте за порадою — підкажемо витрату саме під вашу кімнату.\n\n' + BRAND.hashtags.join(' ')
    },
    {
      time: '11:00',
      sku: 'KT-60033',
      src: 'Каталог KT-60033 · Відділ «Сад і сезон»',
      text: 'Гірлянда LED Delux 10 м з теплим світлом — 329 грн, у наявності 95 шт.\n\nПрикрашаєте балкон, вітрину чи вітальню до свят? Тепла LED-гірлянда споживає мінімум електрики й підходить для щоденного вечірнього освітлення.\n\nВідділ «Сад і сезон», ряд F-14 · ' + L.org.address + '.\n\n' + BRAND.hashtags.join(' '),
      altTopic: 'Святкове світло + готовність до снігу: гірлянда 329 грн і лопати Bradas',
      altSrc: 'Каталог KT-60033, KT-60058 · Прогноз погоди · Брендбук «Каштана»',
      altText: 'Гірлянда LED Delux 10 м за 329 грн — і за одним візитом візьміть лопату для снігу Bradas (449 грн), поки є на полиці.\n\nПеред вихідними синоптики обіцяють снігопад, а в залі лишилося лише 2 лопати (ряд F-15). Поєднайте святковий затишок із практичною підготовкою двору.\n\nЧекаємо вас щодня ' + L.org.hours + ': ' + L.org.city + ', ' + L.org.address + '.\n\n' + BRAND.hashtags.join(' ')
    },
    {
      time: '09:30',
      sku: 'KT-50120',
      src: 'Каталог KT-50120 · Акція вихідного дня',
      text: 'Набір 3 LED-лампи Videx 10 Вт E27 за 149 грн замість 189 грн — вигода 40 грн лише на вихідних.\n\nЕкономія світла без втрати яскравості. У наявності понад 200 наборів, ряд E-11, полиця 3.\n\nПокажіть це повідомлення на касі або заходьте у «Каштан», ' + L.org.address + '.'
    },
    {
      time: '17:00',
      sku: 'KT-10231',
      src: 'Відгук клієнта · Каталог KT-10231 · Правила, р. 4',
      text: 'Кухня 9 м² за одні вихідні: 1 відро фарби «Снєжка» 10 л (999 грн за акцією) і безкоштовне колерування у теплий пісочний відтінок.\n\nПоказуємо результат ремонту нашої клієнтки з Білої Церкви. Фарба лягла у два шари без запаху, а колір підібрали за 12 хвилин просто в залі.\n\nХочете такий самий відтінок? Назвіть код S-14 у відділі «Фарби й декор».\n\n' + BRAND.hashtags.join(' ')
    }
  ];

  function buildInitialPosts() {
    return L.week.map(function (w, i) {
      var m = POST_META[i];
      return {
        idx: i,
        date: w.date,
        time: m.time,
        channel: w.channel,
        topic: w.topic,
        text: m.text,
        src: m.src,
        sku: m.sku,
        edited: false,
        editNote: ''
      };
    });
  }

  function fresh() {
    return {
      screen: 'setup',
      generated: false,
      active: 0,
      posts: buildInitialPosts()
    };
  }
  var S = Object.assign(fresh(), store.get() || {});
  if (SCREENS.indexOf(S.screen) < 0) S.screen = 'setup';
  if (!Array.isArray(S.posts) || S.posts.length !== L.week.length) S.posts = buildInitialPosts();
  var editing = false;
  function save() { store.set(S); }

  function chBadge(ch) {
    var cls = ch === 'Instagram' ? 'pl-ch--ig' : ch === 'Facebook' ? 'pl-ch--fb' : 'pl-ch--vb';
    return '<span class="pl-ch ' + cls + '">' + esc(ch) + '</span>';
  }
  function dayShort(iso) {
    var map = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    var p = iso.split('-');
    return map[new Date(+p[0], +p[1] - 1, +p[2]).getDay()];
  }

  function render() {
    var idx = SCREENS.indexOf(S.screen);
    screenEl.innerHTML = '<div id="plSteps"></div><div id="plView" class="pl-view"></div>';
    K.steps(document.getElementById('plSteps'), STEPS, idx);
    VIEWS[S.screen](document.getElementById('plView'));
    Stage.state(S.screen);
  }

  var VIEWS = {
    setup: function (v) {
      v.innerHTML =
        '<div class="pl-head"><h1 class="o-h1" tabindex="-1">План дописів на тиждень</h1>' +
        '<p class="o-lead">Помічник підбере 5 публікацій з урахуванням акцій тижня, залишків на складі та тону бренду «Каштана».</p></div>' +
        '<div class="o-card pl-setup">' +
          '<div class="pl-setup-grid">' +
            '<div class="o-field"><span>Тиждень публікацій</span><div class="o-input o-prefilled" style="display:flex;align-items:center">15 – 21 грудня 2026 (5 дописів)</div></div>' +
            '<div class="o-field"><span>Канали</span><div style="display:flex;gap:6px;flex-wrap:wrap;padding-top:6px">' + chBadge('Instagram') + chBadge('Facebook') + chBadge('Viber') + '</div></div>' +
          '</div>' +
          '<div class="pl-tone" id="plTone"><b>Тон бренду «Каштан» (підключено автоматично)</b>' + esc(BRAND.tone) + '</div>' +
          '<div class="pl-meta-row">' +
            '<span class="o-badge">Акція: Тиждень фарби (999 грн)</span>' +
            '<span class="o-badge">Акція: LED-лампи (−20 %)</span>' +
            '<span class="o-badge">Сезон: гірлянди й сніг</span>' +
          '</div>' +
        '</div>' +
        '<div class="o-actions pl-actions">' +
          '<button type="button" class="o-btn pl-primary" data-act="generate">' + K.icon('spark') + ' Скласти план на тиждень</button>' +
        '</div>';
    },

    plan: function (v) {
      var cur = S.posts[S.active] || S.posts[0];
      var isAltPost = cur.idx === 2;
      v.innerHTML =
        '<div class="pl-head"><h1 class="o-h1" tabindex="-1">Перевірте 5 дописів на тиждень</h1>' +
        '<p class="o-lead">Оберіть будь-який допис, щоб прочитати текст, змінити тему або затвердити весь план.</p></div>' +
        '<div class="pl-chat" id="plPlanChat"></div>' +
        '<div class="pl-board" id="plBoard"' + (S.generated ? '' : ' hidden') + '>' +
          '<div class="pl-list" role="group" aria-label="Список дописів">' +
            S.posts.map(function (p, i) {
              return '<button type="button" class="pl-item' + (i === S.active ? ' is-active' : '') + (p.edited ? ' is-edited' : '') + '" data-select="' + i + '" aria-pressed="' + (i === S.active) + '">' +
                '<div class="pl-item-top"><span class="pl-item-date">' + dayShort(p.date) + ', ' + esc(F.date(p.date)) + ' · ' + esc(p.time) + '</span>' + chBadge(p.channel) + '</div>' +
                '<div class="pl-item-title">' + esc(p.topic) + '</div>' +
                '<div class="pl-item-foot"><span>Арт. ' + esc(p.sku) + '</span>' +
                  (p.edited ? '<span class="o-badge o-badge--warn">Змінено Катериною</span>' : '<span class="o-badge o-badge--ok">Тон ✓</span>') +
                '</div>' +
              '</button>';
            }).join('') +
          '</div>' +
          '<div class="o-card pl-detail" id="plDetail">' +
            '<div class="pl-detail-head">' +
              '<span class="pl-item-date">' + esc(F.dateLong(cur.date)) + ' · ' + esc(cur.time) + '</span>' +
              chBadge(cur.channel) +
            '</div>' +
            '<div class="pl-detail-title">' + esc(cur.topic) + '</div>' +
            '<label class="o-field"><span>Текст допису</span><textarea class="o-textarea pl-copy" id="plEditText" rows="8">' + esc(cur.text) + '</textarea></label>' +
            '<div class="pl-meta-row">' +
              '<span class="o-source" style="margin-top:0">' + K.icon('doc') + esc(cur.src) + '</span>' +
            '</div>' +
            '<div class="pl-swap-box">' +
              (isAltPost && !cur.edited
                ? '<button type="button" class="o-btn o-btn--ghost o-btn--sm" data-act="swap">' + K.icon('spark') + ' Додати ціну й згадати лопати</button>' : '') +
              '<button type="button" class="o-btn o-btn--ghost o-btn--sm" data-act="rewrite">Зберегти мою правку</button>' +
              '<div class="pl-detail-log" id="plDetailLog"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="o-actions pl-actions" id="plPlanAct"' + (S.generated ? '' : ' hidden') + '>' +
          '<button type="button" class="o-btn o-btn--ghost" data-go="setup">' + K.icon('back') + ' Назад</button>' +
          '<button type="button" class="o-btn o-btn--sun pl-primary" data-act="approve">' + K.icon('calendar') + ' Затвердити план і додати в календар</button>' +
        '</div>';

      var chat = document.getElementById('plPlanChat');
      var msg = '<p>Склав план із <b>5 дописів</b> на 15–21 грудня: анонс «Тижня фарби», порада консультанта по шпаклівці, святкові гірлянди, акція вихідного дня на LED-лампи та кейс ремонту клієнта.</p><p>Кожен текст написаний на «ви», без капслоку, із ціною в першому рядку.</p>';
      var src = 'Каталог товарів · Акції тижня · Брендбук «Каштана»';
      if (S.generated) {
        K.ask(chat, msg, { think: 0, source: src });
      } else {
        K.ask(chat, msg, { think: 950, source: src }).then(function () {
          if (S.screen !== 'plan') return;
          S.generated = true; save();
          var b = document.getElementById('plBoard');
          var a = document.getElementById('plPlanAct');
          if (b) b.hidden = false;
          if (a) a.hidden = false;
        });
      }
    },

    calendar: function (v) {
      var days = [
        { iso: '2026-12-15', lbl: 'Вт · 15 груд.' },
        { iso: '2026-12-16', lbl: 'Ср · 16 груд.' },
        { iso: '2026-12-17', lbl: 'Чт · 17 груд.' },
        { iso: '2026-12-18', lbl: 'Пт · 18 груд.' },
        { iso: '2026-12-19', lbl: 'Сб · 19 груд.' },
        { iso: '2026-12-20', lbl: 'Нд · 20 груд.' },
        { iso: '2026-12-21', lbl: 'Пн · 21 груд.' }
      ];
      var byDate = {};
      S.posts.forEach(function (p) { byDate[p.date] = p; });
      v.innerHTML =
        '<div class="pl-head"><h1 class="o-h1" tabindex="-1">Дописи розставлено в календар публікацій</h1>' +
        '<p class="o-lead">5 дописів затвердила ' + esc(KAT.name) + '. Для кожного задано канал, час і нагадування за 30 хвилин.</p></div>' +
        '<div class="pl-cal" id="plCal">' +
          days.map(function (d, i) {
            var p = byDate[d.iso];
            return '<div class="pl-day' + (p ? ' is-has' : '') + '">' +
              '<div class="pl-day-head"><b>' + esc(d.lbl) + '</b><span>' + (p ? '1 допис' : 'вільно') + '</span></div>' +
              (p
                ? '<div class="pl-slot' + (p.edited ? ' is-edited' : '') + '" style="animation-delay:' + (i * 0.05) + 's">' +
                    '<div class="pl-slot-meta">' +
                      '<span class="pl-slot-time">' + esc(p.time) + '</span>' + chBadge(p.channel) +
                    '</div>' +
                    '<span class="pl-slot-t">' + esc(p.topic) + '</span>' +
                  '</div>'
                : '<span class="pl-empty">Без публікацій</span>') +
            '</div>';
          }).join('') +
        '</div>' +
        '<div class="o-actions pl-actions">' +
          '<button type="button" class="o-btn o-btn--ghost" data-go="plan">' + K.icon('back') + ' Повернутися до дописів</button>' +
          '<button type="button" class="o-btn pl-primary" data-act="to-done">Перейти до файлів плану ' + K.icon('arrow') + '</button>' +
        '</div>';
    },

    done: function (v) {
      v.innerHTML =
        '<div class="pl-head"><h1 class="o-h1" tabindex="-1">План тижня готовий до роботи</h1>' +
        '<p class="o-lead">Завантажте таблицю XLSX для команди або календарний файл .ics із нагадуваннями про публікації.</p></div>' +
        '<div class="pl-exp-cards">' +
          '<div class="o-card pl-exp-card">' +
            '<b>Таблиця плану (XLSX)</b>' +
            '<p>Усі 5 дописів із датами, часом, каналами, артикулами товарів і повними текстами для Instagram, Facebook та Viber.</p>' +
            '<div><button type="button" class="o-btn o-btn--sun pl-primary" data-dl="xlsx">' + K.icon('download') + ' Завантажити XLSX плану</button></div>' +
          '</div>' +
          '<div class="o-card pl-exp-card">' +
            '<b>Календар публікацій (.ics)</b>' +
            '<p>5 подій на 15–21 грудня з текстом допису в описі та нагадуванням за 30 хв. Відкривається у Google Calendar та Outlook.</p>' +
            '<div><button type="button" class="o-btn o-btn--ghost" data-dl="ics">' + K.icon('calendar') + ' Завантажити календар (.ics)</button></div>' +
          '</div>' +
        '</div>' +
        '<div class="o-card o-card--flat">' +
          '<p class="o-label" style="margin-bottom:8px">Зведена таблиця · ' + DEMO_MARK + '</p>' +
          '<div class="o-scroll-x"><table class="o-table"><thead><tr><th>Дата й час</th><th>Канал</th><th>Тема допису</th><th>Статус</th></tr></thead><tbody>' +
            S.posts.map(function (p) {
              return '<tr' + (p.edited ? ' class="is-hi"' : '') + '><td>' + esc(F.dateNum(p.date)) + ', ' + esc(p.time) + '</td><td>' + chBadge(p.channel) + '</td><td><b>' + esc(p.topic) + '</b></td><td>' + (p.edited ? 'Оновлено й затверджено' : 'Затверджено') + '</td></tr>';
            }).join('') +
          '</tbody></table></div>' +
        '</div>' +
        '<div class="o-actions pl-actions">' +
          '<button type="button" class="o-btn o-btn--ghost" data-go="calendar">' + K.icon('back') + ' Назад до календаря</button>' +
        '</div>';
    }
  };

  function swapPost(idx) {
    var p = S.posts[idx], m = POST_META[idx];
    if (!p || !m.altText || editing) return;
    editing = true;
    document.querySelector('[data-act="approve"]').disabled = true;
    var log = document.getElementById('plDetailLog');
    var q = 'Заміни акцент: додай ціну 329 грн у перший рядок і згадай лопати до снігу';
    if (log) { log.innerHTML = ''; K.me(log, q); }
    var ans = '<p>Оновив п’ятничний допис: поєднав гірлянду <b>Delux 10 м (329 грн)</b> із нагадуванням про останні 2 лопати <b>Bradas (449 грн)</b> перед снігом.</p>';
    K.ask(log, ans, { think: 700, source: m.altSrc || p.src }).then(function () {
      p.topic = m.altTopic || (p.topic + ' (оновлено)');
      p.text = m.altText || p.text;
      p.src = m.altSrc || p.src;
      p.edited = true;
      editing = false;
      save();
      render();
      var det = document.getElementById('plDetail');
      if (det) det.classList.add('is-flash');
      D.toast('Допис за ' + F.date(p.date) + ' оновлено');
    });
  }

  function rewritePost() {
    var p = S.posts[S.active];
    var input = document.getElementById('plEditText');
    var text = input.value.trim();
    if (!text) {
      D.toast('Додайте текст допису', { error: true });
      input.focus();
      return;
    }
    if (text !== p.text) {
      p.text = text;
      p.edited = true;
      save();
      render();
      document.querySelector('[data-act="rewrite"]').focus({ preventScroll: true });
    }
    D.toast('Текст збережено');
  }

  /* ───── експорт XLSX та .ics ───── */
  function downloadXlsx() {
    if (!window.XLSX) { D.toast('Не вдалося сформувати XLSX', { error: true }); return; }
    var rows = [
      [DEMO_MARK + ' · ' + L.org.name + ' (' + L.org.city + ')'],
      ['План публікацій на тиждень 15–21 грудня 2026 · затвердила ' + KAT.name],
      [],
      ['Дата', 'Час', 'Канал', 'Артикул', 'Тема допису', 'Текст публікації', 'Джерело даних', 'Статус']
    ];
    S.posts.forEach(function (p) {
      rows.push([
        F.dateNum(p.date),
        p.time,
        p.channel,
        p.sku,
        p.topic,
        p.text,
        p.src,
        p.edited ? 'Оновлено й затверджено' : 'Затверджено'
      ]);
    });
    var wb = window.XLSX.utils.book_new();
    var ws = window.XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 12 }, { wch: 8 }, { wch: 12 }, { wch: 12 }, { wch: 36 }, { wch: 56 }, { wch: 32 }, { wch: 22 }];
    window.XLSX.utils.book_append_sheet(wb, ws, 'План тижня');
    var out = window.XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    var blob = new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    D.download(blob, 'План_дописів_Каштан_15-21.12_ДЕМО.xlsx');
    D.toast('Таблицю XLSX завантажено');
  }

  function icsEsc(s) {
    return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }
  function foldCalendarLine(line) {
    var encoder = new TextEncoder(), size = 0, result = '';
    for (var char of line) {
      var bytes = encoder.encode(char).length;
      if (size + bytes > 75) {
        result += '\r\n ';
        size = 1;
      }
      result += char;
      size += bytes;
    }
    return result;
  }
  function downloadIcs() {
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Kashtan Budmarket Demo//Content Plan//UK',
      'CALSCALE:GREGORIAN',
      'X-WR-CALNAME:' + icsEsc('Каштан · План дописів (ДЕМО)')
    ];
    S.posts.forEach(function (p, i) {
      var d = p.date.replace(/-/g, '');
      var hm = p.time.split(':');
      var h1 = ('0' + hm[0]).slice(-2), m1 = ('0' + hm[1]).slice(-2);
      var endMin = (+hm[0]) * 60 + (+hm[1]) + 30;
      var h2 = ('0' + Math.floor(endMin / 60)).slice(-2), m2 = ('0' + (endMin % 60)).slice(-2);
      lines.push(
        'BEGIN:VEVENT',
        'UID:lux-plan-' + i + '-' + d + '@kashtan.demo',
        'DTSTAMP:20261214T080000Z',
        'DTSTART:' + d + 'T' + h1 + m1 + '00',
        'DTEND:' + d + 'T' + h2 + m2 + '00',
        'SUMMARY:' + icsEsc('[' + p.channel + '] ' + p.topic),
        'DESCRIPTION:' + icsEsc(DEMO_MARK + '\n\n' + p.text + '\n\nДжерело: ' + p.src),
        'BEGIN:VALARM',
        'TRIGGER:-PT30M',
        'ACTION:DISPLAY',
        'DESCRIPTION:' + icsEsc('Публікація через 30 хв: ' + p.topic),
        'END:VALARM',
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR');
    var blob = new Blob([lines.map(foldCalendarLine).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
    D.download(blob, 'Календар_публікацій_Каштан_ДЕМО.ics');
    D.toast('Календар .ics завантажено');
  }

  /* ───── події ───── */
  screenEl.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.disabled || editing) return;

    if (b.hasAttribute('data-go')) {
      S.screen = b.getAttribute('data-go'); save(); render(); window.scrollTo(0, 0);
      return;
    }
    if (b.hasAttribute('data-select')) {
      S.active = +b.getAttribute('data-select'); save(); render();
      screenEl.querySelector('[data-select="' + S.active + '"]').focus({ preventScroll: true });
      return;
    }
    if (b.hasAttribute('data-dl')) {
      var kind = b.getAttribute('data-dl');
      if (kind === 'xlsx') downloadXlsx();
      else if (kind === 'ics') downloadIcs();
      return;
    }
    if (b.hasAttribute('data-act')) {
      var act = b.getAttribute('data-act');
      if (act === 'generate') {
        S.generated = false; S.screen = 'plan'; save(); render(); window.scrollTo(0, 0);
      } else if (act === 'swap') {
        swapPost(S.active);
      } else if (act === 'rewrite') {
        rewritePost();
      } else if (act === 'approve') {
        S.screen = 'calendar'; save(); render(); window.scrollTo(0, 0);
      } else if (act === 'to-done') {
        S.screen = 'done'; save(); render(); window.scrollTo(0, 0);
      }
    }
  });

  render();
})();
