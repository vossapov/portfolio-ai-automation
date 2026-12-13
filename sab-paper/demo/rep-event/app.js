/* rep-event — «Захід за хвилину з телефона».
   Андрій після майстерні e1 (Фастів, 05.12) фіксує захід з телефона: захід → присутні → фото (перевірка згод
   за п. 6.3) → показники й нотатка → запис заходу + що піде у звіт донору. Результат — картка «Захід зафіксовано»
   і XLSX зі списком присутніх (додаток до звіту за п. 7.1). ШІ імітований: усе складено з OBRIY детерміновано. */
(function () {
  'use strict';

  var O = window.OBRIY, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = O.fmt;
  var store = D.store('obr-rep-event');

  var STEPS = ['Захід', 'Присутні', 'Фото', 'Підсумок', 'Готово'];
  var SCREENS = ['event', 'people', 'photos', 'summary', 'done'];
  var NOTE_SAMPLE = 'Усі учасники ввімкнули двофакторну перевірку на своїх телефонах. Дівчата з Фастова попросили продовження — про шахрайство в месенджерах.';
  var PHOTOS = [
    { cap: 'Вступ: як зламують акаунти', scene: 'talk' },
    { cap: 'Практика: двофакторна перевірка', scene: 'laptops' },
    { cap: 'Робота в парах', scene: 'pairs' },
    { cap: 'Перевіряємо надійність паролів', scene: 'close', who: 'p04', face: [28, 37, 21] },
    { cap: 'Квест «Фішинг чи ні?»', scene: 'board' },
    { cap: 'Спільне фото групи', scene: 'group' }
  ];

  var ev = byId(O.events, 'e1');
  var kids = O.participants;
  var newcomers = kids.filter(function (p) { return p.since >= '2026-11-01'; });
  var ind = { sessions: byId(O.grant.indicators, 'sessions'), teens: byId(O.grant.indicators, 'teens') };

  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function fresh() {
    return { i: 0, present: kids.map(function (p) { return p.id; }), photos: false, checked: false, ind: { sessions: true, teens: true }, note: '', approved: false };
  }
  var S = Object.assign(fresh(), store.get() || {});
  function save() { store.set(S); }

  var screen = document.getElementById('screen');

  /* Типографіка: нерозривні пробіли в сумах («3 740 грн»), у «35 → 36», «п. 4.2» і без розриву в діапазонах (22:00–06:00). */
  function typo(root) {
    if (!root || root.nodeType !== 1 || /^(TEXTAREA|INPUT|SELECT|SCRIPT|STYLE)$/.test(root.nodeName)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      if (n.parentNode && n.parentNode.nodeName === 'TEXTAREA') continue;
      var t = n.nodeValue, u = t
        .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0')
        .replace(/(\d) (грн|%|осіб|шт\.|р\.|дн\.|день|дні|днів)/g, '$1\u00a0$2')
        .replace(/(\d)\s?–\s?(\d)/g, '$1\u2060–\u2060$2')
        .replace(/(\d) → (\d)/g, '$1\u00a0→\u00a0$2')
        .replace(/(п\.|розд\.) (\d)/g, '$1\u00a0$2');
      if (u !== t) n.nodeValue = u;
    }
  }
  if (window.MutationObserver) new MutationObserver(function (ms) {
    ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (x) { typo(x.nodeType === 3 ? x.parentNode : x); }); });
  }).observe(screen, { childList: true, subtree: true });

  /* ───────────── ілюстративні «фото» (SVG-заглушки в кольорах бренду) ───────────── */
  var SKIN = ['#e8c4a0', '#d9a77f', '#f0d2b4', '#c99272'];
  var SHIRT = ['#1f3a5f', '#f28c38', '#2f7d6d', '#8a4fb8', '#5b6b7d', '#cfe3f2'];
  function person(x, y, s, k) {
    var head = '<circle cx="' + x + '" cy="' + (y - 20 * s) + '" r="' + (9 * s) + '" fill="' + SKIN[k % 4] + '"/>';
    var hair = '<path d="M' + (x - 9 * s) + ' ' + (y - 21 * s) + 'a' + 9 * s + ' ' + 9 * s + ' 0 0 1 ' + 18 * s + ' 0q-9 ' + (-5 * s) + ' -' + 18 * s + ' 0z" fill="#3a2a20" opacity=".85"/>';
    var body = '<path d="M' + (x - 15 * s) + ' ' + (y + 14 * s) + 'q0 -' + 22 * s + ' ' + 15 * s + ' -' + 22 * s + 'q' + 15 * s + ' 0 ' + 15 * s + ' ' + 22 * s + 'z" fill="' + SHIRT[k % 6] + '"/>';
    return body + head + hair;
  }
  function laptop(x, y) { return '<rect x="' + (x - 12) + '" y="' + (y - 14) + '" width="24" height="15" rx="2" fill="#172233"/><rect x="' + (x - 10) + '" y="' + (y - 12) + '" width="20" height="11" fill="#cfe3f2"/><rect x="' + (x - 15) + '" y="' + (y + 1) + '" width="30" height="3" rx="1" fill="#5b6b7d"/>'; }
  function photoSVG(ph, i) {
    var bg = i % 2 ? '#fff6e8' : '#e4eef8', g = '';
    var table = '<rect x="0" y="86" width="160" height="34" fill="#c9a37a"/><rect x="0" y="84" width="160" height="4" fill="#a8835c"/>';
    var win = '<rect x="112" y="14" width="34" height="30" rx="2" fill="#fff" opacity=".8"/><path d="M129 14v30M112 29h34" stroke="' + bg + '" stroke-width="2"/>';
    if (ph.scene === 'talk') g = win + '<rect x="18" y="16" width="62" height="40" rx="3" fill="#1f3a5f"/><path d="M28 44l12-12 10 8 14-16" stroke="#f28c38" stroke-width="3" fill="none"/>' + person(100, 82, 1.1, 1) + table + person(30, 110, .9, 2) + person(70, 112, .9, 3) + person(125, 110, .9, 4);
    if (ph.scene === 'laptops') g = win + person(40, 84, 1, 0) + person(85, 84, 1, 3) + person(130, 84, 1, 5) + table + laptop(40, 96) + laptop(85, 96) + laptop(130, 96);
    if (ph.scene === 'pairs') g = '<rect x="10" y="14" width="40" height="28" rx="2" fill="#f28c38" opacity=".25"/>' + person(55, 84, 1.1, 2) + person(85, 86, 1.05, 4) + table + laptop(70, 98);
    if (ph.scene === 'close') g = win + person(62, 92, 1.5, 1) + person(118, 96, 1.2, 0) + table + laptop(90, 104);
    if (ph.scene === 'board') g = '<rect x="20" y="12" width="120" height="50" rx="3" fill="#fff" stroke="#1f3a5f" stroke-width="2"/><rect x="30" y="22" width="44" height="30" rx="3" fill="#cfe3f2"/><rect x="86" y="22" width="44" height="30" rx="3" fill="#fdebdc"/><text x="52" y="42" font-size="11" text-anchor="middle" fill="#1f3a5f" font-family="sans-serif">так</text><text x="108" y="42" font-size="11" text-anchor="middle" fill="#a8541a" font-family="sans-serif">ні</text>' + person(30, 112, .9, 5) + person(62, 114, .9, 0) + person(96, 112, .9, 2) + person(130, 114, .9, 3);
    if (ph.scene === 'group') g = '<rect x="14" y="10" width="132" height="18" rx="3" fill="#1f3a5f"/><text x="80" y="23" font-size="10" text-anchor="middle" fill="#fff" font-family="sans-serif">Цифрова школа · Фастів</text>' +
      [20, 42, 64, 86, 108, 130].map(function (x, k) { return person(x + 5, 74, .85, k); }).join('') + [31, 53, 75, 97, 119].map(function (x, k) { return person(x + 5, 104, .9, k + 2); }).join('');
    return '<svg viewBox="0 0 160 120" role="img" aria-label="Ілюстрація: ' + esc(ph.cap) + '"><rect width="160" height="120" fill="' + bg + '"/>' + g + '</svg>';
  }

  /* ───────────── каркас телефона ───────────── */
  function shell() {
    screen.innerHTML =
      '<div class="ev-wrap">' +
      '<div class="o-phone ev-phone">' +
      '<div class="ev-status" aria-hidden="true"><span>14:05</span><span class="ev-status-r"><i></i><i></i><i></i></span></div>' +
      '<div class="ev-head"><div class="ev-head-who"><span class="o-avatar o-avatar--sm" style="background:#2f7d6d" aria-hidden="true">АТ</span><span><b>Андрій</b> · фіксація заходу</span></div><div id="evSteps"></div></div>' +
      '<div class="ev-body" id="evBody"></div>' +
      '<div class="ev-foot" id="evFoot"></div>' +
      '</div></div>';
  }

  function go(i) {
    S.i = Math.max(0, Math.min(SCREENS.length - 1, i));
    save();
    render();
    var body = document.getElementById('evBody');
    if (body) { body.scrollTop = 0; body.classList.remove('is-enter'); void body.offsetWidth; body.classList.add('is-enter'); }
    var h = screen.querySelector('.ev-q');
    if (h) h.focus({ preventScroll: true });
  }

  function render() {
    if (!document.getElementById('evBody')) shell();
    K.steps(document.getElementById('evSteps'), STEPS, S.i);
    var name = SCREENS[S.i];
    VIEWS[name]();
    Stage.state(name);
  }

  function foot(html) { document.getElementById('evFoot').innerHTML = html; }
  function body(html) { document.getElementById('evBody').innerHTML = html; }
  function backBtn() { return '<button type="button" class="o-btn o-btn--ghost ev-back" data-go="-1" aria-label="Назад">' + K.icon('back') + '</button>'; }

  /* фото, на яких є учасник без згоди (лише якщо він був присутній) */
  function blurred() { return PHOTOS.filter(function (p) { return p.who && S.present.indexOf(p.who) > -1; }); }
  function markBlur() {
    PHOTOS.forEach(function (p, i) {
      if (!p.who || S.present.indexOf(p.who) < 0) return;
      var fig = screen.querySelector('[data-ph="' + i + '"]');
      if (!fig || fig.classList.contains('is-flag')) return;
      fig.classList.add('is-flag');
      fig.querySelector('.ev-ph-img').insertAdjacentHTML('beforeend', '<span class="ev-blur" style="left:' + p.face[0] + '%;top:' + p.face[1] + '%;width:' + p.face[2] + '%" aria-hidden="true"></span>');
      fig.insertAdjacentHTML('beforeend', '<span class="ev-photo-flag" title="Обличчя розмито">' + K.icon('alert') + 'розмито</span>');
      fig.querySelector('figcaption').insertAdjacentHTML('beforeend', '<span class="ev-photo-note">обличчя розмито · немає згоди</span>');
    });
  }
  function enableNext(ms) {
    K.wait(ms).then(function () { var b = screen.querySelector('.ev-next[data-go="1"]'); if (b && SCREENS[S.i] === 'photos') b.disabled = false; });
  }
  function consentText() {
    var bl = blurred(), clean = PHOTOS.length - bl.length;
    var noConsent = kids.filter(function (p) { return !p.consent && S.present.indexOf(p.id) > -1; });
    var onPhoto = bl.map(function (p) { return p.who; });
    var notInFrame = noConsent.filter(function (p) { return onPhoto.indexOf(p.id) < 0; });
    var html = '<p><b>Перевірила згоди на фото.</b></p>';
    bl.forEach(function (p) {
      html += '<p>На фото «' + esc(p.cap) + '» — ' + esc(byId(kids, p.who).name) + ', згоди батьків немає. Обличчя розмито — у звіт і соцмережі фото піде вже так.</p>';
    });
    html += '<p>' + (bl.length ? 'Решта ' + clean + ' ' + F.plural(clean, 'фото', 'фото', 'фото') : 'Усі ' + PHOTOS.length + ' фото') + ' — лише учасники зі згодою.</p>';
    notInFrame.forEach(function (p) { html += '<p>' + esc(p.name) + ' без згоди, але ' + (p.gender === 'f' ? 'її' : 'його') + ' немає на жодному фото.</p>'; });
    return html;
  }

  var VIEWS = {
    /* ── 1. який захід ── */
    event: function () {
      var others = O.events.filter(function (e) { return e.status === 'done' && e.reported && e.program === 'school'; });
      body(
        '<h1 class="ev-q" tabindex="-1">Який захід фіксуємо?</h1>' +
        '<p class="ev-hint">Підставили ваш останній проведений захід, який ще не зафіксовано.</p>' +
        '<div class="ev-pick o-prefilled">' +
        '<span class="ev-pick-dot" aria-hidden="true">' + K.icon('check') + '</span>' +
        '<span class="ev-pick-main"><b>' + esc(ev.title) + '</b><span>' + esc(F.dateLong(ev.date)) + '</span><span>' + esc(ev.place) + '</span></span>' +
        '</div>' +
        '<div class="ev-meta"><span class="o-badge">' + K.icon('user') + ' ' + ev.participants + ' зареєстровано</span><span class="o-badge o-badge--warn">не зафіксовано · ' + Math.abs(F.daysFromToday(ev.date)) + ' дн. тому</span></div>' +
        '<p class="ev-small">Інші заходи «Цифрової школи» вже у звіті: ' + others.map(function (e) { return esc(F.date(e.date)); }).join(', ') + '.</p>'
      );
      foot('<button type="button" class="o-btn ev-next" data-primary data-go="1">Так, цей захід ' + K.icon('arrow') + '</button>');
    },

    /* ── 2. присутні ── */
    people: function () {
      var n = S.present.length, girls = kids.filter(function (p) { return p.gender === 'f' && S.present.indexOf(p.id) > -1; }).length;
      body(
        '<h1 class="ev-q" tabindex="-1">Хто був присутній?</h1>' +
        '<p class="ev-hint">Відмічено всіх зареєстрованих. Торкніться тих, кого не було.</p>' +
        '<div class="ev-count" aria-live="polite"><b>' + n + '</b> з ' + kids.length + ' присутні · дівчат ' + girls + '</div>' +
        '<div class="ev-quick"><button type="button" class="o-chip" data-all="1">Усі</button><button type="button" class="o-chip" data-all="0">Нікого</button></div>' +
        '<ul class="ev-people">' + kids.map(function (p) {
          var on = S.present.indexOf(p.id) > -1;
          return '<li><button type="button" class="ev-person' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" data-kid="' + p.id + '">' +
            '<span class="ev-tick" aria-hidden="true">' + K.icon('check') + '</span><span class="ev-person-name">' + esc(p.name) + '</span><span class="ev-person-sub">' + p.age + ' р. · ' + esc(p.community) + '</span></button></li>';
        }).join('') + '</ul>'
      );
      foot(backBtn() + '<button type="button" class="o-btn ev-next" data-primary data-go="1"' + (n ? '' : ' disabled') + '>Далі ' + K.icon('arrow') + '</button>');
    },

    /* ── 3. фото й згоди ── */
    photos: function () {
      if (!S.photos) {
        body(
          '<h1 class="ev-q" tabindex="-1">Додайте фото із заходу</h1>' +
          '<p class="ev-hint">Система сама перевірить, чи є згода батьків на кожну дитину в кадрі.</p>' +
          '<button type="button" class="ev-drop" data-add-photos>' + K.icon('camera') + '<b>Додати фото</b><span>з галереї або камери</span></button>'
        );
        foot(backBtn() + '<button type="button" class="o-btn ev-next" data-primary data-add-photos>' + K.icon('camera') + ' Додати фото</button>');
        return;
      }
      body(
        '<h1 class="ev-q" tabindex="-1">Фото й згоди</h1>' +
        '<div class="ev-grid">' + PHOTOS.map(function (p, i) {
          return '<figure class="ev-photo" data-ph="' + i + '"><span class="ev-ph-img">' + photoSVG(p, i) + '</span><figcaption>' + esc(p.cap) + '</figcaption></figure>';
        }).join('') + '</div>' +
        '<div class="ev-chat" id="evChat"></div>'
      );
      foot(backBtn() + '<button type="button" class="o-btn ev-next" data-primary data-go="1" disabled>' + K.icon('check') + ' Перевірено</button>');
      var chat = document.getElementById('evChat');
      var src = 'Грантова угода, п. 6.3 · згоди батьків у картках учасників';
      if (S.checked) { markBlur(); K.ask(chat, consentText(), { think: 0, source: src }); enableNext(0); return; }
      K.ask(chat, consentText(), { think: 1200, source: src }).then(function () {
        if (SCREENS[S.i] !== 'photos') return;
        markBlur();                       /* спершу видно розмиття, потім — «Перевірено» */
        S.checked = true; save();
        enableNext(700);
      });
    },

    /* ── 4. показники й нотатка ── */
    summary: function () {
      var addTeens = newcomers.filter(function (p) { return S.present.indexOf(p.id) > -1; }).length;
      body(
        '<h1 class="ev-q" tabindex="-1">Що зарахувати і що вдалося?</h1>' +
        toggle('sessions', 'Зарахувати до «' + ind.sessions.name + '»', ind.sessions.done + ' → ' + (ind.sessions.done + 1)) +
        toggle('teens', 'Нових учасників — до «' + ind.teens.name + '»', addTeens ? ind.teens.done + ' → ' + (ind.teens.done + addTeens) + ' (вперше: ' + newcomers.map(function (p) { return esc(p.name.split(' ')[0]); }).join(', ') + ')' : 'нових учасників немає') +
        '<label class="o-field ev-note"><span>Що вдалося? Одне-два речення</span>' +
        '<textarea class="o-textarea' + (S.note ? ' o-prefilled' : '') + '" id="evNote" rows="4" placeholder="Наприклад: що навчилися, що попросили учасники">' + esc(S.note) + '</textarea></label>' +
        '<button type="button" class="o-btn o-btn--ghost o-btn--sm ev-voice" data-voice><span class="ev-mic" aria-hidden="true"></span>Надиктувати</button>'
      );
      foot(backBtn() + '<button type="button" class="o-btn ev-next" data-primary data-save>Зафіксувати захід</button>');
    },

    /* ── 5. запис заходу ── */
    done: function () {
      var n = S.present.length, girls = kids.filter(function (p) { return p.gender === 'f' && S.present.indexOf(p.id) > -1; }).length;
      var addTeens = S.ind.teens ? newcomers.filter(function (p) { return S.present.indexOf(p.id) > -1; }).length : 0;
      var para = 'Майстерня з кібербезпеки, ' + F.date(ev.date) + ', ' + ev.place + ': ' + n + ' ' + F.plural(n, 'учасник', 'учасники', 'учасників') + ' 13–17 років, з них ' + girls + ' ' + F.plural(girls, 'дівчина', 'дівчини', 'дівчат') + '. ' + (S.note || NOTE_SAMPLE);
      body(
        '<div class="ev-done-head"><span class="ev-done-ic" aria-hidden="true">' + K.icon('check') + '</span><div><h1 class="ev-q" tabindex="-1">Захід зафіксовано</h1><p class="ev-hint">' + esc(ev.title) + ' · ' + esc(F.dateNum(ev.date)) + '</p></div></div>' +
        '<div class="ev-stats">' +
        '<div><b>' + n + '</b><span>присутні</span></div><div><b>' + girls + '</b><span>дівчат</span></div><div><b>' + PHOTOS.length + '</b><span>фото' + (blurred().length ? ', ' + blurred().length + ' з розмиттям' : '') + '</span></div>' +
        '</div>' +
        '<h2 class="ev-sub">Що потрапить у звіт донору</h2>' +
        '<ul class="ev-report">' +
        '<li><span class="o-label">Розділ «Проведені заходи»</span><div class="ev-chat" id="evPara"></div></li>' +
        '<li><span class="o-label">Розділ «Показники»</span>' +
        (S.ind.sessions ? '<p>' + esc(ind.sessions.name) + ': <b>' + ind.sessions.done + ' → ' + (ind.sessions.done + 1) + '</b></p>' : '') +
        (addTeens ? '<p>' + esc(ind.teens.name) + ': <b>' + ind.teens.done + ' → ' + (ind.teens.done + addTeens) + '</b></p>' : '') +
        (!S.ind.sessions && !addTeens ? '<p class="ev-small">Показники не змінюються.</p>' : '') + '</li>' +
        '<li><span class="o-label">Додатки</span><p>Список присутніх (' + n + '), ' + PHOTOS.length + ' фото' + (blurred().length ? ' — обличчя дітей без згоди розмито (' + blurred().map(function (p) { return esc(byId(kids, p.who).name); }).join(', ') + ').' : '.') + '</p></li>' +
        '</ul>' +
        '<div id="evApproved"></div>'
      );
      if (S.approved) {
        K.ask(document.getElementById('evPara'), '<p>' + esc(para) + '</p>', { think: 0, source: 'Ваша нотатка · список присутніх · грантова угода, п. 7.1' });
        approvedView();
      } else {
        foot(backBtn() + '<button type="button" class="o-btn ev-next" data-primary data-approve disabled>' + K.icon('check') + ' Затвердити запис</button>');
        K.ask(document.getElementById('evPara'), '<p>' + esc(para) + '</p>', { think: 1100, source: 'Ваша нотатка · список присутніх · грантова угода, п. 7.1' }).then(function () {
          var b = screen.querySelector('[data-approve]'); if (b) b.disabled = false;
        });
      }
    }
  };

  function toggle(key, label, sub) {
    var on = !!S.ind[key];
    return '<button type="button" class="ev-switch" role="switch" aria-checked="' + on + '" data-ind="' + key + '">' +
      '<span class="ev-switch-txt"><b>' + esc(label) + '</b><span>' + sub + '</span></span><span class="ev-switch-ui" aria-hidden="true"><i></i></span></button>';
  }

  function approvedView() {
    document.getElementById('evApproved').innerHTML = '<p class="ev-ok" role="status">' + K.icon('check') + ' Затверджено Андрієм · ' + esc(F.dateNum(O.today)) + '. Ірина побачить захід у чернетці звіту.</p>';
    var ok = screen.querySelector('.ev-ok');
    if (ok) try { ok.scrollIntoView({ block: 'nearest', behavior: K.reduced ? 'auto' : 'smooth' }); } catch (e) { /* old browser */ }
    foot('<button type="button" class="o-btn o-btn--sun ev-next" data-primary data-xlsx>' + K.icon('download') + ' Список присутніх (XLSX)</button>');
  }

  /* ───────────── XLSX: список присутніх (додаток до звіту) ───────────── */
  function xlsx() {
    var X = window.XLSX;
    if (!X) { D.toast('Не вдалося зібрати файл', { error: true }); return; }
    var rows = [
      ['Демо-документ · вигадані дані'],
      [O.org.name + ' · ' + O.grant.id + ' · список присутніх'],
      ['Захід', ev.title], ['Дата', F.dateNum(ev.date)], ['Місце', ev.place], ['Відповідальний', O.person(ev.lead).name], [],
      ['Учасник', 'Вік', 'Громада', 'Згода батьків на фото', 'Присутність']
    ];
    kids.forEach(function (p) {
      var on = S.present.indexOf(p.id) > -1;
      rows.push([p.name, p.age, p.community, p.consent ? 'так' : 'ні — розмивати обличчя', on ? 'присутній(-я)' : 'відсутній(-я)']);
    });
    rows.push([], ['Присутні разом', S.present.length]);
    var ws = X.utils.aoa_to_sheet(rows);
    ws['!cols'] = [{ wch: 26 }, { wch: 8 }, { wch: 16 }, { wch: 26 }, { wch: 16 }];
    var wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws, 'Присутні');
    var out = X.write(wb, { bookType: 'xlsx', type: 'array' });
    D.download(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Присутні_Фастів_05-12_ДЕМО.xlsx');
    D.toast('Файл завантажено');
  }

  /* ───────────── події ───────────── */
  screen.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-go')) { go(S.i + (+t.getAttribute('data-go'))); return; }
    if (t.hasAttribute('data-kid')) {
      var id = t.getAttribute('data-kid'), k = S.present.indexOf(id);
      if (k > -1) S.present.splice(k, 1); else S.present.push(id);
      save(); VIEWS.people();
      var again = screen.querySelector('[data-kid="' + id + '"]'); if (again) again.focus();
      return;
    }
    if (t.hasAttribute('data-all')) {
      S.present = t.getAttribute('data-all') === '1' ? kids.map(function (p) { return p.id; }) : [];
      save(); VIEWS.people(); return;
    }
    if (t.hasAttribute('data-add-photos')) { addPhotos(); return; }
    if (t.hasAttribute('data-ind')) {
      var key = t.getAttribute('data-ind');
      S.ind[key] = !S.ind[key]; save();
      t.setAttribute('aria-checked', String(S.ind[key]));
      return;
    }
    if (t.hasAttribute('data-voice')) { voice(t); return; }
    if (t.hasAttribute('data-save')) { readNote(); go(S.i + 1); return; }
    if (t.hasAttribute('data-approve')) { S.approved = true; save(); approvedView(); return; }
    if (t.hasAttribute('data-xlsx')) { xlsx(); return; }
  });
  screen.addEventListener('input', function (e) {
    if (e.target.id === 'evNote') { S.note = e.target.value; e.target.classList.remove('o-prefilled'); save(); }
  });

  function readNote() { var n = document.getElementById('evNote'); if (n) S.note = n.value.trim(); save(); }

  function addPhotos() {
    var drop = screen.querySelector('.ev-drop');
    if (drop) { drop.disabled = true; drop.innerHTML = '<span class="o-typing" aria-label="Завантаження"><i></i><i></i><i></i></span><b>Завантажуємо 6 фото…</b>'; }
    K.wait(700).then(function () { S.photos = true; save(); VIEWS.photos(); });
  }

  function voice(btn) {
    var ta = document.getElementById('evNote');
    btn.disabled = true;
    btn.classList.add('is-rec');
    btn.lastChild.textContent = 'Слухаю…';
    K.wait(1300).then(function () {
      S.note = NOTE_SAMPLE; save();
      if (ta) { ta.value = NOTE_SAMPLE; ta.classList.add('o-prefilled'); }
      btn.disabled = false; btn.classList.remove('is-rec'); btn.lastChild.textContent = 'Надиктувати ще раз';
    });
  }

  /* «Пройти з прикладом»: усе заповнено, лишається тиснути «Далі» */
  Stage.action('prefill', function () {
    S.present = kids.map(function (p) { return p.id; });
    S.photos = true;
    S.ind = { sessions: true, teens: true };
    S.note = NOTE_SAMPLE;
    save();
    render();
    D.toast('Заповнено прикладом — тисніть «Далі»');
  });

  render();
})();
