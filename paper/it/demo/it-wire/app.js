/* Вайрфрейми зимового магазину. Схеми екранів і PNG використовують ту саму геометрію. */
(function () {
  'use strict';

  const { LIKHTAR: L, OKit: K, NGODemo: D, NGOStage: stage } = window;
  const store = D.store('pp-it-wire');
  const root = document.getElementById('screen');
  const steps = ['ТЗ', 'Розкладки', 'Правка', 'Аркуш'];
  const views = ['brief', 'options', 'refine', 'export'];
  const mark = 'Демо-документ · вигадані дані';
  const source = 'ТЗ b1 «Зимовий магазин 2.4» · ' + L.guide('g-btn').doc;
  const devices = { iphone: { name: 'iPhone', w: 390, h: 844 }, ipad: { name: 'iPad', w: 1024, h: 768 } };
  const packs = [
    { name: 'Малий', contents: '250 монет', price: 49 },
    { name: 'Середній', contents: '700 монет', price: 129 },
    { name: 'Великий', contents: '1500 монет', price: 249 }
  ];
  const variants = {
    A: { name: 'А', title: 'Вертикальний список', why: 'У рядках вистачає місця для опису наборів. Ціни читаються згори вниз.' },
    B: { name: 'Б', title: 'Три колонки', why: 'Три ціни видно поруч. Середній набір і позначка вигоди привертають увагу першими.' },
    C: { name: 'В', title: 'Великий набір угорі', why: 'Широка картка веде до великого набору. Дві менші пропозиції видно нижче.' }
  };
  const saved = store.get() || {};
  const state = {
    i: views[saved.i] ? saved.i : 0,
    picked: Object.hasOwn(variants, saved.picked) ? saved.picked : 'B',
    device: saved.device === 'ipad' ? 'ipad' : 'iphone',
    prompt: typeof saved.prompt === 'string' ? saved.prompt : '',
    edited: saved.edited === true,
    badgeRaised: saved.badgeRaised ?? (saved.edited === true)
  };

  function layout(id, w, h, enlarged) {
    const margin = w === 390 ? 15 : 44;
    const gap = w === 390 ? 10 : 20;
    const available = w - margin * 2;
    if (id === 'A') {
      const rowGap = 22;
      const base = Math.min(150, (h - 235 - rowGap * 2) / 3);
      const middle = enlarged ? Math.round(base * 1.18) : base;
      return [base, middle, base].map((height, index) => ({
        x: margin, y: 148 + (index === 2 ? base + middle + 2 * rowGap : index * (base + rowGap)),
        width: available, height
      }));
    }
    if (id === 'C') {
      const middle = (available - gap) * (enlarged ? 0.55 : 0.5);
      return [
        { x: margin, y: 401, width: available - middle - gap, height: 248 },
        { x: margin + available - middle, y: enlarged ? 376 : 401, width: middle, height: enlarged ? 293 : 248 },
        { x: margin, y: 148, width: available, height: 203 }
      ];
    }
    const middle = Math.round(available * (enlarged ? 0.44 : 0.36));
    const side = (available - middle - gap * 2) / 2;
    const height = enlarged ? 354 : 300;
    return [
      { x: margin, y: 262, width: side, height: 276 },
      { x: margin + side + gap, y: 538 - height, width: middle, height },
      { x: w - margin - side, y: 262, width: side, height: 276 }
    ];
  }

  function rect(x, y, w, h, r, fill, stroke = 'none') {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
  }

  function label(x, y, value, size, color, weight = 400) {
    return `<text x="${x}" y="${y}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="${size}" font-weight="${weight}" fill="${color}">${D.esc(value)}</text>`;
  }

  function packArt(box, index, id, badgeRaised) {
    const { x, y, width, height } = box;
    const pack = packs[index];
    const mid = index === 1;
    const wide = id === 'A' || (id === 'C' && index === 2);
    const center = x + width / 2;
    const targetWidth = Math.min(width, 128);
    const targetX = wide ? x + width - targetWidth - 12 : center - targetWidth / 2;
    const targetY = wide ? y + (height - 96) / 2 : y + height - 96;
    const contentX = wide ? x + (width - targetWidth) / 2 : center;
    const accent = ['#D8E6F4', '#FFDC8F', '#D3EBD7'][index];
    const badgeY = badgeRaised ? y - 18 : y + 9;
    return [
      rect(x, y, width, height, 13, mid ? '#FFF6E3' : '#FFFFFF', mid ? '#D38522' : '#9FB1C8'),
      mid ? rect(contentX - 34, badgeY, 68, 25, 9, '#FFB627') + label(contentX, badgeY + 17, 'Вигідно', 13, '#3B2A1A', 700) : '',
      label(contentX, y + (mid ? 55 : 32), pack.name, 15, '#1F3A5F', 750),
      wide ? '' : `<circle cx="${contentX}" cy="${y + 103}" r="${mid ? 26 : 18}" fill="${accent}"/>`,
      label(contentX, y + (wide ? (mid ? 81 : 60) : 149), pack.contents, 12, '#40556F', 600),
      `<rect x="${targetX}" y="${targetY}" width="${targetWidth}" height="96" rx="12" fill="none" stroke="#637C96" stroke-dasharray="4 3"/>`,
      rect(targetX + 5, targetY + 26, targetWidth - 10, 44, 12, mid ? '#2B7A37' : '#1F3A5F'),
      label(targetX + targetWidth / 2, targetY + 54, pack.price + ' ₴', 17, '#FFFFFF', 750)
    ].join('');
  }

  function wireArt(id, device, enlarged, badgeRaised) {
    const { w, h } = devices[device];
    return [
      rect(1, 1, w - 2, h - 2, 26, '#F4F7FC', '#7891AD'),
      rect(15, 18, w - 30, 49, 12, '#1F3A5F'),
      label(w / 2, 49, 'Зимовий магазин', 21, '#FFFFFF', 750),
      rect(15, 78, w - 30, 37, 10, '#DDE8F6'),
      label(w / 2, 102, 'До кінця акції · 47:59:12', 15, '#1F3A5F', 700),
      layout(id, w, h, enlarged).map((box, index) => packArt(box, index, id, badgeRaised)).join(''),
      label(w / 2, h - 48, 'Відновити покупки', 15, '#1F3A5F', 650)
    ].join('');
  }

  function preview(id, device, edited = false, badge = false) {
    const { w, h, name } = devices[device];
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Варіант ${variants[id].name} під ${name}">${wireArt(id, device, edited, badge)}</svg>`;
  }

  function render() {
    const view = views[state.i];
    root.innerHTML = '<nav class="wr-steps"></nav><div class="wr-view"></div>';
    K.steps(root.querySelector('.wr-steps'), steps, state.i);
    screens[view](root.querySelector('.wr-view'));
    stage.state(view);
  }

  function go(i) {
    state.i = i;
    store.set(state);
    render();
    window.scrollTo(0, 0);
    root.querySelector('h1').focus({ preventScroll: true });
  }

  function diffText() {
    const result = [];
    if (state.edited) {
      result.push(state.picked === 'B'
        ? 'Середній набір: 36% → 44% ширини сітки, +18% висоти.'
        : 'Середню картку збільшено за правкою Софії.');
    }
    if (state.badgeRaised) result.push('Позначку «Вигідно» піднято над краєм картки.');
    const sizes = Object.values(devices)
      .flatMap(({ w, h }) => layout(state.picked, w, h, state.edited))
      .map(box => Math.min(128, box.width));
    result.push('Найменша зона дотику: ' + Math.floor(Math.min(...sizes)) + ' × 96 пкс. Вимога гайду: від 88 × 88 пкс.');
    return result;
  }

  const screens = {
    brief(v) {
      v.innerHTML = `
        <h1 class="o-h1" tabindex="-1">Вайрфрейми з ТЗ «Зимовий магазин 2.4»</h1>
        <p class="o-lead">Порівняйте три розкладки перед підготовкою чистових макетів.</p>
        <section class="o-card wr-spec-card">
          <div class="wr-meta"><span class="o-badge o-badge--ai">${K.icon('doc')} ТЗ b1 · ${L.person(L.brief.from).name}</span></div>
          <blockquote class="wr-quote">«${D.esc(L.brief.raw)}»</blockquote>
          <div class="wr-specs">
            <div class="wr-spec"><b>Три набори</b><span>49 ₴, 129 ₴, 249 ₴</span></div>
            <div class="wr-spec"><b>Таймер і вигода</b><span>Акція 48 годин · позначка середнього набору</span></div>
            <div class="wr-spec"><b>Пристрої</b><span>iPhone вертикально · iPad горизонтально</span></div>
            <div class="wr-spec"><b>Зона дотику</b><span>Від 88 × 88 пкс за гайдом</span></div>
          </div>
        </section>
        <div class="o-actions wr-actions"><button type="button" class="o-btn wr-next" data-go="1">${K.icon('spark')} Зібрати 3 варіанти</button></div>`;
    },

    options(v) {
      v.innerHTML = `
        <h1 class="o-h1" tabindex="-1">Три розкладки зимового магазину</h1>
        <div class="wr-chat"></div>
        <div class="wr-options" hidden>
          <div class="wr-opts" role="group" aria-label="Розкладка">${Object.entries(variants).map(([id, item]) => `
            <button type="button" class="wr-opt" data-pick-var="${id}" aria-pressed="${id === state.picked}">
              <span class="wr-opt-svg">${preview(id, 'iphone')}</span>
              <span class="wr-opt-body"><b>${item.name} · ${item.title}</b><span>${item.why}</span></span>
            </button>`).join('')}</div>
          <div class="o-actions wr-actions"><button type="button" class="o-btn wr-next" data-go="2">${K.icon('arrow')} Перейти до правки</button></div>
        </div>`;
      K.ask(v.querySelector('.wr-chat'),
        '<p>Підготував три розкладки. Пропоную варіант Б: гравець одразу бачить усі три ціни, а позначка «Вигідно» веде до середнього набору.</p>',
        { think: 800, source }
      ).then(() => { v.querySelector('.wr-options').hidden = false; });
    },

    refine(v) {
      v.innerHTML = `
        <h1 class="o-h1" tabindex="-1">Варіант ${variants[state.picked].name} · правка словами</h1>
        <div class="wr-studio">
          <section class="o-card wr-stage-card" aria-label="Схема екрана">
            <div class="o-chips" role="group" aria-label="Пристрій">
              ${Object.entries(devices).map(([id, device]) => `
                <button type="button" class="o-chip" data-device="${id}" aria-pressed="${id === state.device}">${device.name}</button>`).join('')}
            </div>
            <div class="wr-canvas-box" id="wrCanvas"></div>
          </section>
          <section class="o-card wr-panel" aria-label="Правка Софії">
            <label class="o-field"><span>Що змінити у вайрфреймі?</span>
              <textarea rows="2" maxlength="180" class="o-textarea wr-prompt" id="wrPrompt" placeholder="Середній набір більший">${D.esc(state.prompt)}</textarea>
            </label>
            <div class="o-actions"><button type="button" class="o-btn wr-next" data-apply-edit>${K.icon('spark')} Оновити вайрфрейм</button></div>
            <div class="wr-chat" id="wrRefChat"></div>
            <div data-diff></div>
            <div class="o-actions">
              <button type="button" class="o-btn o-btn--sun wr-next" data-go="3">${K.icon('check')} Затвердити вайрфрейм</button>
              <button type="button" class="o-btn o-btn--ghost" data-go="1">До розкладок</button>
            </div>
          </section>
        </div>`;
      updatePreview();
      if (state.edited || state.badgeRaised) showDiff();
    },

    export(v) {
      v.innerHTML = `
        <h1 class="o-h1" tabindex="-1">Вайрфрейми готові до перегляду</h1>
        <div class="o-actions wr-actions">
          <button type="button" class="o-btn o-btn--sun wr-next" data-export-png>${K.icon('download')} Завантажити PNG</button>
          <button type="button" class="o-btn o-btn--ghost" data-go="2">Повернутися до правки</button>
        </div>
        <p class="wr-sub" data-status role="status"></p>
        <section class="wr-sheet">
          <p class="o-demo-mark">${mark}</p>
          <h2 class="o-h2" data-sheet-title>Зимовий магазин 2.4 · Варіант ${variants[state.picked].name}</h2>
          <p class="wr-sub">Затвердила Софія Гнатенко · ${L.fmt.dateNum(L.today)}</p>
          <div class="wr-pair">${Object.entries(devices).map(([id, device]) => `
            <figure class="wr-pair-box">
              <figcaption>${device.name} · ${device.w} × ${device.h}</figcaption>
              ${preview(state.picked, id, state.edited, state.badgeRaised)}
            </figure>`).join('')}</div>
          <ul class="wr-diff">${diffText().map(line => `<li>${D.esc(line)}</li>`).join('')}</ul>
        </section>`;
    }
  };

  function updatePreview() {
    root.querySelector('#wrCanvas').innerHTML = preview(state.picked, state.device, state.edited, state.badgeRaised);
  }

  function showDiff() {
    root.querySelector('[data-diff]').innerHTML = `<ul class="wr-diff">${diffText().map(line => `<li>${D.esc(line)}</li>`).join('')}</ul>`;
  }

  async function applyEdit(button) {
    const prompt = root.querySelector('#wrPrompt').value.trim() || 'Зроби середній набір більшим і підніми позначку вигоди вище';
    const enlarge = /середн.*(?:більш|збільш)|збільш.*середн/i.test(prompt);
    const raiseBadge = /(?:підні|вище|над).*(?:вигод|познач|бейдж)|(?:вигод|познач|бейдж).*вище/i.test(prompt);
    state.prompt = prompt;
    button.disabled = true;
    const approve = root.querySelector('[data-go="3"]');
    approve.disabled = true;
    const chat = root.querySelector('#wrRefChat');
    chat.replaceChildren();
    K.me(chat, prompt);
    const reply = [];
    if (enlarge) reply.push('Збільшив середній набір.');
    if (raiseBadge) reply.push('Підняв позначку вигоди.');
    await K.ask(chat, '<p>' + (reply.join(' ') || 'У цьому прикладі можна збільшити середній набір або підняти позначку вигоди.') + '</p>',
      { think: 850, source });
    if (!button.isConnected) return;
    state.edited ||= enlarge;
    state.badgeRaised ||= raiseBadge;
    store.set(state);
    if (reply.length) {
      updatePreview();
      showDiff();
    }
    button.disabled = false;
    approve.disabled = false;
  }

  async function downloadPng(button) {
    button.disabled = true;
    const status = root.querySelector('[data-status]');
    const variant = variants[state.picked].name;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="790" viewBox="0 0 1200 790">
      ${rect(0, 0, 1200, 790, 0, '#F2F6FB')}
      ${label(600, 38, mark + ' · Ліхтар Games · Garden Merge 2.4', 16, '#40556F')}
      ${label(600, 78, 'Зимовий магазин · Варіант ' + variant, 30, '#172233', 750)}
      ${label(600, 108, 'Затвердила Софія Гнатенко · ' + L.fmt.dateNum(L.today), 16, '#40556F')}
      ${label(305, 153, 'iPhone · 390 × 844', 17, '#1F3A5F', 750)}
      ${label(792, 153, 'iPad · 1024 × 768', 17, '#1F3A5F', 750)}
      <g transform="translate(188 170) scale(0.6)">${wireArt(state.picked, 'iphone', state.edited, state.badgeRaised)}</g>
      <g transform="translate(485 172) scale(0.6)">${wireArt(state.picked, 'ipad', state.edited, state.badgeRaised)}</g>
      ${diffText().map((line, i) => label(600, 710 + 25 * i, line, 16, '#1F3A5F')).join('')}
    </svg>`;
    try {
      const image = new Image();
      image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = 1800;
      canvas.height = 1185;
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!png) throw new Error('PNG');
      D.download(png, 'Вайрфрейми_Зимовий_магазин_Варіант_' + variant + '_ДЕМО.png');
      status.textContent = 'PNG завантажено.';
      status.setAttribute('data-export-ready', '');
    } catch (error) {
      status.textContent = 'Не вдалося зібрати PNG. Спробуйте ще раз.';
    } finally {
      button.disabled = false;
    }
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.hasAttribute('data-go')) go(Number(button.dataset.go));
    else if (button.hasAttribute('data-pick-var')) {
      const picked = button.dataset.pickVar;
      if (picked !== state.picked) {
        state.picked = picked;
        state.edited = false;
        state.badgeRaised = false;
        state.prompt = '';
        store.set(state);
      }
      root.querySelectorAll('[data-pick-var]').forEach(item => item.setAttribute('aria-pressed', item === button));
    } else if (button.hasAttribute('data-device')) {
      state.device = button.dataset.device;
      store.set(state);
      root.querySelectorAll('[data-device]').forEach(item => item.setAttribute('aria-pressed', item === button));
      updatePreview();
    } else if (button.hasAttribute('data-apply-edit')) applyEdit(button);
    else if (button.hasAttribute('data-export-png')) downloadPng(button);
  });

  render();
})();
