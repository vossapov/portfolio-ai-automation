/* it-ask — «Питання до гайдів».
   Анна (UI/UX-дизайнерка «Ліхтар Games») питає помічника про кнопку покупки → відповіді з цитатою гайду й токенами →
   питання, якого в гайдах немає, помічник не вигадує, а пропонує спитати Софію → Анна збирає відповіді в довідку →
   DOCX «Довідка_кнопка_покупки_ДЕМО.docx» (+ MD). ШІ імітований: відповіді складено з LIKHTAR (гайди й токени). */
(function () {
  'use strict';

  var L = window.LIKHTAR, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = L.fmt;
  var store = D.store('pp-it-ask');
  var anna = L.person('anna'), sofia = L.person('sofia');
  var SOFIA_DAT = 'Софії';

  var STEPS = ['Питання до гайдів', 'Поза гайдами', 'Довідка'];

  /* ───────────── токени й контраст (рахуємо, а не вигадуємо) ───────────── */
  function tok(name) { return L.tokens.color.filter(function (t) { return t.name === name; })[0]; }
  function lum(hex) {
    var c = hex.replace('#', ''), v = [0, 2, 4].map(function (i) {
      var x = parseInt(c.substr(i, 2), 16) / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function ratio(n) { return n.toFixed(1).replace('.', ',') + ':1'; }
  var PRIMARY = tok('color/primary'), PDARK = tok('color/primary-dark'), DANGER = tok('color/danger'), ACCENT = tok('color/accent');
  var cWhite = contrast('#FFFFFF', PRIMARY.hex), cDark = contrast('#FFFFFF', PDARK.hex);

  var gBtn = L.guide('g-btn'), gName = L.guide('g-name'), gColor = L.guide('g-color');
  var STATES = L.buttonStates;
  var badLayer = L.screens[0].issues.filter(function (x) { return x.rule === 'g-name'; })[0];

  function sw(t, note, cls) {
    return '<li class="ia-sw ' + (cls || '') + '"><i style="background:' + t.hex + '"></i><span><code>' + esc(t.name) + '</code><b>' + esc(t.hex) + '</b><em>' + esc(note) + '</em></span></li>';
  }

  /* Відповіді: html — у чаті, ref — для довідки (заголовок + рядки), docs — які гайди підсвітити. */
  var QA = {
    color: {
      q: 'Який колір для кнопки покупки?',
      docs: ['g-color', 'g-btn'],
      src: gColor.doc + ' · ' + gBtn.doc,
      html: function () {
        return '<p>Кнопка покупки — <b>primary</b>, зелена. Така кнопка на екрані лише одна.</p>' +
          '<ul class="ia-sws">' + sw(PRIMARY, 'кнопка покупки') + sw(ACCENT, 'ціна й винагорода') + sw(DANGER, 'не для покупок — лише втрати й помилки', 'is-no') + '</ul>' +
          '<blockquote class="ia-quote">«' + esc(gColor.text.split('. ')[0]) + '.»</blockquote>' +
          '<p class="ia-check">' + K.icon('alert') + '<span>Перевірив контраст: білий текст на <code>color/primary</code> — ' + ratio(cWhite) + ', а гайд вимагає не менше 4,5:1. На <code>color/primary-dark</code> — ' + ratio(cDark) + '.</span></p>';
      },
      ref: function () {
        return { title: 'Колір кнопки покупки', lines: [
          'Кнопка покупки — primary: ' + PRIMARY.name + ' ' + PRIMARY.hex + '. Одна на екран.',
          'Ціна й винагорода — ' + ACCENT.name + ' ' + ACCENT.hex + '.',
          'Червоний ' + DANGER.name + ' ' + DANGER.hex + ' — лише для втрат і помилок, не для покупок.',
          'Контраст: білий на ' + PRIMARY.name + ' — ' + ratio(cWhite) + ' (менше 4,5:1); на ' + PDARK.name + ' — ' + ratio(cDark) + '.'
        ] };
      }
    },
    name: {
      q: 'Як назвати шар кнопки покупки в натиснутому стані?',
      docs: ['g-name'],
      src: gName.doc,
      html: function () {
        return '<p>За правилами неймінгу — <code class="ia-code">shop_btn_buy_pressed</code></p>' +
          '<p>Формат: екран_елемент_стан, латиницею, через нижнє підкреслення. Усі стани цієї кнопки:</p>' +
          '<ul class="ia-states">' + STATES.map(function (s) { return '<li' + (s === 'pressed' ? ' class="is-on"' : '') + '><code>shop_btn_buy_' + s + '</code></li>'; }).join('') + '</ul>' +
          '<p class="ia-check">' + K.icon('alert') + '<span>Без пробілів, кирилиці й «copy». У макеті <code>' + esc(L.screens[0].name) + '</code> є шар «' + esc(badLayer.layer) + '» — його варто перейменувати на <code>' + esc(badLayer.fix) + '</code>.</span></p>';
      },
      ref: function () {
        return { title: 'Неймінг шарів кнопки', lines: [
          'Натиснутий стан: shop_btn_buy_pressed.',
          'Формат: екран_елемент_стан, латиницею, через «_». Стани: ' + STATES.join(', ') + '.',
          'Без пробілів, кирилиці й «copy»: «' + badLayer.layer + '» → ' + badLayer.fix + '.'
        ] };
      }
    },
    anim: {
      q: 'Яку анімацію ставити на поп-ап після покупки?',
      outside: true,
      docs: [],
      src: 'Перевірено ' + L.guides.length + ' документів відділу — відповіді немає',
      html: function () {
        return '<p>У гайдах відділу про анімацію поп-апів нічого немає, тож вигадувати не буду.</p>' +
          '<p>Про це краще спитати <b>Софію Гнатенко</b>, арт-лідку: вона вирішує, що потрапляє в гайди. Можу надіслати їй питання з контекстом.</p>';
      }
    }
  };
  var ORDER = ['color', 'name', 'anim'];

  function match(text) {
    var t = String(text).toLowerCase();
    if (/анімац|поп-ап|попап|рух/.test(t)) return 'anim';
    if (/назв|шар|неймінг|натиснут|pressed|стан/.test(t)) return 'name';
    if (/колір|кольор|зелен|червон|колор/.test(t)) return 'color';
    return 'anim';
  }

  /* ───────────── стан ───────────── */
  function fresh() { return { view: 'chat', msgs: [], pinned: {}, asked: false }; }
  var S = Object.assign(fresh(), store.get() || {});
  function save() { store.set(S); }
  var screen = document.getElementById('screen');
  var busy = false;

  function stepIndex() {
    if (S.view === 'ref') return 2;
    return S.msgs.some(function (m) { return QA[m.k].outside; }) ? 1 : 0;
  }
  function pinnedList() { return ORDER.filter(function (k) { return S.pinned[k]; }); }
  function stateKey() { return S.view === 'ref' ? 'ref' : stepIndex() === 1 ? 'outside' : 'chat'; }

  function render() {
    screen.innerHTML = '<div id="iaSteps"></div><div id="iaView" class="ia-view"></div>';
    K.steps(document.getElementById('iaSteps'), STEPS, stepIndex());
    VIEWS[S.view](document.getElementById('iaView'));
    Stage.state(stateKey());
  }
  function refreshSteps() { var s = document.getElementById('iaSteps'); if (s) K.steps(s, STEPS, stepIndex()); Stage.state(stateKey()); }

  var VIEWS = {
    chat: function (v) {
      v.innerHTML =
        '<div class="ia-head"><h1 class="o-h1" tabindex="-1">Питання до гайдів відділу</h1>' +
        '<button type="button" class="o-btn o-btn--sun ia-next" data-go-ref' + (pinnedList().length ? '' : ' disabled') + '>' + K.icon('doc') + ' Відкрити довідку <span class="ia-count" id="iaCount">' + pinnedList().length + '</span></button></div>' +
        '<div class="ia-grid">' +
        '<section class="ia-chatbox o-card" aria-label="Розмова з помічником">' +
        '<div class="ia-chat" id="iaChat">' +
        '<div class="o-ai"><span class="o-ai-mark">' + K.icon('spark') + '</span><div class="o-ai-bubble"><p>Привіт, Анно! Я знаю гайди арт-відділу «' + esc(L.org.short) + '» і токени ' + esc(L.game.name) + '. Відповідаю лише з них і щоразу показую джерело.</p></div></div>' +
        '</div>' +
        '<div class="ia-sugg o-chips" aria-label="Часті питання">' + ORDER.map(function (k) { return '<button type="button" class="o-chip" data-q="' + k + '">' + esc(QA[k].q) + '</button>'; }).join('') + '</div>' +
        '<form class="ia-compose" id="iaForm"><label class="ia-sr" for="iaInput">Ваше питання до гайдів</label>' +
        '<input class="o-input" id="iaInput" autocomplete="off" placeholder="Спитайте про кнопки, колір, неймінг, експорт…">' +
        '<button type="submit" class="o-btn ia-send" data-send aria-label="Надіслати питання">' + K.icon('send') + '</button></form>' +
        '</section>' +
        '<aside class="ia-docs o-card o-card--flat" aria-label="Що знає помічник"><p class="o-label">Помічник знає</p><ul id="iaDocs">' +
        L.guides.map(function (g) { return '<li data-doc="' + g.id + '">' + K.icon('doc') + '<span><b>' + esc(g.title) + '</b>' + esc(g.doc) + '</span></li>'; }).join('') +
        '<li class="ia-docs-tok">' + K.icon('spark') + '<span><b>Токени</b>' + L.tokens.color.length + ' кольорів, ' + L.tokens.radius.length + ' радіуси, ' + L.tokens.type.length + ' стилі тексту</span></li>' +
        '</ul></aside>' +
        '</div>';
      var chat = document.getElementById('iaChat');
      S.msgs.forEach(function (m) { K.me(chat, m.q); answer(chat, m.k, true); });
    },

    ref: function (v) {
      var list = pinnedList();
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Довідка готова</h1>' +
        '<p class="o-lead">' + esc(anna.short) + ' зібрала ' + list.length + ' ' + F.plural(list.length, 'відповідь', 'відповіді', 'відповідей') + ' в одну довідку. Під кожною — розділ гайду, з якого її взято.</p>' +
        '<article class="ia-paper" aria-label="Перегляд довідки">' +
        '<p class="ia-paper-mark">Демо-документ · вигадані дані</p>' +
        '<p class="ia-paper-t">Довідка: кнопка покупки в ' + esc(L.game.name) + '</p>' +
        '<p class="ia-paper-s">' + esc(L.org.name) + ' · уклала ' + esc(anna.name) + ' з помічником · ' + esc(F.dateNum(L.today)) + '</p>' +
        list.map(function (k) {
          var r = QA[k].ref();
          return '<section><h2>' + esc(r.title) + '</h2><ul>' + r.lines.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><p class="ia-paper-src">Джерело: ' + esc(QA[k].src) + '</p></section>';
        }).join('') +
        (S.asked ? '<section><h2>Відкрите питання</h2><ul><li>' + esc(QA.anim.q) + ' — у гайдах немає; надіслано Софії Гнатенко' + '.</li></ul></section>' : '') +
        '</article>' +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun ia-next" data-docx>' + K.icon('download') + ' Завантажити DOCX</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-md>' + K.icon('download') + ' Markdown</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-back>Повернутися до питань</button></div>';
    }
  };

  function answer(chat, k, instant) {
    var qa = QA[k];
    hitDocs(qa.docs);
    return K.ask(chat, qa.html() + '<div class="ia-act" data-act="' + k + '"></div>', { think: instant ? 0 : 1100, source: qa.src }).then(function (row) {
      row.classList.add('ia-answer');
      if (qa.outside) row.classList.add('is-outside');
      fillAct(row.querySelector('[data-act]'), k);
      return row;
    });
  }
  function fillAct(box, k) {
    if (!box) return;
    if (QA[k].outside) {
      box.innerHTML = S.asked ? '<span class="ia-okline">' + K.icon('check') + ' Питання надіслано ' + SOFIA_DAT + ' — додано у довідку як відкрите</span>' :
        '<button type="button" class="o-btn o-btn--sm" data-ask-sofia>' + K.icon('send') + ' Надіслати питання ' + SOFIA_DAT + '</button>';
    } else {
      box.innerHTML = S.pinned[k] ? '<span class="ia-okline">' + K.icon('check') + ' У довідці</span>' :
        '<button type="button" class="o-btn o-btn--ghost o-btn--sm" data-pin="' + k + '">' + K.icon('plus') + ' Додати в довідку</button>';
    }
  }
  function refreshActs() {
    Array.prototype.forEach.call(screen.querySelectorAll('[data-act]'), function (b) { fillAct(b, b.getAttribute('data-act')); });
    var n = pinnedList().length, c = document.getElementById('iaCount'), go = screen.querySelector('[data-go-ref]');
    if (c) c.textContent = n;
    if (go) go.disabled = !n;
  }
  function hitDocs(ids) {
    Array.prototype.forEach.call(screen.querySelectorAll('#iaDocs [data-doc]'), function (li) {
      li.classList.toggle('is-hit', ids.indexOf(li.getAttribute('data-doc')) >= 0);
    });
  }

  function ask(text) {
    if (busy) return;
    text = String(text || '').trim();
    if (!text) { D.toast('Напишіть питання або оберіть часте'); return; }
    var k = match(text);
    busy = true;
    S.msgs.push({ k: k, q: text }); save();
    var chat = document.getElementById('iaChat'), inp = document.getElementById('iaInput');
    if (inp) inp.value = '';
    K.me(chat, text);
    answer(chat, k, false).then(function () { busy = false; refreshSteps(); });
  }

  /* ───────────── DOCX (WordprocessingML + JSZip) і Markdown ───────────── */
  function xml(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function para(text, o) {
    o = o || {};
    return '<w:p><w:pPr>' + (o.center ? '<w:jc w:val="center"/>' : '') + '<w:spacing w:after="' + (o.after == null ? 120 : o.after) + '"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>' + (o.bold ? '<w:b/>' : '') + (o.italic ? '<w:i/>' : '') +
      (o.color ? '<w:color w:val="' + o.color + '"/>' : '') + '<w:sz w:val="' + (o.size || 22) + '"/></w:rPr><w:t xml:space="preserve">' + xml(text) + '</w:t></w:r></w:p>';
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
    var b = para('Демо-документ · вигадані дані', { size: 16, color: '8A879C' }) +
      para('Довідка: кнопка покупки в ' + L.game.name, { bold: true, size: 32, after: 80 }) +
      para(L.org.name + ' · арт-відділ', { size: 22 }) +
      para('Уклала ' + anna.name + ' (' + anna.role + ') з помічником · ' + F.dateNum(L.today), { size: 20, color: '5B5870', after: 240 });
    pinnedList().forEach(function (k) {
      var r = QA[k].ref();
      b += para(r.title, { bold: true, size: 26, after: 100 });
      r.lines.forEach(function (x) { b += para('— ' + x); });
      b += para('Джерело: ' + QA[k].src, { size: 16, color: '6A45E0', after: 240 });
    });
    if (S.asked) {
      b += para('Відкрите питання', { bold: true, size: 26, after: 100 });
      b += para('— ' + QA.anim.q + ' У гайдах відповіді немає; питання надіслано Софії Гнатенко (' + sofia.role.toLowerCase() + ').');
    }
    return b;
  }
  function md() {
    var out = ['> Демо-документ · вигадані дані', '', '# Довідка: кнопка покупки в ' + L.game.name, '', L.org.name + ' · уклала ' + anna.name + ' з помічником · ' + F.dateNum(L.today), ''];
    pinnedList().forEach(function (k) {
      var r = QA[k].ref();
      out.push('## ' + r.title, '');
      r.lines.forEach(function (x) { out.push('- ' + x); });
      out.push('', '_Джерело: ' + QA[k].src + '_', '');
    });
    if (S.asked) out.push('## Відкрите питання', '', '- ' + QA.anim.q + ' У гайдах немає; надіслано Софії Гнатенко.', '');
    return out.join('\n');
  }

  /* ───────────── події ───────────── */
  screen.addEventListener('submit', function (e) {
    if (e.target.id !== 'iaForm') return;
    e.preventDefault();
    ask(document.getElementById('iaInput').value);
  });
  screen.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-q')) { ask(QA[t.getAttribute('data-q')].q); return; }
    if (t.hasAttribute('data-pin')) {
      S.pinned[t.getAttribute('data-pin')] = true; save(); refreshActs();
      D.toast('Додано в довідку'); return;
    }
    if (t.hasAttribute('data-ask-sofia')) {
      S.asked = true; save(); refreshActs();
      D.toast('Питання надіслано: ' + sofia.name); return;
    }
    if (t.hasAttribute('data-go-ref')) { S.view = 'ref'; save(); render(); window.scrollTo(0, 0); focusH(); return; }
    if (t.hasAttribute('data-back')) { S.view = 'chat'; save(); render(); focusH(); return; }
    if (t.hasAttribute('data-md')) {
      D.download(new Blob([md()], { type: 'text/markdown;charset=utf-8' }), 'Довідка_кнопка_покупки_ДЕМО.md');
      D.toast('Markdown завантажено'); return;
    }
    if (t.hasAttribute('data-docx')) {
      if (!window.JSZip) { D.toast('Не вдалося зібрати документ', { error: true }); return; }
      t.disabled = true;
      docx(docxBody(), 'Демо-документ · вигадані дані · ' + L.org.name).then(function (blob) {
        D.download(blob, 'Довідка_кнопка_покупки_ДЕМО.docx');
        D.toast('Довідку завантажено');
        t.disabled = false;
      });
    }
  });
  function focusH() { var h = screen.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }

  render();
})();
