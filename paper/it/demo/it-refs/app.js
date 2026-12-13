/* it-refs — «Добірка референсів».
   Софія бере ТЗ «Зимовий магазин 2.4» → помічник збирає 6 референсів з абстрактними SVG-плитками
   та нотатками «що взяти» → Софія відкидає 2 зайві, додає примітку команді → PNG мудборду (+ ZIP). */
(function () {
  'use strict';

  var L = window.LIKHTAR, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var esc = D.esc, F = L.fmt;
  var store = D.store('pp-it-refs');

  var STEPS = ['ТЗ', 'Добірка', 'Відбір', 'Мудборд'];
  var SCREENS = ['brief', 'gather', 'curate', 'board'];
  var DEADLINE = '2026-12-22';

  var REF_META = {
    r1: { link: 'ТЗ b1 · три набори й вигода', src: 'Бібліотека конкурентів · Merge/Match-3' },
    r2: { link: 'ТЗ b1 · зимова атмосфера', src: 'Бібліотека конкурентів · сезонні події' },
    r3: { link: 'ТЗ b1 · вікно після покупки', src: 'Бібліотека конкурентів · екрани нагород' },
    r4: { link: 'ТЗ b1 · таймер акції', src: 'Бібліотека конкурентів · промо-стрічки' },
    r5: { link: 'ТЗ b1 · три ціни поруч', src: 'Бібліотека конкурентів · магазини' },
    r6: { link: 'Архів 2025 · економія часу 2D', src: 'Внутрішній архів Ліхтар Games · 2025' }
  };

  var SCAN_STEPS = [
    { id: 's1', title: 'Розбір ТЗ «Зимовий магазин 2.4»', sub: '3 набори, таймер акції, вікно нагороди, iPhone/iPad' },
    { id: 's2', title: 'Пошук у бібліотеці конкурентів', sub: 'Зимові магазини, бейджі вигоди, промо-таймери' },
    { id: 's3', title: 'Перевірка внутрішнього архіву 2025', sub: 'Знайдено зимові іконки валют для повторного використання' },
    { id: 's4', title: 'Привʼязка до палітри Garden Merge', sub: 'Токени color/primary, color/accent, color/bg' }
  ];

  var TAG_LABELS = { 'поп-ап': 'вікно', 'асети': 'графіка' };
  function tagLabel(tag) { return TAG_LABELS[tag] || tag; }

  /* ───── абстрактні векторні SVG-плитки замість чужих скріншотів ───── */
  function refSvg(id) {
    if (id === 'r1') {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" role="img" aria-label="Схема трьох великих карток наборів із бейджем вигоди">' +
        '<rect width="320" height="200" fill="#eef4fb"/>' +
        '<rect x="16" y="16" width="288" height="22" rx="8" fill="#d7e6f7"/>' +
        '<rect x="96" y="22" width="128" height="10" rx="5" fill="#1f3a5f" opacity=".7"/>' +
        '<rect x="20" y="54" width="84" height="128" rx="12" fill="#fff" stroke="#c8d8ec" stroke-width="2"/>' +
        '<circle cx="62" cy="96" r="20" fill="#ffe6b0"/><rect x="34" y="144" width="56" height="22" rx="9" fill="#3FA34D"/>' +
        '<rect x="114" y="44" width="92" height="142" rx="14" fill="#fff8ec" stroke="#FFB627" stroke-width="3"/>' +
        '<rect x="132" y="34" width="56" height="20" rx="10" fill="#FFB627"/>' +
        '<text x="160" y="48" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" font-weight="800" fill="#3B2A1A">ВИГІДНО</text>' +
        '<circle cx="160" cy="96" r="24" fill="#ffd97d"/><rect x="128" y="146" width="64" height="24" rx="10" fill="#2B7A37"/>' +
        '<rect x="216" y="54" width="84" height="128" rx="12" fill="#fff" stroke="#c8d8ec" stroke-width="2"/>' +
        '<circle cx="258" cy="96" r="20" fill="#d3f0d8"/><rect x="230" y="144" width="56" height="22" rx="9" fill="#3FA34D"/>' +
        '</svg>';
    }
    if (id === 'r2') {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" role="img" aria-label="Схема рамки зі сніговою окантовкою й теплими акцентами">' +
        '<rect width="320" height="200" fill="#e6f0fa"/>' +
        '<rect x="26" y="30" width="268" height="144" rx="18" fill="#fff8ec" stroke="#8fb3d9" stroke-width="3"/>' +
        '<path d="M26 48 Q62 66 98 46 T174 48 T248 45 Q274 60 294 46 L294 34 Q294 24 282 24 L38 24 Q26 24 26 36 Z" fill="#ffffff" stroke="#b9d2eb" stroke-width="2"/>' +
        '<rect x="48" y="76" width="224" height="18" rx="9" fill="#dce7f2"/>' +
        '<rect x="48" y="76" width="142" height="18" rx="9" fill="#FFB627"/>' +
        '<circle cx="96" cy="85" r="13" fill="#fff" stroke="#f28c38" stroke-width="3"/>' +
        '<circle cx="186" cy="85" r="13" fill="#fff" stroke="#f28c38" stroke-width="3"/>' +
        '<rect x="48" y="114" width="96" height="40" rx="10" fill="#fdebdc"/><rect x="158" y="114" width="114" height="40" rx="10" fill="#e4eef8"/>' +
        '</svg>';
    }
    if (id === 'r3') {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" role="img" aria-label="Схема поп-апу нагороди зі світінням і однією кнопкою">' +
        '<rect width="320" height="200" fill="#22324a"/>' +
        '<rect x="64" y="18" width="192" height="164" rx="20" fill="#fff8ec"/>' +
        '<circle cx="160" cy="86" r="46" fill="#FFB627" opacity=".22"/>' +
        '<circle cx="160" cy="86" r="32" fill="#FFB627" opacity=".42"/>' +
        '<polygon points="160,54 179,72 172,102 148,102 141,72" fill="#3FA34D" stroke="#2B7A37" stroke-width="2.5"/>' +
        '<circle cx="132" cy="58" r="4" fill="#FFB627"/><circle cx="192" cy="64" r="5" fill="#FFB627"/><circle cx="196" cy="102" r="3.5" fill="#3FA34D"/>' +
        '<rect x="104" y="136" width="112" height="30" rx="14" fill="#2B7A37"/>' +
        '<text x="160" y="155" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="700" fill="#fff">Забрати</text>' +
        '</svg>';
    }
    if (id === 'r4') {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" role="img" aria-label="Схема таймера акції у стрічці над картками">' +
        '<rect width="320" height="200" fill="#f3f6fb"/>' +
        '<rect x="18" y="20" width="284" height="40" rx="12" fill="#1f3a5f"/>' +
        '<rect x="34" y="31" width="96" height="18" rx="6" fill="#ffffff" opacity=".2"/>' +
        '<rect x="192" y="28" width="96" height="24" rx="12" fill="#FFB627"/>' +
        '<text x="240" y="44" text-anchor="middle" font-family="ui-monospace,monospace" font-size="12" font-weight="800" fill="#3B2A1A">47:59:12</text>' +
        '<rect x="18" y="74" width="88" height="106" rx="12" fill="#fff" stroke="#d5dfec" stroke-width="2"/>' +
        '<rect x="116" y="74" width="88" height="106" rx="12" fill="#fff" stroke="#d5dfec" stroke-width="2"/>' +
        '<rect x="214" y="74" width="88" height="106" rx="12" fill="#fff" stroke="#d5dfec" stroke-width="2"/>' +
        '<rect x="32" y="146" width="60" height="20" rx="8" fill="#3FA34D"/>' +
        '<rect x="130" y="146" width="60" height="20" rx="8" fill="#3FA34D"/>' +
        '<rect x="228" y="146" width="60" height="20" rx="8" fill="#3FA34D"/>' +
        '</svg>';
    }
    if (id === 'r5') {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" role="img" aria-label="Схема трьох цін поруч із піднятою середньою карткою">' +
        '<rect width="320" height="200" fill="#fdf6ec"/>' +
        '<rect x="20" y="56" width="82" height="120" rx="12" fill="#fff" stroke="#e4d8c4" stroke-width="2"/>' +
        '<text x="61" y="158" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="800" fill="#3B2A1A">49 ₴</text>' +
        '<rect x="114" y="34" width="92" height="148" rx="14" fill="#fff" stroke="#3FA34D" stroke-width="3"/>' +
        '<rect x="122" y="24" width="76" height="20" rx="10" fill="#3FA34D"/>' +
        '<text x="160" y="38" text-anchor="middle" font-family="system-ui,sans-serif" font-size="9.5" font-weight="700" fill="#fff">НАЙВИГІДНІШИЙ</text>' +
        '<text x="160" y="160" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" font-weight="800" fill="#2B7A37">129 ₴</text>' +
        '<rect x="218" y="56" width="82" height="120" rx="12" fill="#fff" stroke="#e4d8c4" stroke-width="2"/>' +
        '<text x="259" y="158" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="800" fill="#3B2A1A">249 ₴</text>' +
        '<circle cx="61" cy="100" r="18" fill="#e8eef7"/><circle cx="160" cy="96" r="24" fill="#ffe7ad"/><circle cx="259" cy="100" r="18" fill="#d9f0dd"/>' +
        '</svg>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" role="img" aria-label="Зимові іконки валют із внутрішнього архіву 2025">' +
      '<rect width="320" height="200" fill="#f7f4ff"/>' +
      '<rect x="26" y="28" width="76" height="96" rx="14" fill="#fff" stroke="#dfd8f7" stroke-width="2"/>' +
      '<circle cx="64" cy="70" r="24" fill="#FFB627" stroke="#d98914" stroke-width="3"/><circle cx="64" cy="70" r="14" fill="#ffe49e"/>' +
      '<rect x="122" y="28" width="76" height="96" rx="14" fill="#fff" stroke="#dfd8f7" stroke-width="2"/>' +
      '<polygon points="160,44 182,66 160,96 138,66" fill="#3FA34D" stroke="#2B7A37" stroke-width="2.5"/>' +
      '<rect x="218" y="28" width="76" height="96" rx="14" fill="#fff" stroke="#dfd8f7" stroke-width="2"/>' +
      '<rect x="238" y="52" width="36" height="36" rx="8" fill="#5aa2e8"/><path d="M256 46v48M232 70h48" stroke="#fff" stroke-width="4"/>' +
      '<rect x="26" y="140" width="268" height="36" rx="10" fill="#fff" stroke="#dfd8f7" stroke-width="1.5"/>' +
      '<circle cx="52" cy="158" r="9" fill="#3FA34D"/><circle cx="76" cy="158" r="9" fill="#FFB627"/><circle cx="100" cy="158" r="9" fill="#FFF8EC" stroke="#ccc"/>' +
      '<text x="122" y="162" font-family="system-ui,sans-serif" font-size="11.5" font-weight="600" fill="#4a5568">Архів 2025 · вектор, готово до тонування</text>' +
      '</svg>';
  }

  /* ───── стан ───── */
  function fresh() {
    return { i: 0, built: false, dropped: {}, tag: 'all', note: '' };
  }
  var S = Object.assign(fresh(), store.get() || {});
  if (!S.dropped || typeof S.dropped !== 'object') S.dropped = {};
  function save() { store.set(S); }
  var screen = document.getElementById('screen');

  function keptRefs() { return L.refs.filter(function (r) { return !S.dropped[r.id]; }); }
  function go(i) { S.i = i; save(); render(); window.scrollTo(0, 0); var h = screen.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }

  function render() {
    var name = SCREENS[S.i] || 'brief';
    screen.innerHTML = '<div id="rfSteps"></div><div id="rfView" class="rf-view"></div>';
    K.steps(document.getElementById('rfSteps'), STEPS, S.i);
    VIEWS[name](document.getElementById('rfView'));
    Stage.state(name);
  }

  var VIEWS = {
    brief: function (v) {
      var days = F.daysFromToday(DEADLINE);
      var cols = L.tokens.color.slice(0, 5);
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Збираємо референси з ТЗ</h1>' +
        '<p class="o-lead">Помічник прочитає затверджене ТЗ на зимовий магазин і добере композиційні референси з бібліотеки та внутрішнього архіву.</p>' +
        '<div class="o-card rf-brief">' +
        '<div class="rf-meta">' +
        '<span class="o-badge o-badge--ai">' + K.icon('doc') + ' ТЗ b1 · ' + esc(L.brief.title) + '</span>' +
        '<span class="o-badge o-badge--warn">' + K.icon('clock') + ' дедлайн макетів ' + esc(F.date(DEADLINE)) + ' · через ' + days + ' ' + F.plural(days, 'день', 'дні', 'днів') + '</span>' +
        '</div>' +
        '<blockquote class="rf-brief-quote">«' + esc(L.brief.raw) + '»</blockquote>' +
        '<div class="rf-req-grid">' +
        '<div class="rf-req"><b>3 набори й вигода</b><span>Малий, середній, великий + акцент вигоди</span></div>' +
        '<div class="rf-req"><b>Таймер і вікно нагороди</b><span>Зворотний відлік акції та вікно нагороди</span></div>' +
        '<div class="rf-req"><b>Внутрішній архів</b><span>Перевірити зимову графіку 2025 року</span></div>' +
        '</div>' +
        '<div><p class="o-label" style="margin-bottom:8px">Палітра Garden Merge (токени)</p>' +
        '<div class="rf-swatches">' + cols.map(function (c) {
          return '<span class="rf-swatch"><i style="background:' + esc(c.hex) + '"></i><span>' + esc(c.name.replace('color/', '')) + '</span><code>' + esc(c.hex) + '</code></span>';
        }).join('') + '</div></div>' +
        '</div>' +
        '<div class="o-actions rf-actions-full"><button type="button" class="o-btn rf-next" data-go="1">' + K.icon('spark') + ' Зібрати референси</button></div>';
    },

    gather: function (v) {
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Добираємо референси під ТЗ</h1>' +
        '<p class="o-lead">Шукаємо релевантні композиції в бібліотеці жанру та перевіряємо внутрішній архів студії.</p>' +
        '<ul class="rf-scan">' + SCAN_STEPS.map(function (s) {
          return '<li data-scan="' + s.id + '" class="' + (S.built ? 'is-done' : '') + '"><span class="rf-scan-ic" aria-hidden="true">' + K.icon('check') + '</span>' +
            '<span class="rf-scan-main"><b>' + esc(s.title) + '</b><span>' + esc(s.sub) + '</span></span>' +
            '<span class="rf-scan-st">' + (S.built ? 'готово' : 'чекає') + '</span></li>';
        }).join('') + '</ul>' +
        '<div class="rf-chat" id="rfGatherChat"></div>' +
        '<div class="o-actions rf-actions-full"><button type="button" class="o-btn rf-next" data-go="2"' + (S.built ? '' : ' disabled') + '>Перейти до відбору (6) ' + K.icon('arrow') + '</button></div>';
      if (S.built) showGatherAi(v, 0);
      else animateGather(v);
    },

    curate: function (v) {
      var tags = ['all', 'магазин', 'сезон', 'поп-ап', 'таймер', 'асети'];
      var kept = keptRefs().length;
      var list = L.refs.filter(function (r) { return S.tag === 'all' || r.tag === S.tag; });
      v.innerHTML =
        '<div class="rf-head"><h1 class="o-h1" tabindex="-1">Відбір у мудборд</h1>' +
        '<span class="o-badge o-badge--ok" id="rfCount" aria-live="polite">у мудборді ' + kept + ' з ' + L.refs.length + '</span></div>' +
        '<p class="o-lead">Перегляньте нотатки «що взяти» й відкиньте зайве — у фінальний мудборд потраплять лише затверджені плитки.</p>' +
        '<div class="o-chips" role="group" aria-label="Фільтр за тегом">' + tags.map(function (tg) {
          var label = tg === 'all' ? 'Усі (' + L.refs.length + ')' : tagLabel(tg);
          return '<button type="button" class="o-chip" data-tag="' + esc(tg) + '" aria-pressed="' + (S.tag === tg) + '">' + esc(label) + '</button>';
        }).join('') + '</div>' +
        '<div class="rf-grid">' + list.map(renderTile).join('') + '</div>' +
        '<div class="o-card rf-note-card">' +
        '<label class="o-field"><span>Нотатка арт-лідки для команди (потрапить у мудборд)</span>' +
        '<input type="text" class="o-input" id="rfNote" maxlength="240" value="' + esc(S.note) + '" placeholder="Наприклад: легкі рамки без заметів, іконки валют з архіву 2025"></label>' +
        '<p class="rf-note-row">' + K.icon('user') + ' Отримують: Анна (UI/UX) та Максим (2D-художник)</p>' +
        '</div>' +
        '<div class="o-actions rf-actions-full"><button type="button" class="o-btn o-btn--sun rf-next" data-go="3"' + (kept === 0 ? ' disabled' : '') + '>' + K.icon('check') + ' Затвердити мудборд (' + kept + ')</button></div>';
    },

    board: function (v) {
      var kept = keptRefs();
      var cols = L.tokens.color.slice(0, 5);
      v.innerHTML =
        '<h1 class="o-h1" tabindex="-1">Мудборд готовий для команди</h1>' +
        '<p class="o-lead">Софія затвердила ' + kept.length + ' ' + F.plural(kept.length, 'референс', 'референси', 'референсів') + ' із палітрою Garden Merge та нотатками «що взяти».</p>' +
        '<div class="o-actions rf-actions-full">' +
        '<button type="button" class="o-btn o-btn--sun rf-next" data-export-png>' + K.icon('download') + ' Завантажити PNG мудборду</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-export-zip>' + K.icon('doc') + ' Завантажити ZIP (PNG + нотатки)</button>' +
        '<button type="button" class="o-btn o-btn--ghost" data-go="2">Повернутися до відбору</button>' +
        '</div>' +
        '<p id="rfExportStatus" class="rf-sub" role="status"></p>' +
        '<div class="rf-board" aria-label="Превʼю мудборду">' +
        '<div class="rf-board-top"><div><p class="o-demo-mark">Демо-документ · вигадані дані</p>' +
        '<h2 class="rf-board-t" data-sheet-title>Мудборд · Зимовий магазин 2.4 (Garden Merge)</h2>' +
        '<p class="rf-sub">Затвердила: Софія Гнатенко, арт-лідка · ' + esc(F.dateNum(L.today)) + '</p></div>' +
        '<div class="rf-swatches">' + cols.map(function (c) {
          return '<span class="rf-swatch"><i style="background:' + esc(c.hex) + '"></i><code>' + esc(c.hex) + '</code></span>';
        }).join('') + '</div></div>' +
        '<div class="rf-board-grid">' + kept.map(function (r) {
          return '<article class="rf-board-item"><div class="rf-svg-wrap">' + refSvg(r.id) + '<span class="rf-tile-tag">' + esc(r.tag) + '</span></div>' +
            '<div class="rf-board-cap"><b>' + esc(r.title) + '</b><span>Що взяти: ' + esc(r.note) + '</span></div></article>';
        }).join('') + '</div>' +
        (S.note ? '<div class="rf-board-note"><b>Примітка Софії:</b> ' + esc(S.note) + '</div>' : '') +
        '</div>';
    }
  };

  function renderTile(r) {
    var dropped = !!S.dropped[r.id];
    var m = REF_META[r.id] || { link: 'ТЗ b1', src: 'Бібліотека' };
    return '<article class="rf-tile' + (dropped ? ' is-drop' : '') + '" data-ref="' + esc(r.id) + '">' +
      '<div class="rf-svg-wrap">' + refSvg(r.id) +
      '<span class="rf-tile-tag">' + esc(tagLabel(r.tag)) + '</span>' +
      (dropped ? '<span class="rf-tile-drop-badge">Відкинуто</span>' : '') +
      '</div>' +
      '<div class="rf-tile-body">' +
      '<h2 class="rf-tile-t">' + esc(r.title) + '</h2>' +
      '<p class="rf-tile-take"><b>Що взяти:</b> ' + esc(r.note) + '</p>' +
      '<span class="rf-tile-src">' + esc(m.link) + '</span>' +
      '</div>' +
      '<div class="rf-tile-foot">' +
      '<button type="button" class="o-btn o-btn--sm o-btn--ghost rf-tile-act" data-toggle-ref="' + esc(r.id) + '">' +
      (dropped ? K.icon('plus') + ' Повернути в мудборд' : 'Відкинути') +
      '</button></div></article>';
  }

  function showGatherAi(v, thinkMs) {
    var box = v.querySelector('#rfGatherChat');
    if (!box) return;
    K.ask(box,
      '<p>Зібрав <b>6 референсів</b> під ТЗ «Зимовий магазин 2.4»: 2 варіанти розкладки магазину, таймер у верхній стрічці, вікно нагороди, рамку зі снігом та зимові іконки валют з нашого архіву 2025.</p>' +
      '<p>Замість перевантажених колажів кожна плитка містить схему композиції й нотатку «що взяти». Раджу лишити 3–4 найсильніші.</p>',
      { think: thinkMs, source: 'ТЗ b1 «Зимовий магазин 2.4» · бібліотека референсів · архів Ліхтар 2025' }
    ).then(function () {
      S.built = true; save();
      var b = v.querySelector('[data-go="2"]');
      if (b) { b.disabled = false; b.focus({ preventScroll: true }); }
    });
  }

  function animateGather(v) {
    var items = v.querySelectorAll('.rf-scan li'), k = 0;
    (function step() {
      if (SCREENS[S.i] !== 'gather' || !v.isConnected) return;
      if (k > 0) { items[k - 1].className = 'is-done'; items[k - 1].querySelector('.rf-scan-st').textContent = 'готово'; }
      if (k === items.length) { showGatherAi(v, 750); return; }
      items[k].className = 'is-work';
      items[k].querySelector('.rf-scan-st').innerHTML = '<span class="o-typing" aria-label="обробляється"><i></i><i></i><i></i></span>';
      k++;
      K.wait(360).then(step);
    })();
  }

  /* ───── генерація PNG мудборду на Canvas 2D (без зовнішньої мережі) ───── */
  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function loadSvgImg(svgStr) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error('Не вдалося намалювати плитку')); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
    });
  }

  function wrapText(ctx, text, x, y, maxW, lineH, maxLines) {
    var words = String(text || '').split(/\s+/), line = '', lines = 0;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, y); y += lineH; lines++;
        if (maxLines && lines >= maxLines) return y;
        line = words[i];
      } else line = test;
    }
    if (line) { ctx.fillText(line, x, y); y += lineH; }
    return y;
  }

  function buildMoodboardPng() {
    var kept = keptRefs();
    var cols = 2, rows = Math.max(1, Math.ceil(kept.length / 2));
    var W = 1440, pad = 48, gap = 28;
    var tileW = (W - pad * 2 - gap) / cols;
    var tileH = 370;
    var headerH = 156;
    var noteH = S.note ? 128 : 0;
    var footerH = 54;
    var H = headerH + rows * tileH + (rows - 1) * gap + noteH + footerH + pad;

    var canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f6f7fb';
    ctx.fillRect(0, 0, W, H);

    /* шапка */
    ctx.fillStyle = '#ffffff';
    drawRoundRect(ctx, pad, 28, W - pad * 2, 108, 18); ctx.fill();
    ctx.strokeStyle = '#dde3ee'; ctx.lineWidth = 2; ctx.stroke();

    ctx.fillStyle = '#6c778a'; ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillText('ДЕМО-ДОКУМЕНТ · ВИГАДАНІ ДАНІ · СТУДІЯ «ЛІХТАР GAMES»', pad + 24, 58);
    ctx.fillStyle = '#172233'; ctx.font = '700 28px system-ui, sans-serif';
    ctx.fillText('Мудборд · Зимовий магазин 2.4 (Garden Merge)', pad + 24, 94);
    ctx.fillStyle = '#4a5568'; ctx.font = '500 16px system-ui, sans-serif';
    ctx.fillText('Затвердила: Софія Гнатенко, арт-лідка · ' + F.dateNum(L.today) + ' · відібрано ' + kept.length + ' з ' + L.refs.length, pad + 24, 120);

    /* палітра справа в шапці */
    var swX = W - pad - 24;
    var palette = L.tokens.color.slice(0, 5);
    for (var p = palette.length - 1; p >= 0; p--) {
      swX -= 36;
      ctx.beginPath(); ctx.arc(swX + 14, 82, 14, 0, Math.PI * 2);
      ctx.fillStyle = palette[p].hex; ctx.fill();
      ctx.strokeStyle = 'rgba(23,34,51,.22)'; ctx.lineWidth = 1.5; ctx.stroke();
    }

    return Promise.all(kept.map(function (r) { return loadSvgImg(refSvg(r.id)); })).then(function (imgs) {
      kept.forEach(function (r, idx) {
        var col = idx % cols, row = Math.floor(idx / cols);
        var x = pad + col * (tileW + gap);
        var y = headerH + row * (tileH + gap);

        ctx.fillStyle = '#ffffff';
        drawRoundRect(ctx, x, y, tileW, tileH, 16); ctx.fill();
        ctx.strokeStyle = '#dde3ee'; ctx.lineWidth = 2; ctx.stroke();

        var tileImageH = 250;
        var imgW = tileImageH * 1.6;
        if (imgs[idx]) {
          ctx.save();
          drawRoundRect(ctx, x + 2, y + 2, tileW - 4, tileImageH, 14); ctx.clip();
          ctx.fillStyle = '#f1f5fa';
          ctx.fillRect(x, y, tileW, tileImageH + 2);
          ctx.drawImage(imgs[idx], x + (tileW - imgW) / 2, y + 2, imgW, tileImageH);
          ctx.restore();
        }
        ctx.fillStyle = '#1f3a5f';
        drawRoundRect(ctx, x + 16, y + 16, 86, 28, 14); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.font = '700 13px system-ui, sans-serif';
        ctx.fillText(tagLabel(r.tag).toUpperCase(), x + 28, y + 35);

        ctx.fillStyle = '#172233'; ctx.font = '700 20px system-ui, sans-serif';
        ctx.fillText(r.title, x + 20, y + tileImageH + 34);
        ctx.fillStyle = '#4a5568'; ctx.font = '500 17px system-ui, sans-serif';
        wrapText(ctx, 'Що взяти: ' + r.note, x + 20, y + tileImageH + 62, tileW - 40, 24, 2);
      });

      var curY = headerH + rows * tileH + (rows - 1) * gap + 20;
      if (S.note) {
        ctx.fillStyle = '#fff6e8';
        drawRoundRect(ctx, pad, curY, W - pad * 2, 105, 14); ctx.fill();
        ctx.strokeStyle = '#f28c38'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#1f3a5f'; ctx.font = '700 17px system-ui, sans-serif';
        ctx.fillText('Примітка Софії для команди:', pad + 20, curY + 28);
        ctx.fillStyle = '#172233'; ctx.font = '500 17px system-ui, sans-serif';
        wrapText(ctx, S.note.replace(/\S{85}/gu, '$&\u200B '), pad + 20, curY + 54, W - pad * 2 - 40, 22, 3);
        curY += 94;
      }

      ctx.fillStyle = '#6c778a'; ctx.font = '500 14px system-ui, sans-serif';
      ctx.fillText('Демо-документ · вигадані дані · Студія «Ліхтар Games» · Garden Merge 2.4', pad, H - 22);

      return new Promise(function (resolve) {
        canvas.toBlob(resolve, 'image/png');
      });
    });
  }

  function buildNotesText() {
    var kept = keptRefs();
    var lines = [
      'ДЕМО-ДОКУМЕНТ · ВИГАДАНІ ДАНІ',
      'Мудборд · Зимовий магазин 2.4 (Garden Merge)',
      'Студія «Ліхтар Games» · Затвердила: Софія Гнатенко · ' + F.dateNum(L.today),
      '',
      'Відібрані референси (' + kept.length + ' з ' + L.refs.length + '):'
    ];
    kept.forEach(function (r, idx) {
      var m = REF_META[r.id] || { link: '' };
      lines.push((idx + 1) + '. ' + r.title + ' [' + tagLabel(r.tag) + ']');
      lines.push('   Що взяти: ' + r.note);
      lines.push('   Привʼязка: ' + m.link);
    });
    if (S.note) {
      lines.push('', 'Примітка арт-лідки:', S.note);
    }
    lines.push('', 'Токени палітри:');
    L.tokens.color.forEach(function (c) { lines.push(' - ' + c.name + ': ' + c.hex); });
    return lines.join('\n');
  }

  async function downloadBoard(button) {
    button.disabled = true;
    var status = document.getElementById('rfExportStatus');
    try {
      var png = await buildMoodboardPng();
      if (!png) throw new Error('PNG');
      if (button.hasAttribute('data-export-zip')) {
        var zip = new window.JSZip();
        zip.file('moodboard_shop_winter_2_4_DEMO.png', png);
        zip.file('notes_shop_winter_2_4_DEMO.txt', buildNotesText());
        D.download(await zip.generateAsync({ type: 'blob' }), 'Мудборд_Зимовий_магазин_2_4_ДЕМО.zip');
        status.textContent = 'ZIP завантажено.';
      } else {
        D.download(png, 'Мудборд_Зимовий_магазин_2_4_ДЕМО.png');
        status.textContent = 'PNG завантажено.';
        status.setAttribute('data-export-ready', '');
      }
    } catch (error) {
      status.textContent = 'Не вдалося зібрати файл. Спробуйте ще раз.';
    } finally {
      button.disabled = false;
    }
  }

  /* ───── події ───── */
  screen.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn || btn.disabled) return;
    if (btn.hasAttribute('data-go')) { go(+btn.getAttribute('data-go')); return; }
    if (btn.hasAttribute('data-tag')) {
      S.tag = btn.getAttribute('data-tag'); save(); render(); return;
    }
    if (btn.hasAttribute('data-toggle-ref')) {
      var id = btn.getAttribute('data-toggle-ref');
      if (S.dropped[id]) delete S.dropped[id]; else S.dropped[id] = true;
      save();
      render();
      var refEl = screen.querySelector('[data-toggle-ref="' + id + '"]');
      if (refEl) refEl.focus({ preventScroll: true });
      return;
    }
    if (btn.hasAttribute('data-export-png') || btn.hasAttribute('data-export-zip')) downloadBoard(btn);
  });

  screen.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'rfNote') {
      S.note = e.target.value; save();
    }
  });

  render();
})();
