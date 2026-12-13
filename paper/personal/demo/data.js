/* Марина Коваль — ВИГАДАНА людина для всіх демо сторінки /paper/personal/ (особистий ШІ-асистент).
   Архітекторка інтер’єрів, ФОП 3-ї групи, працює сама з 4–6 клієнтами одночасно. Усі листи, клієнти, суми синтетичні.
   Демо НЕ змінюють файл. «Сьогодні» — понеділок, 14 грудня 2026. Усе зберігається на її пристроях і з її доступами. */
(function () {
  'use strict';
  var D = {
    today: '2026-12-14',
    me: { name: 'Марина Коваль', short: 'Марина', initials: 'МК', color: '#1f3a5f', job: 'Архітекторка інтер’єрів', fop: 'ФОП, 3 група, 5 %', city: 'Київ', email: 'maryna@koval.demo',
      tone: 'Ввічливо й коротко, на «ви», без канцеляриту. Підпис: «Гарного дня, Марина».', rate: 650, devices: ['MacBook Air', 'iPhone 15', 'iPad'] },
    clients: [
      { id: 'c1', name: 'Олег і Віра Петренки', project: 'Квартира 74 м², ЖК «Новопечерські Липки»', stage: 'Робоча документація', budget: 98000 },
      { id: 'c2', name: 'Кав’ярня «Зерно»', project: 'Ремонт залу 60 м²', stage: 'Концепція', budget: 64000 },
      { id: 'c3', name: 'Ірина Мельник', project: 'Дитяча кімната', stage: 'Авторський нагляд', budget: 22000 },
      { id: 'c4', name: 'Студія йоги «Прана»', project: 'Рецепція й роздягальні', stage: 'Запит', budget: null }
    ],
    inbox: [
      { id: 'm1', from: 'Віра Петренко', client: 'c1', time: '07:42', subject: 'Плитка у ванну — є питання', text: 'Марино, добрий день! Постачальник каже, що плитки 60×120 немає до лютого. Чи можна замінити на 60×60 і що це змінить у розкладці?', kind: 'client', urgent: true },
      { id: 'm2', from: 'Кав’ярня «Зерно»', client: 'c2', time: '08:10', subject: 'Коли буде концепція?', text: 'Доброго ранку! Нагадую про презентацію концепції. Нам зручно в четвер після 15:00. Підтвердіть, будь ласка.', kind: 'client', urgent: true },
      { id: 'm3', from: 'Монобанк', client: null, time: '06:00', subject: 'Виписка за листопад', text: 'Ваша виписка ФОП за листопад готова.', kind: 'bank', urgent: false },
      { id: 'm4', from: 'Студія йоги «Прана»', client: 'c4', time: '09:05', subject: 'Запит на проєкт', text: 'Вітаю! Нам вас порадили. Хочемо оновити рецепцію й роздягальні, приблизно 45 м². Скільки це коштуватиме і які терміни?', kind: 'lead', urgent: false },
      { id: 'm5', from: 'Леруа Мерлен', client: null, time: '05:30', subject: 'Знижки тижня до −40 %', text: 'Розсилка.', kind: 'promo', urgent: false },
      { id: 'm6', from: 'Ірина Мельник', client: 'c3', time: '09:20', subject: 'Фото з об’єкта', text: 'Майстри поставили шафу. Надсилаю фото, гляньте, будь ласка, чи все за проєктом.', kind: 'client', urgent: false },
      { id: 'm7', from: 'Дія', client: null, time: '07:00', subject: 'Нагадування про сплату єдиного податку', text: 'Термін сплати єдиного податку за IV квартал — до 19 лютого 2027.', kind: 'gov', urgent: false }
    ],
    files: [
      { id: 'f1', name: 'Договір_Петренки_2026.pdf', client: 'c1', date: '2026-09-02', type: 'Договір', where: 'Документи / Клієнти / Петренки' },
      { id: 'f2', name: 'Акт_1_Петренки_концепція.pdf', client: 'c1', date: '2026-10-15', type: 'Акт', where: 'Документи / Клієнти / Петренки' },
      { id: 'f3', name: 'Кошторис_Зерно_v2.xlsx', client: 'c2', date: '2026-12-03', type: 'Кошторис', where: 'Робочий стіл' },
      { id: 'f4', name: 'Розкладка_ванна_60x120.pdf', client: 'c1', date: '2026-11-20', type: 'Креслення', where: 'Проєкти / Петренки / РД' },
      { id: 'f5', name: 'Договір_Мельник_дитяча.pdf', client: 'c3', date: '2026-07-11', type: 'Договір', where: 'Завантаження' },
      { id: 'f6', name: 'Виписка_ФОП_листопад.pdf', client: null, date: '2026-12-14', type: 'Виписка', where: 'Пошта' }
    ],
    notes: [
      { id: 'n1', text: 'Петренки — перерахувати розкладку на 60×60 до середи', src: 'Нотатки iPhone' },
      { id: 'n2', text: 'Зерно: презентація чт 15:30, взяти зразки дерева', src: 'Голосова нотатка' },
      { id: 'n3', text: 'Мельник — виїзд на об’єкт пт ранок', src: 'Нотатки iPhone' },
      { id: 'n4', text: 'Сплатити ЄП і ЄСВ до 19.01? перевірити дату', src: 'Папірець на холодильнику (фото)' },
      { id: 'n5', text: 'Прана — відповісти з ціною до вівторка', src: 'Пошта' }
    ],
    taxes: [
      { id: 't1', title: 'ЄСВ за IV квартал', due: '2027-01-20', amount: 5280, note: '1 760 грн × 3 міс.' },
      { id: 't2', title: 'Декларація платника ЄП за 2026 рік', due: '2027-03-01', amount: null, note: 'Подати в Електронному кабінеті' },
      { id: 't3', title: 'Єдиний податок за IV квартал', due: '2027-02-19', amount: 6150, note: '5 % від доходу 123 000 грн' },
      { id: 't4', title: 'ЄСВ за 2026 рік у декларації', due: '2027-03-01', amount: null, note: 'Звірити сплати' }
    ],
    offerTemplate: { title: 'Комерційна пропозиція', sections: ['Що входить', 'Етапи й терміни', 'Вартість', 'Що потрібно від вас'], pricePerM2: { concept: 450, full: 1100, supervision: 6000 } },
    accounts: [
      { id: 'mail', name: 'Пошта Gmail', access: 'Читати й готувати чернетки. Надсилати — лише після вашого «так».', on: true },
      { id: 'cal', name: 'Календар', access: 'Читати й додавати події.', on: true },
      { id: 'drive', name: 'Документи (Google Диск + Mac)', access: 'Читати й шукати. Не видаляти.', on: true },
      { id: 'notes', name: 'Нотатки iPhone', access: 'Читати.', on: true },
      { id: 'bank', name: 'Банк', access: 'Не підключено. Виписки — лише з пошти.', on: false }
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
  D.client = function (id) { return find(D.clients, 'id', id); };
  D.file = function (id) { return find(D.files, 'id', id); };
  window.MARYNA = D;
})();
