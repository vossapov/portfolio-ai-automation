/* crm-apply — «Заява з телефона в PDF».
   Мама учасниці відкриває посилання з Telegram-каналу «Обрію» → коротка анкета на телефоні (програма, місце й курс
   уже підставлені з посилання) → інтерфейс підказує, які документи сфотографувати, показує схему правильного знімка
   й перевіряє кожне фото → координатор Андрій отримує готову заяву з перевіркою за Положенням про набір →
   PDF «Заява_ЦШ-2026-047_ДЕМО.pdf». ШІ імітований: перевірки детерміновані з даних нижче й OBRIY. */
(function () {
  'use strict';

  var O = window.OBRIY, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = O.fmt;
  var store = D.store('obr-crm-apply');
  var screen = document.getElementById('screen');
  var ANDRII = O.person('andrii');

  /* ───── дані набору (вигадані; у OBRIY їх немає) ───── */
  var APP_NO = 'ЦШ-2026-047';
  var SENT_AT = '19:42';
  var INTAKE = { title: 'Цифрова школа · зимовий набір', start: '2027-01-12', place: 'Очаків, бібліотека для юнацтва', seats: 18, taken: 12, laptops: 4 };
  var PLACES = ['Очаків, бібліотека для юнацтва', 'Миколаїв, хаб «Обрій»', 'Нова Одеса, ліцей № 1', 'Воскресенське, будинок культури'];
  var COURSES = [['web', 'Веброзробка'], ['py', 'Python'], ['cyber', 'Кібербезпека']];
  var RULES = { doc: 'Положення про набір до «Цифрової школи»', age: 'п. 2.1', docs: 'п. 2.3', seats: 'п. 3.2' };
  var EX = { child: 'Злата Ковальчук', birth: '09.03.2012', school: 'Очаківська гімназія № 2, 8-Б', parent: 'Оксана Ковальчук', phone: '+380 67 000 12 34' };

  var SCREENS = ['kid', 'parent', 'docs', 'sent', 'desk', 'done'];
  var STEP_OF = { kid: 0, parent: 1, docs: 2, sent: 2, desk: 3, done: 4 };
  var STEPS = ['Анкета', 'Батьки й згоди', 'Документи', 'Координатор', 'Заява PDF'];

  function fresh() {
    return { screen: 'kid', place: PLACES[0], course: 'web', child: '', birth: '', school: '', parent: '', phone: '', idp: '', laptop: '', photo: '', pd: false, shots: { birth: 0, idp: 0 } };
  }
  var S = Object.assign(fresh(), store.get() || {});
  if (SCREENS.indexOf(S.screen) < 0) S.screen = 'kid';
  function save() { store.set(S); }
  function $(s) { return screen.querySelector(s); }
  /* під час екскурсії гід уже пояснює, що сталося, — тост лише перекрив би його */
  function note(msg, o) { if (!document.body.classList.contains('ot-on') || (o && o.error)) D.toast(msg, o); }

  /* ───── перевірки ───── */
  function parseBirth(s) {
    var m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(String(s).trim());
    if (!m) return null;
    var d = new Date(+m[3], +m[2] - 1, +m[1]);
    if (d.getMonth() !== +m[2] - 1) return null;
    return d;
  }
  function age() {
    var b = parseBirth(S.birth); if (!b) return null;
    var t = O.today.split('-'), y = +t[0] - b.getFullYear();
    if (+t[1] - 1 < b.getMonth() || (+t[1] - 1 === b.getMonth() && +t[2] < b.getDate())) y--;
    return y;
  }
  function ageOk() { var a = age(); return a != null && a >= 13 && a <= 17; }
  function phoneOk() { return String(S.phone).replace(/\D/g, '').length === 12; }
  function nameOk(v) { return String(v).trim().split(/\s+/).length >= 2; }
  function kidOk() { return nameOk(S.child) && ageOk() && S.school.trim().length > 3; }
  function parentOk() { return nameOk(S.parent) && phoneOk() && S.idp && S.laptop && S.photo && S.pd; }
  function needDocs() {
    var d = [{ id: 'birth', title: 'Свідоцтво про народження', why: 'підтверджує вік (' + RULES.docs + ')' }];
    if (S.idp === 'yes') d.push({ id: 'idp', title: 'Довідка ВПО', why: 'ви позначили статус ВПО' });
    return d;
  }
  function docsDone() { return needDocs().filter(function (d) { return S.shots[d.id] === 2; }).length; }
  function docsOk() { return docsDone() === needDocs().length; }
  function course() { return COURSES.filter(function (c) { return c[0] === S.course; })[0][1]; }
  function lc(s) { return /^.[а-яіїєґ]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  function yn(v) { return v === 'yes' ? 'так' : 'ні'; }

  /* ───── рендер ───── */
  function go(name) {
    S.screen = name; save(); render();
    window.scrollTo({ top: 0, behavior: K.reduced ? 'auto' : 'smooth' });
    var h = screen.querySelector('h1'); if (h) h.focus({ preventScroll: true });
  }
  function render() {
    screen.innerHTML = '<nav class="ca-steps"></nav><div class="ca-view"></div>';
    K.steps($('.ca-steps'), STEPS, STEP_OF[S.screen]);
    VIEWS[S.screen]($('.ca-view'));
    Stage.state(S.screen);
  }

  function phone(body, aside) {
    return '<div class="ca-stagewrap"><div class="o-phone ca-phone">' +
      '<div class="ca-ph-top"><span class="o-mark" aria-hidden="true">О</span><span><b>' + esc(INTAKE.title) + '</b><small>заява на участь · ' + esc(O.org.site) + '</small></span></div>' +
      '<div class="ca-ph-body">' + body + '</div></div>' +
      '<aside class="ca-aside o-muted">' + K.icon('user') + '<span>' + aside + '</span></aside></div>';
  }
  function input(id, label, value, attrs, hint) {
    return '<label class="o-field"><span>' + label + '</span><input class="o-input" id="' + id + '" data-f="' + id + '" value="' + esc(value) + '" autocomplete="off" ' + (attrs || '') + '>' +
      '<small class="ca-hint" id="' + id + 'Hint" aria-live="polite">' + (hint || '') + '</small></label>';
  }
  function chips(name, label, opts, cur) {
    return '<div class="o-field" role="radiogroup" aria-labelledby="' + name + 'L"><span id="' + name + 'L">' + label + '</span><div class="o-chips">' +
      opts.map(function (o) {
        var on = String(cur) === String(o[0]);
        return '<button type="button" role="radio" class="o-chip" data-g="' + name + '" data-v="' + esc(o[0]) + '" aria-checked="' + on + '" aria-pressed="' + on + '">' + esc(o[1]) + '</button>';
      }).join('') + '</div></div>';
  }

  var VIEWS = {
    kid: function (v) {
      v.innerHTML = phone(
        '<h1 class="o-h2" tabindex="-1">Хто йтиме на заняття?</h1>' +
        '<p class="ca-pre">' + K.icon('check') + '<span>Програму, місце й курс підставлено з посилання, за яким ви прийшли.</span></p>' +
        '<label class="o-field"><span>Де займатиметься</span><select class="o-select o-prefilled" id="caPlace">' + PLACES.map(function (p) { return '<option' + (p === S.place ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join('') + '</select></label>' +
        chips('course', 'Курс', COURSES, S.course) +
        input('child', 'Прізвище та ім’я дитини', S.child, 'placeholder="Як у свідоцтві"') +
        input('birth', 'Дата народження', S.birth, 'inputmode="numeric" placeholder="дд.мм.рррр"') +
        input('school', 'Школа і клас', S.school, 'placeholder="Наприклад, гімназія № 2, 8-Б"') +
        '<div class="ca-ph-actions"><button type="button" class="o-btn ca-next" data-go="parent"' + (kidOk() ? '' : ' disabled') + '>Далі ' + K.icon('arrow') + '</button></div>',
        'Так анкету бачать батьки на телефоні — за посиланням із Telegram-каналу «Обрію» чи QR-кодом на афіші. Частину полів уже заповнено.');
      syncKid();
    },

    parent: function (v) {
      v.innerHTML = phone(
        '<h1 class="o-h2" tabindex="-1">Контакти й згоди</h1>' +
        input('parent', 'Ваше прізвище та ім’я', S.parent, 'placeholder="Мама, тато або опікун"') +
        input('phone', 'Телефон', S.phone, 'inputmode="tel" placeholder="+380 …"') +
        chips('idp', 'Родина має статус ВПО?', [['yes', 'Так'], ['no', 'Ні']], S.idp) +
        chips('laptop', 'Потрібен ноутбук на заняттях?', [['yes', 'Так, свого немає'], ['no', 'Ні, є свій']], S.laptop) +
        chips('photo', 'Можна публікувати фото з занять?', [['yes', 'Так'], ['no', 'Ні, розмити обличчя']], S.photo) +
        '<label class="ca-check"><input type="checkbox" id="caPd"' + (S.pd ? ' checked' : '') + '><span>Погоджуюсь на обробку персональних даних для участі в програмі<em>Дані бачать лише координатор і керівниця «Обрію».</em></span></label>' +
        '<div class="ca-ph-actions"><button type="button" class="o-btn ca-next" data-go="docs"' + (parentOk() ? '' : ' disabled') + '>Далі: фото документів ' + K.icon('arrow') + '</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-go="kid">Назад</button></div>',
        'Обов’язкові поля підсвічуються одразу, а не після відправки, — заява не повернеться на доопрацювання.');
    },

    docs: function (v) {
      var need = needDocs();
      v.innerHTML = phone(
        '<h1 class="o-h2" tabindex="-1">Сфотографуйте документи</h1>' +
        '<p class="o-muted ca-small">Для вашої заяви потрібно ' + need.length + ' ' + F.plural(need.length, 'фото', 'фото', 'фото') + '. Ксерокопії не потрібні.</p>' +
        '<figure class="ca-scheme" aria-label="Схема правильного знімка">' + schemeSVG() +
        '<figcaption><ul><li>' + K.icon('check') + 'Усі 4 кути в кадрі</li><li>' + K.icon('check') + 'Без відблиску й тіні</li><li>' + K.icon('check') + 'Телефон паралельно до аркуша</li></ul></figcaption></figure>' +
        '<ul class="ca-docs">' + need.map(docRow).join('') + '</ul>' +
        '<div class="ca-complete"><div class="ca-complete-t"><span>Комплект документів</span><b id="caDocsN">' + docsDone() + ' з ' + need.length + '</b></div><div class="o-bar"><i id="caDocsBar" style="width:' + Math.round(docsDone() / need.length * 100) + '%"></i></div></div>' +
        '<div class="ca-ph-actions"><button type="button" class="o-btn o-btn--sun ca-next" data-send' + (docsOk() ? '' : ' disabled') + '>' + K.icon('send') + ' Надіслати заяву</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-go="parent">Назад</button></div>',
        'Помічник одразу перевіряє кожне фото: чи видно всі кути, чи читається текст і чи збігаються ПІБ і дата з анкетою.');
    },

    sent: function (v) {
      v.innerHTML = phone(
        '<div class="ca-sent"><span class="ca-sent-ic">' + K.icon('check') + '</span>' +
        '<h1 class="o-h2" tabindex="-1">Заяву надіслано</h1>' +
        '<p>№ ' + APP_NO + ' · ' + esc(F.dateNum(O.today)) + ', ' + SENT_AT + '</p>' +
        '<p class="o-muted">' + esc(ANDRII.name) + ', координатор «Цифрової школи», підтвердить місце в групі до ' + esc(F.date('2026-12-15')) + '. Старт занять — ' + esc(F.date(INTAKE.start)) + '.</p></div>' +
        '<div class="ca-ph-actions"><button type="button" class="o-btn ca-next" data-go="desk">' + K.icon('user') + ' Що отримав координатор</button></div>',
        'Оксана витратила кілька хвилин на телефоні. Ні роздруківок, ні сканів, ні повторного заповнення.');
    },

    desk: function (v) {
      var a = age();
      v.innerHTML =
        '<div class="ca-desk">' +
        '<div class="ca-desk-h"><h1 class="o-h1" tabindex="-1">Нова заява № ' + APP_NO + '</h1>' +
        '<div class="o-actions"><span class="o-badge">' + K.icon('clock') + ' ' + esc(F.dateNum(O.today)) + ', ' + SENT_AT + ' · з телефона</span><span class="o-badge o-badge--ok" data-manual>' + K.icon('check') + ' вручну перенесено: 0 полів</span></div></div>' +
        '<div class="ca-desk-grid">' +
        '<section class="o-card ca-form" aria-label="Дані заяви"><h2 class="o-h2">Дані заяви</h2><dl class="ca-dl">' +
        rows().map(function (r, i) { return '<div style="--i:' + i + '"><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') +
        '</dl></section>' +
        '<div class="ca-side">' +
        '<section class="o-card" aria-label="Документи"><h2 class="o-h2">Документи</h2><ul class="ca-docs ca-docs--desk">' + needDocs().map(function (d) {
          return '<li><span class="ca-thumb is-ok">' + docSVG(d.id, false) + '</span><span class="ca-doc-t"><b>' + esc(d.title) + '</b><span class="ca-ok">' + K.icon('check') + ' читається, дані збігаються</span></span></li>';
        }).join('') + '</ul></section>' +
        '<div id="caCheck"></div>' +
        '</div></div>' +
        '<div class="o-actions ca-desk-act" id="caAct"></div></div>';
      K.ask(document.getElementById('caCheck'),
        '<p><b>Заява комплектна, можна приймати.</b></p><ul class="ca-checks">' +
        '<li>' + K.icon('check') + 'Вік ' + a + ' ' + F.plural(a, 'рік', 'роки', 'років') + ' — у межах 13–17 (' + RULES.age + ')</li>' +
        '<li>' + K.icon('check') + 'Документи: ' + needDocs().map(function (d) { return lc(d.title); }).join(', ') + ' (' + RULES.docs + ')</li>' +
        '<li>' + K.icon('check') + 'Група «' + esc(S.place.split(',')[0]) + '»: зайнято ' + INTAKE.taken + ' з ' + INTAKE.seats + ' місць (' + RULES.seats + ')</li>' +
        (S.laptop === 'yes' ? '<li>' + K.icon('alert') + 'Потрібен ноутбук: на локації вільних ' + INTAKE.laptops + ' — закріпіть один за дитиною</li>' : '') +
        (S.photo === 'no' ? '<li>' + K.icon('alert') + 'Фото без згоди: обличчя розмивати (п. 6.3 угоди)</li>' : '') +
        '</ul>',
        { think: 900, source: RULES.doc + ' · список групи «' + S.place.split(',')[0] + '»' }
      ).then(function () {
        var act = document.getElementById('caAct');
        if (act) act.innerHTML = '<button type="button" class="o-btn ca-next" data-accept>' + K.icon('check') + ' Прийняти заяву</button>';
      });
    },

    done: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Заява прийнята й готова до архіву</h1>' +
        '<p class="o-lead">PDF зібрано з анкети й фото без жодного ручного переносу. Його можна роздрукувати для підпису або додати до звіту донору.</p>' +
        '<div class="ca-paper" aria-label="Перегляд заяви">' +
        '<p class="ca-paper-mark">Демо-документ · вигадані дані</p>' +
        '<p class="ca-paper-org">' + esc(O.org.name) + ' · ' + esc(O.org.city) + ', ' + esc(O.org.region) + '</p>' +
        '<p class="ca-paper-t">Заява на участь у програмі «Цифрова школа»</p>' +
        '<p class="ca-paper-s">№ ' + APP_NO + ' від ' + esc(F.dateNum(O.today)) + '</p>' +
        '<dl class="ca-paper-dl">' + rows().slice(0, 6).map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
        '<p class="ca-paper-foot">Додатки: ' + needDocs().map(function (d) { return lc(d.title); }).join(', ') + ' · Прийняв: ' + esc(ANDRII.name) + '</p>' +
        '</div>' +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun ca-next" data-pdf>' + K.icon('download') + ' Завантажити PDF</button><button type="button" class="o-btn o-btn--ghost" data-go="desk">Повернутися до заяви</button></div>';
    }
  };

  function rows() {
    var a = age();
    return [
      ['Програма', INTAKE.title],
      ['Місце занять', S.place],
      ['Курс', course()],
      ['Дитина', S.child],
      ['Дата народження', S.birth + (a != null ? ' (' + a + ' ' + F.plural(a, 'рік', 'роки', 'років') + ')' : '')],
      ['Школа і клас', S.school],
      ['Батько / мати', S.parent],
      ['Телефон', S.phone],
      ['Статус ВПО', yn(S.idp)],
      ['Потрібен ноутбук', yn(S.laptop)],
      ['Згода на фото', S.photo === 'yes' ? 'так' : 'ні — розмивати обличчя'],
      ['Обробка персональних даних', S.pd ? 'згода надана' : 'немає згоди']
    ];
  }

  function docRow(d) {
    var st = S.shots[d.id];
    var res = st === 0 ? '<span class="ca-doc-why">' + esc(d.why) + '</span>' :
      st === 1 ? '<span class="ca-warn" role="status">' + K.icon('alert') + ' Обрізано нижній правий кут і є відблиск. Перезніміть, тримаючи телефон рівно.</span>' :
      '<span class="ca-ok" role="status">' + K.icon('check') + ' ' + esc(okText(d.id)) + '</span>';
    return '<li data-doc="' + d.id + '" class="' + (st === 2 ? 'is-ok' : st === 1 ? 'is-bad' : '') + '">' +
      '<span class="ca-thumb' + (st === 2 ? ' is-ok' : st === 1 ? ' is-bad' : '') + '">' + (st ? docSVG(d.id, st === 1) : K.icon('camera')) + '</span>' +
      '<span class="ca-doc-t"><b>' + esc(d.title) + '</b>' + res + '</span>' +
      (st === 2 ? '' : '<button type="button" class="o-btn o-btn--sm' + (st === 1 ? ' o-btn--sun' : '') + '" data-shot="' + d.id + '">' + K.icon('camera') + (st === 1 ? ' Перезняти' : ' Сфотографувати') + '</button>') +
      '</li>';
  }
  function okText(id) {
    if (id === 'birth') return 'Читається: ' + S.child + ', ' + S.birth + ' — збігається з анкетою';
    return 'Довідка ВПО на ' + S.parent.split(' ')[0] + ' ' + S.parent.split(' ')[1] + ' — ПІБ збігається';
  }

  /* ───── ілюстрації ───── */
  function schemeSVG() {
    return '<svg viewBox="0 0 220 120" aria-hidden="true" class="ca-scheme-svg">' +
      '<rect x="62" y="4" width="96" height="112" rx="14" fill="#172233"/><rect x="68" y="12" width="84" height="96" rx="6" fill="#dfe7f0"/>' +
      '<rect x="80" y="24" width="60" height="72" rx="2" fill="#fff" stroke="#9fb0c4"/>' +
      '<path d="M86 34h40M86 42h48M86 50h30M86 62h44M86 70h36M86 80h22" stroke="#9fb0c4" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M76 30v-10h10M134 20h10v10M144 90v10h-10M86 100H76V90" fill="none" stroke="#2f9e6a" stroke-width="3" stroke-linecap="round"/>' +
      '<g fill="#2f9e6a"><circle cx="30" cy="34" r="12" opacity=".14"/><path d="M24 34l4 4 8-8" fill="none" stroke="#2f9e6a" stroke-width="3" stroke-linecap="round"/></g>' +
      '<g><circle cx="190" cy="34" r="12" fill="#c8402e" opacity=".14"/><path d="M185 29l10 10M195 29l-10 10" stroke="#c8402e" stroke-width="3" stroke-linecap="round"/></g>' +
      '<rect x="172" y="54" width="34" height="42" rx="2" fill="#fff" stroke="#c9b7a8" transform="rotate(14 189 75)"/><path d="M178 60l22 30" stroke="#f5e3a0" stroke-width="8" opacity=".9"/>' +
      '<rect x="12" y="54" width="34" height="42" rx="2" fill="#fff" stroke="#9fb0c4"/>' +
      '</svg>';
  }
  function docSVG(id, bad) {
    var title = id === 'birth' ? 'СВІДОЦТВО' : 'ДОВІДКА ВПО';
    var col = id === 'birth' ? '#e9d9b8' : '#d7e4ef';
    return '<svg viewBox="0 0 60 78" aria-hidden="true"><g' + (bad ? ' transform="rotate(-9 30 39) translate(6 8)"' : '') + '>' +
      '<rect x="4" y="4" width="52" height="70" rx="2" fill="' + col + '" stroke="#8a7a5c" stroke-width="1"/>' +
      '<text x="30" y="17" text-anchor="middle" font-size="6" font-family="system-ui,sans-serif" font-weight="700" fill="#5a4a2c">' + title + '</text>' +
      '<path d="M11 26h38M11 33h30M11 40h34M11 47h24M11 56h20" stroke="#8a7a5c" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
      '<circle cx="44" cy="62" r="6" fill="none" stroke="#2d5b94" stroke-width="1.5" opacity=".7"/></g>' +
      (bad ? '<path d="M0 50 L60 20 L60 0 L46 0 Z" fill="#fff" opacity=".55"/>' : '') + '</svg>';
  }

  /* ───── живі перевірки полів ───── */
  function syncKid() {
    var h = document.getElementById('birthHint');
    if (h) {
      var a = age();
      h.className = 'ca-hint' + (S.birth.length >= 10 ? (ageOk() ? ' is-ok' : ' is-bad') : '');
      h.innerHTML = S.birth.length < 10 ? '' : a == null ? 'Перевірте дату: дд.мм.рррр' :
        ageOk() ? K.icon('check') + ' ' + a + ' ' + F.plural(a, 'рік', 'роки', 'років') + ' — підходить для програми (13–17)' : 'Програма для підлітків 13–17 років';
    }
    var b = $('[data-go="parent"]'); if (b) b.disabled = !kidOk();
  }
  function syncParent() {
    var h = document.getElementById('phoneHint');
    if (h) {
      var n = String(S.phone).replace(/\D/g, '').length;
      h.className = 'ca-hint' + (n >= 12 ? ' is-ok' : n > 0 ? '' : '');
      h.innerHTML = n >= 12 ? K.icon('check') + ' Номер повний — на нього прийде підтвердження' : '';
    }
    var b = $('[data-go="docs"]'); if (b) b.disabled = !parentOk();
  }
  function refreshDocs() {
    var ul = $('.ca-docs'); if (!ul) return;
    ul.innerHTML = needDocs().map(docRow).join('');
    var n = needDocs().length;
    document.getElementById('caDocsN').textContent = docsDone() + ' з ' + n;
    document.getElementById('caDocsBar').style.width = Math.round(docsDone() / n * 100) + '%';
    $('[data-send]').disabled = !docsOk();
  }

  /* ───── PDF: сторінку малюємо на canvas системним шрифтом (кирилиця), потім кладемо в jsPDF ───── */
  function pdfBlob() {
    var W = 1240, H = 1754, c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d');
    function t(s, X, Y, size, color, weight, align) {
      x.fillStyle = color || '#172233'; x.font = (weight || 400) + ' ' + size + 'px system-ui, "Segoe UI", Roboto, Arial, sans-serif';
      x.textAlign = align || 'left'; x.fillText(s, X, Y); x.textAlign = 'left';
    }
    function wrap(s, X, Y, maxW, size, color, weight, lh) {
      x.font = (weight || 400) + ' ' + size + 'px system-ui, "Segoe UI", Roboto, Arial, sans-serif';
      var words = String(s).split(' '), line = '', yy = Y;
      words.forEach(function (w) {
        var test = line ? line + ' ' + w : w;
        if (x.measureText(test).width > maxW && line) { t(line, X, yy, size, color, weight); line = w; yy += lh; } else line = test;
      });
      if (line) t(line, X, yy, size, color, weight);
      return yy + lh;
    }
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#1f3a5f'; x.fillRect(0, 0, W, 210);
    x.fillStyle = '#f28c38'; x.fillRect(100, 62, 64, 6);
    t(O.org.name, 100, 120, 40, '#fff', 700);
    t(O.org.city + ', ' + O.org.region + ' · ' + O.org.site + ' · ' + O.org.email, 100, 168, 24, '#cfe3f2');
    t('Демо-документ · вигадані дані', W - 100, 120, 22, '#fdebdc', 600, 'right');

    t('ЗАЯВА', 100, 300, 26, '#5b6b7d', 700);
    t('на участь у програмі «Цифрова школа»', 100, 352, 44, '#172233', 700);
    t('№ ' + APP_NO + ' від ' + F.dateNum(O.today) + ' · подано онлайн з телефона о ' + SENT_AT, 100, 400, 24, '#5b6b7d');

    var y = 470;
    x.fillStyle = '#e4eef8'; x.fillRect(100, y - 34, W - 200, 2);
    rows().forEach(function (r, i) {
      if (i % 2 === 0) { x.fillStyle = '#f7f9fc'; x.fillRect(100, y - 34, W - 200, 54); }
      t(r[0], 120, y, 24, '#5b6b7d');
      t(r[1], 520, y, 25, '#172233', 600);
      y += 50;
    });
    x.fillStyle = '#e4eef8'; x.fillRect(100, y - 34, W - 200, 2);

    y += 40;
    t('Додатки (фото з телефона, перевірено)', 100, y, 28, '#1f3a5f', 700);
    y += 30;
    needDocs().forEach(function (d, i) {
      var X = 100 + i * 520;
      x.fillStyle = d.id === 'birth' ? '#e9d9b8' : '#d7e4ef'; x.fillRect(X, y, 120, 156);
      x.strokeStyle = '#8a7a5c'; x.lineWidth = 2; x.strokeRect(X, y, 120, 156);
      x.fillStyle = 'rgba(138,122,92,.6)';
      [40, 62, 84, 106].forEach(function (yy, k) { x.fillRect(X + 16, y + yy, 88 - k * 12, 5); });
      t(d.title, X + 140, y + 40, 25, '#172233', 600);
      wrap('✓ ' + okText(d.id), X + 140, y + 80, 340, 21, '#2f7d4f', 400, 28);
    });
    y += 190;

    t('Перевірка за Положенням про набір', 100, y, 28, '#1f3a5f', 700);
    y += 44;
    var a = age();
    ['Вік ' + a + ' ' + F.plural(a, 'рік', 'роки', 'років') + ' — у межах 13–17 (' + RULES.age + ').',
      'Комплект документів повний (' + RULES.docs + ').',
      'Місце в групі «' + S.place.split(',')[0] + '» є: зайнято ' + INTAKE.taken + ' з ' + INTAKE.seats + ' (' + RULES.seats + ').',
      S.laptop === 'yes' ? 'Закріпити ноутбук хабу на час навчання.' : 'Дитина приходить зі своїм ноутбуком.'
    ].forEach(function (s) { y = wrap('— ' + s, 100, y, W - 200, 23, '#172233', 400, 36); });

    y += 16;
    t('Подала: ' + S.parent + ' (підтверджено кодом із SMS на ' + S.phone + ')', 100, y, 23, '#172233');
    t('Прийняв: ' + ANDRII.name + ', ' + lc(ANDRII.role) + ' · ' + F.dateNum(O.today), 100, y + 40, 23, '#172233');
    t('Підпис ______________________', W - 100, y + 100, 23, '#5b6b7d', 400, 'right');

    x.fillStyle = '#e4eef8'; x.fillRect(100, H - 110, W - 200, 2);
    t('Демо-документ · вигадані дані · ' + O.org.name + ' · дані з анкети перенесено автоматично', W / 2, H - 70, 20, '#8a879c', 400, 'center');

    var pdf = new window.jspdf.jsPDF({ format: 'a4', unit: 'mm', compress: true });
    pdf.setProperties({ title: 'Заява ' + APP_NO + ' (демо)', author: O.org.name });
    pdf.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297);
    return pdf.output('blob');
  }

  /* ───── події ───── */
  screen.addEventListener('input', function (e) {
    var f = e.target.getAttribute('data-f');
    if (!f) return;
    S[f] = e.target.value; save();
    if (S.screen === 'kid') syncKid(); else syncParent();
  });
  screen.addEventListener('change', function (e) {
    if (e.target.id === 'caPlace') { S.place = e.target.value; save(); }
    if (e.target.id === 'caPd') { S.pd = e.target.checked; save(); syncParent(); }
  });
  screen.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.hasAttribute('data-g')) {
      var g = b.getAttribute('data-g');
      Array.prototype.forEach.call(screen.querySelectorAll('[data-g="' + g + '"]'), function (x) { var on = x === b; x.setAttribute('aria-pressed', on); x.setAttribute('aria-checked', on); });
      S[g] = b.getAttribute('data-v'); save();
      if (S.screen === 'parent') syncParent();
      return;
    }
    if (b.hasAttribute('data-go')) { go(b.getAttribute('data-go')); return; }
    if (b.hasAttribute('data-shot')) {
      var id = b.getAttribute('data-shot'), li = b.closest('li');
      b.disabled = true;
      li.classList.add('is-work');
      li.querySelector('.ca-doc-t').insertAdjacentHTML('beforeend', '<span class="ca-doc-why ca-checking">Перевіряємо фото <span class="o-typing"><i></i><i></i><i></i></span></span>');
      var why = li.querySelector('.ca-doc-why:not(.ca-checking)'); if (why) why.remove();
      var warn = li.querySelector('.ca-warn'); if (warn) warn.remove();
      K.wait(800).then(function () {
        /* перше фото свідоцтва — з обрізаним кутом: так демо показує, що перевірка справжня */
        S.shots[id] = id === 'birth' && S.shots[id] === 0 ? 1 : 2; save();
        refreshDocs();
      });
      return;
    }
    if (b.hasAttribute('data-send')) { go('sent'); note('Заяву надіслано координатору'); return; }
    if (b.hasAttribute('data-accept')) { go('done'); note('Заяву прийнято'); return; }
    if (b.hasAttribute('data-pdf')) {
      if (!window.jspdf) { note('Не вдалося зібрати PDF', { error: true }); return; }
      b.disabled = true;
      try { D.download(pdfBlob(), 'Заява_' + APP_NO + '_ДЕМО.pdf'); note('PDF завантажено'); }
      catch (err) { note('Не вдалося зібрати PDF', { error: true }); }
      b.disabled = false;
    }
  });

  /* «Пройти з прикладом»: анкета заповнена прикладом — лишається тиснути кнопки */
  Stage.action('prefill', function () {
    Object.assign(S, EX, { idp: 'yes', laptop: 'yes', photo: 'yes', pd: true }); save(); render();
    note('Заповнено прикладом — тисніть «Далі»');
  });

  render();
})();
