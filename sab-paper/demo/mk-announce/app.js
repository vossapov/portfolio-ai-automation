/* «Анонс події за хвилину» (mk-announce). Марта обирає подію → для кого → головна думка →
   система збирає набір у бренді «Обрію»: допис, афіша A3, сторіз 9:16 з логотипом донора за п. 6.1.
   ШІ імітований: тексти складаються з даних OBRIY за шаблонами. PNG — html-to-image, усе в браузері. */
(function () {
  'use strict';

  var O = window.OBRIY, K = window.OKit, D = window.NGODemo;
  var Stage = window.NGOStage || { state: function () {}, action: function () {} };
  var store = D.store('obr-mk-announce');
  var esc = D.esc;
  var $ = function (s, p) { return (p || document).querySelector(s); };
  var $$ = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); };
  var screenEl = $('#screen');
  var C = O.brand.colors;
  var STEPS = ['Подія', 'Для кого', 'Головна думка', 'Набір', 'Готово'];
  var ORDER = ['event', 'audience', 'idea', 'kit', 'done'];
  var RULE = O.rule('c6.1');

  /* ───── контент: варіанти відповідей та час початку/завершення для запланованих подій ───── */
  var EVENT_HOURS = { e5: '10:00–17:00', e6: '16:00–19:00' };
  var CFG = {
    e5: {
      time: EVENT_HOURS.e5,
      tag: 'Для підлітків 13–17 років',
      symbol: 'code',
      audiences: [
        { id: 'teens', label: 'Підлітки 13–17 років', hook: 'Маєте ідею, як зробити громаду зручнішою? 💡', cta: 'Реєструйтеся за посиланням у профілі — місць 40.', poster: 'Реєстрація: ' + O.org.site },
        { id: 'parents', label: 'Батьки підлітків', hook: 'Ваша дитина весь вечір у телефоні? Хай цього разу створить щось корисне для громади 💡', cta: 'Зареєструйте дитину за посиланням у профілі — місць 40.', poster: 'Зареєструйте дитину: ' + O.org.site },
        { id: 'partners', label: 'Партнери й місцева влада', hook: 'Як молодь бачить цифрову громаду? Приходьте подивитися 💡', cta: 'Запрошуємо на фінальну презентацію проєктів — напишіть нам у Telegram ' + O.org.telegram + '.', poster: 'Запрошення на фінал: ' + O.org.telegram }
      ],
      ideas: [
        { id: 'free', label: 'Участь безкоштовна, досвід не потрібен', sub: 'Один день, команда й наставник. Участь безкоштовна — досвід не потрібен.', body: '13 грудня — хакатон «Громада онлайн» для підлітків 13–17 років. За один день у командах з наставниками «Цифрової школи» учасники створять прототип сайту, бота чи застосунку. Участь безкоштовна, досвід не потрібен.' },
        { id: 'impact', label: 'Ідеї для громади стануть прототипами', sub: 'Ваша ідея для громади за один день стане робочим прототипом.', body: '13 грудня підлітки 13–17 років за один день перетворять свої ідеї для громади на робочі прототипи — сервіси для школи, бібліотеки чи міського транспорту. Найкращі проєкти покажемо громаді.' },
        { id: 'team', label: 'Знайдіть команду й наставника', sub: 'Приходьте з ідеєю — команду й наставника знайдемо разом.', body: '13 грудня — хакатон «Громада онлайн». Не маєте команди? Не страшно: на місці об’єднаємо учасників у команди, а наставники «Цифрової школи» допоможуть на кожному кроці.' }
      ]
    },
    e6: {
      time: EVENT_HOURS.e6,
      tag: 'Для родин програми «Поруч»',
      symbol: 'heart',
      audiences: [
        { id: 'families', label: 'Родини ветеранів', hook: 'Зима — час бути поруч ☕', cta: 'Щоб ми знали, скільки готувати чаю, напишіть нам у Telegram ' + O.org.telegram + '.', poster: 'Підтвердіть участь: ' + O.org.telegram },
        { id: 'volunteers', label: 'Волонтери й друзі «Поруч»', hook: 'Ви весь рік підтримували родини ветеранів — тепер час зустрітися разом ☕', cta: 'Допоможіть із підготовкою — напишіть у Telegram ' + O.org.telegram + '.', poster: 'Долучайтеся: ' + O.org.telegram },
        { id: 'partners', label: 'Партнери й місцева влада', hook: 'Хочете зрозуміти, що насправді потрібно родинам ветеранів? Приходьте поговорити ☕', cta: 'Підтвердіть участь у Telegram ' + O.org.telegram + '.', poster: 'Запрошення: ' + O.org.telegram }
      ],
      ideas: [
        { id: 'warm', label: 'Тепла зустріч без офіціозу', sub: 'Чай, розмови й підтримка — без доповідей і офіціозу.', body: '18 грудня збираємо родини програми «Поруч» на зимову зустріч: чай, розмови й час разом — без доповідей і офіціозу.' },
        { id: 'support', label: 'Тут вас розуміють', sub: 'Поруч будуть ті, хто розуміє без пояснень.', body: '18 грудня — зимова зустріч родин «Поруч». Поруч будуть ті, хто розуміє без пояснень: інші родини, психологиня й команда програми.' },
        { id: 'together', label: 'Приходьте всією родиною', sub: 'Приходьте всією родиною — місце знайдеться кожному.', body: '18 грудня — зимова зустріч родин «Поруч». Приходьте всією родиною: з дітьми, бабусями й дідусями — місце знайдеться кожному.' }
      ]
    }
  };
  var PLANNED = O.events.filter(function (e) { return e.status === 'planned' && CFG[e.id]; });

  /* ───── стан ───── */
  var DEFAULTS = { screen: 'event', event: 'e5', audience: 'teens', idea: 'free', touched: {}, headline: '', sub: '', post: '', generated: false, tab: 'poster', approved: false };
  var S = Object.assign({}, DEFAULTS, store.get() || {});
  if (ORDER.indexOf(S.screen) < 0) S.screen = 'event';
  function save() { store.set(S); }

  function ev() { return O.events.filter(function (e) { return e.id === S.event; })[0]; }
  function cfg() { return CFG[S.event]; }
  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0] || list[0]; }
  function aud() { return find(cfg().audiences, S.audience); }
  function idea() { return find(cfg().ideas, S.idea); }
  function program() { return O.programs.filter(function (p) { return p.id === ev().program; })[0]; }
  function needsDonor() { return !!program().grant; }

  function fixNestedQuotes(str) {
    var s = String(str || ''), out = '', depth = 0;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (ch === '«') { out += depth > 0 ? '„' : '«'; depth++; }
      else if (ch === '»') { depth = Math.max(0, depth - 1); out += depth > 0 ? '“' : '»'; }
      else out += ch;
    }
    return out;
  }
  function quoteWrap(s) {
    return fixNestedQuotes('«' + String(s || '') + '»');
  }
  function keepQuotedTogether(s) {
    return String(s || '').replace(/«([^»]{1,32})»/g, function (_, inner) {
      return '«' + inner.trim().replace(/\s+/g, '\u00a0') + '»';
    });
  }

  /* текст допису за брендбуком: гачок → суть → коли/де → заклик → видимість донора → хештеги */
  function composePost() {
    var e = ev(), a = aud(), i = idea();
    var lines = [a.hook, '', i.body, '', 'Коли: ' + O.fmt.dateLong(e.date) + ', ' + cfg().time, 'Де: ' + e.place, '', a.cta];
    if (needsDonor()) lines.push('', 'Захід проводиться за підтримки Фонду «Партнерство громад».');
    var tags = e.program === 'school' ? O.brand.hashtags : ['#ОбрійГромади', '#Поруч', '#БілаЦерква'];
    lines.push('', tags.join(' '));
    return lines.join('\n');
  }
  function generate() {
    S.headline = ev().title;
    S.sub = idea().sub;
    S.post = composePost();
  }

  /* ───── логотипи (вигадані, SVG) ───── */
  function orgLogo(h) {
    return '<span class="mk-logo" style="--h:' + h + 'px"><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="' + C.navy + '"/><path d="M0 26 L40 18 L40 29 Q40 40 29 40 L11 40 Q0 40 0 29 Z" fill="' + C.sunrise + '"/><text x="20" y="24" text-anchor="middle" font-family="Fixel Display, Fixel Text, sans-serif" font-weight="700" font-size="19" fill="#fff">О</text></svg><span class="mk-logo-t"><b>Обрій</b><span>громади</span></span></span>';
  }
  function donorLogo(h) {
    return '<span class="mk-logo mk-logo--donor" style="--h:' + h + 'px"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#2f7d6d"/><circle cx="14.5" cy="20" r="8" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="25.5" cy="20" r="8" fill="none" stroke="#fff" stroke-width="2.6"/></svg><span class="mk-logo-t"><b>Партнерство</b><span>громад · фонд</span></span></span>';
  }

  /* ілюстрація: схід сонця над обрієм — фірмовий мотив «Обрію» */
  function art(symbol) {
    var rays = '';
    for (var k = 0; k < 9; k++) {
      var a1 = Math.PI * (k / 9), a2 = Math.PI * ((k + 0.45) / 9), R = 900;
      rays += '<polygon points="500,430 ' + (500 - R * Math.cos(a1)).toFixed(0) + ',' + (430 - R * Math.sin(a1)).toFixed(0) + ' ' + (500 - R * Math.cos(a2)).toFixed(0) + ',' + (430 - R * Math.sin(a2)).toFixed(0) + '" fill="' + C.cream + '" opacity=".07"/>';
    }
    var sym = symbol === 'heart'
      ? '<path d="M500 395 C455 360 430 335 430 305 C430 283 447 268 467 268 C482 268 494 276 500 288 C506 276 518 268 533 268 C553 268 570 283 570 305 C570 335 545 360 500 395 Z" fill="' + C.navy + '"/>'
      : '<text x="500" y="370" text-anchor="middle" font-family="Fixel Display, Fixel Text, sans-serif" font-weight="700" font-size="104" fill="' + C.navy + '">&lt;/&gt;</text>';
    return '<svg class="mk-art" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<rect width="1000" height="560" fill="' + C.navy + '"/>' + rays +
      '<circle cx="160" cy="120" r="5" fill="' + C.cream + '" opacity=".6"/><circle cx="820" cy="90" r="4" fill="' + C.cream + '" opacity=".5"/><circle cx="890" cy="210" r="6" fill="' + C.sunrise + '" opacity=".7"/><circle cx="90" cy="260" r="4" fill="' + C.sky + '" opacity=".6"/>' +
      '<circle cx="500" cy="430" r="200" fill="' + C.sunrise + '"/>' + sym +
      '<path d="M0 430 Q250 395 500 430 T1000 425 L1000 560 L0 560 Z" fill="' + C.ink + '"/>' +
      '<path d="M0 470 Q260 450 520 478 T1000 470" stroke="' + C.sky + '" stroke-width="3" fill="none" opacity=".35"/></svg>';
  }

  function fitSize(text, sizes) {
    var n = String(text || '').length;
    return n > 44 ? sizes[2] : n > 26 ? sizes[1] : sizes[0];
  }
  var DEMO_MARK = 'Демо-документ · вигадані дані';

  /* афіша A3 — 1123 × 1587 px (A3 при 96 dpi) */
  var POSTER = { w: 1123, h: 1587 }, STORY = { w: 1080, h: 1920 };
  function posterHTML() {
    var e = ev(), d = needsDonor();
    var placeParts = e.place.split(',');
    var city = placeParts[0].trim();
    var venue = placeParts.slice(1).join(',').trim();
    var dayName = O.fmt.dateLong(e.date).split(',')[0];
    return '<div class="mkp" style="width:' + POSTER.w + 'px;height:' + POSTER.h + 'px">' +
      '<div class="mkp-top"><span class="mkp-demo">' + DEMO_MARK + '</span><span class="mkp-logos">' + orgLogo(84) + (d ? '<i class="mkp-sep"></i>' + donorLogo(84) : '') + '</span></div>' +
      '<div class="mkp-art">' + art(cfg().symbol) + '</div>' +
      '<div class="mkp-body">' +
        '<span class="mkp-tag">' + esc(cfg().tag) + '</span>' +
        '<h2 class="mkp-h" data-live="headline" style="font-size:' + fitSize(S.headline, [96, 82, 68]) + 'px">' + esc(keepQuotedTogether(S.headline)) + '</h2>' +
        '<p class="mkp-sub" data-live="sub">' + esc(S.sub) + '</p>' +
        '<div class="mkp-info">' +
          '<b>' + esc(O.fmt.date(e.date)) + '</b>' +
          '<b>' + esc(city) + '</b>' +
          '<span>' + esc(dayName + ' · ' + cfg().time) + '</span>' +
          '<span>' + esc(venue) + '</span>' +
        '</div>' +
        '<p class="mkp-cta">' + esc(aud().poster) + '</p>' +
      '</div>' +
      (d ? '<div class="mkp-foot">' + esc(O.donor.visibility) + '</div>' : '<div class="mkp-foot mkp-foot--org">' + esc(O.org.name) + ' · ' + esc(O.org.site) + '</div>') +
    '</div>';
  }
  /* сторіз 9:16 — 1080 × 1920 px */
  function storyHTML() {
    var e = ev(), d = needsDonor();
    return '<div class="mks" style="width:' + STORY.w + 'px;height:' + STORY.h + 'px">' +
      '<div class="mks-art">' + art(cfg().symbol) + '</div>' +
      '<div class="mks-body">' +
        '<span class="mks-tag">' + esc(cfg().tag) + '</span>' +
        '<h2 class="mks-h" data-live="headline" style="font-size:' + fitSize(S.headline, [96, 76, 64]) + 'px">' + esc(keepQuotedTogether(S.headline)) + '</h2>' +
        '<p class="mks-sub" data-live="sub">' + esc(S.sub) + '</p>' +
        '<div class="mks-date"><b>' + esc(O.fmt.date(e.date)) + '</b><span>' + esc(cfg().time + ' · ' + e.place) + '</span></div>' +
        '<div class="mks-cta">' + esc(aud().poster) + '</div>' +
      '</div>' +
      '<div class="mks-foot"><span class="mkp-logos">' + orgLogo(78) + (d ? '<i class="mkp-sep"></i>' + donorLogo(78) : '') + '</span>' +
        (d ? '<p>' + esc(O.donor.visibility) + '</p>' : '') + '<span class="mks-demo">' + DEMO_MARK + '</span></div>' +
    '</div>';
  }

  /* зменшене прев'ю макета: справжній розмір + transform: scale */
  var ro = window.ResizeObserver ? new ResizeObserver(function (list) { list.forEach(function (x) { fit(x.target); }); }) : null;
  function fit(pv) {
    var inner = pv.firstChild, w = +pv.getAttribute('data-w');
    if (inner && pv.clientWidth) inner.style.transform = 'scale(' + (pv.clientWidth / w) + ')';
  }
  function preview(kind) {
    var F = kind === 'story' ? STORY : POSTER;
    return '<div class="mk-pv mk-pv--' + kind + '" data-w="' + F.w + '" style="aspect-ratio:' + F.w + '/' + F.h + '"><div class="mk-pv-in">' + (kind === 'story' ? storyHTML() : posterHTML()) + '</div></div>';
  }
  function mountPreviews() {
    $$('.mk-pv', screenEl).forEach(function (pv) { fit(pv); if (ro) ro.observe(pv); });
  }

  /* ───── перевірки набору (наживо) ───── */
  function emojiCount(t) {
    try { return (String(t).match(/\p{Extended_Pictographic}/gu) || []).length; } catch (e) { return 0; }
  }
  function checks() {
    var out = [];
    if (needsDonor()) {
      out.push({ ok: true, text: 'Логотип донора на місці', note: 'Логотип Фонду поруч із логотипом «Обрію», того ж розміру; напис ' + quoteWrap(O.donor.visibility) + ' — на афіші й сторіз.', src: RULE.doc + ', ' + RULE.ref });
      var has = /Партнерство громад/.test(S.post);
      out.push({ ok: has, id: 'visibility', text: has ? 'Підтримка Фонду згадана в дописі' : 'У дописі немає згадки про Фонд', note: has ? 'Те саме правило діє для текстів у соцмережах.' : 'За п. 6.1 згадка потрібна в усіх публічних матеріалах проєкту.', src: RULE.doc + ', ' + RULE.ref, fix: has ? '' : 'Повернути напис' });
    } else {
      out.push({ ok: true, text: 'Логотип донора не потрібен', note: 'Програма «' + program().name + '» не фінансується з гранту ' + O.grant.id + ', тому на матеріалах лише логотип «Обрію».', src: 'Профіль програм «Обрію»' });
    }
    out.push({ ok: true, text: 'Кольори й шрифт бренду', note: 'Темно-синій, помаранчевий «схід сонця», кремовий фон; шрифт Fixel.', src: 'Брендбук «Обрію»' });
    var n = emojiCount(S.post);
    out.push({ ok: n <= 1, id: 'emoji', text: n <= 1 ? 'Тон бренду: на «ви», емодзі не більше одного' : 'Емодзі в дописі: ' + n, note: n <= 1 ? 'Тепло, по-людськи, без пафосу.' : 'У брендбуку — не більше одного емодзі на допис.', src: 'Брендбук «Обрію»' });
    return out;
  }
  function checksHTML() {
    return checks().map(function (c) {
      return '<li class="mk-check ' + (c.ok ? 'is-ok' : 'is-warn') + '"><span class="mk-check-i" aria-hidden="true">' + K.icon(c.ok ? 'check' : 'alert') + '</span>' +
        '<div><b>' + esc(c.text) + '</b><p>' + esc(c.note) + '</p><span class="mk-check-src">' + K.icon('doc') + esc(c.src) + '</span>' +
        (c.fix ? ' <button type="button" class="o-btn o-btn--ghost o-btn--sm" data-fix="' + c.id + '">' + esc(c.fix) + '</button>' : '') + '</div></li>';
    }).join('');
  }

  function postMock() {
    return '<div class="mk-post"><div class="mk-post-head"><span class="o-avatar o-avatar--sm" style="background:' + C.navy + '">О</span><div><b>obrii_hromady</b><span>Біла Церква · щойно</span></div></div>' +
      '<div class="mk-post-img">' + preview('poster') + '</div>' +
      '<div class="mk-post-text" data-live="post">' + esc(S.post).replace(/\n/g, '<br>') + '</div></div>';
  }

  /* ───── екрани ───── */
  function head(idx, title, lead) {
    return '<div id="mkSteps"></div><div class="mk-head"><h1 class="o-h1" tabindex="-1">' + esc(title) + '</h1>' + (lead ? '<p class="o-lead">' + lead + '</p>' : '') + '</div>';
  }
  function actions(backTo, primaryLabel, primaryAct, icon) {
    return '<div class="o-actions mk-actions">' +
      (backTo ? '<button type="button" class="o-btn o-btn--ghost" data-go="' + backTo + '">' + K.icon('back') + 'Назад</button>' : '') +
      '<button type="button" class="o-btn mk-primary" data-act="' + primaryAct + '">' + esc(primaryLabel) + K.icon(icon || 'arrow') + '</button></div>';
  }
  function optCard(group, item, selected, sub) {
    var pre = selected && !S.touched[group];
    return '<button type="button" class="mk-opt' + (pre ? ' o-prefilled' : '') + '" data-pick="' + group + '" data-id="' + item.id + '" aria-pressed="' + selected + '">' +
      '<span class="mk-opt-dot" aria-hidden="true">' + K.icon('check') + '</span><span class="mk-opt-t"><b>' + esc(item.label) + '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</span>' +
      (pre ? '<span class="o-badge mk-opt-pre">Підставлено</span>' : '') + '</button>';
  }

  function renderEvent() {
    var html = head(0, 'Яку подію анонсуємо?', 'Найближчу подію з календаря вже підставлено.');
    html += '<div class="mk-opts" role="group" aria-label="Подія">' + PLANNED.map(function (e) {
      var days = O.fmt.daysFromToday(e.date), p = O.programs.filter(function (x) { return x.id === e.program; })[0];
      var sub = esc(O.fmt.dateLong(e.date) + ', ' + CFG[e.id].time) + ' · через ' + days + ' ' + O.fmt.plural(days, 'день', 'дні', 'днів') + '<br>' + esc(e.place) + ' · очікуємо ' + e.expected + ' · програма «' + esc(p.name) + '»';
      return optCard('event', { id: e.id, label: e.title }, S.event === e.id, sub);
    }).join('') + '</div>';
    html += actions(null, 'Далі', 'next');
    return html;
  }
  function renderAudience() {
    var html = head(1, 'Для кого цей анонс?', 'Від цього залежать тон допису й заклик до дії.');
    html += '<div class="mk-opts mk-opts--chips" role="group" aria-label="Аудиторія">' + cfg().audiences.map(function (a) { return optCard('audience', a, S.audience === a.id); }).join('') + '</div>';
    html += actions('event', 'Далі', 'next');
    return html;
  }
  function renderIdea() {
    var html = head(2, 'Яка головна думка?', 'Одна думка, яку людина має запамʼятати з афіші.');
    html += '<div class="mk-opts mk-opts--chips" role="group" aria-label="Головна думка">' + cfg().ideas.map(function (i) { return optCard('idea', i, S.idea === i.id); }).join('') + '</div>';
    html += actions('audience', 'Створити набір', 'generate', 'spark');
    return html;
  }
  function renderKit() {
    var html = head(3, 'Перевірте набір', esc(ev().title) + ' · ' + esc(O.fmt.dateLong(ev().date)));
    html += '<div id="mkChat" class="mk-chat"></div>';
    html += '<div id="mkKit" class="mk-kit"' + (S.generated ? '' : ' hidden') + '>' +
      '<div class="mk-edit">' +
        '<label class="o-field"><span>Заголовок афіші</span><input class="o-input o-prefilled" id="fHeadline" maxlength="60" value="' + esc(S.headline) + '"></label>' +
        '<label class="o-field"><span>Підзаголовок</span><textarea class="o-textarea o-prefilled mk-sub-ta" id="fSub" maxlength="120" rows="2">' + esc(S.sub) + '</textarea></label>' +
        '<label class="o-field"><span>Текст допису для Instagram і Facebook</span><textarea class="o-textarea o-prefilled mk-post-ta" id="fPost" rows="12">' + esc(S.post) + '</textarea></label>' +
        '<div class="o-card o-card--flat mk-checks-card"><p class="o-label">Перевірка перед публікацією</p><ul class="mk-checks" id="mkChecks" aria-live="polite">' + checksHTML() + '</ul></div>' +
      '</div>' +
      '<div class="mk-view">' +
        '<div class="mk-tabs" role="group" aria-label="Що показати">' +
          [['poster', 'Афіша A3'], ['story', 'Сторіз 9:16'], ['post', 'Допис']].map(function (t) { return '<button type="button" class="mk-tab" data-tab="' + t[0] + '" aria-pressed="' + (S.tab === t[0]) + '">' + t[1] + '</button>'; }).join('') +
        '</div>' +
        '<div class="mk-stagebox" id="mkView">' + viewHTML() + '</div>' +
        '<p class="o-demo-mark mk-live-note">' + K.icon('spark') + 'Змінюйте заголовок чи підзаголовок — макети оновлюються одразу.</p>' +
      '</div>' +
    '</div>';
    html += '<div id="mkKitActions"' + (S.generated ? '' : ' hidden') + '>' + actions('idea', 'Затвердити набір', 'approve', 'check') + '</div>';
    return html;
  }
  function viewHTML() {
    if (S.tab === 'story') return preview('story');
    if (S.tab === 'post') return postMock();
    return preview('poster');
  }
  function renderDone() {
    var html = head(4, 'Набір готовий до публікації', 'Затверджено ' + esc(O.fmt.date(O.today)) + ' · ' + esc(O.person('marta').name) + '. Завантажте файли й скопіюйте текст допису.');
    html += '<div class="mk-done">' +
      '<div class="o-card mk-file"><div class="mk-file-pv">' + preview('poster') + '</div><div class="mk-file-t"><b>Афіша A3</b><span>PNG · 2246 × 3174 px · для друку й розсилки</span>' +
        '<button type="button" class="o-btn mk-primary" data-dl="poster">' + K.icon('download') + 'Завантажити афішу</button></div></div>' +
      '<div class="o-card mk-file"><div class="mk-file-pv mk-file-pv--story">' + preview('story') + '</div><div class="mk-file-t"><b>Сторіз 9:16</b><span>PNG · 1080 × 1920 px · Instagram і Facebook</span>' +
        '<button type="button" class="o-btn o-btn--ghost" data-dl="story">' + K.icon('download') + 'Завантажити сторіз</button></div></div>' +
      '<div class="o-card mk-file mk-file--post"><div class="mk-file-t"><b>Текст допису</b><span>' + S.post.length + ' символів · з хештегами' + (needsDonor() ? ' і згадкою Фонду' : '') + '</span>' +
        '<pre class="mk-post-pre">' + esc(S.post) + '</pre>' +
        '<button type="button" class="o-btn o-btn--ghost" data-copy>' + K.icon('doc') + 'Скопіювати текст</button></div></div>' +
    '</div>';
    html += '<div class="o-actions mk-actions"><button type="button" class="o-btn o-btn--ghost" data-go="kit">' + K.icon('back') + 'Повернутися до правок</button><button type="button" class="o-btn o-btn--ghost" data-restart>Анонсувати іншу подію</button></div>';
    return html;
  }

  var RENDER = { event: renderEvent, audience: renderAudience, idea: renderIdea, kit: renderKit, done: renderDone };

  function show(name, focus) {
    S.screen = name;
    save();
    screenEl.innerHTML = RENDER[name]();
    K.steps($('#mkSteps'), STEPS, ORDER.indexOf(name));
    mountPreviews();
    Stage.state(name);
    if (focus) { var h = $('h1', screenEl); if (h) h.focus({ preventScroll: true }); window.scrollTo(0, 0); }
    if (name === 'kit') startKit();
  }

  function startKit() {
    var chat = $('#mkChat');
    var msg = needsDonor()
      ? '<p>Зібрала набір у бренді «Обрію»: допис, афішу A3 і сторіз. Дата й місце — з календаря, тон — за брендбуком.</p><p>Подію фінансує грант ' + esc(O.grant.id) + ', тож логотип і напис Фонду додала на всі макети за правилом угоди: ' + esc(fixNestedQuotes(RULE.text)) + '</p>'
      : '<p>Зібрала набір у бренді «Обрію»: допис, афішу A3 і сторіз. Дата й місце — з календаря, тон — за брендбуком.</p><p>Програма «' + esc(program().name) + '» не фінансується з гранту, тому логотип донора не потрібен.</p>';
    var src = needsDonor() ? RULE.doc + ', ' + RULE.ref + ' · Брендбук «Обрію»' : 'Календар подій · Брендбук «Обрію»';
    if (S.generated) { K.ask(chat, msg, { think: 0, source: src }); Stage.state(needsDonor() ? 'kit-ready' : 'kit-ready-free'); return; }
    K.ask(chat, msg, { think: 1300, source: src }).then(function () {
      if (S.screen !== 'kit') return;
      S.generated = true; save();
      $('#mkKit').hidden = false; $('#mkKitActions').hidden = false;
      mountPreviews();
      Stage.state(needsDonor() ? 'kit-ready' : 'kit-ready-free');
    });
  }

  /* оновлення макетів наживо без перерендеру всього екрана (щоб не губився фокус) */
  function live() {
    $$('[data-live="headline"]', screenEl).forEach(function (n) {
      n.textContent = keepQuotedTogether(S.headline);
      n.style.fontSize = (n.classList.contains('mks-h') ? fitSize(S.headline, [96, 76, 64]) : fitSize(S.headline, [96, 82, 68])) + 'px';
    });
    $$('[data-live="sub"]', screenEl).forEach(function (n) { n.textContent = S.sub; });
    $$('[data-live="post"]', screenEl).forEach(function (n) { n.innerHTML = esc(S.post).replace(/\n/g, '<br>'); });
    var ch = $('#mkChecks'); if (ch) ch.innerHTML = checksHTML();
    var pv = $$('.mk-pv', screenEl); pv.forEach(function (p) { p.classList.remove('is-flash'); void p.offsetWidth; p.classList.add('is-flash'); });
    save();
  }

  /* ───── експорт PNG ───── */
  var busy = false;
  function exportPNG(kind) {
    var F = kind === 'story' ? STORY : POSTER, host = $('#exportHost');
    host.innerHTML = kind === 'story' ? storyHTML() : posterHTML();
    var node = host.firstChild;
    return (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      return window.htmlToImage.toBlob(node, { width: F.w, height: F.h, pixelRatio: kind === 'story' ? 1 : 2, cacheBust: false });
    }).then(function (blob) { host.innerHTML = ''; return blob; });
  }
  function fileName(kind) { return (kind === 'story' ? 'Сторіз_' : 'Афіша_A3_') + (S.event === 'e5' ? 'Хакатон_13.12' : 'Зимова_зустріч_18.12') + '_ДЕМО.png'; }
  function download(btn, kind) {
    if (busy) return;
    busy = true;
    var html = btn.innerHTML;
    btn.disabled = true; btn.textContent = 'Готуємо PNG…';
    exportPNG(kind).then(function (blob) {
      D.download(blob, fileName(kind));
      D.toast('Файл ' + fileName(kind) + ' завантажено');
    }).catch(function (e) { D.toast('Не вдалося зібрати PNG: ' + (e && e.message ? e.message : e), { error: true }); })
      .then(function () { busy = false; btn.disabled = false; btn.innerHTML = html; });
  }
  function copyText(btn) {
    var done = function () { var h = btn.innerHTML; btn.innerHTML = K.icon('check') + 'Скопійовано'; D.toast('Текст допису скопійовано'); setTimeout(function () { btn.innerHTML = h; }, 1800); };
    var fallback = function () {
      var ta = document.createElement('textarea');
      ta.value = S.post; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) { /* ignore */ }
      ta.remove(); done();
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(S.post).then(done, fallback);
    else fallback();
  }

  /* ───── події ───── */
  screenEl.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-pick]'))) {
      var g = t.getAttribute('data-pick'), id = t.getAttribute('data-id');
      if (S[g] !== id) {
        S[g] = id; S.touched[g] = true; S.generated = false; S.approved = false;
        if (g === 'event') { S.audience = cfg().audiences[0].id; S.idea = cfg().ideas[0].id; S.touched.audience = S.touched.idea = false; }
      }
      show(S.screen);
      var again = $('[data-pick="' + g + '"][data-id="' + id + '"]'); if (again) again.focus();
      return;
    }
    if ((t = e.target.closest('[data-go]'))) { show(t.getAttribute('data-go'), true); return; }
    if ((t = e.target.closest('[data-act]'))) {
      var act = t.getAttribute('data-act');
      if (act === 'next') show(ORDER[ORDER.indexOf(S.screen) + 1], true);
      else if (act === 'generate') { if (!S.generated) generate(); show('kit', true); }
      else if (act === 'approve') { S.approved = true; show('done', true); }
      return;
    }
    if ((t = e.target.closest('[data-tab]'))) {
      S.tab = t.getAttribute('data-tab'); save();
      $$('[data-tab]', screenEl).forEach(function (b) { b.setAttribute('aria-pressed', String(b === t)); });
      $('#mkView').innerHTML = viewHTML(); mountPreviews();
      return;
    }
    if ((t = e.target.closest('[data-fix="visibility"]'))) {
      S.post = S.post.replace(/\s*(#[^\n]*)?$/, function (m, tags) { return '\n\nЗахід проводиться за підтримки Фонду «Партнерство громад».' + (tags ? '\n\n' + tags : ''); });
      $('#fPost').value = S.post; live();
      return;
    }
    if ((t = e.target.closest('[data-dl]'))) { download(t, t.getAttribute('data-dl')); return; }
    if (e.target.closest('[data-copy]')) { copyText(e.target.closest('[data-copy]')); return; }
    if (e.target.closest('[data-restart]')) { Object.assign(S, JSON.parse(JSON.stringify(DEFAULTS))); show('event', true); }
  });
  screenEl.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id === 'fHeadline') S.headline = e.target.value;
    else if (id === 'fSub') S.sub = e.target.value;
    else if (id === 'fPost') S.post = e.target.value;
    else return;
    e.target.classList.remove('o-prefilled');
    live();
  });

  /* «Пройти з прикладом»: підставляє приклад у всі кроки — далі лише «Далі» */
  Stage.action('prefill', function () {
    Object.assign(S, JSON.parse(JSON.stringify(DEFAULTS)));
    show('event');
    D.toast('Приклад підставлено: хакатон, підлітки, «безкоштовно». Тисніть «Далі».');
    var b = $('.mk-primary'); if (b) b.focus();
  });

  show(S.screen === 'kit' && !S.generated ? 'idea' : S.screen);
})();
