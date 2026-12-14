(function () {
  'use strict';

  const L = window.LUX;
  const K = window.OKit;
  const D = window.NGODemo;
  const stage = window.NGOStage;
  const store = D.store('pp-biz-search');
  const main = L.product('KT-20455');
  const substitute = {
    sku: 'KT-20456', name: 'Клей для плитки 25 кг', brand: 'Каштан Основа',
    price: 365, stock: 32, zone: 'B', row: 2, shelf: 2
  };
  const queryExample = 'клей для плитки';
  const demoMark = 'Демо-документ · вигадані дані';
  const source = 'Каталог «Каштана» · реєстр акцій і залишків · ' + L.fmt.dateNum(L.today);
  const stepIndex = { search: 0, result: 1, map: 2, substitute: 2, cart: 3 };
  const steps = ['Пошук', 'Товар', 'Мапа', 'Кошик'];
  const screen = document.getElementById('screen');
  const saved = store.get();
  const state = Object.assign({ view: 'search', query: '', cart: false }, saved);
  let busy = false;

  screen.innerHTML = '<div class="o-phone bs-phone"><div class="bs-toolbar"><span class="bs-toolbar-mark" aria-hidden="true">К</span>' +
    '<b>Довідник залу</b><span class="bs-cart-status" role="status"></span></div>' +
    '<div class="bs-body"><div class="bs-steps"></div><div class="bs-view"></div></div></div>';
  const view = screen.querySelector('.bs-view');

  function go(next) {
    state.view = next;
    store.set(state);
    render();
    view.querySelector('h1').focus({ preventScroll: true });
  }

  function locationOf(p) {
    return 'Ряд ' + p.zone + '‑' + p.row + ' · полиця ' + p.shelf;
  }

  function button(action, label, kind = '', icon = '') {
    return '<button type="button" class="o-btn ' + kind + '" data-bs="' + action + '">' +
      (icon ? K.icon(icon) : '') + label + '</button>';
  }

  function heading(text) {
    return '<h1 class="o-h1 bs-heading" tabindex="-1">' + text + '</h1>';
  }

  function renderSearch() {
    view.innerHTML = heading('Знайти товар') +
      '<form class="o-card bs-search" data-bs-form>' +
        '<label class="o-field" for="bs-query"><span>Назва, марка або артикул</span></label>' +
        '<input id="bs-query" class="o-input" name="query" type="search" maxlength="100" autocomplete="off" placeholder="Наприклад, клей для плитки" value="' + D.esc(state.query) + '" required>' +
        '<div class="bs-search-actions"><button type="submit" class="o-btn" data-bs="search">' + K.icon('spark') + ' Знайти</button>' +
          button('voice', 'Голосом', 'o-btn--ghost') + '</div>' +
        '<p class="bs-note" role="status" data-bs-dictation></p>' +
      '</form><div class="bs-chat"></div>' +
      (state.cart ? button('cart', 'Відкрити кошик', 'o-btn--ghost') : '');
  }

  function renderResult() {
    view.innerHTML = heading('Знайдений товар') + `
      <article class="o-card bs-product" data-bs-result>
        <div class="bs-product-top">
          <div><p class="bs-note">${main.brand} · ${main.sku}</p><h2 class="o-h2">${main.name}</h2></div>
          <span class="o-badge bs-sale">Акція</span>
        </div>
        <div class="bs-price"><strong>${L.fmt.money(main.promo)}</strong><del aria-label="Звичайна ціна ${L.fmt.money(main.price)}">${L.fmt.money(main.price)}</del></div>
        <div class="bs-stock"><b>Залишок · ${main.stock} мішків</b><span class="o-badge o-badge--warn">Нижче мінімуму (${main.min})</span></div>
        <p class="bs-location">${locationOf(main)}</p>
        ${button('map', 'Показати на мапі', '', 'arrow')}
        <p class="bs-note">${source}</p>
      </article>
      ${button('reset', 'Новий пошук', 'o-btn--ghost o-btn--sm', 'back')}`;
  }

  function renderMap() {
    const zones = L.zones.map(zone => {
      const current = zone.id === main.zone;
      return '<li class="bs-zone' + (current ? ' bs-zone--current' : '') + '"><b>' +
        zone.id + '</b><span>' + zone.name + '</span>' +
        (current ? '<span class="bs-map-pin" aria-label="Тут товар">B‑2</span>' : '') + '</li>';
    }).join('');
    view.innerHTML = heading('Мапа залу') + `
      <section class="o-card bs-map" data-bs-map aria-label="Схема зон будмаркету">
        <div><h2 class="o-h2">${locationOf(main)}</h2><p class="bs-note">${main.brand} · сухі суміші</p></div>
        <ul class="bs-zones">${zones}</ul>
        <p class="bs-entrance">↑ Вхід</p>
        ${button('substitute', 'Перевірити аналог', '', 'arrow')}
        <p class="bs-note">План залу «Каштана» · зона ${main.zone}</p>
      </section>
      ${button('result', 'До товару', 'o-btn--ghost o-btn--sm', 'back')}`;
  }

  function renderSubstitute() {
    view.innerHTML = heading('Аналог у наявності') + `
      <section class="o-card bs-product" data-bs-alternative>
        <div><p class="bs-note">${substitute.sku} · ${substitute.name}</p><h2 class="o-h2">${substitute.brand}</h2></div>
        <div class="bs-stock"><strong>${L.fmt.money(substitute.price)}</strong><span class="o-badge o-badge--ok">Є ${substitute.stock} мішки</span></div>
        <p class="bs-location">${locationOf(substitute)}</p>
        <p class="bs-note">Для керамічної плитки на жорсткій основі всередині приміщень. Джерело · картка ${substitute.sku} і залишки «Каштана».</p>
      </section>
      <section class="o-card bs-choice" aria-label="Вибраний товар">
        <p><b>${main.brand}</b> · 1 мішок · ${L.fmt.money(main.promo)}</p>
        ${button('add', state.cart ? 'Відкрити кошик клієнта' : 'Покласти в кошик клієнта', 'o-btn--sun', 'plus')}
      </section>
      ${button('map', 'До мапи', 'o-btn--ghost o-btn--sm', 'back')}`;
  }

  function renderCart() {
    view.innerHTML = heading('Кошик клієнта') + `
      <article class="o-card bs-product" data-bs-cart>
        <span class="o-badge o-badge--ok">Додано 1 мішок</span>
        <div><p class="bs-note">${main.brand} · ${main.sku}</p><h2 class="o-h2">${main.name}</h2></div>
        <div class="bs-price"><strong>${L.fmt.money(main.promo)}</strong><del>${L.fmt.money(main.price)}</del></div>
        <p class="bs-location">${locationOf(main)}</p>
        ${button('download', 'Завантажити картку (PNG)', 'o-btn--sun', 'download')}
        <p class="o-demo-mark">${demoMark}</p>
      </article>
      ${button('reset', 'Новий пошук', 'o-btn--ghost o-btn--sm', 'back')}`;
  }

  const views = { search: renderSearch, result: renderResult, map: renderMap, substitute: renderSubstitute, cart: renderCart };

  function render() {
    const current = Object.hasOwn(views, state.view) ? state.view : 'search';
    K.steps(screen.querySelector('.bs-steps'), steps, stepIndex[current]);
    screen.querySelector('.bs-cart-status').textContent = state.cart ? 'Кошик · 1' : 'Кошик · 0';
    views[current]();
    stage.state(current);
  }

  function dictate() {
    const input = screen.querySelector('#bs-query');
    input.value = queryExample;
    input.classList.add('o-prefilled');
    screen.querySelector('[data-bs-dictation]').textContent = 'Приклад диктування підставлено.';
  }

  async function search(event) {
    event.preventDefault();
    if (busy) return;
    const input = screen.querySelector('#bs-query');
    const submit = screen.querySelector('[data-bs="search"]');
    const voice = screen.querySelector('[data-bs="voice"]');
    const query = input.value.trim();
    if (!query) {
      input.focus();
      return;
    }
    busy = submit.disabled = voice.disabled = input.readOnly = true;
    state.query = query;
    store.set(state);
    const chat = screen.querySelector('.bs-chat');
    chat.replaceChildren();
    K.me(chat, query);
    const normalized = query.toLocaleLowerCase('uk').replace(/\s+/g, ' ');
    const productMatch = [main.name, main.brand, main.sku].some(value => value.toLowerCase().includes(normalized));
    const answer = productMatch
      ? '<p>Знайшов ' + main.brand + '. Звірив ціну, акцію й залишок.</p>'
      : '<p>За цим запитом товару немає. Спробуйте «' + queryExample + '» або ' + main.sku + '.</p>';
    await K.ask(chat, answer, { think: 850, source });
    if (productMatch) {
      await K.wait(600);
      go('result');
    } else {
      submit.disabled = voice.disabled = input.readOnly = false;
      input.focus();
    }
    busy = false;
  }

  function cardPng() {
    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 1000;
    const ctx = canvas.getContext('2d');
    const { light, primary, dark, accent } = L.brand.colors;
    const rect = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };
    const text = (value, x, y, size, color = dark, weight = 400) => {
      ctx.fillStyle = color;
      ctx.font = weight + ' ' + size + 'px system-ui, sans-serif';
      ctx.fillText(value, x, y);
    };
    rect(0, 0, 1000, 1000, light);
    rect(0, 0, 1000, 158, primary);
    rect(0, 158, 1000, 12, accent);
    text(L.org.name, 64, 78, 48, '#fff', 750);
    text(L.org.city + ' · ' + L.org.address, 66, 125, 26, '#fff');
    text(main.brand + ' · ' + main.sku, 66, 244, 32, '#4b5563', 650);
    text(main.name, 64, 312, 52, dark, 750);
    text(L.fmt.money(main.promo), 61, 465, 100, primary, 800);
    text('Акційна ціна · замість ' + L.fmt.money(main.price), 66, 520, 34);
    rect(64, 574, 872, 3, '#d8d2ca');
    text('Де знайти', 66, 650, 30, '#4b5563', 650);
    text(locationOf(main), 65, 715, 54, dark, 750);
    text('Кошик клієнта · 1 мішок', 66, 798, 38, dark, 650);
    text('Ціна за даними каталогу на ' + L.fmt.dateNum(L.today), 66, 884, 27, '#4b5563');
    text(demoMark, 66, 942, 27, '#4b5563');
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG')), 'image/png');
    });
  }

  async function download(control) {
    control.disabled = true;
    try {
      const blob = await cardPng();
      D.download(blob, 'Картка_товару_KT-20455_ДЕМО.png');
      D.toast('Картку завантажено');
    } catch {
      D.toast('Не вдалося зберегти картку', { error: true });
    } finally {
      control.disabled = false;
    }
  }

  screen.addEventListener('submit', search);
  screen.addEventListener('input', event => {
    if (event.target.id === 'bs-query') {
      event.target.classList.remove('o-prefilled');
      screen.querySelector('[data-bs-dictation]').textContent = '';
    }
  });
  screen.addEventListener('click', event => {
    const control = event.target.closest('[data-bs]');
    if (!control || control.disabled || busy) return;
    const action = control.dataset.bs;
    if (action === 'voice') dictate();
    else if (action === 'add') {
      state.cart = true;
      go('cart');
    } else if (action === 'download') download(control);
    else if (action === 'reset') {
      state.query = '';
      go('search');
    } else if (action !== 'search') go(action);
  });

  render();
})();
