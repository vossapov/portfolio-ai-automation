/* Екскурсія it-onboard: ситуація → 6 кроків → пам’ятка DOCX. Людина нічого не вводить. */
(function () {
  var L = window.LIKHTAR, F = L.fmt;
  var yulia = L.person('yulia');

  window.OTour.start({
    id: 'it-onboard',
    storage: ['pp-it-onboard'],
    intro: {
      kicker: 'Ситуація',
      title: 'Понеділок, ' + F.date(L.today) + ': нова дизайнерка виходить на роботу, а до релізу — місяць',
      text: yulia.name + ' — нова UI-дизайнерка «Ліхтар Games». Зазвичай перший тиждень іде на те, щоб прочитати ' + L.guides.length + ' гайдів, знайти файли й зрозуміти, кого про що питати, — а арт-лідка Софія відривається від макетів. Подивіться, як помічник збирає Юлії онбординг за кілька хвилин.',
      points: [
        '5 головних правил, токени, файли, перша задача й люди — на одній сторінці',
        'Короткий квіз: помилка — не страшно, помічник пояснить із гайдом',
        'Пам’ятка онбордингу в DOCX'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Юлія відкриває помічника. Він уже знає її роль, проєкт і бадді — Анну. Тиснемо <b>«Зібрати мій онбординг»</b>.',
        done: 'Онбординг зібрано з ' + L.guides.length + ' гайдів, токенів, дошки задач і списку команди.',
        show: '[data-build]',
        run: function (t) {
          return t.click('[data-build]').then(function () { return t.until('[data-go-quiz]', 12000); })
            .then(function () { return t.scroll('.ob-sec[data-sec="rules"]'); });
        }
      },
      {
        say: 'П’ять головних правил — кожне з посиланням на гайд. Нижче — токени кольорів, де лежать файли, перша задача й кого питати.',
        done: 'Юлія знає правила, токени, свою першу задачу ART-412 і до кого йти з питаннями.',
        show: '.ob-sec[data-sec="rules"]',
        run: function (t) {
          return t.show('.ob-sec[data-sec="tokens"]')
            .then(function () { return t.show('.ob-sec[data-sec="task"]'); })
            .then(function () { return t.show('.ob-sec[data-sec="people"]'); });
        }
      },
      {
        say: 'Перевіримо, чи запам’яталось. Перше питання — як назвати шар кнопки у вимкненому стані.',
        done: 'Правильно: shop_btn_buy_disabled — за правилами неймінгу.',
        show: '[data-go-quiz]',
        run: function (t) {
          return t.click('[data-go-quiz]').then(function () { return t.until('[data-opt="q1:1"]'); })
            .then(function () { return t.click('[data-opt="q1:1"]'); })
            .then(function () { return t.until('.ob-q[data-q="q1"] .o-source', 6000); })
            .then(function () { return t.wait(400); });
        }
      },
      {
        say: 'Друге питання — колір кнопки покупки. Юлія обирає червоний, «щоб помітніше». Помічник пояснює, чому ні, і показує гайд.',
        done: 'Помилку пояснено з цитатою бренд-гайду — з другої спроби правильно.',
        show: '.ob-q[data-q="q2"]',
        run: function (t) {
          return t.click('[data-opt="q2:1"]')
            .then(function () { return t.until('.ob-q[data-q="q2"] .o-source', 6000); })
            .then(function () { return t.wait(1200); })
            .then(function () { return t.click('[data-opt="q2:0"]'); })
            .then(function () { return t.until(function () { var q = document.querySelector('.ob-q[data-q="q2"]'); return q && q.classList.contains('is-ok') && q.querySelector('.o-source') ? true : null; }, 6000); })
            .then(function () { return t.wait(300); });
        }
      },
      {
        say: 'Третє питання — мінімальна зона дотику. Після нього помічник складає пам’ятку.',
        done: 'Квіз пройдено: 3 з 3. Пам’ятку складено.',
        show: '.ob-q[data-q="q3"]',
        run: function (t) {
          return t.click('[data-opt="q3:2"]')
            .then(function () { return t.until('[data-go-done]', 6000); })
            .then(function () { return t.click('[data-go-done]'); })
            .then(function () { return t.until('[data-docx]'); });
        }
      },
      {
        say: 'Пам’ятка готова: правила, таблиця токенів, файли, перша задача, люди й результат квізу. Завантажуємо DOCX.',
        show: '[data-docx]',
        btn: 'Завантажити пам’ятку',
        run: function (t) { return t.click('[data-docx]').then(function () { return t.wait(900); }); }
      }
    ],
    finish: {
      title: 'Перший день — без тижня читання вікі.',
      text: 'Юлія має персональну пам’ятку з джерелами, а Софія не відривалась від макетів. Файл DOCX завантажено.'
    }
  });
})();
