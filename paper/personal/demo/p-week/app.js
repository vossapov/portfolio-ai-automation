/* Понеділкове зведення та п’ятничний огляд із синтетичних даних Марини. */
(() => {
  'use strict';

  const { MARYNA: maryna, OKit: kit, NGODemo: demo, NGOStage: stage } = window;
  const { esc, store, download, toast } = demo;
  const { ask, icon, steps } = kit;
  const { date, money } = maryna.fmt;
  const storage = store('pp-p-week');
  const state = { screen: 'monday', opened: false, group: '', marks: {}, approved: false, ...storage.get() };
  const screen = document.querySelector('#screen');
  const friday = '2026-12-18';
  const period = `${date(maryna.today).split(' ')[0]}–${date(friday)} 2026`;
  const documentMark = 'Демо-документ · вигадані дані';
  const reportTitle = 'Огляд тижня з помічником';
  const mondaySource = 'Календар · вхідні Gmail · податковий календар ФОП · нотатки iPhone';
  const fridaySource = 'Календар Марини · позначки у зведенні понеділка';
  const inbox = id => maryna.inbox.find(message => message.id === id);
  const tax = maryna.taxes.find(entry => entry.id === 't3');

  const meetings = [
    { title: 'Робоча зустріч із Петренками', when: 'Пн, 14 грудня · 11:00' },
    { title: 'Презентація концепції для «Зерна»', when: 'Чт, 17 грудня · 15:30' },
    { title: 'Виїзд на об’єкт Ірини Мельник', when: 'Пт, 18 грудня · 10:00' }
  ];

  const items = {
    m1: { title: `Відповідь — ${inbox('m1').from}`, detail: inbox('m1').subject, later: '15 грудня, 09:00' },
    m2: { title: `Відповідь — ${inbox('m2').from}`, detail: inbox('m2').subject, later: '15 грудня, 09:30' },
    tax: { title: tax.title, detail: `${money(tax.amount)} · до ${date(tax.due)} 2027` },
    note: { title: 'Зібрати зразки дерева', detail: 'Для презентації «Зерна» у четвер', later: '16 грудня, 09:00' }
  };

  const groups = [
    { id: 'meetings', icon: 'calendar', label: 'Зустрічі', count: meetings.length, source: 'Календар Марини' },
    { id: 'mail', icon: 'send', label: 'Листи', count: 2, source: 'Gmail · листи Віри Петренко й кав’ярні «Зерно»' },
    { id: 'tax', icon: 'doc', label: 'Податок', count: 1, source: 'Лист Дії · податковий календар ФОП' },
    { id: 'note', icon: 'clock', label: 'Нагадування', count: 1, source: 'Голосова нотатка Марини про презентацію «Зерна»' }
  ];

  const save = () => storage.set(state);
  const focus = selector => screen.querySelector(selector)?.focus({ preventScroll: true });

  function monday() {
    return `
      <div class="pw-layout">
        <header class="pw-intro">
          <p class="pw-date"><time datetime="${maryna.today}">Понеділок, 14 грудня · 08:00</time></p>
          <h1 class="o-h1" tabindex="-1">Ранкове зведення</h1>
          <p class="o-lead">Зустрічі, відповіді клієнтам і нагадування, які Марина переглядає з телефона перед роботою.</p>
        </header>
        <section class="o-phone pw-phone" aria-label="Ранкове зведення на iPhone">
          <div class="pw-phone-top">
            <span class="pw-phone-mark">${icon('spark')}</span>
            <div><b>Ваш тиждень</b><span>${esc(period)}</span></div>
            <time datetime="08:00">08:00</time>
          </div>
          <div class="pw-phone-body">
            <div class="pw-ai" id="pwMonday"></div>
            <div id="pwDigest">${state.opened ? digest() : `<div class="pw-notification">
                <h2 class="o-h2">Зведення на понеділок</h2>
                <p>Перегляньте календар і вирішіть, що зробити сьогодні.</p>
                <button type="button" class="o-btn pw-primary" data-open>${icon('spark')} Зібрати зведення</button>
              </div>`}</div>
          </div>
        </section>
        <div class="pw-review-entry"${state.opened ? '' : ' hidden'}>
          <button type="button" class="o-btn pw-primary" data-review>До п’ятничного огляду ${icon('arrow')}</button>
        </div>
      </div>`;
  }

  function digest() {
    return `<div class="pw-overview" role="group" aria-label="Розділи ранкового зведення">
      ${groups.map(group => `
        <button type="button" class="pw-group" data-group="${group.id}" aria-controls="pwDetail" aria-pressed="${state.group === group.id}">
          ${icon(group.icon)}<span>${group.label}</span><b>${group.count}</b>
        </button>`).join('')}
    </div><div id="pwDetail">${detail()}</div>`;
  }

  function detail() {
    const group = groups.find(entry => entry.id === state.group);
    if (!group) return '';
    let body;
    if (group.id === 'meetings') {
      body = `<ul class="pw-list">${meetings.map(meeting => `<li class="pw-item"><b>${esc(meeting.title)}</b><span>${esc(meeting.when)}</span></li>`).join('')}</ul>`;
    } else {
      const keys = group.id === 'mail' ? ['m1', 'm2'] : [group.id];
      body = keys.map(itemCard).join('');
    }
    return `<section class="pw-detail" aria-labelledby="pwDetailTitle">
      <h2 class="o-h2" id="pwDetailTitle">${group.label}</h2>${body}
      <p class="pw-sub">${icon('doc')} ${esc(group.source)}</p>
    </section>`;
  }

  function itemCard(id) {
    const item = items[id];
    const mark = state.marks[id];
    const status = mark === 'moved' ? 'Перенесено на ' + item.later : id === 'tax' ? 'Строк перевірено' : 'Зроблено';
    return `<article class="pw-item" data-item="${id}">
      <h3>${esc(item.title)}</h3><p>${esc(item.detail)}</p>
      <div class="pw-item-actions">
        ${mark
          ? `<span class="o-badge ${mark === 'moved' ? 'o-badge--warn' : 'o-badge--ok'}" role="status">${esc(status)}</span>
             <button type="button" class="pw-undo" data-mark="clear" aria-label="Скасувати позначку: ${esc(item.title)}">Скасувати</button>`
          : `<button type="button" class="o-btn o-btn--sm" data-mark="done">${id === 'tax' ? 'Строк перевірено' : 'Зроблено'}</button>
             ${item.later ? '<button type="button" class="o-btn o-btn--ghost o-btn--sm" data-mark="moved">Перенести</button>' : ''}`}
      </div>
    </article>`;
  }

  async function openDigest(button) {
    button.disabled = true;
    const box = screen.querySelector('#pwMonday');
    await ask(box, '<p><b>Доброго ранку, Марино!</b> У календарі три зустрічі. На відповіді чекають два клієнти. Додала до зведення строк сплати та нагадування про зразки.</p>', { think: 870, source: mondaySource });
    if (!box.isConnected) return;
    state.opened = true;
    save();
    screen.querySelector('#pwDigest').innerHTML = digest();
    screen.querySelector('.pw-review-entry').hidden = false;
    if (!document.body.classList.contains('ot-on')) focus('[data-group="meetings"]');
  }

  function reportSections() {
    const groups = [
      { key: 'done', label: 'Зроблено', badge: 'o-badge--ok', rows: [] },
      { key: 'moved', label: 'Перенесено', badge: 'o-badge--warn', rows: [] },
      { key: 'pending', label: 'Потребує уваги', badge: '', rows: [] }
    ];
    for (const [id, item] of Object.entries(items)) {
      const mark = state.marks[id] || 'pending';
      const group = groups.find(group => group.key === mark);
      const detail = mark === 'moved' ? item.later : mark === 'done' && id === 'tax' ? 'Строк перевірено · ' + item.detail : item.detail;
      group.rows.push({ title: item.title, detail });
    }
    return groups.filter(group => group.rows.length).concat({
      key: 'calendar', label: 'У календарі', badge: '',
      rows: meetings.map(meeting => ({ title: meeting.title, detail: meeting.when }))
    });
  }

  function review() {
    return `
      <header class="pw-review-head">
        <p class="pw-date"><time datetime="${friday}">П’ятниця, 18 грудня</time></p>
        <h1 class="o-h1" tabindex="-1">Огляд тижня</h1>
        <p class="o-lead">${esc(maryna.me.name)} · ${esc(period)}</p>
      </header>
      <div class="pw-ai" id="pwFriday"></div>
      <div id="pwReport"></div>`;
  }

  function reportCards(sections) {
    return `<div class="pw-report-grid">${sections.map(section => `
      <section class="o-card pw-report-card pw-report-card--${section.key}" data-report="${section.key}">
        <div class="pw-report-title"><h2 class="o-h2">${section.label}</h2><span class="o-badge ${section.badge}" aria-hidden="true">${section.rows.length}</span></div>
        <ul class="pw-list">${section.rows.map(row => `<li><b>${esc(row.title)}</b><span>${esc(row.detail)}</span></li>`).join('')}</ul>
      </section>`).join('')}</div><div id="pwReviewActions">${reviewActions()}</div>`;
  }

  function reviewActions() {
    return `<div class="pw-review-actions">
      ${state.approved ? `<div class="pw-ready">
          <p class="pw-approved" role="status">${icon('check')} Огляд затверджено Мариною</p>
          <p class="o-demo-mark">${documentMark}</p>
        </div>` : ''}
      <div class="o-actions">
        ${state.approved
          ? `<button type="button" class="o-btn o-btn--sun pw-primary" data-export="pdf">${icon('download')} Завантажити PDF</button>
             <button type="button" class="o-btn o-btn--ghost" data-export="md">${icon('doc')} Завантажити MD</button>`
          : `<button type="button" class="o-btn o-btn--sun pw-primary" data-approve>${icon('check')} Затвердити огляд</button>`}
        <button type="button" class="o-btn o-btn--ghost" data-monday>${icon('back')} До понеділка</button>
      </div>
    </div>`;
  }

  async function buildReview() {
    const box = screen.querySelector('#pwFriday');
    const sections = reportSections();
    const count = key => sections.find(section => section.key === key)?.rows.length || 0;
    await ask(box, `<p>Готово — <b>${count('done')}</b>, перенесено — <b>${count('moved')}</b>, потребує уваги — <b>${count('pending')}</b>. Нижче є дати перенесення й події з календаря.</p>`,
      { think: state.approved ? 0 : 960, source: fridaySource });
    if (box.isConnected) screen.querySelector('#pwReport').innerHTML = reportCards(sections);
  }

  function render() {
    const isReview = state.screen === 'friday';
    screen.innerHTML = '<div id="pwSteps"></div>' + (isReview ? review() : monday());
    steps(screen.querySelector('#pwSteps'), ['Понеділок', 'П’ятниця', 'Файл'], state.approved ? 2 : Number(isReview));
    stage.state(state.approved ? 'file' : state.screen);
    if (isReview) buildReview();
  }

  function go(to) {
    state.screen = to;
    if (to === 'monday') state.approved = false;
    save();
    render();
    window.scrollTo(0, 0);
    focus('h1');
  }

  function exportMarkdown(sections) {
    const paragraphs = sections.flatMap(section => [
      `## ${section.label}`, '', ...section.rows.map(row => `- **${row.title}** · ${row.detail}`), ''
    ]);
    const text = [
      '# ' + reportTitle, '', documentMark, '', `${maryna.me.name} · ${period}`, '',
      ...paragraphs, fridaySource, '', 'Затвердила Марина Коваль.', ''
    ].join('\n');
    return new Blob([text], { type: 'text/markdown;charset=utf-8' });
  }

  // Системний шрифт на полотні зберігає кирилицю під час експорту через локальний jsPDF.
  function exportPdf(sections) {
    const page = document.createElement('canvas');
    page.width = 1240;
    page.height = 1754;
    const ctx = page.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, page.width, page.height);
    ctx.fillStyle = '#1f3a5f';
    ctx.fillRect(0, 0, page.width, 280);
    ctx.fillStyle = '#f28c38';
    ctx.fillRect(100, 77, 65, 6);

    function text(value, x, y, size, color, weight = 400) {
      ctx.fillStyle = color;
      ctx.font = `${weight} ${size}px system-ui, sans-serif`;
      ctx.fillText(value, x, y);
    }

    text(reportTitle, 100, 152, 54, '#fff', 700);
    text(`${maryna.me.name} · ${period}`, 100, 210, 29, '#e4eef8');
    text(documentMark, 100, 330, 25, '#546174', 600);

    let y = 419;
    for (const section of sections) {
      text(section.label, 100, y, 32, '#1f3a5f', 700);
      y += 19;
      ctx.fillStyle = '#e4eef8';
      ctx.fillRect(100, y, 1040, 2);
      for (const row of section.rows) {
        y += 42;
        text(row.title, 100, y, 28, '#172233', 600);
        y += 31;
        text(row.detail, 100, y, 25, '#546174');
      }
      y += 63;
    }

    text(fridaySource, 100, 1570, 24, '#546174');
    text('Затвердила Марина Коваль', 100, 1610, 24, '#1f3a5f', 600);
    const pdf = new window.jspdf.jsPDF({ format: 'a4', unit: 'mm', compress: true });
    pdf.setProperties({ title: reportTitle, author: maryna.me.name });
    pdf.addImage(page.toDataURL('image/png'), 'PNG', 0, 0, 210, 297);
    return pdf.output('blob');
  }

  screen.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const { group, mark, export: format } = button.dataset;
    if (button.hasAttribute('data-open')) {
      openDigest(button);
    } else if (group) {
      state.group = group;
      save();
      screen.querySelectorAll('[data-group]').forEach(control => control.setAttribute('aria-pressed', control.dataset.group === group));
      screen.querySelector('#pwDetail').innerHTML = detail();
    } else if (mark) {
      const card = button.closest('[data-item]');
      const id = card.dataset.item;
      if (mark === 'clear') delete state.marks[id];
      else state.marks[id] = mark;
      save();
      card.outerHTML = itemCard(id);
      focus(`[data-item="${id}"] button`);
    } else if (button.hasAttribute('data-review')) {
      go('friday');
    } else if (button.hasAttribute('data-monday')) {
      go('monday');
    } else if (button.hasAttribute('data-approve')) {
      state.approved = true;
      save();
      steps(screen.querySelector('#pwSteps'), ['Понеділок', 'П’ятниця', 'Файл'], 2);
      stage.state('file');
      screen.querySelector('#pwReviewActions').innerHTML = reviewActions();
      if (!document.body.classList.contains('ot-on')) screen.querySelector('[data-export="pdf"]').focus();
    } else if (format && state.approved) {
      try {
        const sections = reportSections();
        const file = format === 'pdf' ? exportPdf(sections) : exportMarkdown(sections);
        download(file, 'Огляд_тижня_14–18_грудня_ДЕМО.' + format);
        toast('Огляд завантажено');
      } catch {
        toast('Не вдалося завантажити огляд', { error: true });
      }
    }
  });

  render();
})();
