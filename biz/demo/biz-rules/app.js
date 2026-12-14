/* biz-rules — «Відповідь за правилами».
   Дмитро (продавець-консультант «Каштану») на касі питає помічника з телефона: покупець хоче повернути колеровану
   фарбу, відрізаний кабель і валик → відповідь із цитатою правил (р. 3, р. 4) і фразою для клієнта → у пам’ятку;
   друге питання — шуруповерт на гарантії (п. 2.1) → у пам’ятку → Дмитро затверджує → DOCX «Пам’ятка для каси».
   ШІ імітований: відповіді складено з LUX.rules і чеків-констант нижче. */
(function () {
  'use strict';

  var L = window.LUX, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = L.fmt;
  var store = D.store('pp-biz-rules');

  var STEPS = ['Повернення', 'Гарантія', 'Пам’ятка', 'Документ'];
  var SCREENS = ['ask', 'warranty', 'memo', 'done'];
  var dmytro = L.person('dmytro');
  var R3 = L.rule('ret'), R4 = L.rule('tint'), W = L.rule('warr');
  var paint = L.product('KT-10232'), cable = L.product('KT-50077'), drill = L.product('KT-30102');

  /* чеки покупців (вигадані) — у роботі помічник бачить їх у касовій програмі */
  var CABLE_M = 15, CABLE_PER_M = Math.round(cable.price / 100 * 100) / 100;
  var RECEIPT1 = { no: '0412-118', date: '2026-12-11', lines: [
    { name: paint.name + ', колерована «Пісочний»', sum: paint.price, ok: false, why: 'колерована фарба', ref: 'р. 4' },
    { name: 'Кабель ВВГнг 3×2,5, ' + CABLE_M + ' м (відріз)', sum: Math.round(CABLE_M * CABLE_PER_M), ok: false, why: 'відрізано на метраж', ref: 'р. 3' },
    { name: 'Валик малярний 25 см', sum: 189, ok: true, why: 'товарний вигляд збережено, 3 дні з покупки', ref: 'р. 3' }
  ] };
  var RECEIPT2 = { no: '0309-044', date: '2026-03-21' };
  var WARR_TILL = '2028-03-21';
  var SERVICE_BY = '2026-12-17'; /* +3 робочі дні від понеділка 14.12 */

  var Q1 = 'Клієнт хоче повернути колеровану фарбу 2,5 л, 15 м кабелю й валик. Купував у п’ятницю, чек є. Що можна?';
  var Q2 = 'Приніс шуруповерт Dnipro-M, купував у березні — не заряджається. Що робити?';
  var SAY1 = 'Фарбу ми колерували саме під ваш відтінок, а кабель відрізали на потрібну довжину — за правилами магазину такі товари не повертаються. Валик приймемо одразу: ' + F.money(189) + ' повернемо на картку або готівкою.';
  var SAY2 = 'Шуруповерт на гарантії до ' + F.dateNum(WARR_TILL) + '. Ми приймаємо його сьогодні й до ' + F.date(SERVICE_BY) + ' передамо в сервіс-центр. Щойно буде результат — зателефонуємо.';

  function cut(text, from) { var i = text.indexOf(from); return i < 0 ? text : text.slice(i); }

  var ANSWERS = {
    ret: {
      src: R3.doc + ' і ' + R4.doc.replace('Правила магазину, ', '') + ' · чек № ' + RECEIPT1.no,
      html: function () {
        return '<p><b>Частково.</b> Чек від ' + esc(F.dateNum(RECEIPT1.date)) + ' — минуло 3 дні, це в межах 14 днів. Але дві позиції з трьох поверненню не підлягають:</p>' +
          '<ul class="br-verdict">' + RECEIPT1.lines.map(function (l) {
            return '<li class="' + (l.ok ? 'is-yes' : 'is-no') + '"><span class="br-v-ic" aria-hidden="true">' + (l.ok ? K.icon('check') : '×') + '</span>' +
              '<span><b>' + esc(l.name) + '</b> · ' + esc(F.money(l.sum)) + '<br><span class="br-sub">' + (l.ok ? 'Так' : 'Ні') + ': ' + esc(l.why) + ' (' + esc(l.ref) + ')</span></span></li>';
          }).join('') + '</ul>' +
          '<blockquote class="br-quote"><b>' + esc(R3.doc) + ':</b> «' + esc(cut(R3.text, 'Не повертаються')) + '»</blockquote>' +
          '<blockquote class="br-quote"><b>' + esc(R4.doc) + ':</b> «Колерована фарба поверненню не підлягає.»</blockquote>' +
          '<div class="br-say"><b>' + K.icon('user') + ' Як пояснити клієнту</b><p>«' + esc(SAY1) + '»</p></div>';
      }
    },
    warr: {
      src: W.doc + ' · чек № ' + RECEIPT2.no + ' від ' + F.dateNum(RECEIPT2.date),
      html: function () {
        return '<p><b>Так, приймаємо на гарантію.</b> ' + esc(drill.brand) + ' куплено ' + esc(F.dateNum(RECEIPT2.date)) + ', гарантія виробника 24 місяці — діє до ' + esc(F.dateNum(WARR_TILL)) + '.</p>' +
          '<ol class="br-steps">' +
          '<li>Перевірте чек і комплект: 2 акумулятори, зарядний пристрій.</li>' +
          '<li>Оформіть акт приймання в сервіс, копію — клієнту.</li>' +
          '<li>Передайте в сервіс-центр до четверга, ' + esc(F.date(SERVICE_BY)) + ' (3 робочі дні).</li></ol>' +
          '<blockquote class="br-quote"><b>' + esc(W.doc) + ':</b> «' + esc(cut(W.text, 'Гарантійний ремонт')) + '»</blockquote>' +
          '<div class="br-say"><b>' + K.icon('user') + ' Як пояснити клієнту</b><p>«' + esc(SAY2) + '»</p></div>';
      }
    },
    none: {
      src: 'Перевірено: правила магазину, гарантійна політика, внутрішні положення',
      html: function () {
        return '<p>У правилах магазину на це відповіді немає. Щоб не вигадувати — уточніть у Сергія Литвина. Я можу знайти правила про <b>повернення</b>, <b>колерування</b>, <b>гарантію</b>, <b>доставку</b> чи <b>знижки</b>.</p>';
      }
    }
  };
  var MEMO = {
    ret: { title: 'Повернення товару', short: 'Колерована фарба й відрізаний кабель — ні; решта — 14 днів з чеком' },
    warr: { title: 'Гарантія на електроінструмент', short: '24 місяці; приймаємо, у сервіс за 3 робочі дні' }
  };

  /* ───────────── стан ───────────── */
  function fresh() { return { i: 0, asked: [], memo: [], approved: false }; }
  var S = Object.assign(fresh(), store.get() || {});
  function save() { store.set(S); }
  var screen = document.getElementById('screen');

  function typo(root) {
    if (!root || root.nodeType !== 1 || /^(TEXTAREA|INPUT|SELECT|SCRIPT|STYLE)$/.test(root.nodeName)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var t = n.nodeValue, u = t
        .replace(/(\d) (?=\d{3}(?!\d))/g, '$1 ')
        .replace(/(\d) (грн|%|м|л|шт\.|дні|днів|місяці)/g, '$1 $2')
        .replace(/(р\.|п\.|№) (\d)/g, '$1 $2');
      if (u !== t) n.nodeValue = u;
    }
  }
  if (window.MutationObserver) new MutationObserver(function (ms) {
    ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (x) { typo(x.nodeType === 3 ? x.parentNode : x); }); });
  }).observe(screen, { childList: true, subtree: true, characterData: false });

  function go(i) { S.i = i; save(); render(); window.scrollTo(0, 0); var h = screen.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }

  function render() {
    var name = SCREENS[S.i];
    screen.innerHTML = '<div id="brSteps"></div><div id="brView" class="br-view"></div>';
    K.steps(document.getElementById('brSteps'), STEPS, S.i);
    VIEWS[name](document.getElementById('brView'));
    Stage.state(name);
  }

  function classify(q) {
    q = q.toLowerCase();
    if (/гаран|шуруп|дриль|ремонт|не заряд|сервіс/.test(q)) return 'warr';
    if (/поверн|колер|кабел|фарб|обмін|валик/.test(q)) return 'ret';
    return 'none';
  }

  function chatView(v) {
    var warr = S.i === 1;
    v.innerHTML =
      '<h1 class="o-h1" tabindex="-1">' + (warr ? 'Наступний клієнт — з гарантією' : 'Питання з каси — відповідь за правилами') + '</h1>' +
      '<p class="o-lead">' + (warr ? 'Дмитро питає так само просто — помічник знаходить потрібний пункт гарантійної політики.' : 'Дмитро не біжить у підсобку по папку з правилами: питає помічника словами просто з телефона.') + '</p>' +
      '<div class="br-grid">' +
      '<div class="o-phone br-phone">' +
      '<div class="br-ph-top"><span class="br-ph-mark" aria-hidden="true">' + K.icon('spark') + '</span><span><b>Помічник «Каштану»</b><span>знає правила, гарантію, чеки</span></span></div>' +
      '<div class="br-chat" id="brChat" aria-live="polite"></div>' +
      '<div class="br-quick" role="group" aria-label="Швидкі питання">' +
      '<button type="button" class="o-chip" data-quick="1">Повернення</button><button type="button" class="o-chip" data-quick="2">Гарантія</button></div>' +
      '<form class="br-compose" id="brForm"><label class="br-sr" for="brQ">Питання помічнику</label>' +
      '<input class="o-input" id="brQ" autocomplete="off" placeholder="Спитайте про правила…">' +
      '<button type="submit" class="o-btn br-send" data-send aria-label="Надіслати">' + K.icon('send') + '</button></form>' +
      '</div>' +
      memoAside() +
      '</div>';
    var chat = v.querySelector('#brChat');
    chat.innerHTML = '<div class="o-ai"><span class="o-ai-mark">' + K.icon('spark') + '</span><div class="o-ai-bubble">Добрий день, ' + esc(dmytro.short) + '. Спитайте, як діяти з покупцем — відповім за правилами «Каштану» й покажу, звідки це.</div></div>';
    S.asked.forEach(function (a) { appendQA(chat, a, true); });
  }

  function memoAside() {
    return '<aside class="br-memo o-card" aria-label="Пам’ятка для каси">' +
      '<div class="br-memo-h"><b>' + K.icon('doc') + ' Пам’ятка для каси</b><span class="o-badge' + (S.memo.length === 2 ? ' o-badge--ok' : '') + '" id="brCount">' + S.memo.length + ' з 2</span></div>' +
      (S.memo.length ? '<ul class="br-memo-l">' + S.memo.map(function (id) { return '<li class="br-in"><b>' + esc(MEMO[id].title) + '</b><span>' + esc(MEMO[id].short) + '</span></li>'; }).join('') + '</ul>' :
        '<p class="br-sub">Додавайте сюди відповіді помічника — з них збереться аркуш, який повісять біля каси.</p>') +
      '<button type="button" class="o-btn' + (S.memo.length === 2 ? ' br-next' : ' o-btn--ghost') + '" data-go="2"' + (S.memo.length ? '' : ' disabled') + '>Відкрити пам’ятку ' + K.icon('arrow') + '</button>' +
      '</aside>';
  }

  function appendQA(chat, a, instant) {
    K.me(chat, a.q);
    var ans = ANSWERS[a.kind];
    return K.ask(chat, ans.html(), { think: instant ? 0 : 1100, source: ans.src }).then(function (row) {
      if (a.kind !== 'none') {
        var added = S.memo.indexOf(a.kind) >= 0;
        var act = document.createElement('div');
        act.className = 'br-act';
        act.innerHTML = added ? '<span class="br-okline">' + K.icon('check') + ' У пам’ятці</span>' :
          '<button type="button" class="o-btn o-btn--sm br-next" data-add="' + a.kind + '">' + K.icon('plus') + ' Додати в пам’ятку</button>';
        row.querySelector('.o-ai-bubble').appendChild(act);
      }
      chat.scrollTop = chat.scrollHeight;
      return row;
    });
  }

  var VIEWS = {
    ask: chatView,
    warranty: chatView,
    memo: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Перевірте пам’ятку перед друком</h1>' +
        '<p class="o-lead">Помічник склав аркуш із двох відповідей: коротко, з посиланнями на пункти правил і готовими фразами для покупця.</p>' +
        paper() +
        '<div class="o-actions">' + (S.approved ? '' : '<button type="button" class="o-btn br-next" data-approve>' + K.icon('check') + ' Затвердити пам’ятку</button>') +
        '<button type="button" class="o-btn o-btn--ghost" data-go="1">Повернутися до чату</button></div>';
    },
    done: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Пам’ятка готова до друку</h1>' +
        '<p class="o-lead">Дмитро затвердив текст. Наступного разу колега на касі відповість так само — за правилами й без суперечок.</p>' +
        '<div class="br-donecard o-card">' +
        '<p class="br-okline">' + K.icon('check') + ' Затверджено: ' + esc(dmytro.name) + ', ' + esc(F.dateNum(L.today)) + '</p>' +
        '<ul class="br-memo-l">' + S.memo.map(function (id) { return '<li><b>' + esc(MEMO[id].title) + '</b><span>' + esc(MEMO[id].short) + '</span></li>'; }).join('') + '</ul>' +
        '<p class="o-demo-mark">Демо-документ · вигадані дані</p></div>' +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun br-next" data-docx>' + K.icon('download') + ' Завантажити DOCX</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-go="2">Переглянути ще раз</button></div>';
    }
  };

  /* аркуш пам’ятки — той самий зміст, що піде в DOCX */
  function memoBlocks() {
    var out = [];
    if (S.memo.indexOf('ret') >= 0) out.push({
      title: 'Повернення товару',
      src: R3.doc + ', ' + R4.doc.replace('Правила магазину, ', ''),
      items: [
        'Приймаємо протягом 14 днів з дня покупки: є чек і збережено товарний вигляд.',
        'Не повертаються: колерована фарба, товар, відрізаний на метраж (кабель, плівка, ланцюг), сантехніка після встановлення.',
        'Колерування безкоштовне від 2,5 л — запропонуйте підібрати відтінок для наступної покупки.'
      ],
      say: SAY1
    });
    if (S.memo.indexOf('warr') >= 0) out.push({
      title: 'Гарантія на електроінструмент',
      src: W.doc,
      items: [
        'Гарантія виробника — 24 місяці з дня покупки.',
        'Перевірте чек і комплект, оформіть акт приймання, копію — клієнту.',
        'Передайте інструмент у сервіс-центр протягом 3 робочих днів.'
      ],
      say: SAY2
    });
    return out;
  }
  function paper() {
    return '<article class="br-paper" aria-label="Перегляд пам’ятки">' +
      '<p class="br-paper-mark">Демо-документ · вигадані дані</p>' +
      '<p class="br-paper-t">Пам’ятка для каси</p>' +
      '<p class="br-paper-s">' + esc(L.org.name) + ' · ' + esc(L.org.address) + ' · станом на ' + esc(F.dateNum(L.today)) + '</p>' +
      memoBlocks().map(function (b) {
        return '<section class="br-paper-sec"><h2>' + esc(b.title) + '</h2><ul>' + b.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
          '<p class="br-paper-say"><b>Як пояснити:</b> «' + esc(b.say) + '»</p><p class="br-paper-src">' + K.icon('doc') + esc(b.src) + '</p></section>';
      }).join('') +
      (S.approved ? '<p class="br-okline">' + K.icon('check') + ' Затверджено: ' + esc(dmytro.name) + '</p>' : '') +
      '</article>';
  }

  /* ───────────── DOCX (WordprocessingML + JSZip) ───────────── */
  function xml(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function para(text, o) {
    o = o || {};
    return '<w:p><w:pPr>' + (o.center ? '<w:jc w:val="center"/>' : '') + '<w:spacing w:after="' + (o.after == null ? 120 : o.after) + '"/>' + (o.indent ? '<w:ind w:left="360"/>' : '') + '</w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>' + (o.bold ? '<w:b/>' : '') + (o.italic ? '<w:i/>' : '') +
      (o.color ? '<w:color w:val="' + o.color + '"/>' : '') + '<w:sz w:val="' + (o.size || 22) + '"/></w:rPr><w:t xml:space="preserve">' + xml(text) + '</w:t></w:r></w:p>';
  }
  function docxBlob() {
    var body = para('Демо-документ · вигадані дані', { size: 16, color: '8A879C' }) +
      para('Пам’ятка для каси', { bold: true, size: 36, after: 80 }) +
      para(L.org.name + ' · ' + L.org.city + ', ' + L.org.address, { size: 20, color: '5B5870', after: 240 });
    memoBlocks().forEach(function (b) {
      body += para(b.title, { bold: true, size: 28, after: 100, color: 'C8102E' });
      b.items.forEach(function (x) { body += para('•  ' + x, { indent: true }); });
      body += para('Як пояснити покупцю: «' + b.say + '»', { italic: true, after: 100 });
      body += para('Джерело: ' + b.src, { size: 16, color: '6A45E0', after: 280 });
    });
    body += para('Затвердив: ' + dmytro.name + ', ' + dmytro.role.toLowerCase() + ' · ' + F.dateNum(L.today), { size: 20 });
    var footer = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' + para('Демо-документ · вигадані дані · ' + L.org.name, { size: 16, color: '8A879C', center: true }) + '</w:ftr>';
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
  var busy = false;
  function send(q) {
    q = (q || '').trim();
    var chat = document.getElementById('brChat');
    if (!q || !chat || busy) return;
    busy = true;
    var a = { q: q, kind: classify(q) };
    S.asked.push(a); save();
    var inp = document.getElementById('brQ'); if (inp) inp.value = '';
    appendQA(chat, a, false).then(function () { busy = false; });
  }
  screen.addEventListener('submit', function (e) {
    if (e.target.id !== 'brForm') return;
    e.preventDefault();
    send(document.getElementById('brQ').value);
  });
  screen.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-quick')) { var inp = document.getElementById('brQ'); inp.value = t.getAttribute('data-quick') === '1' ? Q1 : Q2; inp.focus(); return; }
    if (t.hasAttribute('data-go')) { go(+t.getAttribute('data-go')); return; }
    if (t.hasAttribute('data-add')) {
      var id = t.getAttribute('data-add');
      if (S.memo.indexOf(id) < 0) S.memo.push(id);
      var wasAsk = S.i === 0 && id === 'ret';
      save();
      t.outerHTML = '<span class="br-okline">' + K.icon('check') + ' У пам’ятці</span>';
      var aside = screen.querySelector('.br-memo');
      if (aside) aside.outerHTML = memoAside();
      if (wasAsk) { S.i = 1; save(); K.steps(document.getElementById('brSteps'), STEPS, 1); Stage.state('warranty'); var h = screen.querySelector('h1'); if (h) h.textContent = 'Наступний клієнт — з гарантією'; var ld = screen.querySelector('.o-lead'); if (ld) ld.textContent = 'Дмитро питає так само просто — помічник знаходить потрібний пункт гарантійної політики.'; }
      return;
    }
    if (t.hasAttribute('data-approve')) { S.approved = true; save(); go(3); return; }
    if (t.hasAttribute('data-docx')) {
      if (!window.JSZip) { D.toast('Не вдалося зібрати документ', { error: true }); return; }
      t.disabled = true;
      docxBlob().then(function (blob) {
        D.download(blob, 'Пам’ятка_для_каси_Каштан_ДЕМО.docx');
        D.toast('Пам’ятку завантажено');
        t.disabled = false;
      });
    }
  });

  render();
})();
