/* la souris : un petit rond plein, à peine plus grand sur les liens ; noir sur fond clair, blanc sur fond foncé */
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var style = document.createElement('style');
  style.textContent = 'html.viseur,html.viseur *{cursor:none!important}' +
    '#viseur{position:fixed;left:0;top:0;z-index:9999;pointer-events:none;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;display:none;transition:scale .15s}' +
    '#viseur.lien{scale:1.7}';
  document.head.appendChild(style);
  var c = document.createElement('div'); c.id = 'viseur'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
  var m = null;
  /* la couleur suit le premier fond plein sous le pointeur */
  function teinte() {
    var pile = document.elementsFromPoint(m.x, m.y);
    for (var i = 0; i < pile.length; i++) {
      var v = getComputedStyle(pile[i]).backgroundColor.match(/[\d.]+/g);
      if (v && (v.length < 4 || +v[3] > .6)) return .299 * v[0] + .587 * v[1] + .114 * v[2] > 128 ? '#141616' : '#ffffff';
    }
    return '#141616';
  }
  function maj() {
    if (!m) return;
    var el = document.elementFromPoint(m.x, m.y);
    c.style.background = teinte();
    c.classList.toggle('lien', !!(el && el.closest('a[href], button')));
  }
  addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    m = { x: e.clientX, y: e.clientY };
    document.documentElement.classList.add('viseur');
    c.style.display = 'block'; c.style.translate = m.x + 'px ' + m.y + 'px';
    maj();
  });
  document.documentElement.addEventListener('mouseleave', function () { m = null; c.style.display = 'none'; });
  /* la page peut changer sous un pointeur immobile (défilement, menu) */
  setInterval(maj, 200);
})();
