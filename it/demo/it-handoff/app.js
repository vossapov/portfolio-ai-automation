/* Упакування 10 компонентів shop_winter і передача пакета в межах демо. */
(() => {
  'use strict';

  const data = window.LIKHTAR;
  const kit = window.OKit;
  const demo = window.NGODemo;
  const stage = window.NGOStage;
  const { esc } = demo;
  const store = demo.store('pp-it-handoff');
  const screen = document.getElementById('screen');
  const count = data.components.length;
  const naming = data.guide('g-name').doc;
  const exporting = data.guide('g-export').doc;
  const recipient = data.person('ihor');
  const approver = data.person('sofia');
  const mark = 'Демо-документ · вигадані дані';
  const fileName = 'Garden_Merge_2.4_Unity_ДЕМО.zip';
  const scale = 2;
  const limit = 2048;
  const gap = 8;

  // Розміри на екрані @1x, рамки 9-slice і порядок поверхонь для демо.
  const dimensions = [
    [380, 432, 24, '#ccdff0'], [112, 168, 16, '#b8d9e9'], [122, 184, 18, '#f9d47c'],
    [112, 168, 16, '#c8d8f2'], [94, 30, 0, '#f4b550'], [164, 48, 18, '#77c28a'],
    [56, 56, 16, '#a3c0dc'], [120, 32, 0, '#e3e8fa'], [64, 64, 0, '#e5af49'],
    [56, 56, 0, '#a891e6']
  ];
  const frontToBack = [6, 5, 4, 8, 9, 7, 3, 2, 1, 0];

  function makeComponents(corrected) {
    return frontToBack.map(index => {
      const id = data.components[index];
      const [width, height, border, color] = dimensions[index];
      const button = id.startsWith('shop_btn_');
      const sourceScale = index === 8 && !corrected ? 1.5 : scale;
      const inset = index === 5 && !corrected ? 0 : border * scale;
      return {
        id,
        name: button && corrected ? id + '_' + data.buttonStates[0] : id,
        requiresSlice: border > 0,
        slice: inset ? { left: inset, bottom: inset, right: inset, top: inset } : null,
        layout: { width, height },
        png: { width: width * sourceScale, height: height * sourceScale },
        color
      };
    });
  }

  function makeAtlas(items, corrected) {
    const width = corrected ? limit : 4096;
    const height = corrected ? 1024 : 2048;
    const byHeight = [...items].sort((a, b) => b.png.height - a.png.height);
    const [panel, ...rest] = byHeight;
    const frames = { [panel.name]: { x: gap, y: gap, ...panel.png } };
    const rowStart = panel.png.width + gap * 2;
    let x = rowStart;
    let y = gap;
    let rowHeight = 0;

    for (const item of rest) {
      if (x + item.png.width + gap > width) {
        x = rowStart;
        y += rowHeight + gap;
        rowHeight = 0;
      }
      frames[item.name] = { x, y, ...item.png };
      x += item.png.width + gap;
      rowHeight = Math.max(rowHeight, item.png.height);
    }
    return { width, height, frames };
  }

  const source = makeComponents(false);
  const approved = makeComponents(true);
  const originalAtlas = makeAtlas(source, false);
  const packedAtlas = makeAtlas(approved, true);

  function audit(items, atlas) {
    const safeName = /^shop_[a-z0-9]+(?:_[a-z0-9]+)+$/;
    const wrongNames = items.filter(item =>
      !safeName.test(item.name) ||
      (item.id.startsWith('shop_btn_') && !data.buttonStates.includes(item.name.split('_').at(-1))));
    const wrongSlices = items.filter(item => item.requiresSlice && (!item.slice ||
      item.slice.left + item.slice.right >= item.png.width ||
      item.slice.top + item.slice.bottom >= item.png.height));
    const wrongSize = items.filter(item => item.png.width !== item.layout.width * scale ||
      item.png.height !== item.layout.height * scale);
    const frameFits = Object.values(atlas.frames).every(frame =>
      frame.x + frame.width <= atlas.width && frame.y + frame.height <= atlas.height);
    return [wrongNames.length, wrongSlices.length, wrongSize.length,
      Number(!frameFits || atlas.width > limit || atlas.height > limit)];
  }

  const state = Object.assign({ phase: 0, corrected: false }, store.get());
  screen.innerHTML = '<div data-handoff-steps></div><div class="handoff-view"></div>';
  const view = screen.querySelector('.handoff-view');
  const phaseKeys = ['source', 'checks', 'manifest', 'receipt'];

  function go(phase) {
    state.phase = phase;
    store.set(state);
    render();
    view.querySelector('h1').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function render() {
    kit.steps(screen.querySelector('[data-handoff-steps]'), ['Шари', 'Перевірка', 'Маніфест', 'Пакет'], state.phase);
    stage.state(phaseKeys[state.phase]);
    view.classList.remove('handoff-enter');
    view.innerHTML = [sourceView, checksView, manifestView, receiptView][state.phase]();
    void view.offsetWidth;
    view.classList.add('handoff-enter');
  }

  function sourceView() {
    return `<h1 class="o-h1" tabindex="-1">Компоненти зимового магазину</h1>
      <div class="handoff-source">
        <section class="handoff-panel o-card">
          <div class="handoff-file-icon">${kit.icon('doc')}</div>
          <h2 class="o-h2"><code>shop_winter</code></h2>
          <p class="o-muted">Копія шарів для експорту у Unity. До передачі Софія перевірить вимоги студії.</p>
          <dl class="handoff-meta">
            <div><dt>Компонентів</dt><dd>${count}</dd></div>
            <div><dt>Отримувач</dt><dd>${esc(recipient.name)}</dd></div>
          </dl>
          <button class="o-btn" type="button" data-check>${kit.icon('spark')} Перевірити компоненти</button>
        </section>
        <section class="handoff-panel o-card">
          <h2 class="o-h2">Шари з макета</h2>
          <ul class="handoff-layers handoff-layers--source">
            ${source.map(item => `<li><i style="--layer-color:${item.color}"></i><code>${esc(item.name)}</code></li>`).join('')}
          </ul>
        </section>
      </div>`;
  }

  function checksView() {
    return `<h1 class="o-h1" tabindex="-1" data-checks-heading>Перевірка експорту</h1>
      <div class="handoff-chat" data-handoff-chat></div>
      <div data-check-body>${state.corrected ? checkResults() : ''}</div>`;
  }

  function checkResults() {
    const fixed = state.corrected;
    const issues = audit(fixed ? approved : source, fixed ? packedAtlas : originalAtlas);
    const rows = [
      { title: 'Назви шарів', detail: 'shop_btn_buy і shop_btn_close', before: 'Бракує стану', after: 'Додано суфікс _default', source: naming },
      { title: 'Рамки 9-slice', detail: 'Кнопка покупки', before: 'Рамки немає', after: '36 px з кожного боку', source: exporting },
      { title: 'Розміри PNG @2x', detail: 'Іконка монети', before: '96 × 96 px', after: '128 × 128 px', source: exporting },
      { title: 'Габарити атласу', detail: 'Межа 2048 × 2048 px', before: '4096 × 2048 px', after: '2048 × 1024 px', source: exporting }
    ];
    return `<div class="handoff-checks">
        ${rows.map((row, index) => `<article class="handoff-test o-card">
          <div class="handoff-test-head"><h2>${esc(row.title)}</h2>
            <span class="o-badge ${issues[index] ? 'o-badge--warn' : 'o-badge--ok'}">${issues[index] ? 'Є правка' : 'Готово'}</span></div>
          <p class="handoff-test-detail">${esc(row.detail)}</p>
          <p class="handoff-test-value">${esc(fixed ? row.after : row.before)}</p>
          <p class="handoff-test-source">${kit.icon('doc')}${esc(row.source)}</p>
        </article>`).join('')}
      </div>
      <div class="o-actions handoff-check-actions">
        ${fixed ? `<button type="button" class="o-btn" data-manifest>Переглянути маніфест ${kit.icon('arrow')}</button>` :
          `<button type="button" class="o-btn" data-correct>${kit.icon('check')} Застосувати 4 правки</button>`}
      </div>`;
  }

  async function check() {
    go(1);
    await kit.ask(view.querySelector('[data-handoff-chat]'),
      `<p><b>Перевірено ${count} компонентів.</b> Потрібні правки у чотирьох групах вимог.</p>`, {
        think: 980,
        source: naming + ' · ' + exporting
      });
    view.querySelector('[data-check-body]').innerHTML = checkResults();
    if (!document.body.classList.contains('ot-on')) view.querySelector('[data-correct]').focus();
  }

  async function apply(button) {
    button.disabled = true;
    state.corrected = true;
    store.set(state);
    view.querySelector('[data-check-body]').innerHTML = checkResults();
    view.querySelector('[data-manifest]').disabled = true;
    const chat = view.querySelector('[data-handoff-chat]');
    chat.replaceChildren();
    await kit.ask(chat, '<p><b>Усі чотири перевірки пройдено.</b> Окремі PNG відповідають розмірам @2x, а атлас вкладається в межу студії.</p>', {
      think: 780,
      source: naming + ' · ' + exporting
    });
    view.querySelector('[data-manifest]').disabled = false;
    if (!document.body.classList.contains('ot-on')) view.querySelector('[data-manifest]').focus();
  }

  function atlasPreview() {
    const { width, height, frames } = packedAtlas;
    return `<figure class="handoff-atlas-panel o-card">
      <figcaption><b>Атлас @2x</b><span>${width} × ${height} px</span></figcaption>
      <div class="handoff-atlas" aria-hidden="true" style="aspect-ratio:${width}/${height}">
        ${approved.map(item => {
          const frame = frames[item.name];
          return `<span title="${esc(item.name)}" style="--part-color:${item.color};
            left:${frame.x / width * 100}%;top:${frame.y / height * 100}%;
            width:${frame.width / width * 100}%;height:${frame.height / height * 100}%"></span>`;
        }).join('')}
      </div>
      <p class="o-muted">10 ділянок PNG · відступ 8 px</p>
      <p class="handoff-test-source">${kit.icon('doc')}${esc(exporting)}</p>
    </figure>`;
  }

  function manifestView() {
    return `<div class="handoff-manifest">
        <h1 class="o-h1" tabindex="-1">Маніфест для Unity</h1>
        <div class="handoff-source">
          ${atlasPreview()}
          <section class="handoff-panel o-card">
            <h2 class="o-h2">Шари згори вниз</h2>
            <ol class="handoff-layers handoff-layers--ordered">
              ${approved.map(item => `<li><i style="--layer-color:${item.color}"></i><code>${esc(item.name)}</code> <span>${item.png.width}×${item.png.height}</span></li>`).join('')}
            </ol>
          </section>
        </div>
      </div>
      <div class="o-actions">
        <button class="o-btn o-btn--sun" type="button" data-approve>${kit.icon('send')} Затвердити й передати Ігорю</button>
      </div>`;
  }

  function receiptView() {
    return `<h1 class="o-h1" tabindex="-1" data-receipt>Ігор отримав пакет</h1>
      <section class="handoff-document">
        <div class="handoff-receipt-head">
          <span class="o-avatar" style="background:${recipient.color}" title="${esc(recipient.name)}">${esc(recipient.initials)}</span>
          <div><h2 class="o-h2">${esc(recipient.name)}</h2><p class="o-muted">${esc(recipient.role)} · Отримувач у демо</p></div>
        </div>
        <p class="o-demo-mark">${mark}</p>
        <div class="handoff-attachment">${kit.icon('doc')}<b>${esc(fileName)}</b></div>
        <ul class="handoff-contents">
          <li>Маніфест JSON із порядком шарів і рамками 9-slice.</li>
          <li>10 окремих PNG-заглушок @2x і зведений атлас PNG.</li>
          <li>Пам’ятка зі структурою пакета.</li>
        </ul>
        <p class="o-muted">Затвердила ${esc(approver.name)}</p>
      </section>
      <div class="o-actions">
        <button class="o-btn o-btn--sun" type="button" data-zip>${kit.icon('download')} Завантажити ZIP</button>
        <button class="o-btn o-btn--ghost" type="button" data-back-manifest>Переглянути маніфест</button>
      </div>`;
  }

  function canvas(width, height) {
    const image = document.createElement('canvas');
    image.width = width;
    image.height = height;
    return image;
  }

  function sprite(item) {
    const { width, height } = item.png;
    const image = canvas(width, height);
    const context = image.getContext('2d');
    const color = item.color;

    context.fillStyle = color;
    context.strokeStyle = '#29445a';
    context.lineWidth = 4;
    context.beginPath();
    if (item.id === 'shop_icon_coin') {
      context.arc(width / 2, height / 2, width * .41, 0, Math.PI * 2);
    } else if (item.id === 'shop_icon_gem') {
      context.moveTo(width / 2, 6);
      context.lineTo(width - 6, height / 2);
      context.lineTo(width / 2, height - 6);
      context.lineTo(6, height / 2);
      context.closePath();
    } else {
      context.roundRect(3, 3, width - 6, height - 6, item.slice ? item.slice.left / 2 : 8);
    }
    context.fill();
    context.stroke();
    return image;
  }

  function pngBlob(image) {
    return new Promise((resolve, reject) => image.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('PNG'));
    }, 'image/png'));
  }

  async function zipBlob() {
    const zip = new window.JSZip();
    const { width, height, frames } = packedAtlas;
    const atlas = canvas(width, height);
    const atlasContext = atlas.getContext('2d');
    const pngFolder = zip.folder('png');
    const layers = [];

    for (const item of approved) {
      const frame = frames[item.name];
      const image = sprite(item);
      const layerFile = item.name + '.png';
      atlasContext.drawImage(image, frame.x, frame.y);
      pngFolder.file(layerFile, await (await pngBlob(image)).arrayBuffer());
      layers.push({
        name: item.name,
        file: 'png/' + layerFile,
        sizeAt1x: item.layout,
        sizeInPng: item.png,
        nineSliceInPng: item.slice,
        atlasRect: frame
      });
    }

    const manifest = {
      notice: mark,
      schemaVersion: 1,
      studio: data.org.name,
      game: data.game.name,
      release: '2.4',
      screen: data.screens[0].name,
      format: 'PNG',
      scale,
      atlas: { file: 'atlas.png', width, height, maxDimension: limit, paddingInPx: gap, origin: 'top-left' },
      layerOrder: 'top-to-bottom',
      recipient: recipient.name,
      approvedBy: approver.name,
      sources: [naming, exporting],
      layers
    };

    zip.file('atlas.png', await (await pngBlob(atlas)).arrayBuffer());
    zip.file('manifest.json', JSON.stringify(manifest, null, 2) + '\n');
    zip.file('Пам’ятка.txt', [
      mark,
      'Зимовий магазин · Garden Merge 2.4',
      'Отримувач у демо — ' + recipient.name + '.',
      '',
      'manifest.json зберігає порядок шарів згори вниз.',
      'Початок координат ділянок атласу розміщено у верхньому лівому куті.',
      'Рамки 9-slice задано в пікселях окремого PNG @2x.',
      'У теці png/ лежить 10 окремих заглушок. atlas.png містить ті самі заглушки в одному зображенні.'
    ].join('\n') + '\n');
    return zip.generateAsync({ type: 'blob', mimeType: 'application/zip', compression: 'DEFLATE' });
  }

  async function download(button) {
    button.disabled = true;
    delete button.dataset.downloaded;
    try {
      demo.download(await zipBlob(), fileName);
      button.dataset.downloaded = 'true';
      if (!document.body.classList.contains('ot-on')) demo.toast('Пакет завантажено');
    } catch (error) {
      demo.toast('Не вдалося зібрати пакет. Спробуйте ще раз.', { error: true });
    } finally {
      button.disabled = false;
    }
  }

  view.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.hasAttribute('data-check')) check();
    if (button.hasAttribute('data-correct')) apply(button);
    if (button.hasAttribute('data-manifest') || button.hasAttribute('data-back-manifest')) go(2);
    if (button.hasAttribute('data-approve')) go(3);
    if (button.hasAttribute('data-zip')) download(button);
  });

  render();
})();
