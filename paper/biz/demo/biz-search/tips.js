window.NGOStage.init({
  id: 'biz-search',
  storage: ['pp-biz-search'],
  casePage: '/paper/biz/',
  caseAnchor: 'demos-info',
  backLabel: 'Назад до сторінки',
  primary: '[data-bs="search"], [data-bs="map"], [data-bs="substitute"], [data-bs="add"], [data-bs="download"]',
  tips: {
    search: [
      { kind: 'tip', title: 'Запит своїми словами', text: 'Спробуйте «клей для плитки», Ceresit CM 11 або KT-20455. Кнопка «Голосом» підставляє зразок диктування.' }
    ],
    result: [
      { kind: 'what', title: 'Одна картка замість трьох перевірок', text: 'Консультант бачить ціну з акцією, залишок і адресу полиці з даних магазину.' }
    ],
    map: [
      { kind: 'how', title: 'Адреса в залі', text: 'На схемі виділений ряд B‑2 у зоні сухих сумішей. Номер полиці є над схемою.' }
    ],
    substitute: [
      { kind: 'tip', title: 'Запасний варіант', text: 'Порівняйте ціну, залишок і призначення аналога перед тим, як запропонувати його клієнту.' }
    ],
    cart: [
      { kind: 'demo', title: 'Картка для покупця', text: 'У PNG є артикул, акційна ціна й місце товару в залі. Кошик існує в межах демонстрації.' }
    ]
  }
});
