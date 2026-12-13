/* «Новий учасник програми» — підліток реєструється на хакатон із телефона (3 екрани по 3 питання, згода батьків
   з підписом) → картка учасника в базі → список хакатону 13.12 (40→41) → відмітка присутності сама додає людину
   в показник гранту «Підлітків пройшли навчання». Стан — localStorage 'obr-crm-member'. */
(function () {
  'use strict';

  var O = window.OBRIY, K = window.OKit, D = window.NGODemo, F = O.fmt;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var store = D.store('obr-crm-member');
  var esc = D.esc;
  var $ = function (s, p) { return (p || document).querySelector(s); };
  var $$ = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); };
  var screen = $('#screen');

  var STEPS = ['Учасник', 'Контакти', 'Згода батьків', 'Картка', 'Хакатон'];
  var SCREENS = ['who', 'contact', 'consent', 'card', 'event'];
  var HACK = O.events.filter(function (e) { return e.id === 'e5'; })[0];
  var TEENS = O.grant.indicators[0];
  var RULE = O.rule('c6.3');
  var COMMUNITIES = O.org.communities;

  /* 40 вже зареєстрованих: 18 учасників з бази + 22 синтетичні імена (детерміновано) */
  var FIRST = ['Олег', 'Мирослава', 'Владислав', 'Ангеліна', 'Євген', 'Ксенія', 'Данило', 'Злата', 'Артур', 'Уляна', 'Кирило'];
  var LAST = ['Іваненко', 'Гуменюк', 'Литвин', 'Самойленко', 'Бойко', 'Ткаченко', 'Остапчук', 'Пономаренко', 'Мазур', 'Кучер', 'Дячук'];
  var ROSTER = O.participants.map(function (p, i) { return { name: p.name, age: p.age, community: p.community, known: true, present: i % 3 !== 2 }; });
  for (var i = 0; ROSTER.length < HACK.expected; i++) {
    ROSTER.push({ name: FIRST[i % FIRST.length] + ' ' + LAST[(i * 4 + 3) % LAST.length], age: 13 + (i * 3) % 5, community: COMMUNITIES[i % 4], known: true, present: false });
  }

  var EXAMPLE = {
    name: 'Ярина Коваленко', age: 15, community: 'Біла Церква',
    parent: 'Оксана Коваленко', phone: '+38 (000) 000-00-00', laptop: 'yes',
    agree: true, photo: true
  };
  var S = {
    screen: 'who', name: '', age: 15, community: HACK.place.split(',')[0], parent: '', phone: '', laptop: 'yes',
    agree: false, photo: true, sig: '', tab: 'data', present: false, prefilled: false
  };
  (function restore() {
    var s = store.get();
    if (s && typeof s === 'object') Object.keys(S).forEach(function (k) { if (s[k] !== undefined) S[k] = s[k]; });
    if (SCREENS.indexOf(S.screen) < 0) S.screen = 'who';
  })();
  function save() { store.set(S); }
  function go(name) { S.screen = name; save(); render(); window.scrollTo({ top: 0, behavior: K.reduced ? 'auto' : 'smooth' }); }
  function idx() { return SCREENS.indexOf(S.screen); }

  function initials(n) { return n.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }

  /* ───────────── мобільні екрани ───────────── */
  function phone(title, body, btn) {
    screen.innerHTML = '<nav class="me-steps"></nav><div class="me-stagewrap"><div class="o-phone me-phone">' +
      '<div class="me-ph-top"><span class="o-mark" aria-hidden="true">О</span><span><b>Хакатон «Громада онлайн»</b><small>' + esc(F.dateLong(HACK.date)) + ' · реєстрація</small></span></div>' +
      '<form class="me-ph-body" id="f" novalidate><h1 class="o-h2">' + title + '</h1>' + body +
      '<div class="me-ph-actions">' + btn + (idx() > 0 ? '<button type="button" class="o-btn o-btn--ghost" id="back">Назад</button>' : '') + '</div></form></div>' +
      '<aside class="me-aside o-muted">' + K.icon('user') + '<span>Так форму бачить підліток або батьки на телефоні — за посиланням із Telegram-каналу «Обрію» чи QR-кодом на афіші.</span></aside></div>';
    K.steps($('.me-steps'), STEPS, idx());
    var back = $('#back');
    if (back) back.addEventListener('click', function () { go(SCREENS[idx() - 1]); });
  }
  function field(id, label, value, attrs) {
    return '<label class="o-field"><span>' + label + '</span><input class="o-input' + (value ? ' o-prefilled' : '') + '" id="' + id + '" value="' + esc(value) + '" ' + (attrs || '') + '><small class="me-err" id="' + id + 'Err" hidden></small></label>';
  }
  function chips(name, label, opts, cur) {
    return '<div class="o-field" role="radiogroup" aria-labelledby="' + name + 'L"><span id="' + name + 'L">' + label + '</span><div class="o-chips">' +
      opts.map(function (o) { var v = o[0]; return '<button type="button" role="radio" class="o-chip" data-g="' + name + '" data-v="' + esc(v) + '" aria-checked="' + (String(cur) === String(v)) + '" aria-pressed="' + (String(cur) === String(v)) + '">' + esc(o[1]) + '</button>'; }).join('') +
      '</div></div>';
  }
  function bindChips(onPick) {
    $$('[data-g]').forEach(function (b) {
      b.addEventListener('click', function () {
        var g = b.getAttribute('data-g');
        $$('[data-g="' + g + '"]').forEach(function (x) { var on = x === b; x.setAttribute('aria-pressed', on); x.setAttribute('aria-checked', on); });
        onPick(g, b.getAttribute('data-v'));
        save();
      });
    });
  }
  function bindInput(id, key) {
    var el = $('#' + id);
    el.addEventListener('input', function () { S[key] = el.value; el.classList.remove('o-prefilled'); err(id, ''); save(); });
  }
  function err(id, msg) { var e = $('#' + id + 'Err'); if (!e) return; e.textContent = msg; e.hidden = !msg; $('#' + id).setAttribute('aria-invalid', msg ? 'true' : 'false'); }

  function renderWho() {
    phone('Хто бере участь?',
      field('name', 'Ім’я та прізвище учасника', S.name, 'autocomplete="name" placeholder="Наприклад: Ярина Коваленко"') +
      chips('age', 'Вік', [13, 14, 15, 16, 17].map(function (a) { return [a, a + ' р.']; }), S.age) +
      chips('community', 'Громада', COMMUNITIES.map(function (c) { return [c, c]; }), S.community),
      '<button type="submit" class="o-btn js-primary">Далі' + K.icon('arrow') + '</button>');
    bindInput('name', 'name');
    bindChips(function (g, v) { S[g] = g === 'age' ? +v : v; });
    $('#f').addEventListener('submit', function (e) {
      e.preventDefault();
      if (S.name.trim().split(/\s+/).length < 2) { err('name', 'Напишіть ім’я та прізвище'); $('#name').focus(); return; }
      go('contact');
    });
  }
  function maskPhone(v) {
    var d = v.replace(/\D/g, '');
    if (d.indexOf('38') === 0) d = d.slice(2);
    d = d.slice(0, 10);
    var out = '+38';
    if (d.length) out += ' (' + d.slice(0, 3);
    if (d.length >= 3) out += ')';
    if (d.length > 3) out += ' ' + d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    return out;
  }
  function renderContact() {
    phone('Як зв’язатися з батьками?',
      field('parent', 'Ім’я одного з батьків', S.parent, 'autocomplete="off"') +
      field('phone', 'Телефон батьків', S.phone, 'type="tel" inputmode="tel" autocomplete="tel" placeholder="+38 (0__) ___-__-__"') +
      chips('laptop', 'Чи візьме свій ноутбук?', [['yes', 'Так'], ['no', 'Ні, потрібен від «Обрію»']], S.laptop),
      '<button type="submit" class="o-btn js-primary">Далі' + K.icon('arrow') + '</button>');
    bindInput('parent', 'parent');
    var ph = $('#phone');
    ph.addEventListener('input', function () { ph.value = maskPhone(ph.value); S.phone = ph.value; ph.classList.remove('o-prefilled'); err('phone', ''); save(); });
    bindChips(function (g, v) { S[g] = v; });
    $('#f').addEventListener('submit', function (e) {
      e.preventDefault();
      if (S.parent.trim().length < 2) { err('parent', 'Напишіть ім’я'); $('#parent').focus(); return; }
      if (S.phone.replace(/\D/g, '').length < 12) { err('phone', 'Номер має 10 цифр після +38'); ph.focus(); return; }
      go('consent');
    });
  }

  /* підпис пальцем або мишею: власний мінімальний канвас */
  function sigPad(canvas, onChange) {
    var ctx = canvas.getContext('2d'), drawing = false, last = null, dirty = false;
    function size() {
      var r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, r.width * dpr); canvas.height = Math.max(1, r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#172233';
    }
    function pos(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    canvas.addEventListener('pointerdown', function (e) { drawing = true; last = pos(e); try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* синтетичний вказівник (екскурсія) */ } e.preventDefault(); });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      var p = pos(e); ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p; dirty = true;
    });
    function end() { if (drawing && dirty) onChange(canvas.toDataURL('image/png')); drawing = false; }
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    size();
    return {
      clear: function () { ctx.clearRect(0, 0, canvas.width, canvas.height); dirty = false; },
      draw: function (url) { var img = new Image(); img.onload = function () { var r = canvas.getBoundingClientRect(); ctx.drawImage(img, 0, 0, r.width, r.height); }; img.src = url; }
    };
  }
  function sampleSignature() {
    var c = document.createElement('canvas'); c.width = 640; c.height = 200;
    var x = c.getContext('2d');
    x.strokeStyle = '#172233'; x.lineWidth = 5; x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(60, 130);
    x.bezierCurveTo(90, 40, 130, 40, 130, 120); x.bezierCurveTo(130, 160, 170, 60, 210, 110);
    x.bezierCurveTo(240, 150, 260, 70, 300, 100); x.bezierCurveTo(330, 125, 360, 80, 400, 105);
    x.bezierCurveTo(440, 130, 470, 90, 520, 100); x.stroke();
    x.beginPath(); x.moveTo(120, 150); x.quadraticCurveTo(320, 165, 560, 140); x.stroke();
    return c.toDataURL('image/png');
  }
  function renderConsent() {
    phone('Згода батьків',
      '<label class="me-check"><input type="checkbox" id="agree"' + (S.agree ? ' checked' : '') + '><span>Я, ' + esc(S.parent || 'один із батьків') + ', погоджуюся на участь дитини в хакатоні «' + esc(HACK.title.replace(/^Хакатон «|»$/g, '')) + '» і обробку даних для звіту донору.</span></label>' +
      '<small class="me-err" id="agreeErr" hidden></small>' +
      '<label class="me-check"><input type="checkbox" id="photo"' + (S.photo ? ' checked' : '') + '><span>Дозволяю публікувати фото дитини з заходу. <em>Можна не погоджуватися — тоді обличчя на фото розмиють.</em></span></label>' +
      '<div class="o-field"><span id="sigL">Підпис</span><div class="me-sig"><canvas id="sig" aria-labelledby="sigL" role="img"></canvas><span class="me-sig-hint"' + (S.sig ? ' hidden' : '') + '>Розпишіться пальцем тут</span>' +
      '<button type="button" class="o-btn o-btn--ghost o-btn--sm me-sig-clear" id="sigClear">Стерти</button></div><small class="me-err" id="sigErr" hidden></small></div>',
      '<button type="submit" class="o-btn js-primary">' + K.icon('check') + 'Зареєструвати</button>');
    var hint = $('.me-sig-hint');
    var pad = sigPad($('#sig'), function (url) { S.sig = url; hint.hidden = true; err('sig', ''); save(); });
    if (S.sig) pad.draw(S.sig);
    $('#sigClear').addEventListener('click', function () { pad.clear(); S.sig = ''; hint.hidden = false; save(); });
    $('#agree').addEventListener('change', function (e) { S.agree = e.target.checked; err('agree', ''); save(); });
    $('#photo').addEventListener('change', function (e) { S.photo = e.target.checked; save(); });
    $('#f').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!S.agree) { err('agree', 'Без згоди батьків зареєструвати неповнолітнього не можна'); $('#agree').focus(); return; }
      if (!S.sig) { err('sig', 'Потрібен підпис'); return; }
      registering();
    });
  }
  function registering() {
    var body = $('.me-ph-body');
    body.innerHTML = '<div class="me-sent"><span class="me-sent-ic">' + K.icon('check') + '</span><h1 class="o-h2">Реєстрацію прийнято</h1>' +
      '<p class="o-muted">' + esc(S.name) + ' — у списку хакатону. Нагадування прийде батькам за день до заходу.</p></div>';
    K.wait(1300).then(function () { go('card'); });
  }

  /* ───────────── картка учасника в базі ───────────── */
  function renderCard() {
    screen.innerHTML = '<nav class="me-steps"></nav>' +
      '<div class="me-crumbs o-muted">База учасників · Цифрова школа</div>' +
      '<section class="o-card me-card">' +
        '<header class="me-card-h"><span class="me-ava">' + esc(initials(S.name)) + '</span><span class="me-card-t"><h1 class="o-h2">' + esc(S.name) + '</h1>' +
        '<span class="o-muted">' + S.age + ' р. · ' + esc(S.community) + ' · у базі з ' + F.dateNum(O.today) + '</span></span>' +
        '<span class="o-badge o-badge--ok">' + K.icon('check') + ' Нова картка</span></header>' +
        '<div class="me-tabs" role="tablist">' + [['data', 'Дані'], ['events', 'Заходи'], ['photo', 'Згода на фото']].map(function (t) {
          return '<button type="button" role="tab" id="tab-' + t[0] + '" aria-controls="panel" aria-selected="' + (S.tab === t[0]) + '" data-tab="' + t[0] + '">' + t[1] + '</button>';
        }).join('') + '</div>' +
        '<div class="me-panel" id="panel" role="tabpanel" aria-labelledby="tab-' + S.tab + '">' + panel(S.tab) + '</div>' +
      '</section>' +
      '<div class="o-actions"><button type="button" class="o-btn js-primary" id="toEvent">Відкрити список хакатону' + K.icon('arrow') + '</button></div>';
    K.steps($('.me-steps'), STEPS, 3);
    $$('[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () { S.tab = b.getAttribute('data-tab'); save(); renderCard(); $('[data-tab="' + S.tab + '"]').focus(); });
    });
    $('#toEvent').addEventListener('click', function () { go('event'); });
  }
  function dl(rows) { return '<dl class="me-dl">' + rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl>'; }
  function panel(tab) {
    if (tab === 'events') {
      return '<ul class="me-evlist"><li><span class="me-evdate"><b>13</b>груд</span><span><b>' + esc(HACK.title) + '</b><br><span class="o-muted">' + esc(HACK.place) + '</span></span>' +
        '<span class="o-badge ' + (S.present ? 'o-badge--ok">Присутність відмічено' : '">Зареєстровано') + '</span></li></ul>' +
        '<p class="o-muted">Після кожного заходу тут з’являється відмітка — з неї рахуються показники гранту.</p>';
    }
    if (tab === 'photo') {
      return '<div class="me-consent ' + (S.photo ? 'is-ok' : 'is-no') + '">' +
        '<p><b>' + (S.photo ? 'Фото можна публікувати' : 'Обличчя на фото розмиваються') + '</b></p>' +
        '<p class="o-muted">Письмова згода: ' + esc(S.parent) + ', ' + F.dateNum(O.today) + '. ' + (S.photo ? 'Дозвіл на участь і на фото.' : 'Дозвіл лише на участь.') + '</p>' +
        (S.sig ? '<img class="me-sigimg" src="' + S.sig + '" alt="Підпис ' + esc(S.parent) + '">' : '') +
        '<span class="o-source">' + K.icon('doc') + esc(RULE.doc + ', ' + RULE.ref) + '</span></div>';
    }
    return dl([
      ['Програма', 'Цифрова школа'],
      ['Вік', S.age + ' р.'],
      ['Громада', esc(S.community)],
      ['Контакт батьків', esc(S.parent) + '<br>' + esc(S.phone)],
      ['Ноутбук', S.laptop === 'yes' ? 'Свій' : 'Потрібен від «Обрію»'],
      ['Згода батьків', 'Підписано ' + F.dateNum(O.today)]
    ]);
  }

  /* ───────────── список хакатону + показник гранту ───────────── */
  function roster() {
    return [{ name: S.name, age: S.age, community: S.community, known: false, present: S.present, me: true }].concat(ROSTER);
  }
  function renderEvent(animate) {
    var list = roster(), shown = list.slice(0, 7), done = TEENS.done + (S.present ? 1 : 0);
    screen.innerHTML = '<nav class="me-steps"></nav>' +
      '<div class="me-ev-h"><div><h1 class="o-h1">' + esc(HACK.title) + '</h1><p class="o-muted">' + esc(F.dateLong(HACK.date)) + ' · ' + esc(HACK.place) + '</p></div>' +
      '<div class="me-counter" aria-live="polite"><b id="cnt">' + (animate ? HACK.expected : list.length) + '</b><span>зареєстровано</span></div></div>' +
      '<div class="me-ev-grid">' +
        '<section class="o-card me-roster"><div class="me-roster-h"><h2 class="o-h2">Список учасників</h2><span class="o-badge o-badge--warn">' + K.icon('calendar') + ' Відмітка в день заходу</span></div>' +
        '<ul>' + shown.map(function (p, i) {
          return '<li class="' + (p.me ? 'is-new' : '') + '"><span class="me-ava me-ava--sm">' + esc(initials(p.name)) + '</span><span class="me-r-txt"><b>' + esc(p.name) + '</b><span>' + p.age + ' р. · ' + esc(p.community) + (p.me ? ' · <i>щойно зареєстровано</i>' : '') + '</span></span>' +
            '<label class="me-present"><input type="checkbox" data-i="' + i + '"' + (p.present ? ' checked' : '') + (p.me ? ' class="js-primary" id="presentMe"' : '') + '><span>Присутність</span></label></li>';
        }).join('') + '</ul><p class="o-muted me-more">і ще ' + (list.length - shown.length) + ' ' + F.plural(list.length - shown.length, 'учасник', 'учасники', 'учасників') + '</p></section>' +
        '<aside class="me-side">' +
          '<section class="o-card me-ind" id="ind"><p class="o-label">Показник гранту ' + esc(O.grant.id) + '</p><h2 class="o-h2">' + esc(TEENS.name) + '</h2>' +
          '<div class="me-ind-n"><b id="indN">' + done + '</b> з ' + TEENS.target + ' ' + esc(TEENS.unit) + '</div><div class="o-bar"><i id="indBar" style="width:' + (done / TEENS.target * 100).toFixed(1) + '%"></i></div>' +
          '<p class="me-ind-note" id="indNote">' + (S.present ? note() : 'Відмітьте присутність нового учасника — система сама додасть його до показника.') + '</p></section>' +
          (S.present ? doneCard() : '') +
        '</aside>' +
      '</div>';
    K.steps($('.me-steps'), STEPS, 4);
    if (animate) K.wait(500).then(function () { var c = $('#cnt'); if (c) { c.textContent = list.length; c.parentNode.classList.add('is-bump'); } });
    $$('.me-present input').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var i = +cb.getAttribute('data-i');
        if (i === 0) {
          S.present = cb.checked; save(); renderEvent(false);
          var ind = $('#ind'), bar = $('#indBar'), to = bar.style.width;
          bar.style.width = ((TEENS.done + (S.present ? 0 : 1)) / TEENS.target * 100).toFixed(1) + '%';
          void bar.offsetWidth; bar.style.width = to;
          if (ind && S.present) ind.classList.add('is-bump');
          var focus = S.present ? $('#xlsx') : $('#presentMe'); if (focus) focus.focus();
        } else {
          ROSTER[i - 1].present = cb.checked;
          D.toast(ROSTER[i - 1].name + ' — уже в показнику з попередніх занять');
        }
      });
    });
    var x = $('#xlsx'); if (x) x.addEventListener('click', downloadXlsx);
  }
  function note() { return '<span class="o-badge o-badge--ok">+1</span> ' + esc(S.name) + ' — перший захід у програмі, тому додано автоматично. Хто вже навчався раніше, не рахується вдруге.'; }
  function doneCard() {
    return '<section class="o-card me-done"><p><b>Готово.</b> Картка в базі, учасник у списку, показник гранту оновлено — без ручного перенесення в таблицю.</p>' +
      '<button type="button" class="o-btn" id="xlsx">' + K.icon('download') + 'Список хакатону (XLSX)</button></section>';
  }

  function downloadXlsx() {
    if (!window.XLSX) { D.toast('Не вдалося підготувати файл', { error: true }); return; }
    var rows = [['Демо-документ · вигадані дані'], [HACK.title + ', ' + F.dateNum(HACK.date) + ', ' + HACK.place], [],
      ['№', 'Учасник', 'Вік', 'Громада', 'Присутність', 'Згода на фото', 'Примітка']];
    var consent = {}; O.participants.forEach(function (p) { consent[p.name] = p.consent; });
    roster().forEach(function (p, i) {
      var c = p.me ? S.photo : consent[p.name] !== undefined ? consent[p.name] : true;
      rows.push([i + 1, p.name, p.age, p.community, p.present ? 'так' : '', c ? 'так' : 'ні — розмити обличчя', p.me ? 'новий учасник, зареєстровано ' + F.dateNum(O.today) : '']);
    });
    rows.push([], ['Показник «' + TEENS.name + '»', '', '', '', TEENS.done + (S.present ? 1 : 0) + ' з ' + TEENS.target]);
    var ws = window.XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 5 }, { wch: 26 }, { wch: 6 }, { wch: 14 }, { wch: 12 }, { wch: 22 }, { wch: 40 }];
    var wb = window.XLSX.utils.book_new();
    window.XLSX.utils.book_append_sheet(wb, ws, 'Учасники');
    var out = window.XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    D.download(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Список_хакатону_13.12_ДЕМО.xlsx');
    D.toast('Список завантажено');
  }

  function render() {
    var s = S.screen;
    if (s === 'who') renderWho();
    else if (s === 'contact') renderContact();
    else if (s === 'consent') renderConsent();
    else if (s === 'card') renderCard();
    else renderEvent(!render.seenEvent && !S.present);
    if (s === 'event') render.seenEvent = true;
    document.getElementById('app').classList.toggle('is-mobile-flow', idx() < 3);
    Stage.state(s);
  }

  /* «Пройти з прикладом»: усі три мобільні екрани заповнено вигаданою ученицею разом із підписом */
  Stage.action('prefill', function () {
    Object.keys(EXAMPLE).forEach(function (k) { S[k] = EXAMPLE[k]; });
    S.sig = sampleSignature(); S.prefilled = true;
    save(); render();
    var b = $('.js-primary'); if (b) b.focus();  /* без тосту: «Далі» поруч */
  });

  render();
})();
