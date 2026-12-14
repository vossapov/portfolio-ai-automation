(() => {
  const contract = window.LUX.supplierContract;
  const action = (name) => '[data-action="' + name + '"]';
  const clause = (id) => '[data-risk="' + id + '"] summary';

  window.OTour.start({
    id: 'biz-contract',
    storage: ['pp-biz-contract'],
    intro: {
      kicker: 'Ситуація',
      title: 'До 16:00 треба погодити договір ' + contract.id,
      text: 'Наталія Гриценко, бухгалтерка «Каштана», отримала новий договір постачання. Ручна звірка з торішньою угодою й внутрішніми правилами займає час, а зміни легко пропустити. Подивіться, як помічник знаходить ризикові умови та готує формулювання для переговорів.',
      points: [
        'Зіставить умови оплати, зміни цін і подання претензій',
        'Покаже підставу для кожної запропонованої правки',
        'Збере затверджені формулювання в протокол розбіжностей'
      ],
      cta: 'Почати'
    },
    steps: [
      {
        say: 'Наталія додає договір від постачальника для перевірки.',
        done: 'Договір ' + contract.id + ' завантажено.',
        show: action('attach'),
        async run(t) {
          await t.click(action('attach'));
          await t.scroll('[data-heading]');
        }
      },
      {
        say: 'Помічник звіряє умови з торішньою угодою, нормами закупівель і регламентом приймання.',
        done: 'Знайдено три умови, які варто переглянути.',
        show: action('compare'),
        async run(t) {
          await t.click(action('compare'));
          await t.until(action('draft'));
          await t.scroll('[data-results]');
        }
      },
      {
        say: 'Наталія переглядає п. 3.2, 4.1 і 5.4. У кожній картці поруч стоять умова постачальника й джерело для звірки.',
        done: 'Перевірено оплату, зміну цін і строк претензій.',
        show: clause('3.2'),
        async run(t) {
          for (const id of ['3.2', '4.1', '5.4']) {
            await t.click(clause(id));
            await t.scroll('[data-risk="' + id + '"]');
            await t.wait(1000);
            if (id !== '5.4') await t.click(clause(id));
          }
        }
      },
      {
        say: 'Помічник пропонує відстрочку 14 днів, повідомлення про ціни за 10 днів і 48 годин для претензій.',
        done: 'Запропоновано три формулювання з підставою до кожного.',
        show: action('draft'),
        async run(t) {
          await t.click(action('draft'));
          await t.until(action('approve'));
          await t.scroll('[data-chat]');
        }
      },
      {
        say: 'Наталія перевіряє і по черзі затверджує кожну редакцію.',
        done: 'Три правки затверджено та зібрано в протокол.',
        show: action('approve'),
        async run(t) {
          for (const id of ['3.2', '4.1', '5.4']) {
            await t.click('[data-clause="' + id + '"] ' + action('approve'));
          }
          await t.until(action('docx'));
          await t.scroll('[data-heading]');
        }
      },
      {
        say: 'Завантажуємо DOCX із редакціями постачальника, запропонованими правками й підставами.',
        btn: 'Завантажити протокол',
        show: action('docx'),
        async run(t) {
          await t.click(action('docx'));
          await t.until(action('docx') + '[data-downloaded]');
          await t.scroll('[data-heading]');
        }
      }
    ],
    finish: {
      title: 'Протокол розбіжностей завантажено.',
      text: 'Наталія має три погоджені правки для переговорів із постачальником.'
    }
  });
})();
