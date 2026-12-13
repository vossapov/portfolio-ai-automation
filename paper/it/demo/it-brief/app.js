/* it-brief — «Бриф словами → ТЗ».
   Тарас (продюсер) кидає в чат сирий бриф зимового магазину → помічник розбирає: що зрозумів і чого бракує
   (3 уточнення з LIKHTAR.brief.missing) → Тарас відповідає (відповіді підставлені) → структуроване ТЗ:
   екрани, стани, формати iPhone/iPad, дедлайн → Софія призначає виконавицю й затверджує → DOCX «ТЗ_Зимовий_магазин_ДЕМО.docx» (+ MD).
   ШІ імітований: усе складено з LIKHTAR + констант нижче. */
(function () {
  'use strict';

  var L = window.LIKHTAR, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = L.fmt, B = L.brief;
  var store = D.store('pp-it-brief');
  var taras = L.person('taras'), sofia = L.person('sofia');

  var STEPS = ['Бриф', 'Уточнення', 'ТЗ', 'Документ'];
  var SCREENS = ['raw', 'clarify', 'spec', 'done'];
  var DUE = '2026-12-22', RELEASE = L.game.updateDate;
  var UPD_GEN = 'зимового оновлення ' + L.game.update.replace(/^\D+/, ''); /* «зимового оновлення 2.4» */
  function dueText() { var w = F.dateLong(DUE).split(', ')[0]; return F.date(DUE) + ' (' + w + ')'; }
  var dueDays = F.daysFromToday(DUE);

  /* що помічник витяг із брифу (рядок брифу → вимога) */
  var FOUND = [
    { k: 'зимовий магазин', v: 'новий екран магазину для ' + UPD_GEN },
    { k: 'три набори', v: 'малий, середній, великий' },
    { k: 'таймер акції', v: 'відлік до кінця акції' },
    { k: 'видно вигоду', v: 'бейдж вигоди на картці' },
    { k: 'поп-ап після покупки', v: 'окремий екран-підтвердження' },
    { k: 'iPhone і планшети', v: 'два формати макетів' },
    { k: '22 грудня', v: 'дедлайн на макети' }
  ];
  /* уточнення: питання — з brief.missing, відповідь Тараса підставлена */
  var ASK = [
    { id: 'packs', q: B.missing[0], a: 'Малий — 0,99 $: 500 монет. Середній — 4,99 $: 4 000 монет і 20 кристалів. Великий — 9,99 $: 7 000 монет, 40 кристалів і зимова прикраса для саду. Середній позначаємо «найвигідніший».' },
    { id: 'restore', q: B.missing[1], a: 'Так, для iOS обов’язково — дрібним посиланням унизу екрана.' },
    { id: 'timer', q: B.missing[2], a: '10 днів: від релізу ' + F.date(RELEASE) + ' до 25 січня включно.' }
  ];
  var PACKS = [
    { id: 'small', name: 'Малий набір', price: '0,99 $', items: '500 монет', badge: '' },
    { id: 'medium', name: 'Середній набір', price: '4,99 $', items: '4 000 монет · 20 кристалів', badge: 'найвигідніший' },
    { id: 'large', name: 'Великий набір', price: '9,99 $', items: '7 000 монет · 40 кристалів · зимова прикраса', badge: '' }
  ];
  var OWNERS = [
    { id: 'anna', note: 'UI і стани' },
    { id: 'maks', note: 'ілюстрації' },
    { id: 'yulia', note: 'разом з Анною' }
  ];

  /* розділи ТЗ: html — у перегляді, lines — для DOCX/MD, src — звідки взято */
  function stateList() { return L.buttonStates.map(function (s) { return 'shop_btn_buy_' + s; }); }
  var SPEC = [
    { id: 'goal', title: 'Мета', src: 'Бриф Тараса',
      lines: function () { return ['Зимовий магазин для ' + UPD_GEN + ' (' + L.game.name + ', ' + L.game.platforms.join(' і ') + '): три набори з видимою вигодою, таймер акції й поп-ап після покупки.']; } },
    { id: 'screens', title: 'Екрани', src: 'Бриф Тараса · відповіді Тараса',
      lines: function () {
        return [
          'shop_winter — магазин: стрічка з таймером, три картки наборів, посилання «Відновити покупки» внизу.',
          'Картки наборів: ' + PACKS.map(function (p) { return p.name.toLowerCase() + ' — ' + p.price + ' (' + p.items + ')'; }).join('; ') + '.',
          'Середній набір — бейдж «найвигідніший», колір color/accent.',
          'shop_popup_done — поп-ап після покупки: предмет набору, одна кнопка «Забрати».'
        ];
      } },
    { id: 'states', title: 'Стани', src: 'Правила неймінгу, п. 1–3 · UI-гайд, р. 2',
      lines: function () {
        return [
          'Кнопка покупки: ' + stateList().join(', ') + '.',
          'Таймер: іде; остання доба (color/accent); акція завершилась — картки неактивні.',
          'Покупка: обробка; успіх → поп-ап; помилка оплати (color/danger, лише тут).'
        ];
      } },
    { id: 'formats', title: 'Формати', src: 'Бриф Тараса · Хендоф-гайд для Unity, п. 4',
      lines: function () {
        return [
          'iPhone — кадр 1170×2532, безпечні зони під виріз і нижню смужку.',
          'iPad — кадр 2048×2732, три картки в один ряд.',
          'Експорт: PNG @2x, 9-slice для кнопок і панелей, атлас до 2048×2048.',
          'Зона дотику кнопок — не менше 88×88 px; текст кнопок — дієслово до 14 символів.'
        ];
      } },
    { id: 'timeline', title: 'Терміни', src: 'Бриф Тараса · план ' + UPD_GEN,
      lines: function () {
        return [
          'Макети — до ' + F.date(DUE) + ' (' + F.dateLong(DUE).split(', ')[0] + ', за ' + dueDays + ' ' + F.plural(dueDays, 'день', 'дні', 'днів') + ').',
          'Акція — 10 днів, ' + F.dateNum(RELEASE) + '–25.01.2027.',
          'Реліз ' + UPD_GEN + ' — ' + F.dateNum(RELEASE) + '.'
        ];
      } }
  ];

  /* ───────────── стан ───────────── */
  function fresh() { return { i: 0, parsed: false, asked: false, answered: 0, owner: 'anna', ok: false }; }
  var S = Object.assign(fresh(), store.get() || {});
  function save() { store.set(S); }
  var screen = document.getElementById('screen');

  function go(i) { S.i = i; save(); render(); window.scrollTo(0, 0); var h = screen.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }
  function render() {
    var name = SCREENS[S.i];
    screen.innerHTML = '<div id="ibSteps"></div><div id="ibView" class="ib-view"></div>';
    K.steps(document.getElementById('ibSteps'), STEPS, S.i);
    VIEWS[name](document.getElementById('ibView'));
    Stage.state(name);
  }
  function av(p) { return '<span class="o-avatar o-avatar--sm" style="background:' + p.color + '" title="' + esc(p.name) + '">' + esc(p.initials) + '</span>'; }
  function rawHtml() {
    var t = esc(B.raw);
    FOUND.forEach(function (f) { t = t.replace(f.k, '<mark>' + f.k + '</mark>'); });
    return t;
  }

  var VIEWS = {
    raw: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Новий бриф від Тараса</h1>' +
        '<p class="o-lead">Тарас написав у робочий чат одним абзацом. Помічник перетворить це на ТЗ, яке можна віддати дизайнерам.</p>' +
        '<article class="o-card ib-msg">' +
        '<header>' + av(taras) + '<span><b>' + esc(taras.name) + '</b> · ' + esc(taras.role) + '</span><time>сьогодні, 10:12</time></header>' +
        '<p class="ib-raw">' + (S.parsed ? rawHtml() : esc(B.raw)) + '</p>' +
        '<p class="ib-msg-t">' + esc(B.title) + '</p>' +
        '</article>' +
        '<div class="ib-chat" id="ibChat"></div>' +
        '<div class="o-actions" id="ibAct">' +
        (S.parsed ? '<button type="button" class="o-btn ib-next" data-go="1">До уточнень ' + K.icon('arrow') + '</button>' :
          '<button type="button" class="o-btn ib-next" data-parse>' + K.icon('spark') + ' Розібрати бриф</button>') + '</div>';
      if (S.parsed) parseAnswer(true);
    },

    clarify: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Чого бракує в брифі</h1>' +
        '<p class="o-lead">Без цих відповідей дизайнери вгадуватимуть. Помічник ставить Тарасу три питання — лише те, чого немає в брифі й гайдах.</p>' +
        '<ol class="ib-asks">' + ASK.map(function (a, n) {
          var got = S.answered > n;
          return '<li class="o-card ib-ask' + (got ? ' is-got' : '') + '" data-ask-row="' + a.id + '">' +
            '<p class="ib-q"><span class="ib-q-n">' + (n + 1) + '</span>' + esc(a.q) + '?</p>' +
            '<div class="ib-a" aria-live="polite">' + (got ? answerHtml(a) : S.asked ? '<span class="ib-wait">' + av(taras) + '<span class="o-typing" aria-label="Тарас пише"><i></i><i></i><i></i></span></span>' : '<span class="ib-empty">ще не спитали</span>') + '</div>' +
            '</li>';
        }).join('') + '</ol>' +
        '<div class="o-actions">' +
        (S.answered >= ASK.length ? '<button type="button" class="o-btn ib-next" data-spec>' + K.icon('doc') + ' Скласти ТЗ</button>' :
          '<button type="button" class="o-btn ib-next" data-ask' + (S.asked ? ' disabled' : '') + '>' + K.icon('send') + ' Надіслати питання Тарасу</button>') +
        '</div>';
      if (S.asked && S.answered < ASK.length) receive();
    },

    spec: function (v) {
      v.innerHTML =
        '<div class="ib-head"><h1 class="o-h1" tabindex="-1">ТЗ: ' + esc(B.title.toLowerCase()) + '</h1>' +
        '<span class="o-badge ' + (S.ok ? 'o-badge--ok' : 'o-badge--ai') + '">' + (S.ok ? K.icon('check') + ' затверджено' : 'чернетка') + '</span></div>' +
        '<p class="o-lead">Складено з брифу, відповідей Тараса й гайдів відділу. Під кожним розділом — звідки взято.</p>' +
        '<div class="ib-spec">' + SPEC.map(function (s, n) {
          return '<section class="o-card ib-sec" data-sec="' + s.id + '" style="--d:' + (n * 90) + 'ms"><h2 class="o-h2">' + esc(s.title) + '</h2>' + secBody(s) +
            '<span class="o-source">' + K.icon('doc') + esc(s.src) + '</span></section>';
        }).join('') + '</div>' +
        '<div class="o-card ib-approve">' +
        '<label class="o-field"><span>Хто веде макети</span><select class="o-select o-prefilled" id="ibOwner">' +
        OWNERS.map(function (o) { var p = L.person(o.id); return '<option value="' + o.id + '"' + (o.id === S.owner ? ' selected' : '') + '>' + esc(p.name) + ' — ' + esc(o.note) + '</option>'; }).join('') +
        '</select></label>' +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun ib-next" data-approve>' + K.icon('check') + ' Затвердити ТЗ</button></div>' +
        '</div>';
    },

    done: function (v) {
      var owner = L.person(S.owner);
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">ТЗ затверджено</h1>' +
        '<p class="o-lead">Софія затвердила ТЗ, макети веде ' + esc(owner.name) + '. До дедлайну ' + dueDays + ' ' + F.plural(dueDays, 'день', 'дні', 'днів') + ' — і ніхто не вгадує, що мав на увазі продюсер.</p>' +
        '<article class="ib-paper" aria-label="Перегляд ТЗ">' +
        '<p class="ib-paper-mark">Демо-документ · вигадані дані</p>' +
        '<p class="ib-paper-t">ТЗ: ' + esc(B.title) + '</p>' +
        '<p class="ib-paper-s">' + esc(L.org.name) + ' · ' + esc(L.game.name) + ' · замовник ' + esc(taras.name) + ' · затвердила ' + esc(sofia.name) + '</p>' +
        '<ul class="ib-paper-toc">' + SPEC.map(function (s) { return '<li>' + esc(s.title) + '</li>'; }).join('') + '<li>Відповідальна й дедлайн</li></ul>' +
        '</article>' +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun ib-next" data-docx>' + K.icon('download') + ' Завантажити DOCX</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-md>' + K.icon('download') + ' Markdown</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-go="2">Повернутися до ТЗ</button></div>';
    }
  };

  function answerHtml(a) { return '<p class="ib-ans">' + av(taras) + '<span>' + esc(a.a) + '</span></p>'; }

  function secBody(s) {
    if (s.id === 'screens') {
      return '<div class="ib-packs">' + PACKS.map(function (p) {
        return '<div class="ib-pack' + (p.badge ? ' is-best' : '') + '">' + (p.badge ? '<span class="ib-pack-b">' + esc(p.badge) + '</span>' : '') +
          '<b>' + esc(p.name) + '</b><span>' + esc(p.items) + '</span><em>' + esc(p.price) + '</em></div>';
      }).join('') + '</div>' +
        '<ul class="ib-lines">' + [s.lines()[0], s.lines()[3]].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    }
    if (s.id === 'states') {
      return '<ul class="ib-states">' + L.buttonStates.map(function (st) { return '<li class="is-' + st + '"><i aria-hidden="true">' + (st === 'locked' ? 'З 12 рівня' : 'Забрати') + '</i><code>shop_btn_buy_' + st + '</code></li>'; }).join('') + '</ul>' +
        '<ul class="ib-lines">' + s.lines().slice(1).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    }
    if (s.id === 'formats') {
      return '<div class="ib-devs" aria-hidden="true"><span class="ib-dev ib-dev--phone"><i></i><small>iPhone</small></span><span class="ib-dev ib-dev--pad"><i></i><i></i><i></i><small>iPad</small></span></div>' +
        '<ul class="ib-lines">' + s.lines().map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    }
    return '<ul class="ib-lines">' + s.lines().map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
  }

  function parseAnswer(instant) {
    var chat = document.getElementById('ibChat');
    var html = '<p>Зрозумів так — ' + FOUND.length + ' вимог:</p>' +
      '<ul class="ib-found">' + FOUND.map(function (f) { return '<li>' + K.icon('check') + '<span><b>' + esc(f.k) + '</b> → ' + esc(f.v) + '</span></li>'; }).join('') + '</ul>' +
      '<p class="ib-gap">' + K.icon('alert') + '<span>Бракує трьох речей: ' + ASK.map(function (a) { return esc(a.q.toLowerCase()); }).join('; ') + '.</span></p>';
    return K.ask(chat, html, { think: instant ? 0 : 1200, source: 'Бриф Тараса · UI-гайд і хендоф-гайд відділу' });
  }

  var receiving = false;
  function receive() {
    if (receiving) return;
    receiving = true;
    (function nextAns() {
      if (SCREENS[S.i] !== 'clarify' || S.answered >= ASK.length) { receiving = false; return; }
      K.wait(1000).then(function () {
        if (SCREENS[S.i] !== 'clarify') { receiving = false; return; }
        var a = ASK[S.answered], row = screen.querySelector('[data-ask-row="' + a.id + '"]');
        S.answered++; save();
        if (row) { row.classList.add('is-got'); row.querySelector('.ib-a').innerHTML = answerHtml(a); }
        if (S.answered < ASK.length) return nextAns();
        receiving = false;
        var act = screen.querySelector('.o-actions');
        if (act) { act.innerHTML = '<button type="button" class="o-btn ib-next" data-spec>' + K.icon('doc') + ' Скласти ТЗ</button>'; act.querySelector('button').focus({ preventScroll: true }); }
      });
    })();
  }

  /* ───────────── DOCX (WordprocessingML + JSZip) і Markdown ───────────── */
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
    var owner = L.person(S.owner);
    var b = para('Демо-документ · вигадані дані', { size: 16, color: '8A879C' }) +
      para('ТЗ: ' + B.title, { bold: true, size: 32, after: 80 }) +
      para(L.org.name + ' · ' + L.game.name + ' · ' + L.game.update, { size: 22 }) +
      para('Замовник: ' + taras.name + ' (' + taras.role.toLowerCase() + ') · затвердила ' + sofia.name + ' (' + sofia.role.toLowerCase() + ') · ' + F.dateNum(L.today), { size: 20, color: '5B5870', after: 240 });
    SPEC.forEach(function (s) {
      b += para(s.title, { bold: true, size: 26, after: 100 });
      if (s.id === 'screens') b += table(['Набір', 'Ціна', 'Вміст', 'Позначка'], PACKS.map(function (p) { return [p.name, p.price, p.items, p.badge || '—']; }), [2200, 1300, 4100, 2000]);
      s.lines().forEach(function (x) { b += para('— ' + x); });
      b += para('Джерело: ' + s.src, { size: 16, color: '6A45E0', after: 240 });
    });
    b += para('Уточнення від замовника', { bold: true, size: 26, after: 100 });
    b += table(['Питання', 'Відповідь Тараса'], ASK.map(function (a) { return [a.q, a.a]; }), [3200, 6400]);
    b += para('Відповідальна й дедлайн', { bold: true, size: 26, after: 100 });
    b += para('Макети веде ' + owner.name + ' (' + owner.role + '). Дедлайн — ' + dueText() + '.');
    b += para('Оригінальний бриф: «' + B.raw + '»', { italic: true, size: 18, color: '5B5870' });
    return b;
  }
  function md() {
    var owner = L.person(S.owner);
    var out = ['> Демо-документ · вигадані дані', '', '# ТЗ: ' + B.title, '', L.org.name + ' · ' + L.game.name + ' · замовник ' + taras.name + ' · затвердила ' + sofia.name + ' · ' + F.dateNum(L.today), ''];
    SPEC.forEach(function (s) {
      out.push('## ' + s.title, '');
      if (s.id === 'screens') { out.push('| Набір | Ціна | Вміст | Позначка |', '|---|---|---|---|'); PACKS.forEach(function (p) { out.push('| ' + p.name + ' | ' + p.price + ' | ' + p.items + ' | ' + (p.badge || '—') + ' |'); }); out.push(''); }
      s.lines().forEach(function (x) { out.push('- ' + x); });
      out.push('', '_Джерело: ' + s.src + '_', '');
    });
    out.push('## Уточнення від замовника', '');
    ASK.forEach(function (a) { out.push('- **' + a.q + '?** ' + a.a); });
    out.push('', '## Відповідальна й дедлайн', '', 'Макети веде ' + owner.name + '. Дедлайн — ' + dueText() + '.', '');
    return out.join('\n');
  }

  /* ───────────── події ───────────── */
  screen.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-go')) { go(+t.getAttribute('data-go')); return; }
    if (t.hasAttribute('data-parse')) {
      t.disabled = true;
      var raw = screen.querySelector('.ib-raw');
      if (raw) raw.innerHTML = rawHtml();
      parseAnswer(false).then(function () {
        S.parsed = true; save();
        var act = document.getElementById('ibAct');
        if (act) { act.innerHTML = '<button type="button" class="o-btn ib-next" data-go="1">До уточнень ' + K.icon('arrow') + '</button>'; act.querySelector('button').focus({ preventScroll: true }); }
      });
      return;
    }
    if (t.hasAttribute('data-ask')) {
      S.asked = true; save();
      t.disabled = true;
      Array.prototype.forEach.call(screen.querySelectorAll('.ib-a'), function (x) { x.innerHTML = '<span class="ib-wait">' + av(taras) + '<span class="o-typing" aria-label="Тарас пише"><i></i><i></i><i></i></span></span>'; });
      D.toast('Питання надіслано Тарасу');
      receive();
      return;
    }
    if (t.hasAttribute('data-spec')) { go(2); return; }
    if (t.hasAttribute('data-approve')) { S.ok = true; save(); go(3); return; }
    if (t.hasAttribute('data-md')) {
      D.download(new Blob([md()], { type: 'text/markdown;charset=utf-8' }), 'ТЗ_Зимовий_магазин_ДЕМО.md');
      D.toast('Markdown завантажено'); return;
    }
    if (t.hasAttribute('data-docx')) {
      if (!window.JSZip) { D.toast('Не вдалося зібрати документ', { error: true }); return; }
      t.disabled = true;
      docx(docxBody(), 'Демо-документ · вигадані дані · ' + L.org.name).then(function (blob) {
        D.download(blob, 'ТЗ_Зимовий_магазин_ДЕМО.docx');
        D.toast('ТЗ завантажено');
        t.disabled = false;
      });
    }
  });
  screen.addEventListener('change', function (e) {
    if (e.target.id === 'ibOwner') { S.owner = e.target.value; save(); e.target.classList.remove('o-prefilled'); D.toast('Макети веде ' + L.person(S.owner).name); }
  });

  /* «Пройти з прикладом»: бриф розібрано, Тарас уже відповів — одразу до ТЗ */
  Stage.action('prefill', function () {
    S.parsed = true; S.asked = true; S.answered = ASK.length; S.i = 2; save();
    render();
    D.toast('Заповнено прикладом — перевірте ТЗ і затвердьте');
  });

  render();
})();
