/* Демо gr-digest: «Тижнева добірка конкурсів» для ГО «Обрій громади».
   Ванільний JS, без мережі. Стан зберігається у localStorage під ключем obr-gr-digest. */
(function () {
  'use strict';

  var O = window.OBRIY;
  var K = window.OKit;
  var D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var store = D.store('obr-gr-digest');
  var esc = D.esc;
  var root = document.getElementById('screen');
  var favPill = document.getElementById('favPill');

  var STEP_NAMES = ['Профіль', 'Пошук', 'Добірка', 'Telegram'];

  var TOPIC_OPTIONS = [
    { id: 'edu', label: 'Освіта і молодь', match: ['освіта', 'молодь'] },
    { id: 'vet', label: 'Ветерани й підтримка', match: ['ветерани', 'психосоціальна підтримка'] },
    { id: 'equip', label: 'Обладнання', match: ['обладнання'] },
    { id: 'org', label: 'Розвиток організації', match: ['розвиток організації'] },
    { id: 'infra', label: 'Інфраструктура', match: ['інфраструктура'] },
    { id: 'culture', label: 'Культура', match: ['культура'] }
  ];

  var REGION_OPTIONS = [
    { id: 'mk_ua', label: 'Миколаївська область + вся Україна' },
    { id: 'ua_only', label: 'Уся Україна' },
    { id: 'mk_only', label: 'Лише Миколаївська область' }
  ];

  var AMOUNT_OPTIONS = [
    { id: 'from100k', label: 'від 100 000 грн', min: 100000 },
    { id: 'from500k', label: 'від 500 000 грн', min: 500000 },
    { id: 'any', label: 'Будь-яка сума', min: 0 }
  ];

  /* Додаткові метадані конкурсів (числова сума, джерело в профілі Обрію, регіон-код) */
  var CALL_META = {
    g1: { num: 800000, regionKind: 'ua', source: 'Програма «Цифрова школа» · 4 громади' },
    g2: { num: 450000, regionKind: 'mk', source: 'Програма «Поруч» · ветеранські родини' },
    g3: { num: 120000, regionKind: 'ua', source: 'Потреба Воскресенської громади · анкета заходів' },
    g4: { num: 1500000, regionKind: 'ua', source: 'Профіль ГО «Обрій громади» · вимога 20% співфінансування', cofundReason: 'Потрібне співфінансування громади 20%' },
    g5: { num: 300000, regionKind: 'west', source: 'Профіль ГО «Обрій громади» · Миколаївська область' },
    g6: { num: 600000, regionKind: 'ua', source: 'Штат ГО «Обрій громади» · менеджмент і звітність' }
  };

  function defaultState() {
    return {
      screen: 'profile',
      topics: ['edu', 'vet', 'equip', 'org'],
      region: 'mk_ua',
      amount: 'from100k',
      favorites: ['g1'],
      approved: false,
      telegramSent: false
    };
  }

  var state = defaultState();
  var scanTimer = 0;

  function load() {
    var saved = store.get();
    if (!saved || typeof saved !== 'object') return;
    var def = defaultState();
    Object.keys(def).forEach(function (k) {
      if (saved[k] !== undefined) state[k] = saved[k];
    });
    if (!Array.isArray(state.topics)) state.topics = def.topics;
    if (!Array.isArray(state.favorites)) state.favorites = def.favorites;
  }

  function save() {
    store.set(state);
    updateFavPill();
  }

  function updateFavPill() {
    if (!favPill) return;
    var n = state.favorites.length;
    favPill.hidden = n === 0 || state.screen === 'profile';
    favPill.textContent = 'Обрані: ' + n;
  }

  function activeTopicTerms() {
    var terms = [];
    TOPIC_OPTIONS.forEach(function (opt) {
      if (state.topics.indexOf(opt.id) > -1) {
        opt.match.forEach(function (m) { terms.push(m); });
      }
    });
    return terms;
  }

  function evaluateCalls() {
    var terms = activeTopicTerms();
    var amountOpt = AMOUNT_OPTIONS.filter(function (a) { return a.id === state.amount; })[0] || AMOUNT_OPTIONS[0];
    var matched = [];
    var rejected = [];

    O.calls.forEach(function (c) {
      var meta = CALL_META[c.id] || { num: 500000, regionKind: 'ua', source: 'Профіль ГО «Обрій громади»' };
      var reasons = [];

      var regionOk =
        (state.region === 'mk_ua' && (meta.regionKind === 'mk' || meta.regionKind === 'ua')) ||
        (state.region === 'ua_only' && meta.regionKind === 'ua') ||
        (state.region === 'mk_only' && meta.regionKind === 'mk');

      if (!regionOk) {
        reasons.push('Не ваш регіон (' + c.region + ')');
      }

      var topicHit = c.topics.some(function (t) { return terms.indexOf(t) > -1; });
      if (!topicHit) {
        reasons.push('Поза обраними темами (' + c.topics.join(', ') + ')');
      }

      if (amountOpt.min > 0 && meta.num < amountOpt.min) {
        reasons.push('Максимальна сума (' + c.amount + ') менша за обрану (' + amountOpt.label + ')');
      }

      if (meta.cofundReason) {
        reasons.push(meta.cofundReason);
      }

      var days = O.fmt.daysFromToday(c.deadline);
      var item = {
        call: c,
        meta: meta,
        days: days,
        reasons: reasons
      };

      if (reasons.length === 0) matched.push(item);
      else rejected.push(item);
    });

    matched.sort(function (a, b) { return b.call.fit - a.call.fit; });
    rejected.sort(function (a, b) { return b.call.fit - a.call.fit; });
    return { matched: matched, rejected: rejected };
  }

  function daysLabel(days) {
    if (days <= 0) return 'Дедлайн сьогодні';
    return 'Через ' + days + ' ' + O.fmt.plural(days, 'день', 'дні', 'днів');
  }

  function fitClass(fit) {
    if (fit >= 80) return 'gd-fit--high';
    if (fit >= 65) return 'gd-fit--mid';
    return 'gd-fit--low';
  }

  function renderSteps(index) {
    var nav = document.createElement('nav');
    K.steps(nav, STEP_NAMES, index);
    root.appendChild(nav);
  }

  function setScreen(name) {
    clearTimeout(scanTimer);
    var t = document.querySelector('.d-toast.visible');
    if (t) t.classList.remove('visible');
    state.screen = name;
    save();
    render();
    Stage.state(name);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ───── ЕКРАН 1: ПРОФІЛЬ ПОШУКУ ───── */
  function renderProfile() {
    renderSteps(0);

    var head = document.createElement('div');
    head.className = 'gd-head';
    head.innerHTML =
      '<h1 class="o-h1">Профіль щотижневої добірки</h1>' +
      '<p class="o-lead">Помічник уже підставив параметри ГО «Обрій громади». Підтвердіть або скоригуйте чипами.</p>';
    root.appendChild(head);

    var orgBar = document.createElement('div');
    orgBar.className = 'gd-org-bar';
    orgBar.innerHTML =
      '<b>' + esc(O.org.name) + '</b>' +
      '<span>· ' + esc(O.org.city) + ', ' + esc(O.org.region) + '</span>' +
      '<span>· Програми: «Цифрова школа», «Поруч»</span>';
    root.appendChild(orgBar);

    var card = document.createElement('section');
    card.className = 'o-card gd-form';

    /* Теми */
    var topicHtml = TOPIC_OPTIONS.map(function (t) {
      var on = state.topics.indexOf(t.id) > -1;
      return '<button type="button" class="o-chip gd-chip-prefilled" data-topic="' + esc(t.id) + '" aria-pressed="' + on + '">' + esc(t.label) + '</button>';
    }).join('');

    /* Регіон */
    var regionHtml = REGION_OPTIONS.map(function (r) {
      var sel = state.region === r.id ? ' selected' : '';
      return '<option value="' + esc(r.id) + '"' + sel + '>' + esc(r.label) + '</option>';
    }).join('');

    /* Сума */
    var amountHtml = AMOUNT_OPTIONS.map(function (a) {
      var on = state.amount === a.id;
      return '<button type="button" class="o-chip gd-chip-prefilled" data-amount="' + esc(a.id) + '" aria-pressed="' + on + '">' + esc(a.label) + '</button>';
    }).join('');

    card.innerHTML =
      '<div class="gd-group">' +
        '<span class="gd-group-label" id="lblTopics">Теми конкурсів</span>' +
        '<span class="gd-group-hint">Підставлено з активних програм «Обрію» (можна вмикати й вимикати)</span>' +
        '<div class="o-chips" role="group" aria-labelledby="lblTopics">' + topicHtml + '</div>' +
      '</div>' +
      '<label class="o-field">' +
        '<span>Регіон діяльності</span>' +
        '<select class="o-select o-prefilled" id="regionSelect">' + regionHtml + '</select>' +
      '</label>' +
      '<div class="gd-group">' +
        '<span class="gd-group-label" id="lblAmount">Бажана сума гранту</span>' +
        '<div class="o-chips" role="group" aria-labelledby="lblAmount">' + amountHtml + '</div>' +
      '</div>';

    root.appendChild(card);

    var actions = document.createElement('div');
    actions.className = 'o-actions';
    actions.innerHTML =
      '<button type="button" class="o-btn" id="btnStartScan">' + K.icon('spark') + '<span>Зібрати добірку</span></button>';
    root.appendChild(actions);

    card.querySelectorAll('[data-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-topic');
        var idx = state.topics.indexOf(id);
        if (idx > -1) {
          if (state.topics.length === 1) {
            D.toast('Залиште хоча б одну тему для пошуку', { error: true });
            return;
          }
          state.topics.splice(idx, 1);
        } else {
          state.topics.push(id);
        }
        btn.setAttribute('aria-pressed', String(state.topics.indexOf(id) > -1));
        save();
      });
    });

    card.querySelector('#regionSelect').addEventListener('change', function (e) {
      state.region = e.target.value;
      save();
    });

    card.querySelectorAll('[data-amount]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.amount = btn.getAttribute('data-amount');
        card.querySelectorAll('[data-amount]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        save();
      });
    });

    actions.querySelector('#btnStartScan').addEventListener('click', function () {
      setScreen('scan');
    });
  }

  /* ───── ЕКРАН 2: АНІМАЦІЯ ПОШУКУ ───── */
  function renderScan() {
    renderSteps(1);

    var head = document.createElement('div');
    head.className = 'gd-head';
    head.innerHTML =
      '<h1 class="o-h1">Перевіряємо актуальні оголошення</h1>' +
      '<p class="o-lead">Станом на ' + esc(O.fmt.dateLong(O.today)) + '</p>';
    root.appendChild(head);

    var card = document.createElement('section');
    card.className = 'o-card gd-scan-card';
    card.setAttribute('aria-live', 'polite');
    card.innerHTML =
      '<div class="gd-scan-stats">' +
        '<div class="gd-stat"><span class="gd-stat-num" id="cntAds">0</span><span class="gd-stat-lbl">оголошень переглянуто</span></div>' +
        '<div class="gd-stat"><span class="gd-stat-num" id="cntSrc">0</span><span class="gd-stat-lbl">джерел перевірено</span></div>' +
      '</div>' +
      '<div class="o-bar"><i id="scanBar" style="width:8%"></i></div>' +
      '<ul class="gd-scan-log">' +
        '<li class="gd-scan-item" id="sc1"><span class="gd-scan-dot">' + K.icon('check') + '</span><span>Зібрано 214 оголошень із 37 порталів і розсилок донорів</span></li>' +
        '<li class="gd-scan-item" id="sc2"><span class="gd-scan-dot">' + K.icon('check') + '</span><span>Відфільтровано за регіоном, темами й умовами співфінансування</span></li>' +
        '<li class="gd-scan-item" id="sc3"><span class="gd-scan-dot">' + K.icon('check') + '</span><span>Розраховано збіг із програмами ГО «Обрій громади»</span></li>' +
      '</ul>';
    root.appendChild(card);

    var cntAds = card.querySelector('#cntAds');
    var cntSrc = card.querySelector('#cntSrc');
    var scanBar = card.querySelector('#scanBar');
    var sc1 = card.querySelector('#sc1');
    var sc2 = card.querySelector('#sc2');
    var sc3 = card.querySelector('#sc3');

    if (K.reduced) {
      cntAds.textContent = '214';
      cntSrc.textContent = '37';
      scanBar.style.width = '100%';
      sc1.classList.add('is-done');
      sc2.classList.add('is-done');
      sc3.classList.add('is-done');
      scanTimer = setTimeout(function () { setScreen('digest'); }, 250);
      return;
    }

    var start = Date.now();
    var duration = 1150;
    function tick() {
      var p = Math.min(1, (Date.now() - start) / duration);
      var ease = 1 - Math.pow(1 - p, 2);
      cntAds.textContent = String(Math.round(214 * ease));
      cntSrc.textContent = String(Math.round(37 * ease));
      scanBar.style.width = Math.round(10 + 90 * ease) + '%';
      if (p >= 0.25) sc1.classList.add('is-done');
      if (p >= 0.58) sc2.classList.add('is-done');
      if (p >= 0.88) sc3.classList.add('is-done');
      if (p < 1) {
        scanTimer = setTimeout(tick, 35);
      } else {
        scanTimer = setTimeout(function () { setScreen('digest'); }, 260);
      }
    }
    tick();
  }

  /* ───── ЕКРАН 3: ДОБІРКА ───── */
  function renderDigest() {
    renderSteps(2);
    var res = evaluateCalls();

    var head = document.createElement('div');
    head.className = 'gd-head';
    head.innerHTML =
      '<h1 class="o-h1">Тижнева добірка для «Обрію»</h1>' +
      '<p class="o-lead">Переглянуто 214 оголошень з 37 джерел · знайдено ' + res.matched.length + ' ' +
      O.fmt.plural(res.matched.length, 'конкурс', 'конкурси', 'конкурсів') + ', відсіяно ' + res.rejected.length + '.</p>';
    root.appendChild(head);

    var aiBox = document.createElement('div');
    aiBox.className = 'gd-ai-box';
    root.appendChild(aiBox);

    var topCall = res.matched[0];
    var aiSummary = topCall
      ? '<p><b>' + res.matched.length + ' з 214</b> оголошень підходять під профіль «Обрію»; найкращий — <b>«' + esc(topCall.call.title) + '»</b> (' + topCall.call.fit + '% збіг, дедлайн ' + esc(daysLabel(topCall.days).toLowerCase()) + ').</p>'
      : '<p>За поточним фільтром жоден конкурс не пройшов. Пом’якшіть суму або додайте ще одну тему в профілі.</p>';

    K.ask(aiBox, aiSummary, {
      think: 650,
      source: 'Профіль ГО «Обрій громади» · 37 джерел донорів'
    });

    /* Картки підхожих конкурсів */
    var list = document.createElement('div');
    list.className = 'gd-cards';
    res.matched.forEach(function (item) {
      var c = item.call;
      var isFav = state.favorites.indexOf(c.id) > -1;
      var urgent = item.days <= 14;
      var card = document.createElement('article');
      card.className = 'o-card gd-call' + (isFav ? ' is-fav' : '');
      card.setAttribute('data-call-id', c.id);

      var tags = c.topics.map(function (t) { return '<span class="gd-tag">' + esc(t) + '</span>'; }).join('');

      card.innerHTML =
        '<div class="gd-call-top">' +
          '<span class="gd-fit ' + fitClass(c.fit) + '">' + c.fit + '% збіг</span>' +
          '<span class="o-badge ' + (urgent ? 'o-badge--warn' : '') + '">' + esc(daysLabel(item.days)) + ' · до ' + esc(O.fmt.dateNum(c.deadline)) + '</span>' +
        '</div>' +
        '<h2 class="gd-call-title">' + esc(c.title) + '</h2>' +
        '<div class="gd-call-meta">' +
          '<span>Донор: <b>' + esc(c.donor) + '</b></span>' +
          '<span>Сума: <b>' + esc(c.amount) + '</b></span>' +
          '<span>Регіон: ' + esc(c.region) + '</span>' +
        '</div>' +
        '<div class="gd-why">' +
          '<span class="gd-why-ico" aria-hidden="true">' + K.icon('spark') + '</span>' +
          '<div class="gd-why-body">' +
            '<span><b>Чому підходить вам:</b> ' + esc(c.why) + '</span>' +
            '<span class="gd-why-src">Джерело: ' + esc(item.meta.source) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="gd-call-foot">' +
          '<div class="gd-topics">' + tags + '</div>' +
          '<button type="button" class="o-btn o-btn--ghost gd-fav-btn' + (isFav ? ' is-on' : '') + '" data-fav="' + esc(c.id) + '" aria-pressed="' + isFav + '">' +
            (isFav ? K.icon('check') + '<span>В обраних</span>' : K.icon('plus') + '<span>В обрані</span>') +
          '</button>' +
        '</div>';

      list.appendChild(card);
    });
    root.appendChild(list);

    /* Головна дія — над блоком відсіяних */
    var actions = document.createElement('div');
    actions.className = 'o-actions gd-digest-actions';
    actions.innerHTML =
      '<button type="button" class="o-btn" id="btnSendTg">' + K.icon('send') + '<span>Надіслати в Telegram</span></button>' +
      '<button type="button" class="o-btn o-btn--ghost" id="btnBackProfile">' + K.icon('back') + '<span>Змінити профіль</span></button>';
    root.appendChild(actions);

    /* Згорнутий блок відсіяних */
    if (res.rejected.length) {
      var details = document.createElement('details');
      details.className = 'gd-rejected';
      details.id = 'rejectedDetails';
      var rejCards = res.rejected.map(function (item) {
        var c = item.call;
        return (
          '<div class="gd-rej-card">' +
            '<div class="gd-rej-head">' +
              '<b>' + esc(c.title) + '</b>' +
              '<span class="o-badge o-badge--bad">' + c.fit + '% збіг</span>' +
            '</div>' +
            '<div class="gd-call-meta">' +
              '<span>' + esc(c.donor) + '</span>' +
              '<span>' + esc(c.amount) + '</span>' +
              '<span>' + esc(c.region) + '</span>' +
            '</div>' +
            '<div class="gd-rej-reason"><b>Чому відсіяно:</b> ' + esc(item.reasons.join(' · ')) + '</div>' +
          '</div>'
        );
      }).join('');

      details.innerHTML =
        '<summary>Відсіяні конкурси (' + res.rejected.length + ') — не відповідають профілю</summary>' +
        '<div class="gd-rejected-list">' + rejCards + '</div>';
      root.appendChild(details);
    }

    list.querySelectorAll('[data-fav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-fav');
        toggleFav(id);
        var on = state.favorites.indexOf(id) > -1;
        btn.classList.toggle('is-on', on);
        btn.setAttribute('aria-pressed', String(on));
        btn.innerHTML = on ? K.icon('check') + '<span>В обраних</span>' : K.icon('plus') + '<span>В обрані</span>';
        var card = btn.closest('.gd-call');
        if (card) card.classList.toggle('is-fav', on);
        D.toast(on ? 'Додано в «Обрані»' : 'Прибрано з «Обраних»');
      });
    });

    actions.querySelector('#btnBackProfile').addEventListener('click', function () {
      setScreen('profile');
    });

    actions.querySelector('#btnSendTg').addEventListener('click', function () {
      state.telegramSent = true;
      if (state.favorites.length === 0 && res.matched.length > 0) {
        state.favorites.push(res.matched[0].call.id);
      }
      setScreen('telegram');
      D.toast('Добірку сформовано в Telegram-макеті');
    });
  }

  function toggleFav(id) {
    var idx = state.favorites.indexOf(id);
    if (idx > -1) state.favorites.splice(idx, 1);
    else state.favorites.push(id);
    save();
  }

  /* ───── ЕКРАН 4: TELEGRAM + ОБРАНІ ───── */
  function buildDigestTxt(res) {
    var lines = [
      'Демо-документ · вигадані дані',
      '========================================',
      'ТИЖНЕВА ДОБІРКА КОНКУРСІВ — ' + O.org.name,
      'Дата: ' + O.fmt.dateLong(O.today),
      'Переглянуто: 214 оголошень з 37 джерел · Відібрано: ' + res.matched.length,
      ''
    ];
    res.matched.forEach(function (item, idx) {
      var c = item.call;
      var star = state.favorites.indexOf(c.id) > -1 ? ' [В ОБРАНИХ]' : '';
      lines.push((idx + 1) + '. ' + c.title + star);
      lines.push('   Збіг: ' + c.fit + '% | Сума: ' + c.amount + ' | Дедлайн: ' + O.fmt.dateNum(c.deadline) + ' (' + daysLabel(item.days) + ')');
      lines.push('   Донор: ' + c.donor + ' | Регіон: ' + c.region);
      lines.push('   Чому підходить: ' + c.why);
      lines.push('');
    });
    if (res.rejected.length) {
      lines.push('ВІДСІЯНІ КОНКУРСИ (' + res.rejected.length + '):');
      res.rejected.forEach(function (item) {
        lines.push('- ' + item.call.title + ' — ' + item.reasons.join('; '));
      });
    }
    return lines.join('\n');
  }

  function renderTelegram() {
    renderSteps(3);
    var res = evaluateCalls();

    var head = document.createElement('div');
    head.className = 'gd-head';
    head.innerHTML =
      '<h1 class="o-h1">Добірка в Telegram і обрані конкурси</h1>' +
      '<p class="o-lead">Ось як добірка приходить щоп’ятниці в робочий чат. Натисніть на кнопку під повідомленням, щоб додати конкурс у «Обрані».</p>';
    root.appendChild(head);

    var grid = document.createElement('div');
    grid.className = 'gd-result-grid';

    /* Ліворуч: макет Telegram */
    var tgItems = res.matched.map(function (item) {
      var c = item.call;
      var picked = state.favorites.indexOf(c.id) > -1 ? ' ★' : '';
      return (
        '<li>' +
          '<b>' + esc(c.title) + picked + '</b>' +
          '<span>' + c.fit + '% збіг · ' + esc(c.amount) + ' · ' + esc(daysLabel(item.days)) + ' (' + esc(O.fmt.dateNum(c.deadline)) + ')</span>' +
          '<span>' + esc(c.why) + '</span>' +
        '</li>'
      );
    }).join('');

    var tgButtons = res.matched.slice(0, 2).map(function (item) {
      var c = item.call;
      var on = state.favorites.indexOf(c.id) > -1;
      return (
        '<button type="button" class="gd-tg-key' + (on ? ' is-picked' : '') + '" data-tg-fav="' + esc(c.id) + '">' +
          (on ? '✓ В обраних: ' : '＋ В обрані: ') + esc(c.title) +
        '</button>'
      );
    }).join('');

    var tgCol = document.createElement('div');
    tgCol.className = 'gd-tg';
    tgCol.innerHTML =
      '<div class="gd-tg-head">' +
        '<span class="gd-tg-ava" aria-hidden="true">О</span>' +
        '<div class="gd-tg-meta"><b>Обрій · Грантовий помічник</b><span>бот робочого простору</span></div>' +
      '</div>' +
      '<div class="gd-tg-body">' +
        '<span class="gd-tg-date">' + esc(O.fmt.date(O.today)) + '</span>' +
        '<div class="gd-tg-msg">' +
          '<div class="gd-tg-msg-title">Тижнева добірка для «Обрію»</div>' +
          '<div>Доброго ранку, Олено! Переглянув 214 оголошень з 37 джерел. Відібрав ' + res.matched.length + ' найкращі конкурси, ще ' + res.rejected.length + ' відсіяв.</div>' +
          '<ul class="gd-tg-list">' + tgItems + '</ul>' +
          '<span class="gd-tg-time">09:00 · ✓✓</span>' +
        '</div>' +
        '<div class="gd-tg-kbd">' + tgButtons + '</div>' +
      '</div>';

    /* Праворуч: Обрані конкурси та затвердження */
    var favCalls = O.calls.filter(function (c) { return state.favorites.indexOf(c.id) > -1; });
    var favCardsHtml = favCalls.length
      ? favCalls.map(function (c) {
          var d = O.fmt.daysFromToday(c.deadline);
          return (
            '<div class="gd-fav-item">' +
              '<b>' + esc(c.title) + '</b>' +
              '<span>' + esc(c.donor) + ' · ' + esc(c.amount) + '</span>' +
              '<span>Дедлайн: ' + esc(O.fmt.dateNum(c.deadline)) + ' (' + esc(daysLabel(d).toLowerCase()) + ')</span>' +
            '</div>'
          );
        }).join('')
      : '<p class="o-muted">Поки що жоден конкурс не додано. Натисніть кнопку під повідомленням Telegram, щоб додати.</p>';

    var favCol = document.createElement('section');
    favCol.className = 'o-card gd-fav-panel';
    favCol.innerHTML =
      '<span class="o-label">Результат добірки</span>' +
      '<h2 class="o-h2">Обрані конкурси (' + favCalls.length + ')</h2>' +
      favCardsHtml +
      (state.approved
        ? '<div class="gd-approved-banner" role="status">' + K.icon('check') + '<span>Добірку затверджено · конкурси передано у список підготовки</span></div>'
        : '<button type="button" class="o-btn o-btn--sun" id="btnApproveDigest">' + K.icon('check') + '<span>Затвердити обрані конкурси</span></button>') +
      '<button type="button" class="o-btn o-btn--ghost o-btn--sm" id="btnDownloadTxt">' + K.icon('download') + '<span>Завантажити добірку (.txt)</span></button>' +
      '<span class="o-demo-mark">Демо-документ · вигадані дані</span>';

    grid.appendChild(tgCol);
    grid.appendChild(favCol);
    root.appendChild(grid);

    var actions = document.createElement('div');
    actions.className = 'o-actions';
    actions.innerHTML =
      '<button type="button" class="o-btn o-btn--ghost" id="btnBackDigest">' + K.icon('back') + '<span>До списку конкурсів</span></button>';
    root.appendChild(actions);

    tgCol.querySelectorAll('[data-tg-fav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-tg-fav');
        toggleFav(id);
        render();
        D.toast(state.favorites.indexOf(id) > -1 ? 'Конкурс додано в «Обрані»' : 'Конкурс прибрано з «Обраних»');
      });
    });

    var btnApprove = favCol.querySelector('#btnApproveDigest');
    if (btnApprove) {
      btnApprove.addEventListener('click', function () {
        if (state.favorites.length === 0 && res.matched.length > 0) {
          state.favorites.push(res.matched[0].call.id);
        }
        state.approved = true;
        save();
        render();
        D.toast('Обрані конкурси затверджено');
      });
    }

    favCol.querySelector('#btnDownloadTxt').addEventListener('click', function () {
      var text = buildDigestTxt(res);
      var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      D.download(blob, 'Добірка_конкурсів_Обрій_ДЕМО.txt');
      D.toast('Файл добірки завантажено');
    });

    actions.querySelector('#btnBackDigest').addEventListener('click', function () {
      setScreen('digest');
    });
  }

  function render() {
    root.innerHTML = '';
    updateFavPill();
    if (state.screen === 'scan') renderScan();
    else if (state.screen === 'digest') renderDigest();
    else if (state.screen === 'telegram') renderTelegram();
    else renderProfile();
  }

  Stage.action('prefill', function () {
    state = defaultState();
    state.favorites = ['g1', 'g2'];
    save();
    render();
    D.toast('Підставлено профіль «Обрію» — натисніть «Зібрати добірку»');
    var primary = document.getElementById('btnStartScan');
    if (primary) primary.focus();
  });

  load();
  render();
  Stage.state(state.screen);
})();
