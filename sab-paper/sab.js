/* sab-ai.com.ua landing: language, hero cues, before/after scenes, service formats, process road, lead form. */
(function () {
  'use strict';
  var d = document, w = window;
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- language ---------- */
  var params = new URLSearchParams(location.search);
  var stored = null;
  try { stored = localStorage.getItem('vi-next-lang'); } catch (e) {}
  var lang = params.get('lang') === 'en' ? 'en' : params.get('lang') === 'ua' ? 'ua' : (stored === 'en' ? 'en' : 'ua');
  try { localStorage.setItem('vi-next-lang', lang); } catch (e) {}
  var RT = (w.SAB_RT || {})[lang] || (w.SAB_RT || {}).ua;

  function applyEnglish() {
    var EN = w.SAB_EN || {};
    d.documentElement.lang = 'en';
    d.documentElement.setAttribute('data-lang', 'en');
    if (EN['doc.title']) d.title = EN['doc.title'];
    var md = d.querySelector('meta[name="description"]'); if (md && EN['doc.desc']) md.setAttribute('content', EN['doc.desc']);
    d.querySelectorAll('[data-i18n]').forEach(function (el) { var v = EN[el.getAttribute('data-i18n')]; if (v != null) el.textContent = v; });
    d.querySelectorAll('[data-i18n-html]').forEach(function (el) { var v = EN[el.getAttribute('data-i18n-html')]; if (v != null) el.innerHTML = v; });
    d.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var p = pair.split(':'); var v = EN[(p[1] || '').trim()]; if (v != null) el.setAttribute(p[0].trim(), v);
      });
    });
  }
  if (lang === 'en') applyEnglish();
  if (lang === 'ua') {
    var tw = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return /^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(n.parentNode.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
    var nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
    nodes.forEach(function (n) { var t = n.nodeValue; var u = t.replace(/(^|[\s(«])([ІіЙйВвУуЗзАаОоЯя])\s+/g, '$1$2\u00a0').replace(/ —/g, '\u00a0—'); if (u !== t) n.nodeValue = u; });
  }
  d.querySelectorAll('[data-lang-link]').forEach(function (a) {
    var l = a.getAttribute('data-lang-link');
    var u = new URL(location.href); u.searchParams.set('lang', l); u.hash = '';
    a.href = u.pathname + u.search;
    if (l === lang) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
  d.querySelectorAll('[data-portfolio-link]').forEach(function (a) { a.href = 'https://vossapov.github.io/?lang=' + lang; });
  d.querySelectorAll('[data-case-link]').forEach(function (a) { a.href = 'https://vossapov.github.io/next/case.html?id=' + a.getAttribute('data-case-link') + '&lang=' + lang; });
  d.querySelectorAll('a[href^="/ai/"]').forEach(function (a) {
    var u = new URL(a.getAttribute('href'), location.origin); u.searchParams.set('lang', lang); a.setAttribute('href', u.pathname + u.search);
  });

  /* ---------- header + dock ---------- */
  var hdr = d.querySelector('.hdr'), dock = d.getElementById('dock');
  function onScroll() { if (hdr) hdr.classList.toggle('is-scrolled', w.scrollY > 12); }
  onScroll(); w.addEventListener('scroll', onScroll, { passive: true });
  if (dock && 'IntersectionObserver' in w) {
    dock.hidden = false;
    var heroGone = false, contactIn = false;
    var sync = function () { dock.classList.toggle('is-on', heroGone && !contactIn); };
    new IntersectionObserver(function (es) { heroGone = !es[0].isIntersecting; sync(); }, { threshold: 0 }).observe(d.querySelector('.hero'));
    new IntersectionObserver(function (es) { contactIn = es[0].isIntersecting; sync(); }, { threshold: 0.05 }).observe(d.getElementById('contact'));
  }

  /* ---------- "discuss X" links pre-tick that topic in the form ---------- */
  var formTopicInputs = d.querySelectorAll('#leadForm input[name="topics"]');
  d.addEventListener('click', function (e) {
    var g = e.target.closest('[data-goto-topic]');
    if (!g) return;
    var t = g.getAttribute('data-goto-topic');
    formTopicInputs.forEach(function (i) { if (i.value === t) i.checked = true; });
  });

  /* ---------- hero: cues appear one at a time, timed to the loop (video clock when a clip plays, wall clock otherwise) ---------- */
  var stage = d.querySelector('.hero-stage');
  /* preview of the alternative scene: ?hero=arches */
  if (stage && params.get('hero') === 'b') {
    d.querySelector('.hero').classList.add('hero--arches');
    var himg = stage.querySelector('.hero-img');
    himg.srcset = '/sab-paper/assets/paper-hero-b-960.webp 960w, /sab-paper/assets/paper-hero-b-1536.webp 1536w';
    himg.src = '/sab-paper/assets/paper-hero-b-1536.webp';
  }
  if (stage) {
    var cues = Array.prototype.map.call(stage.querySelectorAll('.cue'), function (el) {
      return { el: el, a: parseFloat(el.getAttribute('data-in')), b: parseFloat(el.getAttribute('data-out')) };
    });
    var loop = parseFloat(stage.getAttribute('data-loop')) || 9;
    var hv = stage.querySelector('.hero-video');
    if (hv && reduce) { hv.parentNode.removeChild(hv); hv = null; }
    if (hv) {
      hv.muted = true;
      var hs = hv.querySelectorAll('source');
      if (hs.length) hs[hs.length - 1].addEventListener('error', function () { if (hv && hv.parentNode) hv.parentNode.removeChild(hv); stage.classList.remove('is-live'); hv = null; });
      hv.addEventListener('playing', function () { stage.classList.add('is-live'); });
    }
    if (!reduce) {
      var visible = true, t0 = performance.now(), raf = 0;
      var tick = function (now) {
        var t = (hv && stage.classList.contains('is-live') && hv.duration) ? hv.currentTime : ((now - t0) / 1000) % loop;
        cues.forEach(function (c) { c.el.classList.toggle('is-on', t >= c.a && t < c.b); });
        raf = visible ? requestAnimationFrame(tick) : 0;
      };
      var start = function () {
        if ('IntersectionObserver' in w) {
          new IntersectionObserver(function (es) {
            visible = es[0].isIntersecting;
            if (hv) { if (visible) { hv.preload = 'auto'; var p = hv.play(); if (p && p.catch) p.catch(function () {}); } else hv.pause(); }
            if (visible && !raf) raf = requestAnimationFrame(tick);
          }, { threshold: 0.15 }).observe(stage);
        } else raf = requestAnimationFrame(tick);
      };
      if (d.readyState === 'complete') setTimeout(start, 300); else w.addEventListener('load', function () { setTimeout(start, 300); });
    }
  }

  /* ---------- before / after scenes ----------
     before (static pain) → after (soft wipe) → a looping clip of the after scene plays on top while visible. */
  function dropClip(v, host, cls) { if (!v || !v.parentNode) return; v.parentNode.removeChild(v); host.classList.remove(cls); }
  d.querySelectorAll('[data-ba]').forEach(function (fig) {
    var art = fig.querySelector('.ba-art');
    var vid = fig.querySelector('.ba-video');
    var touched = false, timer = null, liveT = null, inView = false;
    if (vid && reduce) { vid.parentNode.removeChild(vid); vid = null; }
    if (vid) {
      vid.muted = true;
      var srcs = vid.querySelectorAll('source');
      if (srcs.length) srcs[srcs.length - 1].addEventListener('error', function () { dropClip(vid, fig, 'is-live'); vid = null; });
      vid.addEventListener('playing', function () { if (fig.getAttribute('data-state') === 'after') fig.classList.add('is-live'); });
    }
    function press(state) { fig.querySelectorAll('[data-ba-set]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-ba-set') === state ? 'true' : 'false'); }); }
    function live(on) {
      clearTimeout(liveT);
      if (!vid) return;
      if (on) {
        liveT = setTimeout(function () {
          if (!vid || fig.getAttribute('data-state') !== 'after' || !inView) return;
          vid.preload = 'auto';
          var p = vid.play(); if (p && p.catch) p.catch(function () {});
        }, 1200);
      } else {
        vid.pause(); fig.classList.remove('is-live');
        try { vid.currentTime = 0; } catch (e) {}
      }
    }
    function set(state, byUser) {
      if (byUser) touched = true;
      press(state);
      fig.setAttribute('data-state', state);
      live(state === 'after');
    }
    fig.querySelectorAll('.ba-img').forEach(function (img) {
      var miss = function () { art.classList.add('is-missing'); art.setAttribute('data-missing', RT.missing); };
      if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) miss();
      img.addEventListener('error', miss);
    });
    if (reduce || !('IntersectionObserver' in w)) { set('after', false); return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting && en.intersectionRatio >= 0.5) {
          inView = true;
          if (!touched) { if (!timer) timer = setTimeout(function () { if (!touched) set('after', false); }, 900); }
          else if (fig.getAttribute('data-state') === 'after') live(true);
        } else if (!en.isIntersecting) {
          inView = false;
          clearTimeout(timer); timer = null;
          live(false);
          if (!touched && fig.getAttribute('data-state') === 'after') set('before', false);
        }
      });
    }, { threshold: [0, 0.5] }).observe(art);
  });

  /* ---------- looping art (about): play only while visible, fade in over the still ---------- */
  d.querySelectorAll('[data-loopart]').forEach(function (fig) {
    var v = fig.querySelector('.loop-video');
    if (!v) return;
    if (reduce || !('IntersectionObserver' in w)) { v.parentNode.removeChild(v); return; }
    v.muted = true;
    var ss = v.querySelectorAll('source');
    if (ss.length) ss[ss.length - 1].addEventListener('error', function () { if (v.parentNode) v.parentNode.removeChild(v); fig.classList.remove('is-live'); });
    v.addEventListener('playing', function () { fig.classList.add('is-live'); });
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
    }, { threshold: 0.25 }).observe(fig);
  });

  /* ---------- digital system: full vs single-task format ---------- */
  var map = d.getElementById('fmtPanel');
  var tabs = d.querySelectorAll('.fmt-tab');
  function setFmt(tab, focus) {
    tabs.forEach(function (t) { var on = t === tab; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
    var f = tab.getAttribute('data-fmt');
    map.setAttribute('data-fmt', f);
    map.setAttribute('aria-labelledby', tab.id);
    map.querySelectorAll('[data-fmt-text]').forEach(function (p) { p.hidden = p.getAttribute('data-fmt-text') !== f; });
    if (focus) tab.focus();
  }
  if (map && tabs.length) {
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { setFmt(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
        else if (k === 'ArrowLeft' || k === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (n) { e.preventDefault(); setFmt(n, true); }
      });
    });
    if ('IntersectionObserver' in w) new IntersectionObserver(function (es) { map.classList.toggle('is-in', es[0].isIntersecting); }, { threshold: 0.2 }).observe(map);
  }

  /* ---------- process road: one open step; on desktop one step is always open ---------- */
  var road = d.querySelector('[data-road]');
  if (road) {
    var btns = Array.prototype.slice.call(road.querySelectorAll('.road-btn'));
    var wide = w.matchMedia('(min-width: 901px)');
    var open = function (btn) {
      var idx = btns.indexOf(btn);
      var closing = btn && btn.getAttribute('aria-expanded') === 'true' && !wide.matches;
      btns.forEach(function (b, i) {
        var on = !closing && i === idx;
        b.setAttribute('aria-expanded', on ? 'true' : 'false');
        d.getElementById(b.getAttribute('aria-controls')).hidden = !on;
      });
      road.style.setProperty('--p', closing ? 0 : (idx / (btns.length - 1)).toFixed(3));
      if (!closing) road.style.setProperty('--i', idx);
      drawLine();
    };
    /* desktop: one continuous line through the icons; at the end of row 1 it turns,
       runs back across under row 1 (and its open panel) and enters row 2 from the left */
    var NS = 'http://www.w3.org/2000/svg';
    var svg = d.createElementNS(NS, 'svg'); svg.setAttribute('class', 'road-line'); svg.setAttribute('aria-hidden', 'true');
    var bg = d.createElementNS(NS, 'path'); bg.setAttribute('class', 'rl-bg');
    var fg = d.createElementNS(NS, 'path'); fg.setAttribute('class', 'rl-fg');
    svg.appendChild(bg); svg.appendChild(fg);
    function centre(b) {
      var ic = b.querySelector('.road-ic');
      return { x: b.offsetLeft + ic.offsetLeft + ic.offsetWidth / 2, y: b.offsetTop + ic.offsetTop + ic.offsetHeight / 2, top: b.offsetTop };
    }
    function drawLine() {
      if (!wide.matches) { if (svg.parentNode) svg.parentNode.removeChild(svg); return; }
      if (!svg.parentNode) road.appendChild(svg);
      var c = btns.map(centre), split = 4, W = road.clientWidth, out = Math.min(28, Math.max(14, (w.innerWidth - W) / 2 - 10));
      var gap = parseFloat(getComputedStyle(btns[split]).marginTop) || 32;
      var y1 = c[0].y, y2 = c[split].y, yM = c[split].top - gap / 2, xR = W + out, xL = -out;
      var r = Math.max(6, Math.min(22, (yM - y1) / 2, (y2 - yM) / 2));
      var row1 = 'M' + c[0].x + ' ' + y1 + ' H' + c[split - 1].x;
      var turn = ' H' + (xR - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + xR + ' ' + (y1 + r) + ' V' + (yM - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + (xR - r) + ' ' + yM +
                 ' H' + (xL + r) + ' A' + r + ' ' + r + ' 0 0 0 ' + xL + ' ' + (yM + r) + ' V' + (y2 - r) + ' A' + r + ' ' + r + ' 0 0 0 ' + (xL + r) + ' ' + y2;
      var full = row1 + turn + ' H' + c[c.length - 1].x;
      bg.setAttribute('d', full);
      var cur = btns.findIndex(function (b) { return b.getAttribute('aria-expanded') === 'true'; });
      if (cur < 0) cur = 0;
      var prog = cur < split ? 'M' + c[0].x + ' ' + y1 + ' H' + c[cur].x : row1 + turn + ' H' + c[cur].x;
      var probe = d.createElementNS(NS, 'path'); probe.setAttribute('d', prog); svg.appendChild(probe);
      var len = probe.getTotalLength(); svg.removeChild(probe);
      var total = bg.getTotalLength();
      fg.setAttribute('d', full);
      fg.style.strokeDasharray = total + ' ' + total;
      fg.style.strokeDashoffset = (total - len).toFixed(1);
    }
    if ('ResizeObserver' in w) new ResizeObserver(function () { drawLine(); }).observe(road);
    w.addEventListener('resize', drawLine);
    btns.forEach(function (b) { b.addEventListener('click', function () { open(b); }); });
    var cur = btns.filter(function (b) { return b.getAttribute('aria-expanded') === 'true'; })[0] || btns[0];
    open(cur);
    var onWide = function () { if (wide.matches && !btns.some(function (b) { return b.getAttribute('aria-expanded') === 'true'; })) open(btns[0]); };
    if (wide.addEventListener) wide.addEventListener('change', onWide);
  }

  /* ---------- lead form ---------- */
  var form = d.getElementById('leadForm');
  if (!form) return;
  var errBox = d.getElementById('formError'), doneBox = d.getElementById('formDone'), failBox = d.getElementById('formFail');
  var submitBtn = form.querySelector('button[type="submit"]');
  var ENDPOINT = 'https://formsubmit.co/ajax/vossapov@gmail.com';

  function labelOf(input) { var s = input.closest('label'); return s ? s.textContent.replace(/\s+/g, ' ').trim() : input.value; }
  function collect() {
    var f = new FormData(form);
    var chosen = Array.prototype.filter.call(formTopicInputs, function (i) { return i.checked; }).map(labelOf);
    return {
      name: (f.get('name') || '').toString().trim(),
      org: (f.get('org') || '').toString().trim(),
      contact: (f.get('contact') || '').toString().trim(),
      message: (f.get('message') || '').toString().trim(),
      topics: chosen.join(', '),
      honey: (f.get('_honey') || '').toString()
    };
  }
  function summary(v) {
    var L = RT.lines, out = [RT.greeting, ''];
    if (v.topics) out.push(L.topics + ': ' + v.topics);
    out.push(L.name + ': ' + v.name);
    if (v.org) out.push(L.org + ': ' + v.org);
    out.push(L.contact + ': ' + v.contact);
    if (v.message) out.push(L.message + ': ' + v.message);
    return out.join('\n');
  }
  function fieldOf(name) { return form.querySelector('[name="' + name + '"]').closest('.field'); }
  function showError(msg, name) {
    errBox.textContent = msg; errBox.hidden = false;
    form.querySelectorAll('.field.is-invalid').forEach(function (f) { f.classList.remove('is-invalid'); });
    if (name) { var f = fieldOf(name); f.classList.add('is-invalid'); f.querySelector('input').focus(); }
  }
  function prepareFallback(v) {
    var text = summary(v);
    d.getElementById('failTg').href = 'https://t.me/vossapov?text=' + encodeURIComponent(text);
    d.getElementById('failMail').href = 'mailto:vossapov@gmail.com?subject=' + encodeURIComponent(RT.subject) + '&body=' + encodeURIComponent(text);
    var copy = d.getElementById('failCopy');
    copy.onclick = function () {
      var lab = copy.querySelector('span'), old = lab.textContent;
      var ok = function () { lab.textContent = RT.copied; setTimeout(function () { lab.textContent = old; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, function () {}); else ok();
    };
    failBox.hidden = false;
  }

  form.addEventListener('input', function (e) { var f = e.target.closest('.field'); if (f) f.classList.remove('is-invalid'); errBox.hidden = true; });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = collect();
    errBox.hidden = true; failBox.hidden = true;
    if (!v.name) return showError(RT.needName, 'name');
    if (v.contact.length < 3) return showError(RT.needContact, 'contact');
    if (v.honey) { doneBox.hidden = false; return; }
    var label = submitBtn.querySelector('span'), old = label.textContent;
    submitBtn.disabled = true; label.textContent = RT.sending;
    var ctrl = 'AbortController' in w ? new AbortController() : null;
    var to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        _subject: RT.subject + (v.org ? ' — ' + v.org : '') + (v.topics ? ' (' + v.topics + ')' : ''),
        _template: 'table',
        _honey: '',
        [RT.lines.name]: v.name, [RT.lines.org]: v.org || '—', [RT.lines.contact]: v.contact,
        [RT.lines.topics]: v.topics || '—', [RT.lines.message]: v.message || '—',
        [RT.lines.lang]: lang.toUpperCase()
      }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (j) {
        clearTimeout(to);
        if (j && (j.success === true || j.success === 'true')) { doneBox.hidden = false; doneBox.focus(); }
        else { prepareFallback(v); }
      })
      .catch(function () { clearTimeout(to); prepareFallback(v); })
      .then(function () { submitBtn.disabled = false; label.textContent = old; });
  });
})();
