/* TEST (non publié) : galerie des projets — tous visibles, posés sur une grille asymétrique, qui s'échangent de place — ?galerie=b, ordinateur seulement */
(function () {
  if (window.matchMedia('(max-width: 900px)').matches) return;
  var P = window.PROJETS || [], reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var page = document.querySelector('[data-id="mes-projets"]'), pj = page.querySelector('.pj'), fil = pj.querySelector('.pj__fil');
  var fiche = document.querySelector('.fiche'), boutons = [].slice.call(pj.querySelectorAll('.pj__c'));
  if (!P.length || !boutons.length) return;
  document.body.classList.add('gal-mode');
  /* la liste est un ticket en texte : on ne fabrique plus cette galerie, cachée, qui chargeait toutes les images */
  if (pj.hasAttribute('data-ticket')) { pj.classList.add('has-gal'); return; }

  var gal = document.createElement('div'); gal.className = 'gal';
  pj.classList.add('has-gal'); pj.appendChild(gal);

  var cartes = [], bases = [], W = 0, H = 0, ouvert = false, zoom = null, ratio = {}, minuterie = null, prise = null, apresGlisse = false;
  /* visuels choisis pour la galerie (la liste d'origine garde les siens) */
  var VISUEL = { 'megaera': 'media/portfolio/megaera-ecran-logo-card.webp', 'megaera-site': 'media/portfolio/megaera-logotype-pop.webp' };
  function vis(i) { return VISUEL[P[i].id] || P[i].src; }
  function grosVisuel(i) {
    var p = P[i], d = p.d;
    if (VISUEL[p.id]) return VISUEL[p.id];
    if (d.browser && d.mockup) return d.mockup;
    if (d.imgs && d.imgs[0] && !/full/.test(d.imgs[0]) && !p.hd) return d.imgs[0];
    return p.hd || p.src;
  }

  /* la grille : 8 colonnes × 4 rangées ; chaque emplacement = [colonne, rangée, largeur, hauteur] en cases. Volontairement irrégulier. */
  var GC = 8, GR = 4;
  var CASES = [
    [0, 0, 1, 1], [1, 0, 1, 2], [3, 0, 2, 1], [5, 0, 1, 1], [6, 0, 1, 1], [7, 0, 1, 2],
    [0, 1, 1, 1], [3, 1, 1, 1], [4, 1, 2, 1],
    [0, 2, 2, 1], [2, 2, 1, 2], [4, 2, 1, 1], [5, 2, 1, 1], [6, 2, 2, 1],
    [0, 3, 1, 1], [3, 3, 1, 1], [4, 3, 2, 1], [6, 3, 1, 1], [7, 3, 1, 1]
  ];

  function esc(t) { return String(t || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function nom(p) { return p.d.title.split(' - ')[0]; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* les projets du filtre choisi, chacun une seule fois */
  /* l'ordre des projets est tiré au hasard à chaque visite (et à chaque changement de rubrique) */
  var ordre = [];
  function melanger() { ordre = P.map(function (_, i) { return i; }); for (var k = ordre.length - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)), t = ordre[k]; ordre[k] = ordre[r]; ordre[r] = t; } }
  melanger();
  function pool() {
    var b = fil.querySelector('[aria-pressed="true"]'), g = b ? b.dataset.g : 'all', out = [];
    ordre.forEach(function (i) { if (g === 'all' || P[i].g === g) out.push(i); });
    return out;
  }
  /* proportions réelles de chaque visuel, pour que le cadre épouse l'image */
  var pretes = Promise.all(P.map(function (p, i) {
    return new Promise(function (ok) {
      var im = new Image(); im.onload = function () { ratio[i] = im.naturalWidth / im.naturalHeight; ok(); }; im.onerror = function () { ratio[i] = 1; ok(); }; im.src = vis(i);
    });
  }));

  function creer() {
    gal.style.height = ''; gal.style.flex = '';
    W = gal.clientWidth; H = gal.clientHeight; if (!W || !H) return;
    clearInterval(minuterie);
    gal.textContent = ''; cartes = []; bases = [];
    var ids = pool(), n = ids.length, rows = n <= 6 ? 1 : n <= 12 ? 2 : 3, cols = Math.ceil(n / rows);
    var cw = W / cols, ch = Math.min(H / rows, 260), y0 = (H - ch * rows) / 2;
    /* grille régulière et symétrique : une case par projet, la dernière rangée centrée */
    for (var k = 0; k < n; k++) {
      var rg = Math.floor(k / cols), manque = rg === rows - 1 ? cols - (n - (rows - 1) * cols) : 0;
      bases.push({ cx: (k % cols + .5 + manque / 2) * cw, cy: y0 + (rg + .5) * ch, bw: Math.min(cw * .55, 140), bh: Math.max(40, ch - 70) });
    }
    /* les cadres allongés vont dans les emplacements allongés, les larges dans les larges */
    var ordreB = bases.map(function (_, k) { return k; }), ordreC = ids.slice();
    ordreC.forEach(function (i, rang) {
      var c = document.createElement('button'); c.type = 'button'; c.className = 'gal__c' + (P[i].d.soon ? ' is-soon' : ''); c.dataset.i = i;
      c.setAttribute('aria-label', 'Ouvrir ' + P[i].d.title + ' — ' + P[i].d.type);
      c.innerHTML = '<span class="gal__im"><img src="' + esc(vis(i)) + '" alt="" draggable="false"></span><span class="gal__t"><b>(' + pad(i + 1) + ') ' + esc(nom(P[i])) + (P[i].d.soon ? ' (en cours)' : '') + '</b><em>' + esc(P[i].d.type) + '</em></span>';
      c._r = ratio[i] || 1; c._k = ordreB[rang];
      cartes.push(c); gal.appendChild(c);
    });
    cartes.forEach(function (c) { pose(c, true); });
    if (!reduce && n > 3) minuterie = setInterval(echanger, 6500);
  }

  /* une carte se centre dans sa case, à la taille que permet la case */
  function pose(c, sans) {
    var b = bases[c._k], w = Math.min(b.bw, b.bh * c._r), h = w / c._r;
    c._w = w; c._h = h; c._x = Math.round(b.cx - w / 2); c._y = Math.round(b.cy - h / 2);
    c.style.transition = sans ? 'none' : '';
    c.style.width = Math.round(w) + 'px'; c.querySelector('.gal__im').style.height = Math.round(h) + 'px';
    c.style.transform = 'translate(' + c._x + 'px,' + c._y + 'px)';
    if (sans) { c.offsetWidth; c.style.transition = ''; }
  }

  /* de temps en temps, deux projets échangent leur place en glissant */
  function echanger() {
    if (ouvert || document.hidden || !page.classList.contains('is-on') || !fiche.hidden || cartes.length < 2 || prise) return;
    var a = cartes[Math.floor(Math.random() * cartes.length)], b;
    do { b = cartes[Math.floor(Math.random() * cartes.length)]; } while (b === a);
    permuter(a, b);
  }
  function permuter(a, b) {
    var k = a._k; a._k = b._k; b._k = k;
    a.style.zIndex = b.style.zIndex = 3;
    pose(a); pose(b);
    setTimeout(function () { a.style.zIndex = b.style.zIndex = ''; }, 1000);
  }

  /* on peut déplacer un projet : posé sur un autre, ils échangent leur place (la grille est toujours respectée) */
  gal.addEventListener('pointerdown', function (e) {
    var c = e.target.closest('.gal__c'); if (!c || ouvert || e.button > 0) return;
    prise = { c: c, x0: e.clientX, y0: e.clientY, ox: c._x, oy: c._y, on: false };
    try { c.setPointerCapture(e.pointerId); } catch (_) {}
  });
  gal.addEventListener('pointermove', function (e) {
    if (!prise) return;
    var dx = e.clientX - prise.x0, dy = e.clientY - prise.y0, c = prise.c;
    if (!prise.on) {
      if (Math.hypot(dx, dy) < 6) return;
      prise.on = true; c.classList.add('is-drag'); c.style.transition = 'none'; c.style.zIndex = 5;
    }
    c.style.transform = 'translate(' + (prise.ox + dx) + 'px,' + (prise.oy + dy) + 'px) scale(1.06)';
  });
  function lacher(e) {
    if (!prise) return; var c = prise.c, p = prise; prise = null;
    if (!p.on) return;
    c.classList.remove('is-drag'); c.style.transition = '';
    apresGlisse = true; setTimeout(function () { apresGlisse = false; }, 0);
    /* l'emplacement le plus proche du point où la carte a été lâchée */
    var gr = gal.getBoundingClientRect(), cx = e.clientX - gr.left, cy = e.clientY - gr.top, best = c._k, dmin = Infinity;
    bases.forEach(function (b, k) {
      var d = Math.hypot(cx - b.cx, cy - b.cy);
      if (d < dmin) { dmin = d; best = k; }
    });
    var autre = cartes.filter(function (o) { return o !== c && o._k === best; })[0];
    if (best !== c._k && autre) permuter(c, autre); else pose(c);
    c.style.zIndex = 3; setTimeout(function () { c.style.zIndex = ''; }, 1000);
  }
  gal.addEventListener('pointerup', lacher); gal.addEventListener('pointercancel', lacher);

  /* le clic : les autres s'écartent, le projet va au centre, puis zoome sur toute la page, puis la page du projet s'ouvre */
  gal.addEventListener('click', function (e) {
    var c = e.target.closest('.gal__c'); if (!c || ouvert || apresGlisse || c.classList.contains('is-soon')) return;
    ouvert = true; clearInterval(minuterie); gal.classList.add('is-ouvert');
    var gr = gal.getBoundingClientRect(), cr = c.getBoundingClientRect();
    var mx = cr.left + cr.width / 2, my = cr.top + cr.height / 2, D = Math.max(innerWidth, innerHeight) * .8;
    cartes.forEach(function (o) {
      if (o === c) return;
      var r = o.getBoundingClientRect(), ox = r.left + r.width / 2 - mx, oy = r.top + r.height / 2 - my, l = Math.hypot(ox, oy) || 1;
      o.style.transform = 'translate(' + (o._x + ox / l * D) + 'px,' + (o._y + oy / l * D) + 'px) scale(.85)';
    });
    var tx = innerWidth / 2 - gr.left - c._w / 2, ty = innerHeight / 2 - gr.top - c._h / 2;
    c.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(1.5)';
    c.classList.add('is-centre');
    var i = +c.dataset.i;
    /* les autres s'écartent, le projet choisi se place au centre, puis la page projet s'ouvre (pas de zoom plein écran) */
    setTimeout(function () { boutons[i].click(); }, reduce ? 0 : 750);
  });

  /* à la fermeture de la page projet, le zoom se dissipe et les projets reviennent à leur place */
  new MutationObserver(function () {
    if (!ouvert || (!fiche.hidden && !fiche.classList.contains('is-closing'))) return;
    /* retour direct à la page projets : plus de visuel qui s'attarde, tout est remis en place d'un coup */
    if (zoom) { zoom.remove(); zoom = null; }
    ouvert = false; gal.classList.remove('is-ouvert');
    cartes.forEach(function (c) { c.style.transition = 'none'; c.classList.remove('is-centre'); pose(c); });
    void gal.offsetWidth;
    cartes.forEach(function (c) { c.style.transition = ''; });
    if (!reduce) minuterie = setInterval(echanger, 6500);
  }).observe(fiche, { attributes: true, attributeFilter: ['hidden', 'class'] });

  fil.addEventListener('click', function () { melanger(); setTimeout(function () { if (!ouvert) creer(); }, 0); });
  var t; function relancer() { clearTimeout(t); t = setTimeout(function () { if (!ouvert) creer(); }, 150); }
  window.addEventListener('resize', relancer);
  if (window.ResizeObserver) new ResizeObserver(relancer).observe(gal);
  pretes.then(creer);
})();
