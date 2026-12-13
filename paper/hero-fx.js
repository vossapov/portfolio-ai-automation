/* Prototype: hero art reacts to the pointer (depth tilt + warm light under the cursor) and to scroll (slower
   parallax, slight zoom, veil deepens). rAF-throttled, transform/opacity only, off for reduced motion. */
(function () {
  var hero = document.querySelector('.hero--sheet'), art = hero && hero.querySelector('.hero-sheet-art');
  if (!art || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var tx = 0, ty = 0, cx = 0, cy = 0, lx = 50, ly = 50, sy = 0, raf = 0;
  art.classList.add('fx');
  function frame() {
    raf = 0;
    cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
    var h = hero.offsetHeight || 1, p = Math.min(Math.max(sy / h, 0), 1);
    hero.style.setProperty('--mx', cx.toFixed(4));
    hero.style.setProperty('--my', cy.toFixed(4));
    hero.style.setProperty('--lx', lx + '%');
    hero.style.setProperty('--ly', ly + '%');
    hero.style.setProperty('--sp', p.toFixed(4));
    if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  if (fine) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5;
      var a = art.getBoundingClientRect();
      lx = ((e.clientX - a.left) / a.width * 100).toFixed(1); ly = ((e.clientY - a.top) / a.height * 100).toFixed(1);
      art.classList.add('lit'); kick();
    });
    hero.addEventListener('pointerleave', function () { tx = ty = 0; art.classList.remove('lit'); kick(); });
  }
  addEventListener('scroll', function () { sy = scrollY; kick(); }, { passive: true });
  sy = scrollY; kick();
})();
