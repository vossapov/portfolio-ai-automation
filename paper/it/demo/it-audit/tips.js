window.NGOStage.init({
  id: 'it-audit',
  storage: ['pp-it-audit'],
  casePage: '/paper/it/',
  caseAnchor: 'demos-handoff',
  backLabel: 'Назад до сторінки',
  primary: '[data-copy], [data-scan]:not([hidden]), [data-review], [data-approve], [data-docx]',
  tips: {
    source: [{ kind: 'what', title: 'Окрема копія', text: 'Відкрийте робочу копію зимового магазину для аудиту.' }],
    scan: [{ kind: 'how', title: 'Правила студії', text: 'Перевірка зіставляє шари, колір, зону дотику й напис із чотирма правилами.' }],
    review: [{ kind: 'tip', title: 'Мітки на макеті', text: 'Мітка відкриває зауваження. Натисніть назву настанови, щоб прочитати цитату. Рішення можна переглянути й змінити до затвердження.' }],
    report: [{ kind: 'demo', title: 'Рішення в документі', text: 'У звіті зібрано джерела, виправлення й відкриті зауваження. Можна повернутися й затвердити оновлену версію.' }]
  }
});
