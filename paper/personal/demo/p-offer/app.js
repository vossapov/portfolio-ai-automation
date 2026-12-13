/* p-offer — «Комерційна пропозиція з шаблону».
   Запит m4 (Студія йоги «Прана», 45 м²) → вибір обсягу чипами (концепція / повний проєкт + нагляд) →
   чернетка КП за шаблоном MARYNA.offerTemplate з цінами pricePerM2 і термінами → затвердження → DOCX. */
(function () {
  'use strict';

  var M = window.MARYNA, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = M.fmt;
  var store = D.store('pp-p-offer');

  var AREA = 45;
  var MAIL = M.inbox.filter(function (x) { return x.id === 'm4'; })[0];
  var NOTE = M.notes.filter(function (x) { return x.id === 'n5'; })[0];
  var CLIENT = M.client('c4');
  var TPL = M.offerTemplate;
  var PRICES = TPL.pricePerM2;

  var STEPS = ['Запит', 'Обсяг', 'Чернетка КП', 'Документ'];
  var SCREENS = ['lead', 'scope', 'draft', 'done'];

  var SCOPES = {
    concept: {
      id: 'concept',
      name: 'Концепція інтер’єру',
      rate: PRICES.concept,
      weeks: 2,
      weeksLabel: '2 тижні',
      desc: 'Планування, добірка матеріалів і 3D-візуалізація.',
      includes: [
        'Обмірний план приміщення 45 м² і 2 варіанти зонування рецепції та роздягалень',
        'Стильова концепція: палітра, освітлення, натуральні матеріали',
        '3D-візуалізація ключових зон (рецепція, вхідна група, роздягальня)'
      ],
      stages: [
        { name: 'Етап 1. Заміри й планування', term: '4 робочі дні', share: 40 },
        { name: 'Етап 2. Концепція та 3D-візуалізація', term: '6 робочих днів', share: 60 }
      ]
    },
    full: {
      id: 'full',
      name: 'Повний дизайн-проєкт',
      rate: PRICES.full,
      weeks: 5,
      weeksLabel: '5 тижнів',
      desc: 'Концепція, робочі креслення та відомість матеріалів.',
      includes: [
        'Обмірний план 45 м² та 2 варіанти перепланування рецепції й роздягалень',
        'Концепція та фотореалістичні 3D-візуалізації всіх зон',
        'Повний комплект робочих креслень (електрика, світло, сантехніка, розкладки, меблі на замовлення)',
        'Комплектаційна відомість оздоблювальних матеріалів, світильників і сантехніки'
      ],
      stages: [
        { name: 'Етап 1. Заміри й планувальне рішення', term: '1 тиждень', share: 30 },
        { name: 'Етап 2. Концепція та 3D-візуалізація', term: '2 тижні', share: 35 },
        { name: 'Етап 3. Робоча документація та відомість', term: '2 тижні', share: 35 }
      ]
    }
  };

  var STARTS = [
    { id: 'dec', label: 'Після 20 грудня' },
    { id: 'jan', label: 'З 11 січня 2027' }
  ];

  var FREE_VISIT_TEXT = 'Перший виїзд на об’єкт для огляду й попередніх замірів — безкоштовно.';

  function fresh() {
    return { i: 0, scope: 'concept', supervision: false, start: 'jan', freeVisit: false, drafted: false };
  }
  var S = Object.assign(fresh(), store.get() || {});
  function save() { store.set(S); }
  var screen = document.getElementById('screen');

  function calc() {
    var sc = SCOPES[S.scope] || SCOPES.full;
    var projectSum = AREA * sc.rate;
    return {
      sc: sc,
      projectSum: projectSum,
      supMonthly: PRICES.supervision,
      stages: sc.stages.map(function (st) {
        return { name: st.name, term: st.term, share: st.share, sum: Math.round(projectSum * st.share / 100) };
      })
    };
  }

  function startLabel() {
    var found = STARTS.filter(function (x) { return x.id === S.start; })[0];
    return found ? found.label : STARTS[1].label;
  }

  function go(i) {
    S.i = i;
    save();
    render();
    window.scrollTo(0, 0);
    var h = screen.querySelector('h1');
    if (h) h.focus({ preventScroll: true });
  }

  function render() {
    var name = SCREENS[S.i] || 'lead';
    screen.innerHTML = '<div id="poSteps"></div><div id="poView" class="po-view"></div>';
    K.steps(document.getElementById('poSteps'), STEPS, S.i);
    VIEWS[name](document.getElementById('poView'));
    Stage.state(name);
  }

  var VIEWS = {
    lead: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Вхідний запит від нового клієнта</h1>' +
        '<div class="o-card po-mail">' +
        '<div class="po-mail-head">' +
        '<div class="po-mail-from"><b>' + esc(MAIL.from) + '</b><span class="po-sub">Пошта Gmail · сьогодні, ' + esc(MAIL.time) + '</span></div>' +
        '<span class="o-badge o-badge--warn">' + K.icon('clock') + ' відповісти до вівторка (15.12)</span>' +
        '</div>' +
        '<div class="po-mail-subj">' + esc(MAIL.subject) + '</div>' +
        '<p class="po-mail-body">«' + esc(MAIL.text) + '»</p>' +
        '<div class="po-facts">' +
        '<span class="o-badge">Об’єкт: ' + esc(CLIENT.project) + '</span>' +
        '<span class="o-badge">Площа: ' + AREA + '\u00a0м²</span>' +
        '<span class="o-badge o-badge--ai">Шаблон: ' + esc(TPL.title) + ' (' + TPL.sections.length + ' розділи)</span>' +
        '</div>' +
        '</div>' +
        '<div class="po-chat" id="poLeadChat"></div>' +
        '<div class="o-actions"><button type="button" class="o-btn po-next" data-go="1">' + K.icon('spark') + ' Обрати обсяг робіт ' + K.icon('arrow') + '</button></div>';

      K.ask(document.getElementById('poLeadChat'),
        '<p>Я підхопив дані з листа й вашої нотатки: <b>' + esc(CLIENT.name) + '</b>, ' + AREA + '\u00a0м², рецепція й роздягальні. Шаблон КП і прайс готові — оберіть обсяг робіт, і я порахую вартість та терміни.</p>',
        { think: 850, source: 'Пошта Gmail (09:05) · Нотатка «' + NOTE.text + '»' }
      );
    },

    scope: function (v) {
      var c = calc();
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Який обсяг пропонуємо «Прані»?</h1>' +
        '<p class="o-lead">Ставки підставлено з вашого прайсу. Усі суми автоматично перераховуються на ' + AREA + '\u00a0м².</p>' +
        '<div class="po-group">' +
        '<span class="po-group-title">Основний пакет</span>' +
        '<div class="po-scope-grid">' +
        ['concept', 'full'].map(function (id) {
          var sc = SCOPES[id], on = S.scope === id;
          return '<button type="button" class="po-scope-btn" data-scope="' + id + '" aria-pressed="' + on + '">' +
            '<span class="po-scope-top"><b>' + esc(sc.name) + '</b><span class="po-scope-rate">' + F.money(sc.rate) + '/м²</span></span>' +
            '<span class="po-scope-desc">' + esc(sc.desc) + '</span>' +
            '<span class="po-scope-total">' + F.money(AREA * sc.rate) + ' · ' + esc(sc.weeksLabel) + '</span>' +
            '</button>';
        }).join('') +
        '</div>' +
        '</div>' +
        '<div class="po-group">' +
        '<span class="po-group-title">Нагляд і початок робіт</span>' +
        '<div class="o-chips">' +
        '<button type="button" class="o-chip" data-addon="supervision" aria-pressed="' + S.supervision + '">' +
        (S.supervision ? K.icon('check') : K.icon('plus')) + ' Авторський нагляд · ' + F.money(PRICES.supervision) + '/міс</button>' +
        STARTS.map(function (st) {
          return '<button type="button" class="o-chip" data-start="' + st.id + '" aria-pressed="' + (S.start === st.id) + '">Старт: ' + esc(st.label) + '</button>';
        }).join('') +
        '</div>' +
        '</div>' +
        '<div class="po-calc" aria-live="polite">' +
        '<div class="po-calc-row"><span>' + esc(c.sc.name) + ' (' + AREA + '\u00a0м² × ' + F.money(c.sc.rate) + '/м²)</span><span class="po-calc-val">' + F.money(c.projectSum) + '</span></div>' +
        (S.supervision ? '<div class="po-calc-row"><span>Авторський нагляд (окремо під час ремонту)</span><span class="po-calc-val">' + F.money(c.supMonthly) + '/міс</span></div>' : '') +
        '<div class="po-calc-row"><span>Орієнтовний термін · старт ' + esc(startLabel().toLowerCase()) + '</span><span class="po-calc-val">' + esc(c.sc.weeksLabel) + '</span></div>' +
        '<div class="po-calc-row is-sum"><span>Вартість проєкту</span><span class="po-calc-val">' + F.money(c.projectSum) + (S.supervision ? ' + нагляд' : '') + '</span></div>' +
        '</div>' +
        '<div class="o-actions">' +
        '<button type="button" class="o-btn po-next" data-go="2">' + K.icon('spark') + ' Зібрати КП за шаблоном</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-go="0">Назад до листа</button>' +
        '</div>';
    },

    draft: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Чернетка комерційної пропозиції</h1>' +
        '<p class="o-lead">Усі 4 розділи зібрано за вашим шаблоном у спокійному тоні на «ви». Перевірте перед формуванням документа.</p>' +
        '<div class="po-chat" id="poDraftChat"></div>' +
        '<div id="poDraftBody"></div>';

      var c = calc();
      var think = S.drafted ? 0 : 850;
      K.ask(document.getElementById('poDraftChat'),
        '<p>Підготував КП для <b>' + esc(CLIENT.name) + '</b> (' + AREA + '\u00a0м²): <b>' + esc(c.sc.name) + '</b> — <b>' + F.money(c.projectSum) + '</b>, термін ' + esc(c.sc.weeksLabel) +
        (S.supervision ? ', плюс авторський нагляд ' + F.money(c.supMonthly) + '/міс' : '') + '.</p>',
        { think: think, source: 'Шаблон КП Марини (4 розділи) · Прайс 2026 · Лист «Прани»' }
      ).then(function () {
        if (!v.isConnected) return;
        S.drafted = true;
        save();
        renderDraftBody();
      });
    },

    done: function (v) {
      var c = calc();
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Комерційна пропозиція готова</h1>' +
        '<p class="o-lead">Марина перевірила й затвердила всі 4 розділи. Файл DOCX готовий до відправки студії йоги «Прана».</p>' +
        '<div class="po-paper" aria-label="Перегляд документа комерційної пропозиції">' +
        '<p class="po-paper-mark">Демо-документ · вигадані дані</p>' +
        '<p class="po-paper-t">' + esc(TPL.title) + ' · ' + esc(CLIENT.name) + '</p>' +
        '<p class="po-paper-s">' + esc(CLIENT.project) + ' (' + AREA + '\u00a0м²) · старт ' + esc(startLabel().toLowerCase()) + ' · від ' + esc(F.dateNum(M.today)) + '</p>' +
        '<div class="po-paper-sum"><span>' + esc(c.sc.name) + ': ' + F.money(c.projectSum) + '</span><span>· ' + esc(c.sc.weeksLabel) + '</span>' +
        (S.supervision ? '<span>· Нагляд: ' + F.money(c.supMonthly) + '/міс</span>' : '') + '</div>' +
        '<ul class="po-paper-toc">' +
        TPL.sections.map(function (title, idx) {
          return '<li>' + esc(title) + (idx === 0 && S.freeVisit ? ' <span class="po-sub">· з умовою про безкоштовний виїзд</span>' : '') + '</li>';
        }).join('') +
        '</ul>' +
        '<p class="po-paper-sign">' + esc(M.me.name) + ' · ' + esc(M.me.job) + ' (' + esc(M.me.fop) + ') · ' + esc(M.me.email) + '</p>' +
        '</div>' +
        '<div class="o-actions">' +
        '<button type="button" class="o-btn o-btn--sun po-next" data-docx>' + K.icon('download') + ' Завантажити DOCX</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-go="2">Повернутися до чернетки</button>' +
        '</div>';
    }
  };

  function renderDraftBody() {
    var box = document.getElementById('poDraftBody');
    if (!box) return;
    var c = calc();
    box.innerHTML =
      '<div class="po-sections">' +
      '<section class="po-sec">' +
      '<div class="po-sec-h"><h2>1. ' + esc(TPL.sections[0]) + '</h2><span class="o-badge">' + esc(c.sc.name) + '</span></div>' +
      '<ul class="po-list">' +
      c.sc.includes.map(function (item) { return '<li>' + esc(item) + '</li>'; }).join('') +
      (S.supervision ? '<li>Авторський нагляд на час ремонту: 1 виїзд на тиждень, перевірка відповідності проєкту, консультації майстрів.</li>' : '') +
      (S.freeVisit ? '<li><span class="po-edit">' + esc(FREE_VISIT_TEXT) + '</span></li>' : '') +
      '</ul>' +
      '<div class="po-note-bar">' +
      (S.freeVisit
        ? '<span class="po-okline" tabindex="-1">' + K.icon('check') + ' Додано Мариною: перший виїзд безкоштовно</span>'
        : '<button type="button" class="o-btn o-btn--ghost o-btn--sm" data-add-note>' + K.icon('plus') + ' Додати: перший виїзд на замір безкоштовно</button>') +
      '</div>' +
      '</section>' +

      '<section class="po-sec">' +
      '<div class="po-sec-h"><h2>2. ' + esc(TPL.sections[1]) + '</h2><span class="o-badge">Усього ' + esc(c.sc.weeksLabel) + '</span></div>' +
      '<div class="o-scroll-x"><table class="o-table po-table"><thead><tr><th>Етап</th><th>Термін</th><th>Оплата</th></tr></thead><tbody>' +
      c.stages.map(function (st) {
        return '<tr><td>' + esc(st.name) + '</td><td>' + esc(st.term) + '</td><td>' + st.share + '\u00a0% (' + F.money(st.sum) + ')</td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<p class="po-sub">Старт робіт: ' + esc(startLabel()) + '. Дійсність пропозиції — 14 календарних днів.</p>' +
      '</section>' +

      '<section class="po-sec">' +
      '<div class="po-sec-h"><h2>3. ' + esc(TPL.sections[2]) + '</h2><span class="o-badge o-badge--ok">' + F.money(c.projectSum) + '</span></div>' +
      '<div class="o-scroll-x"><table class="o-table po-table"><thead><tr><th>Послуга</th><th>Розрахунок</th><th>Сума</th></tr></thead><tbody>' +
      '<tr><td>' + esc(c.sc.name) + '</td><td>' + AREA + '\u00a0м² × ' + F.money(c.sc.rate) + '/м²</td><td><b>' + F.money(c.projectSum) + '</b></td></tr>' +
      (S.supervision ? '<tr><td>Авторський нагляд (за потреби)</td><td>щомісячно під час ремонту</td><td><b>' + F.money(c.supMonthly) + '/міс</b></td></tr>' : '') +
      '</tbody></table></div>' +
      '<p class="po-sub">Оплата на рахунок ФОП (3 група, без ПДВ) поетапно за договором.</p>' +
      '</section>' +

      '<section class="po-sec">' +
      '<div class="po-sec-h"><h2>4. ' + esc(TPL.sections[3]) + '</h2></div>' +
      '<ul class="po-list">' +
      '<li>Коротке підтвердження обраного пакета й зручного дня для замірів.</li>' +
      '<li>План приміщення від БТІ або орендодавця (якщо є) та 3–5 фото інтер’єрів, які вам близькі за настроєм.</li>' +
      '</ul>' +
      '<p class="po-sub">Гарного дня, Марина · ' + esc(M.me.job) + '</p>' +
      '</section>' +
      '</div>' +

      '<div class="o-actions" style="margin-top:14px">' +
      '<button type="button" class="o-btn o-btn--sun po-next" data-go="3">' + K.icon('check') + ' Затвердити КП</button>' +
      '<button type="button" class="o-btn o-btn--ghost" data-go="1">Змінити обсяг</button>' +
      '</div>';
  }

  /* ───────────── DOCX (WordprocessingML через JSZip) ───────────── */
  function xml(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function para(text, o) {
    o = o || {};
    return '<w:p><w:pPr>' + (o.center ? '<w:jc w:val="center"/>' : '') + '<w:spacing w:after="' + (o.after == null ? 110 : o.after) + '"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>' +
      (o.bold ? '<w:b/>' : '') + (o.italic ? '<w:i/>' : '') + (o.color ? '<w:color w:val="' + o.color + '"/>' : '') + '<w:sz w:val="' + (o.size || 22) + '"/></w:rPr><w:t xml:space="preserve">' + xml(text) + '</w:t></w:r></w:p>';
  }
  function table(head, rows, widths) {
    var cell = function (t, w, b) {
      return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + (b ? '<w:shd w:val="clear" w:color="auto" w:fill="E4EEF8"/>' : '') + '</w:tcPr>' + para(t, { bold: b, size: 19, after: 40 }) + '</w:tc>';
    };
    var border = '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (b) { return '<w:' + b + ' w:val="single" w:sz="4" w:color="A0A8B4"/>'; }).join('') + '</w:tblBorders>';
    return '<w:tbl><w:tblPr><w:tblW w:w="' + widths.reduce(function (a, b) { return a + b; }, 0) + '" w:type="dxa"/>' + border + '</w:tblPr><w:tblGrid>' + widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join('') + '</w:tblGrid>' +
      '<w:tr>' + head.map(function (h, i) { return cell(h, widths[i], true); }).join('') + '</w:tr>' +
      rows.map(function (r) { return '<w:tr>' + r.map(function (x, i) { return cell(x, widths[i]); }).join('') + '</w:tr>'; }).join('') + '</w:tbl>' + para('', { after: 80 });
  }

  function buildDocx() {
    var c = calc();
    var body = para('Демо-документ · вигадані дані', { size: 16, color: '8A879C' }) +
      para(TPL.title, { bold: true, size: 32, color: '1F3A5F', after: 60 }) +
      para(CLIENT.name + ' · ' + CLIENT.project + ' (' + AREA + ' м²)', { size: 22, after: 40 }) +
      para(F.dateNum(M.today) + ' · Орієнтовний початок робіт ' + startLabel().toLowerCase(), { size: 20, color: '5B5870', after: 200 }) +
      para('Вітаю! Дякую за звернення. Нижче — пропозиція щодо оновлення рецепції та роздягалень із переліком робіт, етапами й вартістю.', { size: 22, after: 200 });

    body += para('1. ' + TPL.sections[0] + ' (' + c.sc.name + ')', { bold: true, size: 25, color: '1F3A5F', after: 80 });
    c.sc.includes.forEach(function (item) { body += para('— ' + item, { after: 70 }); });
    if (S.supervision) body += para('— Авторський нагляд на час ремонту: щотижневі виїзди, звірка з кресленнями, відповіді майстрам.', { after: 70 });
    if (S.freeVisit) body += para('— ' + FREE_VISIT_TEXT, { bold: true, after: 100 });

    body += para('2. ' + TPL.sections[1] + ' (усього ' + c.sc.weeksLabel + ')', { bold: true, size: 25, color: '1F3A5F', after: 80 });
    body += table(['Етап', 'Термін', 'Оплата'], c.stages.map(function (st) {
      return [st.name, st.term, st.share + ' % (' + F.money(st.sum) + ')'];
    }), [5200, 1900, 2500]);

    body += para('3. ' + TPL.sections[2], { bold: true, size: 25, color: '1F3A5F', after: 80 });
    var priceRows = [[c.sc.name, AREA + ' м² × ' + F.money(c.sc.rate) + '/м²', F.money(c.projectSum)]];
    if (S.supervision) priceRows.push(['Авторський нагляд (за потреби)', 'щомісячно під час ремонту', F.money(c.supMonthly) + '/міс']);
    body += table(['Послуга', 'Розрахунок', 'Сума'], priceRows, [4200, 3200, 2200]);
    body += para('Оплата на рахунок ФОП поетапно за договором. ПДВ не нараховується. Пропозиція дійсна 14 днів.', { size: 20, color: '5B5870', after: 180 });

    body += para('4. ' + TPL.sections[3], { bold: true, size: 25, color: '1F3A5F', after: 80 });
    body += para('— Коротке підтвердження обраного пакета й зручного дня для зустрічі на об’єкті.', { after: 70 });
    body += para('— План приміщення (якщо є) та кілька фото інтер’єрів, які близькі за атмосферою.', { after: 200 });

    body += para('Гарного дня, ' + M.me.short, { bold: true, size: 22, after: 40 });
    body += para(M.me.name + ' · ' + M.me.job + ' · ' + M.me.city + ' · ' + M.me.email, { size: 19, color: '5B5870' });

    var footer = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      para('Демо-документ · вигадані дані · ' + M.me.name, { size: 16, color: '8A879C', center: true }) + '</w:ftr>';
    var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>' + body +
      '<w:sectPr><w:footerReference w:type="default" r:id="rIdF"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="850" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>';

    var zip = new window.JSZip();
    zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>');
    zip.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    zip.file('word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdF" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>');
    zip.file('word/document.xml', doc);
    zip.file('word/footer1.xml', footer);
    return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }

  /* ───────────── події ───────────── */
  function updateScope(button, attribute) {
    var value = button.getAttribute(attribute);
    save();
    render();
    screen.querySelector('[' + attribute + '="' + value + '"]').focus({ preventScroll: true });
  }

  screen.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.disabled) return;

    if (b.hasAttribute('data-go')) {
      var target = +b.getAttribute('data-go');
      if (target === 2) S.drafted = false;
      go(target);
      return;
    }
    if (b.hasAttribute('data-scope')) {
      S.scope = b.getAttribute('data-scope');
      S.drafted = false;
      updateScope(b, 'data-scope');
      return;
    }
    if (b.hasAttribute('data-addon')) {
      S.supervision = !S.supervision;
      S.drafted = false;
      updateScope(b, 'data-addon');
      return;
    }
    if (b.hasAttribute('data-start')) {
      S.start = b.getAttribute('data-start');
      updateScope(b, 'data-start');
      return;
    }
    if (b.hasAttribute('data-add-note')) {
      S.freeVisit = true;
      save();
      renderDraftBody();
      screen.querySelector('.po-okline').focus({ preventScroll: true });
      return;
    }
    if (b.hasAttribute('data-docx')) {
      if (!window.JSZip) { D.toast('Не вдалося зібрати документ', { error: true }); return; }
      b.disabled = true;
      buildDocx().then(function (blob) {
        D.download(blob, 'КП_Студія_йоги_Прана_45м2_ДЕМО.docx');
        if (!document.body.classList.contains('ot-on')) D.toast('Комерційну пропозицію завантажено');
      }).catch(function () {
        D.toast('Не вдалося зібрати документ', { error: true });
      }).finally(function () {
        b.disabled = false;
      });
    }
  });

  Stage.action('prefill', function () {
    S.scope = 'full';
    S.supervision = true;
    S.freeVisit = true;
    S.drafted = false;
    save();
    go(2);
    D.toast('Підставлено повний проєкт із авторським наглядом');
  });

  render();
})();
