/* Локальна збірка станів shop_btn_buy за гайдами «Ліхтар Games». */
(function () {
  'use strict';

  const { LIKHTAR: L, OKit: K, NGODemo: D, NGOStage: stage } = window;
  const store = D.store('pp-it-states');
  const root = document.querySelector('#screen');
  const component = L.components.find(name => name === 'shop_btn_buy');
  const steps = ['Компонент', 'Стани', 'Аркуш'];
  const mark = 'Демо-документ · вигадані дані';
  const radius = L.tokens.radius.find(token => token.name === 'radius/button');
  const type = L.tokens.type.find(token => token.name === 'type/button');
  const colors = Object.fromEntries(L.tokens.color.map(token => [token.name, token.hex]));
  // Окремий темний відтінок потрібен для контрасту на основному зеленому.
  colors['color/ink-strong'] = '#23180E';
  const minContrast = 4.5;
  const minTarget = 88;
  const target = { width: 216, height: 96 };
  const initialInk = 'color/ink';
  const fixedInk = 'color/bg';
  const sources = ['g-btn', 'g-color', 'g-name', 'g-tone'].map(id => L.guide(id).doc);
  const states = {
    default: { title: 'Звичайний', text: 'Забрати набір', fill: 'color/primary', ink: 'color/ink-strong' },
    pressed: { title: 'Натиснутий', text: 'Забрати набір', fill: 'color/primary-dark' },
    disabled: { title: 'Неактивний', text: 'Зачекай', fill: 'color/bg', ink: 'color/ink' },
    locked: { title: 'Заблокований', text: 'Відкрий на 8', fill: 'color/accent', ink: 'color/ink' }
  };

  const saved = store.get() || {};
  const state = {
    view: ['component', 'review', 'export'].includes(saved.view) ? saved.view : 'component',
    checked: saved.checked === true,
    pressedInk: saved.pressedInk === fixedInk ? fixedInk : initialInk
  };
  if (state.view === 'export' && (!state.checked || !report().every(row => row.passed))) state.view = 'review';

  function luminance(hex) {
    const channels = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
    const [red, green, blue] = channels.map(value => value <= 0.04045
      ? value / 12.92
      : ((value + 0.055) / 1.055) ** 2.4);
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  }

  function report() {
    return L.buttonStates.map(id => {
      const item = states[id];
      const ink = item.ink || state.pressedInk;
      const a = luminance(colors[item.fill]);
      const b = luminance(colors[ink]);
      const contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      const touchPassed = Math.min(target.width, target.height) >= minTarget;
      return {
        ...item, id, ink, layer: component + '_' + id, contrast, touchPassed,
        passed: touchPassed && contrast >= minContrast
      };
    });
  }

  function ratio(value) {
    return value.toFixed(2).replace('.', ',') + ':1';
  }

  function render(viewMarkup) {
    root.innerHTML = '<nav class="st-steps"></nav><div class="st-view">' + viewMarkup + '</div>';
    K.steps(root.querySelector('.st-steps'), steps, ['component', 'review', 'export'].indexOf(state.view));
    stage.state(state.view);
  }

  function componentView() {
    render(`
      <h1 class="o-h1" tabindex="-1">Кнопка зимового магазину</h1>
      <p class="o-lead">Зберіть чотири стани компонента за правилами «Ліхтар Games».</p>
      <section class="o-card st-brief">
        <div>
          <p class="o-label">Компонент</p>
          <h2 class="o-h2"><code>${component}</code></h2>
        </div>
        <dl class="st-specs">
          <div><dt>Екран</dt><dd>${L.screens[0].title}</dd></div>
          <div><dt>Зона дотику</dt><dd>Від ${minTarget} × ${minTarget} пкс</dd></div>
          <div><dt>Контраст тексту</dt><dd>Від 4,5:1</dd></div>
          <div><dt>Радіус і шрифт</dt><dd>${radius.value} пкс · ${type.value}</dd></div>
        </dl>
      </section>
      <div class="o-actions st-actions">
        <button type="button" class="o-btn st-primary" data-generate>${K.icon('spark')} Зібрати стани</button>
      </div>`);
  }

  function buttonArt(row) {
    const inset = row.id === 'pressed' ? 6 : 0;
    const lock = row.id === 'locked'
      ? '<g fill="none" stroke="currentColor" stroke-width="2"><rect x="26" y="45" width="15" height="13" rx="3"/><path d="M29 45v-4a4.5 4.5 0 0 1 9 0v4"/></g>'
      : '';
    return `
      <rect x="2" y="2" width="${target.width}" height="${target.height}" rx="14" fill="none" stroke="#8293A8"
        stroke-width="1.5" stroke-dasharray="5 4"/>
      <g transform="translate(0 ${inset})" color="${colors[row.ink]}">
        <rect x="10" y="19" width="200" height="56" rx="${radius.value}" fill="${colors[row.fill]}"
          stroke="${row.id === 'disabled' ? '#C4B6A3' : colors[row.fill]}"/>
        ${lock}
        <text x="${row.id === 'locked' ? 120 : 110}" y="48" text-anchor="middle" dominant-baseline="central"
          font-family="system-ui,sans-serif" font-size="21" font-weight="750" fill="currentColor">${row.text}</text>
      </g>`;
  }

  function renderCards() {
    root.querySelector('.st-grid').innerHTML = report().map(row => `
      <article class="o-card st-card" data-card="${row.id}">
        <h2>${row.title}</h2>
        <code>${row.layer}</code>
        <svg viewBox="0 0 220 100" role="img" aria-label="${row.title} стан. Текст «${row.text}». Зона дотику ${target.width} на ${target.height} пікселів.">
          ${buttonArt(row)}
        </svg>
        ${state.checked ? `<div class="st-metrics">
          <span class="o-badge o-badge--${row.contrast >= minContrast ? 'ok' : 'bad'}">Контраст ${ratio(row.contrast)}</span>
          <span>${row.touchPassed ? '✓' : '!'} ${target.width} × ${target.height} пкс</span>
        </div>` : ''}
      </article>`).join('');
  }

  function updateReview() {
    renderCards();
    const rows = report();
    const pressed = rows.find(row => row.id === 'pressed');
    const failed = rows.filter(row => !row.passed).length;
    root.querySelector('[data-audit]').textContent = failed
      ? 'Зони дотику: 4 з 4 · Контраст: ' + (rows.length - failed) + ' з ' + rows.length
      : 'Зони дотику й контраст: 4 з 4';
    root.querySelector('[data-pressed-ratio]').textContent = ratio(pressed.contrast);
    root.querySelector('[data-approve]').disabled = !state.checked || failed > 0;
  }

  async function reviewView(generating) {
    render(`
      <h1 class="o-h1" tabindex="-1">Стани <code>${component}</code></h1>
      <div class="st-review">
        <div class="st-grid" ${generating ? 'hidden' : ''}></div>
        <section class="st-panel" aria-label="Збірка й перевірка">
          <div class="st-chat"></div>
          <div class="o-card st-checks" ${generating ? 'hidden' : ''}>
            <h2 class="o-h2">Перевірка за гайдами</h2>
            <p class="o-muted" data-check-status>Контраст від 4,5:1 та зона дотику від ${minTarget} × ${minTarget} пкс.</p>
            <button type="button" class="o-btn st-primary" data-check ${state.checked ? 'hidden' : ''}>Перевірити стани</button>
            <div class="st-editor" ${state.checked ? '' : 'hidden'}>
              <p class="st-audit" data-audit role="status"></p>
              <label class="o-field">
                <span>Текст у натиснутому стані</span>
                <select class="o-select" data-ink ${state.checked ? '' : 'disabled'}>
                  <option value="${initialInk}">Темний · ${colors[initialInk]}</option>
                  <option value="${fixedInk}" ${state.pressedInk === fixedInk ? 'selected' : ''}>Кремовий · ${colors[fixedInk]}</option>
                </select>
              </label>
              <p class="o-muted" aria-live="polite">Контраст тексту: <strong data-pressed-ratio></strong></p>
              <button type="button" class="o-btn o-btn--sun st-primary" data-approve disabled>${K.icon('check')} Затвердити стани</button>
            </div>
          </div>
        </section>
      </div>`);
    const chat = root.querySelector('.st-chat');
    if (generating) {
      focusHeading();
      await K.ask(chat, '<p>Зібрав чотири стани за палітрою, типографікою та правилами назв шарів. Пунктир показує зону дотику в макеті гри.</p>',
        { think: 810, source: sources.join(' · ') });
      root.querySelector('.st-grid').hidden = false;
      root.querySelector('.st-checks').hidden = false;
    }
    updateReview();
  }

  async function checkStates(button) {
    button.disabled = true;
    const chat = root.querySelector('.st-chat');
    const pressed = report().find(row => row.id === 'pressed');
    chat.replaceChildren();
    await K.ask(chat, `<p>Усі зони дотику відповідають гайду. Початковий контраст натиснутої кнопки — <b>${ratio(pressed.contrast)}</b> за мінімуму 4,5:1. Для правки підійде кремовий токен.</p>`,
      { think: 850, source: sources.slice(0, 2).join(' · ') });
    state.checked = true;
    store.set(state);
    button.hidden = true;
    root.querySelector('.st-editor').hidden = false;
    root.querySelector('[data-ink]').disabled = false;
    updateReview();
    if (!document.body.classList.contains('ot-on')) root.querySelector('[data-ink]').focus();
  }

  function exportView() {
    render(`
      <h1 class="o-h1" tabindex="-1">Стани готові до передачі</h1>
      <div class="o-actions st-actions">
        <button type="button" class="o-btn o-btn--sun st-primary" data-png>${K.icon('download')} Завантажити PNG</button>
        <button type="button" class="o-btn st-primary" data-json>${K.icon('download')} Завантажити JSON</button>
        <button type="button" class="o-btn o-btn--ghost" data-review>Повернутися до перевірки</button>
      </div>
      <p class="st-download-status o-muted" role="status"></p>
      <div class="st-sheet">
        <p class="o-demo-mark">${mark}</p>
        <h2 class="o-h2" data-sheet-title>Аркуш станів · <code>${component}</code></h2>
        <p class="o-muted">Затвердила Анна Руденко · ${L.fmt.dateNum(L.today)}</p>
        <div class="st-grid"></div>
      </div>`);
    renderCards();
  }

  function focusHeading() {
    window.scrollTo(0, 0);
    root.querySelector('h1').focus({ preventScroll: true });
  }

  function view(next) {
    state.view = next;
    store.set(state);
    if (next === 'review') reviewView(!state.checked);
    else exportView();
    focusHeading();
  }

  function pngSource() {
    const rows = report().map((row, index) => `
      <g transform="translate(${44 + (index % 2) * 464} ${156 + Math.floor(index / 2) * 230})">
        <rect width="448" height="214" rx="18" fill="#FFFFFF" stroke="#CED9E7"/>
        <text x="20" y="34" font-size="23" font-weight="700">${row.title}</text>
        <text x="20" y="59" font-family="monospace" font-size="15" fill="#40556F">${row.layer}</text>
        <g transform="translate(114 68)">${buttonArt(row)}</g>
        <text x="20" y="192" font-size="17" fill="#205F39">✓ Контраст ${ratio(row.contrast)} · Дотик ${target.width} × ${target.height} пкс</text>
      </g>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="672" viewBox="0 0 1000 672">
      <rect width="1000" height="672" fill="#F2F6FB"/>
      <g font-family="system-ui,sans-serif" fill="#172233">
        <text x="44" y="44" font-size="16" fill="#40556F">${mark} · Ліхтар Games · Garden Merge 2.4</text>
        <text x="44" y="91" font-size="36" font-weight="750">Стани кнопки «Забрати набір»</text>
        <text x="44" y="126" font-size="17" fill="#40556F">Затвердила Анна Руденко · ${L.fmt.dateNum(L.today)} · ${component}</text>
        ${rows}
        <text x="44" y="643" font-size="16" fill="#40556F">UI-гайд, р. 2 «Кнопки» · Бренд-гайд, р. 4 «Колір» · Пороги 88 × 88 пкс і 4,5:1</text>
      </g>
    </svg>`;
  }

  async function downloadPng(button) {
    button.disabled = true;
    const status = root.querySelector('.st-download-status');
    try {
      const image = new Image();
      image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(pngSource());
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = 2000;
      canvas.height = 1344;
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('PNG');
      D.download(blob, component + '_states_DEMO.png');
      status.textContent = 'PNG завантажено.';
      status.setAttribute('data-png-ready', '');
    } catch (error) {
      status.textContent = 'Не вдалося зібрати PNG. Спробуйте ще раз.';
    } finally {
      button.disabled = false;
    }
  }

  function downloadJson() {
    const rows = report();
    const data = {
      notice: mark,
      component,
      approvedBy: L.person('anna').name,
      date: L.today,
      sources,
      limits: { contrast: minContrast, touchWidthPx: minTarget, touchHeightPx: minTarget },
      tokens: {
        colors: Object.fromEntries([...new Set(rows.flatMap(row => [row.fill, row.ink]))].map(key => [key, colors[key]])),
        radius, type
      },
      states: rows.map(row => ({
        id: row.id, layer: row.layer, text: row.text, fill: row.fill, textColor: row.ink,
        touchAreaPx: target, contrast: Number(row.contrast.toFixed(2)), passed: row.passed
      }))
    };
    D.download(new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' }), component + '_tokens_DEMO.json');
    root.querySelector('.st-download-status').textContent = 'JSON завантажено.';
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.matches('[data-generate], [data-review]')) view('review');
    else if (button.matches('[data-check]')) checkStates(button);
    else if (button.matches('[data-approve]') && state.checked && report().every(row => row.passed)) view('export');
    else if (button.matches('[data-png]')) downloadPng(button);
    else if (button.matches('[data-json]')) downloadJson();
  });
  root.addEventListener('change', event => {
    if (!event.target.matches('[data-ink]')) return;
    state.pressedInk = event.target.value;
    store.set(state);
    updateReview();
  });

  if (state.view === 'review') reviewView(false);
  else if (state.view === 'export') exportView();
  else componentView();
})();
