/* la souris : une goutte d'encre qui s'étire, noire unie sur fond clair, blanche unie sur fond foncé */
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var style = document.createElement('style');
  style.textContent = 'html.encre,html.encre *{cursor:none!important}#encre{position:fixed;left:0;top:0;z-index:9999;pointer-events:none}';
  document.head.appendChild(style);
  var c = document.createElement('canvas'); c.id = 'encre'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
  var g = c.getContext('2d'), m = null, pts = [], teinte = '#141616', N = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 20;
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
    if (!m) { pts = []; for (var i = 0; i < N; i++) pts.push({ x: e.clientX, y: e.clientY }); document.documentElement.classList.add('encre'); }
    m = { x: e.clientX, y: e.clientY };
  });
  document.documentElement.addEventListener('mouseleave', function () { m = null; });
  var tour = 0;
  (function dessine() {
    g.clearRect(0, 0, innerWidth, innerHeight);
    if (m) {
      if (!(tour++ % 4)) choisir();
      g.fillStyle = g.strokeStyle = teinte; g.lineCap = 'round';
      var px = m.x, py = m.y;
      pts.forEach(function (p, i) {
        p.x += (px - p.x) * .45; p.y += (py - p.y) * .45;
        g.lineWidth = 18 * (1 - i / N) + 1; g.beginPath(); g.moveTo(px, py); g.lineTo(p.x, p.y); g.stroke(); px = p.x; py = p.y;
      });
      g.beginPath(); g.arc(m.x, m.y, 9, 0, 7); g.fill();
    }
    requestAnimationFrame(dessine);
  })();
})();
