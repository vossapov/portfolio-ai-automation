/* Екскурсія crm-apply: ситуація → 6 кроків → PDF заяви. Людина нічого не вводить. */
(function () {
  'use strict';
  var O = window.OBRIY, F = O.fmt;
  var A = O.person('andrii');
  var START = '2027-01-12';
  var days = F.daysFromToday('2026-12-15');

  window.OTour.start({
    id: 'crm-apply',
    storage: ['obr-crm-apply'],
    intro: {
      kicker: 'Ситуація',
      title: 'Зимовий набір «Цифрової школи»: 18 місць в Очакові, а заяви досі на папері',
      text: A.name + ' — координатор «Цифрової школи» ГО «Обрій громади». До ' + F.date('2026-12-15') + ' (через ' + days + ' ' + F.plural(days, 'день', 'дні', 'днів') + ') він має зібрати заяви на зимовий набір. Зазвичай батьки пишуть у Viber, надсилають фото документів окремо, а потім усе переноситься в таблицю й друкується. Подивіться, як мама учасниці подає заяву з телефона, а Андрій отримує готовий PDF.',
      points: [
        'Коротка анкета на телефоні: частину полів уже підставлено, помилки видно одразу',
        'Підказка, які фото документів потрібні, зі схемою правильного знімка й перевіркою',
        'Координатор отримує готову заяву і PDF, нічого не переносячи вручну'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Оксана Ковальчук відкриває посилання з Telegram-каналу «Обрію». Програма, місце й курс уже підставлені — вона вписує дані доньки. Вік система перевіряє одразу.',
        done: 'Дані дитини внесено, вік 14 років підходить для програми.',
        show: '#child',
        run: function (t) {
          return t.type('#child', 'Злата Ковальчук')
            .then(function () { return t.type('#birth', '09.03.2012'); })
            .then(function () { return t.show('#birthHint'); })
            .then(function () { return t.type('#school', 'Очаківська гімназія № 2, 8-Б'); })
            .then(function () { return t.click('[data-go="parent"]'); })
            .then(function () { return t.until('#parent', 6000); });
        }
      },
      {
        say: 'Далі — контакти й згоди. Оксана відповідає кнопками: статус ВПО, ноутбук, фото. Кнопка «Далі» вмикається, щойно заповнено все потрібне.',
        done: 'Контакти й згоди заповнено.',
        show: '#parent',
        run: function (t) {
          return t.type('#parent', 'Оксана Ковальчук')
            .then(function () { return t.type('#phone', '+380 67 000 12 34'); })
            .then(function () { return t.click('[data-g="idp"][data-v="yes"]'); })
            .then(function () { return t.click('[data-g="laptop"][data-v="yes"]'); })
            .then(function () { return t.click('[data-g="photo"][data-v="yes"]'); })
            .then(function () { return t.click('#caPd'); })
            .then(function () { return t.click('[data-go="docs"]'); })
            .then(function () { return t.until('[data-shot="birth"]', 6000); });
        }
      },
      {
        say: 'Система підказує, які фото потрібні саме для цієї заяви: свідоцтво про народження і, оскільки позначено статус ВПО, довідку ВПО. Схема показує, як зняти правильно. Оксана фотографує свідоцтво.',
        done: 'Перше фото не пройшло перевірку: обрізано кут. Оксана переробила знімок — дані збігаються з анкетою.',
        show: '.ca-scheme',
        run: function (t) {
          return t.click('[data-shot="birth"]')
            .then(function () { return t.until('.ca-warn', 6000); })
            .then(function () { return t.wait(1400); })
            .then(function () { return t.click('[data-shot="birth"]'); })
            .then(function () { return t.until('[data-doc="birth"].is-ok', 6000); })
            .then(function () { return t.wait(500); });
        }
      },
      {
        say: 'Лишилася довідка ВПО. Коли комплект повний, Оксана тисне <b>«Надіслати заяву»</b>.',
        done: 'Заяву надіслано з телефона за кілька хвилин.',
        show: '[data-shot="idp"]',
        run: function (t) {
          return t.click('[data-shot="idp"]')
            .then(function () { return t.until('[data-doc="idp"].is-ok', 6000); })
            .then(function () { return t.wait(400); })
            .then(function () { return t.click('[data-send]'); })
            .then(function () { return t.until('[data-go="desk"]', 6000); });
        }
      },
      {
        say: 'Тепер — як це бачить Андрій. Заява вже в системі: поля, фото й перевірка за Положенням про набір. Він переглядає і тисне <b>«Прийняти заяву»</b>.',
        done: 'Андрій прийняв заяву: вік, документи й місце в групі перевірено.',
        show: '[data-go="desk"]',
        run: function (t) {
          return t.click('[data-go="desk"]')
            .then(function () { return t.show('[data-manual]'); })
            .then(function () { return t.until('[data-accept]', 8000); })
            .then(function () { return t.scroll('#caCheck'); })
            .then(function () { return t.wait(1200); })
            .then(function () { return t.click('[data-accept]'); })
            .then(function () { return t.until('[data-pdf]', 6000); });
        }
      },
      {
        say: 'Заява готова до архіву: дані з анкети, мініатюри документів, перевірка й місце для підпису. Завантажуємо PDF.',
        show: '[data-pdf]',
        btn: 'Завантажити PDF',
        run: function (t) { return t.click('[data-pdf]').then(function () { return t.wait(900); }); }
      }
    ],
    finish: {
      title: 'Заява готова без жодного ручного переносу.',
      text: 'Батьки заповнили її з телефона, система перевірила фото й комплектність, координатор лише переглянув і прийняв. PDF завантажено.'
    }
  });
})();
