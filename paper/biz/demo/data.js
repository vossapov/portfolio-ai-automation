/* Будмаркет «Каштан» — ВИГАДАНИЙ магазин для всіх демо сторінки /paper/biz/ (ШІ-помічники для бізнесу).
   Усі люди, товари, ціни, постачальники й документи синтетичні. Демо читають дані, але НЕ змінюють файл;
   власний стан демо тримає в localStorage під своїм ключем. «Сьогодні» — понеділок, 14 грудня 2026. */
(function () {
  'use strict';
  var D = {
    today: '2026-12-14',
    org: { name: 'Будмаркет «Каштан»', short: 'Каштан', mark: 'К', city: 'Біла Церква', address: 'вул. Ярослава Мудрого, 40', hours: '8:00–20:00', area: '1 800 м²', staff: 23, site: 'kashtan.demo', instagram: '@kashtan_budmarket_demo', telegram: '@kashtan_demo' },
    staff: [
      { id: 'serhii', name: 'Сергій Литвин', short: 'Сергій', role: 'Власник', initials: 'СЛ', color: '#1f3a5f' },
      { id: 'kateryna', name: 'Катерина Бондар', short: 'Катерина', role: 'Маркетинг і соцмережі', initials: 'КБ', color: '#d9772b' },
      { id: 'dmytro', name: 'Дмитро Савенко', short: 'Дмитро', role: 'Продавець-консультант', initials: 'ДС', color: '#2f7d6d' },
      { id: 'oleh', name: 'Олег Ковтун', short: 'Олег', role: 'Завідувач складу', initials: 'ОК', color: '#8a4fb8' },
      { id: 'nataliia', name: 'Наталія Гриценко', short: 'Наталія', role: 'Бухгалтерка', initials: 'НГ', color: '#5b6b7d' }
    ],
    brand: { colors: { primary: '#c8102e', dark: '#1d1d1f', light: '#f6f3ee', accent: '#ffb400' }, tone: 'Просто, по-сусідськи, на «ви». Ціна й вигода — в першому рядку. Без капслоку й знаків оклику підряд.', hashtags: ['#КаштанБудмаркет', '#БілаЦерква', '#ремонт'] },
    zones: [ { id: 'A', name: 'Фарби й декор' }, { id: 'B', name: 'Сухі суміші' }, { id: 'C', name: 'Інструмент' }, { id: 'D', name: 'Сантехніка' }, { id: 'E', name: 'Електрика' }, { id: 'F', name: 'Сад і сезон' } ],
    products: [
      { sku: 'KT-10231', name: 'Фарба інтер’єрна біла матова 10 л', brand: 'Снєжка', price: 1249, promo: 999, stock: 34, min: 20, zone: 'A', row: 3, shelf: 2, supplier: 's1', sold30: 61 },
      { sku: 'KT-10232', name: 'Фарба інтер’єрна біла матова 2,5 л', brand: 'Снєжка', price: 389, promo: null, stock: 8, min: 15, zone: 'A', row: 3, shelf: 3, supplier: 's1', sold30: 44 },
      { sku: 'KT-20410', name: 'Шпаклівка фінішна 20 кг', brand: 'Ceresit CT 127', price: 465, promo: null, stock: 52, min: 30, zone: 'B', row: 1, shelf: 1, supplier: 's2', sold30: 70 },
      { sku: 'KT-20455', name: 'Клей для плитки 25 кг', brand: 'Ceresit CM 11', price: 398, promo: 349, stock: 6, min: 40, zone: 'B', row: 2, shelf: 1, supplier: 's2', sold30: 96 },
      { sku: 'KT-30102', name: 'Дриль-шуруповерт 18 В, 2 акумулятори', brand: 'Dnipro-M', price: 3299, promo: null, stock: 11, min: 5, zone: 'C', row: 5, shelf: 2, supplier: 's3', sold30: 9 },
      { sku: 'KT-30188', name: 'Набір свердел по бетону 5 шт.', brand: 'Intertool', price: 219, promo: null, stock: 140, min: 30, zone: 'C', row: 6, shelf: 4, supplier: 's3', sold30: 3 },
      { sku: 'KT-40015', name: 'Змішувач для ванни з душем', brand: 'Grohe Start', price: 4150, promo: null, stock: 4, min: 3, zone: 'D', row: 8, shelf: 2, supplier: 's4', sold30: 5 },
      { sku: 'KT-50077', name: 'Кабель ВВГнг 3×2,5, бухта 100 м', brand: 'Одескабель', price: 5890, promo: null, stock: 3, min: 6, zone: 'E', row: 10, shelf: 1, supplier: 's4', sold30: 7 },
      { sku: 'KT-50120', name: 'Лампа LED 10 Вт E27, 3 шт.', brand: 'Videx', price: 189, promo: 149, stock: 210, min: 50, zone: 'E', row: 11, shelf: 3, supplier: 's4', sold30: 120 },
      { sku: 'KT-60033', name: 'Гірлянда LED тепла 10 м', brand: 'Delux', price: 329, promo: null, stock: 95, min: 40, zone: 'F', row: 14, shelf: 1, supplier: 's5', sold30: 38 },
      { sku: 'KT-60058', name: 'Лопата для снігу пластикова', brand: 'Bradas', price: 449, promo: null, stock: 2, min: 12, zone: 'F', row: 15, shelf: 2, supplier: 's5', sold30: 27 },
      { sku: 'KT-60071', name: 'Газонокосарка електрична 1400 Вт', brand: 'Einhell', price: 4799, promo: null, stock: 14, min: 2, zone: 'F', row: 16, shelf: 1, supplier: 's5', sold30: 0 }
    ],
    suppliers: [
      { id: 's1', name: 'ТОВ «Фарб-Опт»', contact: 'opt@farb.demo', leadDays: 2, minOrder: 5000 },
      { id: 's2', name: 'ТОВ «Будсуміш Центр»', contact: 'zakaz@budsumish.demo', leadDays: 3, minOrder: 8000 },
      { id: 's3', name: 'ФОП Мельник (інструмент)', contact: '+380 67 000 00 03', leadDays: 4, minOrder: 3000 },
      { id: 's4', name: 'ТОВ «Електро-Сантех»', contact: 'sales@es.demo', leadDays: 3, minOrder: 6000 },
      { id: 's5', name: 'ТОВ «Сезон Плюс»', contact: 'order@sezon.demo', leadDays: 5, minOrder: 4000 }
    ],
    rules: [
      { id: 'ret', title: 'Повернення товару', doc: 'Правила магазину, р. 3', text: 'Непрофільний товар належної якості приймається протягом 14 днів з дня покупки за наявності чека та збереженого товарного вигляду. Не повертаються: колерована фарба, товар, відрізаний на метраж (кабель, плівка, ланцюг), сантехніка після встановлення.' },
      { id: 'tint', title: 'Колерування', doc: 'Правила магазину, р. 4', text: 'Колерування безкоштовне при купівлі від 2,5 л. Колерована фарба поверненню не підлягає. Термін виконання — до 15 хвилин.' },
      { id: 'warr', title: 'Гарантія на інструмент', doc: 'Гарантійна політика, п. 2.1', text: 'Електроінструмент має гарантію виробника 24 місяці. Гарантійний ремонт — через сервіс-центр, магазин приймає інструмент і передає в сервіс протягом 3 робочих днів.' },
      { id: 'deliv', title: 'Доставка', doc: 'Правила магазину, р. 6', text: 'Доставка по Білій Церкві — 250 грн, безкоштовно від 5 000 грн. Сухі суміші від 20 мішків — із розвантаженням, +150 грн.' },
      { id: 'disc', title: 'Знижки працівникам', doc: 'Внутрішнє положення, п. 5', text: 'Знижка не поєднується з акціями. Максимальна знижка консультанта без погодження — 5 %.' }
    ],
    supplierContract: { id: 'ДП-2026/18', supplier: 's2', title: 'Договір поставки з ТОВ «Будсуміш Центр»', clauses: [
      { n: '3.2', text: 'Оплата — 100 % передоплата протягом 1 банківського дня з дня рахунку.', risk: 'Раніше була відстрочка 14 днів (договір 2025 р., п. 3.2).' },
      { n: '4.1', text: 'Ціни можуть змінюватися постачальником без попередження.', risk: 'Немає строку повідомлення про зміну ціни. Типова норма — 10 днів.' },
      { n: '5.4', text: 'Претензії щодо кількості приймаються протягом 24 годин після поставки.', risk: 'Коротко: склад приймає поставку до 48 годин.' },
      { n: '7.1', text: 'Договір діє до 31.12.2027 з автоматичною пролонгацією.', risk: null }
    ] },
    invoice: { no: 'РН-4471', date: '2026-12-12', supplier: 's2', order: 'ЗМ-1180', lines: [
      { sku: 'KT-20410', name: 'Шпаклівка фінішна 20 кг', ordered: 40, received: 40, price: 372 },
      { sku: 'KT-20455', name: 'Клей для плитки 25 кг', ordered: 60, received: 54, price: 305 },
      { sku: 'KT-20460', name: 'Ґрунтовка глибокого проникнення 10 л', ordered: 20, received: 20, price: 289, priceOrder: 265 }
    ] },
    promoCampaign: { id: 'pr1', title: 'Тиждень фарби', dates: ['2026-12-17', '2026-12-23'], skus: ['KT-10231'], idea: 'Фарба біла матова 10 л за 999 замість 1249 і безкоштовне колерування', channels: ['Instagram', 'Facebook', 'Viber-розсилка', 'Друк A4 у залі'] },
    week: [
      { date: '2026-12-15', channel: 'Instagram', topic: 'Тиждень фарби — анонс' },
      { date: '2026-12-16', channel: 'Facebook', topic: 'Як вибрати шпаклівку — порада консультанта' },
      { date: '2026-12-18', channel: 'Instagram', topic: 'Гірлянди й декор до свят' },
      { date: '2026-12-19', channel: 'Viber', topic: 'Вихідні: −20 % на лампи LED' },
      { date: '2026-12-21', channel: 'Instagram', topic: 'До/після: ремонт кухні клієнта' }
    ]
  };
  var MONTHS = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
  var DAYS = ['неділя', 'понеділок', 'вівторок', 'середа', 'четвер', 'пʼятниця', 'субота'];
  function parse(d) { var p = String(d).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  D.fmt = {
    date: function (d) { var x = parse(d); return x.getDate() + ' ' + MONTHS[x.getMonth()]; },
    dateLong: function (d) { var x = parse(d); return DAYS[x.getDay()] + ', ' + x.getDate() + ' ' + MONTHS[x.getMonth()] + ' ' + x.getFullYear(); },
    dateNum: function (d) { var x = parse(d); return ('0' + x.getDate()).slice(-2) + '.' + ('0' + (x.getMonth() + 1)).slice(-2) + '.' + x.getFullYear(); },
    daysFromToday: function (d) { return Math.round((parse(d) - parse(D.today)) / 864e5); },
    money: function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0грн'; },
    plural: function (n, one, few, many) { var a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many; }
  };
  function find(list, key, v) { for (var i = 0; i < list.length; i++) if (list[i][key] === v) return list[i]; return null; }
  D.person = function (id) { return find(D.staff, 'id', id); };
  D.product = function (sku) { return find(D.products, 'sku', sku); };
  D.supplier = function (id) { return find(D.suppliers, 'id', id); };
  D.rule = function (id) { return find(D.rules, 'id', id); };
  window.LUX = D;
})();
