/* Page Projets : la liste imprimée comme un ticket de caisse. Un clic ouvre la page du projet. */
(function () {
  var pj = document.querySelector('[data-id="mes-projets"] .pj'); if (!pj) return;
  /* rubrique, clé du filtre de la page Services, projets [id, nom] */
  var R = [
    ['Identité visuelle', 'id', [['megaera', 'Compagnie Megaera'], ['reborn-mockup', 'Reborn'], ['drop-3d', 'Drop']]],
    ['Web design', 'ux', [['megaera-site', 'Compagnie Megaera'], ['obscura', 'Obscura'], ['site-lumina', 'Lumina'], ['site-deco', 'Alma']]],
    ['Affiches', 'affiches', [['feel-lonely', 'I feel lonely'], ['breath-2', 'Breath'], ['poster05', 'Festival'], ['affiche-2', 'Game Over'], ['affiche-3', 'Oxytocine'], ['noir', 'Noir Expo'], ['cobra', 'Armanoïde']]],
    ['Édition', 'print', [['ostal-book', 'Book Atelier Ostal'], ['louis-book', 'Book Chef Louis'], ['camille-book', 'Book Photo Camille']]],
    ['Motion design', 'motion', [['motion-logo', 'Logo en pixels'], ['motion-fond', 'Collage animé'], ['motion-guepard', 'Course en ASCII']]]
  ];
  var L = 44, n = 0;   /* largeur du ticket, en caractères */
  var rep = function (c, k) { return new Array(k + 1).join(c); };
  var deux = function (i) { return (i < 10 ? '0' : '') + i; };
  /* deux largeurs : 44 caractères (téléphone) ; sur ordinateur, trois colonnes de C caractères */
  var C = 34, G = 3 * C + 8;
  var deuxTailles = function (f, etroit, large) { return '<span class="tk-e">' + f(etroit || L) + '</span><span class="tk-g">' + f(large || G) + '</span>'; };
  var titre = function (w) { var reste = w - 9; return rep('*', Math.floor(reste / 2)) + ' PROJETS ' + rep('*', Math.ceil(reste / 2)); };
  var plein = function (c) { return deuxTailles(function (w) { return rep(c, w); }); };
  var html = '<p class="tk-f" aria-hidden="true">' + deuxTailles(titre) + '</p><h2 class="tk-h">Projets</h2><p class="tk-f" aria-hidden="true">' + plein('*') + '</p><div class="tk-cols">';
  R.forEach(function (r, k) {
    if (k === 0 || k === 2 || k === 3) html += '<div>';   /* identité et web | affiches | édition et motion */
    html += '<h3 data-g="' + r[1] + '">' + r[0] + '</h3><ul>' + r[2].map(function (p) {
      var debut = deux(++n) + ' ' + p[1] + ' ';
      var etat = p[0] === 'megaera-site' ? 'EN COURS' : 'VOIR';   /* site pas encore fait */
      var ligne = debut + '<i aria-hidden="true">' + deuxTailles(function (w) { return rep('.', w - debut.length - etat.length - 1); }, L, C) + '</i> ' + etat;
      return '<li>' + (etat === 'VOIR' ? '<a class="tk-l" href="projet.html?id=' + p[0] + '">' + ligne + '</a>' : '<span class="tk-l tk-off">' + ligne + '</span>') + '</li>';
    }).join('') + '</ul>';
    if (k === 1 || k === 2 || k === R.length - 1) html += '</div>';
  });
  html += '</div><p class="tk-f tk-trait" aria-hidden="true">' + plein('-') + '</p><p class="tk-total"><span>Total :</span><span>' + n + ' PROJETS</span></p>';

  var tk = document.createElement('div'); tk.className = 'tk'; tk.tabIndex = 0; tk.innerHTML = '<div class="tk-p">' + html + '</div>';
  pj.classList.add('has-tk'); pj.appendChild(tk);

  /* les liens de la page Services (Édition, Logo…) amènent à la bonne rubrique */
  var vrai = pj.querySelector('.pj__fil');
  new MutationObserver(function () {
    var on = vrai.querySelector('[aria-pressed="true"]'), h = on && tk.querySelector('h3[data-g="' + on.dataset.g + '"]');
    tk.scrollTop = h ? h.offsetTop - 24 : 0;
  }).observe(vrai, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
})();
