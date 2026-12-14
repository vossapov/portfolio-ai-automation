/* «Подяка донору після заходу» (mk-thanks). Марта обирає проведений захід → система перевіряє фото
   за базою згод батьків (п. 6.3: портрет учасника без згоди приховано, на спільному фото обличчя розмито) і обирає
   4 найкращі кадри → збирає карусель із 4 слайдів + текст із тегом донора (п. 6.1).
   Перемикач «Для Instagram / Для звіту донору» змінює формат слайдів і тексту. Результат — ZIP із 4 PNG. */
(function () {
  'use strict';

  var O = window.OBRIY, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var store = D.store('obr-mk-thanks');
  var esc = D.esc;
  var $ = function (s, p) { return (p || document).querySelector(s); };
  var $$ = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); };
  var screenEl = $('#screen');
  var C = O.brand.colors;

  var STEPS = ['Захід', 'Згоди', 'Карусель', 'Готово'];
  var ORDER = ['event', 'photos', 'carousel', 'done'];
  var SLIDE_NAMES = ['Обкладинка', 'Фото 1', 'Фото 2', 'Подяка донору'];
  var RULE_VIS = O.rule('c6.1');
  var RULE_PHOTO = O.rule('c6.3');
  var RULE_REP = O.rule('c7.1');
  var DEMO_MARK = 'Демо-документ · вигадані дані';
  var DONOR_TAG = '@partnerstvo_hromad';
  var IG_SIZE = { w: 1080, h: 1080 };
  var REP_SIZE = { w: 1500, h: 1060 };

  /* ───── дані та набори ілюстративних фото для проведених заходів із фото ───── */
  var CFG = {
    e1: {
      slug: 'Кібербезпека_05.12',
      hours: '6 годин практики',
      summary: '18 підлітків · 6 годин практики',
      missingPerson: 'учасник, 13 р.',
      pickedTotal: 4,
      defaultSlots: ['p1', 'p3'],
      hook: 'Як захистити пошту й соцмережі від злому — підлітки Очакова перевірили на практиці 🔐',
      impact: 'Кожен учасник налаштував двофакторний захист, перевірив власні паролі й навчився розпізнавати фішингові повідомлення.',
      photos: [
        {
          id: 'p1', scene: 'pair', status: 'ok',
          title: 'Практика в парах: двофакторний захист',
          who: 'Дарина Олійник (16 р.), Катерина Мороз (15 р.)',
          note: 'Письмові згоди батьків є в базі учасників.',
          caption: 'Налаштували двофакторний захист на власних телефонах і пошті — у парах, крок за кроком.'
        },
        {
          id: 'p2', scene: 'screen', status: 'ok',
          title: 'Розбір фішингових листів із тренером',
          who: 'Андрій Ткачук, Олександр Савенко (14 р.), Єва Павленко (14 р.)',
          note: 'Письмові згоди батьків є в базі учасників.',
          caption: 'Розібрали 12 реальних фішингових пасток і навчилися відрізняти підроблені сторінки входу.'
        },
        {
          id: 'p3', scene: 'group', status: 'blurred', blurFace: true,
          title: 'Спільне фото з сертифікатами',
          who: 'Група з 18 учасників · у кадрі учасник, 13 р.',
          note: 'Для одного з учасників немає згоди батьків — обличчя розмито за п. 6.3 угоди.',
          caption: '18 учасників майстерні в Очакові отримали сертифікати «Цифрової школи» після шести годин практики.'
        },
        {
          id: 'p4', scene: 'board', status: 'ok',
          title: 'Командна вправа з надійних паролів',
          who: 'Дарина Олійник (16 р.), Олександр Савенко (14 р.)',
          note: 'Письмові згоди батьків є · обрано в четвірку найкращих.',
          caption: 'Склали власні правила менеджерів паролів і перевірили, скільки часу займає підбір простих комбінацій.'
        },
        {
          id: 'p5', scene: 'solo', status: 'hidden',
          title: 'Портрет за ноутбуком',
          who: 'Учасник, 13 р. · м. Очаків',
          note: 'Приховано: немає письмової згоди батьків за п. 6.3 угоди.',
          caption: ''
        },
        {
          id: 'p6', scene: 'break', status: 'low',
          title: 'Перерва на кава-брейк у коридорі',
          who: 'Загальний план без фокусу',
          note: 'Відсіяно автоматично: змазаний кадр.',
          caption: ''
        }
      ]
    },
    e2: {
      slug: 'Python_28.11',
      hours: '6-те практичне заняття',
      summary: '22 підлітки · перші власні програми',
      missingPerson: 'учасник, 17 р.',
      pickedTotal: 3,
      defaultSlots: ['p1', 'p3'],
      hook: 'Перші власні мініпрограми на Python уже працюють у нашому хабі в Миколаєві 💻',
      impact: 'На шостому занятті підлітки написали калькулятор бюджету та генератор вікторин для шкільного гуртка.',
      photos: [
        {
          id: 'p1', scene: 'pair', status: 'ok',
          title: 'Код-ревʼю в парах за ноутбуками',
          who: 'Софія Гнатюк (15 р.), Максим Бондар (14 р.)',
          note: 'Письмові згоди батьків є в базі учасників.',
          caption: 'Учасники перевіряють код одне одного та разом шукають помилки у функціях на Python.'
        },
        {
          id: 'p2', scene: 'board', status: 'ok',
          title: 'Планування логіки програми біля дошки',
          who: 'Марія Захарченко (13 р.), Поліна Демченко (15 р.)',
          note: 'Письмові згоди батьків є в базі учасників.',
          caption: 'Перед написанням коду команди розкладають алгоритм майбутнього бота на прості кроки.'
        },
        {
          id: 'p3', scene: 'group', status: 'blurred', blurFace: true,
          title: 'Демонстрація готових проєктів групи',
          who: 'Група з 22 учасників · у кадрі учасник, 17 р.',
          note: 'Для одного з учасників немає згоди батьків — обличчя розмито за п. 6.3 угоди.',
          caption: '22 підлітки презентували власні консольні програми після шостого заняття курсу.'
        },
        {
          id: 'p4', scene: 'solo', status: 'hidden',
          title: 'Портрет біля екрана з кодом',
          who: 'Учасник, 17 р. · м. Миколаїв',
          note: 'Приховано: немає письмової згоди батьків за п. 6.3 угоди.',
          caption: ''
        }
      ]
    },
    e3: {
      slug: 'Медіаграмотність_21.11',
      hours: '4 години практики',
      summary: '15 підлітків · 4 години перевірки фактів',
      missingPerson: '',
      pickedTotal: 4,
      defaultSlots: ['p1', 'p2'],
      hook: 'Як за дві хвилини перевірити гучну новину в месенджері — тренувалися зі старшокласниками Нової Одеси 🔎',
      impact: 'Підлітки навчилися знаходити першоджерела фото, розпізнавати підроблені скріншоти й маніпулятивні заголовки.',
      photos: [
        {
          id: 'p1', scene: 'screen', status: 'ok',
          title: 'Перевірка першоджерела фотографії',
          who: 'Вікторія Шевчук (17 р.), Назар Коваль (15 р.)',
          note: 'Письмові згоди батьків є в базі учасників.',
          caption: 'Пошук за зображенням допоміг за хвилину зʼясувати, звідки насправді взято вірусне фото з соцмереж.'
        },
        {
          id: 'p2', scene: 'board', status: 'ok',
          title: 'Карта ознак маніпулятивного заголовка',
          who: 'Анна Кравчук (16 р.), Роман Гордієнко (17 р.)',
          note: 'Письмові згоди батьків є в базі учасників.',
          caption: 'Команди зібрали чекліст із пʼяти запитань, які варто поставити перед репостом новини.'
        },
        {
          id: 'p3', scene: 'pair', status: 'ok',
          title: 'Практикум фактчекінгу в командах',
          who: 'Вікторія Шевчук (17 р.), Анна Кравчук (16 р.)',
          note: 'Письмові згоди батьків є · обрано в четвірку найкращих.',
          caption: 'Кожна пара розібрала по три реальні кейси з місцевих пабліків і підготувала коротке спростування.'
        },
        {
          id: 'p4', scene: 'group', status: 'ok', blurFace: false,
          title: 'Спільне фото в ліцеї № 1 м. Нова Одеса',
          who: '15 учасників — усі зі згодами батьків',
          note: 'Усі згоди батьків підтверджено за п. 6.3.',
          caption: 'Учасники заняття з медіаграмотності в Новій Одесі разом із координатором «Цифрової школи».'
        },
        {
          id: 'p5', scene: 'break', status: 'low',
          title: 'Технічний дубль перед початком',
          who: 'Порожній ряд парт до початку заняття',
          note: 'Відсіяно автоматично: дубль без активності.',
          caption: ''
        }
      ]
    }
  };

  var EVENTS = O.events.filter(function (e) { return e.status === 'done' && e.photos > 0 && CFG[e.id]; });

  /* ───── стан ───── */
  var DEFAULTS = {
    screen: 'event',
    event: 'e1',
    touched: {},
    photosChecked: false,
    slots: ['p1', 'p3'],
    fmt: 'ig',
    viewMode: 'slides',
    slideIdx: 0,
    headline: '',
    summary: '',
    cap1: '',
    cap2: '',
    postIg: '',
    postReport: '',
    generated: false,
    approved: false
  };
  var S = Object.assign({}, JSON.parse(JSON.stringify(DEFAULTS)), store.get() || {});
  if (ORDER.indexOf(S.screen) < 0) S.screen = 'event';
  if (!CFG[S.event]) S.event = 'e1';
  if (!Array.isArray(S.slots) || S.slots.length !== 2) S.slots = CFG[S.event].defaultSlots.slice();
  function save() { store.set(S); }

  function ev() { return O.events.filter(function (e) { return e.id === S.event; })[0]; }
  function cfg() { return CFG[S.event]; }
  function photoById(id) {
    var list = cfg().photos;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }
  function safePhotos() {
    return cfg().photos.filter(function (p) { return p.status === 'ok' || p.status === 'blurred'; });
  }
  function teensIndicator() {
    var ind = O.grant.indicators;
    for (var i = 0; i < ind.length; i++) if (ind[i].id === 'teens') return ind[i];
    return { done: 87, target: 120 };
  }

  function composePostIg() {
    var e = ev(), c = cfg(), ind = teensIndicator();
    return [
      c.hook,
      '',
      O.fmt.date(e.date) + ' провели «' + e.title + '» (' + e.place + '). Підсумок дня: ' + S.summary + '. ' + c.impact,
      '',
      'Дякуємо Фонду «' + O.donor.short + '» (' + DONOR_TAG + ') за можливість проводити безкоштовні практичні заняття у громадах Миколаївщини — вже ' + ind.done + ' із ' + ind.target + ' підлітків навчаються у програмі «Цифрова школа».',
      '',
      O.donor.visibility + '.',
      '',
      O.brand.hashtags.join(' ')
    ].join('\n');
  }

  function fixNestedQuotes(str) {
    var s = String(str || ''), out = '', depth = 0;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (ch === '«') { out += depth > 0 ? '„' : '«'; depth++; }
      else if (ch === '»') { depth = Math.max(0, depth - 1); out += depth > 0 ? '“' : '»'; }
      else out += ch;
    }
    return out;
  }
  function quoteWrap(s) {
    return fixNestedQuotes('«' + String(s || '') + '»');
  }

  function composePostReport() {
    var e = ev(), c = cfg(), lead = O.person(e.lead), ind = teensIndicator();
    var pA = photoById(S.slots[0]), pB = photoById(S.slots[1]);
    var consentLine = c.missingPerson
      ? 'Письмові згоди батьків перевірено за п. 6.3 угоди ' + O.grant.id + ': портрет учасника без згоди виключено з публікації, на груповому знімку обличчя розмито.'
      : 'Письмові згоди батьків наявні для всіх ' + e.participants + ' учасників заходу за п. 6.3 угоди ' + O.grant.id + '.';
    return [
      'Фотододаток до квартального звіту · Грант ' + O.grant.id + ' («' + O.grant.title + '»)',
      'Захід: ' + e.title + ' · ' + O.fmt.dateNum(e.date) + ' · ' + e.place,
      'Учасники: ' + e.participants + ' осіб (з них дівчат — ' + e.girls + '), координатор — ' + (lead ? lead.name : 'Андрій Ткачук') + '. Підсумок: ' + S.summary + '.',
      'Внесок у показник гранту «Підлітків пройшли навчання»: ' + ind.done + ' / ' + ind.target + ' осіб.',
      'Відібрані фотоматеріали: 1) ' + pA.title + '; 2) ' + pB.title + '.',
      consentLine + ' Маркування видимості донора виконано за п. 6.1 (' + O.donor.visibility + ').'
    ].join('\n');
  }

  function generate() {
    var pA = photoById(S.slots[0]), pB = photoById(S.slots[1]);
    S.headline = ev().title;
    S.summary = cfg().summary;
    S.cap1 = pA.caption;
    S.cap2 = pB.caption;
    S.postIg = composePostIg();
    S.postReport = composePostReport();
  }

  /* ───── SVG-логотипи та ілюстративні «фото» заходу (у кольорах бренду, без стокових фото) ───── */
  function orgLogo(h, light) {
    return '<span class="mk-logo' + (light ? ' mk-logo--light' : '') + '" style="--h:' + h + 'px"><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="' + C.navy + '"/><path d="M0 26 L40 18 L40 29 Q40 40 29 40 L11 40 Q0 40 0 29 Z" fill="' + C.sunrise + '"/><text x="20" y="24" text-anchor="middle" font-family="Fixel Display, Fixel Text, sans-serif" font-weight="700" font-size="19" fill="#fff">О</text></svg><span class="mk-logo-t"><b>Обрій</b><span>громади</span></span></span>';
  }
  function donorLogo(h, light) {
    return '<span class="mk-logo mk-logo--donor' + (light ? ' mk-logo--light' : '') + '" style="--h:' + h + 'px"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#2f7d6d"/><circle cx="14.5" cy="20" r="8" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="25.5" cy="20" r="8" fill="none" stroke="#fff" stroke-width="2.6"/></svg><span class="mk-logo-t"><b>Партнерство</b><span>громад · фонд</span></span></span>';
  }

  function personHead(cx, cy, r, hairColor, skinColor, blurred) {
    if (blurred) {
      /* Сильне навмисне розмиття кола обличчя дитини без згоди (blur ≥ 10px на колі обличчя + контрастні деталі під фільтром) */
      return '<g class="mk-face-censored">' +
        '<circle cx="' + cx + '" cy="' + (cy - 1) + '" r="' + (r + 11) + '" fill="#5c493d" opacity=".3"/>' +
        '<g class="mk-face-blur-circle" style="filter:blur(12px)">' +
          '<circle cx="' + cx + '" cy="' + (cy - 6) + '" r="' + (r + 5) + '" fill="#1d120b"/>' +
          '<circle cx="' + cx + '" cy="' + (cy + 1) + '" r="' + r + '" fill="#e5a980"/>' +
          '<rect x="' + (cx - r * 0.68) + '" y="' + (cy - r * 0.42) + '" width="' + (r * 0.56) + '" height="' + (r * 0.42) + '" rx="4" fill="#172233"/>' +
          '<rect x="' + (cx + r * 0.12) + '" y="' + (cy - r * 0.42) + '" width="' + (r * 0.56) + '" height="' + (r * 0.42) + '" rx="4" fill="#172233"/>' +
          '<rect x="' + (cx - r * 0.48) + '" y="' + (cy + r * 0.12) + '" width="' + (r * 0.96) + '" height="' + (r * 0.38) + '" rx="6" fill="#7a4c35"/>' +
          '<circle cx="' + (cx - r * 0.32) + '" cy="' + (cy - r * 0.04) + '" r="' + (r * 0.32) + '" fill="#fff3e6"/>' +
        '</g>' +
        '<circle cx="' + cx + '" cy="' + (cy - 1) + '" r="' + (r + 11) + '" fill="none" stroke="' + C.sunrise + '" stroke-width="3.2" stroke-dasharray="8 6"/>' +
      '</g>';
    }
    return '<g>' +
      '<circle cx="' + cx + '" cy="' + (cy - 5) + '" r="' + (r + 4) + '" fill="' + hairColor + '"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + skinColor + '"/>' +
      '<circle cx="' + (cx - r * 0.3) + '" cy="' + (cy - 3) + '" r="3.2" fill="#172233"/>' +
      '<circle cx="' + (cx + r * 0.3) + '" cy="' + (cy - 3) + '" r="3.2" fill="#172233"/>' +
      '<path d="M' + (cx - r * 0.28) + ' ' + (cy + r * 0.3) + ' Q' + cx + ' ' + (cy + r * 0.52) + ' ' + (cx + r * 0.28) + ' ' + (cy + r * 0.3) + '" fill="none" stroke="#172233" stroke-width="2.8" stroke-linecap="round"/>' +
    '</g>';
  }

  function photoSVG(photo) {
    var sc = photo.scene;
    if (sc === 'pair') {
      return '<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<rect width="800" height="500" fill="#eef4fa"/>' +
        '<rect x="108" y="44" width="220" height="196" rx="18" fill="#cfe3f2"/><line x1="218" y1="44" x2="218" y2="240" stroke="#eef4fa" stroke-width="10"/><line x1="108" y1="142" x2="328" y2="142" stroke="#eef4fa" stroke-width="10"/>' +
        '<circle cx="164" cy="94" r="24" fill="' + C.sunrise + '" opacity=".85"/>' +
        '<rect x="474" y="54" width="212" height="140" rx="16" fill="#fff" stroke="#d5e1ee" stroke-width="4"/>' +
        '<rect x="498" y="80" width="84" height="14" rx="7" fill="' + C.navy + '" opacity=".8"/><rect x="498" y="108" width="144" height="10" rx="5" fill="#9fb6d1"/><rect x="498" y="130" width="118" height="10" rx="5" fill="#9fb6d1"/><circle cx="648" cy="92" r="17" fill="#2f7d6d"/><path d="M640 92l6 6 10-11" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M175 405 C175 320 320 320 320 405 Z" fill="' + C.navy + '"/>' +
        personHead(248, 265, 42, '#2a1d17', '#f4cfb4', false) +
        '<path d="M455 405 C455 318 605 318 605 405 Z" fill="#2f7d6d"/>' +
        personHead(530, 260, 43, '#4a2e1b', '#efd5be', false) +
        '<rect x="0" y="395" width="800" height="105" fill="#d9c3a5"/><rect x="0" y="395" width="800" height="12" fill="#c5ad8c"/>' +
        '<path d="M290 295 H500 A14 14 0 0 1 514 309 V395 H276 V309 A14 14 0 0 1 290 295 Z" fill="#172233"/>' +
        '<rect x="292" y="310" width="206" height="74" rx="8" fill="#244673"/>' +
        '<circle cx="395" cy="347" r="24" fill="' + C.sunrise + '"/><path d="M385 347l7 7 15-15" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<rect x="256" y="392" width="278" height="12" rx="6" fill="#5b6b7d"/>' +
      '</svg>';
    }
    if (sc === 'screen') {
      return '<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<rect width="800" height="500" fill="#1f3a5f"/>' +
        '<rect x="96" y="48" width="434" height="262" rx="20" fill="#fff6e8" stroke="#f28c38" stroke-width="6"/>' +
        '<rect x="130" y="88" width="196" height="126" rx="14" fill="#fff" stroke="#cfe3f2" stroke-width="4"/>' +
        '<path d="M138 96 L228 158 L318 96" fill="none" stroke="#1f3a5f" stroke-width="5" stroke-linecap="round"/>' +
        '<polygon points="402,94 454,186 350,186" fill="#f28c38"/><text x="402" y="174" text-anchor="middle" font-family="Fixel Display, sans-serif" font-weight="700" font-size="46" fill="#1b1208">!</text>' +
        '<rect x="130" y="240" width="356" height="16" rx="8" fill="#cfe3f2"/><rect x="130" y="268" width="240" height="14" rx="7" fill="#d9e7f4"/>' +
        '<path d="M555 490 C555 340 705 340 705 490 Z" fill="#2f7d6d"/>' +
        personHead(630, 272, 45, '#172233', '#f0cbb0', false) +
        '<path d="M575 360 L488 246" stroke="#2f7d6d" stroke-width="22" stroke-linecap="round"/>' +
        '<path d="M112 500 C112 398 248 398 248 500 Z" fill="#f28c38"/>' +
        personHead(180, 355, 38, '#3b2416', '#f3d2b8', false) +
        '<path d="M290 500 C290 398 426 398 426 500 Z" fill="#cfe3f2"/>' +
        personHead(358, 352, 38, '#172233', '#ecc7ab', false) +
      '</svg>';
    }
    if (sc === 'group') {
      return '<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<rect width="800" height="500" fill="#fff6e8"/>' +
        '<rect x="64" y="34" width="672" height="118" rx="22" fill="#1f3a5f"/>' +
        '<circle cx="126" cy="93" r="30" fill="' + C.sunrise + '"/><text x="126" y="104" text-anchor="middle" font-family="Fixel Display, sans-serif" font-weight="700" font-size="32" fill="#fff">О</text>' +
        '<text x="176" y="86" font-family="Fixel Display, sans-serif" font-weight="700" font-size="27" fill="#fff6e8">ГО «Обрій громади» · Цифрова школа</text>' +
        '<text x="176" y="120" font-family="Fixel Text, sans-serif" font-weight="600" font-size="21" fill="#cfe3f2">За підтримки Фонду «Партнерство громад»</text>' +
        '<path d="M56 500 C56 365 184 365 184 500 Z" fill="#2f7d6d"/>' + personHead(120, 304, 37, '#2b1b12', '#f3cfb4', false) +
        '<path d="M196 500 C196 355 326 355 326 500 Z" fill="#1f3a5f"/>' + personHead(261, 294, 39, '#4d311e', '#f0ccb0', false) +
        '<path d="M336 500 C336 350 466 350 466 500 Z" fill="#f28c38"/>' + personHead(401, 288, 40, '#172233', '#f5d6be', false) +
        '<path d="M476 500 C476 362 604 362 604 500 Z" fill="#3b5f8f"/>' + personHead(540, 302, 38, '#3a2518', '#ecc6aa', !!photo.blurFace) +
        '<path d="M614 500 C614 358 744 358 744 500 Z" fill="#2f7d6d"/>' + personHead(679, 298, 38, '#241811', '#f3d1b6', false) +
        '<rect x="82" y="388" width="76" height="54" rx="8" fill="#fff" stroke="#d8c3a5" stroke-width="3"/><circle cx="140" cy="426" r="8" fill="#f28c38"/>' +
        '<rect x="223" y="382" width="76" height="54" rx="8" fill="#fff" stroke="#d8c3a5" stroke-width="3"/><circle cx="281" cy="420" r="8" fill="#f28c38"/>' +
        '<rect x="363" y="378" width="76" height="54" rx="8" fill="#fff" stroke="#d8c3a5" stroke-width="3"/><circle cx="421" cy="416" r="8" fill="#f28c38"/>' +
        '<rect x="502" y="386" width="76" height="54" rx="8" fill="#fff" stroke="#d8c3a5" stroke-width="3"/><circle cx="560" cy="424" r="8" fill="#f28c38"/>' +
        '<rect x="641" y="386" width="76" height="54" rx="8" fill="#fff" stroke="#d8c3a5" stroke-width="3"/><circle cx="699" cy="424" r="8" fill="#f28c38"/>' +
      '</svg>';
    }
    if (sc === 'board') {
      return '<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<rect width="800" height="500" fill="#e8f0f8"/>' +
        '<line x1="360" y1="310" x2="295" y2="495" stroke="#8b6f4e" stroke-width="14" stroke-linecap="round"/>' +
        '<line x1="480" y1="310" x2="545" y2="495" stroke="#8b6f4e" stroke-width="14" stroke-linecap="round"/>' +
        '<rect x="265" y="48" width="310" height="295" rx="16" fill="#fff" stroke="#1f3a5f" stroke-width="6"/>' +
        '<rect x="296" y="84" width="110" height="72" rx="10" fill="#fdebdc"/><rect x="426" y="84" width="118" height="72" rx="10" fill="#cfe3f2"/>' +
        '<rect x="296" y="178" width="248" height="22" rx="11" fill="#2f7d6d"/><rect x="296" y="214" width="190" height="22" rx="11" fill="#f28c38"/><rect x="296" y="250" width="224" height="22" rx="11" fill="#1f3a5f"/>' +
        '<path d="M92 500 C92 342 252 342 252 500 Z" fill="#1f3a5f"/>' + personHead(172, 276, 43, '#2d1c13', '#f3cfb4', false) +
        '<path d="M566 500 C566 344 726 344 726 500 Z" fill="#f28c38"/>' + personHead(646, 278, 43, '#172233', '#efd0b7', false) +
      '</svg>';
    }
    if (sc === 'solo') {
      return '<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<rect width="800" height="500" fill="#cfe3f2"/>' +
        '<circle cx="650" cy="110" r="70" fill="#fff6e8"/>' +
        '<path d="M235 500 C235 315 565 315 565 500 Z" fill="#1f3a5f"/>' +
        personHead(400, 215, 74, '#3a2417', '#efcbb0', true) +
        '<rect x="250" y="405" width="300" height="95" rx="14" fill="#172233"/>' +
      '</svg>';
    }
    /* break — нечіткий кадр */
    return '<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<rect width="800" height="500" fill="#dfe5ee"/>' +
      '<g style="filter:blur(5px)" opacity=".75">' +
        '<rect x="0" y="330" width="800" height="170" fill="#c7b299"/>' +
        '<rect x="210" y="250" width="90" height="95" rx="14" fill="#fff"/><path d="M300 270 h22 a18 18 0 0 1 0 38 h-22" fill="none" stroke="#fff" stroke-width="12"/>' +
        '<rect x="440" y="260" width="86" height="86" rx="14" fill="#f28c38"/>' +
      '</g>' +
    '</svg>';
  }

  function fitSize(text, sizes) {
    var n = String(text || '').length;
    return n > 42 ? sizes[2] : n > 26 ? sizes[1] : sizes[0];
  }

  function blurTagHTML(extraCls) {
    var eyeOff = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A10.7 10.7 0 0 1 12 5c5.5 0 9.5 4.5 10.5 7-.5 1.2-1.5 2.8-3 4.2M6.3 6.3C4.3 7.7 2.9 9.7 1.5 12c1 2.5 5 7 10.5 7 1.8 0 3.5-.5 5-1.3"/></svg>';
    return '<span class="mk-slide-blur-tag' + (extraCls ? ' ' + extraCls : '') + '">' + eyeOff + '<span>Обличчя приховано · немає згоди</span></span>';
  }

  /* ───── HTML слайдів (Instagram 1080×1080 та Звіт донору 1500×1060) ───── */
  function igSlideHTML(idx) {
    var e = ev(), ind = teensIndicator();
    if (idx === 0) {
      var pWord = O.fmt.plural(e.participants, 'учасник', 'учасники', 'учасників');
      return '<div class="mkig mkig--cover">' +
        '<div class="mkig-glow"></div>' +
        '<div class="mkig-top"><span class="mkig-demo">' + DEMO_MARK + '</span><span class="mkig-num">1 / 4</span></div>' +
        '<div class="mkig-body">' +
          '<span class="mkig-tag">Цифрова школа · ' + esc(O.fmt.date(e.date)) + '</span>' +
          '<h2 class="mkig-h" style="font-size:' + fitSize(S.headline, [84, 70, 58]) + 'px">' + esc(S.headline) + '</h2>' +
          '<p class="mkig-loc">' + esc(e.place) + '</p>' +
          '<div class="mkig-sum">' +
            '<div class="mkig-sum-big"><strong>' + e.participants + '</strong><span>' + esc(pWord) + '</span></div>' +
            '<div class="mkig-sum-main">' +
              '<span class="mkig-sum-k">Підсумок заходу</span>' +
              '<b class="mkig-sum-v" data-live="summary">' + esc(S.summary) + '</b>' +
            '</div>' +
          '</div>' +
          '<div class="mkig-cover-meta">' +
            '<div class="mkig-cmeta"><b>' + e.girls + ' із ' + e.participants + '</b><span>дівчат серед учасників заходу</span></div>' +
            '<div class="mkig-cmeta"><b>' + ind.done + ' із ' + ind.target + '</b><span>підлітків уже навчаються за грантом</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="mkig-foot"><span>' + esc(O.donor.visibility) + '</span><span class="mkig-swipe">Гортайте →</span></div>' +
      '</div>';
    }
    if (idx === 1 || idx === 2) {
      var ph = photoById(S.slots[idx - 1]);
      var capKey = idx === 1 ? 'cap1' : 'cap2';
      var capVal = idx === 1 ? S.cap1 : S.cap2;
      return '<div class="mkig">' +
        '<div class="mkig-top"><span class="mkig-demo">' + DEMO_MARK + '</span><span class="mkig-num">' + (idx + 1) + ' / 4</span></div>' +
        '<div class="mkig-photo">' + photoSVG(ph) + (ph.blurFace ? blurTagHTML('') : '') + '</div>' +
        '<div class="mkig-cap-wrap"><i class="mkig-cap-bar"></i><p class="mkig-cap" data-live="' + capKey + '">' + esc(capVal) + '</p></div>' +
        '<div class="mkig-foot"><span>' + esc(O.org.name) + ' · ' + esc(e.place.split(',')[0]) + '</span><span class="mkig-swipe">Далі →</span></div>' +
      '</div>';
    }
    return '<div class="mkig">' +
      '<div class="mkig-top"><span class="mkig-demo">' + DEMO_MARK + '</span><span class="mkig-num mkig-num--thanks">4 / 4</span></div>' +
      '<div class="mkig-body">' +
        '<span class="mkig-tag mkig-tag--soft">Подяка партнерам</span>' +
        '<h2 class="mkig-h mkig-h--dark" style="font-size:66px">Дякуємо за підтримку молоді громад</h2>' +
        '<p class="mkig-thanks-p">Завдяки гранту «' + esc(O.grant.title) + '» підлітки у чотирьох громадах Миколаївщини навчаються цифрових навичок безкоштовно.</p>' +
        '<div class="mkig-stats">' +
          '<div class="mkig-stat"><b>' + e.participants + ' підлітків</b><span>на заході ' + esc(O.fmt.date(e.date)) + ' (' + esc(e.place.split(',')[0]) + ')</span></div>' +
          '<div class="mkig-stat"><b>' + ind.done + ' із ' + ind.target + '</b><span>уже пройшли навчання за грантом у 4 громадах</span></div>' +
        '</div>' +
        '<div class="mkig-logos-box"><span class="mk-logos-row">' + orgLogo(88) + '<i class="mk-logos-sep"></i>' + donorLogo(88) + '</span></div>' +
      '</div>' +
      '<div class="mkig-foot-band">' + esc(O.donor.visibility) + '</div>' +
    '</div>';
  }

  function reportSlideHTML(idx) {
    var e = ev(), c = cfg(), lead = O.person(e.lead), ind = teensIndicator();
    var headBar = '<div class="mkrp-head">' +
      '<div class="mkrp-head-l"><b>Грант ' + esc(O.grant.id) + ' · ' + esc(O.grant.title) + '</b><span>' + DEMO_MARK + ' · Додаток до звіту за ' + esc( RULE_REP.ref ) + '</span></div>' +
      '<span class="mkrp-head-r">Аркуш ' + (idx + 1) + ' із 4 · ' + esc(O.fmt.dateNum(e.date)) + '</span>' +
    '</div>';
    var footBar = '<div class="mkrp-foot"><span>' + esc(O.org.name) + ' · ' + esc(O.org.city) + '</span><span>' + esc(O.donor.visibility) + '</span></div>';

    if (idx === 0) {
      var consentShort = c.missingPerson ? 'Перевірено: 1 портрет виключено, п. 6.3' : '100% письмових згод наявні, п. 6.3';
      return '<div class="mkrp">' + headBar +
        '<div class="mkrp-body">' +
          '<span class="mkrp-kicker">Паспорт проведеного заходу · програма «Цифрова школа»</span>' +
          '<h2 class="mkrp-h">' + esc(S.headline) + '</h2>' +
          '<div class="mkrp-sum-bar" data-live="summary">' + esc(S.summary) + '</div>' +
          '<div class="mkrp-grid">' +
            '<div class="mkrp-cell"><span>Дата проведення</span><b>' + esc(O.fmt.dateLong(e.date)) + '</b></div>' +
            '<div class="mkrp-cell"><span>Громада та локація</span><b>' + esc(e.place) + '</b></div>' +
            '<div class="mkrp-cell"><span>Учасники заходу</span><b>' + e.participants + ' осіб (дівчат: ' + e.girls + ')</b></div>' +
            '<div class="mkrp-cell"><span>Показник гранту «Навчання»</span><b>' + ind.done + ' із ' + ind.target + ' осіб (4 громади)</b></div>' +
            '<div class="mkrp-cell"><span>Координатор заходу</span><b>' + esc(lead ? lead.name : 'Андрій Ткачук') + '</b></div>' +
            '<div class="mkrp-cell"><span>Згоди батьків на фото</span><b>' + esc(consentShort) + '</b></div>' +
          '</div>' +
        '</div>' + footBar +
      '</div>';
    }
    if (idx === 1 || idx === 2) {
      var ph = photoById(S.slots[idx - 1]);
      var capKey = idx === 1 ? 'cap1' : 'cap2';
      var capVal = idx === 1 ? S.cap1 : S.cap2;
      var stamp = ph.blurFace ? 'Обличчя без згоди розмито · п. 6.3' : 'Письмові згоди батьків наявні · п. 6.3';
      return '<div class="mkrp">' + headBar +
        '<div class="mkrp-photo-row">' +
          '<div class="mkrp-photo-box">' + photoSVG(ph) + (ph.blurFace ? blurTagHTML('mk-slide-blur-tag--rp') : '') + '</div>' +
          '<div class="mkrp-photo-meta">' +
            '<span class="mkrp-stamp">✓ ' + esc(stamp) + '</span>' +
            '<p class="mkrp-cap" data-live="' + capKey + '">' + esc(capVal) + '</p>' +
            '<div class="mkrp-dl">' +
              '<div><b>Знімок у звіті:</b> Фото ' + idx + ' із 2 — ' + esc(ph.title) + '</div>' +
              '<div><b>Дата й місце:</b> ' + esc(O.fmt.dateNum(e.date)) + ', ' + esc(e.place) + '</div>' +
              '<div><b>Перевірка:</b> ' + esc(ph.note) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' + footBar +
      '</div>';
    }
    return '<div class="mkrp">' + headBar +
      '<div class="mkrp-body">' +
        '<span class="mkrp-kicker">Підтвердження виконання вимог грантової угоди ' + esc(O.grant.id) + '</span>' +
        '<h2 class="mkrp-h" style="font-size:54px">Видимість донора та захист персональних даних</h2>' +
        '<div class="mkrp-rules">' +
          '<div class="mkrp-rule"><span class="mkrp-rule-ref">✓ ' + esc(RULE_VIS.ref) + ' · Видимість</span><b>Логотип і згадка Фонду</b><p>Логотип Фонду розміщено не меншим за логотип організації з формулюванням підтримки.</p></div>' +
          '<div class="mkrp-rule"><span class="mkrp-rule-ref">✓ ' + esc(RULE_PHOTO.ref) + ' · Фото дітей</span><b>Перевірка згод батьків</b><p>' + esc(c.missingPerson ? 'Кадри звірено з базою анкет: портрет без згоди виключено, обличчя на спільному фото розмито.' : 'Усі учасники заходу мають чинні письмові згоди батьків у базі організації.') + '</p></div>' +
          '<div class="mkrp-rule"><span class="mkrp-rule-ref">✓ ' + esc(RULE_REP.ref) + ' · Додаток</span><b>Фотофіксація заходу</b><p>Відібрано ' + c.pickedTotal + ' знімки належної якості з підписами для розділу «Додатки: фото» звіту.</p></div>' +
        '</div>' +
        '<div class="mkrp-logos-card">' +
          '<div class="mkrp-logos-text"><b>' + esc(O.donor.visibility) + '</b><span>Підготувала: ' + esc(O.person('marta').name) + ' · ' + esc(O.fmt.dateNum(O.today)) + '</span></div>' +
          '<span class="mk-logos-row">' + orgLogo(84) + '<i class="mk-logos-sep"></i>' + donorLogo(84) + '</span>' +
        '</div>' +
      '</div>' + footBar +
    '</div>';
  }

  function slideSize() { return S.fmt === 'report' ? REP_SIZE : IG_SIZE; }
  function slideHTML(idx) { return S.fmt === 'report' ? reportSlideHTML(idx) : igSlideHTML(idx); }

  /* ───── масштабоване прев'ю слайдів ───── */
  var ro = window.ResizeObserver ? new ResizeObserver(function (list) { list.forEach(function (x) { fit(x.target); }); }) : null;
  function fit(pv) {
    var inner = pv.firstChild, w = +pv.getAttribute('data-w');
    if (inner && pv.clientWidth) inner.style.transform = 'scale(' + (pv.clientWidth / w) + ')';
  }
  function previewSlide(idx) {
    var F = slideSize();
    return '<div class="mk-pv mk-pv--' + S.fmt + '" data-slide-pv="' + idx + '" data-w="' + F.w + '" style="aspect-ratio:' + F.w + '/' + F.h + '"><div class="mk-pv-in">' + slideHTML(idx) + '</div></div>';
  }
  function mountPreviews() {
    $$('.mk-pv', screenEl).forEach(function (pv) { fit(pv); if (ro) ro.observe(pv); });
  }

  /* ───── перевірки перед публікацією (наживо) ───── */
  function emojiCount(t) {
    try { return (String(t).match(/\p{Extended_Pictographic}/gu) || []).length; } catch (e) { return 0; }
  }
  function checks() {
    var out = [], c = cfg();
    var pA = photoById(S.slots[0]), pB = photoById(S.slots[1]);
    var blurSlotIdx = pA.blurFace ? 0 : (pB.blurFace ? 1 : -1);
    var usesBlur = blurSlotIdx >= 0;
    if (c.missingPerson) {
      out.push({
        ok: true,
        text: 'Фото без згоди батьків захищено',
        note: usesBlur
          ? 'Портрет (' + c.missingPerson + ') приховано, а на обраному спільному кадрі обличчя розмито.'
          : 'Портрет (' + c.missingPerson + ') приховано; для слайдів обрано кадри з чинними згодами батьків.',
        src: RULE_PHOTO.doc + ', ' + RULE_PHOTO.ref,
        showBlurSlide: usesBlur ? (blurSlotIdx + 1) : 2
      });
    } else {
      out.push({
        ok: true,
        text: 'Усі згоди батьків підтверджено',
        note: 'Для всіх учасників заходу в анкетах є письмова згода батьків на фото.',
        src: RULE_PHOTO.doc + ', ' + RULE_PHOTO.ref
      });
    }
    out.push({
      ok: true,
      text: 'Логотип донора на слайді-подяці',
      note: 'Логотип Фонду того ж розміру, що й логотип «Обрію», з написом ' + quoteWrap(O.donor.visibility) + '.',
      src: RULE_VIS.doc + ', ' + RULE_VIS.ref
    });

    if (S.fmt === 'ig') {
      var hasTag = S.postIg.indexOf(DONOR_TAG) >= 0 && /Партнерство громад/.test(S.postIg);
      out.push({
        ok: hasTag,
        id: 'donor',
        text: hasTag ? 'Тег і згадка Фонду в дописі на місці' : 'У дописі бракує тегу або назви Фонду',
        note: hasTag ? 'Згадано Фонд «Партнерство громад» і тег ' + DONOR_TAG + '.' : 'Додайте тег ' + DONOR_TAG + ' і згадку про підтримку Фонду за п. 6.1.',
        src: RULE_VIS.doc + ', ' + RULE_VIS.ref,
        fix: hasTag ? '' : 'Повернути тег і згадку Фонду'
      });
      var em = emojiCount(S.postIg);
      out.push({
        ok: em <= 1,
        id: 'emoji',
        text: em <= 1 ? 'Тон бренду: на «ви», емодзі не більше одного' : 'Емодзі в дописі: ' + em,
        note: em <= 1 ? 'Тепло, по-людськи, без пафосу.' : 'За брендбуком організації — не більше одного емодзі на допис.',
        src: 'Брендбук «Обрію»'
      });
    } else {
      var hasGrant = S.postReport.indexOf(O.grant.id) >= 0;
      out.push({
        ok: hasGrant,
        id: 'grant',
        text: hasGrant ? 'Код гранту й реквізити додатка вказано' : 'У супровідному описі немає коду гранту ' + O.grant.id,
        note: hasGrant ? 'Опис готовий до розділу «Додатки: фото, списки учасників» квартального звіту.' : 'Додайте код гранту ' + O.grant.id + ' для ідентифікації фотододатка.',
        src: RULE_REP.doc + ', ' + RULE_REP.ref,
        fix: hasGrant ? '' : 'Повернути код гранту'
      });
    }
    return out;
  }
  function checksHTML() {
    return checks().map(function (c) {
      var btns = '';
      if (typeof c.showBlurSlide === 'number') {
        btns += ' <button type="button" class="o-btn o-btn--ghost o-btn--sm" data-show-blur="' + c.showBlurSlide + '">Показати на слайді</button>';
      }
      if (c.fix) {
        btns += ' <button type="button" class="o-btn o-btn--ghost o-btn--sm" data-fix="' + c.id + '">' + esc(c.fix) + '</button>';
      }
      return '<li class="mk-check ' + (c.ok ? 'is-ok' : 'is-warn') + '"><span class="mk-check-i" aria-hidden="true">' + K.icon(c.ok ? 'check' : 'alert') + '</span>' +
        '<div><b>' + esc(c.text) + '</b><p>' + esc(c.note) + '</p><span class="mk-check-src">' + K.icon('doc') + esc(c.src) + '</span>' +
        btns + '</div></li>';
    }).join('');
  }

  function postMockHTML() {
    var dots = [0, 1, 2, 3].map(function (i) { return '<i class="' + (i === S.slideIdx ? 'is-on' : '') + '"></i>'; }).join('');
    var txt = S.fmt === 'report' ? S.postReport : S.postIg;
    return '<div class="mk-post">' +
      '<div class="mk-post-head"><span class="o-avatar o-avatar--sm" style="background:' + C.navy + '">О</span><div><b>obrii_hromady</b><span>' + esc(ev().place.split(',')[0]) + ' · карусель із 4 слайдів</span></div></div>' +
      '<div class="mk-post-img">' + previewSlide(S.slideIdx) + '<span class="mk-post-dots" aria-hidden="true">' + dots + '</span></div>' +
      '<div class="mk-post-text" data-live="post">' + esc(txt).replace(/\n/g, '<br>') + '</div>' +
    '</div>';
  }

  /* ───── спільні елементи екранів ───── */
  function head(title, lead) {
    return '<div id="mkSteps"></div><div class="mk-head"><h1 class="o-h1" tabindex="-1">' + esc(title) + '</h1>' + (lead ? '<p class="o-lead">' + lead + '</p>' : '') + '</div>';
  }
  function actions(backTo, primaryLabel, primaryAct, icon) {
    return '<div class="o-actions mk-actions">' +
      (backTo ? '<button type="button" class="o-btn o-btn--ghost" data-go="' + backTo + '">' + K.icon('back') + 'Назад</button>' : '') +
      '<button type="button" class="o-btn mk-primary" data-act="' + primaryAct + '">' + esc(primaryLabel) + K.icon(icon || 'arrow') + '</button></div>';
  }
  function fmtBarHTML() {
    return '<div class="mk-bar-top">' +
      '<span class="mk-bar-top-label">Формат матеріалів:</span>' +
      '<div class="mk-tabs" role="group" aria-label="Формат матеріалів">' +
        '<button type="button" class="mk-tab" data-fmt="ig" aria-pressed="' + (S.fmt === 'ig') + '">Для Instagram</button>' +
        '<button type="button" class="mk-tab" data-fmt="report" aria-pressed="' + (S.fmt === 'report') + '">Для звіту донору</button>' +
      '</div>' +
    '</div>';
  }

  /* ───── Екран 1: Захід ───── */
  function renderEvent() {
    var html = head('За який захід готуємо подяку?', 'Останній проведений захід із фотографіями вже підставлено.');
    html += '<div class="mk-opts" role="group" aria-label="Проведений захід">' + EVENTS.map(function (e) {
      var p = O.programs.filter(function (x) { return x.id === e.program; })[0];
      var pre = S.event === e.id && !S.touched.event;
      var sub = esc(O.fmt.dateLong(e.date)) + ' · ' + esc(e.place) + '<br>' +
        e.participants + ' ' + O.fmt.plural(e.participants, 'учасник', 'учасники', 'учасників') + ' (дівчат: ' + e.girls + ') · ' +
        e.photos + ' фото в папці · програма «' + esc(p.name) + '»';
      return '<button type="button" class="mk-opt' + (pre ? ' o-prefilled' : '') + '" data-pick="event" data-id="' + e.id + '" aria-pressed="' + (S.event === e.id) + '">' +
        '<span class="mk-opt-dot" aria-hidden="true">' + K.icon('check') + '</span>' +
        '<span class="mk-opt-t"><b>' + esc(e.title) + '</b><span>' + sub + '</span></span>' +
        (pre ? '<span class="o-badge mk-opt-pre">Підставлено</span>' : '') +
      '</button>';
    }).join('') + '</div>';
    html += actions(null, 'Перевірити фото', 'next');
    return html;
  }

  /* ───── Екран 2: Фото і згоди ───── */
  function photoCardHTML(p) {
    var s1 = S.slots[0] === p.id, s2 = S.slots[1] === p.id;
    var picked = s1 || s2;
    var badge = '';
    if (s1) badge = '<span class="o-badge o-badge--ok mk-pcard-tag">У каруселі · слайд 2</span>';
    else if (s2) badge = '<span class="o-badge o-badge--ok mk-pcard-tag">У каруселі · слайд 3</span>';
    else if (p.status === 'blurred') badge = '<span class="o-badge o-badge--warn mk-pcard-tag">Обличчя розмито · п. 6.3</span>';
    else if (p.status === 'ok') badge = '<span class="o-badge mk-pcard-tag">Обрано в четвірку найкращих</span>';
    else if (p.status === 'low') badge = '<span class="o-badge mk-pcard-tag">Відсіяно · нечіткий кадр</span>';

    var subtag = (picked && p.blurFace) ? '<span class="mk-pcard-subtag">Обличчя приховано · п. 6.3</span>' : '';
    var cls = 'mk-pcard' + (picked ? ' is-picked' : '') + (p.status === 'hidden' ? ' is-hidden' : '') + (p.status === 'low' ? ' is-low' : '');
    var veil = p.status === 'hidden'
      ? '<div class="mk-pcard-veil">' + K.icon('alert') + '<span>Приховано · немає згоди батьків (' + esc(RULE_PHOTO.ref) + ')</span></div>'
      : '';
    var controls = '';
    if (p.status === 'ok' || p.status === 'blurred') {
      controls = '<div class="mk-pcard-slots">' +
        '<button type="button" class="mk-slot-btn" data-slot="0" data-pid="' + p.id + '" aria-pressed="' + s1 + '">' + (s1 ? '✓ Слайд 2 (Фото 1)' : 'На слайд 2') + '</button>' +
        '<button type="button" class="mk-slot-btn" data-slot="1" data-pid="' + p.id + '" aria-pressed="' + s2 + '">' + (s2 ? '✓ Слайд 3 (Фото 2)' : 'На слайд 3') + '</button>' +
      '</div>';
    }
    return '<div class="' + cls + '" data-pcard="' + p.id + '">' +
      '<div class="mk-pcard-art">' + photoSVG(p) + badge + subtag + veil + '</div>' +
      '<div class="mk-pcard-body">' +
        '<b>' + esc(p.title) + '</b>' +
        '<span class="mk-pcard-who">' + esc(p.who) + '</span>' +
        '<span class="mk-pcard-note">' + esc(p.note) + '</span>' +
        controls +
      '</div>' +
    '</div>';
  }

  function renderPhotos() {
    var e = ev(), c = cfg();
    var html = head('Перевірка фото та згод батьків', esc(e.title) + ' · ' + e.photos + ' знімків із папки заходу');
    html += '<div id="mkChat" class="mk-chat"></div>';
    html += '<div id="mkPhotosWrap" class="mk-hide"' + (S.photosChecked ? '' : ' hidden') + '>' +
      '<div class="mk-photo-summary" style="margin-bottom:12px">' +
        '<span class="o-badge o-badge--ok">Обрано найкращих: ' + c.pickedTotal + ' із ' + e.photos + '</span>' +
        (c.missingPerson
          ? '<span class="o-badge o-badge--warn">П. 6.3: ' + esc(c.missingPerson) + ' — без згоди, приховано й розмито</span>'
          : '<span class="o-badge o-badge--ok">Усі згоди батьків наявні (п. 6.3)</span>') +
      '</div>' +
      '<div class="mk-photos" id="mkPhotoGrid">' + c.photos.map(photoCardHTML).join('') + '</div>' +
    '</div>';
    html += '<div id="mkPhotosActions" class="mk-hide"' + (S.photosChecked ? '' : ' hidden') + '>' + actions('event', 'Зібрати карусель', 'to-carousel', 'spark') + '</div>';
    return html;
  }

  /* ───── Екран 3: Карусель ───── */
  function autoGrow(ta) {
    if (!ta) return;
    ta.style.height = 'auto';
    if (ta.scrollHeight > 0) ta.style.height = (ta.scrollHeight + 2) + 'px';
  }
  function autoGrowAll() {
    $$('.o-textarea', screenEl).forEach(autoGrow);
  }
  window.addEventListener('resize', autoGrowAll);

  function viewerHTML() {
    if (S.viewMode === 'post' && S.fmt === 'ig') return postMockHTML();
    var thumbs = [0, 1, 2, 3].map(function (i) {
      return '<button type="button" class="mk-thumb" data-slide="' + i + '" aria-pressed="' + (S.slideIdx === i) + '" aria-label="Слайд ' + (i + 1) + ': ' + SLIDE_NAMES[i] + '">' + previewSlide(i) + '</button>';
    }).join('');
    var kindWord = S.fmt === 'report' ? 'Аркуш' : 'Слайд';
    var prevLabel = S.fmt === 'report' ? 'Попередній аркуш' : 'Попередній слайд';
    var nextLabel = S.fmt === 'report' ? 'Наступний аркуш' : 'Наступний слайд';
    return '<div class="mk-stage-main">' + previewSlide(S.slideIdx) + '</div>' +
      '<div class="mk-nav-row">' +
        '<button type="button" class="mk-nav-btn" data-step-slide="-1" aria-label="' + prevLabel + '"' + (S.slideIdx === 0 ? ' disabled' : '') + '>' + K.icon('back') + '</button>' +
        '<span class="mk-nav-title">' + kindWord + ' ' + (S.slideIdx + 1) + ' із 4 · ' + esc(SLIDE_NAMES[S.slideIdx]) + '</span>' +
        '<button type="button" class="mk-nav-btn" data-step-slide="1" aria-label="' + nextLabel + '"' + (S.slideIdx === 3 ? ' disabled' : '') + '>' + K.icon('arrow') + '</button>' +
      '</div>' +
      '<div class="mk-thumbs" role="group" aria-label="Усі 4 слайди">' + thumbs + '</div>';
  }

  function renderCarousel() {
    var e = ev();
    var isIg = S.fmt === 'ig';
    var postVal = isIg ? S.postIg : S.postReport;
    var postLabel = isIg ? 'Текст допису з тегом донора (Instagram і Facebook)' : 'Супровідний опис до фотододатка звіту (п. 7.1)';
    var html = head('Перевірте карусель і текст', esc(e.title) + ' · ' + esc(O.fmt.dateLong(e.date)));
    html += '<div id="mkChat" class="mk-chat"></div>';
    html += '<div id="mkKit" class="mk-hide"' + (S.generated ? '' : ' hidden') + '>' +
      fmtBarHTML() +
      '<div class="mk-kit" style="margin-top:16px">' +
        '<div class="mk-edit">' +
          '<label class="o-field"><span>Підсумок на обкладинці</span><input class="o-input o-prefilled" id="fSummary" maxlength="70" value="' + esc(S.summary) + '"></label>' +
          '<label class="o-field"><span>Підпис до 1-го фото (слайд 2)</span><textarea class="o-textarea o-prefilled mk-cap-ta" id="fCap1" maxlength="165" rows="2">' + esc(S.cap1) + '</textarea></label>' +
          '<label class="o-field"><span>Підпис до 2-го фото (слайд 3)</span><textarea class="o-textarea o-prefilled mk-cap-ta" id="fCap2" maxlength="165" rows="2">' + esc(S.cap2) + '</textarea></label>' +
          '<label class="o-field"><span id="mkPostLabel">' + esc(postLabel) + '</span><textarea class="o-textarea o-prefilled mk-post-ta" id="fPost" rows="9">' + esc(postVal) + '</textarea></label>' +
          '<div class="o-card o-card--flat mk-checks-card"><p class="o-label">Перевірка за угодою та брендбуком</p><ul class="mk-checks" id="mkChecks" aria-live="polite">' + checksHTML() + '</ul></div>' +
        '</div>' +
        '<div class="mk-side">' +
          '<div class="mk-view">' +
            (isIg ? '<div class="mk-view-bar"><div class="mk-tabs" role="group" aria-label="Режим перегляду">' +
              '<button type="button" class="mk-tab" data-vmode="slides" aria-pressed="' + (S.viewMode !== 'post') + '">4 слайди каруселі</button>' +
              '<button type="button" class="mk-tab" data-vmode="post" aria-pressed="' + (S.viewMode === 'post') + '">Макет допису</button>' +
            '</div></div>' : '') +
            '<div class="mk-stagebox" id="mkStage">' + viewerHTML() + '</div>' +
            '<p class="o-demo-mark mk-live-note">' + K.icon('spark') + 'Змініть підсумок чи підписи — слайди оновлюються наживо.</p>' +
          '</div>' +
          '<div id="mkKitActions" class="mk-side-actions">' + actions('photos', 'Затвердити подяку', 'approve', 'check') + '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
    return html;
  }

  /* ───── Екран 4: Готово (завантаження ZIP із 4 PNG) ───── */
  function renderDone() {
    var isIg = S.fmt === 'ig';
    var F = slideSize();
    var postVal = isIg ? S.postIg : S.postReport;
    var slidesGrid = [0, 1, 2, 3].map(function (i) {
      return '<div class="mk-done-s">' + previewSlide(i) + '<span>' + (i + 1) + '. ' + esc(SLIDE_NAMES[i]) + '</span></div>';
    }).join('');
    var zipTitle = isIg ? 'Карусель для Instagram (ZIP · 4 слайди PNG)' : 'Фотододаток для звіту донору (ZIP · 4 аркуші PNG)';
    var zipMeta = '4 файли PNG · ' + F.w + ' × ' + F.h + ' px · з логотипом Фонду (п. 6.1) та перевіреними згодами (п. 6.3)';

    var html = head(
      isIg ? 'Подяка донору готова до публікації' : 'Фотододаток готовий до квартального звіту',
      'Затверджено ' + esc(O.fmt.date(O.today)) + ' · ' + esc(O.person('marta').name) + '. Завантажте ZIP зі слайдами та скопіюйте текст.'
    );
    html += fmtBarHTML();
    html += '<div class="mk-done-grid">' +
      '<div class="o-card"><p class="o-label" style="margin:0 0 12px">Попередній перегляд усіх 4 слайдів</p><div class="mk-done-slides">' + slidesGrid + '</div></div>' +
      '<div class="o-card mk-zip-card">' +
        '<div class="mk-zip-info"><b>' + esc(zipTitle) + '</b><span>' + esc(zipMeta) + '</span></div>' +
        '<button type="button" class="o-btn mk-primary" data-dl="zip">' + K.icon('download') + 'Завантажити ZIP зі слайдами</button>' +
      '</div>' +
      '<div class="o-card">' +
        '<div class="mk-zip-info"><b>' + (isIg ? 'Текст допису з тегом донора' : 'Супровідний опис до звіту') + '</b><span>' + postVal.length + ' символів · ' + (isIg ? 'з тегом ' + DONOR_TAG + ' і хештегами' : 'для розділу «Додатки: фото» гранту ' + O.grant.id) + '</span></div>' +
        '<pre class="mk-post-pre">' + esc(postVal) + '</pre>' +
        '<button type="button" class="o-btn o-btn--ghost" data-copy>' + K.icon('doc') + 'Скопіювати текст</button>' +
      '</div>' +
    '</div>';
    html += '<div class="o-actions mk-actions"><button type="button" class="o-btn o-btn--ghost" data-go="carousel">' + K.icon('back') + 'Повернутися до правок</button><button type="button" class="o-btn o-btn--ghost" data-restart>Обрати інший захід</button></div>';
    return html;
  }

  var RENDER = { event: renderEvent, photos: renderPhotos, carousel: renderCarousel, done: renderDone };

  function show(name, focus) {
    S.screen = name;
    save();
    screenEl.innerHTML = RENDER[name]();
    K.steps($('#mkSteps'), STEPS, ORDER.indexOf(name));
    mountPreviews();
    autoGrowAll();
    Stage.state(name);
    if (focus) {
      var h = $('h1', screenEl);
      if (h) h.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    if (name === 'photos') startPhotos();
    if (name === 'carousel') startCarousel();
  }

  function startPhotos() {
    var chat = $('#mkChat'), e = ev(), c = cfg();
    var msg = c.missingPerson
      ? '<p>Перевірила всі ' + e.photos + ' фото із заходу за анкетами учасників і відібрала <b>' + c.pickedTotal + ' найкращі кадри</b>.</p>' +
        '<p>У базі немає письмової згоди батьків (<b>' + esc(c.missingPerson) + '</b>): портретний знімок приховано, а на спільному фото обличчя автоматично розмито.</p>'
      : '<p>Перевірила всі ' + e.photos + ' фото із заходу за анкетами учасників і відібрала <b>' + c.pickedTotal + ' найкращі кадри</b>.</p>' +
        '<p>Для всіх ' + e.participants + ' учасників у базі є письмові згоди батьків — жоден кадр не потребує приховування чи розмиття.</p>';
    var src = RULE_PHOTO.doc + ', ' + RULE_PHOTO.ref + ' · Анкети учасників «Цифрової школи»';
    var readyState = c.missingPerson ? 'photos-ready' : 'photos-ready-clean';
    if (S.photosChecked) { K.ask(chat, msg, { think: 0, source: src }); Stage.state(readyState); return; }
    K.ask(chat, msg, { think: 850, source: src }).then(function () {
      if (S.screen !== 'photos') return;
      S.photosChecked = true; save();
      $('#mkPhotosWrap').hidden = false;
      $('#mkPhotosActions').hidden = false;
      Stage.state(readyState);
    });
  }

  function startCarousel() {
    var chat = $('#mkChat');
    var msg = '<p>Зібрала карусель із 4 слайдів: обкладинку з підсумком ' + esc(quoteWrap(S.summary)) + ', два фото-слайди з підписами та фінальний слайд-подяку з логотипами.</p>' +
      '<p>Додала тег <b>' + DONOR_TAG + '</b> у допис і маркування Фонду на слайди відповідно до умов гранту ' + esc(O.grant.id) + '. Формат можна перемкнути між Instagram і звітом донору.</p>';
    var src = RULE_VIS.doc + ', ' + RULE_VIS.ref + ', ' + RULE_PHOTO.ref + ' · Брендбук «Обрію»';
    if (S.generated) { K.ask(chat, msg, { think: 0, source: src }); autoGrowAll(); Stage.state('carousel-ready'); return; }
    K.ask(chat, msg, { think: 950, source: src }).then(function () {
      if (S.screen !== 'carousel') return;
      S.generated = true; save();
      $('#mkKit').hidden = false;
      mountPreviews();
      autoGrowAll();
      Stage.state('carousel-ready');
    });
  }

  /* живе оновлення текстів на слайдах без втрати фокусу в полі */
  function live(targetSlide) {
    if (typeof targetSlide === 'number' && S.viewMode !== 'post' && S.slideIdx !== targetSlide) {
      S.slideIdx = targetSlide;
      var st = $('#mkStage');
      if (st) { st.innerHTML = viewerHTML(); mountPreviews(); }
    }
    $$('[data-live="summary"]', screenEl).forEach(function (n) { n.textContent = S.summary; });
    $$('[data-live="cap1"]', screenEl).forEach(function (n) { n.textContent = S.cap1; });
    $$('[data-live="cap2"]', screenEl).forEach(function (n) { n.textContent = S.cap2; });
    var curPost = S.fmt === 'report' ? S.postReport : S.postIg;
    $$('[data-live="post"]', screenEl).forEach(function (n) { n.innerHTML = esc(curPost).replace(/\n/g, '<br>'); });
    var ch = $('#mkChecks'); if (ch) ch.innerHTML = checksHTML();
    var mainPv = $('.mk-stage-main .mk-pv', screenEl);
    if (mainPv) { mainPv.classList.remove('is-flash'); void mainPv.offsetWidth; mainPv.classList.add('is-flash'); }
    save();
  }

  /* ───── експорт 4 слайдів у PNG та пакування в ZIP ───── */
  var busy = false;
  function renderOnePNG(idx) {
    var F = slideSize(), host = $('#exportHost');
    host.innerHTML = slideHTML(idx);
    var node = host.firstChild;
    return window.htmlToImage.toBlob(node, { width: F.w, height: F.h, pixelRatio: 1, cacheBust: false })
      .then(function (blob) { host.innerHTML = ''; return blob; });
  }
  function zipFileName() {
    return 'Подяка_донору_' + cfg().slug + '_' + (S.fmt === 'report' ? 'Звіт' : 'Instagram') + '_ДЕМО.zip';
  }
  function downloadZip(btn) {
    if (busy) return;
    busy = true;
    var origHTML = btn.innerHTML;
    btn.disabled = true;
    var files = ['01_Обкладинка_ДЕМО.png', '02_Фото_1_ДЕМО.png', '03_Фото_2_ДЕМО.png', '04_Подяка_донору_ДЕМО.png'];
    var zip = new window.JSZip();
    (document.fonts ? document.fonts.ready : Promise.resolve())
      .then(function () {
        var seq = Promise.resolve();
        files.forEach(function (fname, i) {
          seq = seq.then(function () {
            btn.textContent = 'Готуємо слайд ' + (i + 1) + ' із 4…';
            return renderOnePNG(i).then(function (blob) { zip.file(fname, blob); });
          });
        });
        return seq;
      })
      .then(function () {
        btn.textContent = 'Пакуємо ZIP…';
        return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      })
      .then(function (zipBlob) {
        var name = zipFileName();
        D.download(zipBlob, name);
        D.toast('Архів ' + name + ' (4 PNG) завантажено');
      })
      .catch(function (err) {
        D.toast('Не вдалося зібрати ZIP: ' + (err && err.message ? err.message : err), { error: true });
      })
      .then(function () {
        busy = false;
        btn.disabled = false;
        btn.innerHTML = origHTML;
      });
  }

  function copyText(btn) {
    var txt = S.fmt === 'report' ? S.postReport : S.postIg;
    var done = function () {
      var h = btn.innerHTML;
      btn.innerHTML = K.icon('check') + 'Скопійовано';
      D.toast('Текст скопійовано в буфер обміну');
      setTimeout(function () { btn.innerHTML = h; }, 1800);
    };
    var fallback = function () {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) { /* ignore */ }
      ta.remove(); done();
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, fallback);
    else fallback();
  }

  /* ───── обробники подій ───── */
  screenEl.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-pick="event"]'))) {
      var id = t.getAttribute('data-id');
      if (S.event !== id) {
        S.event = id;
        S.touched.event = true;
        S.photosChecked = false;
        S.generated = false;
        S.approved = false;
        S.slots = cfg().defaultSlots.slice();
        S.slideIdx = 0;
      }
      show('event');
      var again = $('[data-pick="event"][data-id="' + id + '"]'); if (again) again.focus();
      return;
    }
    if ((t = e.target.closest('[data-slot]'))) {
      var slot = +t.getAttribute('data-slot'), pid = t.getAttribute('data-pid');
      var other = slot === 0 ? 1 : 0;
      if (S.slots[other] === pid) S.slots[other] = S.slots[slot];
      S.slots[slot] = pid;
      if (S.generated) {
        S.cap1 = photoById(S.slots[0]).caption;
        S.cap2 = photoById(S.slots[1]).caption;
        S.postReport = composePostReport();
      }
      save();
      var grid = $('#mkPhotoGrid');
      if (grid) grid.innerHTML = cfg().photos.map(photoCardHTML).join('');
      return;
    }
    if ((t = e.target.closest('[data-go]'))) { show(t.getAttribute('data-go'), true); return; }
    if ((t = e.target.closest('[data-act]'))) {
      var act = t.getAttribute('data-act');
      if (act === 'next') show('photos', true);
      else if (act === 'to-carousel') { if (!S.generated) generate(); show('carousel', true); }
      else if (act === 'approve') { S.approved = true; show('done', true); }
      return;
    }
    if ((t = e.target.closest('[data-fmt]'))) {
      var nf = t.getAttribute('data-fmt');
      if (S.fmt !== nf) {
        S.fmt = nf;
        if (nf === 'report') S.viewMode = 'slides';
        save();
        show(S.screen, false);
      }
      return;
    }
    if ((t = e.target.closest('[data-vmode]'))) {
      S.viewMode = t.getAttribute('data-vmode'); save();
      $$('[data-vmode]', screenEl).forEach(function (b) { b.setAttribute('aria-pressed', String(b === t)); });
      $('#mkStage').innerHTML = viewerHTML(); mountPreviews();
      return;
    }
    if ((t = e.target.closest('[data-slide]'))) {
      S.slideIdx = +t.getAttribute('data-slide'); save();
      $('#mkStage').innerHTML = viewerHTML(); mountPreviews();
      return;
    }
    if ((t = e.target.closest('[data-step-slide]'))) {
      var nextIdx = Math.max(0, Math.min(3, S.slideIdx + (+t.getAttribute('data-step-slide'))));
      if (nextIdx !== S.slideIdx) {
        S.slideIdx = nextIdx; save();
        $('#mkStage').innerHTML = viewerHTML(); mountPreviews();
      }
      return;
    }
    if ((t = e.target.closest('[data-show-blur]'))) {
      var targetIdx = +t.getAttribute('data-show-blur');
      var pA0 = photoById(S.slots[0]), pB0 = photoById(S.slots[1]);
      if (!pA0.blurFace && !pB0.blurFace) {
        var bp = cfg().photos.filter(function (p) { return p.blurFace; })[0];
        if (bp) {
          S.slots[1] = bp.id;
          S.cap2 = bp.caption;
          S.postReport = composePostReport();
          var fc2 = $('#fCap2'); if (fc2) fc2.value = S.cap2;
          if (S.fmt === 'report') { var fp0 = $('#fPost'); if (fp0) fp0.value = S.postReport; }
          targetIdx = 2;
        }
      }
      S.viewMode = 'slides';
      S.slideIdx = targetIdx;
      save();
      $$('[data-vmode]', screenEl).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-vmode') === 'slides')); });
      var stg = $('#mkStage');
      if (stg) {
        stg.innerHTML = viewerHTML();
        mountPreviews();
        var mpv = $('.mk-stage-main .mk-pv', screenEl);
        if (mpv) { mpv.classList.remove('is-flash'); void mpv.offsetWidth; mpv.classList.add('is-flash'); }
        if (window.innerWidth < 920 && !document.body.classList.contains('ot-on')) stg.scrollIntoView({ block: 'nearest', behavior: K.reduced ? 'auto' : 'smooth' });
      }
      var chEl = $('#mkChecks'); if (chEl) chEl.innerHTML = checksHTML();
      autoGrowAll();
      return;
    }
    if ((t = e.target.closest('[data-fix]'))) {
      var fx = t.getAttribute('data-fix');
      if (fx === 'donor') {
        S.postIg = S.postIg.replace(/\s*\(\s*\)/g, '').replace(/\s*(#[^\n]*)?$/, function (m, tags) {
          return '\n\nДякуємо Фонду «' + O.donor.short + '» (' + DONOR_TAG + '). ' + O.donor.visibility + '.' + (tags ? '\n\n' + tags : '');
        });
        var fp = $('#fPost'); if (fp) { fp.value = S.postIg; autoGrow(fp); }
        live();
      } else if (fx === 'grant') {
        S.postReport = 'Грант ' + O.grant.id + ' · ' + S.postReport;
        var fpr = $('#fPost'); if (fpr) { fpr.value = S.postReport; autoGrow(fpr); }
        live();
      }
      return;
    }
    if ((t = e.target.closest('[data-dl="zip"]'))) { downloadZip(t); return; }
    if ((t = e.target.closest('[data-copy]'))) { copyText(t); return; }
    if (e.target.closest('[data-restart]')) {
      Object.assign(S, JSON.parse(JSON.stringify(DEFAULTS)));
      show('event', true);
    }
  });

  screenEl.addEventListener('input', function (e) {
    var id = e.target.id, val = e.target.value;
    if (e.target.tagName === 'TEXTAREA') autoGrow(e.target);
    if (id === 'fSummary') {
      S.summary = val;
      e.target.classList.remove('o-prefilled');
      live(0);
    } else if (id === 'fCap1') {
      S.cap1 = val;
      e.target.classList.remove('o-prefilled');
      live(1);
    } else if (id === 'fCap2') {
      S.cap2 = val;
      e.target.classList.remove('o-prefilled');
      live(2);
    } else if (id === 'fPost') {
      if (S.fmt === 'report') S.postReport = val;
      else S.postIg = val;
      e.target.classList.remove('o-prefilled');
      live();
    }
  });

  /* «Пройти з прикладом»: підставляє захід e1 і всі дані — далі лише натискати головну кнопку */
  Stage.action('prefill', function () {
    Object.assign(S, JSON.parse(JSON.stringify(DEFAULTS)));
    show('event');
    D.toast('Приклад підставлено: майстерня з кібербезпеки в Очакові. Тисніть «Перевірити фото».');
    var b = $('.mk-primary'); if (b) b.focus();
  });

  if (S.screen === 'carousel' && !S.generated) generate();
  show(S.screen);
})();
