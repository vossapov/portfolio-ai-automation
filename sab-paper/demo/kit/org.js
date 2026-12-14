/* ГО «Обрій громади» — ВИГАДАНА організація для всіх демо на сторінці /sab-paper/ (/ngo/).
   Усі люди, коди, суми й договори синтетичні. Один набір даних для всіх 11 демо, щоб історії
   перетиналися: ті самі люди, заходи, грант і бренд. Демо читають ці дані, але НЕ змінюють файл;
   власні зміни демо тримає в localStorage під своїм ключем.
   «Сьогодні» в демо — п’ятниця, 11 грудня 2026 (OBRIY.today). */
(function () {
  'use strict';

  var OBRIY = {
    today: '2026-12-11',

    org: {
      name: 'ГО «Обрій громади»',
      short: 'Обрій',
      city: 'Миколаїв',
      region: 'Миколаївська область',
      founded: 2017,
      code: 'ДЕМО-0000',
      team: 9,
      volunteers: 34,
      mission: 'Допомагаємо підліткам і ветеранським родинам громад Миколаївщини здобувати навички й підтримку, щоб залишатися й розвиватися у своїх громадах.',
      communities: ['Миколаїв', 'Очаків', 'Нова Одеса', 'Воскресенське'],
      site: 'obrii.demo',
      email: 'hello@obrii.demo',
      telegram: '@obrii_demo'
    },

    staff: [
      { id: 'olena', name: 'Олена Мирошник', short: 'Олена', role: 'Голова організації', initials: 'ОМ', color: '#1f3a5f' },
      { id: 'andrii', name: 'Андрій Ткачук', short: 'Андрій', role: 'Координатор «Цифрової школи»', initials: 'АТ', color: '#2f7d6d' },
      { id: 'iryna', name: 'Ірина Савчук', short: 'Ірина', role: 'Менеджерка проєктів і звітності', initials: 'ІС', color: '#8a4fb8' },
      { id: 'marta', name: 'Марта Левченко', short: 'Марта', role: 'Комунікації та SMM', initials: 'МЛ', color: '#d9772b' },
      { id: 'bohdan', name: 'Богдан Кравець', short: 'Богдан', role: 'Бухгалтер', initials: 'БК', color: '#5b6b7d' }
    ],

    programs: [
      { id: 'school', name: 'Цифрова школа', about: 'Безкоштовні заняття з цифрових навичок для підлітків 13–17 років у чотирьох громадах.', lead: 'andrii', grant: 'PG-2026-114' },
      { id: 'poruch', name: 'Поруч', about: 'Групи підтримки, консультації юриста й психолога для родин ветеранів.', lead: 'iryna', grant: null }
    ],

    donor: {
      id: 'pg',
      name: 'Фонд «Партнерство громад»',
      short: 'Партнерство громад',
      mark: 'ПГ',
      visibility: 'За підтримки Фонду «Партнерство громад»'
    },

    grant: {
      id: 'PG-2026-114',
      donor: 'pg',
      title: 'Цифрові навички для молоді громад',
      program: 'school',
      amount: 1200000,
      currency: 'грн',
      start: '2026-03-01',
      end: '2027-02-28',
      period: { id: 'Q3', label: 'III квартал (вересень–листопад 2026)', from: '2026-09-01', to: '2026-11-30', due: '2026-12-15' },
      reportTemplate: [
        { id: 'summary', title: '1. Короткий підсумок періоду' },
        { id: 'activities', title: '2. Проведені заходи' },
        { id: 'indicators', title: '3. Показники проєкту' },
        { id: 'stories', title: '4. Історії учасників' },
        { id: 'risks', title: '5. Виклики та зміни' },
        { id: 'finance', title: '6. Фінансовий звіт' },
        { id: 'annex', title: 'Додатки: фото, списки учасників' }
      ],
      indicators: [
        { id: 'teens', name: 'Підлітків пройшли навчання', target: 120, done: 87, unit: 'осіб' },
        { id: 'sessions', name: 'Проведено занять', target: 48, done: 35, unit: 'занять' },
        { id: 'communities', name: 'Громад охоплено', target: 4, done: 4, unit: 'громад' },
        { id: 'girls', name: 'Частка дівчат серед учасників', target: 50, done: 54, unit: '%' },
        { id: 'projects', name: 'Підлітки створили власний проєкт', target: 30, done: 19, unit: 'осіб' }
      ],
      budget: [
        { id: 'trainers', name: 'Оплата тренерів', plan: 432000, spent: 318000 },
        { id: 'rent', name: 'Оренда приміщень', plan: 96000, spent: 72000 },
        { id: 'transport', name: 'Транспорт учасників', plan: 84000, spent: 61300 },
        { id: 'equipment', name: 'Обладнання (ноутбуки, роутери)', plan: 360000, spent: 352400 },
        { id: 'food', name: 'Харчування на заходах', plan: 72000, spent: 49800 },
        { id: 'print', name: 'Друк і комунікації', plan: 48000, spent: 30100 },
        { id: 'admin', name: 'Адміністративні витрати', plan: 108000, spent: 81000 }
      ]
    },

    /* Пункти договору з донором — для помічника, що відповідає за правилами (crm-rules) і перевірок. */
    rules: [
      { id: 'c4.2', doc: 'Грантова угода PG-2026-114', ref: 'п. 4.2', title: 'Транспорт учасників', text: 'Грант покриває проїзд учасників громадським транспортом за квитками. Таксі покривається лише для людей з інвалідністю, у нічний час (22:00–06:00) або коли громадського транспорту немає, з поясненням у звіті.' },
      { id: 'c4.5', doc: 'Грантова угода PG-2026-114', ref: 'п. 4.5', title: 'Харчування', text: 'Харчування учасників — не більше 150 грн на людину за захід тривалістю від 3 годин. Алкоголь не покривається.' },
      { id: 'c5.3', doc: 'Грантова угода PG-2026-114', ref: 'п. 5.3', title: 'Перерозподіл між статтями', text: 'Організація може перерозподілити до 10% суми статті без погодження з Фондом. Більші зміни — лише після письмового погодження.' },
      { id: 'c6.1', doc: 'Грантова угода PG-2026-114', ref: 'п. 6.1', title: 'Видимість донора', text: 'Усі публічні матеріали проєкту містять логотип Фонду та напис «За підтримки Фонду «Партнерство громад»». Логотип не менший за логотип організації.' },
      { id: 'c6.3', doc: 'Грантова угода PG-2026-114', ref: 'п. 6.3', title: 'Фото дітей', text: 'Фото неповнолітніх публікуються лише за письмовою згодою батьків; обличчя дітей без згоди розмиваються.' },
      { id: 'c7.1', doc: 'Грантова угода PG-2026-114', ref: 'п. 7.1', title: 'Звітність', text: 'Квартальний звіт подається до 15 числа місяця, що настає за кварталом. До звіту додаються списки учасників, фото й копії чеків.' },
      { id: 'p2.4', doc: 'Внутрішнє положення про волонтерів', ref: 'п. 2.4', title: 'Волонтери на заходах з дітьми', text: 'Волонтер, який працює з неповнолітніми, має підписану угоду про волонтерську діяльність і пройшов інструктаж із безпеки дітей.' },
      { id: 'p3.1', doc: 'Внутрішнє положення про закупівлі', ref: 'п. 3.1', title: 'Закупівлі понад 20 000 грн', text: 'Для закупівлі понад 20 000 грн потрібні три комерційні пропозиції та рішення голови.' }
    ],

    events: [
      { id: 'e1', date: '2026-12-05', title: 'Майстерня з кібербезпеки', program: 'school', place: 'Очаків, бібліотека для юнацтва', lead: 'andrii', participants: 18, girls: 9, photos: 6, status: 'done', reported: false },
      { id: 'e2', date: '2026-11-28', title: 'Python для початківців, заняття 6', program: 'school', place: 'Миколаїв, хаб «Обрій»', lead: 'andrii', participants: 22, girls: 11, photos: 4, status: 'done', reported: true },
      { id: 'e3', date: '2026-11-21', title: 'Медіаграмотність: як перевіряти новини', program: 'school', place: 'Нова Одеса, ліцей № 1', lead: 'andrii', participants: 15, girls: 9, photos: 5, status: 'done', reported: true },
      { id: 'e7', date: '2026-10-10', title: 'Кібергігієна для підлітків і батьків', program: 'school', place: 'Воскресенське, будинок культури', lead: 'andrii', participants: 16, girls: 8, photos: 5, status: 'done', reported: true },
      { id: 'e4', date: '2026-11-14', title: 'Група підтримки «Поруч»', program: 'poruch', place: 'Миколаїв, хаб «Обрій»', lead: 'iryna', participants: 9, girls: 0, photos: 0, status: 'done', reported: true },
      { id: 'e5', date: '2026-12-13', title: 'Хакатон «Громада онлайн»', program: 'school', place: 'Миколаїв, хаб «Обрій»', lead: 'andrii', participants: 0, expected: 40, status: 'planned' },
      { id: 'e6', date: '2026-12-18', title: 'Зимова зустріч родин «Поруч»', program: 'poruch', place: 'Миколаїв, кав’ярня «Тепло»', lead: 'iryna', participants: 0, expected: 25, status: 'planned' }
    ],

    /* Синтетичні учасники «Цифрової школи». Згоди батьків — для перевірок фото. */
    participants: [
      { id: 'p01', name: 'Софія Гнатюк', age: 15, gender: 'f', community: 'Миколаїв', consent: true, since: '2026-03-14' },
      { id: 'p02', name: 'Максим Бондар', age: 14, gender: 'm', community: 'Миколаїв', consent: true, since: '2026-03-14' },
      { id: 'p03', name: 'Дарина Олійник', age: 16, gender: 'f', community: 'Очаків', consent: true, since: '2026-04-02' },
      { id: 'p04', name: 'Артем Мельник', age: 13, gender: 'm', community: 'Очаків', consent: false, since: '2026-04-02' },
      { id: 'p05', name: 'Вікторія Шевчук', age: 17, gender: 'f', community: 'Нова Одеса', consent: true, since: '2026-04-18' },
      { id: 'p06', name: 'Назар Коваль', age: 15, gender: 'm', community: 'Нова Одеса', consent: true, since: '2026-04-18' },
      { id: 'p07', name: 'Аліна Руденко', age: 14, gender: 'f', community: 'Воскресенське', consent: true, since: '2026-05-06' },
      { id: 'p08', name: 'Денис Лисенко', age: 16, gender: 'm', community: 'Воскресенське', consent: true, since: '2026-05-06' },
      { id: 'p09', name: 'Марія Захарченко', age: 13, gender: 'f', community: 'Миколаїв', consent: true, since: '2026-06-10' },
      { id: 'p10', name: 'Ілля Петренко', age: 17, gender: 'm', community: 'Миколаїв', consent: false, since: '2026-06-10' },
      { id: 'p11', name: 'Катерина Мороз', age: 15, gender: 'f', community: 'Очаків', consent: true, since: '2026-09-03' },
      { id: 'p12', name: 'Олександр Савенко', age: 14, gender: 'm', community: 'Очаків', consent: true, since: '2026-09-03' },
      { id: 'p13', name: 'Анна Кравчук', age: 16, gender: 'f', community: 'Нова Одеса', consent: true, since: '2026-09-17' },
      { id: 'p14', name: 'Тимофій Ярошенко', age: 13, gender: 'm', community: 'Воскресенське', consent: true, since: '2026-10-01' },
      { id: 'p15', name: 'Поліна Демченко', age: 15, gender: 'f', community: 'Миколаїв', consent: true, since: '2026-10-08' },
      { id: 'p16', name: 'Богдан Сидоренко', age: 16, gender: 'm', community: 'Миколаїв', consent: true, since: '2026-10-08' },
      { id: 'p17', name: 'Єва Павленко', age: 14, gender: 'f', community: 'Очаків', consent: true, since: '2026-11-05' },
      { id: 'p18', name: 'Роман Гордієнко', age: 17, gender: 'm', community: 'Нова Одеса', consent: true, since: '2026-11-05' }
    ],

    /* Чеки за III квартал (для фінзвіту з чеків). Суми й постачальники вигадані. */
    receipts: [
      { id: 'r1', date: '2026-11-21', vendor: 'АТП «Новоодеса-Транс»', what: 'Квитки на автобус, 15 учасників', amount: 1650, line: 'transport', ok: true },
      { id: 'r2', date: '2026-11-21', vendor: 'Таксі «Шлях»', what: 'Таксі для тренера, 14:20', amount: 640, line: 'transport', ok: false, flag: 'c4.2' },
      { id: 'r3', date: '2026-11-28', vendor: 'Піцерія «Скибка»', what: 'Обід, 22 учасники', amount: 3740, line: 'food', ok: false, flag: 'c4.5' },
      { id: 'r4', date: '2026-11-28', vendor: 'ФОП Гончар О. В.', what: 'Тренерські послуги, заняття 6', amount: 4500, line: 'trainers', ok: true },
      { id: 'r5', date: '2026-11-21', vendor: 'Копіцентр «Аркуш»', what: 'Друк сертифікатів, 15 шт.', amount: 600, line: 'print', ok: true },
      { id: 'r6', date: '2026-11-21', vendor: 'Кав’ярня «Тепло»', what: 'Кава-брейк, 15 учасників', amount: 1800, line: 'food', ok: true },
      { id: 'r7', date: '2026-11-14', vendor: 'ТОВ «Техно-Світ»', what: 'Роутер Wi-Fi для хабу', amount: 3299, line: 'equipment', ok: true },
      { id: 'r8', date: '2026-11-03', vendor: 'ФОП Лук’яненко І. П.', what: 'Оренда залу, листопад', amount: 6000, line: 'rent', ok: true }
    ],

    /* Вигадані конкурси для добірки й воронки (назви донорів теж вигадані). */
    calls: [
      { id: 'g1', title: 'Освітні ініціативи громад 2027', donor: 'Фонд «Відкриті громади»', amount: 'до 800 000 грн', deadline: '2026-12-23', topics: ['освіта', 'молодь'], region: 'вся Україна', fit: 92, why: 'Ваша «Цифрова школа» — прямо їхній пріоритет: підлітки, малі громади, навчання поза школою.' },
      { id: 'g2', title: 'Підтримка ветеранських родин', donor: 'Програма «Повернення додому»', amount: 'до 450 000 грн', deadline: '2026-12-31', topics: ['ветерани', 'психосоціальна підтримка'], region: 'Миколаївська, Херсонська обл.', fit: 88, why: 'Програма «Поруч» уже має групи підтримки; конкурс покриває психологів і юристів.' },
      { id: 'g3', title: 'Мікрогранти на цифрове обладнання', donor: 'Ініціатива «Ноутбук для громади»', amount: 'до 120 000 грн', deadline: '2027-01-15', topics: ['обладнання', 'освіта'], region: 'вся Україна', fit: 74, why: 'Можна докупити 6 ноутбуків для Воскресенського — там зараз заняття на власних телефонах.' },
      { id: 'g4', title: 'Молодіжні простори громад', donor: 'Фонд «Наш простір»', amount: 'до 1 500 000 грн', deadline: '2027-02-10', topics: ['молодь', 'інфраструктура'], region: 'вся Україна', fit: 61, why: 'Підходить, але потрібне співфінансування від громади 20% — варто домовитися заздалегідь.' },
      { id: 'g5', title: 'Культурна спадщина Карпат', donor: 'Фонд «Смерека»', amount: 'до 300 000 грн', deadline: '2026-12-20', topics: ['культура'], region: 'Закарпатська, Івано-Франківська обл.', fit: 12, why: 'Не ваш регіон і не ваша тема.' },
      { id: 'g6', title: 'Інституційний розвиток ГО', donor: 'Мережа «Сильні організації»', amount: 'до 600 000 грн', deadline: '2027-01-30', topics: ['розвиток організації'], region: 'вся Україна', fit: 69, why: 'Покриває зарплату менеджерки й систему звітності — те, що донори зазвичай не фінансують.' }
    ],

    /* Бренд організації для маркетингових демо. */
    brand: {
      colors: { navy: '#1f3a5f', sunrise: '#f28c38', cream: '#fff6e8', sky: '#cfe3f2', ink: '#172233' },
      font: 'Fixel Display',
      tone: 'Тепло, по-людськи, без пафосу. Звертаємося на «ви». Емодзі — не більше одного на допис.',
      hashtags: ['#ОбрійГромади', '#ЦифроваШкола', '#Миколаїв']
    }
  };

  /* ───── helpers shared by all demos ───── */
  var MONTHS = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
  var DAYS = ['неділя', 'понеділок', 'вівторок', 'середа', 'четвер', 'пʼятниця', 'субота'];
  function parse(d) { var p = String(d).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  OBRIY.fmt = {
    date: function (d) { var x = parse(d); return x.getDate() + ' ' + MONTHS[x.getMonth()]; },
    dateLong: function (d) { var x = parse(d); return DAYS[x.getDay()] + ', ' + x.getDate() + ' ' + MONTHS[x.getMonth()] + ' ' + x.getFullYear(); },
    dateNum: function (d) { var x = parse(d); return ('0' + x.getDate()).slice(-2) + '.' + ('0' + (x.getMonth() + 1)).slice(-2) + '.' + x.getFullYear(); },
    daysFromToday: function (d) { return Math.round((parse(d) - parse(OBRIY.today)) / 864e5); },
    money: function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0грн'; },
    plural: function (n, one, few, many) { var a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many; }
  };
  OBRIY.person = function (id) { for (var i = 0; i < OBRIY.staff.length; i++) if (OBRIY.staff[i].id === id) return OBRIY.staff[i]; return null; };
  OBRIY.rule = function (id) { for (var i = 0; i < OBRIY.rules.length; i++) if (OBRIY.rules[i].id === id) return OBRIY.rules[i]; return null; };
  OBRIY.budgetLine = function (id) { var b = OBRIY.grant.budget; for (var i = 0; i < b.length; i++) if (b[i].id === id) return b[i]; return null; };

  window.OBRIY = OBRIY;
})();
