/* Демо gr-apply: «Від конкурсу до заявки» для ГО «Обрій громади».
   Ванільний JS, без мережі. DOCX збирається локально через JSZip. */
(function () {
  'use strict';

  var O = window.OBRIY;
  var K = window.OKit;
  var D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var store = D.store('obr-gr-apply');
  var esc = D.esc;
  var root = document.getElementById('screen');

  var STEP_NAMES = ['Конкурс', 'Перевірка вимог', 'Чернетка заявки', 'Готовий DOCX'];

  var PICKABLE_IDS = ['g1', 'g2', 'g3'];

  var COFUND_OPTIONS = [
    {
      id: 'inkind',
      label: 'Приміщення хабу й волонтерські години (негрошовий внесок)',
      desc: 'Хаб «Обрій» у Миколаєві + 160 годин роботи волонтерів організації — підтверджується актом і табелем.'
    },
    {
      id: 'municipality',
      label: 'Лист підтримки від Миколаївської міської та Очаківської громад',
      desc: 'Безоплатне надання бібліотеки в Очакові та залу ліцею в Новій Одесі для занять проєкту.'
    },
    {
      id: 'own',
      label: 'Власні кошти організації та внески місцевих партнерів',
      desc: 'Грошовий внесок із рахунку ГО «Обрій громади» на друк матеріалів і кава-брейки.'
    }
  ];

  var CALL_CAPS = {
    g1: { cap: 800000, cofundPct: 10, docName: 'Заявка_Освітні_ініціативи_ДЕМО.docx', programName: 'Цифрова школа' },
    g2: { cap: 450000, cofundPct: 10, docName: 'Заявка_Підтримка_ветеранських_родин_ДЕМО.docx', programName: 'Поруч' },
    g3: { cap: 120000, cofundPct: 10, docName: 'Заявка_Цифрове_обладнання_ДЕМО.docx', programName: 'Цифрова школа' }
  };

  function defaultDraftFor(callId, cofundId) {
    var cf = COFUND_OPTIONS.filter(function (x) { return x.id === cofundId; })[0] || COFUND_OPTIONS[0];
    var communities = O.org.communities.join(', ');
    var teens = O.grant.indicators[0];
    var sessions = O.grant.indicators[1];
    var girls = O.grant.indicators[3];
    var projects = O.grant.indicators[4];

    if (callId === 'g2') {
      return {
        problem: 'Родини ветеранів у громадах Миколаївщини (' + communities + ') часто залишаються сам на сам із психологічним навантаженням та юридичними питаннями щодо виплат і пільг. У менших громадах немає постійних груп підтримки поруч із домом.',
        goal: 'Забезпечити системну психосоціальну та юридичну підтримку для 120 ветеранських родин Миколаївської області протягом 10 місяців на базі програми «Поруч» під координацією Ірини Савчук.',
        activities: '1. Щотижневі групи підтримки «Поруч» у хабі «Обрій» (Миколаїв) та виїзні зустрічі в Очакові, Новій Одесі й Воскресенському.\n2. Індивідуальні консультації психолога та юриста (очно й онлайн).\n3. Сімейні зустрічі спільноти для взаємопідтримки родин.\n4. Співфінансування (10% від суми запиту): ' + cf.label + '.',
        budget: [
          { id: 'psy', name: 'Послуги психологів і фасилітаторів груп', amount: 180000 },
          { id: 'law', name: 'Юридичні консультації для родин', amount: 96000 },
          { id: 'rent', name: 'Оренда залів для виїзних зустрічей', amount: 48000 },
          { id: 'food', name: 'Чай-паузи на зустрічах (до 150 грн/особу)', amount: 42000 },
          { id: 'print', name: 'Інформаційні буклети та комунікації', amount: 24000 },
          { id: 'admin', name: 'Адміністративні витрати (10%)', amount: 39000 }
        ]
      };
    }

    if (callId === 'g3') {
      return {
        problem: 'У Воскресенській громаді підлітки відвідують заняття «Цифрової школи» з власних телефонів, оскільки наявні ноутбуки задіяні в Миколаєві та Очакові. Це обмежує практику з програмування й кібербезпеки.',
        goal: 'Закупити 6 сучасних ноутбуків та мобільний Wi-Fi роутер для навчальних занять «Цифрової школи» у Воскресенському, щоб ще 45 підлітків мали повноцінні робочі місця.',
        activities: '1. Проведення закупівлі за внутрішнім положенням (3 комерційні пропозиції, п. 3.1).\n2. Налаштування навчального ПЗ та передача комплекту на виїзні заняття у Воскресенське.\n3. Проведення 12 практичних занять із Python, медіаграмотності й кібербезпеки.\n4. Співфінансування (10% від суми запиту): ' + cf.label + '.',
        budget: [
          { id: 'laptops', name: 'Ноутбуки для навчального класу (6 шт.)', amount: 96000 },
          { id: 'router', name: 'Мобільний Wi-Fi роутер і подовжувачі', amount: 10000 },
          { id: 'bags', name: 'Захисні сумки та миші (6 комплектів)', amount: 9600 }
        ]
      };
    }

    /* Типовий конкурс g1 — Освітні ініціативи громад 2027 */
    return {
      problem: 'Підлітки 13–17 років у громадах Миколаївщини (' + communities + ') мають обмежений доступ до сучасної позашкільної ІТ-освіти та практичних занять із кібербезпеки. Через брак наставників і техніки молодь рідше долучається до проєктної роботи у своїх громадах.',
      goal: 'Масштабувати програму «Цифрова школа» ГО «Обрій громади» у 4 громадах: навчити ще 120 підлітків (щонайменше 50% дівчат) цифровим навичкам, медіаграмотності та створенню власних проєктів для громад за 12 місяців.',
      activities: '1. Цикл із 40 практичних занять у Миколаєві, Очакові, Новій Одесі та Воскресенському (Python, кібербезпека, перевірка новин — спираючись на досвід ' + sessions.done + ' уже проведених занять).\n2. Підліткові хакатони «Громада онлайн» із менторством тренерів (досвід ' + projects.done + ' створених проєктів у поточному гранті).\n3. Доукомплектування виїзного класу ноутбуками для занять у Воскресенському.\n4. Співфінансування (10% від суми запиту): ' + cf.label + ' (' + cf.desc + ')',
      budget: [
        { id: 'trainers', name: 'Оплата тренерів (40 занять у 4 громадах)', amount: 280000 },
        { id: 'equipment', name: 'Обладнання (6 ноутбуків для Воскресенського, роутери)', amount: 168000 },
        { id: 'rent', name: 'Оренда приміщень у громадах', amount: 72000 },
        { id: 'transport', name: 'Транспорт учасників (громадський, п. 4.2)', amount: 64000 },
        { id: 'food', name: 'Харчування на заходах (до 150 грн/особу, п. 4.5)', amount: 60000 },
        { id: 'print', name: 'Друк сертифікатів, посібників і комунікації', amount: 40000 },
        { id: 'admin', name: 'Адміністративні витрати (до 10%)', amount: 72000 }
      ]
    };
  }

  function defaultState() {
    var d = defaultDraftFor('g1', 'inkind');
    return {
      screen: 'pick',
      callId: 'g1',
      cofundId: 'inkind',
      sections: {
        problem: d.problem,
        goal: d.goal,
        activities: d.activities
      },
      budget: d.budget,
      approved: {
        problem: false,
        goal: false,
        activities: false,
        budget: false
      }
    };
  }

  var state = defaultState();

  function load() {
    var saved = store.get();
    if (!saved || typeof saved !== 'object') return;
    var def = defaultState();
    Object.keys(def).forEach(function (k) {
      if (saved[k] !== undefined) state[k] = saved[k];
    });
  }

  function save() {
    store.set(state);
  }

  function getCall(id) {
    for (var i = 0; i < O.calls.length; i++) if (O.calls[i].id === id) return O.calls[i];
    return O.calls[0];
  }

  function getCofund(id) {
    for (var i = 0; i < COFUND_OPTIONS.length; i++) if (COFUND_OPTIONS[i].id === id) return COFUND_OPTIONS[i];
    return COFUND_OPTIONS[0];
  }

  function formatNum(n) {
    return Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  }

  function parseNum(s) {
    return Math.max(0, parseInt(String(s == null ? '' : s).replace(/\D+/g, ''), 10) || 0);
  }

  function autoGrow(ta) {
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = (ta.scrollHeight + 4) + 'px';
  }

  function autoGrowAll() {
    root.querySelectorAll('.ga-sec-textarea').forEach(autoGrow);
  }

  function clearToast() {
    var t = document.querySelector('.d-toast.visible');
    if (t) t.classList.remove('visible');
  }

  function budgetTotal() {
    return state.budget.reduce(function (s, r) { return s + (Number(r.amount) || 0); }, 0);
  }

  function cofundSum() {
    return Math.round(budgetTotal() * 0.1);
  }

  function resetDraftForSelection() {
    var d = defaultDraftFor(state.callId, state.cofundId);
    state.sections = { problem: d.problem, goal: d.goal, activities: d.activities };
    state.budget = d.budget;
    state.approved = { problem: false, goal: false, activities: false, budget: false };
  }

  function setScreen(name) {
    clearToast();
    state.screen = name;
    save();
    render();
    Stage.state(name);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderSteps(idx) {
    var nav = document.createElement('nav');
    K.steps(nav, STEP_NAMES, idx);
    root.appendChild(nav);
  }

  /* ───── ЕКРАН 1: ВИБІР КОНКУРСУ ───── */
  function renderPick() {
    renderSteps(0);

    var head = document.createElement('div');
    head.className = 'ga-head';
    head.innerHTML =
      '<h1 class="o-h1">Оберіть конкурс для підготовки заявки</h1>' +
      '<p class="o-lead">Найкращий варіант із тижневої добірки вже підставлено. Перейдемо до перевірки вимог і чернетки.</p>';
    root.appendChild(head);

    var list = document.createElement('div');
    list.className = 'ga-calls';

    PICKABLE_IDS.forEach(function (id) {
      var c = getCall(id);
      var days = O.fmt.daysFromToday(c.deadline);
      var on = state.callId === c.id;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'o-card ga-call-pick' + (on ? ' is-selected' : '');
      btn.setAttribute('data-pick-call', c.id);
      btn.setAttribute('aria-pressed', String(on));
      btn.innerHTML =
        '<div class="ga-call-top">' +
          '<span class="o-badge ' + (c.fit >= 85 ? 'o-badge--ok' : '') + '">' + c.fit + '% збіг</span>' +
          '<span class="o-badge ' + (days <= 14 ? 'o-badge--warn' : '') + '">Дедлайн ' + esc(O.fmt.dateNum(c.deadline)) + ' (через ' + days + ' ' + O.fmt.plural(days, 'день', 'дні', 'днів') + ')</span>' +
          (c.id === 'g1' ? '<span class="o-badge o-badge--ai">Рекомендовано</span>' : '') +
        '</div>' +
        '<div class="ga-call-title">' + esc(c.title) + '</div>' +
        '<div class="ga-call-meta">' +
          '<span>Донор: <b>' + esc(c.donor) + '</b></span>' +
          '<span>Бюджет: <b>' + esc(c.amount) + '</b></span>' +
          '<span>Регіон: ' + esc(c.region) + '</span>' +
        '</div>' +
        '<div class="ga-call-why">' + esc(c.why) + '</div>';

      btn.addEventListener('click', function () {
        if (state.callId !== c.id) {
          state.callId = c.id;
          resetDraftForSelection();
          save();
          render();
        }
      });
      list.appendChild(btn);
    });
    root.appendChild(list);

    var actions = document.createElement('div');
    actions.className = 'o-actions';
    actions.innerHTML =
      '<button type="button" class="o-btn" id="btnToCheck">' + K.icon('arrow') + '<span>Перевірити вимоги конкурсу</span></button>';
    root.appendChild(actions);

    actions.querySelector('#btnToCheck').addEventListener('click', function () {
      setScreen('check');
    });
  }

  /* ───── ЕКРАН 2: ЧЕКЛІСТ ВИМОГ ───── */
  function renderCheck() {
    renderSteps(1);
    var c = getCall(state.callId);
    var capInfo = CALL_CAPS[state.callId] || CALL_CAPS.g1;
    var teens = O.grant.indicators[0];
    var sessions = O.grant.indicators[1];
    var years = 2026 - O.org.founded;
    var total = budgetTotal();
    var cfNeed = cofundSum();

    var head = document.createElement('div');
    head.className = 'ga-head';
    head.innerHTML =
      '<h1 class="o-h1">Перевірка вимог конкурсу</h1>' +
      '<p class="o-lead">' + esc(c.title) + ' · ' + esc(c.donor) + ' (' + esc(c.amount) + ')</p>';
    root.appendChild(head);

    var aiBox = document.createElement('div');
    aiBox.className = 'ga-ai-box';
    root.appendChild(aiBox);

    K.ask(
      aiBox,
      '<p>Два критерії конкурсу підтверджено автоматично за документами ГО «Обрій громади». Потрібне лише ваше рішення щодо <b>співфінансування 10% від суми запиту (' + esc(O.fmt.money(cfNeed)) + ' від ' + esc(O.fmt.money(total)) + ')</b> — найзручніший варіант уже підставлено.</p>',
      { think: 650, source: 'Профіль ГО «Обрій громади» · Грант PG-2026-114' }
    );

    var checks = document.createElement('div');
    checks.className = 'ga-checks';

    var c1 = document.createElement('section');
    c1.className = 'o-card ga-check';
    c1.innerHTML =
      '<div class="ga-check-head"><b>Реєстрація громадської організації ≥ 2 роки</b><span class="o-badge o-badge--ok">✓ Підтверджено</span></div>' +
      '<p class="ga-check-proof">ГО «Обрій громади» працює з ' + O.org.founded + ' року (' + years + ' років діяльності), команда ' + O.org.team + ' працівників і ' + O.org.volunteers + ' волонтерів.</p>' +
      '<span class="ga-src">' + K.icon('doc') + 'Джерело: Профіль ГО «Обрій громади»</span>';

    var c2 = document.createElement('section');
    c2.className = 'o-card ga-check';
    c2.innerHTML =
      '<div class="ga-check-head"><b>Досвід роботи з молоддю в громадах</b><span class="o-badge o-badge--ok">✓ Підтверджено</span></div>' +
      '<p class="ga-check-proof">Програма «Цифрова школа» (грант ' + esc(O.grant.id) + '): ' + teens.done + ' підлітків пройшли навчання, проведено ' + sessions.done + ' занять у 4 громадах (' + esc(O.org.communities.join(', ')) + ').</p>' +
      '<span class="ga-src">' + K.icon('doc') + 'Джерело: Показники гранту PG-2026-114 (III квартал)</span>';

    var c3 = document.createElement('section');
    c3.className = 'o-card ga-check';
    var cfHtml = COFUND_OPTIONS.map(function (opt) {
      var on = state.cofundId === opt.id;
      return (
        '<button type="button" class="ga-cofund-opt' + (on ? ' is-on' : '') + '" data-cofund="' + esc(opt.id) + '" aria-pressed="' + on + '">' +
          '<b>' + esc(opt.label) + '</b>' +
          '<span>' + esc(opt.desc) + '</span>' +
        '</button>'
      );
    }).join('');

    c3.innerHTML =
      '<div class="ga-check-head"><b>Співфінансування 10% від суми запиту (' + esc(O.fmt.money(cfNeed)) + ') — звідки покажемо?</b><span class="o-badge o-badge--warn">Рішення керівниці</span></div>' +
      '<p class="ga-check-proof">Розраховано від планового запиту гранту ' + esc(O.fmt.money(total)) + ' (ліміт конкурсу — ' + esc(O.fmt.money(capInfo.cap)) + '). Оберіть джерело співфінансування, яке помічник додасть у текст заявки й таблицю бюджету:</p>' +
      '<div class="ga-cofund-list" role="group" aria-label="Джерело співфінансування">' + cfHtml + '</div>';

    checks.appendChild(c1);
    checks.appendChild(c2);
    checks.appendChild(c3);
    root.appendChild(checks);

    c3.querySelectorAll('[data-cofund]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-cofund');
        if (state.cofundId !== id) {
          state.cofundId = id;
          /* Оновлюємо згадку про співфінансування в активностях чернетки */
          var fresh = defaultDraftFor(state.callId, state.cofundId);
          state.sections.activities = fresh.activities;
          save();
          c3.querySelectorAll('[data-cofund]').forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-on', active);
            b.setAttribute('aria-pressed', String(active));
          });
        }
      });
    });

    var actions = document.createElement('div');
    actions.className = 'o-actions';
    actions.innerHTML =
      '<button type="button" class="o-btn" id="btnToDraft">' + K.icon('spark') + '<span>Зібрати чернетку заявки</span></button>' +
      '<button type="button" class="o-btn o-btn--ghost" id="btnBackPick">' + K.icon('back') + '<span>Інший конкурс</span></button>';
    root.appendChild(actions);

    actions.querySelector('#btnToDraft').addEventListener('click', function () {
      setScreen('draft');
    });
    actions.querySelector('#btnBackPick').addEventListener('click', function () {
      setScreen('pick');
    });
  }

  /* ───── ЕКРАН 3: ЧЕРНЕТКА ЗАЯВКИ ───── */
  function countApproved() {
    return ['problem', 'goal', 'activities', 'budget'].filter(function (k) { return state.approved[k]; }).length;
  }

  function renderDraft() {
    renderSteps(2);
    var c = getCall(state.callId);
    var capInfo = CALL_CAPS[state.callId] || CALL_CAPS.g1;
    var cf = getCofund(state.cofundId);
    var total = budgetTotal();
    var cfVal = cofundSum();

    var head = document.createElement('div');
    head.className = 'ga-head';
    head.innerHTML =
      '<h1 class="o-h1">Чернетка грантової заявки</h1>' +
      '<p class="o-lead">Кожен розділ зібрано з даних «Обрію». Перевірте, відредагуйте за потреби й затвердіть перед вивантаженням у DOCX.</p>';
    root.appendChild(head);

    var aiBox = document.createElement('div');
    aiBox.className = 'ga-ai-box';
    root.appendChild(aiBox);

    K.ask(
      aiBox,
      '<p>Підготував 4 розділи заявки для конкурсу <b>«' + esc(c.title) + '»</b>. Бюджет сформовано за статтями минулого гранту (' + esc(O.fmt.money(total)) + ', у межах ліміту ' + esc(O.fmt.money(capInfo.cap)) + ') плюс співфінансування 10% від суми запиту (' + esc(O.fmt.money(cfVal)) + ' — ' + esc(cf.label.toLowerCase()) + ').</p>',
      { think: 700, source: 'Профіль «Обрію» · Грант PG-2026-114 · Показники за III квартал' }
    );

    var prog = document.createElement('div');
    prog.className = 'ga-progress-row';
    prog.id = 'approveProgress';
    prog.innerHTML =
      '<span>Перевірка керівницею: <b id="approvedCount">' + countApproved() + ' з 4 розділів</b> затверджено</span>' +
      '<span class="o-badge o-badge--ai">Джерела підписані під кожним блоком</span>';
    root.appendChild(prog);

    var sections = document.createElement('div');
    sections.className = 'ga-sections';

    var textSpecs = [
      {
        key: 'problem',
        title: 'Опис проблеми',
        source: 'Профіль ГО «Обрій громади» · місія та 4 громади (Миколаїв, Очаків, Нова Одеса, Воскресенське)'
      },
      {
        key: 'goal',
        title: 'Мета й очікувані показники',
        source: 'Показники гранту PG-2026-114 (87/120 підлітків, 54% дівчат, 4 громади)'
      },
      {
        key: 'activities',
        title: 'Запланована діяльність',
        source: 'Календар заходів «Цифрової школи» · обране співфінансування'
      }
    ];

    function finishBtnLabel(n) {
      var rem = 4 - n;
      if (rem <= 0) return 'Перейти до завантаження DOCX';
      if (rem === 4) return 'Затвердити всі 4 розділи і перейти до DOCX';
      return 'Затвердити решту (' + rem + ') і перейти';
    }

    function approveBtnHtml(ok, defaultLabel) {
      return ok
        ? '<span>Скасувати затвердження</span>'
        : K.icon('check') + '<span>' + defaultLabel + '</span>';
    }

    function updateProgressUi() {
      var n = countApproved();
      var el = document.getElementById('approvedCount');
      if (el) el.textContent = n + ' з 4 розділів';
      var nextBtn = document.getElementById('btnFinishDraft');
      if (nextBtn) {
        nextBtn.querySelector('span').textContent = finishBtnLabel(n);
      }
    }

    textSpecs.forEach(function (spec) {
      var isOk = !!state.approved[spec.key];
      var sec = document.createElement('section');
      sec.className = 'o-card ga-sec' + (isOk ? ' is-approved' : '');
      sec.setAttribute('data-sec', spec.key);
      sec.innerHTML =
        '<div class="ga-sec-head">' +
          '<label class="ga-sec-title" for="ta_' + spec.key + '">' + esc(spec.title) + '</label>' +
          '<span class="o-badge ' + (isOk ? 'o-badge--ok' : 'o-badge--warn') + '" data-badge="' + spec.key + '">' + (isOk ? '✓ Затверджено' : 'На перевірці') + '</span>' +
        '</div>' +
        '<textarea class="o-textarea o-prefilled ga-sec-textarea" id="ta_' + spec.key + '">' + esc(state.sections[spec.key]) + '</textarea>' +
        '<div class="ga-sec-foot">' +
          '<span class="ga-src">' + K.icon('doc') + esc(spec.source) + '</span>' +
          '<button type="button" class="o-btn o-btn--sm ' + (isOk ? 'o-btn--ghost' : 'o-btn--sun') + '" data-approve="' + spec.key + '">' +
            approveBtnHtml(isOk, 'Затвердити розділ') +
          '</button>' +
        '</div>';

      var ta = sec.querySelector('textarea');
      ta.addEventListener('input', function () {
        state.sections[spec.key] = ta.value;
        autoGrow(ta);
        save();
      });

      var btn = sec.querySelector('[data-approve]');
      btn.addEventListener('click', function () {
        state.approved[spec.key] = !state.approved[spec.key];
        var ok = state.approved[spec.key];
        sec.classList.toggle('is-approved', ok);
        var badge = sec.querySelector('[data-badge]');
        badge.className = 'o-badge ' + (ok ? 'o-badge--ok' : 'o-badge--warn');
        badge.textContent = ok ? '✓ Затверджено' : 'На перевірці';
        btn.className = 'o-btn o-btn--sm ' + (ok ? 'o-btn--ghost' : 'o-btn--sun');
        btn.innerHTML = approveBtnHtml(ok, 'Затвердити розділ');
        save();
        updateProgressUi();
        if (ok) D.toast('Розділ «' + spec.title + '» затверджено');
      });

      sections.appendChild(sec);
    });

    /* Розділ 4: Бюджет */
    var budOk = !!state.approved.budget;
    var budSec = document.createElement('section');
    budSec.className = 'o-card ga-sec' + (budOk ? ' is-approved' : '');
    budSec.setAttribute('data-sec', 'budget');

    var rowsHtml = state.budget.map(function (row, idx) {
      return (
        '<tr>' +
          '<td><label for="bud_' + idx + '">' + esc(row.name) + '</label></td>' +
          '<td class="ga-num"><input type="text" inputmode="numeric" class="ga-budget-input" id="bud_' + idx + '" data-bud-idx="' + idx + '" value="' + esc(formatNum(row.amount)) + '" aria-label="Сума для статті ' + esc(row.name) + '"></td>' +
        '</tr>'
      );
    }).join('');

    budSec.innerHTML =
      '<div class="ga-sec-head">' +
        '<h2 class="ga-sec-title">Бюджет проєкту за статтями</h2>' +
        '<span class="o-badge ' + (budOk ? 'o-badge--ok' : 'o-badge--warn') + '" data-badge="budget">' + (budOk ? '✓ Затверджено' : 'На перевірці') + '</span>' +
      '</div>' +
      '<div class="o-scroll-x">' +
        '<table class="o-table">' +
          '<thead><tr><th>Стаття витрат</th><th class="ga-num">Сума, грн</th></tr></thead>' +
          '<tbody>' +
            rowsHtml +
            '<tr class="ga-total-row"><td>Запит гранту (ліміт ' + esc(O.fmt.money(capInfo.cap)) + ')</td><td class="ga-num" id="budGrantSum">' + esc(O.fmt.money(total)) + '</td></tr>' +
            '<tr class="ga-cofund-row"><td>Співфінансування 10% від суми запиту (' + esc(cf.label) + ')</td><td class="ga-num" id="budCofundSum">' + esc(O.fmt.money(cfVal)) + '</td></tr>' +
            '<tr class="ga-total-row"><td>Загальний бюджет проєкту</td><td class="ga-num" id="budGrandSum">' + esc(O.fmt.money(total + cfVal)) + '</td></tr>' +
          '</tbody>' +
        '</table>' +
      '</div>' +
      '<div class="ga-cap-warn" id="budCapWarn" ' + (total <= capInfo.cap ? 'hidden' : '') + '>Сума запиту перевищує ліміт конкурсу (' + esc(O.fmt.money(capInfo.cap)) + '). Зменште витрати перед подачею.</div>' +
      '<div class="ga-sec-foot">' +
        '<span class="ga-src">' + K.icon('doc') + 'Джерело: Бюджет гранту PG-2026-114 · п. 4.2, п. 4.5 грантової угоди</span>' +
        '<button type="button" class="o-btn o-btn--sm ' + (budOk ? 'o-btn--ghost' : 'o-btn--sun') + '" data-approve="budget">' +
          approveBtnHtml(budOk, 'Затвердити бюджет') +
        '</button>' +
      '</div>';

    budSec.querySelectorAll('[data-bud-idx]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var idx = Number(inp.getAttribute('data-bud-idx'));
        var val = parseNum(inp.value);
        state.budget[idx].amount = val;
        var sum = budgetTotal();
        var cfNow = cofundSum();
        budSec.querySelector('#budGrantSum').textContent = O.fmt.money(sum);
        budSec.querySelector('#budCofundSum').textContent = O.fmt.money(cfNow);
        budSec.querySelector('#budGrandSum').textContent = O.fmt.money(sum + cfNow);
        budSec.querySelector('#budCapWarn').hidden = sum <= capInfo.cap;
        save();
      });
      inp.addEventListener('blur', function () {
        var idx = Number(inp.getAttribute('data-bud-idx'));
        inp.value = formatNum(state.budget[idx].amount);
      });
    });

    var budBtn = budSec.querySelector('[data-approve="budget"]');
    budBtn.addEventListener('click', function () {
      state.approved.budget = !state.approved.budget;
      var ok = state.approved.budget;
      budSec.classList.toggle('is-approved', ok);
      var badge = budSec.querySelector('[data-badge="budget"]');
      badge.className = 'o-badge ' + (ok ? 'o-badge--ok' : 'o-badge--warn');
      badge.textContent = ok ? '✓ Затверджено' : 'На перевірці';
      budBtn.className = 'o-btn o-btn--sm ' + (ok ? 'o-btn--ghost' : 'o-btn--sun');
      budBtn.innerHTML = approveBtnHtml(ok, 'Затвердити бюджет');
      save();
      updateProgressUi();
      if (ok) D.toast('Бюджет затверджено');
    });

    sections.appendChild(budSec);
    root.appendChild(sections);

    autoGrowAll();
    if (window.requestAnimationFrame) window.requestAnimationFrame(autoGrowAll);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(autoGrowAll);

    var actions = document.createElement('div');
    actions.className = 'o-actions';
    actions.innerHTML =
      '<button type="button" class="o-btn" id="btnFinishDraft">' + K.icon('check') + '<span>' +
        finishBtnLabel(countApproved()) +
      '</span></button>' +
      '<button type="button" class="o-btn o-btn--ghost" id="btnBackCheck">' + K.icon('back') + '<span>Назад до вимог</span></button>';
    root.appendChild(actions);

    actions.querySelector('#btnFinishDraft').addEventListener('click', function () {
      var sum = budgetTotal();
      if (sum > capInfo.cap) {
        D.toast('Сума бюджету перевищує ліміт конкурсу', { error: true });
        return;
      }
      state.approved = { problem: true, goal: true, activities: true, budget: true };
      setScreen('export');
      D.toast('Усі розділи заявки затверджено');
    });

    actions.querySelector('#btnBackCheck').addEventListener('click', function () {
      setScreen('check');
    });
  }

  /* ───── DOCX BUILDER (JSZip + WordprocessingML, без мережі) ───── */
  function xmlEsc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function wPara(text, o) {
    o = o || {};
    var pPr = '';
    if (o.center || o.spaceBefore || o.spaceAfter) {
      pPr = '<w:pPr>' +
        (o.center ? '<w:jc w:val="center"/>' : '') +
        ((o.spaceBefore || o.spaceAfter) ? '<w:spacing w:before="' + (o.spaceBefore || 0) + '" w:after="' + (o.spaceAfter || 100) + '"/>' : '') +
        '</w:pPr>';
    }
    var rPr = '<w:rPr>' +
      (o.bold ? '<w:b/>' : '') +
      (o.color ? '<w:color w:val="' + o.color + '"/>' : '') +
      '<w:sz w:val="' + (o.size || 22) + '"/>' +
      '</w:rPr>';
    return '<w:p>' + pPr + '<w:r>' + rPr + '<w:t xml:space="preserve">' + xmlEsc(text) + '</w:t></w:r></w:p>';
  }

  function wMultiline(text) {
    return String(text || '').split('\n').map(function (line) {
      return wPara(line, { size: 22, spaceAfter: 100 });
    }).join('');
  }

  function wTable(head, rows, widths) {
    var cell = function (t, w, bold, fill) {
      return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' +
        (fill ? '<w:shd w:val="clear" w:color="auto" w:fill="' + fill + '"/>' : '') +
        '</w:tcPr>' + wPara(t, { bold: bold, size: 20 }) + '</w:tc>';
    };
    var border = '<w:tblBorders>' +
      ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (b) {
        return '<w:' + b + ' w:val="single" w:sz="4" w:color="B8C4D4"/>';
      }).join('') +
      '</w:tblBorders>';
    var totalW = widths.reduce(function (a, b) { return a + b; }, 0);
    return '<w:tbl><w:tblPr><w:tblW w:w="' + totalW + '" w:type="dxa"/>' + border + '</w:tblPr>' +
      '<w:tblGrid>' + widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join('') + '</w:tblGrid>' +
      '<w:tr>' + head.map(function (h, i) { return cell(h, widths[i], true, 'E4EEF8'); }).join('') + '</w:tr>' +
      rows.map(function (r) {
        return '<w:tr>' + r.cells.map(function (x, i) { return cell(x, widths[i], r.bold, r.fill); }).join('') + '</w:tr>';
      }).join('') +
      '</w:tbl>';
  }

  function buildDocxBlob() {
    var c = getCall(state.callId);
    var cf = getCofund(state.cofundId);
    var total = budgetTotal();
    var cfVal = cofundSum();

    var rows = state.budget.map(function (r, idx) {
      return { cells: [String(idx + 1), r.name, O.fmt.money(r.amount)] };
    });
    rows.push({ cells: ['', 'Разом запит гранту', O.fmt.money(total)], bold: true, fill: 'E4EEF8' });
    rows.push({ cells: ['', 'Співфінансування 10% від суми запиту (' + cf.label + ')', O.fmt.money(cfVal)], fill: 'FFF6E8' });
    rows.push({ cells: ['', 'Загальний бюджет проєкту', O.fmt.money(total + cfVal)], bold: true, fill: 'E4EEF8' });

    var body =
      wPara('Демо-документ · вигадані дані', { size: 18, color: '6A6880', center: true, spaceAfter: 160 }) +
      wPara('ГРАНТОВА ЗАЯВКА', { bold: true, size: 30, color: '1F3A5F', center: true, spaceAfter: 80 }) +
      wPara(c.title, { bold: true, size: 26, center: true, spaceAfter: 160 }) +
      wPara('Заявник: ' + O.org.name + ' (' + O.org.city + ', ' + O.org.region + ', код ' + O.org.code + ')', { size: 20 }) +
      wPara('Донор: ' + c.donor + ' · Дедлайн подачі: ' + O.fmt.dateNum(c.deadline), { size: 20 }) +
      wPara('Затвердила: Олена Мирошник, голова організації · Дата підготовки: ' + O.fmt.dateNum(O.today), { size: 20, spaceAfter: 200 }) +

      wPara('1. Опис проблеми', { bold: true, size: 24, color: '1F3A5F', spaceBefore: 160, spaceAfter: 80 }) +
      wMultiline(state.sections.problem) +

      wPara('2. Мета й очікувані показники', { bold: true, size: 24, color: '1F3A5F', spaceBefore: 160, spaceAfter: 80 }) +
      wMultiline(state.sections.goal) +

      wPara('3. Запланована діяльність та співфінансування', { bold: true, size: 24, color: '1F3A5F', spaceBefore: 160, spaceAfter: 80 }) +
      wMultiline(state.sections.activities) +

      wPara('4. Бюджет проєкту', { bold: true, size: 24, color: '1F3A5F', spaceBefore: 180, spaceAfter: 100 }) +
      wTable(['№', 'Стаття витрат', 'Сума'], rows, [700, 6200, 2300]) +

      wPara('Демо-документ · вигадані дані · Сформовано в робочому просторі ГО «Обрій громади».', { size: 18, color: '6A6880', spaceBefore: 240 });

    var docXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
      body +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="850" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>' +
      '</w:body></w:document>';

    var zip = new window.JSZip();
    zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
    zip.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    zip.file('word/document.xml', docXml);
    return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }

  /* ───── ЕКРАН 4: ГОТОВА ЗАЯВКА І DOCX ───── */
  function renderExport() {
    renderSteps(3);
    var c = getCall(state.callId);
    var capInfo = CALL_CAPS[state.callId] || CALL_CAPS.g1;
    var cf = getCofund(state.cofundId);
    var total = budgetTotal();
    var cfVal = cofundSum();

    var head = document.createElement('div');
    head.className = 'ga-head';
    head.innerHTML =
      '<h1 class="o-h1">Заявка затверджена й готова до подачі</h1>' +
      '<p class="o-lead">Файл сформовано за структурою конкурсу з вашими правками та кошторисом.</p>';
    root.appendChild(head);

    var banner = document.createElement('div');
    banner.className = 'ga-done-banner';
    banner.setAttribute('role', 'status');
    banner.innerHTML = K.icon('check') + '<span>Усі 4 розділи перевірено й затверджено · Олена Мирошник (' + esc(O.fmt.dateNum(O.today)) + ')</span>';
    root.appendChild(banner);

    var actions = document.createElement('div');
    actions.className = 'o-actions';
    actions.innerHTML =
      '<button type="button" class="o-btn" id="btnDownloadDocx">' + K.icon('download') + '<span>Завантажити DOCX</span></button>' +
      '<button type="button" class="o-btn o-btn--ghost" id="btnBackDraft">' + K.icon('back') + '<span>Повернутись до редагування</span></button>';
    root.appendChild(actions);

    var sheet = document.createElement('article');
    sheet.className = 'ga-doc-sheet';
    sheet.innerHTML =
      '<span class="ga-doc-mark">Демо-документ · вигадані дані · ' + esc(capInfo.docName) + '</span>' +
      '<h2 class="o-h2">' + esc(c.title) + '</h2>' +
      '<div class="ga-doc-meta">' +
        '<div><span>Заявник</span><b>' + esc(O.org.name) + '</b></div>' +
        '<div><span>Донор</span><b>' + esc(c.donor) + '</b></div>' +
        '<div><span>Запит гранту</span><b>' + esc(O.fmt.money(total)) + ' (ліміт ' + esc(O.fmt.money(capInfo.cap)) + ')</b></div>' +
        '<div><span>Співфінансування (10% від запиту)</span><b>' + esc(O.fmt.money(cfVal)) + ' · ' + esc(cf.label) + '</b></div>' +
      '</div>' +
      '<div class="ga-doc-sec"><h3>Опис проблеми</h3><p>' + esc(state.sections.problem) + '</p></div>' +
      '<div class="ga-doc-sec"><h3>Мета й очікувані показники</h3><p>' + esc(state.sections.goal) + '</p></div>' +
      '<div class="ga-doc-sec"><h3>Запланована діяльність</h3><p>' + esc(state.sections.activities) + '</p></div>' +
      '<div class="ga-doc-sec"><h3>Бюджет (' + state.budget.length + ' статей · разом ' + esc(O.fmt.money(total + cfVal)) + ')</h3>' +
        '<p>' + state.budget.map(function (r) { return '• ' + esc(r.name) + ' — ' + esc(O.fmt.money(r.amount)); }).join('\n') + '</p>' +
      '</div>';
    root.appendChild(sheet);

    var dlBtn = actions.querySelector('#btnDownloadDocx');
    dlBtn.addEventListener('click', function () {
      dlBtn.disabled = true;
      buildDocxBlob().then(function (blob) {
        D.download(blob, capInfo.docName);
        D.toast('Завантажено ' + capInfo.docName);
      }).catch(function (e) {
        D.toast('Помилка формування DOCX: ' + e.message, { error: true });
      }).then(function () {
        dlBtn.disabled = false;
      });
    });

    actions.querySelector('#btnBackDraft').addEventListener('click', function () {
      setScreen('draft');
    });
  }

  function render() {
    root.innerHTML = '';
    if (state.screen === 'check') renderCheck();
    else if (state.screen === 'draft') renderDraft();
    else if (state.screen === 'export') renderExport();
    else renderPick();
  }

  Stage.action('prefill', function () {
    state = defaultState();
    save();
    render();
    D.toast('Обрано конкурс «Освітні ініціативи громад 2027» — тисніть «Перевірити вимоги конкурсу»');
    var primary = document.getElementById('btnToCheck');
    if (primary) primary.focus();
  });

  window.addEventListener('resize', autoGrowAll);

  load();
  render();
  Stage.state(state.screen);
})();
