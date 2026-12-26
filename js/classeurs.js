/* Page Projets : classeurs verticaux (liste) et projet ouvert en deux volets.
   Ce fichier ne touche que la page « Projets » : il habille la liste et la fiche existantes (main.js)
   sans les remplacer, donc vidéos, mockups de sites et feuilletage des books restent ceux du site. */
(function () {
  var page = document.querySelector('[data-id="mes-projets"]'), pj = page && page.querySelector('.pj'), fiche = document.querySelector('.fiche');
  var P = window.PROJETS || [], boutons = pj ? [].slice.call(pj.querySelectorAll('.pj__c')) : [];
  if (!pj || !fiche || !P.length || !boutons.length) return;
  var DIR = 'media/classeurs/';
  /* id, rubrique, nom, couleur du carton, couleur du texte, cadrage de l'image, papier, image, -, texte clair */
  var L = [
    ['megaera','id','Compagnie Megaera','#F9F8FF','#F34646','43% 50%','grain-0.jpg','megaera-main-2.jpg','',0],
    ['obscura','ux','Obscura','#DEDAD0','#1F1B1D','50% 40%','grain-0.jpg','obscura.jpg','',0],
    ['camille-book','print','Book photographie · Camille','#CDBEA5','#1F1B1D','50% 50%','grain-3.jpg','camille-book.jpg','',0],
    ['lueur-mockup','id','Lueur','#D9D395','#1F1B1D','55% 50%','grain-1.jpg','lueur-mockup.jpg','',0],
    ['poster05','print','Festival','#BE8156','#1F1B1D','38% 50%','grain-2.jpg','poster05.jpg','',0],
    ['mira','print','Mira Magazine','#B23218','#F6F2EE','55% 50%','grain-0.jpg','mira.jpg','',1],
    ['site-lumina','ux','Lumina','#8C2814','#F6F2EE','55% 50%','grain-3.jpg','site-lumina.jpg','',1],
    ['ostal-book','print','Book design mobilier · Atelier Ostal','#9C7A5C','#F6F2EE','62% 50%','grain-4.jpg','ostal-book.jpg','',1],
    ['reborn-mockup','id','Reborn','#A8917C','#1F1B1D','50% 45%','grain-0.jpg','reborn-main-2.jpg','',0],
    ['site-deco','ux','Alma · Décoration d’intérieur','#B5AB9A','#1F1B1D','55% 50%','grain-1.jpg','site-deco.jpg','',0],
    ['breath-2','print','Breath','#BDBFAA','#1F1B1D','52% 50%','grain-3.jpg','breath-2.jpg','',0],
    ['louis-book','print','Book gastronomique · Louis','#8D8F6C','#1F1B1D','30% 50%','grain-0.jpg','louis-book.jpg','',0],
    ['affiche-2','print','Game Over','#8FA090','#1F1B1D','50% 50%','grain-2.jpg','affiche-2.jpg','',0],
    ['affiche-3','print','Oxytocine','#647F89','#F6F2EE','62% 50%','grain-4.jpg','affiche-3.jpg','',1],
    ['cobra','print','Armanoïde','#606B83','#F6F2EE','50% 50%','grain-0.jpg','cobra.jpg','',1],
    ['megaera-site','ux','Compagnie Megaera · Site web','#77716C','#F6F2EE','50% 50%','grain-1.jpg','megaera-site-zip.jpg','',1],
    ['noir','print','Noir Expo','#4A4743','#F6F2EE','50% 50%','grain-3.jpg','noir.jpg','',1],
    ['drop-3d','id','Drop','#3B3B3E','#F6F2EE','50% 50%','grain-0.jpg','drop-main-2.jpg','',1]
  ];
  /* projets retirés pour le moment (ils restent dans projets.js) */
  var MASQUES = ['lueur-mockup', 'mira']; L = L.filter(function (r) { return MASQUES.indexOf(r[0]) < 0; });
  var idx = {}; P.forEach(function (p, i) { idx[p.id] = i; });
  L = L.filter(function (r) { return idx[r[0]] !== undefined; });
  var tel = matchMedia('(max-width:800px)'), M = tel.matches;
  var O = M ? 28 : 34, COUV = M ? 74 : 178, DEC = 24;
  document.body.classList.add('cl-on'); pj.classList.add('has-cl');

  var root = document.createElement('div'); root.className = 'cl';
  root.innerHTML = '<div class="cl-fil" role="group" aria-label="Filtrer les projets"></div><div class="cl-main"><div class="pile"></div></div>';
  pj.appendChild(root);
  var main = root.querySelector('.cl-main'), pile = root.querySelector('.pile'), fil = root.querySelector('.cl-fil');
  var vrai = pj.querySelector('.pj__fil'), filtre = 'all';

  function feuille(z, c, t, papier, html) {
    var f = document.createElement('div'); f.className = 'feuille'; f.style.zIndex = z;
    f.style.setProperty('--c', c); f.style.setProperty('--t', t); f.style.setProperty('--o', O + 'px'); f.style.setProperty('--p', 'url("' + new URL(DIR + papier, document.baseURI).href + '")');
    f.innerHTML = '<div class="carton">' + html + '</div>'; pile.appendChild(f); return f;
  }
  var couv = feuille(100, '#C82B0A', '#4A0E02', 'grain-0.jpg', '<div class="titre">Portfolio</div><div class="plume">Projets</div><div class="sous encre">Identité visuelle · Web design<br>Print et édition</div><div class="ref encre">ORAE_2026 //</div><div class="languette"><span class="encre">2025-2026</span></div>');
  couv.classList.add('couverture');
  function num(i) { return String(i + 1).padStart(2, '0'); }
  var F = L.map(function (r, i) {
    var soon = P[idx[r[0]]].d.soon;
    var f = feuille(L.length - i, r[3], r[4], r[6], '<div class="fenetre"><img data-src="' + DIR + r[7] + '" alt="" style="object-position:' + r[5] + '"></div><div class="languette"><span class="encre">' + (soon ? 'PROJET EN COURS' : 'Projet_' + num(i) + ' // ' + r[2]) + '</span></div>');
    f.style.setProperty('--dy', -((i * 197) % 900) + 'px');
    if (r[9]) f.classList.add('clair'); if (soon) f.classList.add('is-soon');
    var c = f.querySelector('.carton'); c.setAttribute('role', 'button'); c.tabIndex = soon ? -1 : 0; c.setAttribute('aria-label', r[2]);
    c.onmouseenter = function () { if (soon) return; f.classList.add('tiree'); if (f === F.filter(function (g) { return !g.hidden; }).pop()) f.style.transform = 'translateX(-10px)'; };
    c.onmouseleave = function () { f.classList.remove('tiree'); f.style.transform = ''; };
    c.onclick = function () { if (!soon) ouvrir(i, f); };
    c.onkeydown = function (e) { if ((e.key === 'Enter' || e.key === ' ') && !soon) { e.preventDefault(); ouvrir(i, f); } };
    return f;
  });

  /* rubriques : elles pilotent les boutons d'origine (le reste du site, comme les liens des services, continue de fonctionner) */
  var CATS = [['all', 'Tout'], ['ux', 'Web design'], ['print', 'Print et édition'], ['id', 'Identité visuelle']];
  function compte(g) { var n = L.filter(function (r) { return g === 'all' || r[1] === g; }).length; return (n < 10 ? '0' : '') + n; }
  CATS.forEach(function (c) {
    var x = document.createElement('button'); x.type = 'button'; x.dataset.g = c[0]; x.innerHTML = c[1] + '<sup>' + compte(c[0]) + '</sup>'; x.setAttribute('aria-pressed', c[0] === 'all');
    x.onclick = function () { var v = vrai.querySelector('[data-g="' + c[0] + '"]'); if (v) v.click(); poser(c[0]); };
    fil.appendChild(x); fil.appendChild(document.createTextNode(' '));
  });
  /* rubrique « Identité visuelle » : les cartes montrent le logo plutôt que la photo */
  var LOGO = { 'megaera': 'logo-megaera-2.jpg', 'lueur-mockup': 'logo-lueur.jpg', 'reborn-mockup': 'logo-reborn-2.jpg', 'drop-3d': 'logo-drop-2.jpg' };
  function visuels(g) {
    L.forEach(function (r, i) { var im = F[i].querySelector('.fenetre img'), lg = g === 'id' && LOGO[r[0]]; im.src = DIR + (lg || r[7]); im.style.objectPosition = lg ? '50% 50%' : r[5]; });
  }
  /* images de la page Projets : chargées après l’accueil, ou tout de suite si l’on ouvre les projets */
  var garni = false;
  function garnir() {
    if (garni) return; garni = true;
    F.forEach(function (f) { var im = f.querySelector('.fenetre img'); if (!im.getAttribute('src')) im.src = im.dataset.src; });
    Object.keys(LOGO).forEach(function (k) { new Image().src = DIR + LOGO[k]; });
  }
  function siProjets() { if (/is-on|is-moving/.test(page.className)) garnir(); }
  new MutationObserver(siProjets).observe(page, { attributes: true, attributeFilter: ['class'] }); siProjets();
  window.addEventListener('load', function () { setTimeout(garnir, 2500); });
  function poser(g) { if (g === filtre) return; filtre = g; visuels(g); [].forEach.call(fil.querySelectorAll('button'), function (y) { y.setAttribute('aria-pressed', y.dataset.g === g); }); placer(); }
  new MutationObserver(function () { var b = vrai.querySelector('[aria-pressed="true"]'); if (b) poser(b.dataset.g); }).observe(vrai, { attributes: true, attributeFilter: ['aria-pressed'], subtree: true });

  /* découpe d'une feuille : bord droit en x, onglet de hauteur h à partir de y */
  function decoupe(f, x, y, h) {
    var H = f.offsetHeight, c = f.querySelector('.carton'), l = f.querySelector('.languette');
    f.style.width = (x + O) + 'px'; l.style.top = y + 'px'; l.style.height = h + 'px';
    c.style.clipPath = "path('M 0 0 H " + (x - 6) + ' Q ' + x + ' 0 ' + x + ' 6 V ' + y + ' C ' + x + ' ' + (y + 10) + ' ' + (x + O) + ' ' + (y + 8) + ' ' + (x + O) + ' ' + (y + 20) + ' V ' + (y + h - 20) + ' C ' + (x + O) + ' ' + (y + h - 8) + ' ' + x + ' ' + (y + h - 10) + ' ' + x + ' ' + (y + h) + ' V ' + H + " H 0 Z')";
  }
  var COUVS = { all: ['Portfolio', 'Identité visuelle · Web design<br>Print et édition', '#C82B0A', '#4A0E02'], ux: ['UX/UI Design', 'Web design', '#C82B0A', '#4A0E02'], print: ['Édition & Print', 'Print et édition', '#C82B0A', '#4A0E02'], id: ['Logo & Identité', 'Identité visuelle', '#C82B0A', '#4A0E02'] };
  function placer() {
    if (!main.clientWidth) return;
    M = tel.matches; O = M ? 28 : 34; COUV = M ? 74 : 178;
    F.forEach(function (f, i) { f.hidden = !(filtre === 'all' || L[i][1] === filtre); f.style.setProperty('--o', O + 'px'); }); couv.style.setProperty('--o', O + 'px');
    var vus = F.filter(function (f) { return !f.hidden; }), n = vus.length, W = main.clientWidth, H = main.clientHeight;
    /* le dernier classeur reste discret : l'image est très zoomée sur un détail */
    var ZO = { 'megaera-site': '50% 35%', 'drop-3d': '50% 32%', 'noir': '50% 50%' };
    F.forEach(function (f) { f.classList.remove('est-dern'); });
    if (vus.length) { var dd = vus[vus.length - 1]; dd.classList.add('est-dern'); dd.style.setProperty('--zo', ZO[L[F.indexOf(dd)][0]] || '50% 50%'); }
    var cv = COUVS[filtre], t = couv.querySelector('.titre'), s = couv.querySelector('.sous'), pl = couv.querySelector('.plume');
    couv.style.setProperty('--c', cv[2]); couv.style.setProperty('--t', cv[3]); t.textContent = cv[0];
    if (M) {
      pile.style.width = ''; pile.style.height = '';
      var T = 22;
      var forme = function (f, x, w) { var HH = f.offsetHeight, l = f.querySelector('.languette'); l.style.left = x + 'px'; l.style.width = w + 'px'; f.querySelector('.carton').style.clipPath = "path('M 0 " + (T + 6) + ' Q 0 ' + T + ' 6 ' + T + ' H ' + x + ' C ' + (x + 9) + ' ' + T + ' ' + (x + 7) + ' 0 ' + (x + 18) + ' 0 H ' + (x + w - 18) + ' C ' + (x + w - 7) + ' 0 ' + (x + w - 9) + ' ' + T + ' ' + (x + w) + ' ' + T + ' H ' + (W - 6) + ' Q ' + W + ' ' + T + ' ' + W + ' ' + (T + 6) + ' V ' + HH + " H 0 Z')"; };
      /* le dernier classeur s'étire jusqu'en bas de l'écran, même quand il y en a peu */
      F.forEach(function (f) { f.style.height = ''; }); couv.style.height = '';
      var dern = vus[vus.length - 1]; if (dern) dern.style.height = Math.max(132, main.clientHeight - dern.offsetTop) + 'px';
      vus.forEach(function (f, i) { f.style.zIndex = i + 2; f.style.width = ''; var w = Math.ceil(f.querySelector('.languette span').offsetWidth) + 44; forme(f, 6 + [0, .5, 1][i % 3] * (W - w - 12), w); });
      couv.style.zIndex = 1; couv.style.width = ''; forme(couv, W - 132, 118);
      t.style.fontSize = '100px'; t.style.fontSize = Math.min(76, 100 * (W - 32) / t.offsetWidth) + 'px';
      /* « Projets » : même taille et même place sur toutes les couvertures */
      pl.style.fontSize = '62px'; pl.style.left = Math.max(0, W - pl.offsetWidth - 4) + 'px'; pl.style.top = '52px';
      return;
    }
    couv.style.zIndex = 100;
    var base = Math.max(36, (W - COUV - O) / n);   /* tous les classeurs tiennent dans la largeur, même sur petit écran */
    pile.style.width = (COUV + base * n + O) + 'px';
    var h = Math.ceil(Math.max.apply(null, F.map(function (f) { return f.querySelector('.languette span').offsetWidth || 0; }))) + 40;
    vus.forEach(function (f, i) {
      var x = DEC + COUV + base * (i + 1), y = 22 + (i % 3) * Math.max(0, Math.min(62, (H - h - 130) / 2));
      decoupe(f, x, y, h); f.querySelector('.fenetre').style.width = (base - 16) + 'px';
    });
    decoupe(couv, DEC + COUV, 34, 150);
    s.innerHTML = filtre === 'all' ? cv[1] : cv[1] + '<br>' + (n < 10 ? '0' : '') + n + ' projets';
    var r = couv.querySelector('.ref');
    t.style.fontSize = '100px'; var taille = Math.min(132, 100 * (H - 130) / t.offsetWidth); t.style.fontSize = taille + 'px';
    t.style.left = (DEC + COUV - O + 4 - t.offsetHeight) + 'px';
    var Lg = t.offsetWidth; pl.style.fontSize = '100px'; pl.style.fontSize = Math.min(100 * Lg * .56 / pl.offsetWidth, 240) + 'px';
    var cx = parseFloat(t.style.left) + t.offsetHeight / 2, cy = 22 + Lg * .73;
    pl.style.left = (cx - pl.offsetWidth / 2) + 'px'; pl.style.top = (cy - pl.offsetHeight / 2) + 'px';
    s.style.left = (DEC + 14) + 'px'; s.style.top = '24px'; r.style.left = (DEC + 18) + 'px';
  }
  var raf = 0; function replacer() { cancelAnimationFrame(raf); raf = requestAnimationFrame(placer); }
  addEventListener('resize', replacer); tel.addEventListener && tel.addEventListener('change', replacer);
  document.fonts.ready.then(placer);
  new ResizeObserver(replacer).observe(main);
  document.addEventListener('langue', function () { setTimeout(placer, 30); });

  /* ---------- projet ouvert ---------- */
  var courant = -1, sens = 0;
  function visibles() { return L.map(function (r, k) { return k; }).filter(function (k) { return (filtre === 'all' || L[k][1] === filtre) && !P[idx[L[k][0]]].d.soon; }); }
  function ouvrir(k) { var b = boutons[idx[L[k][0]]]; if (!b) return; courant = k; b.click(); }
  /* la fiche d'origine se construit (main.js) ; on la range ensuite dans le classeur sombre et le volet blanc */
  pj.querySelector('.pj__row').addEventListener('click', function (e) {
    if (courant < 0 || !e.target.closest('.pj__c')) return;
    habiller();
  });
  function habiller() {
    var k = courant, r = L[k], corps = fiche.querySelector('.fiche__body'); if (!corps || fiche.classList.contains('is-legal')) return;
    var intro = corps.querySelector('.fiche__intro'), ed = corps.querySelector('.ed'); if (!ed) return;
    var ev = ed.querySelector('.ed__v');
    fiche.classList.add('cl-vue'); document.body.classList.add('cl-open'); fiche.style.setProperty('--o', O + 'px');
    var dos = document.createElement('div'); dos.className = 'dos clair'; dos.style.setProperty('--o', O + 'px'); dos.style.setProperty('--p', 'url("' + new URL(DIR + 'grain-0.jpg', document.baseURI).href + '")');
    dos.innerHTML = '<div class="carton"><div class="planche"></div><div class="languette"><span class="encre"></span></div></div>';
    var planche = dos.querySelector('.planche'); dos.querySelector('.languette span').textContent = 'Projet_' + num(k) + ' // ' + r[2];
    var lgt = dos.querySelector('.languette'); lgt.insertAdjacentHTML('afterbegin', '<svg class="cl-fl" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>');
    if (intro) planche.appendChild(intro); if (ev) planche.appendChild(ev);
    /* books : toutes les pages d'un coup, en petit, sous le livre qui tourne seul ; clic ou survol = agrandi */
    var dP = P[idx[r[0]]].d, pages = (dP.flip && dP.flip.pages) || dP.book || [], land = !!dP.book;
    if (pages.length > 1 && r[0] !== 'ostal-book' && planche.querySelector('.livre')) {   /* Ostal : l'animation du livre suffit, pas de vignettes dessous */
      var cp = document.createElement('div'); cp.className = 'cl-pages ' + (land ? 'cl-pages--land' : 'cl-pages--port'); cp.setAttribute('aria-label', 'Pages du book');
      var pi = document.createElement('div'); pi.className = 'cl-pages__grille';
      /* lignes équilibrées : jamais une ou deux pages seules à la fin */
      var nP = pages.length, maxC = land ? (M ? 4 : 6) : (M ? 6 : 10), nl = Math.ceil(nP / maxC), bs = Math.floor(nP / nl), ex = nP % nl, qq = 0, nc = bs + (ex ? 1 : 0);
      pi.style.setProperty('--nc', nc);
      for (var ln = 0; ln < nl; ln++) {
        var rw = document.createElement('div'); rw.className = 'cl-pages__ligne';
        for (var m2 = bs + (ln < ex ? 1 : 0); m2 > 0; m2--, qq++) { var im = document.createElement('img'); im.src = pages[qq]; im.alt = dP.title + ', page ' + (qq + 1); im.loading = 'lazy'; im.decoding = 'async'; im.draggable = false; rw.appendChild(im); }
        pi.appendChild(rw);
      }
      cp.appendChild(pi); planche.appendChild(cp);
      var zm = document.createElement('div'); zm.className = 'cl-zoom'; var zi = document.createElement('img'); zm.appendChild(zi); planche.appendChild(zm);
      var survol = matchMedia('(hover:hover)').matches;
      if (survol) {
        pi.addEventListener('pointerover', function (e) { if (e.target.tagName !== 'IMG') return; zi.src = e.target.currentSrc || e.target.src; zm.classList.add('on'); });
        pi.addEventListener('pointerout', function (e) { if (e.target.tagName === 'IMG') zm.classList.remove('on'); });
      } else {
        pi.addEventListener('click', function (e) { if (e.target.tagName !== 'IMG') return; zi.src = e.target.currentSrc || e.target.src; zm.classList.add('on'); });
        zm.addEventListener('click', function () { zm.classList.remove('on'); });
      }
    }
    /* livre à feuilleter (Camille) : il tourne seul jusqu'à ce qu'on y touche */
    var bkN = planche.querySelector('#bkNext');
    if (bkN && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      var tb = 0, arret = function () { clearInterval(tb); };
      tb = setInterval(function () { if (!bkN.isConnected || fiche.hidden) return arret(); bkN.click(); }, 2400);
      ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) { planche.querySelector('.livre').addEventListener(ev, arret, { passive: true, once: true }); });
      new MutationObserver(function () { if (fiche.hidden) arret(); }).observe(fiche, { attributes: true, attributeFilter: ['hidden'] });
    }
    /* mobile : la maquette ordinateur seule ; un petit lien sans contour bascule vers la version mobile */
    var duoE = M && planche.querySelector('.duo'), winE = duoE && duoE.querySelector('.duo__win'), telE = duoE && duoE.querySelector('.duo__phone');
    if (winE && telE) {
      var bq = document.createElement('button'); bq.type = 'button'; bq.className = 'cl-bascule';
      var fl = '<svg viewBox="0 0 32 20" aria-hidden="true"><path d="M4 10h22M19 4l7 6-7 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      var maj = function () { var tel = duoE.classList.contains('duo--tel'); bq.innerHTML = tel ? fl.replace('M4 10h22M19 4l7 6-7 6', 'M28 10H6M13 4l-7 6 7 6') + '<span>Version ordinateur</span>' : '<span>Version mobile</span>' + fl; };
      maj(); duoE.insertAdjacentElement('afterend', bq);
      bq.addEventListener('click', function () { duoE.classList.toggle('duo--tel'); maj(); setTimeout(tailler, 30); });
    }
    /* mobile : la fenêtre ordinateur défile toute seule dans son cadre, comme le téléphone */
    var sw = M && planche.querySelector('.duo__win .duo__scr');
    if (sw && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      var st = false, pp = 0, lt = 0, imw = sw.querySelector('img');
      ['pointerdown', 'touchstart', 'wheel'].forEach(function (ev) { sw.addEventListener(ev, function () { st = true; }, { passive: true, once: true }); });
      var pas = function (ts) { if (st || !sw.isConnected || fiche.hidden) return; var dt = lt ? Math.min(ts - lt, 50) : 0; lt = ts; var mx = sw.scrollHeight - sw.clientHeight; pp += dt * .08; sw.scrollTop = Math.min(pp, mx); if (mx <= 0 || pp < mx) requestAnimationFrame(pas); };
      var go = function () { setTimeout(function () { requestAnimationFrame(pas); }, 500); };
      if (!imw || imw.complete) go(); else imw.addEventListener('load', go, { once: true });
    }
    var film = !!(intro || planche.querySelector('video'));
    fiche.classList.toggle('film', film);
    corps.insertBefore(dos, corps.firstChild);
    var d = P[idx[r[0]]].d, txt = ed.querySelector('.ed__txt');
    fiche.classList.toggle('cl-grille', !!d.grille);
    var tete = document.createElement('div'); tete.className = 'cl-tete';
    tete.innerHTML = '<p class="cl-num">Projet_' + num(k) + '</p><h2></h2>'; tete.querySelector('h2').textContent = d.title;
    ed.insertBefore(tete, ed.firstChild);
    var liste = visibles(), pos = liste.indexOf(k), n = liste.length;
    if (pos >= 0 && n > 1) {
      var bas = document.createElement('div'); bas.className = 'cl-bas';
      var FL = '<svg viewBox="0 0 32 20" width="30" height="19" aria-hidden="true"><path d="M3 10h25M19 2.5 27.5 10 19 17.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      [[liste[(pos - 1 + n) % n], 'cl-prec', 'Projet précédent', -1], [liste[(pos + 1) % n], 'cl-suiv', 'Projet suivant', 1]].forEach(function (z) {
        var b = document.createElement('button'); b.type = 'button'; b.className = z[1]; b.setAttribute('aria-label', z[2]); b.innerHTML = FL;
        b.onclick = function () { aller(z[0], z[3]); }; bas.appendChild(b);
      });
      ed.appendChild(bas);
    }
    var fermer = fiche.querySelector('.fiche__bar button');
    if (fermer) { fermer.innerHTML = '<svg class="cl-fleche" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/></svg><span class="cl-lib">← Tous les projets</span>'; fermer.setAttribute('aria-label', 'Retour à tous les projets'); }
    /* « Rejouer » : une simple flèche ronde au centre de la vidéo, visible seulement quand elle est finie */
    var rev = planche.querySelector('.fiche__revoir'), vid = intro && intro.querySelector('video');
    if (rev) { var sp = rev.querySelector('span'); if (sp) sp.textContent = 'Rejouer'; rev.setAttribute('aria-label', 'Rejouer la vidéo');
      if (vid) { var fin = function (oui) { rev.classList.toggle('is-fin', oui); }; fin(vid.ended); vid.addEventListener('ended', function () { fin(true); }); vid.addEventListener('play', function () { fin(false); }); } }
    /* un clic sur l'étiquette du classeur ouvert ou sur le titre referme le projet */
    var retour = function () { var b = fiche.querySelector('.fiche__bar button'); if (b) b.click(); };
    [dos.querySelector('.languette'), tete.querySelector('h2')].forEach(function (el) { el.classList.add('cl-ferme'); el.addEventListener('click', retour); });
    fiche.classList.add('cl-pret');
    suivre(dos); tailler();
    if (sens && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      [dos, ed].forEach(function (el) { el.animate([{ transform: 'translateX(' + sens * 100 + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
    }
    sens = 0;
  }
  function aller(k, s) { sens = s; fiche.classList.remove('cl-pret'); ouvrir(k); }
  /* la languette du classeur ouvert : même découpe que dans le modèle */
  function tailler() {
    var dos = fiche.querySelector('.dos'); if (!dos || fiche.hidden) return;
    var c = dos.querySelector('.carton'), l = dos.querySelector('.languette'), o = O, W = dos.clientWidth, H = dos.clientHeight, x = W - o, y = M ? 40 : 96;
    if (M) { var T = 26, X = 14, sp = l.querySelector('span');
      sp.style.fontSize = ''; var dispo = W - 2 * X - 44 - 22, lg = sp.offsetWidth;   /* un long titre rétrécit pour rester entier sur l'étiquette */
      if (lg > dispo) sp.style.fontSize = Math.max(8, parseFloat(getComputedStyle(sp).fontSize) * dispo / lg) + 'px';
      var w = Math.ceil(sp.offsetWidth) + 44 + 22; l.style.left = X + 'px'; l.style.width = w + 'px';
      c.style.clipPath = "path('M 0 " + (T + 6) + ' Q 0 ' + T + ' 6 ' + T + ' H ' + X + ' C ' + (X + 9) + ' ' + T + ' ' + (X + 7) + ' 0 ' + (X + 18) + ' 0 H ' + (X + w - 18) + ' C ' + (X + w - 7) + ' 0 ' + (X + w - 9) + ' ' + T + ' ' + (X + w) + ' ' + T + ' H ' + (W - 6) + ' Q ' + W + ' ' + T + ' ' + W + ' ' + (T + 6) + ' V ' + H + " H 0 Z')"; return; }
    var h = Math.min(l.querySelector('span').offsetWidth + 56, H - y - 20);
    /* l'étiquette reste en place à l'écran quand on fait défiler le projet */
    var dec = Math.max(0, Math.min(fiche.scrollTop, H - y - h - 20)); y += dec;
    l.style.top = y + 'px'; l.style.height = h + 'px';
    c.style.clipPath = "path('M 0 0 H " + (x - 6) + ' Q ' + x + ' 0 ' + x + ' 6 V ' + y + ' C ' + x + ' ' + (y + 10) + ' ' + (x + o) + ' ' + (y + 8) + ' ' + (x + o) + ' ' + (y + 20) + ' V ' + (y + h - 20) + ' C ' + (x + o) + ' ' + (y + h - 8) + ' ' + x + ' ' + (y + h - 10) + ' ' + x + ' ' + (y + h) + ' V ' + H + " H 0 Z')";
  }
  addEventListener('resize', tailler);
  var rafS = 0; fiche.addEventListener('scroll', function () { if (M || rafS) return; rafS = requestAnimationFrame(function () { rafS = 0; tailler(); }); }, { passive: true });
  /* le classeur ouvert suit la hauteur de son contenu (images qui se chargent, vidéo, carrousels) : la découpe est refaite à chaque changement */
  var suivi = null, ro = window.ResizeObserver ? new ResizeObserver(function () { tailler(); }) : null;
  function suivre(dos) { if (!ro) return; ro.disconnect(); ro.observe(dos); var pl = dos.querySelector('.planche'); if (pl) ro.observe(pl); }
  new MutationObserver(function () { if (fiche.hidden) { fiche.classList.remove('cl-vue', 'cl-pret', 'film'); document.body.classList.remove('cl-open'); courant = -1; } }).observe(fiche, { attributes: true, attributeFilter: ['hidden'] });
  /* clavier et glisser sur le côté : passer d'un projet à l'autre dans l'ordre de la rubrique */
  function voisin(s) { if (fiche.hidden || !fiche.classList.contains('cl-vue')) return; var b = fiche.querySelector(s > 0 ? '.cl-suiv' : '.cl-prec'); if (b) b.click(); }
  addEventListener('keydown', function (e) { if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !/input|textarea|select/i.test((e.target.tagName || '')) && !(e.target.closest && e.target.closest('.car__piste,.carv__piste'))) voisin(e.key === 'ArrowRight' ? 1 : -1); });
  var x0 = null, y0 = 0, pris = false, tp = 0;
  fiche.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  fiche.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 70 && Math.abs(dx) > 1.6 * Math.abs(dy) && !e.target.closest('.car__piste,.duo__scr,.livre')) voisin(dx < 0 ? 1 : -1); }, { passive: true });
  fiche.addEventListener('wheel', function (e) { if (!fiche.classList.contains('cl-vue') || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.target.closest('.car__piste,.duo__scr,.livre')) return; e.preventDefault(); clearTimeout(tp); tp = setTimeout(function () { pris = false; }, 220); if (!pris && Math.abs(e.deltaX) > 25) { pris = true; voisin(e.deltaX > 0 ? 1 : -1); } }, { passive: false });
})();
