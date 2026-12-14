/* it-onboard — «Перший день нової дизайнерки».
   Юлія Марченко приходить у понеділок → помічник збирає персональний онбординг з гайдів, токенів, файлів і задач:
   5 головних правил, токени, де що лежить, перша задача, кого питати → квіз з 3 питань (з поясненням і цитатою гайду) →
   DOCX «Онбординг_Юлія_Марченко_ДЕМО.docx». ШІ імітований: усе складено з LIKHTAR + констант нижче. */
(function () {
  'use strict';

  var L = window.LIKHTAR, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = L.fmt;
  var store = D.store('pp-it-onboard');
  var yulia = L.person('yulia'), anna = L.person('anna');

  var STEPS = ['Знайомство', 'Онбординг', 'Квіз', 'Пам’ятка'];
  var VIEWS_ORDER = ['hello', 'plan', 'quiz', 'done'];
  var TASK_DUE = '2026-12-17';
  var RELEASE = L.game.updateDate;

  /* ───────────── зміст онбордингу ───────────── */
  var RULES = [
    { g: 'g-btn', text: 'Кнопка primary — одна на екран. Зона дотику — не менше 88×88 px.' },
    { g: 'g-name', text: 'Шари й файли: екран_елемент_стан, латиницею через «_», напр. shop_btn_buy_pressed.' },
    { g: 'g-color', text: 'Червоний — лише для втрат і помилок. Акцент — для цін і винагород.' },
    { g: 'g-export', text: 'Експорт для Unity: PNG @2x, 9-slice для кнопок і панелей, атласи до 2048×2048.' },
    { g: 'g-tone', text: 'Тексти теплі й короткі, на «ти», без тиску: не «Купи зараз!», а «Забрати набір».' }
  ];
  var FILES = [
    { where: 'Figma · «Garden Merge — UI»', what: 'макети й UI-кіт; сторінка «2.4 Winter» — зимове оновлення' },
    { where: 'Вікі · «Арт-відділ / Гайди»', what: 'UI-гайд, бренд-гайд, правила неймінгу, хендоф для Unity' },
    { where: 'Диск · GM / Art / Export', what: 'готові PNG і атласи, які забирає Ігор' },
    { where: 'Дошка задач · ART', what: 'задачі відділу; ваша перша — ART-412' }
  ];
  var TASK = {
    id: 'ART-412', title: 'Стани кнопки покупки shop_btn_buy',
    text: 'Чотири стани (' + L.buttonStates.join(', ') + ') для зимового магазину — за токенами й правилами кнопок.',
    with: anna
  };
  var PEOPLE = [
    { id: 'anna', about: 'ваша бадді: UI-кіт, стани, Figma' },
    { id: 'sofia', about: 'гайди, стиль, затвердження макетів' },
    { id: 'maks', about: 'ілюстрації, іконки, предмети гри' },
    { id: 'ihor', about: 'експорт і як усе виглядає в Unity' },
    { id: 'taras', about: 'терміни, пріоритети, брифи' }
  ];
  var BUILD = [
    { id: 'rules', title: '5 головних правил', from: L.guides.length + ' гайдів відділу' },
    { id: 'tokens', title: 'Токени', from: 'бібліотека токенів ' + L.game.name },
    { id: 'files', title: 'Де лежать файли', from: 'структура файлів відділу' },
    { id: 'task', title: 'Перша задача', from: 'дошка задач ART' },
    { id: 'people', title: 'Кого питати', from: 'команда арт-відділу' }
  ];
  var QUIZ = [
    { id: 'q1', q: 'Як назвати шар кнопки покупки у вимкненому стані?', opts: ['Кнопка купити (вимкн.)', 'shop_btn_buy_disabled', 'shop_btn_buy copy'], right: 1, g: 'g-name',
      yes: 'Так: екран_елемент_стан, латиницею.', no: 'Ні: без кирилиці, пробілів і «copy». Формат — екран_елемент_стан.' },
    { id: 'q2', q: 'Якого кольору кнопка покупки?', opts: ['color/primary — зелена', 'color/danger — червона, щоб помітніше', 'color/accent — жовта'], right: 0, g: 'g-color',
      yes: 'Так: кнопка покупки — primary, зелена.', no: 'Ні: червоний — лише для втрат і помилок, не для покупок. Кнопка покупки — color/primary.' },
    { id: 'q3', q: 'Яка мінімальна зона дотику кнопки?', opts: ['56×56 px', '64×64 px', '88×88 px'], right: 2, g: 'g-btn',
      yes: 'Так: не менше 88×88 px, навіть якщо сама іконка менша.', no: 'Ні: мінімальна зона дотику — 88×88 px.' }
  ];

  /* ───────────── стан ───────────── */
  function fresh() { return { i: 0, built: false, ans: {} }; }
  var S = Object.assign(fresh(), store.get() || {});
  function save() { store.set(S); }
  var screen = document.getElementById('screen');

  function solved(q) { var a = S.ans[q.id] || []; return a.length && a[a.length - 1] === q.right; }
  function allSolved() { return QUIZ.every(solved); }
  function firstTry() { return QUIZ.filter(function (q) { return (S.ans[q.id] || []).length === 1 && solved(q); }).length; }
  function guideQuote(id) { var g = L.guide(id); return g.doc; }

  function go(i) { S.i = i; save(); render(); window.scrollTo(0, 0); var h = screen.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }
  function render() {
    var name = VIEWS_ORDER[S.i];
    screen.innerHTML = '<div id="obSteps"></div><div id="obView" class="ob-view"></div>';
    K.steps(document.getElementById('obSteps'), STEPS, S.i);
    VIEWS[name](document.getElementById('obView'));
    Stage.state(name);
  }

  function person(p, about) {
    return '<li><span class="o-avatar o-avatar--sm" style="background:' + p.color + '">' + esc(p.initials) + '</span><span><b>' + esc(p.name) + ' <small>' + esc(p.role) + '</small></b><em>' + esc(about) + '</em></span></li>';
  }

  var SEC = {
    rules: function () {
      return '<ol class="ob-rules">' + RULES.map(function (r) { return '<li><span>' + esc(r.text) + '</span><small>' + esc(guideQuote(r.g)) + '</small></li>'; }).join('') + '</ol>';
    },
    tokens: function () {
      return '<ul class="ob-sws">' + L.tokens.color.map(function (t) { return '<li><i style="background:' + t.hex + '"></i><code>' + esc(t.name) + '</code><b>' + esc(t.hex) + '</b></li>'; }).join('') + '</ul>' +
        '<p class="ob-tok">' + L.tokens.radius.concat(L.tokens.type).map(function (t) { return '<span><code>' + esc(t.name) + '</code> ' + esc(String(t.value)) + (typeof t.value === 'number' ? ' px' : '') + '</span>'; }).join('') + '</p>';
    },
    files: function () {
      return '<ul class="ob-files">' + FILES.map(function (f) { return '<li>' + K.icon('doc') + '<span><b>' + esc(f.where) + '</b>' + esc(f.what) + '</span></li>'; }).join('') + '</ul>';
    },
    task: function () {
      var d = F.daysFromToday(TASK_DUE);
      return '<div class="ob-task"><span class="o-badge">' + esc(TASK.id) + '</span><b>' + esc(TASK.title) + '</b><p>' + esc(TASK.text) + '</p>' +
        '<div class="ob-task-meta"><span class="o-badge o-badge--warn">' + K.icon('clock') + ' до четверга, ' + esc(F.date(TASK_DUE)) + ' · ' + d + ' ' + F.plural(d, 'день', 'дні', 'днів') + '</span>' +
        '<span class="o-badge o-badge--ok">' + K.icon('user') + ' разом з Анною</span></div></div>';
    },
    people: function () {
      return '<ul class="ob-people">' + PEOPLE.map(function (x) { return person(L.person(x.id), x.about); }).join('') + '</ul>';
    }
  };
  var SRC = {
    rules: L.guides.map(function (g) { return g.doc; }).slice(0, 2).join(' · ') + ' та ще ' + (L.guides.length - 2),
    tokens: 'Бібліотека токенів ' + L.game.name,
    files: 'Структура файлів арт-відділу',
    task: 'Дошка задач ART · призначила Софія',
    people: 'Команда арт-відділу, ' + L.org.artTeam + ' людей'
  };

  var VIEWS = {
    hello: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Вітаємо в «' + esc(L.org.short) + ' Games», Юліє!</h1>' +
        '<p class="o-lead">Сьогодні ваш перший день. Помічник збере онбординг саме для вас — з гайдів відділу, токенів, файлів і задач, без сорока сторінок вікі.</p>' +
        '<div class="o-card ob-profile">' +
        '<span class="o-avatar ob-av" style="background:' + yulia.color + '">' + esc(yulia.initials) + '</span>' +
        '<dl><div><dt>Роль</dt><dd>UI-дизайнерка, арт-відділ (' + L.org.artTeam + ' людей)</dd></div>' +
        '<div><dt>Перший день</dt><dd>' + esc(F.dateLong(L.today)) + '</dd></div>' +
        '<div><dt>Проєкт</dt><dd>' + esc(L.game.name) + ' · ' + esc(L.game.update) + ', реліз ' + esc(F.date(RELEASE)) + '</dd></div>' +
        '<div><dt>Бадді</dt><dd>' + esc(anna.name) + ' · ' + esc(anna.role) + '</dd></div></dl>' +
        '</div>' +
        '<div class="o-actions"><button type="button" class="o-btn ob-next" data-build>' + K.icon('spark') + ' Зібрати мій онбординг</button></div>';
    },

    plan: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Ваш онбординг</h1>' +
        '<p class="o-lead">' + (S.built ? 'Найважливіше на перший тиждень. Під кожним блоком — звідки це взято.' : 'Помічник збирає найважливіше з документів відділу…') + '</p>' +
        (S.built ? '<div class="ob-secs">' + BUILD.map(function (b, i) {
          return '<section class="o-card ob-sec" data-sec="' + b.id + '" style="--d:' + (i * 80) + 'ms"><h2 class="o-h2">' + esc(b.title) + '</h2>' + SEC[b.id]() +
            '<span class="o-source">' + K.icon('doc') + esc(SRC[b.id]) + '</span></section>';
        }).join('') + '</div>' +
          '<div class="o-actions"><button type="button" class="o-btn ob-next" data-go-quiz>Перевірити себе — 3 питання ' + K.icon('arrow') + '</button></div>'
          : '<ul class="ob-build">' + BUILD.map(function (b) {
            return '<li><span class="ob-build-ic" aria-hidden="true">' + K.icon('check') + '</span><span class="ob-build-main"><b>' + esc(b.title) + '</b><span>' + esc(b.from) + '</span></span><span class="ob-build-st">чекає</span></li>';
          }).join('') + '</ul>');
      if (!S.built) animateBuild(v);
    },

    quiz: function (v) {
      v.innerHTML =
        '<div class="ob-head"><h1 class="o-h1" tabindex="-1">Перевірте себе</h1><span class="o-badge" id="obScore" aria-live="polite"></span></div>' +
        '<p class="o-lead">Три питання з гайдів. Помилятися можна — помічник пояснить і покаже джерело.</p>' +
        QUIZ.map(function (q, n) {
          return '<section class="o-card ob-q" data-q="' + q.id + '"><h2 class="ob-q-t"><span>' + (n + 1) + '</span>' + esc(q.q) + '</h2>' +
            '<div class="ob-opts" role="group" aria-label="Варіанти відповіді">' + q.opts.map(function (o, k) {
              return '<button type="button" class="ob-opt" data-opt="' + q.id + ':' + k + '">' + esc(o) + '</button>';
            }).join('') + '</div><div class="ob-fb"></div></section>';
        }).join('') +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun ob-next" data-go-done disabled>' + K.icon('doc') + ' Скласти пам’ятку</button></div>';
      QUIZ.forEach(function (q) { paintQ(q, true); });
      score();
    },

    done: function (v) {
      var ft = firstTry();
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Пам’ятка онбордингу готова</h1>' +
        '<p class="o-lead">Квіз: 3 з 3' + (ft < 3 ? ', ' + (3 - ft) + ' — з другої спроби' : ' з першої спроби') + '. У пам’ятці — правила, токени, файли, перша задача й люди. Її зручно тримати відкритою весь перший тиждень.</p>' +
        '<article class="ob-paper" aria-label="Перегляд пам’ятки">' +
        '<p class="ob-paper-mark">Демо-документ · вигадані дані</p>' +
        '<p class="ob-paper-t">Онбординг: ' + esc(yulia.name) + '</p>' +
        '<p class="ob-paper-s">' + esc(L.org.name) + ' · арт-відділ · ' + esc(F.dateNum(L.today)) + '</p>' +
        '<ul class="ob-paper-toc">' + BUILD.map(function (b) { return '<li>' + esc(b.title) + '</li>'; }).join('') + '<li>Результат квізу</li></ul>' +
        '</article>' +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun ob-next" data-docx>' + K.icon('download') + ' Завантажити DOCX</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-go="1">Повернутися до онбордингу</button></div>';
    }
  };

  function animateBuild(v) {
    var items = v.querySelectorAll('.ob-build li'), k = 0;
    (function step() {
      if (VIEWS_ORDER[S.i] !== 'plan' || !v.isConnected) return;
      if (k > 0) { items[k - 1].className = 'is-done'; items[k - 1].querySelector('.ob-build-st').textContent = 'готово'; }
      if (k === items.length) {
        S.built = true; save();
        K.wait(350).then(function () { if (VIEWS_ORDER[S.i] === 'plan') { render(); var b = screen.querySelector('[data-go-quiz]'); if (b) b.focus({ preventScroll: true }); } });
        return;
      }
      items[k].className = 'is-work'; items[k].querySelector('.ob-build-st').innerHTML = '<span class="o-typing" aria-label="збирається"><i></i><i></i><i></i></span>';
      k++;
      K.wait(450).then(step);
    })();
  }

  /* питання квізу: стан кнопок + пояснення помічника з джерелом */
  function paintQ(q, instant) {
    var box = screen.querySelector('.ob-q[data-q="' + q.id + '"]');
    if (!box) return Promise.resolve();
    var a = S.ans[q.id] || [], last = a[a.length - 1], ok = solved(q);
    box.classList.toggle('is-ok', !!ok);
    Array.prototype.forEach.call(box.querySelectorAll('.ob-opt'), function (b, k) {
      b.classList.toggle('is-right', ok && k === q.right);
      b.classList.toggle('is-wrong', a.indexOf(k) >= 0 && k !== q.right);
      b.disabled = !!ok || (a.indexOf(k) >= 0 && k !== q.right);
      b.setAttribute('aria-pressed', String(k === last));
    });
    var fb = box.querySelector('.ob-fb');
    fb.innerHTML = '';
    if (!a.length) return Promise.resolve();
    return K.ask(fb, '<p><b>' + (ok ? 'Правильно.' : 'Не зовсім.') + '</b> ' + esc(ok ? q.yes : q.no) + '</p>', { think: instant ? 0 : 700, source: L.guide(q.g).doc });
  }
  function score() {
    var n = QUIZ.filter(solved).length, s = document.getElementById('obScore'), b = screen.querySelector('[data-go-done]');
    if (s) { s.textContent = 'правильно ' + n + ' з ' + QUIZ.length; s.classList.toggle('o-badge--ok', n === QUIZ.length); }
    if (b) b.disabled = !allSolved();
  }

  /* ───────────── DOCX (WordprocessingML + JSZip) ───────────── */
  function xml(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function para(text, o) {
    o = o || {};
    return '<w:p><w:pPr>' + (o.center ? '<w:jc w:val="center"/>' : '') + '<w:spacing w:after="' + (o.after == null ? 120 : o.after) + '"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>' + (o.bold ? '<w:b/>' : '') + (o.italic ? '<w:i/>' : '') +
      (o.color ? '<w:color w:val="' + o.color + '"/>' : '') + '<w:sz w:val="' + (o.size || 22) + '"/></w:rPr><w:t xml:space="preserve">' + xml(text) + '</w:t></w:r></w:p>';
  }
  function table(head, rows, widths) {
    var cell = function (t, w, b) { return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + (b ? '<w:shd w:val="clear" w:color="auto" w:fill="E4EEF8"/>' : '') + '</w:tcPr>' + para(t, { bold: b, size: 19, after: 40 }) + '</w:tc>'; };
    var border = '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (b) { return '<w:' + b + ' w:val="single" w:sz="4" w:color="A0A8B4"/>'; }).join('') + '</w:tblBorders>';
    return '<w:tbl><w:tblPr><w:tblW w:w="' + widths.reduce(function (a, b) { return a + b; }, 0) + '" w:type="dxa"/>' + border + '</w:tblPr><w:tblGrid>' + widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join('') + '</w:tblGrid>' +
      '<w:tr>' + head.map(function (h, i) { return cell(h, widths[i], true); }).join('') + '</w:tr>' +
      rows.map(function (r) { return '<w:tr>' + r.map(function (x, i) { return cell(x, widths[i]); }).join('') + '</w:tr>'; }).join('') + '</w:tbl>' + para('', { after: 60 });
  }
  function docx(bodyXml, footerText) {
    var footer = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' + para(footerText, { size: 16, color: '8A879C', center: true }) + '</w:ftr>';
    var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>' + bodyXml +
      '<w:sectPr><w:footerReference w:type="default" r:id="rIdF"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="850" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>';
    var zip = new window.JSZip();
    zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>');
    zip.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    zip.file('word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdF" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>');
    zip.file('word/document.xml', doc);
    zip.file('word/footer1.xml', footer);
    return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
  function docxBody() {
    var h = function (t) { return para(t, { bold: true, size: 26, after: 100 }); };
    var src = function (id) { return para('Джерело: ' + SRC[id], { size: 16, color: '6A45E0', after: 240 }); };
    var b = para('Демо-документ · вигадані дані', { size: 16, color: '8A879C' }) +
      para('Онбординг: ' + yulia.name, { bold: true, size: 32, after: 80 }) +
      para(L.org.name + ' · арт-відділ · UI-дизайнерка', { size: 22 }) +
      para('Перший день: ' + F.dateLong(L.today) + ' · проєкт ' + L.game.name + ', ' + L.game.update + ' (реліз ' + F.dateNum(RELEASE) + ')', { size: 20, color: '5B5870', after: 240 });
    b += h('5 головних правил');
    RULES.forEach(function (r, i) { b += para((i + 1) + '. ' + r.text + ' (' + guideQuote(r.g) + ')'); });
    b += src('rules');
    b += h('Токени');
    b += table(['Токен', 'Значення'], L.tokens.color.map(function (t) { return [t.name, t.hex]; })
      .concat(L.tokens.radius.map(function (t) { return [t.name, t.value + ' px']; }))
      .concat(L.tokens.type.map(function (t) { return [t.name, t.value]; })), [4600, 5000]);
    b += src('tokens');
    b += h('Де лежать файли');
    FILES.forEach(function (f) { b += para('— ' + f.where + ': ' + f.what + '.'); });
    b += src('files');
    b += h('Перша задача');
    b += para(TASK.id + ' · ' + TASK.title, { bold: true });
    b += para(TASK.text + ' Строк — ' + F.dateLong(TASK_DUE) + '. Разом з ' + anna.name + ' (бадді).');
    b += src('task');
    b += h('Кого питати');
    b += table(['Хто', 'Роль', 'З чим іти'], PEOPLE.map(function (x) { var p = L.person(x.id); return [p.name, p.role, x.about]; }), [2600, 2600, 4400]);
    b += src('people');
    b += h('Результат квізу');
    QUIZ.forEach(function (q, i) {
      var tries = (S.ans[q.id] || []).length;
      b += para((i + 1) + '. ' + q.q + ' — ' + q.opts[q.right] + (tries > 1 ? ' (з ' + tries + '-ї спроби)' : ' (з першої спроби)'));
    });
    b += para('Підготував помічник арт-відділу для ' + yulia.name + ' · ' + F.dateNum(L.today), { size: 20, after: 0 });
    return b;
  }

  /* ───────────── події ───────────── */
  screen.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-build')) { go(1); return; }
    if (t.hasAttribute('data-go-quiz')) { go(2); return; }
    if (t.hasAttribute('data-go-done')) { go(3); return; }
    if (t.hasAttribute('data-go')) { go(+t.getAttribute('data-go')); return; }
    if (t.hasAttribute('data-opt')) {
      var p = t.getAttribute('data-opt').split(':'), q = QUIZ.filter(function (x) { return x.id === p[0]; })[0];
      if (solved(q)) return;
      (S.ans[q.id] = S.ans[q.id] || []).push(+p[1]); save();
      paintQ(q, false).then(function () {
        score();
        if (allSolved()) { var b = screen.querySelector('[data-go-done]'); if (b) b.focus({ preventScroll: true }); }
      });
      return;
    }
    if (t.hasAttribute('data-docx')) {
      if (!window.JSZip) { D.toast('Не вдалося зібрати документ', { error: true }); return; }
      t.disabled = true;
      docx(docxBody(), 'Демо-документ · вигадані дані · ' + L.org.name).then(function (blob) {
        D.download(blob, 'Онбординг_Юлія_Марченко_ДЕМО.docx');
        D.toast('Пам’ятку завантажено');
        t.disabled = false;
      });
    }
  });

  render();
})();
