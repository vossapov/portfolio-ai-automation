/* «Правила й договори» — помічник відповідає за грантовою угодою й положеннями «Обрію»: коротка відповідь +
   цитата пункту + «Відкрити документ» (бокова панель, пункт підсвічено) → «Перевірено» → DOCX-довідка.
   Пошук — детермінований за ключовими словами; якщо нічого не знайдено, помічник чесно каже, що такого в
   документах немає. Стан — localStorage 'obr-crm-rules'. */
(function () {
  'use strict';

  var O = window.OBRIY, K = window.OKit, D = window.NGODemo, F = O.fmt;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var store = D.store('obr-crm-rules');
  var esc = D.esc;
  var $ = function (s, p) { return (p || document).querySelector(s); };
  var $$ = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); };
  var screen = $('#screen');

  var STEPS = ['Питання', 'Відповідь', 'Джерело', 'Довідка'];
  var EXAMPLE_Q = 'Чи покриває грант піцу й сік на хакатоні?';
  var CHIPS = [
    ['c4.2', 'Чи можна оплатити таксі з гранту?'],
    ['c4.5', 'Скільки можна витратити на харчування?'],
    ['c5.3', 'Чи можна перекинути гроші між статтями?'],
    ['c6.3', 'Чи можна публікувати фото дітей?']
  ];
  var KEYS = {
    'c4.2': ['таксі', 'транспорт', 'проїзд', 'квит', 'автобус', 'дорог', 'маршрутк', 'пальне', 'бензин'],
    'c4.5': ['харчув', 'їж', 'обід', 'кав', 'піц', 'перекус', 'алкогол', 'вино', 'пиво', 'кейтер', 'снід'],
    'c5.3': ['перекин', 'перерозпод', 'між статт', 'інш статт', 'перенест', 'зекономл', 'залишок'],
    'c6.1': ['логотип', 'видим', 'напис', 'афіш', 'банер', 'брендув'],
    'c6.3': ['фото', 'діт', 'неповнолітн', 'облич', 'знімк', 'відео'],
    'c7.1': ['звіт', 'дедлайн', 'подават', 'квартал'],
    'p2.4': ['волонтер', 'інструктаж'],
    'p3.1': ['закуп', 'купит', 'придба', 'пропозиц', 'тендер', 'проєктор', 'ноутбук', 'обладнан']
  };

  function teensNoConsent() { return O.participants.filter(function (p) { return !p.consent; }).map(function (p) { return p.name; }); }
  function line(id) { return O.budgetLine(id); }

  /* відповідь = вердикт + 1–2 речення, що випливають із пункту й даних «Обрію» */
  var ANSWERS = {
    'c4.2': function () { return { verdict: ['warn', 'Лише як виняток'], text: 'Таксі з гранту — тільки для людей з інвалідністю, вночі (22:00–06:00) або коли громадського транспорту немає. У звіті треба пояснити причину. Звичайна поїздка вдень — з власних коштів.' }; },
    'c4.5': function () { return { verdict: ['warn', 'Так, але до 150 грн на людину'], text: 'До 150 грн на людину, якщо захід триває від 3 годин. Для хакатону на 40 учасників це до ' + F.money(150 * 40) + '. Алкоголь не покривається.' }; },
    'c5.3': function () {
      var f = line('food');
      return { verdict: ['warn', 'Так, але до 10% статті'], text: 'Без погодження можна перекинути до 10% суми статті. Наприклад, зі статті «' + f.name + '» (' + F.money(f.plan) + ') — до ' + F.money(f.plan * 0.1) + '. Більше — лише після письмового погодження Фонду.' };
    },
    'c6.1': function () { return { verdict: ['ok', 'Так, обов’язково'], text: 'На кожному публічному матеріалі — логотип Фонду й напис «' + O.donor.visibility + '». Логотип Фонду не менший за ваш.' }; },
    'c6.3': function () {
      var no = teensNoConsent();
      return { verdict: ['warn', 'Так, але лише зі згодою батьків'], text: 'Публікувати можна тільки за письмовою згодою батьків, інакше обличчя треба розмити. У вашій базі без згоди — ' + no.length + ' ' + F.plural(no.length, 'учасник', 'учасники', 'учасників') + ': ' + no.join(', ') + '.' };
    },
    'c7.1': function () { return { verdict: ['ok', 'Так, до 15 числа'], text: 'Квартальний звіт — до 15 числа наступного місяця. Найближчий — за ' + O.grant.period.id + ', до ' + F.date(O.grant.period.due) + ' (через ' + F.daysFromToday(O.grant.period.due) + ' ' + F.plural(F.daysFromToday(O.grant.period.due), 'день', 'дні', 'днів') + '). Додати списки учасників, фото й копії чеків.' }; },
    'p2.4': function () { return { verdict: ['warn', 'Так, але з умовами'], text: 'Волонтер може працювати з підлітками, якщо підписав угоду про волонтерську діяльність і пройшов інструктаж із безпеки дітей.' }; },
    'p3.1': function () { return { verdict: ['warn', 'Так, але потрібні 3 пропозиції'], text: 'Закупівля понад 20 000 грн — тільки з трьома комерційними пропозиціями й рішенням голови (Олени Мирошник). Якщо купуєте з гранту, перевірте ще залишок статті «Обладнання»: ' + F.money(line('equipment').plan - line('equipment').spent) + '.' }; }
  };

  function match(q) {
    var low = q.toLowerCase(), best = null, score = 0;
    Object.keys(KEYS).forEach(function (id) {
      var s = KEYS[id].reduce(function (n, k) { return n + (low.indexOf(k) > -1 ? 1 : 0); }, 0);
      if (s > score) { score = s; best = id; }
    });
    return best;
  }

  var S = { log: [], doc: null, approved: false, draft: '' };
  (function restore() {
    var s = store.get();
    if (s && typeof s === 'object') Object.keys(S).forEach(function (k) { if (s[k] !== undefined) S[k] = s[k]; });
    if (!Array.isArray(S.log)) S.log = [];
  })();
  function save() { store.set(S); }
  function stepIndex() { return S.approved ? 3 : S.doc ? 2 : S.log.length ? 1 : 0; }
  function stateKey() { return ['start', 'answered', 'doc', 'done'][stepIndex()]; }
  function sync() { K.steps($('.ru-steps'), STEPS, stepIndex()); Stage.state(stateKey()); }

  /* ───────────── розмітка ───────────── */
  function render() {
    screen.innerHTML = '<nav class="ru-steps"></nav>' +
      '<div class="ru-layout" id="layout">' +
        '<section class="o-card ru-chat" aria-label="Помічник з правил">' +
          '<div class="ru-chat-h"><span class="o-ai-mark">' + K.icon('spark') + '</span><span><b>Помічник з правил</b><span class="o-muted">відповідає лише за документами «Обрію»</span></span></div>' +
          '<div class="ru-docs" aria-label="Документи, які знає помічник">' + docsList().map(function (d) { return '<span class="ru-doc-chip">' + K.icon('doc') + esc(d) + '</span>'; }).join('') + '</div>' +
          '<div class="ru-thread" id="thread"></div>' +
          '<div class="ru-chips o-chips" id="chips" aria-label="Часті питання"></div>' +
          '<form class="ru-ask" id="askForm"><label class="ru-ask-l" for="q">Ваше питання</label>' +
            '<input class="o-input" id="q" autocomplete="off" placeholder="Питання своїми словами" value="' + esc(S.draft) + '">' +
            '<button type="submit" class="o-btn js-primary" id="send">' + K.icon('send') + '<span>Запитати</span></button></form>' +
        '</section>' +
        '<aside class="ru-panel" id="panel" hidden></aside>' +
      '</div>';
    var thread = $('#thread');
    S.log.forEach(function (e, i) { K.me(thread, e.q); K.ask(thread, answerHtml(e, i), { think: 0 }).then(function (row) { bindAnswer(row); }); });
    renderChips();
    if (S.draft) $('#q').classList.add('o-prefilled');
    $('#q').addEventListener('input', function (e) { S.draft = e.target.value; e.target.classList.remove('o-prefilled'); save(); });
    $('#askForm').addEventListener('submit', function (e) { e.preventDefault(); var v = $('#q').value.trim(); if (!v) { $('#q').focus(); return; } ask(v); });
    if (S.doc) openDoc(S.doc.rule, S.doc.i, true);
    sync();
  }
  function docsList() { var seen = {}; return O.rules.map(function (r) { return r.doc; }).filter(function (d) { if (seen[d]) return false; seen[d] = 1; return true; }); }
  function renderChips() {
    var asked = S.log.map(function (e) { return e.q; });
    $('#chips').innerHTML = CHIPS.filter(function (c) { return asked.indexOf(c[1]) < 0; }).map(function (c) {
      return '<button type="button" class="o-chip" data-q="' + esc(c[1]) + '">' + esc(c[1]) + '</button>';
    }).join('');
    $$('#chips [data-q]').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  }

  /* числа й одиниці — з нерозривним пробілом; заголовок пункту — однаково в чаті й панелі */
  function nb(t) { return String(t).replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0').replace(/(\d) (грн|%|год)/g, '$1\u00a0$2').replace(/(п\.) (\d)/g, '$1\u00a0$2'); }
  function clauseHead(r) { return nb(r.ref + ' · ' + r.title); }
  function answerHtml(e, i) {
    if (!e.rule) {
      return '<p><span class="o-badge ru-badge-none">Не знайдено</span></p><p>У документах організації такого немає. Уточніть, будь ласка, в Ірини Савчук — вона веде договори з донорами.</p>' +
        '<p class="o-muted ru-checked">Шукав у: ' + esc(docsList().join(' · ')) + '</p>';
    }
    var r = O.rule(e.rule), a = ANSWERS[e.rule]();
    return '<p><span class="o-badge o-badge--' + a.verdict[0] + '">' + esc(nb(a.verdict[1])) + '</span></p><p>' + esc(nb(a.text)) + '</p>' +
      '<blockquote class="ru-quote"><b>' + esc(clauseHead(r)) + '</b>' + esc(nb(r.text)) + '</blockquote>' +
      '<button type="button" class="o-source ru-open" data-rule="' + esc(r.id) + '" data-i="' + i + '" aria-label="Відкрити документ: ' + esc(r.doc + ', ' + r.ref) + '">' + K.icon('doc') + esc(nb(r.doc + ', ' + r.ref)) + '<span class="ru-open-cta">Відкрити</span></button>';
  }
  function bindAnswer(row) {
    var b = row.querySelector('.ru-open');
    if (b) b.addEventListener('click', function () { openDoc(b.getAttribute('data-rule'), +b.getAttribute('data-i')); });
  }

  function ask(q) {
    var thread = $('#thread');
    $('#q').value = ''; S.draft = ''; $('#q').classList.remove('o-prefilled');
    $('#send').disabled = true;
    var id = match(q), e = { q: q, rule: id };
    S.log.push(e); save();
    renderChips();
    K.me(thread, q);
    K.ask(thread, answerHtml(e, S.log.length - 1), { think: 700 + (q.length % 5) * 120 }).then(function (row) {
      bindAnswer(row);
      $('#send').disabled = false;
      sync();
      var b = row.querySelector('.ru-open');
      if (b) b.classList.add('js-primary');
      $$('.ru-open').forEach(function (x) { if (x !== b) x.classList.remove('js-primary'); });
    });
  }

  /* ───────────── бокова панель документа ───────────── */
  var lastFocus = null;
  function openDoc(ruleId, i, silent) {
    var r = O.rule(ruleId), panel = $('#panel'), clauses = O.rules.filter(function (x) { return x.doc === r.doc; });
    S.doc = { rule: ruleId, i: i }; save();
    lastFocus = document.activeElement;
    var entry = S.log[i] || { q: '' };
    panel.innerHTML = '<div class="ru-panel-in" role="dialog" aria-modal="false" aria-labelledby="docTitle">' +
      '<header class="ru-panel-h"><span class="ru-panel-ic">' + K.icon('doc') + '</span><h2 class="o-h2" id="docTitle">' + esc(r.doc) + '</h2>' +
      '<button type="button" class="ru-x" id="closeDoc" aria-label="Закрити документ"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></header>' +
      '<p class="o-muted ru-panel-meta">' + esc(O.org.name) + (r.doc.indexOf('Грантова') === 0 ? ' і ' + esc(O.donor.name) + ' · чинна з ' + F.dateNum(O.grant.start) : ' · внутрішній документ') + '</p>' +
      '<div class="ru-doctext" id="doctext">' + clauses.map(function (c) {
        return '<section class="ru-clause' + (c.id === r.id ? ' is-hi' : '') + '" id="cl-' + c.id.replace('.', '-') + '"' + (c.id === r.id ? ' tabindex="-1"' : '') + '><b>' + esc(clauseHead(c)) + '</b><p>' + esc(nb(c.text)) + '</p>' +
          (c.id === r.id ? '<span class="ru-hi-tag">' + K.icon('spark') + 'На цей пункт спирається відповідь</span>' : '') + '</section>';
      }).join('') + '</div>' +
      '<footer class="ru-panel-f">' + (S.approved ? doneBlock() :
        '<p class="o-muted">Відповідь на «' + esc(nb(entry.q)) + '» відповідає пункту?</p><button type="button" class="o-btn js-primary" id="approve">' + K.icon('check') + 'Перевірено — зберегти довідку</button>') +
      '</footer></div>';
    panel.hidden = false;
    $('#layout').classList.add('has-panel');
    document.body.classList.add('ru-panel-open');
    var sheet = window.matchMedia('(max-width: 899px)').matches;
    panel.querySelector('.ru-panel-in').setAttribute('aria-modal', String(sheet));
    if (!$('#ruScrim')) { var sc = document.createElement('div'); sc.id = 'ruScrim'; sc.className = 'ru-scrim'; sc.addEventListener('click', closeDoc); document.body.appendChild(sc); }
    var hi = panel.querySelector('.ru-clause.is-hi');
    if (hi) {
      var box = $('#doctext');
      box.scrollTop = Math.max(0, hi.offsetTop - box.offsetTop - 12);
      if (!silent) hi.focus({ preventScroll: true });
    }
    $('#closeDoc').addEventListener('click', closeDoc);
    var ap = $('#approve'); if (ap) ap.addEventListener('click', approve);
    var dl = $('#docx'); if (dl) dl.addEventListener('click', downloadDocx);
    $$('.ru-open').forEach(function (x) { x.classList.remove('js-primary'); });
    sync();
  }
  function closeDoc() {
    var panel = $('#panel'); panel.hidden = true; panel.innerHTML = '';
    var sc = $('#ruScrim'); if (sc) sc.remove();
    $('#layout').classList.remove('has-panel'); document.body.classList.remove('ru-panel-open');
    S.doc = null; save(); sync();
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); else $('#q').focus();
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.doc) closeDoc(); });

  function doneBlock() {
    var n = S.log.filter(function (e) { return e.rule; }).length;
    return '<p class="ru-done">' + K.icon('check') + '<span>Перевірено. Довідка містить ' + n + ' ' + F.plural(n, 'відповідь', 'відповіді', 'відповідей') + ' з цитатами пунктів.</span></p>' +
      '<button type="button" class="o-btn js-primary" id="docx">' + K.icon('download') + 'Завантажити довідку (DOCX)</button>';
  }
  function approve() {
    S.approved = true; save();
    $('.ru-panel-f').innerHTML = doneBlock();
    $('#docx').addEventListener('click', downloadDocx);
    $('#docx').focus();
    sync();
  }

  /* ───────────── DOCX без бібліотек, крім JSZip (WordprocessingML) ───────────── */
  function x(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function para(text, o) {
    o = o || {};
    var rpr = (o.bold ? '<w:b/>' : '') + (o.italic ? '<w:i/>' : '') + (o.color ? '<w:color w:val="' + o.color + '"/>' : '') + '<w:sz w:val="' + (o.size || 22) + '"/>';
    var ppr = '<w:pPr><w:spacing w:after="' + (o.after == null ? 120 : o.after) + '"/>' + (o.indent ? '<w:ind w:left="400"/><w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="6A45E0"/></w:pBdr>' : '') + '</w:pPr>';
    return '<w:p>' + ppr + '<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>' + rpr + '</w:rPr><w:t xml:space="preserve">' + x(text) + '</w:t></w:r></w:p>';
  }
  function docx(body) {
    var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + body +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="850" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>';
    var zip = new window.JSZip();
    zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
    zip.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    zip.file('word/document.xml', doc);
    return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
  function downloadDocx() {
    if (!window.JSZip) { D.toast('Не вдалося підготувати файл', { error: true }); return; }
    var body = para('Демо-документ · вигадані дані', { size: 18, color: '8A879C' }) +
      para('Довідка: правила й договори', { bold: true, size: 32, after: 60 }) +
      para(O.org.name + ' · ' + F.dateNum(O.today) + ' · перевірила Олена Мирошник', { size: 20, color: '5B5870', after: 240 });
    S.log.forEach(function (e) {
      body += para('Питання: ' + e.q, { bold: true, size: 24, after: 80 });
      if (!e.rule) { body += para('У документах організації відповіді немає — уточнити в Ірини Савчук.', { italic: true, after: 240 }); return; }
      var r = O.rule(e.rule), a = ANSWERS[e.rule]();
      body += para(nb(a.verdict[1] + '. ' + a.text), { after: 80 }) +
        para(clauseHead(r) + ': ' + r.text, { italic: true, indent: true, size: 20, after: 60 }) +
        para('Джерело: ' + r.doc + ', ' + r.ref, { size: 18, color: '6A45E0', after: 240 });
    });
    docx(body).then(function (blob) { D.download(blob, 'Довідка_правила_ДЕМО.docx'); D.toast('Довідку завантажено'); });
  }

  /* «Пройти з прикладом»: власне питання вже в полі — лишається «Запитати», «Відкрити документ», «Перевірено» */
  Stage.action('prefill', function () {
    S.draft = EXAMPLE_Q; save();
    var q = $('#q'); q.value = EXAMPLE_Q; q.classList.add('o-prefilled');
    $('#send').focus();
  });

  render();
})();
