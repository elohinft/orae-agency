/* accueil : collage en boucle, chaque visuel est posé sur le mur puis scotché par-dessus les précédents */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IMGS = ['ostal-book','lueur-mockup','megaera-sceau','drop-3d','orae-mockup','breath-2','megaera-broderie','site-lumina','louis-book','drop-jean','poster05','megaera-gaufrage','orae-2','obscura','noir','drop-liquid','site-deco','orae-sticker'];
  var home = document.querySelector('.home'), bg = document.querySelector('.bg'), k = 0, cases = [], W = 0, H = 0, cols = 0, rangs = 0, t = 0;
  /* les 4 premières seulement au départ : elles se partagent toute la bande passante ; les autres suivent dès que le mur peut démarrer */
  var photos = IMGS.map(function (nom, n) { var i = new Image(); i.alt = ''; i.dataset.src = 'media/collage/' + nom + '.webp'; if (n < 4) i.src = i.dataset.src; return i; });
  function suivantes() { photos.forEach(function (i) { if (!i.src) i.src = i.dataset.src; }); Promise.all(photos.map(function (i) { return i.decode().catch(function () {}); })).then(function () { window.collagePret = true; window.dispatchEvent(new Event('collage-pret')); }); }
  function alea(a, b) { return a + Math.random() * (b - a); }
  function melange(l) { for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; } return l; }
  function mesurer() { W = window.innerWidth; H = window.innerHeight; cols = W / H > 1.2 ? 4 : W / H > .75 ? 3 : 2; rangs = cols === 4 ? 2 : cols === 3 ? 3 : 4; cases = []; }
  /* les feuilles font le tour de toutes les zones du mur avant de repasser au même endroit */
  function zone() {
    if (!cases.length) { for (var i = 0; i < cols * rangs; i++) cases.push(i); melange(cases); }
    var c = cases.pop();
    return [(c % cols + .5) / cols + alea(-.11, .11) / cols, (Math.floor(c / cols) + .5) / rangs + alea(-.1, .1) / rangs];
  }
  function scotch(f, x, y, angle, larg) {
    var s = document.createElement('i'); s.className = f.dataset.blanc ? 'sc sc--blanc' : 'sc';
    s.style.left = x + '%'; s.style.top = y + '%'; s.style.setProperty('--sr', (angle + alea(-7, 7)) + 'deg'); s.style.setProperty('--sw', Math.round(larg * alea(.22, .3)) + 'px');
    f.appendChild(s); return s;
  }
  function coller(anime) {
    var photo = photos[k]; k = (k + 1) % photos.length;
    var cw = W / cols, ch = H / rangs, ratio = (photo.naturalWidth || 4) / (photo.naturalHeight || 5);
    var larg = Math.round(Math.max(cw * 1.32, ch * 1.32 * ratio) * alea(.96, 1.1)), p = zone(), r = alea(-7, 7);
    var f = document.createElement('div'); f.className = 'af';
    f.style.left = (p[0] * 100) + '%'; f.style.top = (p[1] * 100) + '%'; f.style.width = larg + 'px';
    f.style.setProperty('--r', r + 'deg'); f.style.setProperty('--a', Math.round(alea(0, 360)) + 'deg'); f.style.setProperty('--ratio', ratio);
    /* une feuille sur deux avec marge blanche, l'autre imprimée à bords perdus */
    f.style.setProperty('--m', (Math.random() < .5 ? 0 : Math.round(larg * .035)) + 'px');
    var feuille = document.createElement('div'); feuille.className = 'af__f'; feuille.appendChild(photo.cloneNode()); f.appendChild(feuille);
    /* plusieurs façons de scotcher, en kraft ou en blanc (une feuille sur deux environ) */
    if (Math.random() < .5) f.dataset.blanc = '1';
    var m = Math.floor(Math.random() * 4), rubans = [];
    if (m === 0) rubans = [scotch(f, 50, 0, 0, larg)];
    if (m === 1) rubans = [scotch(f, 4, 3, -45, larg), scotch(f, 96, 3, 45, larg)];
    if (m === 2) rubans = [scotch(f, 5, 3, -45, larg), scotch(f, 95, 97, -45, larg)];
    if (m === 3) rubans = [scotch(f, 22, 0, -6, larg), scotch(f, 78, 0, 8, larg)];
    bg.appendChild(f);
    /* les plus anciennes, entièrement recouvertes, sont retirées */
    while (bg.children.length > cols * rangs * 3) bg.removeChild(bg.firstElementChild);
    if (!anime) return;
    /* la feuille arrive en volant, claque contre le mur, puis le ruban est posé */
    var de = 'translate(-50%, -50%) translate(' + alea(-30, 30) + 'px, ' + alea(-50, -20) + 'px) rotate(' + (r + alea(-8, 8)) + 'deg) scale(1.16)';
    f.animate([{ transform: de, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'translate(-50%, -50%) rotate(' + r + 'deg) scale(.992)', offset: .82 }, { transform: 'translate(-50%, -50%) rotate(' + r + 'deg) scale(1)', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.3,.7,.3,1)' });
    feuille.animate([{ boxShadow: '0 4px 8px rgba(0,0,0,.2), 0 50px 70px rgba(0,0,0,.5)' }, { boxShadow: '0 1px 2px rgba(0,0,0,.35), 0 10px 26px rgba(0,0,0,.38)' }], { duration: 340, easing: 'ease-in' });
    rubans.forEach(function (s, i) { s.animate([{ opacity: 0, scale: '1.45' }, { opacity: 1, scale: '1' }], { duration: 110, delay: 270 + i * 120, fill: 'backwards', easing: 'ease-out' }); });
  }
  /* on colle en permanence, sans fin, dès que l'accueil est à l'écran (même pendant qu'il glisse) */
  function suite() {
    t = setTimeout(suite, 520);
    if ((home.classList.contains('is-on') || home.classList.contains('is-moving')) && !document.hidden) coller(true);
  }
  function demarrer() {
    clearTimeout(t); bg.textContent = ''; mesurer();
    /* le mur est couvert d'emblée : le fond n'est jamais vide */
    for (var i = 0; i < cols * rangs * 2; i++) coller(false);
    if (!reduce) suite();
  }
  var parti = false; function go() { if (!parti) { parti = true; suivantes(); demarrer(); } }
  Promise.all(photos.slice(0, 4).map(function (i) { return i.decode(); })).then(go, go);
  setTimeout(go, 1500);
  var attente = 0, avant = window.innerWidth;
  window.addEventListener('resize', function () { if (!parti || window.innerWidth === avant) return; avant = window.innerWidth; clearTimeout(attente); attente = setTimeout(demarrer, 200); });
})();
