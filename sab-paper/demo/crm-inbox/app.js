/* crm-inbox — «Звернення за темами».
   За тиждень «Обрій» отримав 14 звернень із Telegram, пошти й форми сайту. Марта тисне «Розібрати за темами» →
   система ставить тему, терміновість і відповідального → готує чернетки коротких відповідей (типові — пакетом) →
   Марта переглядає, за потреби доповнює й підтверджує кожну (ШІ сам не відповідає) → XLSX «Звернення_7-11_грудня_ДЕМО.xlsx».
   ШІ імітований: теми й чернетки детерміновані з даних нижче й OBRIY. */
(function () {
  'use strict';

  var O = window.OBRIY, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = O.fmt;
  var store = D.store('obr-crm-inbox');
  var screen = document.getElementById('screen');
  var MARTA = O.person('marta');
  var HACK = O.events.filter(function (e) { return e.id === 'e5'; })[0];
  var WINTER = O.events.filter(function (e) { return e.id === 'e6'; })[0];
  var VOL = O.rule('p2.4');

  /* ───── теми й відповідальні ───── */
  var TOPICS = [
    { id: 'zapys', name: 'Запис на заняття', who: 'andrii' },
    { id: 'help', name: 'Допомога родинам', who: 'iryna' },
    { id: 'vol', name: 'Волонтерство', who: 'marta' },
    { id: 'part', name: 'Партнерство й ЗМІ', who: 'olena' },
    { id: 'compl', name: 'Скарга', who: 'andrii' },
    { id: 'other', name: 'Інше', who: null }
  ];
  function topic(id) { return TOPICS.filter(function (t) { return t.id === id; })[0]; }
  var CH = { tg: 'Telegram', mail: 'Пошта', form: 'Форма сайту' };

  /* ───── 14 звернень за 7–11 грудня (вигадані) ───── */
  var MSG = [
    { id: 'm1', ch: 'tg', at: '2026-12-07 09:14', from: 'Наталія Бойко', text: 'Добрий день! Хочу записати сина (14 років) на Python у Миколаєві. Коли наступний набір?', t: 'zapys', extra: 'Python у Миколаєві — у хабі «Обрій», по суботах.' },
    { id: 'm2', ch: 'form', at: '2026-12-07 18:40', from: 'Ігор Мазур', text: 'Чи можна прийти на кібербезпеку в Очакові без ноутбука?', t: 'zapys', extra: 'Ноутбук можна взяти на занятті — в Очакові є вільні.' },
    { id: 'm3', ch: 'mail', at: '2026-12-08 11:02', from: 'Людмила Гончаренко', text: 'Шукаю курс для доньки 16 років у Новій Одесі. Вона вже трохи знає HTML.', t: 'zapys', extra: 'Доньці підійде веброзробка в ліцеї № 1 Нової Одеси.' },
    { id: 'm10', ch: 'mail', at: '2026-12-08 09:30', from: 'Валентина Гук, бібліотека Нової Одеси', text: 'Пропонуємо безкоштовно наш читальний зал для занять щосуботи з січня.', t: 'part' },
    { id: 'm5', ch: 'form', at: '2026-12-08 14:30', from: 'Дарина Лук’янчук', text: 'Я студентка, хочу волонтерити на хакатоні 13 грудня. Що для цього потрібно?', t: 'vol' },
    { id: 'm6', ch: 'tg', at: '2026-12-09 10:05', from: 'Олександр Пилипенко', text: 'Можу безкоштовно фотографувати ваші заходи в Миколаєві.', t: 'vol' },
    { id: 'm11', ch: 'mail', at: '2026-12-09 13:55', from: 'ТОВ «Кодова гавань», Миколаїв', text: 'Наші розробники хочуть провести майстер-клас для ваших учнів у січні.', t: 'part' },
    { id: 'm7', ch: 'mail', at: '2026-12-09 16:20', from: 'Тетяна Мельничук', text: 'Чоловік повернувся зі служби, потрібна консультація юриста щодо виплат. Документи треба подати до 15 грудня.', t: 'help', urgent: 'документи до 15 грудня' },
    { id: 'm8', ch: 'tg', at: '2026-12-10 08:47', from: 'Ганна Руденко', text: 'Коли наступна зустріч групи «Поруч»? Хочу прийти з мамою.', t: 'help', extra: WINTER.title + ' — ' + F.date(WINTER.date) + ', ' + WINTER.place + '. Приходьте разом.' },
    { id: 'm9', ch: 'form', at: '2026-12-10 12:10', from: 'Сергій Ковтун', text: 'Чи є у вас психолог для підлітка? Син військового, важко переживає.', t: 'help', extra: 'Психолог «Поруч» працює й з підлітками, перша зустріч — безкоштовно.' },
    { id: 'm14', ch: 'form', at: '2026-12-10 15:00', from: 'SEO-просування', text: 'Виведемо ваш сайт у ТОП за 7 днів. Знижка 50 %!', t: 'other' },
    { id: 'm4', ch: 'tg', at: '2026-12-10 20:15', from: 'Віталій Кравченко', text: 'Скільки коштує навчання у вашій школі?', t: 'zapys', extra: 'Навчання безкоштовне — його фінансує грант.' },
    { id: 'm12', ch: 'tg', at: '2026-12-11 07:58', from: 'Роман Тимошенко', text: 'Заняття в Очакові 5 грудня перенесли, а нас ніхто не попередив. Дитина годину чекала під дверима.', t: 'compl', urgent: 'скарга батька' },
    { id: 'm13', ch: 'mail', at: '2026-12-11 09:20', from: 'Ірина Чорна, «Миколаївський тиждень»', text: 'Готую матеріал про хакатон «Громада онлайн». Потрібен коментар до 12:00 суботи.', t: 'part', urgent: 'ЗМІ: коментар до 12 грудня' }
  ];
  function msg(id) { return MSG.filter(function (m) { return m.id === id; })[0]; }
  function first(n) { return n.split(/[\s,]/)[0]; }
  var EDIT_ADD = ' Андрій зателефонує вам сьогодні до 18:00, щоб домовитися про додаткове заняття.';

  /* Черга перевірки: спершу 3 термінові, далі типові пакетом за темою. */
  var ITEMS = [
    { key: 'm12', ids: ['m12'], title: 'Скарга: заняття перенесли без попередження', src: 'Журнал заходів · Порядок роботи «Цифрової школи», п. 4 (перенесення занять)',
      draft: function () { return 'Романе, вибачте, що так сталося. 5 грудня заняття в Очакові перенесли через відключення світла в бібліотеці, а повідомлення в групу надіслали із запізненням. Відтепер про перенесення пишемо в групу й SMS батькам щонайменше за 3 години. Наступне заняття — у суботу, 12 грудня, об 11:00.'; }, sign: 'andrii', status: 'Відповідь надіслано' },
    { key: 'm7', ids: ['m7'], title: 'Консультація юриста до 15 грудня', src: 'Програма «Поруч»: консультації юриста й психолога · графік юриста',
      draft: function () { return 'Тетяно, дякуємо, що написали. Юрист програми «Поруч» консультує безкоштовно. Ірина Савчук зателефонує вам у понеділок, 14 грудня, до 12:00 і запише на консультацію того ж дня, щоб ви встигли подати документи до 15 грудня.'; }, sign: 'iryna', status: 'Відповідь надіслано' },
    { key: 'm13', ids: ['m13'], title: 'Коментар для «Миколаївського тижня»', src: 'Календар заходів «Обрію» · реєстрація на хакатон',
      draft: function () { return 'Ірино, дякуємо за інтерес до хакатону. ' + O.person('olena').name + ', голова організації, дасть коментар телефоном сьогодні до 17:00. Коротко: хакатон «Громада онлайн» — ' + F.date(HACK.date) + ', ' + HACK.place + ', зареєстровано ' + HACK.expected + ' учасників.'; }, sign: 'olena', status: 'Відповідь надіслано' },
    { key: 't-zapys', topic: 'zapys', title: 'Запис на заняття', src: 'Набір «Цифрової школи» · розклад груп у 4 громадах',
      draft: function (m) { return 'Добрий день! Дякуємо за звернення. Заняття «Цифрової школи» безкоштовні для підлітків 13–17 років у Миколаєві, Очакові, Новій Одесі й Воскресенському. Зимовий набір — до 15 грудня, заява з телефона: ' + O.org.site + '/zayava. ' + m.extra; }, sign: 'andrii', status: 'Відповідь надіслано' },
    { key: 't-help', topic: 'help', exclude: ['m7'], title: 'Допомога родинам', src: 'Програма «Поруч» · календар заходів',
      draft: function (m) { return 'Добрий день! Дякуємо, що звернулися. ' + m.extra + ' Ірина Савчук, менеджерка програми «Поруч», зв’яжеться з вами до 15 грудня.'; }, sign: 'iryna', status: 'Відповідь надіслано' },
    { key: 't-vol', topic: 'vol', title: 'Волонтерство', src: VOL.doc + ', ' + VOL.ref,
      draft: function (m) { return 'Добрий день! Дякуємо, що хочете допомогти. Волонтери на заходах з дітьми підписують угоду й проходять короткий інструктаж. Марта надішле угоду й запросить на інструктаж 12 грудня о 16:00 у хабі «Обрій».'; }, sign: 'marta', status: 'Відповідь надіслано' },
    { key: 't-part', topic: 'part', exclude: ['m13'], title: 'Партнерство', src: 'Правила розподілу звернень «Обрію»: партнерство — голова організації',
      draft: function (m) { return 'Дякуємо за пропозицію! Ми передали її Олені Мирошник, голові організації. Вона відповість до 16 грудня.'; }, sign: 'marta', status: 'Передано відповідальному' },
    { key: 't-other', topic: 'other', title: 'Інше', src: 'Правила розподілу звернень: реклама — в архів',
      draft: null, sign: null, status: 'Архів, без відповіді' }
  ];
  ITEMS.forEach(function (it) {
    if (!it.ids) it.ids = MSG.filter(function (m) { return m.t === it.topic && (it.exclude || []).indexOf(m.id) < 0; }).map(function (m) { return m.id; });
  });
  function itemOf(id) { return ITEMS.filter(function (it) { return it.ids.indexOf(id) >= 0; })[0]; }

  /* ───── стан ───── */
  var SCREENS = ['inbox', 'topics', 'drafts', 'done'];
  var STEPS = ['Вхідні', 'Теми', 'Чернетки', 'Таблиця'];
  function fresh() { return { screen: 'inbox', sorted: false, open: 'm12', ok: {}, edit: false }; }
  var S = Object.assign(fresh(), store.get() || {});
  if (SCREENS.indexOf(S.screen) < 0) S.screen = 'inbox';
  function save() { store.set(S); }
  function $(s) { return screen.querySelector(s); }
  function note(msg, o) { if (!document.body.classList.contains('ot-on') || (o && o.error)) D.toast(msg, o); }
  function okCount() { return ITEMS.filter(function (it) { return S.ok[it.key]; }).length; }
  function allOk() { return okCount() === ITEMS.length; }
  var urgent = MSG.filter(function (m) { return m.urgent; });

  function go(name) {
    S.screen = name; save(); render();
    window.scrollTo({ top: 0, behavior: K.reduced ? 'auto' : 'smooth' });
    var h = screen.querySelector('h1'); if (h) h.focus({ preventScroll: true });
  }
  function render() {
    screen.innerHTML = '<nav class="ci-steps"></nav><div class="ci-view"></div>';
    K.steps($('.ci-steps'), STEPS, SCREENS.indexOf(S.screen));
    VIEWS[S.screen]($('.ci-view'));
    Stage.state(S.screen);
  }

  /* ───── дрібні частини ───── */
  var CH_IC = {
    tg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 4L3 11l6.5 2.5L12 20l3-5.5L21 4zM9.5 13.5L21 4"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/></svg>',
    form: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>'
  };
  function when(at) { var d = at.split(' '); return F.dateNum(d[0]).slice(0, 5) + ', ' + d[1]; }
  function av(id, sm) {
    if (!id) return '<span class="o-avatar o-avatar--sm ci-av-none" title="без відповідального">—</span>';
    var p = O.person(id);
    return '<span class="o-avatar' + (sm ? ' o-avatar--sm' : '') + '" style="background:' + p.color + '" title="' + esc(p.name) + '">' + esc(p.initials) + '</span>';
  }
  function tchip(id) { return '<span class="ci-topic ci-t-' + id + '">' + esc(topic(id).name) + '</span>'; }
  function uchip(m) { return m.urgent ? '<span class="o-badge o-badge--bad ci-urg">' + K.icon('alert') + ' терміново</span>' : ''; }

  function msgRow(m, i, tagged) {
    return '<li class="ci-msg' + (tagged ? ' is-tagged' : '') + (m.urgent && tagged ? ' is-urgent' : '') + '" data-msg="' + m.id + '" style="--i:' + i + '">' +
      '<span class="ci-ch ci-ch--' + m.ch + '" title="' + CH[m.ch] + '">' + CH_IC[m.ch] + '</span>' +
      '<span class="ci-msg-main"><span class="ci-msg-top"><b>' + esc(m.from) + '</b><time>' + esc(when(m.at)) + '</time></span>' +
      '<span class="ci-msg-text">' + esc(m.text) + '</span>' +
      '<span class="ci-tags">' + (tagged ? tchip(m.t) + uchip(m) + '<span class="ci-who">' + av(topic(m.t).who, true) + '</span>' : '') + '</span></span></li>';
  }

  var VIEWS = {
    inbox: function (v) {
      var counts = { tg: 0, mail: 0, form: 0 };
      MSG.forEach(function (m) { counts[m.ch]++; });
      v.innerHTML =
        '<div class="ci-head"><h1 class="o-h1" tabindex="-1">Вхідні за 7–11 грудня</h1>' +
        '<div class="o-actions ci-chs">' + Object.keys(CH).map(function (k) { return '<span class="o-badge">' + CH_IC[k] + ' ' + CH[k] + ' · ' + counts[k] + '</span>'; }).join('') + '</div></div>' +
        '<p class="o-lead">' + MSG.length + ' звернень з трьох каналів в одному списку. Поки що без тем і відповідальних — так, як вони надійшли.</p>' +
        '<ul class="ci-list" id="ciList">' + MSG.map(function (m, i) { return msgRow(m, i, S.sorted); }).join('') + '</ul>' +
        '<div class="ci-bar"><span class="ci-progress" id="ciProg" aria-live="polite">' + (S.sorted ? 'Розібрано ' + MSG.length + ' з ' + MSG.length : '') + '</span>' +
        (S.sorted ? '<button type="button" class="o-btn ci-next" data-go="topics">Переглянути за темами ' + K.icon('arrow') + '</button>' :
          '<button type="button" class="o-btn ci-next" data-sort>' + K.icon('spark') + ' Розібрати за темами</button>') + '</div>';
    },

    topics: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Звернення за темами</h1>' +
        '<section class="ci-urgent" aria-label="Термінові"><h2 class="o-h2">' + K.icon('alert') + ' Термінові — ' + urgent.length + '</h2><ul>' +
        urgent.map(function (m) { return '<li><span class="ci-ch ci-ch--' + m.ch + '">' + CH_IC[m.ch] + '</span><span><b>' + esc(m.from) + '</b><span>' + esc(m.urgent) + '</span></span>' + av(topic(m.t).who, true) + '</li>'; }).join('') +
        '</ul></section>' +
        '<div class="ci-grid">' + TOPICS.map(function (t, i) {
          var ms = MSG.filter(function (m) { return m.t === t.id; });
          return '<section class="o-card ci-tcard" style="--i:' + i + '"><div class="ci-tcard-h">' + tchip(t.id) + '<b class="ci-n">' + ms.length + '</b></div>' +
            '<ul class="ci-tlist">' + ms.map(function (m) { return '<li>' + (m.urgent ? '<i class="ci-dot" title="терміново"></i>' : '') + esc(m.from) + '</li>'; }).join('') + '</ul>' +
            '<div class="ci-tcard-f">' + av(t.who, true) + '<span>' + (t.who ? esc(O.person(t.who).name) : 'без відповіді') + '</span></div></section>';
        }).join('') + '</div>' +
        '<div id="ciWhy"></div>' +
        '<div class="ci-bar"><span></span><button type="button" class="o-btn ci-next" data-go="drafts">Перейти до чернеток ' + K.icon('arrow') + '</button></div>';
      K.ask(document.getElementById('ciWhy'),
        '<p>Теми й відповідальних поставлено за правилами розподілу «Обрію». Три звернення позначено терміновими: у них є дата, яка вже близько, або це скарга. Чернетки відповідей готові — <b>жодна не піде без вашого підтвердження</b>.</p>',
        { think: 700, source: 'Правила розподілу звернень «Обрію» · календар заходів' });
    },

    drafts: function (v) {
      v.innerHTML =
        '<div class="ci-head"><h1 class="o-h1" tabindex="-1">Перевірте чернетки</h1><span class="o-badge' + (allOk() ? ' o-badge--ok' : '') + '" id="ciCount" aria-live="polite">підтверджено ' + okCount() + ' з ' + ITEMS.length + '</span></div>' +
        '<p class="o-muted">Спершу термінові, потім типові — пакетом за темою. Відповідь іде людині лише після «Підтвердити».</p>' +
        '<div class="ci-acc">' + ITEMS.map(card).join('') + '</div>' +
        '<div class="ci-bar"><span></span><button type="button" class="o-btn o-btn--sun ci-next" data-go="done"' + (allOk() ? '' : ' disabled') + '>' + K.icon('doc') + ' Сформувати таблицю</button></div>';
      fillOpen(true);
    },

    done: function (v) {
      var sent = MSG.filter(function (m) { return itemOf(m.id).status === 'Відповідь надіслано'; }).length;
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Тиждень звернень розібрано</h1>' +
        '<p class="o-lead">' + sent + ' відповідей надіслано після підтвердження, 2 пропозиції передано Олені, 1 рекламу відкладено в архів. Таблицю можна відкрити в Excel або Google Таблицях.</p>' +
        '<div class="o-card ci-sum"><div class="o-scroll-x"><table class="o-table ci-table"><thead><tr><th>Тема</th><th>Звернень</th><th>Термінових</th><th>Відповідальний</th></tr></thead><tbody>' +
        TOPICS.map(function (t) {
          var ms = MSG.filter(function (m) { return m.t === t.id; });
          return '<tr><td>' + tchip(t.id) + '</td><td>' + ms.length + '</td><td>' + ms.filter(function (m) { return m.urgent; }).length + '</td><td>' + (t.who ? esc(O.person(t.who).name) : '—') + '</td></tr>';
        }).join('') + '<tr class="is-hi"><td><b>Разом</b></td><td><b>' + MSG.length + '</b></td><td><b>' + urgent.length + '</b></td><td></td></tr></tbody></table></div>' +
        '<p class="o-demo-mark">Демо-документ · вигадані дані</p></div>' +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun ci-next" data-xlsx>' + K.icon('download') + ' Завантажити XLSX</button><button type="button" class="o-btn o-btn--ghost" data-go="drafts">Повернутися до чернеток</button></div>';
    }
  };

  function card(it) {
    var open = S.open === it.key, ok = !!S.ok[it.key], m0 = msg(it.ids[0]);
    var urg = it.ids.length === 1 && m0.urgent;
    return '<section class="ci-sec' + (open ? ' is-open' : '') + (ok ? ' is-ok' : '') + '" data-item="' + it.key + '">' +
      '<h2><button type="button" class="ci-sec-h" aria-expanded="' + open + '" aria-controls="ci-b-' + it.key + '" data-open="' + it.key + '">' +
      '<span class="ci-sec-t">' + (urg ? '<i class="ci-dot" aria-hidden="true"></i>' : '') + '<span>' + esc(it.title) + '</span>' + (it.ids.length > 1 ? '<span class="ci-sub"> · ' + it.ids.length + ' ' + F.plural(it.ids.length, 'звернення', 'звернення', 'звернень') + '</span>' : '') + '</span>' +
      '<span class="o-badge ' + (ok ? 'o-badge--ok' : it.draft ? 'o-badge--ai' : '') + '">' + (ok ? K.icon('check') + ' ' + (it.draft ? 'підтверджено' : 'в архіві') : it.draft ? 'чернетка' : 'без відповіді') + '</span></button></h2>' +
      '<div class="ci-sec-b" id="ci-b-' + it.key + '"' + (open ? '' : ' hidden') + '></div></section>';
  }

  function fillOpen(instant) {
    var it = ITEMS.filter(function (x) { return x.key === S.open; })[0];
    if (!it) return;
    var b = document.getElementById('ci-b-' + it.key);
    if (!b) return;
    var ms = it.ids.map(msg);
    b.innerHTML = '<ul class="ci-quotes">' + ms.map(function (m) {
      return '<li><span class="ci-ch ci-ch--' + m.ch + '">' + CH_IC[m.ch] + '</span><span><b>' + esc(m.from) + '</b> <time>' + esc(when(m.at)) + '</time><br>' + esc(m.text) + '</span></li>';
    }).join('') + '</ul><div class="ci-chat"></div><div class="o-actions ci-sec-act"></div>';
    var html;
    if (!it.draft) {
      html = '<p>Це реклама, відповідь не потрібна. Пропоную перенести в архів.</p>';
    } else if (ms.length === 1) {
      html = '<p class="ci-draft">' + esc(it.draft(ms[0])) + (it.key === 'm12' && S.edit ? '<mark class="ci-edit">' + esc(EDIT_ADD) + '</mark>' : '') + '</p>' +
        '<p class="ci-sign">— ' + esc(O.person(it.sign).name) + ', ' + esc(lc(O.person(it.sign).role)) + '</p>' +
        (it.key === 'm12' && !S.ok[it.key] ? (S.edit ? '<p class="ci-note">' + K.icon('user') + 'Правка Марти</p>' : '<button type="button" class="o-btn o-btn--ghost o-btn--sm" data-edit>' + K.icon('plus') + ' Додати речення від себе</button>') : '');
    } else {
      html = '<p class="ci-draft">' + esc(it.draft(ms[0])) + '</p>' +
        '<p class="ci-sub">Для решти — та сама відповідь з персональним рядком:</p><ul class="ci-pers">' +
        ms.slice(1).map(function (m) { return '<li><b>' + esc(first(m.from)) + ':</b> ' + esc(m.extra || 'звертання на ім’я') + '</li>'; }).join('') + '</ul>';
    }
    K.ask(b.querySelector('.ci-chat'), html, { think: instant || S.ok[it.key] ? 0 : 650, source: it.src }).then(function () {
      var act = b.querySelector('.ci-sec-act');
      if (!act) return;
      act.innerHTML = S.ok[it.key] ? '<span class="ci-okline">' + K.icon('check') + ' ' + (it.draft ? 'Підтвердила Марта · ' + esc(lc(it.status)) : 'Перенесено в архів') + '</span>' :
        '<button type="button" class="o-btn ci-next ci-approve" data-approve="' + it.key + '">' + K.icon('check') + ' ' +
        (!it.draft ? 'В архів' : ms.length > 1 ? 'Підтвердити ' + ms.length + ' ' + F.plural(ms.length, 'відповідь', 'відповіді', 'відповідей') : 'Підтвердити й надіслати') + '</button>';
    });
  }
  function lc(s) { return /^.[а-яіїєґ]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }

  function refreshAcc() {
    var acc = $('.ci-acc'); if (!acc) return;
    acc.innerHTML = ITEMS.map(card).join('');
    var c = document.getElementById('ciCount');
    c.textContent = 'підтверджено ' + okCount() + ' з ' + ITEMS.length;
    c.classList.toggle('o-badge--ok', allOk());
    $('[data-go="done"]').disabled = !allOk();
    fillOpen(false);
    var open = S.open && screen.querySelector('.ci-sec[data-item="' + S.open + '"]');
    var target = open || $('.ci-bar');
    if (target) try { target.scrollIntoView({ block: 'start', behavior: K.reduced ? 'auto' : 'smooth' }); } catch (err) { /* old browser */ }
  }

  /* сортування: рядки по черзі отримують тему, терміновість і відповідального */
  function animateSort() {
    var rows = screen.querySelectorAll('.ci-msg'), k = 0, prog = document.getElementById('ciProg');
    var btn = $('[data-sort]'); if (btn) { btn.disabled = true; btn.innerHTML = '<span class="o-typing" aria-label="розбираємо"><i></i><i></i><i></i></span> Розбираємо…'; }
    (function step() {
      if (S.screen !== 'inbox' || !prog.isConnected) return;
      if (k === rows.length) {
        S.sorted = true; save();
        var bar = $('.ci-bar');
        bar.innerHTML = '<span class="ci-progress" id="ciProg" aria-live="polite">Розібрано ' + MSG.length + ' з ' + MSG.length + ' · термінових ' + urgent.length + '</span><button type="button" class="o-btn ci-next" data-go="topics">Переглянути за темами ' + K.icon('arrow') + '</button>';
        var b = $('[data-go="topics"]'); if (b) b.focus({ preventScroll: true });
        return;
      }
      var li = rows[k], m = msg(li.getAttribute('data-msg'));
      li.outerHTML = msgRow(m, k, true);
      prog.textContent = 'Розбираємо: ' + (k + 1) + ' з ' + rows.length;
      k++;
      rows = screen.querySelectorAll('.ci-msg');
      K.wait(150).then(step);
    })();
  }

  /* ───── XLSX ───── */
  function xlsx() {
    var X = window.XLSX;
    var rows = [['Демо-документ · вигадані дані'], [O.org.name + ', ' + O.org.city + ' · звернення за 7–11 грудня 2026'], [],
      ['№', 'Дата й час', 'Канал', 'Від кого', 'Звернення', 'Тема', 'Терміново', 'Відповідальний', 'Статус', 'Відповідь (підтвердила ' + MARTA.name + ')']];
    MSG.slice().sort(function (a, b) { return a.at < b.at ? -1 : 1; }).forEach(function (m, i) {
      var it = itemOf(m.id), t = topic(m.t);
      var reply = it.draft ? it.draft(m) + (m.id === 'm12' && S.edit ? EDIT_ADD : '') : '—';
      rows.push([i + 1, F.dateNum(m.at.split(' ')[0]) + ' ' + m.at.split(' ')[1], CH[m.ch], m.from, m.text, t.name, m.urgent ? 'так — ' + m.urgent : 'ні',
        t.who ? O.person(t.who).name : '—', S.ok[it.key] ? it.status : 'чернетка', reply]);
    });
    var ws = X.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 4 }, { wch: 17 }, { wch: 12 }, { wch: 30 }, { wch: 60 }, { wch: 20 }, { wch: 30 }, { wch: 18 }, { wch: 24 }, { wch: 90 }];
    ws['!autofilter'] = { ref: 'A4:J' + (4 + MSG.length) };
    var sum = [['Демо-документ · вигадані дані'], ['Підсумок за темами, 7–11 грудня 2026'], [], ['Тема', 'Звернень', 'Термінових', 'Відповідальний']];
    TOPICS.forEach(function (t) {
      var ms = MSG.filter(function (m) { return m.t === t.id; });
      sum.push([t.name, ms.length, ms.filter(function (m) { return m.urgent; }).length, t.who ? O.person(t.who).name : '—']);
    });
    sum.push(['Разом', MSG.length, urgent.length, '']);
    var ws2 = X.utils.aoa_to_sheet(sum);
    ws2['!cols'] = [{ wch: 22 }, { wch: 10 }, { wch: 12 }, { wch: 20 }];
    var wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws, 'Звернення');
    X.utils.book_append_sheet(wb, ws2, 'Підсумок');
    var out = X.write(wb, { bookType: 'xlsx', type: 'array' });
    return new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  /* ───── події ───── */
  screen.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.hasAttribute('data-sort')) { animateSort(); return; }
    if (b.hasAttribute('data-go')) { go(b.getAttribute('data-go')); return; }
    if (b.hasAttribute('data-open')) { var id = b.getAttribute('data-open'); S.open = S.open === id ? null : id; save(); refreshAcc(); return; }
    if (b.hasAttribute('data-edit')) { S.edit = true; save(); fillOpen(true); note('Речення додано до чернетки'); return; }
    if (b.hasAttribute('data-approve')) {
      S.ok[b.getAttribute('data-approve')] = true;
      var nx = ITEMS.filter(function (x) { return !S.ok[x.key]; })[0];
      S.open = nx ? nx.key : null; save();
      refreshAcc();
      return;
    }
    if (b.hasAttribute('data-xlsx')) {
      if (!window.XLSX) { note('Не вдалося підготувати таблицю', { error: true }); return; }
      D.download(xlsx(), 'Звернення_7-11_грудня_ДЕМО.xlsx');
      note('Таблицю завантажено');
    }
  });

  /* «Пройти з прикладом»: звернення вже розібрано — лишається переглянути чернетки */
  Stage.action('prefill', function () {
    S.sorted = true; S.screen = 'inbox'; save(); render();
    note('Звернення розібрано — тисніть «Переглянути за темами»');
  });

  render();
})();
