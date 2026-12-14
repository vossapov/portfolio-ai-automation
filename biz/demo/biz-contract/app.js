/* Звірка проєкту договору й погодження протоколу за трьома умовами. */
(() => {
  'use strict';

  const { LUX, OKit: K, NGODemo: D, NGOStage: Stage, JSZip } = window;
  const screen = document.querySelector('#screen');
  const store = D.store('pp-biz-contract');
  const { esc } = D;
  const contract = LUX.supplierContract;
  const supplier = LUX.supplier(contract.supplier);
  const nataliia = LUX.person('nataliia');
  const mark = 'Демо-документ · вигадані дані';
  const fileId = contract.id.replace('/', '-');
  // Зразки попереднього договору й внутрішніх норм для відтворюваної звірки.
  const reference = {
    '3.2': {
      title: 'Оплата',
      summary: '100 % передоплати замість відстрочки на 14 днів',
      source: 'Договір поставки за 2025 рік, п. 3.2',
      baseline: 'Оплата з відстрочкою на 14 календарних днів від дати поставки.',
      proposal: 'Покупець оплачує поставлений товар протягом 14 календарних днів з дати поставки.'
    },
    '4.1': {
      title: 'Зміна ціни',
      summary: 'Зміна ціни без попередження',
      source: 'Внутрішні норми закупівель «Каштана» · зміна цін',
      baseline: 'Повідомляти про нові ціни письмово щонайменше за 10 календарних днів.',
      proposal: 'Постачальник письмово повідомляє покупця про зміну ціни щонайменше за 10 календарних днів до набрання нею чинності.'
    },
    '5.4': {
      title: 'Претензії щодо кількості',
      summary: '24 години на претензію за 48 годин на приймання',
      source: 'Регламент приймання поставок «Каштана» · строки приймання',
      baseline: 'Склад перевіряє кількість товару протягом 48 годин після поставки.',
      proposal: 'Покупець може подати претензію щодо кількості товару протягом 48 годин після поставки.'
    }
  };
  const risks = contract.clauses.filter((clause) => reference[clause.n]).map((clause) => ({
    ...clause, ...reference[clause.n]
  }));
  const steps = ['Договір', 'Звірка', 'Правки', 'Протокол'];
  const views = ['file', 'compare', 'draft', 'done'];
  const saved = store.get();
  const state = {
    view: views.includes(saved?.view) ? saved.view : 'file',
    attached: Boolean(saved?.attached),
    reviewed: Number.isInteger(saved?.reviewed) && saved.reviewed >= 0 && saved.reviewed <= risks.length ? saved.reviewed : 0
  };

  function heading(title, sub) {
    return '<div class="bc-head" data-heading><h1 class="o-h1" tabindex="-1">' + title + '</h1>' +
      '<p class="o-lead">' + sub + '</p></div>';
  }

  function button(action, label, icon, variant = '') {
    return '<button type="button" class="o-btn bc-action ' + variant + '" data-action="' + action + '">' +
      K.icon(icon) + ' ' + label + '</button>';
  }

  function file() {
    const title = state.attached ? 'Договір завантажено' : 'Надійшов проєкт договору';
    return heading(title, esc(nataliia.name) + ' · бухгалтерка') +
      '<section class="o-card bc-file">' + K.icon('doc') + '<div><h2 class="o-h2">' + esc(contract.id) +
      '</h2><p>' + esc(supplier.name) + '</p><p class="o-muted">' +
      (state.attached ? esc(fileId) + '.docx · ' + contract.clauses.length + ' пункти у зразку' :
        'Файл від постачальника · погодити до 16:00') + '</p></div>' +
      (state.attached ? '<span class="o-badge o-badge--ok">Додано</span>' : '') + '</section>' +
      '<div class="o-actions">' + (state.attached ? button('compare', 'Звірити умови', 'spark') :
        button('attach', 'Завантажити договір', 'doc')) + '</div>';
  }

  function riskCard(risk) {
    return '<details class="o-card bc-risk" data-risk="' + risk.n + '">' +
      '<summary><span class="o-badge o-badge--warn">' + risk.n + '</span><span><b>' + risk.title +
      '</b><span class="bc-risk-summary">' + risk.summary + '</span></span></summary>' +
      '<div class="bc-terms">' +
      '<div><h3>Новий договір</h3><p>' + esc(risk.text) + '</p></div>' +
      '<div><h3>Умова для звірки</h3><p>' + esc(risk.baseline) + '</p><p class="bc-source">' +
      esc(risk.source) + '</p></div></div></details>';
  }

  function comparison() {
    return heading('Три умови потребують погодження', 'Звірка ' + esc(contract.id) + ' з попередніми умовами й правилами магазину') +
      '<div class="bc-chat" data-chat></div><div class="bc-risks" data-results hidden>' +
      risks.map(riskCard).join('') + '</div><div class="o-actions" data-actions hidden>' +
      button('draft', 'Запропонувати правки', 'spark') + '</div>';
  }

  function draft() {
    const risk = risks[state.reviewed];
    return heading('Запропоновані правки', esc(contract.id) + ' · перевірте кожне формулювання') +
      '<ul class="bc-progress" aria-label="Розгляд правок">' + risks.map(({ n }, index) =>
        '<li class="o-badge ' + (index < state.reviewed ? 'o-badge--ok' : index === state.reviewed ? 'o-badge--ai' : '') +
          '"' + (index === state.reviewed ? ' aria-current="step"' : '') + '>п. ' + n +
          (index < state.reviewed ? ' · затверджено' : '') + '</li>').join('') +
      '</ul><div class="bc-chat" data-chat></div><div class="o-actions" data-actions data-clause="' + risk.n + '" hidden>' +
      button('approve', 'Затвердити п. ' + risk.n, 'check', 'o-btn--sun') + '</div>';
  }

  function done() {
    return heading('Протокол розбіжностей готовий', 'Наталія Гриценко затвердила три правки до договору ' + esc(contract.id) + '.') +
      '<section class="o-card bc-file bc-export">' + K.icon('doc') + '<div><h2 class="o-h2">Протокол розбіжностей</h2>' +
      '<p>п. 3.2 «Оплата» · п. 4.1 «Зміна ціни» · п. 5.4 «Претензії»</p>' +
      '<p class="o-demo-mark">' + mark + '</p></div></section><div class="o-actions">' +
      button('docx', 'Завантажити DOCX', 'download', 'o-btn--sun') +
      button('compare', 'Повернутися до звірки', 'back', 'o-btn--ghost') +
      button('restart', 'До завантаження договору', 'doc', 'o-btn--ghost bc-manual') + '</div>';
  }

  const layouts = { file, compare: comparison, draft, done };
  const comparedWith = 'Договір за 2025 рік · норми закупівель · регламент приймання';

  function reply(think) {
    const actions = screen.querySelector('[data-actions]');
    const results = screen.querySelector('[data-results]');
    if (!actions) return;
    const risk = risks[state.reviewed];
    const view = state.view;
    const answer = view === 'compare' ?
      '<p>У <b>трьох із чотирьох</b> перевірених пунктів умови змінилися або суперечать правилам магазину.</p>' :
      '<h2 class="o-h2">п. ' + risk.n + ' · ' + risk.title + '</h2>' +
      '<p class="bc-proposed">' + esc(risk.proposal) + '</p><p class="bc-reason">' + esc(risk.risk) + '</p>';
    const source = view === 'compare' ? comparedWith : risk.source;
    K.ask(screen.querySelector('[data-chat]'), answer, { source, think }).then(() => {
      if (results) results.hidden = false;
      actions.hidden = false;
    });
  }

  function render({ focus = false, think = 0 } = {}) {
    screen.innerHTML = '<div data-steps></div><div class="bc-view">' + layouts[state.view]() + '</div>';
    K.steps(screen.querySelector('[data-steps]'), steps, views.indexOf(state.view));
    Stage.state(state.view === 'file' && state.attached ? 'attached' : state.view);
    if (focus) {
      window.scrollTo(0, 0);
      screen.querySelector('h1').focus({ preventScroll: true });
    }
    reply(think);
  }

  async function buildDocx() {
    const paragraph = (text, { size = 21, bold = false, color = '172233', after = 100, keep = false } = {}) =>
      '<w:p><w:pPr>' + (keep ? '<w:keepNext/>' : '') + '<w:spacing w:after="' + after + '"/></w:pPr><w:r><w:rPr>' +
      '<w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="' + size + '"/><w:color w:val="' + color + '"/>' +
      (bold ? '<w:b/>' : '') + '</w:rPr><w:t xml:space="preserve">' + esc(text) + '</w:t></w:r></w:p>';
    const body = paragraph(mark, { size: 18, color: '526173' }) +
      paragraph('Протокол розбіжностей', { size: 32, bold: true }) +
      paragraph('До договору поставки ' + contract.id + ' · ' + LUX.fmt.dateNum(LUX.today)) +
      paragraph(LUX.org.name + ' і ' + supplier.name, { after: 220 }) +
      risks.map((risk) =>
        paragraph('п. ' + risk.n + ' · ' + risk.title, { size: 24, bold: true, keep: true }) +
        paragraph('Чинна редакція проєкту — ' + risk.text, { keep: true }) +
        paragraph('Запропонована редакція — ' + risk.proposal, { keep: true }) +
        paragraph('Підстава — ' + risk.source + '. ' + risk.baseline, { size: 19, color: '526173', after: 200 })
      ).join('') + paragraph('Затвердила ' + nataliia.name + ', бухгалтерка.', { bold: true });
    const zip = new JSZip();
    zip.file('[Content_Types].xml', '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
    zip.file('_rels/.rels', '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    zip.file('word/document.xml', '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:body>' + body + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>' +
      '<w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080" w:header="540" w:footer="540" w:gutter="0"/>' +
      '</w:sectPr></w:body></w:document>');
    return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }

  async function download(target) {
    target.disabled = true;
    try {
      D.download(await buildDocx(), 'Протокол_розбіжностей_' + fileId + '_ДЕМО.docx');
      target.dataset.downloaded = 'true';
      if (!document.body.classList.contains('ot-on')) D.toast('Файл DOCX завантажено');
    } catch (error) {
      console.error(error);
      D.toast('Не вдалося підготувати файл. Спробуйте ще раз.', { error: true });
    } finally {
      target.disabled = false;
    }
  }

  screen.addEventListener('click', (event) => {
    const target = event.target.closest('button[data-action]');
    if (!target || target.disabled) return;
    const { action } = target.dataset;
    if (action === 'docx') {
      download(target);
      return;
    }
    if (action === 'attach') {
      state.attached = true;
    } else if (action === 'approve') {
      state.reviewed += 1;
      state.view = state.reviewed === risks.length ? 'done' : 'draft';
    } else if (action === 'restart') {
      state.attached = false;
      state.reviewed = 0;
      state.view = 'file';
    } else {
      state.reviewed = 0;
      state.view = action;
    }
    store.set(state);
    render({ focus: true, think: 820 });
  });

  render();
})();
