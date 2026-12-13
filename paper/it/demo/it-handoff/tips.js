window.NGOStage.init({
  id: 'it-handoff',
  storage: ['pp-it-handoff'],
  casePage: '/paper/it/',
  caseAnchor: 'demos-handoff',
  backLabel: 'Назад до сторінки',
  primary: '[data-check], [data-correct], [data-manifest], [data-approve], [data-zip]',
  tips: {
    source: [{ kind: 'what', title: 'Десять шарів', text: 'Почніть із перевірки копії набору для зимового магазину.' }],
    checks: [{ kind: 'how', title: 'Експорт за правилами', text: 'Помічник звіряє назви, рамки 9-slice, розміри PNG @2x та габарити атласу.' }],
    manifest: [{ kind: 'tip', title: 'Порядок шарів', text: 'У списку видно шари згори вниз і розмір кожного PNG. У JSON також є координати ділянок та рамки 9-slice.' }],
    receipt: [{ kind: 'demo', title: 'Пакет для розробника', text: 'Завантажте ZIP із маніфестом, окремими PNG-заглушками, атласом і пам’яткою.' }]
  }
});
