/* accueil : collage en boucle, chaque visuel est posé sur le mur puis scotché par-dessus les précédents */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IMGS = ['@megaera-1','@drop-1','@reborn-1','ostal-book','@megaera-3','@reborn-3','@drop-3','site-lumina','@megaera-6','@drop-5','breath-2','@reborn-4','@megaera-4','poster05','@drop-2','@reborn-5','obscura','noir','site-deco','orae-mockup'];
  var NOMS = { megaera: 'Compagnie Megaera', drop: 'Drop', reborn: 'Reborn', 'ostal-book': 'Atelier Ostal', 'site-lumina': 'Lumina', 'breath-2': 'Breath', poster05: 'Festival', 'louis-book': 'Book gastronomique', obscura: 'Obscura', noir: 'Noir Expo', 'site-deco': 'Alma', 'orae-mockup': 'ORAE' };
  function chemin(n) { return n.charAt(0) === '@' ? 'media/collage-new/' + n.slice(1) + '.webp' : 'media/collage/' + n + '.webp'; }
  function nomDe(n) { n = n.replace('@', '').replace(/-\d+$/, ''); return NOMS[n] || NOMS[n + '-2'] || n; }
  var home = document.querySelector('.home'), bg = document.querySelector('.bg'), k = 0, cases = [], num = 0, W = 0, H = 0, cols = 0, rangs = 0, t = 0;
  /* les 4 premières seulement au départ : elles se partagent toute la bande passante ; les autres suivent dès que le mur peut démarrer */
  var photos = IMGS.map(function (nom, n) { var i = new Image(); i.alt = ''; i.dataset.src = chemin(nom); i.dataset.nom = nomDe(nom); if (n < 4) i.src = i.dataset.src; return i; });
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
    f.style.setProperty('--m', (Math.random() < .14 ? Math.round(larg * .016) : 0) + 'px');
    var feuille = document.createElement('div'); feuille.className = 'af__f'; feuille.appendChild(photo.cloneNode()); f.appendChild(feuille);
    /* plusieurs façons de scotcher, en kraft ou en blanc (une feuille sur deux environ) */
    if (Math.random() < .5) f.dataset.blanc = '1';
    var t = Math.random(), m = Math.floor(Math.random() * 4), rubans = [], nom = photo.dataset.nom || ''; num++;
    if (t < .1) {
      /* pochette plastique transparente : la feuille est glissée dedans, scotchée seulement en haut */
      var po = document.createElement('i'); po.className = 'poch'; f.appendChild(po);
      rubans = [];
    } else if (Math.random() < .35) {
      if (m === 0) rubans = [scotch(f, 50, 0, 0, larg)];
      if (m === 1) rubans = [scotch(f, 4, 3, -45, larg), scotch(f, 96, 3, 45, larg)];
      if (m === 2) rubans = [scotch(f, 5, 3, -45, larg), scotch(f, 95, 97, -45, larg)];
      if (m === 3) rubans = [scotch(f, 22, 0, -6, larg), scotch(f, 78, 0, 8, larg)];
    }
    if (t >= .1 && t < .34) {
      /* calque : feuille translucide jaunie posée sur un coin, avec repères de coupe et annotation */
      var cq = document.createElement('div'); cq.className = 'cq'; var cote = Math.random() < .5 ? -1 : 1;
      cq.style.setProperty('--cw', Math.round(larg * alea(.46, .6)) + 'px'); cq.style.setProperty('--ch', Math.round(larg / ratio * alea(.26, .36)) + 'px');
      cq.style.setProperty('--cx', cote < 0 ? '-8%' : '50%'); cq.style.setProperty('--cy', Math.round(alea(50, 64)) + '%'); cq.style.setProperty('--cr', alea(-6, 6) + 'deg');
      cq.innerHTML = 'Projet_' + (num % 16 + 1 < 10 ? '0' : '') + (num % 16 + 1) + ' // ' + nom + '<small>épreuve calque · ORAE_2026</small>';
      f.appendChild(cq);
    } else if (t >= .34 && t < .5) {
      var et = document.createElement('div'); et.className = 'et'; et.textContent = 'Projet_' + (num % 16 + 1 < 10 ? '0' : '') + (num % 16 + 1) + ' // ' + nom;
      et.style.setProperty('--ex', Math.round(alea(2, 40)) + '%'); et.style.setProperty('--ey', Math.round(alea(-3, 4)) + '%'); et.style.setProperty('--er', alea(-4, 3) + 'deg'); f.appendChild(et);
    }
    bg.appendChild(f);
    /* les plus anciennes, entièrement recouvertes, sont retirées */
    while (bg.children.length > cols * rangs * 3) bg.removeChild(bg.firstElementChild);
    if (!anime) return;
    var ph = larg / ratio, v = Math.random(), dur = 760, T = 'translate(-50%, -50%) ';
    var ombre = [{ boxShadow: '0 4px 8px rgba(0,0,0,.2), 0 40px 60px rgba(0,0,0,.45)' }, { boxShadow: '0 1px 2px rgba(0,0,0,.35), 0 10px 26px rgba(0,0,0,.38)' }];
    if (v < .6) {
      /* la plupart : la feuille entre d'un côté tiré au sort (gauche, droite, haut ou bas), en stop-motion saccadé */
      var cote = Math.floor(Math.random() * 4), ex = 0, ey = 0;
      if (cote === 0) ex = -(p[0] * W + larg / 2 + 40); else if (cote === 1) ex = (1 - p[0]) * W + larg / 2 + 40;
      else if (cote === 2) ey = -(p[1] * H + ph / 2 + 40); else ey = (1 - p[1]) * H + ph / 2 + 40;
      var pas = [1, .7, .44, .22, .08, 0], kf = pas.map(function (q, n) {
        var wob = q ? alea(-3.5, 3.5) : 0, jx = q ? alea(-8, 8) : 0, jy = q ? alea(-8, 8) : 0;
        return { transform: T + 'translate(' + (ex * q + jx).toFixed(1) + 'px, ' + (ey * q + jy).toFixed(1) + 'px) rotate(' + (r + wob).toFixed(2) + 'deg)', offset: n / pas.length, easing: 'steps(1, end)' };
      });
      kf.push({ transform: T + 'rotate(' + r + 'deg)', offset: 1 });
      f.animate(kf, { duration: dur, fill: 'backwards' });
      feuille.animate(ombre, { duration: dur, easing: 'ease-in' });
    } else if (v < .8) {
      /* certaines sortent d'une enveloppe : elle se pose, le rabat s'ouvre, la feuille glisse vers le haut puis l'enveloppe s'efface */
      dur = 1250;
      var ew = Math.round(larg * .86), eh = Math.round(ew * .62), env = document.createElement('div');
      env.className = 'env'; env.style.left = f.style.left; env.style.top = f.style.top; env.style.width = ew + 'px'; env.style.height = eh + 'px'; env.style.setProperty('--er', (r * .5) + 'deg');
      env.innerHTML = '<i class="env__rabat"></i><i class="env__poche"></i>';
      bg.appendChild(env);
      var haut = -(ph / 2) + eh * .1, bas = eh * .32;
      env.animate([{ opacity: 0, transform: T + 'translateY(30px) rotate(' + (r * .5) + 'deg) scale(.9)' }, { opacity: 1, transform: T + 'rotate(' + (r * .5) + 'deg) scale(1)' }], { duration: 260, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' });
      env.querySelector('.env__rabat').animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(180deg)' }], { duration: 300, delay: 300, easing: 'steps(4, end)', fill: 'forwards' });
      f.animate([{ transform: T + 'translateY(' + bas.toFixed(0) + 'px) rotate(' + r + 'deg) scale(.5)', offset: 0 }, { transform: T + 'translateY(' + bas.toFixed(0) + 'px) rotate(' + r + 'deg) scale(.5)', offset: .3 },
        { transform: T + 'translateY(' + (haut * .55).toFixed(0) + 'px) rotate(' + (r - 3) + 'deg) scale(.78)', offset: .5, easing: 'steps(1, end)' }, { transform: T + 'translateY(' + (haut * .25).toFixed(0) + 'px) rotate(' + (r + 2) + 'deg) scale(.9)', offset: .68, easing: 'steps(1, end)' },
        { transform: T + 'translateY(' + (haut * .08).toFixed(0) + 'px) rotate(' + r + 'deg) scale(.97)', offset: .84, easing: 'steps(1, end)' }, { transform: T + 'rotate(' + r + 'deg) scale(1)', offset: 1 }], { duration: dur, fill: 'backwards' });
      feuille.animate(ombre, { duration: dur, easing: 'ease-in' });
      env.animate([{ opacity: 1 }, { opacity: 1, offset: .75 }, { opacity: 0 }], { duration: dur + 350, fill: 'forwards' }).onfinish = function () { env.remove(); };
    } else {
      /* d'autres arrivent en boule de papier froissé qui se déplie, image après image */
      dur = 1000;
      var fr = document.createElement('i'); fr.className = 'fr'; feuille.appendChild(fr);
      var blob = 'polygon(22% 10%, 52% 2%, 82% 14%, 98% 46%, 86% 84%, 52% 98%, 16% 86%, 2% 46%)', plein = 'polygon(0% 0%, 50% 0%, 100% 0%, 100% 50%, 100% 100%, 50% 100%, 0% 100%, 0% 50%)';
      var cp = [.26, .4, .58, .78, .92], sc = cp.map(function (q, n) { return { transform: T + 'rotate(' + (r + alea(-14, 14)).toFixed(1) + 'deg) scale(' + q + ')', offset: n / (cp.length + 1), easing: 'steps(1, end)' }; });
      sc.push({ transform: T + 'rotate(' + r + 'deg) scale(1)', offset: 1 });
      f.animate(sc, { duration: dur, fill: 'backwards' });
      feuille.animate([{ clipPath: blob, offset: 0, easing: 'steps(1, end)' }, { clipPath: 'polygon(14% 6%, 52% 0%, 88% 8%, 100% 46%, 92% 90%, 52% 100%, 8% 92%, 0% 46%)', offset: .25, easing: 'steps(1, end)' }, { clipPath: 'polygon(8% 2%, 50% 0%, 94% 3%, 100% 48%, 96% 95%, 50% 100%, 3% 96%, 0% 48%)', offset: .5, easing: 'steps(1, end)' }, { clipPath: 'polygon(3% 1%, 50% 0%, 98% 1%, 100% 49%, 98% 98%, 50% 100%, 1% 98%, 0% 49%)', offset: .75, easing: 'steps(1, end)' }, { clipPath: plein, offset: 1 }], { duration: dur, fill: 'backwards' });
      fr.animate([{ opacity: 1, offset: 0, easing: 'steps(1, end)' }, { opacity: .85, offset: .3, easing: 'steps(1, end)' }, { opacity: .55, offset: .5, easing: 'steps(1, end)' }, { opacity: .28, offset: .72, easing: 'steps(1, end)' }, { opacity: .1, offset: .88, easing: 'steps(1, end)' }, { opacity: 0 }], { duration: dur, fill: 'forwards' });
    }
    rubans.forEach(function (s, i) { s.animate([{ opacity: 0, scale: '1.45' }, { opacity: 1, scale: '1' }], { duration: 110, delay: dur - 60 + i * 120, fill: 'backwards', easing: 'ease-out' }); });
  }
  /* on colle en permanence, sans fin, dès que l'accueil est à l'écran (même pendant qu'il glisse) */
  function suite() {
    t = setTimeout(suite, 520);
    if ((home.classList.contains('is-on') || home.classList.contains('is-moving')) && !document.hidden) coller(true);
  }
  function demarrer() {
    clearTimeout(t); bg.textContent = ''; k = 0; num = 0; mesurer();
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
