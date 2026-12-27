/* Page Projets : la liste imprimée comme un ticket de caisse. Un clic ouvre la page du projet. */
(function () {
  var pj = document.querySelector('[data-id="mes-projets"] .pj'); if (!pj) return;
  /* rubrique, clé du filtre de la page Services, projets [id, nom] */
  var R = [
    ['Identité visuelle', 'id', [['megaera', 'Compagnie Megaera'], ['reborn-mockup', 'Reborn'], ['drop-3d', 'Drop']]],
    ['Web design', 'ux', [['megaera-site', 'Compagnie Megaera'], ['obscura', 'Obscura'], ['site-lumina', 'Lumina'], ['site-deco', 'Alma']]],
    ['Édition', 'print', [['ostal-book', 'Book Atelier Ostal'], ['louis-book', 'Book Chef Louis'], ['camille-book', 'Book Photo Camille']]],
    ['Affiches', 'affiches', [['feel-lonely', 'I feel lonely'], ['breath-2', 'Breath'], ['poster05', 'Festival'], ['affiche-2', 'Game Over'], ['affiche-3', 'Oxytocine'], ['noir', 'Noir Expo'], ['cobra', 'Armanoïde']]],
    ['Motion design', 'motion', [['motion-logo', 'Logo en pixels'], ['motion-fond', 'Collage animé'], ['motion-guepard', 'Course en ASCII']]]
  ];
  var L = 44, n = 0;   /* largeur du ticket, en caractères */
  var rep = function (c, k) { return new Array(k + 1).join(c); };
  var deux = function (i) { return (i < 10 ? '0' : '') + i; };
  /* filets en deux longueurs : 44 caractères (téléphone) et 96 (ordinateur, deux colonnes) */
  var deuxTailles = function (f) { return '<span class="tk-e">' + f(L) + '</span><span class="tk-g">' + f(96) + '</span>'; };
  var titre = function (w) { var reste = w - 9; return rep('*', Math.floor(reste / 2)) + ' PROJETS ' + rep('*', Math.ceil(reste / 2)); };
  var plein = function (c) { return deuxTailles(function (w) { return rep(c, w); }); };
  var html = '<p class="tk-f" aria-hidden="true">' + deuxTailles(titre) + '</p><h2 class="tk-h">Projets</h2><p class="tk-f" aria-hidden="true">' + plein('*') + '</p><div class="tk-cols">';
  R.forEach(function (r, k) {
    if (k === 0 || k === 3) html += '<div>';   /* gauche : identité, web, édition ; droite : affiches, motion */
    html += '<h3 data-g="' + r[1] + '">' + r[0] + '</h3><ul>' + r[2].map(function (p) {
      var debut = deux(++n) + ' ' + p[1] + ' ';
      var etat = p[0] === 'megaera-site' ? 'EN COURS' : 'VOIR';   /* site pas encore fait */
      var ligne = debut + '<i aria-hidden="true">' + rep('.', L - debut.length - etat.length - 1) + '</i> ' + etat;
      return '<li>' + (etat === 'VOIR' ? '<a class="tk-l" href="projet.html?id=' + p[0] + '">' + ligne + '</a>' : '<span class="tk-l tk-off">' + ligne + '</span>') + '</li>';
    }).join('') + '</ul>';
    if (k === 2 || k === R.length - 1) html += '</div>';
  });
  html += '</div><p class="tk-f tk-trait" aria-hidden="true">' + plein('-') + '</p><p class="tk-total"><span>Total :</span><span>' + n + ' PROJETS</span></p>';

  var tk = document.createElement('div'); tk.className = 'tk'; tk.tabIndex = 0; tk.innerHTML = '<div class="tk-p">' + html + '</div>';
  pj.classList.add('has-tk'); pj.appendChild(tk);

  /* au survol, une petite image du projet se pose au bout de sa ligne (souris seulement) */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var vue = document.createElement('img'); vue.className = 'tk-vue'; vue.alt = ''; vue.setAttribute('aria-hidden', 'true');
    var images = {}; (window.PROJETS || []).forEach(function (p) { images[p.id] = p.src; });
    /* aperçus choisis à la main pour certains projets */
    ['megaera:megaera', 'reborn-mockup:reborn', 'drop-3d:drop', 'camille-book:book-photo', 'ostal-book:ostal', 'feel-lonely:lonely'].forEach(function (x) { var c = x.split(':'); images[c[0]] = 'media/apercu/' + c[1] + '.jpg'; });
    /* motion design : l'aperçu est une petite vidéo en boucle, sans son */
    var film = document.createElement('video'); film.className = 'tk-vue'; film.muted = film.loop = film.playsInline = true; film.setAttribute('aria-hidden', 'true');
    var anime = !matchMedia('(prefers-reduced-motion: reduce)').matches, actif = vue;
    var montrer = function (e) {
      var a = e.target.closest('a.tk-l'); if (!a) return;
      var id = a.getAttribute('href').split('id=')[1], src = images[id]; if (!src) return;
      var el = anime && id.indexOf('motion-') === 0 ? film : vue;
      if (el === film) src = 'media/video/' + id + '-mini.mp4?v=1';
      if (actif !== el) { actif.remove(); actif = el; }
      if (el.getAttribute('src') !== src) { el.classList.remove('is-la'); el.src = src; } else el.classList.add('is-la');
      a.parentNode.appendChild(el);
      if (el === film) film.play().catch(function () {});
    };
    var cacher = function (e) { var a = e.target.closest('a.tk-l'); if (a && !a.contains(e.relatedTarget)) actif.remove(); };
    vue.onload = function () { vue.classList.add('is-la'); };
    film.onloadeddata = function () { film.classList.add('is-la'); };
    tk.addEventListener('mouseover', montrer); tk.addEventListener('mouseout', cacher);
    tk.addEventListener('focusin', montrer); tk.addEventListener('focusout', cacher);
  }

  /* les liens de la page Services (Édition, Logo…) amènent à la bonne rubrique */
  var vrai = pj.querySelector('.pj__fil');
  new MutationObserver(function () {
    var on = vrai.querySelector('[aria-pressed="true"]'), h = on && tk.querySelector('h3[data-g="' + on.dataset.g + '"]');
    tk.scrollTop = h ? h.offsetTop - 24 : 0;
  }).observe(vrai, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
})();
