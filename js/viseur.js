/* la souris : un viseur, un point et quatre angles qui viennent cadrer les liens ; noir sur fond clair, blanc sur fond foncé */
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var style = document.createElement('style');
  style.textContent = 'html.viseur,html.viseur *{cursor:none!important}#viseur{position:fixed;left:0;top:0;z-index:9999;pointer-events:none}';
  document.head.appendChild(style);
  var c = document.createElement('canvas'); c.id = 'viseur'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
  var g = c.getContext('2d'), m = null, boite = null, teinte = '#141616', doux = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  function taille() { var d = window.devicePixelRatio || 1; c.width = innerWidth * d; c.height = innerHeight * d; c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px'; g.setTransform(d, 0, 0, d, 0, 0); }
  addEventListener('resize', taille); taille();
  /* la couleur suit le premier fond plein sous le pointeur */
  function choisir() {
    var pile = document.elementsFromPoint(m.x, m.y);
    for (var i = 0; i < pile.length; i++) {
      var v = getComputedStyle(pile[i]).backgroundColor.match(/[\d.]+/g);
      if (v && (v.length < 4 || +v[3] > .6)) { teinte = .299 * v[0] + .587 * v[1] + .114 * v[2] > 128 ? '#141616' : '#ffffff'; return; }
    }
    teinte = '#141616';
  }
  addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    if (!m) { boite = null; document.documentElement.classList.add('viseur'); }
    m = { x: e.clientX, y: e.clientY };
  });
  document.documentElement.addEventListener('mouseleave', function () { m = null; });
  var tour = 0;
  (function dessine() {
    g.clearRect(0, 0, innerWidth, innerHeight);
    if (m) {
      if (!(tour++ % 4)) choisir();
      var el = document.elementFromPoint(m.x, m.y), lien = el && el.closest('a[href], button'), r = lien && lien.getBoundingClientRect();
      if (r && (r.width > innerWidth * .97 || r.height > innerHeight * .5)) r = null;   /* trop grand pour être cadré */
      var v = r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width + 16, h: r.height + 10 } : { x: m.x, y: m.y, w: 24, h: 24 };
      if (!boite || !doux) boite = v; else ['x', 'y', 'w', 'h'].forEach(function (k) { boite[k] += (v[k] - boite[k]) * .28; });
      var L = 8, gx = boite.x - boite.w / 2, dx = boite.x + boite.w / 2, hy = boite.y - boite.h / 2, by = boite.y + boite.h / 2;
      /* le cadre reste entier, même contre un bord de l'écran */
      gx = Math.max(1, gx); dx = Math.min(innerWidth - 1, dx); hy = Math.max(1, hy); by = Math.min(innerHeight - 1, by);
      g.fillStyle = g.strokeStyle = teinte; g.lineWidth = 1.5; g.beginPath();
      [[gx, hy, 1, 1], [dx, hy, -1, 1], [gx, by, 1, -1], [dx, by, -1, -1]].forEach(function (p) { g.moveTo(p[0] + L * p[2], p[1]); g.lineTo(p[0], p[1]); g.lineTo(p[0], p[1] + L * p[3]); });
      g.stroke(); g.beginPath(); g.arc(m.x, m.y, 2.5, 0, 7); g.fill();
    }
    requestAnimationFrame(dessine);
  })();
})();
