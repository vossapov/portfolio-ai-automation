/* Перевірка копії shop_winter за правилами «Ліхтаря». */
(() => {
  'use strict';

  const data = window.LIKHTAR;
  const kit = window.OKit;
  const demo = window.NGODemo;
  const stage = window.NGOStage;
  const { esc } = demo;
  const store = demo.store('pp-it-audit');
  const screen = document.getElementById('screen');
  const shop = data.screens[0];
  const sofia = data.person('sofia');
  const deadline = data.fmt.date('2026-12-22');
  const filename = 'Аудит_shop_winter_ДЕМО.docx';

  const examples = {
    'g-name': {
      title: 'Назва шару',
      before: 'Button copy 3',
      after: shop.issues[0].fix,
      excerpt: 'Формат: екран_елемент_стан, латиницею, через нижнє підкреслення'
    },
    'g-color': {
      title: 'Колір покупки',
      before: 'color/danger',
      after: 'color/primary',
      excerpt: 'Червоний (color/danger) — лише для втрат і помилок, не для покупок.'
    },
    'g-btn': {
      title: 'Зона дотику',
      before: '56 × 56 px',
      after: '88 × 88 px',
      excerpt: 'Мінімальна зона дотику — 88×88 px.'
    },
    'g-tone': {
      title: 'Тон напису',
      before: 'КУПИ ЗАРАЗ!!!',
      after: 'Забрати набір',
      excerpt: 'Без тиску: не «Купи зараз!», а «Забрати набір».'
    }
  };
  const findings = shop.issues.map((issue, index) => ({
    ...issue, ...examples[issue.rule], index, guide: data.guide(issue.rule)
  }));
  const phaseKeys = ['source', 'scan', 'review', 'report'];
  const state = Object.assign({ phase: 0, active: 0, decisions: {} }, store.get());

  screen.innerHTML = '<div data-audit-steps></div><div class="audit-view"></div>';
  const view = screen.querySelector('.audit-view');

  function go(phase) {
    state.phase = phase;
    store.set(state);
    render();
    view.querySelector('h1').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function counts() {
    const fixed = findings.filter(item => state.decisions[item.index] === 'fix').length;
    const kept = findings.filter(item => state.decisions[item.index] === 'keep').length;
    return { fixed, kept, total: fixed + kept };
  }

  function status(item) {
    return { fix: 'Виправлено', keep: 'Лишено' }[state.decisions[item.index]] || 'На розгляді';
  }

  function marker(index) {
    if (state.phase !== 2) return '';
    const item = findings[index];
    const decision = state.decisions[index] || 'open';
    return `<button class="audit-pin audit-pin--${decision}" type="button" data-find="${index}"
      aria-pressed="${state.active === index}" aria-label="${esc(item.title)}. ${status(item)}">${index + 1}</button>`;
  }

  function preview() {
    const applied = index => state.decisions[index] === 'fix';
    const name = applied(0) ? findings[0].after : findings[0].before;
    return `<figure class="audit-preview o-card">
      <figcaption><code>${esc(shop.name)}</code><span>${state.phase === 0 ? 'Вихідний макет' : 'Робоча копія'}</span></figcaption>
      <div class="audit-shop">
        <div class="audit-shop-heading"><strong>${esc(shop.title)}</strong><span aria-hidden="true">❄</span></div>
        <div class="audit-timer"><span>До кінця акції <b>02:48:15</b></span>
          <span class="audit-info${applied(2) ? ' is-fixed' : ''}">і</span>${marker(2)}</div>
        <div class="audit-packs">
          <div class="audit-pack"><i></i><b>Малий</b><span>₴ 49</span></div>
          <div class="audit-pack audit-pack--best"><i></i><b>Середній</b><span>₴ 99</span></div>
          <div class="audit-pack"><i></i><b>Великий</b><span>₴ 199</span></div>
        </div>
        <div class="audit-offer">${esc(applied(3) ? findings[3].after : findings[3].before)}${marker(3)}</div>
        <div class="audit-buy${applied(1) ? ' is-fixed' : ''}">Купити${marker(1)}</div>
      </div>
      <div class="audit-layer">${kit.icon('doc')}<code>${esc(name)}</code>${marker(0)}</div>
    </figure>`;
  }

  function render() {
    kit.steps(screen.querySelector('[data-audit-steps]'), ['Макет', 'Перевірка', 'Рішення', 'Звіт'], state.phase);
    stage.state(phaseKeys[state.phase]);
    view.classList.remove('audit-enter');
    view.innerHTML = [sourceView, scanView, reviewView, reportView][state.phase]();
    void view.offsetWidth;
    view.classList.add('audit-enter');
  }

  function sourceView() {
    return `<h1 class="o-h1" tabindex="-1">Аудит зимового магазину</h1>
      <div class="audit-grid">
        ${preview()}
        <section class="audit-panel o-card">
          <div class="audit-symbol">${kit.icon('doc')}</div>
          <h2 class="o-h2">Копія для перевірки</h2>
          <p class="o-muted">Як названі шари, які кольори й написи бачить гравець, чи достатня зона дотику.</p>
          <dl class="audit-meta">
            <div><dt>Перевіряє</dt><dd>${esc(sofia.name)}</dd></div>
            <div><dt>Макети до</dt><dd>${esc(deadline)}</dd></div>
          </dl>
          <button type="button" class="o-btn" data-copy>${kit.icon('plus')} Відкрити копію</button>
        </section>
      </div>`;
  }

  function scanView() {
    return `<h1 class="o-h1" tabindex="-1">Перевірка робочої копії</h1>
      <div class="audit-grid">
        ${preview()}
        <section class="audit-panel o-card">
          <h2 class="o-h2">Правила студії</h2>
          <ul class="audit-guides">${findings.map(item => `<li>${kit.icon('doc')}${esc(item.guide.doc)}</li>`).join('')}</ul>
          <button type="button" class="o-btn" data-scan>${kit.icon('spark')} Перевірити макет</button>
          <div data-audit-chat></div>
        </section>
      </div>`;
  }

  function reviewView() {
    const totals = counts();
    const item = findings[state.active];
    const decision = state.decisions[item.index] || 'open';
    const allReviewed = totals.total === findings.length;
    return `<div class="audit-head">
        <h1 class="o-h1" tabindex="-1">Зауваження до макета</h1>
        <span class="o-badge ${allReviewed ? 'o-badge--ok' : 'o-badge--warn'}" aria-live="polite">
          Розглянуто ${totals.total} з ${findings.length}
        </span>
      </div>
      <div class="audit-grid">
        ${preview()}
        <section class="audit-review">
          <div class="audit-findings" aria-label="Зауваження">
            ${findings.map(finding => `<button type="button" class="audit-tab" data-find="${finding.index}"
              aria-pressed="${state.active === finding.index}">
              <span class="audit-tab-number">${finding.index + 1}</span>
              <span><b>${esc(finding.title)}</b><small>${status(finding)}</small></span>
            </button>`).join('')}
          </div>
          <article class="audit-detail o-card${allReviewed ? ' audit-detail--resolved' : ''}" data-finding-card>
            <h2 class="o-h2" tabindex="-1">${esc(item.title)}</h2>
            <code class="audit-current-layer">${esc(item.layer)}</code>
            <div class="audit-diff">
              <div><span>У макеті</span><b>${esc(item.before).replaceAll('_', '_<wbr>')}</b></div>
              <div><span>За правилом</span><b>${esc(item.after).replaceAll('_', '_<wbr>')}</b></div>
            </div>
            <details class="audit-rule">
              <summary>${esc(item.guide.doc)}</summary>
              <p>«${esc(item.excerpt)}»</p>
            </details>
            <div class="o-actions">
              <button class="o-btn" type="button" data-verdict="fix" ${decision === 'fix' ? 'disabled' : ''}>Виправити на копії</button>
              <button class="o-btn o-btn--ghost" type="button" data-verdict="keep" ${decision === 'keep' ? 'disabled' : ''}>Лишити</button>
            </div>
          </article>
          ${allReviewed ? `<div class="audit-approve" data-audit-summary>
            <p><b>${totals.fixed} виправлено · ${totals.kept} лишено</b></p>
            <button type="button" class="o-btn o-btn--sun" data-approve>${kit.icon('check')} Затвердити звіт</button>
          </div>` : ''}
        </section>
      </div>`;
  }

  function reportView() {
    const totals = counts();
    return `<h1 class="o-h1" tabindex="-1" data-audit-result>Звіт аудиту готовий</h1>
      <section class="audit-document">
        <div class="audit-file-heading">
          <div class="audit-symbol">${kit.icon('doc')}</div>
          <div><p class="o-demo-mark">Демо-документ · вигадані дані</p><h2 class="o-h2">Аудит макета зимового магазину</h2></div>
        </div>
        <p class="o-muted"><code>${esc(shop.name)}</code> · Затвердила ${esc(sofia.name)}</p>
        <p><b>${totals.fixed} виправлено · ${totals.kept} лишено</b></p>
        <ul class="audit-report-list">${findings.map(item => `<li>${esc(item.title)}<b>${status(item)}</b></li>`).join('')}</ul>
      </section>
      <div class="o-actions">
        <button class="o-btn o-btn--sun" type="button" data-docx>${kit.icon('download')} Завантажити DOCX</button>
        <button class="o-btn o-btn--ghost" type="button" data-reopen>Переглянути рішення</button>
      </div>`;
  }

  async function scan(button) {
    button.disabled = true;
    const chat = view.querySelector('[data-audit-chat]');
    await kit.ask(chat, `<p><b>Знайдено ${findings.length} порушення.</b> Кожне позначу на копії поруч із відповідним шаром.</p>`, {
      think: 950,
      source: 'Шари shop_winter · правила назв · UI-гайд · бренд-гайд'
    });
    button.hidden = true;
    chat.insertAdjacentHTML('afterend', `<button class="o-btn" type="button" data-review>Переглянути зауваження ${kit.icon('arrow')}</button>`);
    if (!document.body.classList.contains('ot-on')) view.querySelector('[data-review]').focus();
  }

  function choose(index) {
    state.active = index;
    store.set(state);
    const review = view.querySelector('.audit-grid');
    const next = document.createElement('template');
    next.innerHTML = reviewView();
    review.replaceWith(next.content.querySelector('.audit-grid'));
    view.querySelector('[data-finding-card] h2').focus({ preventScroll: true });
  }

  function decide(decision) {
    state.decisions[state.active] = decision;
    const pending = findings.find(item => !state.decisions[item.index]);
    choose(pending ? pending.index : state.active);
    if (!pending && !document.body.classList.contains('ot-on')) view.querySelector('[data-approve]').focus();
  }

  async function documentBlob() {
    const totals = counts();
    const xmlHeader = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    const wordNs = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const packageNs = 'http://schemas.openxmlformats.org/package/2006';
    const relNs = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const docMime = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
    const para = (text, style = 'Normal') =>
      `<w:p><w:pPr><w:pStyle w:val="${style}"/></w:pPr><w:r><w:t xml:space="preserve">${esc(text)}</w:t></w:r></w:p>`;

    const rows = findings.map(item => {
      const applied = state.decisions[item.index] === 'fix';
      return para(item.title, 'Heading1')
        + para('Шар ' + item.layer + '. ' + item.guide.doc + '.')
        + para(`У макеті «${item.before}». За правилом «${item.after}».`)
        + para(applied ? 'Рішення Софії. Правку внесено на копії.' : 'Рішення Софії. Лишено як є, зауваження відкрито.');
    }).join('');

    const zip = new window.JSZip();
    zip.file('[Content_Types].xml', xmlHeader + `<Types xmlns="${packageNs}/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Default Extension="xml" ContentType="application/xml"/>
      <Override PartName="/word/document.xml" ContentType="${docMime}.document.main+xml"/>
      <Override PartName="/word/styles.xml" ContentType="${docMime}.styles+xml"/>
    </Types>`);
    zip.file('_rels/.rels', xmlHeader + `<Relationships xmlns="${packageNs}/relationships"><Relationship
      Id="rId1" Type="${relNs}/officeDocument" Target="word/document.xml"/></Relationships>`);
    zip.file('word/_rels/document.xml.rels', xmlHeader + `<Relationships xmlns="${packageNs}/relationships"><Relationship
      Id="rId1" Type="${relNs}/styles" Target="styles.xml"/></Relationships>`);
    zip.file('word/styles.xml', xmlHeader + `<w:styles xmlns:w="${wordNs}">
      <w:docDefaults><w:rPrDefault><w:rPr>
        <w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="22"/><w:lang w:val="uk-UA"/>
      </w:rPr></w:rPrDefault></w:docDefaults>
      <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/>
        <w:pPr><w:spacing w:after="95" w:line="285" w:lineRule="auto"/></w:pPr></w:style>
      <w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/>
        <w:pPr><w:keepNext/><w:spacing w:after="180"/></w:pPr><w:rPr><w:b/><w:color w:val="000000"/><w:sz w:val="40"/></w:rPr></w:style>
      <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/>
        <w:pPr><w:keepNext/><w:spacing w:before="230" w:after="75"/><w:outlineLvl w:val="0"/></w:pPr>
        <w:rPr><w:b/><w:color w:val="000000"/><w:sz w:val="26"/></w:rPr></w:style>
      <w:style w:type="paragraph" w:styleId="DemoLabel"><w:name w:val="Demo label"/><w:basedOn w:val="Normal"/>
        <w:pPr><w:keepNext/><w:spacing w:after="130"/></w:pPr><w:rPr><w:color w:val="535B67"/><w:sz w:val="20"/></w:rPr></w:style>
    </w:styles>`);
    zip.file('word/document.xml', xmlHeader + `<w:document xmlns:w="${wordNs}"><w:body>
      ${para('Демо-документ · вигадані дані', 'DemoLabel')}
      ${para('Аудит макета зимового магазину', 'Title')}
      ${para(`Garden Merge 2.4 · копія ${shop.name} · ${data.fmt.dateNum(data.today)}`)}
      ${para(`Софія Гнатенко, арт-лідка студії «Ліхтар Games», перевірила ${findings.length} зауваження. Виправлено на копії — ${totals.fixed}. Лишено відкритими — ${totals.kept}.`)}
      ${rows}
      <w:sectPr><w:pgSz w:w="12240" w:h="15840"/>
        <w:pgMar w:top="1080" w:right="1152" w:bottom="1080" w:left="1152" w:header="720" w:footer="720" w:gutter="0"/>
      </w:sectPr>
    </w:body></w:document>`);
    return zip.generateAsync({ type: 'blob', mimeType: docMime + '.document' });
  }

  async function download(button) {
    button.disabled = true;
    delete button.dataset.downloaded;
    try {
      demo.download(await documentBlob(), filename);
      button.dataset.downloaded = 'true';
      if (!document.body.classList.contains('ot-on')) demo.toast('Звіт завантажено');
    } catch (error) {
      demo.toast('Не вдалося зібрати звіт. Спробуйте ще раз.', { error: true });
    } finally {
      button.disabled = false;
    }
  }

  view.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.hasAttribute('data-copy')) go(1);
    if (button.hasAttribute('data-scan')) scan(button);
    if (button.hasAttribute('data-review') || button.hasAttribute('data-reopen')) go(2);
    if (button.hasAttribute('data-find')) choose(Number(button.dataset.find));
    if (button.hasAttribute('data-verdict')) decide(button.dataset.verdict);
    if (button.hasAttribute('data-approve') && counts().total === findings.length) go(3);
    if (button.hasAttribute('data-docx')) download(button);
  });

  render();
})();
