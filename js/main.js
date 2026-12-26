/* navigation entre les pages, projets, services, contact */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var onde = window.Ondulation;

  /* grand titre : on cadre le SVG sur les lettres */
  var svg = document.querySelector('.hero .hero__d');
  function fit() {
    var d = document.querySelector('.hero__d'), mo = document.querySelector('.hero__m'), b;
    if (d && (b = d.getBBox()) && b.width) d.setAttribute('viewBox', [b.x + 3, -150, b.width - 8, 158].join(' '));
    if (mo && mo.getBBox().width) {
      /* mobile : chaque ligne est mise à l'échelle pour remplir toute la largeur, les lignes s'empilent en bas */
      var W = 1000, y = 0, ls = [].slice.call(mo.querySelectorAll('text'));
      ls.forEach(function (t) { t.style.fontSize = '200px'; t.style.strokeWidth = '7px'; t.removeAttribute('transform'); t.setAttribute('x', 0); });
      ls.forEach(function (t, i) {
        var w = t.getComputedTextLength() || 1, k = (W - 8) / w, fs = 200 * k, cap = fs * .72;
        t.style.fontSize = fs + 'px'; t.style.strokeWidth = (7 * k) + 'px'; t.setAttribute('x', W / 2); if (i) y += 36 + (/[ÀÂÉÈÊÎÔÙÛ]/.test(t.textContent) ? fs * .17 : 0); y += cap; t.setAttribute('y', y);
      });
      mo.setAttribute('viewBox', [0, -2, W, y + 4].join(' '));
    }
    if (onde) onde();
  }

  /* contact : même lettrage que le titre d'accueil, cadré sur les lettres */
  var centre = document.querySelector('.ct__c');
  /* certains téléphones glissent leur propre lien autour d'un e-mail ou d'un numéro : dans un SVG le texte disparaît, on le remet à plat */
  new MutationObserver(function () {
    [].forEach.call(centre.querySelectorAll('text *'), function (e) { if (e.namespaceURI !== 'http://www.w3.org/2000/svg' && e.parentNode) e.parentNode.replaceChild(document.createTextNode(e.textContent), e); });
  }).observe(centre, { childList: true, subtree: true });
  function cadrerContact() {
    var l = ['.ct__ig', '.ct__sep', '.ct__wa'].map(function (q) { return centre.querySelector(q); }), w = l.map(function (e) { return e.getComputedTextLength(); }), espace = 46, p = -(w[0] + w[1] + w[2] + espace) / 2;
    if (w[0]) { l[0].setAttribute('x', p); l[1].setAttribute('x', p + w[0]); l[2].setAttribute('x', p + w[0] + w[1] + espace); }
    var b = centre.getBBox(); if (b.width) centre.setAttribute('viewBox', [b.x - 5, b.y + 20, b.width + 10, b.height - 40].join(' ')); }
  /* les lettrages apparaissent une fois la police chargée (au pire après 3 s, avec la police de secours) */
  function lettrages() { document.documentElement.classList.add('police'); fit(); cadrerContact(); }
  var secours = setTimeout(lettrages, 3000);
  function policeLa() { clearTimeout(secours); lettrages(); }
  document.fonts.load('900 200px Poppins', 'É@').then(policeLa, policeLa);
  document.fonts.addEventListener('loadingdone', lettrages);

  /* texte de présentation : gris clair puis noir, mot par mot */
  var words = [], timers = [];
  [].forEach.call(document.querySelectorAll('[data-words]'), function (p) {
    var parts = p.textContent.trim().split(/\s+/); p.textContent = '';
    parts.forEach(function (w, i) { var s = document.createElement('span'); s.className = 'w'; s.textContent = w; p.appendChild(s); if (i < parts.length - 1) p.appendChild(document.createTextNode(' ')); words.push(s); });
  });
  function reset() { timers.forEach(clearTimeout); timers = []; words.forEach(function (w) { w.classList.remove('on'); }); }
  function play(delay) { reset(); words.forEach(function (w, i) { timers.push(setTimeout(function () { w.classList.add('on'); }, delay + i * 130)); }); }
  /* le texte se ré-écrit à chaque survol (ou toucher) ; une animation en cours n'est pas coupée */
  function replay() { if (!words[words.length - 1].classList.contains('on')) return; play(150); }
  var big = document.querySelector('.about__big');
  big.addEventListener('mouseenter', replay);
  big.addEventListener('click', replay);

  /* mes projets */
  var P = window.PROJETS || [], grid = document.querySelector('.pj__row'), fil = document.querySelector('.pj__fil'), fiche = document.querySelector('.fiche'), lastCard = null;
  function esc(t) { return String(t || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var CATS = [['all', 'Tout'], ['ux', 'Web design'], ['print', 'Print et édition'], ['id', 'Identité visuelle']];
  fil.innerHTML = CATS.map(function (c) { var n = P.filter(function (p) { return c[0] === 'all' || p.g === c[0]; }).length; return '<button type="button" data-g="' + c[0] + '" aria-pressed="' + (c[0] === 'all') + '">' + esc(c[1]) + '<sup>' + (n < 10 ? '0' : '') + n + '</sup></button>'; }).join('');
  var NOMS = { id: 'Identité visuelle', ux: 'Web design', print: 'Print et édition' };
  grid.innerHTML = P.map(function (p, i) { var s = p.d.soon; return '<button type="button" class="pj__c' + (s ? ' is-soon' : '') + '" data-g="' + p.g + '" data-i="' + i + '"' + (s ? ' aria-disabled="true"' : '') + '><span class="pj__im"><img src="' + esc(p.src) + '" alt="' + esc(p.d.title + ' - ' + p.d.type) + '" loading="lazy" decoding="async"></span><span class="pj__t"><strong>' + esc(p.d.title) + (s ? ' (' + (p.d.etat || 'à venir') + ')' : '') + '</strong><span>' + esc(NOMS[p.g]) + '</span></span></button>'; }).join('');
  /* à gauche les noms, à droite la grande image du projet survolé */
  var apercu = document.querySelector('.pj__apercu'), vue = document.querySelector('.pj__vue'), actif = null, apT = 0, apRaf = 0, tel = window.matchMedia('(max-width: 800px)');
  /* vidéos des projets : chargées en arrière-plan, une par une, une fois la page affichée (ordinateur seulement) */
  var films = {};
  function srcFilm(u) { return films[u] || u; }
  function prechargerFilms() {
    if (tel.matches || reduce || (navigator.connection && navigator.connection.saveData)) return;
    P.filter(function (p) { return p.d.video; }).reduce(function (file, p) {
      new Image().src = p.d.poster;
      return file.then(function () {
        return fetch(p.d.video).then(function (r) { if (!r.ok) throw r.status; return r.blob(); })
          .then(function (b) { films[p.d.video] = URL.createObjectURL(b); })
          .catch(function () {});   /* en cas d'échec, la vidéo se charge normalement à l'affichage */
      });
    }, Promise.resolve());
  }
  function apStop() { clearInterval(apT); cancelAnimationFrame(apRaf); }
  function vivant() { return ids[cur] === 'mes-projets' && fiche.hidden && !document.hidden; }
  function cadence(ms, pas) { if (!reduce) apT = setInterval(function () { if (vivant()) pas(); }, ms); }
  function image(src, alt) { return '<img src="' + esc(src) + '" alt="' + esc(alt || '') + '" draggable="false">'; }
  /* chaque projet s'anime dès le survol : sites qui défilent, books qui se feuillettent, visuels qui s'enchaînent */
  function animer(p) {
    var d = p.d;
    if (d.browser) {
      apercu.innerHTML = '<div class="duo ap--duo"><div class="duo__win"><div class="duo__bar"><i></i><i></i><i></i></div><div class="duo__scr">' + (d.imgs || []).map(function (u) { return image(u); }).join('') + '</div></div>' + (d.mobile ? '<div class="duo__phone"><div class="duo__scr">' + image(d.mobile) + '</div></div>' : '') + '</div>';
      var scr = [].slice.call(apercu.querySelectorAll('.duo__scr')), pos = scr.map(function () { return 0; }), last = 0;
      var pas = function (t) {
        var dt = last ? Math.min(t - last, 50) : 0; last = t;
        if (vivant()) scr.forEach(function (e, i) { var max = e.scrollHeight - e.clientHeight; if (max <= 0) return; pos[i] += dt * (i ? .11 : .16); if (pos[i] > max + 150) pos[i] = 0; e.scrollTop = Math.min(pos[i], max); });
        apRaf = requestAnimationFrame(pas);
      };
      if (!reduce) apRaf = requestAnimationFrame(pas);
    } else if (d.flip && d.flip.pages) {
      var P2 = d.flip.pages, N = P2.length / 2, h = '';
      for (var i = 0; i < N; i++) h += '<div class="fb__sheet" style="z-index:' + (N - i) + '"><div class="fb__face">' + image(P2[2 * i]) + '</div><div class="fb__face fb__face--back">' + image(P2[2 * i + 1]) + '</div></div>';
      apercu.innerHTML = '<div class="ap--flip"><div class="fb"><div class="fb__stage"><div class="fb__book is-start">' + h + '</div></div></div></div>';
      var box = apercu.firstElementChild, book = box.querySelector('.fb__book'), sh = [].slice.call(box.querySelectorAll('.fb__sheet')), k = 0, attente = 0;
      if (d.flip.bg) box.style.backgroundImage = 'url("' + d.flip.bg + '")';
      box.querySelector('.fb').style.setProperty('--fbw', Math.max(70, Math.min((box.clientWidth - 40) / 2, (box.clientHeight - 60) * 595 / 842)) + 'px');
      var tourner = function () {
        if (k === N) { if (++attente < 2) return; attente = 0; k = 0; sh.forEach(function (e, i) { e.style.transform = ''; e.style.zIndex = N - i; }); }
        else { var e = sh[k]; e.style.zIndex = N + k + 1; e.style.transform = 'rotateY(-180deg)'; k++; }
        book.classList.toggle('is-start', k === 0); book.classList.toggle('is-end', k === N);
      };
      if (!reduce) { setTimeout(function () { if (box.isConnected) tourner(); }, 250); cadence(1100, tourner); }
    } else if (d.book && d.book.length) {
      apercu.innerHTML = '<div class="ap--bk"><div class="bk"><div class="bk__stage">' + d.book.map(function (u) { return '<figure class="bk__page">' + image(u) + '</figure>'; }).join('') + '</div></div></div>';
      var pages = [].slice.call(apercu.querySelectorAll('.bk__page')), n = 0;
      var rendre = function () { pages.forEach(function (e, i) { var dd = i - n, m = Math.min(Math.max(dd, 0), 5); e.classList.toggle('is-gone', dd < 0); e.classList.toggle('is-far', dd > 5); e.style.transform = dd < 0 ? '' : 'translate(' + m * 9 + 'px,' + -m * 9 + 'px)'; e.style.zIndex = dd >= 0 ? 100 - dd : 10 + i; }); };
      rendre(); cadence(900, function () { n = (n + 1) % pages.length; rendre(); });
    } else {
      var L = [p.hd || p.src].concat(d.imgs || [], d.mockup || []).filter(function (u, i, all) { return u && all.indexOf(u) === i; });
      var video = d.video && !reduce ? '<video src="' + esc(srcFilm(d.video)) + '" poster="' + esc(d.poster || '') + '" muted playsinline preload="auto"></video>' : '';
      apercu.innerHTML = '<div class="ap--img">' + video + L.map(function (u) { return image(u, d.title); }).join('') + '</div>';
      var im = apercu.querySelectorAll('.ap--img > *'), j = 0; im[0].className = 'is-on';
      if (video) enchainerAvecVideo(im);
      else if (im.length > 1) cadence(700, function () { im[j].className = ''; j = (j + 1) % im.length; im[j].className = 'is-on'; });
    }
  }
  /* projets avec vidéo : le film joue en entier, puis les visuels s'enchaînent, et on recommence */
  function enchainerAvecVideo(im) {
    var film = im[0], j = 0, t = 0;
    film.muted = true;
    function jouer() { var essai = film.play(); if (essai) essai.catch(function () {}); }
    cadence(100, function () {
      if (j === 0) {
        if (film.ended) suivant(); else if (film.paused) jouer();
      } else if ((t += 100) >= 700) suivant();
    });
    function suivant() {
      im[j].className = ''; j = (j + 1) % im.length; im[j].className = 'is-on'; t = 0;
      if (j === 0) { film.currentTime = 0; jouer(); }
    }
    if (vivant()) jouer();
  }
  function montrer(c) {
    if (!c) return; if (actif) actif.classList.remove('is-on'); actif = c; c.classList.add('is-on');
    var p = P[+c.dataset.i]; apStop(); vue.classList.toggle('is-vide', !!p.d.soon); if (depA) { if (p.d.soon) depA.ouvrir(false); else { depA.page.innerHTML = entete(p.d); depA.page.scrollTop = 0; } } apercu.classList.toggle('is-soon', !!p.d.soon); if (!tel.matches) animer(p);   /* sur téléphone l'aperçu est masqué : rien à charger */
  }
  grid.addEventListener('mouseover', function (e) { var c = e.target.closest('.pj__c'); if (c && c !== actif) montrer(c); });
  grid.addEventListener('focusin', function (e) { montrer(e.target.closest('.pj__c')); });
  apercu.addEventListener('click', function () { if (actif) actif.click(); });
  /* chargement en douceur : l'accueil passe d'abord, puis les images des projets arrivent deux par deux, en arrière-plan */
  var amorce = false;
  function amorcer() { if (amorce) return; amorce = true; montrer(grid.firstElementChild); }
  function apresAccueil(fn) {
    var fait = false; function go() { if (fait) return; fait = true; setTimeout(fn, 800); }
    if (window.collagePret) go(); else window.addEventListener('collage-pret', go, { once: true });
    window.addEventListener('load', function () { setTimeout(go, 6000); });
  }
  function precharger(urls, simultanes) {
    var file = urls.filter(function (u, i, t) { return u && t.indexOf(u) === i; }), actifs = 0;
    return new Promise(function (fini) {
      function suivant() {
        if (!file.length) { if (!actifs) fini(); return; }
        while (actifs < simultanes && file.length) { actifs++; (function (i) { i.onload = i.onerror = function () { actifs--; suivant(); }; i.src = file.shift(); })(new Image()); }
      }
      suivant();
    });
  }
  function imagesDe(p) { return [p.hd || p.src].concat(p.d.imgs || [], p.d.mockup || []); }
  apresAccueil(function () {
    amorcer();
    if (tel.matches || (navigator.connection && navigator.connection.saveData)) return;
    precharger(P.map(function (p) { return p.hd || p.src; }), 2).then(prechargerFilms);
  });
  /* on devance le geste : dès qu'on touche ou survole un projet, ses visuels se chargent */
  function devancer(e) { var c = e.target.closest('.pj__c'); if (c && P[+c.dataset.i]) precharger(imagesDe(P[+c.dataset.i]), 3); }
  grid.addEventListener('pointerdown', devancer, { passive: true }); grid.addEventListener('touchstart', devancer, { passive: true });
  tel.addEventListener('change', function () { if (actif) montrer(actif); });
  function filtrer(g) {
    [].forEach.call(fil.children, function (b) { b.setAttribute('aria-pressed', b.dataset.g === g); });
    [].forEach.call(grid.children, function (c) { c.hidden = !(g === 'all' || c.dataset.g === g); });
    grid.scrollTop = 0; montrer(grid.querySelector('.pj__c:not([hidden])'));
  }
  fil.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) filtrer(b.dataset.g); });
  function img(src, alt, cls) { return '<img class="fiche__img ' + (cls || '') + '" src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy">'; }
  function row(list, alt) { return '<div class="fiche__row">' + list.map(function (s) { return '<img src="' + esc(s) + '" alt="' + esc(alt) + '" loading="lazy">'; }).join('') + '</div>'; }
  function entete(d) { return '<div class="fiche__head"><h2>' + esc(d.title) + '</h2><p class="fiche__txt">' + esc(d.desc) + '</p><dl><dt>Type</dt><dd>' + esc(d.type) + '</dd>' + (d.items && d.items.length ? '<dt>Missions</dt><dd>' + d.items.map(esc).join('<br>') + '</dd>' : '') + '</dl><dl>' + (d.tools ? '<dt>Outils</dt><dd>' + esc(d.tools) + '</dd>' : '') + (d.format ? '<dt>Format</dt><dd>' + esc(d.format) + '</dd>' : '') + '</dl></div>'; }
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('.pj__c'); if (!b) return; var p = P[+b.dataset.i], d = p.d; if (d.soon) return; fiche.classList.remove('is-legal'); fiche.setAttribute('aria-label', d.title);
    var head = entete(d);
    var list = (d.imgs || []).filter(Boolean), h;
    function frame(inner) { return '<div class="duo__scr">' + inner + '</div>'; }
    if (d.browser) {
      h = '<p class="duo__aide"><i aria-hidden="true"></i><span class="duo__a1">Avec votre curseur, vous pouvez faire défiler les deux maquettes.</span><span class="duo__a2">Faites défiler les maquettes au doigt.</span></p><div class="duo"><div class="duo__win"><div class="duo__bar"><i></i><i></i><i></i></div>' + frame(list.map(function (s) { return '<img src="' + esc(s) + '" alt="' + esc(d.title) + ', version ordinateur">'; }).join('')) + '</div>' + (d.mobile ? '<div class="duo__phone">' + frame('<img src="' + esc(d.mobile) + '" alt="' + esc(d.title) + ', version mobile">') + '</div>' : '') + '</div>' + head;
      list = [];
    } else if ((d.flip && d.flip.pages) || (d.book && d.book.length)) {
      h = '<div class="livre" id="pjViewer"><div id="pjImgs" hidden></div></div>' + head; list = []; d.mockup = null;
    } else h = head;
    var livre = h.indexOf('class="livre"') > -1;
    Livre.stop();
    if (d.mockup && !d.introSeul) h += img(d.mockup, d.title, 'is-wide');
    if (!d.browser && !livre && !d.sansImages) { if (!list.length && !d.mockup) list = [p.src]; h += d.colonnes ? row(list, d.title).replace('fiche__row', 'fiche__row fiche__row--5') : d.imgsRow || list.length > 1 ? row(list, d.title) : list.map(function (s) { return img(s, d.title); }).join(''); }
    if (d.video && !d.introSeul) h = '<video class="fiche__video" src="' + esc(srcFilm(d.video)) + '" poster="' + esc(d.poster || '') + '" muted loop playsinline preload="auto"' + (reduce ? ' controls' : ' autoplay') + ' aria-label="' + esc(d.title) + ', animation"></video>' + h;
    lastCard = b; var corps = fiche.querySelector('.fiche__body'); corps.innerHTML = h;
    /* visuels et animations d'un côté, texte et infos de l'autre */
    var info = corps.querySelector('.fiche__head'), media = document.createElement('div'); media.className = 'fiche__media';
    [].slice.call(corps.children).forEach(function (el) { if (el !== info) media.appendChild(el); });
    corps.appendChild(media); depF.page.innerHTML = '';
    mettreEnPage(corps, media, d, p);
    [].slice.call(media.querySelectorAll('img')).slice(0, 3).forEach(function (im) { im.loading = 'eager'; });   /* les premiers visuels s'ouvrent tout de suite */
    depF.page.scrollTop = 0; titre.textContent = d.title; depF.ouvrir(false);
    clearTimeout(fermeture); fiche.classList.remove('is-closing'); fiche.hidden = false; fiche.scrollTop = 0; fiche.tabIndex = -1; fiche.focus({ preventScroll: true });
    /* vidéo d'ouverture : lue tout de suite en grand ; une fois finie, la fiche descend toute seule vers le texte */
    if (d.intro) {
      var sec = document.createElement('div'); sec.className = 'fiche__intro';
      sec.innerHTML = '<video src="' + esc(d.intro) + '" poster="' + esc(d.introPoster || '') + '" muted playsinline preload="auto"' + (reduce ? ' controls' : ' autoplay') + ' aria-label="' + esc(d.title) + ', présentation"></video>';
      corps.insertBefore(sec, corps.firstChild);
      var pc = corps.querySelector('.car');
      if (!pc) { var rg = corps.querySelector('.fiche__row'); if (rg) { pc = document.createElement('div'); pc.className = 'car' + (rg.querySelectorAll('img').length <= 5 ? ' car--peu' : ''); var pp = document.createElement('div'); pp.className = 'car__piste'; [].slice.call(rg.querySelectorAll('img')).forEach(function (im) { im.loading = 'eager'; pp.appendChild(im); }); pc.appendChild(pp); rg.remove(); } }
      if (pc) { if (d.vignettes === 'paysage') pc.classList.add('car--paysage'); var nb = pc.querySelectorAll('img').length; pc.style.setProperty('--cols', nb > 5 && !d.uneLigne ? Math.ceil(nb / 2) : nb); sec.appendChild(pc); }   /* le petit carrousel d'images se range sous la vidéo */
      var iv = sec.firstChild, lu = false;
      iv.muted = true;
      var stopAuto = function () { lu = true; };
      var armer = function () { lu = false; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (n) { fiche.addEventListener(n, stopAuto, { passive: true, once: true }); }); };
      armer();
      iv.addEventListener('ended', function () { if (lu || fiche.hidden) return; var cible = corps.querySelector('.ed'); if (cible) fiche.scrollTo({ top: fiche.scrollTop + cible.getBoundingClientRect().top - fiche.getBoundingClientRect().top - 74, behavior: reduce ? 'auto' : 'smooth' }); });
      /* bouton pour revoir la vidéo depuis le début */
      var rev = document.createElement('button'); rev.type = 'button'; rev.className = 'fiche__revoir'; rev.setAttribute('aria-label', 'Revoir la vidéo');
      rev.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg><span>Revoir</span>';
      rev.addEventListener('click', function () { armer(); fiche.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); iv.currentTime = 0; var r = iv.play(); if (r) r.catch(function () { iv.controls = true; }); });
      sec.appendChild(rev);
      if (!reduce) { var pl = iv.play(); if (pl) pl.catch(function () { iv.controls = true; }); }
    }
    telephone(); demoBureau();
    var film = corps.querySelector('.fiche__video'); if (film) { film.muted = true; if (!reduce) { var lecture = film.play(); if (lecture) lecture.catch(function () { film.controls = true; }); } }
    if (livre) Livre.ouvrir(d);
  });
  /* onglet « Le projet » : le texte s’ouvre à la demande depuis la droite, sur la fiche comme sur l’aperçu */
  function depliant(boite) {
    var onglet = boite.querySelector('.dep__onglet'), page = boite.querySelector('.dep__page');
    function ouvrir(oui) { boite.classList.toggle('is-deplie', oui); onglet.setAttribute('aria-expanded', oui); page.inert = !oui; }
    function refermer() { ouvrir(false); onglet.focus({ preventScroll: true }); }
    onglet.addEventListener('click', function () { ouvrir(!boite.classList.contains('is-deplie')); });
    return { page: page, ouvrir: ouvrir, refermer: refermer, ouvert: function () { return boite.classList.contains('is-deplie'); } };
  }
  var depF = depliant(document.querySelector('.tiroir')), depA = depliant(vue), titre = fiche.querySelector('.fiche__titre');
  /* version mobile : défilement lent automatique (≈ 80 px/s), arrêté dès qu'on la prend en main */
  var phRaf = 0, phT = 0;
  function phoneStop() { cancelAnimationFrame(phRaf); clearTimeout(phT); }
  function telephone() {
    phoneStop(); var sc = fiche.querySelector('.duo__phone .duo__scr'); if (!sc || reduce) return;
    var im = sc.querySelector('img'), pos = 0, last = 0;
    ['pointerdown', 'touchstart', 'wheel'].forEach(function (ev) { sc.addEventListener(ev, phoneStop, { passive: true, once: true }); });
    function step(ts) {
      if (!sc.isConnected || fiche.hidden) return;
      var dt = last ? Math.min(ts - last, 50) : 0; last = ts;
      var max = sc.scrollHeight - sc.clientHeight; pos += dt * .08; sc.scrollTop = Math.min(pos, max);
      if (max <= 0 || pos < max) phRaf = requestAnimationFrame(step);
    }
    function go() { phT = setTimeout(function () { phRaf = requestAnimationFrame(step); }, 500); }
    if (im.complete) go(); else im.addEventListener('load', go, { once: true });
  }
  /* fiche projet : le titre est dans le bandeau, puis le texte en petit, les infos en lignes régulières, puis les visuels */
  /* mots-clés (#) affichés sur chaque projet, pour le référencement */
  function motsCles(d, g) {
    var t = (d.type || '') + ' ' + (d.items || []).join(' '), m = ['directionartistique', 'designgraphique', 'graphiste', 'graphistefreelance', 'montpellier'];
    if (g === 'id') m.push('identitevisuelle', 'branding', 'logo', 'identitedemarque');
    if (g === 'print') m.push('print', 'edition', 'miseenpage');
    if (g === 'ux') m.push('uxdesign', 'uidesign', 'webdesign', 'siteweb');
    if (/affiche/i.test(t)) m.push('affiche', 'posterdesign');
    if (/book|magazine/i.test(t)) m.push('book', 'magazine');
    if (/landing/i.test(t)) m.push('landingpage');
    (d.tools || '').split(/[·,\/]/).forEach(function (o) { o = o.trim().toLowerCase().replace(/[^a-z0-9]/g, ''); if (o) m.push(o); });
    return m.filter(function (x, i) { return m.indexOf(x) === i; });
  }
  /* défilement automatique d'un carrousel ; il s'arrête définitivement dès qu'on le prend en main */
  function autoCarrousel(piste, vertical, pas, nav) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var vu = true, io = window.IntersectionObserver ? new IntersectionObserver(function (e) { vu = e[0].isIntersecting; }) : null; if (io) io.observe(piste);
    var t = setInterval(function () {
      if (!piste.isConnected) return stop();
      if (document.hidden || !vu) return;
      var pos = vertical ? piste.scrollTop : piste.scrollLeft, max = (vertical ? piste.scrollHeight - piste.clientHeight : piste.scrollWidth - piste.clientWidth);
      var to = pos >= max - 2 ? 0 : pos + pas();
      piste.scrollTo(vertical ? { top: to, behavior: 'smooth' } : { left: to, behavior: 'smooth' });
    }, 3200);
    function stop() { clearInterval(t); if (io) io.disconnect(); ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(function (n) { piste.removeEventListener(n, stop); }); if (nav) nav.removeEventListener('click', stop); }
    ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(function (n) { piste.addEventListener(n, stop, { passive: true }); });
    if (nav) nav.addEventListener('click', stop);
  }
  function mettreEnPage(corps, media, d, p) {
    function li(l, v) { return v ? '<div class="ed__r"><dt>' + l + '</dt><dd>' + v + '</dd></div>' : ''; }
    var meta = '<dl class="ed__meta">' + li('Type', esc(d.type)) + li('Missions', (d.items || []).map(esc).join('<br>')) + li('Outils', esc(d.tools || '')) + li('Format', esc(d.format || '')) + '</dl>';
    corps.innerHTML = '<div class="ed"><p class="ed__txt">' + esc(d.desc || '') + '</p>' + meta + '<p class="ed__tags">' + motsCles(d, p && p.g).map(function (x) { return '<span>#' + x + '</span>'; }).join(' ') + '</p><div class="ed__v"></div></div>';
    corps.querySelector('.ed__v').appendChild(media);
    /* un seul visuel : la page peut le mettre à côté du texte au lieu de l'agrandir en dessous */
    var f0 = media.firstElementChild, solo = (media.children.length === 1 && f0.tagName === 'IMG') || (f0 && (f0.tagName === 'VIDEO' || /duo|livre/.test(f0.className)));
    corps.querySelector('.ed').classList.toggle('ed--solo', solo);
    /* projet avec un gif / une vidéo : à côté, un carrousel VERTICAL qui réunit toutes les autres images */
    if (document.body.classList.contains('gal-mode') && media.firstElementChild && media.firstElementChild.tagName === 'VIDEO') {
      var autres = [].slice.call(media.querySelectorAll('img'));
      if (autres.length > 1) {
        var cv = document.createElement('div'); cv.className = 'carv';
        var pv = document.createElement('div'); pv.className = 'carv__piste'; pv.tabIndex = 0; pv.setAttribute('aria-label', 'Images du projet');
        autres.forEach(function (im) { im.loading = 'eager'; im.className = ''; im.removeAttribute('style'); pv.appendChild(im); });
        var nv = document.createElement('div'); nv.className = 'carv__nav';
        nv.innerHTML = '<button type="button" class="car__b" data-d="-1" aria-label="Image précédente"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 15l8-8 8 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg></button><span class="car__n">1 / ' + autres.length + '</span><button type="button" class="car__b" data-d="1" aria-label="Image suivante"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9l8 8 8-8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg></button>';
        [].slice.call(media.children).forEach(function (n) { if (n.tagName !== 'VIDEO') n.remove(); });
        cv.appendChild(pv); cv.appendChild(nv); media.appendChild(cv);
        var nn = nv.querySelector('.car__n');
        var relV = function (k) { return autres[k].offsetTop - autres[0].offsetTop; };
        var courV = function () { var k = 0; for (var q = 0; q < autres.length; q++) if (relV(q) <= pv.scrollTop + 4) k = q; return k; };
        var cibleV = function (dir) { var cur = pv.scrollTop, mx = pv.scrollHeight - pv.clientHeight, t = cur, q; if (dir > 0) { for (q = 0; q < autres.length; q++) if (relV(q) > cur + 4) { t = relV(q); break; } if (t === cur) t = mx; } else { for (q = autres.length - 1; q >= 0; q--) if (relV(q) < cur - 4) { t = relV(q); break; } if (t === cur) t = 0; } return Math.max(0, Math.min(mx, t)); };
        var pasV = function () { return Math.max(1, cibleV(1) - pv.scrollTop); };
        pv.addEventListener('scroll', function () { var fin = pv.scrollTop + pv.clientHeight >= pv.scrollHeight - 3; nn.textContent = (fin ? autres.length : courV() + 1) + ' / ' + autres.length; }, { passive: true });
        nv.addEventListener('click', function (e) { var b = e.target.closest('.car__b'); if (b) pv.scrollTo({ top: cibleV(+b.dataset.d), behavior: 'smooth' }); });
        autoCarrousel(pv, true, pasV, nv);
        pv.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); pv.scrollTo({ top: cibleV(e.key === 'ArrowDown' ? 1 : -1), behavior: 'smooth' }); } });
      }
    }
    /* beaucoup d'images : un carrousel horizontal (flèches, glisser, défilement) au lieu d'une grille */
    if (document.body.classList.contains('gal-mode')) [].forEach.call(media.querySelectorAll('.fiche__row'), function (rg) {
      var ims = [].slice.call(rg.querySelectorAll('img')); if (ims.length < 4) return;
      var car = document.createElement('div'); car.className = 'car';
      var piste = document.createElement('div'); piste.className = 'car__piste'; piste.tabIndex = 0; piste.setAttribute('aria-label', 'Images du projet');
      ims.forEach(function (im) { im.loading = 'eager'; piste.appendChild(im); });
      var nav = document.createElement('div'); nav.className = 'car__nav';
      nav.innerHTML = '<button type="button" class="car__b" data-d="-1" aria-label="Image précédente"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg></button><span class="car__n">1 / ' + ims.length + '</span><button type="button" class="car__b" data-d="1" aria-label="Image suivante"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg></button>';
      car.appendChild(piste); car.appendChild(nav); rg.replaceWith(car);
      var num = nav.querySelector('.car__n');
      function pas() { var a = ims[0], b = ims[1]; return b ? b.offsetLeft - a.offsetLeft : a.offsetWidth; }
      function maj() { var fin = piste.scrollLeft + piste.clientWidth >= piste.scrollWidth - 3; num.textContent = (fin ? ims.length : Math.min(ims.length, Math.round(piste.scrollLeft / (pas() || 1)) + 1)) + ' / ' + ims.length; }
      piste.addEventListener('scroll', maj, { passive: true });
      nav.addEventListener('click', function (e) { var b = e.target.closest('.car__b'); if (b) piste.scrollBy({ left: +b.dataset.d * pas(), behavior: 'smooth' }); });
      piste.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); piste.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * pas(), behavior: 'smooth' }); } });
      autoCarrousel(piste, false, pas, nav);
      /* glisser à la souris */
      var d = null;
      piste.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; d = { x: e.clientX, l: piste.scrollLeft, on: false }; });
      piste.addEventListener('pointermove', function (e) { if (!d) return; var dx = e.clientX - d.x; if (!d.on && Math.abs(dx) > 5) { d.on = true; piste.classList.add('is-glisse'); try { piste.setPointerCapture(e.pointerId); } catch (_) {} } if (d.on) piste.scrollLeft = d.l - dx; });
      function fini() { if (d && d.on) { piste.classList.remove('is-glisse'); piste.scrollTo({ left: Math.round(piste.scrollLeft / (pas() || 1)) * pas(), behavior: 'smooth' }); } d = null; }
      piste.addEventListener('pointerup', fini); piste.addEventListener('pointercancel', fini);
    });
    /* rangée de plusieurs images : même hauteur, bords alignés, rien n'est rogné */
    [].forEach.call(media.querySelectorAll('.fiche__row:not(.fiche__row--5) img'), function (im) {
      function regler() { if (im.naturalWidth) im.style.flexGrow = im.naturalWidth / im.naturalHeight; }
      if (im.complete) regler(); else im.addEventListener('load', regler, { once: true });
    });
  }
  /* version ordinateur d'un site : petite démonstration de quelques secondes (elle descend puis remonte), arrêtée dès qu'on la prend en main */
  var demoRaf = 0, demoT = 0;
  function demoStop() { cancelAnimationFrame(demoRaf); clearTimeout(demoT); demoStops.forEach(function (f) { f(); }); demoStops = []; }
  /* maquettes de sites (ordinateur, avec un écran fixe) : la page défile toute seule sur quelques écrans, puis revient en haut, en boucle ;
     dès qu'on prend la main (molette, souris, doigt, clavier), l'animation s'arrête et on défile soi-même */
  var demoStops = [];
  function demoBureau() {
    demoStop(); if (reduce || innerWidth <= 760) return;
    [].forEach.call(fiche.querySelectorAll('.duo__win .duo__scr, .duo__phone .duo__scr'), function (sc, k) {
      var fin = false, raf = 0, tm = 0, im = sc.querySelector('img');
      function arret() { fin = true; cancelAnimationFrame(raf); clearTimeout(tm); }
      demoStops.push(arret);
      ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(function (ev) { sc.addEventListener(ev, arret, { passive: true, once: true }); });
      function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
      function aller(de, vers, dur, suite) {
        var t0 = performance.now();
        (function f(ts) { if (fin || fiche.hidden) return; var x = Math.min((ts - t0) / dur, 1); sc.scrollTop = de + (vers - de) * ease(x); if (x < 1) raf = requestAnimationFrame(f); else if (suite) suite(); })(t0);
      }
      function boucle() {
        if (fin || fiche.hidden) return;
        var max = Math.min(sc.scrollHeight - sc.clientHeight, sc.clientHeight * 3.4); if (max <= 0) return;
        var dur = max / .11;                                 /* vitesse douce et régulière */
        tm = setTimeout(function () { aller(0, max, dur, function () { tm = setTimeout(function () { aller(max, 0, 1500, function () { tm = setTimeout(boucle, 700); }); }, 900); }); }, 900 + k * 500);
      }
      if (im && !im.complete) im.addEventListener('load', boucle, { once: true }); else boucle();
    });
  }
  var fermeture = 0;
  function videoStop() { [].forEach.call(fiche.querySelectorAll('video'), function (v) { v.pause(); }); }
  function fermer() {
    if (fiche.hidden || fiche.classList.contains('is-closing')) return; phoneStop();
    demoStop(); fiche.classList.add('is-closing');
    fermeture = setTimeout(function () { fiche.classList.remove('is-closing'); fiche.hidden = true; videoStop(); Livre.stop(); if (lastCard) lastCard.focus({ preventScroll: true }); }, reduce ? 0 : 420);
  }
  /* mentions légales et confidentialité : même volet que les projets */
  var legalOuvert = '';
  function ecrireLegal() {
    var t = LEGAL[legalOuvert][document.documentElement.lang === 'en' ? 'en' : 'fr'];
    fiche.querySelector('.fiche__body').innerHTML = '<article class="legal"><h2>' + esc(t.titre) + '</h2><p class="legal__d">' + esc(t.date) + '</p>' + t.s.map(function (sec) {
      return '<section><h3>' + esc(sec[0]) + '</h3>' + sec[1].map(function (x) { return Array.isArray(x) ? '<ul>' + x.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '<p>' + esc(x) + '</p>'; }).join('') + '</section>';
    }).join('') + '</article>';
  }
  [].forEach.call(document.querySelectorAll('[data-legal]'), function (b) {
    b.addEventListener('click', function () {
      openMenu(false); depF.ouvrir(false); phoneStop(); Livre.stop(); clearTimeout(fermeture); legalOuvert = b.dataset.legal; ecrireLegal(); lastCard = b;
      fiche.classList.remove('is-closing'); fiche.classList.add('is-legal'); fiche.setAttribute('aria-label', b.textContent); fiche.hidden = false; fiche.scrollTop = 0; fiche.tabIndex = -1; fiche.focus({ preventScroll: true });
    });
  });
  document.addEventListener('langue', function () { if (!fiche.hidden && fiche.classList.contains('is-legal')) ecrireLegal(); });

  fiche.querySelector('button').addEventListener('click', fermer);
  document.querySelector('.voile').addEventListener('click', function () { if (depF.ouvert()) depF.refermer(); else fermer(); });
  /* un clic n’importe où hors de la carte « Le projet » la replie (sans fermer la fiche) */
  document.addEventListener('click', function (e) {
    [depF, depA].forEach(function (d) {
      if (!d.ouvert() || e.target.closest('.dep') || e.target.closest('.voile')) return;
      d.refermer();
    });
  });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (!fiche.hidden) { if (depF.ouvert()) depF.refermer(); else fermer(); } else if (depA.ouvert()) depA.refermer(); });

  /* services : chaque service s'allume à tour de rôle ; le survol prend la main */
  var sb = document.querySelector('.sb'), sbl = [].slice.call(sb.querySelectorAll('.sb__l a')), sbI = -1, sbHover = false;
  function allumer(a) { sb.classList.toggle('has-on', !!a); sbl.forEach(function (x) { x.classList.toggle('is-on', x === a); }); }
  sbl.forEach(function (a) {
    a.addEventListener('mousemove', function () { sbHover = true; allumer(a); });
    a.addEventListener('mouseleave', function () { sbHover = false; });
    a.addEventListener('focus', function () { sbHover = true; allumer(a); });
    a.addEventListener('blur', function () { sbHover = false; });
    a.addEventListener('click', function () { if (a.dataset.cat) filtrer(a.dataset.cat); });
  });
  setInterval(function () { if (ids[cur] !== 'mes-services' || sbHover || reduce) return; sbI = (sbI + 1) % sbl.length; allumer(sbl[sbI]); }, 700);

  /* changement de langue : le titre animé et les titres en lettres sont reconstruits */
  var bigP = document.querySelector('[data-words]'), bigFr = words.map(function (w) { return w.textContent; }).join(' ');
  document.addEventListener('langue', function (e) {
    reset(); bigP.textContent = ''; words.length = 0;
    (e.detail === 'en' ? 'Every brand has a story to tell. My job is to listen to it, understand it and make it unique.' : bigFr).split(' ').forEach(function (w, i, all) { var s = document.createElement('span'); s.className = 'w'; s.textContent = w; bigP.appendChild(s); if (i < all.length - 1) bigP.appendChild(document.createTextNode(' ')); words.push(s); });
    if (document.querySelector('[data-id="qui-suis-je"].is-on')) play(200);
    fit(); cadrerContact();
  });

  /* contact : le logo en poussière de pixels, qui s'écarte sous le pointeur puis se reforme */
  (function () {
    var page = document.querySelector('[data-id="me-contacter"]'), c = page.querySelector('.poussiere'), x = c.getContext('2d'), place = page.querySelector('.ct__logo');
    var img = new Image(), pts = [], W = 0, H = 0, pas = 5, lx = 0, ly = 0, mx = -999, my = -999, raf = 0, cle = '';
    function visible() { return page.classList.contains('is-on') || page.classList.contains('is-moving'); }
    function taille() {
      var d = window.devicePixelRatio || 1, r = c.getBoundingClientRect(), p = place.getBoundingClientRect();
      var w = c.clientWidth, h = c.clientHeight, lw = Math.round(p.width), lh = Math.round(p.height);
      if (!w || !lw || !img.naturalWidth && !img.complete) return;
      var k = [w, h, lw, d].join();
      if (k !== cle) {
        cle = k; W = w; H = h; c.width = Math.round(W * d); c.height = Math.round(H * d); x.setTransform(d, 0, 0, d, 0, 0);
        pas = lw < 420 ? 4 : lw < 900 ? 5 : 7;   /* grand écran : pixels un peu plus gros, sinon l’animation rame */
        var o = document.createElement('canvas'), q = o.getContext('2d'); o.width = W; o.height = H;
        /* un seul logo, d'un bord à l'autre, au milieu de la page */
        var debout = H > W * 1.3, long = W, large = H;
        /* on mesure la partie réellement dessinée (le fichier a des marges) */
        var m = document.createElement('canvas'), mq = m.getContext('2d'); m.width = long; m.height = Math.round(long * 502.42 / 1315.65); mq.drawImage(img, 0, 0, m.width, m.height);
        var a = mq.getImageData(0, 0, m.width, m.height).data, g = m.width, dr = 0, h0 = m.height, h1 = 0;
        for (var u = 3; u < a.length; u += 4) if (a[u] > 110) { var col = (u >> 2) % m.width, l = (u >> 2) / m.width | 0; if (col < g) g = col; if (col > dr) dr = col; if (l < h0) h0 = l; if (l > h1) h1 = l; }
        var li = dr - g + 1, hi = h1 - h0 + 1;
        /* jamais déformé. Téléphone debout : gros plan, les côtés sortent un peu de l'écran (dessiné depuis le SVG pour rester net) */
        var haut = debout ? Math.round(W * 1.18 * hi / li) : Math.min(H, Math.round(W * hi / li)), zoom = haut / hi, gauche = (W - li * zoom) / 2;
        q.drawImage(img, gauche - g * zoom, (H - haut) / 2 - h0 * zoom, m.width * zoom, m.height * zoom);
        if (debout) pas = 4;
        var px = q.getImageData(0, 0, W, H).data; pts = [];
        for (var j = pas >> 1; j < H; j += pas) for (var i = pas >> 1; i < W; i += pas) if (px[(j * W + i) * 4 + 3] > 110)
          pts.push({ x: i, y: j, px: i, py: j, vx: 0, vy: 0 });   /* les logos sont déjà formés à l’arrivée */
      }
      relancer();
    }
    function image(now) {
      raf = 0; if (!pts.length) return;
      var t = now / 1000, cote = pas - 1;
      x.clearRect(0, 0, W, H);
      for (var n = 0; n < pts.length; n++) {
        var p = pts[n];
        if (reduce) { p.px = p.x; p.py = p.y; }
        else {
          var dx = p.px + lx - mx, dy = p.py + ly - my, d = Math.sqrt(dx * dx + dy * dy) || 1;
          if (d < 90) { p.vx += dx / d * (90 - d) * .06; p.vy += dy / d * (90 - d) * .06; }
          p.vx += (p.x - p.px) * .025; p.vy += (p.y + Math.sin(t * 1.4 - p.x * .02) * 2 - p.py) * .025;
          p.vx *= .84; p.vy *= .84; p.px += p.vx; p.py += p.vy;
        }
        x.fillStyle = Math.abs(p.px - p.x) + Math.abs(p.py - p.y) > 9 ? '#C82B0A' : '#474D50';   /* gris sourd : les coordonnées passent devant */
        x.fillRect(Math.round(lx + p.px), Math.round(ly + p.py), cote, cote);
      }
      if (!reduce && visible() && !document.hidden) raf = requestAnimationFrame(image);
    }
    function relancer() { if (!raf) raf = requestAnimationFrame(image); }
    function viser(e) { var r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }
    function lacher() { mx = my = -999; }
    page.addEventListener('pointermove', viser); page.addEventListener('pointerdown', viser);
    page.addEventListener('pointerleave', lacher); page.addEventListener('pointercancel', lacher);
    page.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') lacher(); });
    page.querySelector('.scroll').addEventListener('scroll', taille, { passive: true });
    window.addEventListener('resize', taille); if (window.ResizeObserver) { var ro = new ResizeObserver(taille); ro.observe(c); ro.observe(place); ro.observe(page.querySelector('.ct__c')); }
    new MutationObserver(function () { if (visible()) taille(); }).observe(page, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', function () { if (visible()) relancer(); });
    document.addEventListener('langue', taille);
    img.onload = taille; img.src = 'media/site/logo-orae.svg';
  })();

  /* les « pages » */
  var pages = [].slice.call(document.querySelectorAll('.page')), ids = pages.map(function (p) { return p.dataset.id; });
  var nav = document.querySelector('.nav');
  var cur = -1, done = 0;
  function show(n) {
    if (n === cur) { if (n === 1) play(100); return; }
    var from = pages[cur], to = pages[n], dir = n > cur ? 1 : -1;
    clearTimeout(done);
    pages.forEach(function (p) { p.classList.remove('is-moving', 'is-on'); p.style.transform = ''; p.style.zIndex = ''; p.inert = p !== to; });
    if (from) {   // l'ancienne et la nouvelle page glissent ensemble, comme un défilement
      from.classList.add('is-on'); to.style.transform = 'translateY(' + dir * 100 + '%)'; to.classList.add('is-moving');
      to.offsetHeight;
      from.classList.add('is-moving'); from.style.transform = 'translateY(' + -dir * 100 + '%)'; to.style.transform = 'translateY(0)';
      done = setTimeout(function () { from.classList.remove('is-on', 'is-moving'); from.style.transform = ''; to.classList.remove('is-moving'); to.style.transform = ''; to.classList.add('is-on'); }, reduce ? 20 : 1150);
    } else to.classList.add('is-on');
    cur = n; if (ids[n] === 'mes-projets') amorcer();
    to.querySelector('.scroll') && (to.querySelector('.scroll').scrollTop = 0);
    nav.classList.toggle('is-dark', n !== 0 && ids[n] !== 'me-contacter' );   /* logo et MENU clairs sur les fonds sombres */ document.querySelector('.ft').dataset.page = ids[n]; nav.classList.toggle('is-services', ids[n] === 'mes-services');
    [].forEach.call(document.querySelectorAll('.menu a'), function (a) { if (a.hash === '#' + ids[n]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (ids[n] === 'mes-projets') { montrer(actif || grid.querySelector('.pj__c:not([hidden])')); } else apStop();
    if (n === 1) play(from ? 800 : 300); else reset();
  }
  var menu = document.querySelector('.menu'), btn = document.querySelector('.nav__btn');
  function openMenu(o) {
    menu.classList.toggle('is-open', o); nav.classList.toggle('is-open', o); btn.setAttribute('aria-expanded', o); btn.textContent = o ? 'Fermer' : 'Menu';
  }
  btn.addEventListener('click', function () { openMenu(!menu.classList.contains('is-open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') openMenu(false); });
  function go(id) { var n = ids.indexOf(id); openMenu(false); fiche.hidden = true; videoStop(); Livre.stop(); show(n < 0 ? 0 : n); }
  [].forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); var id = a.hash.slice(1); if (location.hash !== a.hash) history.pushState(null, '', a.hash); go(id); });
  });
  window.addEventListener('popstate', function () { go(location.hash.slice(1)); });

  /* anciennes adresses du site : on les renvoie vers la bonne section */
  var ancre = location.hash.slice(1), ALIAS = { studio: 'qui-suis-je', designer: 'qui-suis-je', expertise: 'mes-services', projets: 'mes-projets', contact: 'me-contacter' };
  var legal = { 'mentions-legales': 'mentions', confidentialite: 'confidentialite' }[ancre], cat = { 'cat-0': 'print', 'cat-1': 'id', 'cat-2': 'ux' }[ancre];
  if (ALIAS[ancre] || legal || cat) history.replaceState(null, '', '#' + (ALIAS[ancre] || (cat ? 'mes-projets' : 'qui-suis-je')));
  go(location.hash.slice(1));
  if (cat) filtrer(cat);
  if (legal) setTimeout(function () { document.querySelector('[data-legal="' + legal + '"]').click(); }, 0);
})();
