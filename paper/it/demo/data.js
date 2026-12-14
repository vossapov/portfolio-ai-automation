/* Студія «Ліхтар Games» — ВИГАДАНА мобільна ігрова студія для всіх демо сторінки /paper/it/
   (ШІ-помічник для дизайн- і арт-відділів). Люди, гра, гайди й файли синтетичні. Демо НЕ змінюють файл.
   «Сьогодні» — понеділок, 14 грудня 2026. Помічник працює на КОПІЯХ макетів; рішення — за арт-лідкою. */
(function () {
  'use strict';
  var D = {
    today: '2026-12-14',
    org: { name: 'Студія «Ліхтар Games»', short: 'Ліхтар', mark: 'Л', city: 'Миколаїв', team: 38, artTeam: 7 },
    game: { id: 'gm', name: 'Garden Merge', genre: 'мобільна merge-гра', platforms: ['iOS', 'Android'], engine: 'Unity', update: 'Зимове оновлення 2.4', updateDate: '2027-01-15' },
    staff: [
      { id: 'sofia', name: 'Софія Гнатенко', short: 'Софія', role: 'Арт-лідка', initials: 'СГ', color: '#1f3a5f' },
      { id: 'anna', name: 'Анна Руденко', short: 'Анна', role: 'UI/UX-дизайнерка', initials: 'АР', color: '#d9772b' },
      { id: 'maks', name: 'Максим Лисенко', short: 'Максим', role: '2D-художник', initials: 'МЛ', color: '#2f7d6d' },
      { id: 'taras', name: 'Тарас Іщенко', short: 'Тарас', role: 'Продюсер', initials: 'ТІ', color: '#8a4fb8' },
      { id: 'ihor', name: 'Ігор Бойко', short: 'Ігор', role: 'Unity-розробник', initials: 'ІБ', color: '#5b6b7d' },
      { id: 'yulia', name: 'Юлія Марченко', short: 'Юлія', role: 'Нова UI-дизайнерка (з понеділка)', initials: 'ЮМ', color: '#b0476b' }
    ],
    tokens: {
      color: [ { name: 'color/primary', hex: '#3FA34D' }, { name: 'color/primary-dark', hex: '#2B7A37' }, { name: 'color/accent', hex: '#FFB627' }, { name: 'color/danger', hex: '#E5484D' }, { name: 'color/bg', hex: '#FFF8EC' }, { name: 'color/ink', hex: '#3B2A1A' } ],
      radius: [ { name: 'radius/button', value: 18 }, { name: 'radius/card', value: 24 } ],
      type: [ { name: 'type/title', value: 'Baloo 2 Bold 40' }, { name: 'type/button', value: 'Baloo 2 Bold 28' }, { name: 'type/body', value: 'Nunito SemiBold 22' } ]
    },
    guides: [
      { id: 'g-btn', doc: 'UI-гайд, р. 2 «Кнопки»', title: 'Кнопки', text: 'Три типи: primary (зелена, одна на екран), secondary (біла з обведенням), icon (64×64). Мінімальна зона дотику — 88×88 px. Текст кнопки — дієслово, до 14 символів, без капслоку.' },
      { id: 'g-name', doc: 'Правила неймінгу, п. 1–3', title: 'Неймінг шарів і файлів', text: 'Формат: екран_елемент_стан, латиницею, через нижнє підкреслення: shop_btn_buy_pressed. Стани: default, pressed, disabled, locked. Без пробілів, кирилиці й «copy».' },
      { id: 'g-color', doc: 'Бренд-гайд, р. 4 «Колір»', title: 'Колір', text: 'Червоний (color/danger) — лише для втрат і помилок, не для покупок. Акцент (color/accent) — винагороди й ціни. Контраст тексту на кнопці — не менше 4.5:1.' },
      { id: 'g-export', doc: 'Хендоф-гайд для Unity, п. 4', title: 'Експорт', text: 'PNG 1:1 з макета @2x, 9-slice для кнопок і панелей, атласи до 2048×2048. Кожен компонент — окремий файл, порядок шарів зверху вниз як у Unity-ієрархії.' },
      { id: 'g-tone', doc: 'Бренд-гайд, р. 6 «Тон»', title: 'Тон текстів', text: 'Теплий і короткий, на «ти». Без тиску: не «Купи зараз!», а «Забрати набір».' }
    ],
    brief: { id: 'b1', from: 'taras', title: 'Зимовий магазин для оновлення 2.4', raw: 'Треба зимовий магазин до 2.4: три набори (малий, середній, великий), таймер акції, щоб було видно вигоду, і поп-ап після покупки. Під iPhone і планшети. Дедлайн на макети — 22 грудня.', missing: ['Ціни й вміст наборів', 'Чи потрібна кнопка «Відновити покупки»', 'Скільки триває акція'] },
    refs: [
      { id: 'r1', title: 'Зимовий магазин, Royal Match', tag: 'магазин', note: 'Великі картки наборів, бейдж вигоди' },
      { id: 'r2', title: 'Сезонний пропуск, Gardenscapes', tag: 'сезон', note: 'Сніг на рамках, теплі акценти' },
      { id: 'r3', title: 'Поп-ап нагороди, Merge Mansion', tag: 'поп-ап', note: 'Світіння за предметом, одна кнопка' },
      { id: 'r4', title: 'Таймер акції, Candy Crush', tag: 'таймер', note: 'Таймер у стрічці над картками' },
      { id: 'r5', title: 'Святковий набір, Township', tag: 'магазин', note: 'Три ціни поруч, середній — «найвигідніший»' },
      { id: 'r6', title: 'Зимові іконки валют, внутрішній архів 2025', tag: 'асети', note: 'Можна перевикористати з перефарбуванням' }
    ],
    screens: [
      { id: 'shop', name: 'shop_winter', title: 'Зимовий магазин', issues: [
        { layer: 'Button copy 3', rule: 'g-name', fix: 'shop_btn_buy_default' },
        { layer: 'shop_btn_buy', rule: 'g-color', fix: 'Колір кнопки «Купити» — color/danger. Має бути color/primary.' },
        { layer: 'shop_lbl_timer', rule: 'g-btn', fix: 'Зона дотику кнопки «i» 56×56 — менше за 88×88.' },
        { layer: 'shop_btn_restore', rule: 'g-tone', fix: 'Текст «КУПИ ЗАРАЗ!!!» → «Забрати набір».' }
      ] }
    ],
    components: [ 'shop_panel_bg', 'shop_card_small', 'shop_card_medium', 'shop_card_large', 'shop_badge_best', 'shop_btn_buy', 'shop_btn_close', 'shop_lbl_timer', 'shop_icon_coin', 'shop_icon_gem' ],
    buttonStates: ['default', 'pressed', 'disabled', 'locked']
  };
  var MONTHS = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
  var DAYS = ['неділя', 'понеділок', 'вівторок', 'середа', 'четвер', 'пʼятниця', 'субота'];
  function parse(d) { var p = String(d).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  D.fmt = {
    date: function (d) { var x = parse(d); return x.getDate() + ' ' + MONTHS[x.getMonth()]; },
    dateLong: function (d) { var x = parse(d); return DAYS[x.getDay()] + ', ' + x.getDate() + ' ' + MONTHS[x.getMonth()] + ' ' + x.getFullYear(); },
    dateNum: function (d) { var x = parse(d); return ('0' + x.getDate()).slice(-2) + '.' + ('0' + (x.getMonth() + 1)).slice(-2) + '.' + x.getFullYear(); },
    daysFromToday: function (d) { return Math.round((parse(d) - parse(D.today)) / 864e5); },
    plural: function (n, one, few, many) { var a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? many : b === 1 ? one : b >= 2 && b <= 4 ? few : many; }
  };
  function find(list, key, v) { for (var i = 0; i < list.length; i++) if (list[i][key] === v) return list[i]; return null; }
  D.person = function (id) { return find(D.staff, 'id', id); };
  D.guide = function (id) { return find(D.guides, 'id', id); };
  window.LIKHTAR = D;
})();
