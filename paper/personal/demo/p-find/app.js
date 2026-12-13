/* p-find — «Знайти документ за секунди».
   Марина питає звичайними словами «Де договір з Петренками і перший акт?» → помічник знаходить f1 і f2 у теках
   (MARYNA.files), показує, де лежать, і відкидає схожі, але не ті → прев’ю → «Надіслати Вірі разом» →
   чернетка листа в тоні Марини з двома вкладеннями → «так» → ZIP: 2 PDF-заглушки + лист .eml.
   ШІ імітований: відповіді складено з даних MARYNA. */
(function () {
  'use strict';

  var M = window.MARYNA, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = M.fmt;
  var store = D.store('pp-p-find');

  var STEPS = ['Питання', 'Знайдено', 'Лист', 'Надіслано'];
  var SCREENS = ['ask', 'found', 'mail', 'sent'];
  var QUERY = 'Де договір з Петренками і перший акт?';
  var client = M.client('c1');
  var VIRA = { name: 'Віра Петренко', email: 'vira.petrenko@mail.demo' };
  var HITS = ['f1', 'f2'];
  var NOT_THESE = ['f5', 'f4'];

  /* зміст документів — для прев’ю і PDF-заглушок */
  var DOCS = {
    f1: {
      title: 'ДОГОВІР № 14/09-2026',
      sub: 'про надання послуг з дизайну інтер’єру · м. Київ, ' + F.dateNum('2026-09-02'),
      lines: [
        ['Виконавець', 'ФОП Коваль Марина'],
        ['Замовник', 'Петренко Олег і Петренко Віра'],
        ['Предмет', 'Дизайн-проєкт квартири 74 м², ЖК «Новопечерські Липки»'],
        ['Етап 1', 'Концепція — 29 400 грн'],
        ['Етап 2', 'Робоча документація — 49 000 грн'],
        ['Етап 3', 'Авторський нагляд — 19 600 грн'],
        ['Разом', F.money(client.budget) + ', без ПДВ']
      ]
    },
    f2: {
      title: 'АКТ № 1',
      sub: 'приймання-передачі наданих послуг · до договору № 14/09-2026 · ' + F.dateNum('2026-10-15'),
      lines: [
        ['Виконавець', 'ФОП Коваль Марина'],
        ['Замовник', 'Петренко Олег і Петренко Віра'],
        ['Послуга', 'Етап 1. Концепція дизайну інтер’єру'],
        ['Сума', '29 400 грн, без ПДВ'],
        ['Стан', 'Підписано обома сторонами, оплачено 16.10.2026']
      ]
    }
  };
  function draftBody() {
    return ['Віро, добрий день!', '',
      'Як домовлялися, надсилаю договір і перший акт для банку:',
      '— ' + M.file('f1').name + ' — договір від 02.09.2026, загальна вартість ' + F.money(client.budget).replace(/ /g, ' ') + ';',
      '— ' + M.file('f2').name + ' — акт № 1 за концепцію від 15.10.2026.', '',
      'Якщо банку знадобиться ще кошторис чи довідка, напишіть — підготую.', '',
      'Гарного дня, Марина'].join('\n');
  }
  var SUBJECT = 'Договір і акт № 1 для банку';

  /* ───────────── стан ───────────── */
  function fresh() { return { i: 0, q: '', found: false, open: 'f1', sentAt: '' }; }
  var S = Object.assign(fresh(), store.get() || {});
  function save() { store.set(S); }
  var screen = document.getElementById('screen');

  function typo(root) {
    if (!root || root.nodeType !== 1 || /^(TEXTAREA|INPUT|SELECT|SCRIPT|STYLE)$/.test(root.nodeName)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var t = n.nodeValue, u = t.replace(/(\d) (?=\d{3}(?!\d))/g, '$1 ').replace(/(\d) (грн|м²|с)\b/g, '$1 $2').replace(/№ (\d)/g, '№ $1');
      if (u !== t) n.nodeValue = u;
    }
  }
  if (window.MutationObserver) new MutationObserver(function (ms) {
    ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (x) { typo(x.nodeType === 3 ? x.parentNode : x); }); });
  }).observe(screen, { childList: true, subtree: true });

  function go(i) { S.i = i; save(); render(); window.scrollTo(0, 0); var h = screen.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }
  function render() {
    var name = SCREENS[S.i];
    screen.innerHTML = '<div id="pfSteps"></div><div id="pfView" class="pf-view pf-in"></div>';
    K.steps(document.getElementById('pfSteps'), STEPS, S.i);
    VIEWS[name](document.getElementById('pfView'));
    Stage.state(name);
  }

  function fileIc(type) { return '<span class="pf-ic pf-ic--' + (type === 'Акт' ? 'act' : type === 'Договір' ? 'doc' : 'other') + '" aria-hidden="true">PDF</span>'; }
  function hitCard(id) {
    var f = M.file(id), on = S.open === id;
    return '<article class="pf-hit o-card' + (on ? ' o-card--hi' : '') + '" data-hit="' + id + '">' + fileIc(f.type) +
      '<div class="pf-hit-main"><b class="pf-name">' + esc(f.name) + '</b>' +
      '<span class="pf-meta"><span class="o-badge">' + esc(f.type) + '</span> від ' + esc(F.dateNum(f.date)) + '</span>' +
      '<span class="pf-path">' + K.icon('doc') + esc(f.where) + '</span></div>' +
      '<button type="button" class="o-btn o-btn--ghost o-btn--sm" data-preview="' + id + '" aria-pressed="' + on + '">' + (on ? 'Відкрито' : 'Переглянути') + '</button></article>';
  }
  function paper(id) {
    var d = DOCS[id];
    return '<div class="pf-paper" aria-label="Перегляд: ' + esc(M.file(id).name) + '"><p class="pf-paper-mark">Демо-документ · вигадані дані</p>' +
      '<p class="pf-paper-t">' + esc(d.title) + '</p><p class="pf-paper-s">' + esc(d.sub) + '</p>' +
      '<dl class="pf-paper-l">' + d.lines.map(function (l) { return '<dt>' + esc(l[0]) + '</dt><dd>' + esc(l[1]) + '</dd>'; }).join('') + '</dl>' +
      '<div class="pf-paper-sign"><span>Виконавець ____</span><span>Замовник ____</span></div></div>';
  }

  var VIEWS = {
    ask: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Що знайти?</h1>' +
        '<p class="o-lead">Питайте звичайними словами — помічник шукає в пошті, на Google Диску й на Mac одночасно.</p>' +
        '<form class="pf-search o-card" data-form><label class="o-field"><span>Ваше питання</span>' +
        '<input class="o-input" id="pfQ" data-q autocomplete="off" placeholder="Напр.: кошторис для «Зерна»" value="' + esc(S.q) + '"></label>' +
        '<button type="submit" class="o-btn pf-next" data-find' + (S.q.trim() ? '' : ' disabled') + '>' + K.icon('spark') + ' Знайти</button></form>' +
        '<div class="pf-where"><span class="o-label">Де шукає</span><div class="o-chips">' +
        ['Пошта Gmail', 'Google Диск', 'Mac: Документи, Робочий стіл, Завантаження'].map(function (x) { return '<span class="o-chip">' + esc(x) + '</span>'; }).join('') + '</div></div>';
    },

    found: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Знайдено 2 документи</h1>' +
        '<div class="pf-chat"></div>' +
        '<div class="pf-res" hidden><div class="pf-hits">' + HITS.map(hitCard).join('') + '</div>' +
        '<div class="pf-prev" id="pfPrev" aria-live="polite">' + paper(S.open) + '</div></div>' +
        '<div class="o-actions pf-act" hidden><button type="button" class="o-btn o-btn--sun pf-next" data-send>' + K.icon('send') + ' Надіслати Вірі разом</button></div>';
      var chat = v.querySelector('.pf-chat');
      K.me(chat, S.q || QUERY);
      K.ask(chat, '<p>Обидва в теці <b>«' + esc(M.file('f1').where) + '»</b>: договір від 2 вересня і акт № 1 за концепцію від 15 жовтня.</p>' +
        '<p class="pf-not">Схожі, але не ті: ' + NOT_THESE.map(function (id) { var f = M.file(id); return '«' + esc(f.name) + '» (' + (f.client === 'c1' ? 'креслення, не документ' : 'інша клієнтка') + ')'; }).join(', ') + '.</p>',
        { think: S.found ? 0 : 1000, source: 'Пошук: Google Диск · Mac · пошта — 6 файлів переглянуто' }).then(function () {
        S.found = true; save();
        v.querySelector('.pf-res').hidden = false; v.querySelector('.pf-act').hidden = false;
      });
    },

    mail: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Чернетка листа Вірі</h1>' +
        '<div class="pf-chat"></div>' +
        '<article class="pf-mail o-card" hidden>' +
        '<div class="pf-mail-row"><span>Кому</span><b>' + esc(VIRA.name) + ' &lt;' + esc(VIRA.email) + '&gt;</b></div>' +
        '<div class="pf-mail-row"><span>Тема</span><b>' + esc(SUBJECT) + '</b></div>' +
        '<div class="pf-mail-body">' + esc(draftBody()).replace(/\n/g, '<br>') + '</div>' +
        '<div class="pf-att">' + HITS.map(function (id) { return '<span class="pf-att-i">' + fileIc(M.file(id).type) + esc(M.file(id).name) + '</span>'; }).join('') + '</div>' +
        '</article>' +
        '<div class="pf-confirm o-card" hidden><p><b>Надіслати лист Вірі Петренко з 2 вкладеннями?</b></p><p class="o-muted">Помічник не надсилає нічого без вашого «так».</p>' +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun pf-next" data-approve>' + K.icon('check') + ' Так, надіслати</button><button type="button" class="o-btn o-btn--ghost" data-go="1">Ще ні</button></div></div>';
      K.ask(v.querySelector('.pf-chat'), '<p>Лист складено у вашому тоні: коротко, на «ви», з підписом. Обидва файли — у вкладеннях.</p>',
        { think: 900, source: 'Ваш тон листів · листування з Петренками' }).then(function () {
        v.querySelector('.pf-mail').hidden = false; v.querySelector('.pf-confirm').hidden = false;
      });
    },

    sent: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Лист надіслано</h1>' +
        '<p class="pf-ok">' + K.icon('check') + ' Віра Петренко · «' + esc(SUBJECT) + '» · сьогодні о ' + esc(S.sentAt || '09:41') + '</p>' +
        '<p class="o-lead">Від питання до надісланого листа — менше хвилини. Файли залишилися там, де були; копія листа — у «Надісланих».</p>' +
        '<div class="pf-zip o-card"><p class="o-label">У ZIP-архіві</p><ul>' +
        HITS.map(function (id) { return '<li>' + fileIc(M.file(id).type) + esc(M.file(id).name) + '</li>'; }).join('') +
        '<li><span class="pf-ic pf-ic--eml" aria-hidden="true">EML</span>Лист_Вірі_Петренко.eml</li></ul><p class="o-demo-mark">Демо-документи · вигадані дані</p></div>' +
        '<div class="o-actions"><button type="button" class="o-btn o-btn--sun pf-next" data-zip>' + K.icon('download') + ' Завантажити файли (ZIP)</button></div>';
    }
  };

  /* ───────────── файли ───────────── */
  function wrap(ctx, text, x, y, maxW, lh) {
    var words = text.split(' '), line = '';
    words.forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = w; } else line = t;
    });
    if (line) { ctx.fillText(line, x, y); y += lh; }
    return y;
  }
  /* PDF-заглушка: сторінка малюється на canvas (кирилиця без вбудованих шрифтів) і кладеться в PDF зображенням */
  function pdf(id) {
    var d = DOCS[id], c = document.createElement('canvas'), W = 1240, H = 1754;
    c.width = W; c.height = H;
    var x = c.getContext('2d'), font = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#8a879c'; x.font = '22px ' + font; x.fillText('Демо-документ · вигадані дані', 120, 110);
    x.fillStyle = '#16202e'; x.font = 'bold 44px ' + font; x.fillText(d.title, 120, 210);
    x.fillStyle = '#4a5568'; x.font = '26px ' + font;
    var y = wrap(x, d.sub, 120, 262, W - 240, 36) + 40;
    d.lines.forEach(function (l) {
      x.fillStyle = '#8a879c'; x.font = '22px ' + font; x.fillText(l[0], 120, y);
      x.fillStyle = '#16202e'; x.font = '28px ' + font; y = wrap(x, l[1], 360, y, W - 480, 38) + 22;
    });
    x.fillStyle = '#e6e8ee';
    for (var i = 0; i < 9; i++) x.fillRect(120, y + 30 + i * 34, (i % 3 === 2 ? 640 : 1000), 12);
    x.strokeStyle = '#16202e'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(120, H - 300); x.lineTo(480, H - 300); x.moveTo(760, H - 300); x.lineTo(1120, H - 300); x.stroke();
    x.fillStyle = '#4a5568'; x.font = '22px ' + font; x.fillText('Виконавець', 120, H - 266); x.fillText('Замовник', 760, H - 266);
    x.fillStyle = '#8a879c'; x.font = '20px ' + font; x.fillText('Демо-документ · вигадані дані · ' + M.file(id).name, 120, H - 110);
    var doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
    doc.setProperties({ title: M.file(id).name + ' (демо)', subject: 'Демо-документ · вигадані дані' });
    doc.addImage(c.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 210, 297);
    return doc.output('arraybuffer');
  }
  function b64(buf) { var s = '', a = new Uint8Array(buf); for (var i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); }
  function b64u(str) { return b64(new TextEncoder().encode(str)); }
  function chunk(s) { return s.replace(/.{1,76}/g, '$&\r\n'); }
  function hdr(s) { return '=?UTF-8?B?' + b64u(s) + '?='; }
  function eml(pdfs) {
    var B = 'pp-find-boundary-7', L = [];
    L.push('From: ' + hdr(M.me.name) + ' <' + M.me.email + '>', 'To: ' + hdr(VIRA.name) + ' <' + VIRA.email + '>', 'Subject: ' + hdr(SUBJECT),
      'Date: Mon, 14 Dec 2026 ' + (S.sentAt || '09:41') + ':00 +0200', 'X-Demo: ' + hdr('Демо-документ · вигадані дані'), 'MIME-Version: 1.0',
      'Content-Type: multipart/mixed; boundary="' + B + '"', '', '--' + B, 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '',
      chunk(b64u('Демо-документ · вигадані дані\n\n' + draftBody() + '\n')));
    HITS.forEach(function (id, i) {
      L.push('--' + B, 'Content-Type: application/pdf; name="' + hdr(M.file(id).name) + '"', 'Content-Disposition: attachment; filename="' + hdr(M.file(id).name) + '"',
        'Content-Transfer-Encoding: base64', '', chunk(b64(pdfs[i])));
    });
    L.push('--' + B + '--', '');
    return L.join('\r\n');
  }
  function zipBlob() {
    var pdfs = HITS.map(pdf), z = new window.JSZip();
    HITS.forEach(function (id, i) { z.file(M.file(id).name.replace('.pdf', '_ДЕМО.pdf'), pdfs[i]); });
    z.file('Лист_Вірі_Петренко.eml', eml(pdfs));
    z.file('Прочитайте.txt', '﻿Демо-документи · вигадані дані.\r\nДоговір і акт — заглушки для демонстрації помічника Марини Коваль. Лист .eml відкривається поштовою програмою разом із вкладеннями.\r\n');
    return z.generateAsync({ type: 'blob' });
  }

  /* ───────────── події ───────────── */
  screen.addEventListener('input', function (e) {
    if (e.target.id === 'pfQ') { S.q = e.target.value; save(); var b = screen.querySelector('[data-find]'); if (b) b.disabled = !S.q.trim(); }
  });
  screen.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!S.q.trim()) return;
    S.found = false; go(1);
  });
  screen.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || t.disabled || t.type === 'submit') return;
    if (t.hasAttribute('data-go')) { go(+t.getAttribute('data-go')); return; }
    if (t.hasAttribute('data-preview')) {
      S.open = t.getAttribute('data-preview'); save();
      screen.querySelector('.pf-hits').innerHTML = HITS.map(hitCard).join('');
      var p = document.getElementById('pfPrev'); p.innerHTML = paper(S.open);
      p.firstChild.classList.add('pf-in');
      return;
    }
    if (t.hasAttribute('data-send')) { go(2); return; }
    if (t.hasAttribute('data-approve')) {
      S.sentAt = '09:41'; /* у демо «сьогодні» — понеділок, ранок */
      go(3); D.toast('Лист надіслано Вірі Петренко');
      return;
    }
    if (t.hasAttribute('data-zip')) {
      if (!window.JSZip || !window.jspdf) { D.toast('Не вдалося зібрати файли', { error: true }); return; }
      t.disabled = true;
      zipBlob().then(function (blob) {
        D.download(blob, 'Документи_Петренки_ДЕМО.zip');
        D.toast('Архів завантажено'); t.disabled = false;
      });
    }
  });

  /* «Пройти з прикладом»: питання вже написано */
  Stage.action('prefill', function () {
    S.q = QUERY; save(); render();
    D.toast('Питання підставлено — тисніть «Знайти»');
  });

  render();
})();
