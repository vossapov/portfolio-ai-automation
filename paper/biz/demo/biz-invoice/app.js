/* Приймання поставки з підготовленого знімка. Рядки та суми беруться з LUX. */
(() => {
  'use strict';

  const { LUX, OKit: K, NGODemo: D, NGOStage: Stage, XLSX, JSZip } = window;
  const screen = document.querySelector('#screen');
  const store = D.store('pp-biz-invoice');
  const { esc } = D;
  const invoice = LUX.invoice;
  const supplier = LUX.supplier(invoice.supplier);
  const oleh = LUX.person('oleh');
  const clause = LUX.supplierContract.clauses.find(({ n }) => n === '5.4');
  // Дата виписки накладної й час фактичної поставки — різні реквізити.
  const receivedAt = LUX.fmt.date(LUX.today) + ' 2026 р. о 09:00';
  const deadline = '15 грудня 2026 р. о 09:00';
  const mark = 'Демо-документ · вигадані дані';
  const money = LUX.fmt.money;
  const rows = invoice.lines.map((row) => {
    const priceOrder = row.priceOrder ?? row.price;
    return { ...row, priceOrder, short: row.ordered - row.received, markup: row.price - priceOrder };
  });
  const shortage = rows.find((row) => row.short > 0);
  const increase = rows.find((row) => row.markup > 0);
  const linesSource = 'Знімок накладної ' + invoice.no;
  const compareSource = invoice.no + ' · замовлення ' + invoice.order;
  const claimSource = compareSource + ' · договір ' + LUX.supplierContract.id + ', п. ' + clause.n;
  const claim = [
    'Під час приймання поставки ' + receivedAt + ' за накладною ' + invoice.no + ' від ' +
      LUX.fmt.dateNum(invoice.date) + ' і замовленням ' + invoice.order + ' виявлено дві розбіжності.',
    'Просимо допоставити ' + shortage.short + ' мішків клею для плитки (' + shortage.sku + '). Отримали ' +
      shortage.received + ' із ' + shortage.ordered + ' мішків.',
    'Просимо виправити в накладній ціну ґрунтовки (' + increase.sku + ') з ' + money(increase.price) +
      ' до ' + money(increase.priceOrder) + ' за шт. ' +
      'Різниця за ' + increase.received + ' шт. становить ' + money(increase.received * increase.markup) + '.',
    'Строк подання претензії за п. ' + clause.n + ' — ' + deadline +
      '. Просимо підтвердити отримання претензії й повідомити дату допоставки.'
  ];
  const steps = ['Знімок', 'Рядки', 'Звірка', 'Чернетка', 'Файли'];
  const views = ['capture', 'read', 'compare', 'claim', 'files'];
  const saved = store.get();
  const state = { view: views.includes(saved?.view) ? saved.view : 'capture', captured: Boolean(saved?.captured) };

  function heading(title, sub) {
    return '<div class="bi-head" data-heading><h1 class="o-h1" tabindex="-1">' + title + '</h1>' +
      '<p class="o-lead">' + sub + '</p></div>';
  }

  function button(action, label, icon, variant = '') {
    return '<button type="button" class="o-btn bi-action ' + variant + '" data-action="' + action + '">' +
      K.icon(icon) + ' ' + label + '</button>';
  }

  function capture() {
    if (state.captured) {
      return heading('Знімок готовий до розпізнавання', esc(supplier.name) + ' · ' + esc(invoice.no)) +
        '<div class="o-card bi-file">' + K.icon('doc') + '<div><b>' + esc(invoice.no) +
        '.jpg</b><p class="o-muted">Зразок знімка · поставка ' + receivedAt + '</p></div>' +
        '<span class="o-badge o-badge--ok">Додано</span></div>' +
        '<div class="o-actions">' + button('read', 'Розпізнати рядки', 'spark') + '</div>';
    }

    return heading('Приймання поставки', esc(oleh.name) + ' · завідувач складу') +
      '<div class="bi-intake"><div class="o-phone bi-phone"><div class="bi-camera">' +
      '<p class="bi-camera-label">' + K.icon('camera') + ' Камера складу</p>' +
      '<div class="bi-camera-sheet" aria-label="Зразок накладної"><span>ВИДАТКОВА НАКЛАДНА</span>' +
      '<b>' + esc(invoice.no) + '</b><span>' + LUX.fmt.dateNum(invoice.date) + '</span>' +
      '<ul>' + rows.map((row) => '<li><span>' + esc(row.sku) + '</span><span>' + row.received + '</span></li>').join('') +
      '</ul></div><div class="o-actions">' + button('capture', 'Зробити знімок', 'camera') + '</div></div></div>' +
      '<section class="o-card bi-intake-note"><h2 class="o-h2">' + esc(supplier.name) + '</h2>' +
      '<p>Поставка за замовленням <b>' + esc(invoice.order) + '</b></p>' +
      '<p class="o-muted">' + receivedAt + '</p><span class="o-badge o-badge--warn">24 години на претензію</span></section></div>';
  }

  function recognized() {
    return '<table class="o-table bi-table"><thead><tr><th scope="col">Товар</th><th scope="col">Отримано</th>' +
      '<th scope="col">Ціна за од.</th></tr></thead><tbody>' + rows.map((row) =>
        '<tr><th scope="row"><b>' + esc(row.name) + '</b><br><span>' + esc(row.sku) + '</span></th><td>' +
        row.received + '</td><td>' + money(row.price) + '</td></tr>'
      ).join('') + '</tbody></table>';
  }

  function differenceCards() {
    return '<div class="bi-differences" data-result>' +
      '<section class="o-card bi-difference"><span class="o-badge o-badge--bad">Недовіз</span><h2 class="o-h2">−' +
      shortage.short + ' мішків клею</h2><p>' + shortage.ordered + ' замовлено · ' + shortage.received + ' отримано</p></section>' +
      '<section class="o-card bi-difference"><span class="o-badge o-badge--warn">Ціна вища</span><h2 class="o-h2">+' +
      money(increase.markup) + ' за шт. ґрунтовки</h2><p>' + money(increase.priceOrder) + ' за замовленням · ' +
      money(increase.price) + ' у накладній</p></section></div>';
  }

  function claimPreview() {
    return '<p class="bi-to">Кому — ' + esc(supplier.name) + '</p><h2 class="o-h2">Претензія за накладною ' +
      esc(invoice.no) + '</h2>' + claim.slice(1, 3).map((line) => '<p>' + esc(line) + '</p>').join('');
  }

  function fileRow(type, name, description) {
    return '<div class="o-card bi-file">' + K.icon('doc') + '<div><b>' + name + '</b><p class="o-muted">' +
      description + '</p></div>' + button(type, 'Завантажити ' + type.toUpperCase(), 'download', 'o-btn--sun') + '</div>';
  }

  const layouts = {
    capture,
    read: () => heading('Розпізнані рядки', esc(invoice.no) + ' · ' + LUX.fmt.dateNum(invoice.date)) +
      '<div class="bi-chat" data-chat></div><div class="o-actions" data-actions hidden>' +
      button('compare', 'Звірити із замовленням', 'arrow') + '</div>',
    compare: () => heading('Розбіжності з ' + esc(invoice.order), 'Кількість і ціна за кожним артикулом') +
      '<div class="bi-chat" data-chat></div><div data-differences hidden>' + differenceCards() + '</div>' +
      '<div class="o-actions" data-actions hidden>' + button('claim', 'Підготувати претензію', 'spark') + '</div>',
    claim: () => heading('Чернетка претензії', 'Подати до ' + deadline + ' · п. ' + clause.n + ' договору') +
      '<div class="bi-chat bi-claim" data-chat></div><div class="o-actions" data-actions hidden>' +
      button('files', 'Затвердити претензію', 'check', 'o-btn--sun') + '</div>',
    files: () => heading('Розбіжності й претензія готові', 'Претензію затвердив ' + esc(oleh.name) + '.') +
      '<div class="bi-files">' +
      fileRow('xlsx', 'Звірка ' + esc(invoice.no) + ' і ' + esc(invoice.order), 'Таблиця кількості та цін') +
      fileRow('docx', 'Претензія до постачальника', esc(supplier.name)) +
      '</div><p class="o-demo-mark">' + mark + '</p><div class="o-actions">' +
      button('claim', 'Переглянути претензію', 'back', 'o-btn--ghost') +
      button('restart', 'До знімка накладної', 'camera', 'o-btn--ghost bi-manual') + '</div>'
  };

  const replies = {
    read: [recognized(), linesSource],
    compare: ['<p>У трьох рядках знайдено <b>дві розбіжності</b>. Кількість і ціна шпаклівки збігаються.</p>', compareSource],
    claim: [claimPreview(), claimSource]
  };

  function render({ focus = false, think = 0 } = {}) {
    const view = state.view;
    screen.innerHTML = '<div data-steps></div><div class="bi-view">' + layouts[view]() + '</div>';
    K.steps(screen.querySelector('[data-steps]'), steps, views.indexOf(view));
    Stage.state(state.captured && view === 'capture' ? 'captured' : view);
    if (focus) {
      window.scrollTo(0, 0);
      screen.querySelector('h1').focus({ preventScroll: true });
    }
    if (replies[view]) {
      const [answer, source] = replies[view];
      const actions = screen.querySelector('[data-actions]');
      const differences = screen.querySelector('[data-differences]');
      K.ask(screen.querySelector('[data-chat]'), answer, { source, think }).then(() => {
        if (differences) differences.hidden = false;
        actions.hidden = false;
      });
    }
  }

  function workbook() {
    const sheet = XLSX.utils.aoa_to_sheet([
      [mark],
      ['Розбіжності', invoice.no, invoice.order],
      ['Постачальник', supplier.name],
      ['Виписано', LUX.fmt.dateNum(invoice.date), 'Отримано', receivedAt],
      ['Затвердив', oleh.name],
      [],
      ['Артикул', 'Товар', 'Замовлено', 'Отримано', 'Недовіз', 'Ціна за замовленням, грн',
        'Ціна в накладній, грн', 'Різниця за од., грн', 'Різниця за отриману кількість, грн'],
      ...rows.filter((row) => row.short || row.markup).map((row) => [
        row.sku, row.name, row.ordered, row.received, row.short, row.priceOrder, row.price,
        row.markup, row.received * row.markup
      ])
    ]);
    sheet['!cols'] = [15, 44, 15, 24, 12, 27, 23, 22, 36].map((wch) => ({ wch }));
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, 'Розбіжності');
    return new Blob([XLSX.write(book, { type: 'array', bookType: 'xlsx' })], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
  }

  async function claimDocx() {
    const paragraph = (text, { size = 22, bold = false, color = '172233', after = 140 } = {}) =>
      '<w:p><w:pPr><w:spacing w:after="' + after + '"/></w:pPr><w:r><w:rPr>' +
      '<w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="' + size + '"/><w:color w:val="' + color + '"/>' +
      (bold ? '<w:b/>' : '') + '</w:rPr><w:t xml:space="preserve">' + esc(text) + '</w:t></w:r></w:p>';
    const body = paragraph(mark, { size: 18, color: '526173' }) +
      paragraph('Претензія за накладною ' + invoice.no, { size: 32, bold: true }) +
      paragraph('Кому — ' + supplier.name + ' · ' + supplier.contact) +
      paragraph('Від кого — ' + LUX.org.name + ', ' + LUX.org.city + ', ' + LUX.org.address, { after: 240 }) +
      claim.map((line) => paragraph(line)).join('') +
      paragraph('Затвердив ' + oleh.name + ', завідувач складу.', { bold: true }) +
      paragraph('Джерела — ' + claimSource, { size: 18, color: '526173' });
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

  const exports = {
    xlsx: [workbook, 'Розбіжності_' + invoice.no + '_' + invoice.order + '_ДЕМО.xlsx'],
    docx: [claimDocx, 'Претензія_' + invoice.no + '_ДЕМО.docx']
  };

  async function download(action, target) {
    const [make, name] = exports[action];
    target.disabled = true;
    try {
      D.download(await make(), name);
      target.dataset.downloaded = 'true';
      if (!document.body.classList.contains('ot-on')) D.toast('Файл ' + action.toUpperCase() + ' завантажено');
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
    if (exports[action]) {
      download(action, target);
      return;
    }
    if (action === 'capture') {
      state.captured = true;
    } else if (action === 'restart') {
      state.captured = false;
      state.view = 'capture';
    } else {
      state.view = action;
    }
    store.set(state);
    render({ focus: true, think: 900 });
  });

  render();
})();
