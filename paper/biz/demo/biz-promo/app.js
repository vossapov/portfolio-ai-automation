/* biz-promo — «Акція з одного опису».
   Катерина пише акцію одним реченням → помічник знаходить KT-10231, дати, канали, правило колерування →
   набір макетів у стилі «Каштана» (пост 1:1, сторіз 9:16, А4 для залу) → правка словами («зроби ціну більшою») →
   затвердити → справжній ZIP з 3 PNG-макетами та текстом допису. ШІ імітований з даних window.LUX. */
(function () {
  'use strict';

  var L = window.LUX, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var store = D.store('pp-biz-promo');
  var esc = D.esc, F = L.fmt;
  var screenEl = document.getElementById('screen');

  var C = L.promoCampaign;
  var PROD = L.product(C.skus[0]);
  var TINT = L.rule('tint');
  var BRAND = L.brand;
  var KAT = L.person('kateryna');
  var SAVE_UAH = PROD.price - PROD.promo;
  var SAVE_PCT = Math.round((SAVE_UAH / PROD.price) * 100);
  var DATES_TXT = F.date(C.dates[0]) + ' – ' + F.date(C.dates[1]);
  var DEMO_MARK = 'Демо-документ · вигадані дані';

  var STEPS = ['Опис', 'Перевірка', 'Макети', 'Готово'];
  var SCREENS = ['idea', 'check', 'kit', 'done'];

  function fresh() {
    return {
      screen: 'idea',
      idea: '',
      parsed: false,
      built: false,
      channels: C.channels.slice(),
      tab: 'post',
      bigPrice: false,
      showAddr: false,
      shortCopy: false,
      cmdLog: []
    };
  }
  var S = Object.assign(fresh(), store.get() || {});
  if (SCREENS.indexOf(S.screen) < 0) S.screen = 'idea';
  function save() { store.set(S); }

  function composePost() {
    var head = 'Фарба «' + PROD.brand + '» 10 л за ' + F.money(PROD.promo) + ' замість ' + F.money(PROD.price) + ' — вигода ' + F.money(SAVE_UAH) + ' та безкоштовне колерування.';
    if (S.shortCopy) {
      return [
        head,
        '',
        'Акція «' + C.title + '» діє ' + DATES_TXT + ' у будмаркеті «Каштан» (' + L.org.address + '). Підберемо потрібний відтінок за 15 хвилин.',
        '',
        BRAND.hashtags.join(' ')
      ].join('\n');
    }
    return [
      head,
      '',
      'З ' + F.date(C.dates[0]) + ' по ' + F.date(C.dates[1]) + ' у будмаркеті «Каштан» триває «' + C.title + '». Інтер’єрна біла матова фарба 10 л — зі знижкою ' + SAVE_PCT + ' %.',
      'Підберемо ваш відтінок безкоштовно за 15 хвилин (діє при купівлі від 2,5 л).',
      '',
      'Чекаємо вас щодня ' + L.org.hours + ': ' + L.org.city + ', ' + L.org.address + ' (відділ «Фарби й декор», ряд A-' + PROD.row + ').',
      '',
      BRAND.hashtags.join(' ')
    ].join('\n');
  }

  /* ілюстрація відра фарби (SVG для прев’ю) */
  function paintCanSVG() {
    return '<svg class="bp-art-can" viewBox="0 0 80 80" aria-hidden="true">' +
      '<ellipse cx="40" cy="68" rx="25" ry="6" fill="rgba(29,29,31,.14)"/>' +
      '<path d="M18 22h44l-3 42c-.2 3-8.5 5-19 5s-18.8-2-19-5z" fill="#fff" stroke="#1d1d1f" stroke-width="2.2"/>' +
      '<rect x="20" y="34" width="40" height="19" rx="2" fill="#c8102e"/>' +
      '<text x="40" y="47" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="11" fill="#fff">10 Л</text>' +
      '<ellipse cx="40" cy="22" rx="22" ry="5.5" fill="#ffb400" stroke="#1d1d1f" stroke-width="2.2"/>' +
      '<path d="M22 20c0-10 36-10 36 0" fill="none" stroke="#1d1d1f" stroke-width="2" stroke-linecap="round"/>' +
    '</svg>';
  }

  /* HTML-прев’ю макета для post / story / a4 */
  function artHTML(kind) {
    var footAddr = S.showAddr ? L.org.city + ', ' + L.org.address + ' · ' + L.org.hours : L.org.address + ' · ' + L.org.hours;
    var bonusTxt = kind === 'a4'
      ? 'Безкоштовне колерування за 15 хв · ряд A-' + PROD.row + ', полиця ' + PROD.shelf
      : 'Безкоштовне колерування за 15 хвилин';
    return '<div id="bpArt" class="bp-art bp-art--' + kind + (S.bigPrice ? ' is-big-price' : '') + '">' +
      '<div class="bp-art-top">' +
        '<span class="bp-art-brand"><span class="bp-art-logo">К</span><span>КАШТАН · БУДМАРКЕТ</span></span>' +
        '<span class="bp-art-dates">' + esc(DATES_TXT) + '</span>' +
      '</div>' +
      '<div class="bp-art-body">' +
        '<span class="bp-art-kicker">' + esc(C.title) + ' · −' + SAVE_PCT + ' %</span>' +
        '<div><div class="bp-art-title">Фарба інтер’єрна біла матова 10 л</div><div class="bp-art-prod">' + esc(PROD.brand) + ' · арт. ' + esc(PROD.sku) + '</div></div>' +
        '<div class="bp-art-visual">' +
          '<div class="bp-art-price">' +
            '<span class="bp-art-price-old">' + esc(F.money(PROD.price)) + '</span>' +
            '<span class="bp-art-price-new">' + esc(F.money(PROD.promo)) + '</span>' +
            '<span class="bp-art-price-save">Вигода ' + esc(F.money(SAVE_UAH)) + '</span>' +
          '</div>' +
          paintCanSVG() +
        '</div>' +
        '<div class="bp-art-bonus"><span class="bp-art-bonus-dot" aria-hidden="true"></span><span>' + esc(bonusTxt) + '</span></div>' +
      '</div>' +
      '<div class="bp-art-foot"><span>' + esc(footAddr) + '</span><span class="bp-art-demo">' + DEMO_MARK + '</span></div>' +
    '</div>';
  }

  function brandChecksHTML() {
    var items = [
      'Ціна ' + F.money(PROD.promo) + ' і вигода ' + F.money(SAVE_UAH) + ' — у першому рядку допису',
      'Фірмові кольори «Каштана» (#c8102e, #ffb400, #1d1d1f), без капслоку',
      'Безкоштовне колерування підтверджено (' + TINT.doc + ': від 2,5 л)',
      S.bigPrice ? 'Цінник збільшено за правкою Катерини на всіх 3 форматах' : 'Усі три формати (1:1, 9:16, A4) синхронізовано з артикулом ' + PROD.sku
    ];
    return items.map(function (t) { return '<li>' + K.icon('check') + '<span>' + esc(t) + '</span></li>'; }).join('');
  }

  /* ───── екрани ───── */
  function render() {
    var idx = SCREENS.indexOf(S.screen);
    screenEl.innerHTML = '<div id="bpSteps"></div><div id="bpView" class="bp-view"></div>';
    K.steps(document.getElementById('bpSteps'), STEPS, idx);
    VIEWS[S.screen](document.getElementById('bpView'));
    Stage.state(S.screen);
  }

  var VIEWS = {
    idea: function (v) {
      v.innerHTML =
        '<div class="bp-head"><h1 class="o-h1" tabindex="-1">Опишіть акцію одним реченням</h1>' +
        '<p class="o-lead">Помічник знайде товар у каталозі, перевірить залишок і правила, а потім збере всі макети у стилі «Каштана».</p></div>' +
        '<div class="o-card bp-idea-card">' +
          '<label class="o-field"><span>Що пропонуємо клієнтам?</span>' +
            '<textarea class="o-textarea bp-idea-ta' + (S.idea ? '' : ' o-prefilled') + '" id="bpIdea" placeholder="Наприклад: Фарба біла матова 10 л за 999 замість 1249 і безкоштовне колерування">' + esc(S.idea) + '</textarea>' +
          '</label>' +
          '<div class="o-chips" aria-label="Швидкий приклад">' +
            '<button type="button" class="o-chip" data-preset>' + esc(C.title) + ' (KT-10231)</button>' +
          '</div>' +
          '<div class="bp-brand-bar">' +
            '<span class="bp-swatches" aria-hidden="true">' +
              '<i style="background:' + BRAND.colors.primary + '"></i>' +
              '<i style="background:' + BRAND.colors.accent + '"></i>' +
              '<i style="background:' + BRAND.colors.dark + '"></i>' +
              '<i style="background:' + BRAND.colors.light + '"></i>' +
            '</span>' +
            '<span>Підключено: брендбук «Каштана», каталог товарів (12 позицій) і правила магазину</span>' +
          '</div>' +
        '</div>' +
        '<div class="o-actions bp-actions">' +
          '<button type="button" class="o-btn bp-primary" data-act="parse">' + K.icon('spark') + ' Розібрати акцію</button>' +
        '</div>';
    },

    check: function (v) {
      v.innerHTML =
        '<div class="bp-head"><h1 class="o-h1" tabindex="-1">Перевірте дані акції перед створенням макетів</h1>' +
        '<p class="o-lead">Усе підтягнуто з каталогу й правил «Каштана» — затвердьте деталі або змініть канали.</p></div>' +
        '<div class="bp-chat" id="bpCheckChat"></div>' +
        '<div class="o-card bp-summary" id="bpSummary"' + (S.parsed ? '' : ' hidden') + '>' +
          '<div class="bp-prod-row">' +
            '<div class="bp-prod-info">' +
              '<span class="bp-prod-sku">' + esc(PROD.sku) + ' · ' + esc(PROD.brand) + '</span>' +
              '<span class="bp-prod-name">' + esc(PROD.name) + '</span>' +
              '<span class="bp-sub">Відділ «Фарби й декор» · ряд A-' + PROD.row + ', полиця ' + PROD.shelf + '</span>' +
            '</div>' +
            '<div class="bp-price-box">' +
              '<span class="bp-price-new">' + esc(F.money(PROD.promo)) + '</span>' +
              '<span class="bp-price-old">' + esc(F.money(PROD.price)) + '</span>' +
              '<span class="o-badge o-badge--ok">−' + SAVE_PCT + ' % · вигода ' + esc(F.money(SAVE_UAH)) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="bp-facts">' +
            '<div class="bp-fact"><span>Дати акції</span><b>' + esc(DATES_TXT) + ' 2026</b></div>' +
            '<div class="bp-fact"><span>Залишок на складі</span><b>' + PROD.stock + ' шт. (мінімум ' + PROD.min + ') ✓</b></div>' +
            '<div class="bp-fact"><span>Умова колерування</span><b>Безкоштовно від 2,5 л ✓</b></div>' +
          '</div>' +
          '<div><span class="bp-ch-label">Канали публікації та друку</span><div class="o-chips" role="group" aria-label="Канали">' +
            C.channels.map(function (ch) {
              var on = S.channels.indexOf(ch) >= 0;
              return '<button type="button" class="o-chip" data-ch="' + esc(ch) + '" aria-pressed="' + on + '">' + (on ? '✓ ' : '') + esc(ch) + '</button>';
            }).join('') +
          '</div></div>' +
        '</div>' +
        '<div class="o-actions bp-actions" id="bpCheckAct"' + (S.parsed ? '' : ' hidden') + '>' +
          '<button type="button" class="o-btn o-btn--ghost" data-go="idea">' + K.icon('back') + ' Назад</button>' +
          '<button type="button" class="o-btn bp-primary" data-act="build">' + K.icon('spark') + ' Створити макети</button>' +
        '</div>';

      var chat = document.getElementById('bpCheckChat');
      var query = S.idea.trim() || C.idea;
      K.me(chat, query);
      var html = '<p>Знайшов товар у каталозі: <b>' + esc(PROD.name) + '</b> (' + esc(PROD.sku) + '). Акційна ціна ' + esc(F.money(PROD.promo)) + ' замість ' + esc(F.money(PROD.price)) + ' дає знижку ' + SAVE_PCT + ' %.</p>' +
      '<p>На складі ' + PROD.stock + ' шт. (мінімум — ' + PROD.min + ' шт.). Безкоштовне колерування діє від 2,5 л і займає до 15 хвилин.</p>';
      var src = 'Каталог товарів (' + PROD.sku + ') · ' + TINT.doc;
      if (S.parsed) {
        K.ask(chat, html, { think: 0, source: src });
      } else {
        K.ask(chat, html, { think: 950, source: src }).then(function () {
          if (S.screen !== 'check') return;
          S.parsed = true; save();
          var sum = document.getElementById('bpSummary');
          var act = document.getElementById('bpCheckAct');
          if (sum) sum.hidden = false;
          if (act) act.hidden = false;
        });
      }
    },

    kit: function (v) {
      v.innerHTML =
        '<div class="bp-head"><h1 class="o-h1" tabindex="-1">Набір макетів у стилі «Каштана»</h1>' +
        '<p class="o-lead">Перемикайте формати й вносьте правки словами — зміни одразу застосуються до всіх трьох макетів.</p></div>' +
        '<div class="bp-chat" id="bpKitChat"></div>' +
        '<div class="bp-studio" id="bpStudio"' + (S.built ? '' : ' hidden') + '>' +
          '<div class="bp-stage-col">' +
            '<div class="bp-tabs" role="group" aria-label="Формат макета">' +
              [['post', 'Пост 1:1'], ['story', 'Сторіз 9:16'], ['a4', 'А4 для залу']].map(function (t) {
                return '<button type="button" class="bp-tab" data-tab="' + t[0] + '" aria-pressed="' + (S.tab === t[0]) + '">' + t[1] + '</button>';
              }).join('') +
            '</div>' +
            '<div class="bp-canvas-wrap" id="bpStage">' + artHTML(S.tab) + '</div>' +
          '</div>' +
          '<div class="bp-side-col">' +
            '<div class="o-card bp-cmd-card">' +
              '<label class="o-field" for="bpCmd"><span>Правка словами для помічника</span></label>' +
                '<div class="bp-cmd-row">' +
                  '<input class="o-input" id="bpCmd" type="text" placeholder="Наприклад: зроби ціну більшою">' +
                  '<button type="button" class="o-btn o-btn--sm" data-act="cmd">Застосувати</button>' +
                '</div>' +
              '<div class="o-chips" aria-label="Швидкі правки">' +
                '<button type="button" class="o-chip" data-quick-cmd="зроби ціну більшою" aria-pressed="' + S.bigPrice + '">Зроби ціну більшою</button>' +
                '<button type="button" class="o-chip" data-quick-cmd="додай місто й адресу залу" aria-pressed="' + S.showAddr + '">Додай місто й адресу</button>' +
                '<button type="button" class="o-chip" data-quick-cmd="зроби текст коротшим" aria-pressed="' + S.shortCopy + '">Коротший текст</button>' +
              '</div>' +
              '<div class="bp-cmd-log" id="bpCmdLog"></div>' +
            '</div>' +
            '<div class="o-card o-card--flat">' +
              '<p class="o-label" style="margin-bottom:8px">Текст допису · ' + esc(S.channels.slice(0, 3).join(', ')) + '</p>' +
              '<div class="bp-post-box" id="bpPostText">' + esc(composePost()) + '</div>' +
            '</div>' +
            '<div class="o-card o-card--flat">' +
              '<p class="o-label" style="margin-bottom:8px">Перевірка за брендбуком</p>' +
              '<ul class="bp-checks" id="bpChecks" aria-live="polite">' + brandChecksHTML() + '</ul>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="o-actions bp-actions" id="bpKitAct"' + (S.built ? '' : ' hidden') + '>' +
          '<button type="button" class="o-btn o-btn--ghost" data-go="check">' + K.icon('back') + ' Назад</button>' +
          '<button type="button" class="o-btn o-btn--sun bp-primary" data-act="approve">' + K.icon('check') + ' Затвердити набір</button>' +
        '</div>';

      var chat = document.getElementById('bpKitChat');
      var msg = '<p>Зібрав три формати у стилі «Каштана»: <b>пост 1:1</b>, <b>сторіз 9:16</b> і <b>плакат A4 для залу</b>. Ціну й вигоду поставив у перший рядок тексту, без капслоку.</p>';
      var src = 'Брендбук «Каштана» · Каталог ' + PROD.sku + ' · ' + TINT.doc;
      if (S.built) {
        K.ask(chat, msg, { think: 0, source: src });
        renderCmdLog();
      } else {
        K.ask(chat, msg, { think: 1000, source: src }).then(function () {
          if (S.screen !== 'kit') return;
          S.built = true; save();
          var st = document.getElementById('bpStudio');
          var act = document.getElementById('bpKitAct');
          if (st) st.hidden = false;
          if (act) act.hidden = false;
        });
      }
    },

    done: function (v) {
      v.innerHTML =
        '<div class="bp-head"><h1 class="o-h1" tabindex="-1">Набір акції затверджено</h1>' +
        '<p class="o-lead">Затвердила ' + esc(KAT.name) + ' · ' + esc(F.dateNum(L.today)) + '. Усі три PNG-макети й текст готові до публікації та друку.</p></div>' +
        '<div class="o-actions bp-actions"><button type="button" class="o-btn o-btn--sun bp-primary" data-dl="zip">' + K.icon('download') + ' Завантажити ZIP макетів</button></div>' +
        '<div class="bp-done-grid">' +
          '<div class="o-card bp-file-card">' +
            '<div class="bp-mini-wrap" data-preview="post"></div>' +
            '<div class="bp-file-meta"><b>Пост 1:1</b><span>PNG · 1080 × 1080 px · Instagram, Facebook</span></div>' +
            '<button type="button" class="o-btn o-btn--ghost o-btn--sm" data-dl="post">' + K.icon('download') + ' Завантажити PNG</button>' +
          '</div>' +
          '<div class="o-card bp-file-card">' +
            '<div class="bp-mini-wrap" data-preview="story"></div>' +
            '<div class="bp-file-meta"><b>Сторіз 9:16</b><span>PNG · 1080 × 1920 px · Instagram, Viber</span></div>' +
            '<button type="button" class="o-btn o-btn--ghost o-btn--sm" data-dl="story">' + K.icon('download') + ' Завантажити PNG</button>' +
          '</div>' +
          '<div class="o-card bp-file-card">' +
            '<div class="bp-mini-wrap" data-preview="a4"></div>' +
            '<div class="bp-file-meta"><b>Плакат A4 у зал</b><span>PNG · 1240 × 1754 px · друк, ряд A-' + PROD.row + '</span></div>' +
            '<button type="button" class="o-btn o-btn--ghost o-btn--sm" data-dl="a4">' + K.icon('download') + ' Завантажити PNG</button>' +
          '</div>' +
        '</div>' +
        '<div class="o-card o-card--flat">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px">' +
            '<p class="o-label">Текст допису</p>' +
            '<button type="button" class="o-btn o-btn--ghost o-btn--sm" data-copy>' + K.icon('doc') + ' Скопіювати текст</button>' +
          '</div>' +
          '<div class="bp-post-box">' + esc(composePost()) + '</div>' +
        '</div>' +
        '<div class="o-actions bp-actions">' +
          '<button type="button" class="o-btn o-btn--ghost" data-go="kit">' + K.icon('back') + ' Повернутися до правок</button>' +
        '</div>';
      v.querySelectorAll('[data-preview]').forEach(function (preview) {
        var canvas = renderPosterCanvas(preview.dataset.preview);
        canvas.setAttribute('aria-hidden', 'true');
        preview.appendChild(canvas);
      });
    }
  };

  function renderCmdLog() {
    var log = document.getElementById('bpCmdLog');
    if (!log) return;
    log.innerHTML = '';
    S.cmdLog.forEach(function (entry) {
      K.me(log, entry.q);
      K.ask(log, entry.a, { think: 0, source: entry.src });
    });
  }

  function applyCommand(raw) {
    var text = String(raw || '').trim();
    if (!text) return;
    var low = text.toLowerCase();
    var answer, src = 'Брендбук «Каштана» · сітка макетів';
    if (/цін/.test(low) && /більш|виділ/.test(low)) {
      S.bigPrice = true;
      answer = '<p>Збільшив акційну ціну <b>' + esc(F.money(PROD.promo)) + '</b> і виділив блок цінника фірмовим червоним на всіх трьох макетах (пост 1:1, сторіз 9:16, плакат A4).</p>';
    } else if (/адрес|міст|зал/.test(low)) {
      S.showAddr = true;
      answer = '<p>Додав повну адресу в нижню плашку макетів: <b>' + esc(L.org.city + ', ' + L.org.address) + '</b>.</p>';
      src = 'Картка магазину «Каштан» · сітка макетів';
    } else if (/корот|стисл/.test(low)) {
      S.shortCopy = true;
      answer = '<p>Скоротив текст допису до 2 абзаців, зберігши ціну й вигоду в першому рядку.</p>';
    } else {
      answer = '<p>У цьому прикладі можна збільшити ціну, додати адресу або скоротити текст. Спробуйте одну з кнопок під полем правки.</p>';
    }
    S.cmdLog.push({ q: text, a: answer, src: src });
    save();

    var log = document.getElementById('bpCmdLog');
    var cmdInput = document.getElementById('bpCmd');
    if (cmdInput) cmdInput.value = '';
    if (log) K.me(log, text);
    K.ask(log, answer, { think: 750, source: src }).then(function () {
      var stage = document.getElementById('bpStage');
      if (stage) {
        stage.innerHTML = artHTML(S.tab);
        var art = document.getElementById('bpArt');
        if (art) art.classList.add('is-flash');
      }
      var postBox = document.getElementById('bpPostText');
      if (postBox) postBox.textContent = composePost();
      var checks = document.getElementById('bpChecks');
      if (checks) checks.innerHTML = brandChecksHTML();
      var qBtns = screenEl.querySelectorAll('[data-quick-cmd]');
      Array.prototype.forEach.call(qBtns, function (b) {
        var c = b.getAttribute('data-quick-cmd');
        if (c.indexOf('ціну') >= 0) b.setAttribute('aria-pressed', String(S.bigPrice));
        if (c.indexOf('адрес') >= 0) b.setAttribute('aria-pressed', String(S.showAddr));
        if (c.indexOf('коротш') >= 0) b.setAttribute('aria-pressed', String(S.shortCopy));
      });
    });
  }

  /* ───── Canvas 2D рендер справжніх PNG (без зовнішніх залежностей) ───── */
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function wrapText(ctx, text, x, y, maxW, lineH) {
    var words = text.split(' '), line = '', cy = y;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, cy);
        line = words[i];
        cy += lineH;
      } else line = test;
    }
    if (line) ctx.fillText(line, x, cy);
    return cy + lineH;
  }

  function renderPosterCanvas(kind) {
    var specs = {
      post: { w: 1080, h: 1080 },
      story: { w: 1080, h: 1920 },
      a4: { w: 1240, h: 1754 }
    };
    var sp = specs[kind] || specs.post;
    var canvas = document.createElement('canvas');
    canvas.width = sp.w; canvas.height = sp.h;
    var ctx = canvas.getContext('2d');
    var W = sp.w, H = sp.h, pad = Math.round(W * 0.07);
    var FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

    /* фон */
    ctx.fillStyle = BRAND.colors.light;
    ctx.fillRect(0, 0, W, H);
    var grd = ctx.createRadialGradient(W * 0.85, H * 0.22, 20, W * 0.85, H * 0.22, W * 0.65);
    grd.addColorStop(0, 'rgba(255,180,0,0.28)');
    grd.addColorStop(1, 'rgba(255,180,0,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    /* верхня шапка */
    var topH = Math.round(H * (kind === 'post' ? 0.13 : 0.095));
    ctx.fillStyle = BRAND.colors.primary;
    ctx.fillRect(0, 0, W, topH);

    /* логотип Л */
    var ls = Math.round(topH * 0.56);
    var ly = Math.round((topH - ls) / 2);
    roundRect(ctx, pad, ly, ls, ls, 14);
    ctx.fillStyle = BRAND.colors.accent;
    ctx.fill();
    ctx.fillStyle = BRAND.colors.dark;
    ctx.font = '900 ' + Math.round(ls * 0.6) + 'px ' + FONT;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('К', pad + ls / 2, ly + ls / 2 + 2);

    ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
    ctx.font = '800 ' + Math.round(W * 0.032) + 'px ' + FONT;
    ctx.fillText('КАШТАН · БУДМАРКЕТ', pad + ls + 20, topH / 2 + 2);

    ctx.textAlign = 'right';
    ctx.font = '600 ' + Math.round(W * 0.026) + 'px ' + FONT;
    ctx.fillText(DATES_TXT, W - pad, topH / 2 + 2);

    /* бейдж акції */
    var y = topH + Math.round(H * 0.04);
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    var badgeTxt = C.title + '  ·  −' + SAVE_PCT + ' %';
    ctx.font = '800 ' + Math.round(W * 0.03) + 'px ' + FONT;
    var bw = ctx.measureText(badgeTxt).width + 44, bh = Math.round(W * 0.062);
    roundRect(ctx, pad, y, bw, bh, 14);
    ctx.fillStyle = BRAND.colors.accent;
    ctx.fill();
    ctx.fillStyle = BRAND.colors.dark;
    ctx.fillText(badgeTxt, pad + 22, y + Math.round(bh * 0.24));

    /* заголовок */
    y += bh + Math.round(H * 0.03);
    ctx.fillStyle = BRAND.colors.dark;
    var titleSz = Math.round(W * (kind === 'post' ? 0.066 : 0.068));
    ctx.font = '800 ' + titleSz + 'px ' + FONT;
    y = wrapText(ctx, 'Фарба інтер’єрна біла матова 10 л', pad, y, W - pad * 2, Math.round(titleSz * 1.15));

    ctx.fillStyle = '#4c4946';
    ctx.font = '500 ' + Math.round(W * 0.032) + 'px ' + FONT;
    ctx.fillText(PROD.brand + ' · арт. ' + PROD.sku, pad, y + 8);
    y += Math.round(H * (kind === 'post' ? 0.06 : kind === 'story' ? 0.116 : 0.085));

    /* цінник (враховує правку «зроби ціну більшою») */
    var cardW = Math.round((W - pad * 2) * 0.64);
    var cardH = Math.round(H * (S.bigPrice ? (kind === 'post' ? 0.27 : 0.22) : (kind === 'post' ? 0.22 : 0.18)));
    roundRect(ctx, pad, y, cardW, cardH, 28);
    ctx.fillStyle = S.bigPrice ? BRAND.colors.primary : BRAND.colors.dark;
    ctx.fill();

    /* стара ціна */
    var oldSz = Math.round(W * (S.bigPrice ? 0.036 : 0.032));
    ctx.font = '600 ' + oldSz + 'px ' + FONT;
    ctx.fillStyle = S.bigPrice ? 'rgba(255,255,255,0.82)' : '#b5b5be';
    var oldStr = F.money(PROD.price);
    var ox = pad + 36, oy = y + Math.round(cardH * 0.14);
    ctx.fillText(oldStr, ox, oy);
    var oldW = ctx.measureText(oldStr).width;
    ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(ox, oy + oldSz * 0.55); ctx.lineTo(ox + oldW, oy + oldSz * 0.55); ctx.stroke();

    /* нова ціна */
    var newSz = Math.round(W * (S.bigPrice ? 0.115 : 0.088));
    ctx.font = '900 ' + newSz + 'px ' + FONT;
    ctx.fillStyle = S.bigPrice ? '#ffffff' : BRAND.colors.accent;
    ctx.fillText(F.money(PROD.promo), ox, oy + oldSz + 10, cardW - 72);

    /* плашка вигоди */
    var saveTxt = 'Вигода ' + F.money(SAVE_UAH);
    ctx.font = '700 ' + Math.round(W * 0.027) + 'px ' + FONT;
    var sw = ctx.measureText(saveTxt).width + 32, sh = Math.round(W * 0.05);
    roundRect(ctx, ox, y + cardH - sh - 22, sw, sh, 99);
    ctx.fillStyle = S.bigPrice ? BRAND.colors.accent : BRAND.colors.primary;
    ctx.fill();
    ctx.fillStyle = S.bigPrice ? BRAND.colors.dark : '#ffffff';
    ctx.fillText(saveTxt, ox + 16, y + cardH - sh - 22 + Math.round(sh * 0.22));

    /* відро фарби справа */
    var cx = pad + cardW + Math.round((W - pad * 2 - cardW) * 0.52);
    var cy = y + cardH / 2;
    var canW = Math.round(W * 0.19), canH = Math.round(canW * 1.15);
    ctx.fillStyle = 'rgba(29,29,31,0.12)';
    ctx.beginPath(); ctx.ellipse(cx, cy + canH * 0.5, canW * 0.56, 16, 0, 0, Math.PI * 2); ctx.fill();
    roundRect(ctx, cx - canW / 2, cy - canH / 2, canW, canH, 16);
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = BRAND.colors.dark; ctx.stroke();
    ctx.fillStyle = BRAND.colors.primary;
    ctx.fillRect(cx - canW / 2 + 4, cy - canH * 0.1, canW - 8, canH * 0.36);
    ctx.fillStyle = BRAND.colors.accent;
    ctx.fillRect(cx - canW / 2 - 4, cy - canH / 2, canW + 8, canH * 0.14);
    ctx.strokeRect(cx - canW / 2 - 4, cy - canH / 2, canW + 8, canH * 0.14);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.font = '900 ' + Math.round(W * 0.036) + 'px ' + FONT;
    ctx.fillText('10 Л', cx, cy + canH * 0.01);

    /* бонус колерування */
    var footH = Math.round(H * (kind === 'post' ? 0.1 : 0.075));
    var bonusH = Math.round(W * 0.088);
    var by = H - footH - bonusH - Math.round(H * 0.045);
    roundRect(ctx, pad, by, W - pad * 2, bonusH, 18);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = BRAND.colors.accent; ctx.stroke();
    ctx.fillStyle = BRAND.colors.primary;
    ctx.beginPath(); ctx.arc(pad + 34, by + bonusH / 2, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = BRAND.colors.dark; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = '700 ' + Math.round(W * 0.028) + 'px ' + FONT;
    var bStr = kind === 'a4'
      ? 'Безкоштовне колерування за 15 хв · ряд A-' + PROD.row + ', полиця ' + PROD.shelf
      : 'Безкоштовне колерування за 15 хв (від 2,5 л)';
    ctx.fillText(bStr, pad + 62, by + bonusH / 2 + 1);

    /* нижня плашка */
    ctx.fillStyle = BRAND.colors.dark;
    ctx.fillRect(0, H - footH, W, footH);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '600 ' + Math.round(W * 0.024) + 'px ' + FONT;
    ctx.textAlign = 'left';
    var address = (S.showAddr ? L.org.city + ', ' : '') + L.org.address + ' · ' + L.org.hours;
    ctx.fillText(address, pad, H - footH / 2);
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.textAlign = 'right';
    ctx.font = '500 ' + Math.round(W * 0.02) + 'px ' + FONT;
    ctx.fillText(DEMO_MARK, W - pad, H - footH / 2);

    return canvas;
  }

  async function posterPng(kind) {
    var canvas = renderPosterCanvas(kind);
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (blob) resolve(blob);
        else reject(new Error('PNG'));
      }, 'image/png');
    });
  }

  function downloadFile(btn, what) {
    var oldHtml = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = 'Готуємо файл…';
    var finish = function () { btn.disabled = false; btn.innerHTML = oldHtml; };

    if (what === 'zip') {
      if (!window.JSZip) { D.toast('Не вдалося зібрати ZIP', { error: true }); finish(); return; }
      Promise.all([posterPng('post'), posterPng('story'), posterPng('a4')]).then(function (blobs) {
        var zip = new window.JSZip();
        zip.file('01_Пост_1x1_Тиждень_фарби_ДЕМО.png', blobs[0]);
        zip.file('02_Сторіз_9x16_Тиждень_фарби_ДЕМО.png', blobs[1]);
        zip.file('03_Плакат_A4_зал_Тиждень_фарби_ДЕМО.png', blobs[2]);
        zip.file('04_Текст_допису_ДЕМО.txt', DEMO_MARK + '\n\n' + composePost() + '\n');
        return zip.generateAsync({ type: 'blob' });
      }).then(function (zipBlob) {
        D.download(zipBlob, 'Акція_Тиждень_фарби_Каштан_ДЕМО.zip');
        D.toast('ZIP-архів із макетами завантажено');
        finish();
      }).catch(function () { D.toast('Помилка під час збереження', { error: true }); finish(); });
      return;
    }

    var names = {
      post: 'Пост_1x1_Тиждень_фарби_ДЕМО.png',
      story: 'Сторіз_9x16_Тиждень_фарби_ДЕМО.png',
      a4: 'Плакат_A4_Тиждень_фарби_ДЕМО.png'
    };
    posterPng(what).then(function (blob) {
      D.download(blob, names[what]);
      D.toast('Файл ' + names[what] + ' завантажено');
      finish();
    }).catch(function () { D.toast('Помилка під час збереження', { error: true }); finish(); });
  }

  function copyPost(btn) {
    var text = composePost();
    var ok = function () {
      var h = btn.innerHTML;
      btn.innerHTML = K.icon('check') + ' Скопійовано';
      D.toast('Текст допису скопійовано');
      setTimeout(function () { btn.innerHTML = h; }, 1600);
    };
    var failed = function () { D.toast('Виділіть текст, щоб скопіювати його', { error: true }); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, failed);
    else failed();
  }

  /* ───── події ───── */
  screenEl.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.disabled) return;

    if (b.hasAttribute('data-preset')) {
      S.idea = C.idea; save();
      var ta = document.getElementById('bpIdea');
      if (ta) { ta.value = S.idea; ta.classList.remove('o-prefilled'); ta.focus(); }
      return;
    }
    if (b.hasAttribute('data-go')) {
      S.screen = b.getAttribute('data-go'); save(); render();
      window.scrollTo(0, 0);
      return;
    }
    if (b.hasAttribute('data-ch')) {
      var ch = b.getAttribute('data-ch'), i = S.channels.indexOf(ch);
      if (i >= 0 && S.channels.length > 1) S.channels.splice(i, 1);
      else if (i < 0) S.channels.push(ch);
      save(); render();
      return;
    }
    if (b.hasAttribute('data-tab')) {
      S.tab = b.getAttribute('data-tab'); save();
      Array.prototype.forEach.call(screenEl.querySelectorAll('[data-tab]'), function (t) {
        t.setAttribute('aria-pressed', String(t === b));
      });
      var stage = document.getElementById('bpStage');
      if (stage) stage.innerHTML = artHTML(S.tab);
      return;
    }
    if (b.hasAttribute('data-quick-cmd')) {
      applyCommand(b.getAttribute('data-quick-cmd'));
      return;
    }
    if (b.hasAttribute('data-dl')) {
      downloadFile(b, b.getAttribute('data-dl'));
      return;
    }
    if (b.hasAttribute('data-copy')) {
      copyPost(b);
      return;
    }
    if (b.hasAttribute('data-act')) {
      var act = b.getAttribute('data-act');
      if (act === 'parse') {
        var ta2 = document.getElementById('bpIdea');
        S.idea = (ta2 && ta2.value.trim()) || C.idea;
        S.parsed = false;
        S.screen = 'check'; save(); render(); window.scrollTo(0, 0);
      } else if (act === 'build') {
        S.built = false;
        S.screen = 'kit'; save(); render(); window.scrollTo(0, 0);
      } else if (act === 'cmd') {
        var inp = document.getElementById('bpCmd');
        applyCommand((inp && inp.value.trim()) || 'зроби ціну більшою');
      } else if (act === 'approve') {
        S.screen = 'done'; save(); render(); window.scrollTo(0, 0);
      }
    }
  });

  screenEl.addEventListener('input', function (e) {
    if (e.target.id === 'bpIdea') { S.idea = e.target.value; save(); }
  });

  screenEl.addEventListener('keydown', function (e) {
    if (e.target.id === 'bpCmd' && e.key === 'Enter') {
      e.preventDefault();
      applyCommand(e.target.value);
    }
  });

  Stage.action('prefill', function () {
    S = fresh();
    S.idea = C.idea;
    save(); render();
    D.toast('Приклад підставлено — тисніть «Розібрати акцію»');
  });

  render();
})();
