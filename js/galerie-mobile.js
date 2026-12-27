/* TEST (non publié) : galerie des projets version mobile — ?galerie=b, téléphone seulement.
   Deux colonnes décalées, chaque vignette garde la proportion de son visuel ; au toucher, le visuel remplit l'écran puis la page projet s'ouvre. */
(function () {
  if (!window.matchMedia('(max-width: 900px)').matches) return;
  var P = window.PROJETS || [], reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var page = document.querySelector('[data-id="mes-projets"]'), pj = page.querySelector('.pj'), fil = pj.querySelector('.pj__fil');
  var fiche = document.querySelector('.fiche'), boutons = [].slice.call(pj.querySelectorAll('.pj__c'));
  if (!P.length || !boutons.length) return;
  document.body.classList.add('galm-mode');
  /* la liste est un ticket en texte : on ne fabrique plus cette galerie, cachée, qui chargeait toutes les images */
  if (pj.hasAttribute('data-ticket')) { pj.classList.add('has-galm'); return; }
  var VISUEL = { 'megaera': 'media/portfolio/megaera-ecran-logo-card.webp', 'megaera-site': 'media/portfolio/megaera-logotype-pop.webp' };
  function vis(i) { return VISUEL[P[i].id] || P[i].src; }
  function nom(p) { return p.d.title.split(' - ')[0]; }
  function esc(t) { return String(t || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var gal = document.createElement('div'); gal.className = 'galm'; pj.classList.add('has-galm'); pj.appendChild(gal);
  var zoom = null;

  function tmp0(h) { var d = document.createElement('div'); d.innerHTML = h; return d; }
  /* l'ordre des projets est tiré au hasard à chaque visite (et à chaque changement de rubrique) */
  var ordre = [];
  function melanger() { ordre = P.map(function (_, i) { return i; }); for (var k = ordre.length - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)), t = ordre[k]; ordre[k] = ordre[r]; ordre[r] = t; } }
  melanger();
  function creer() {
    var b = fil.querySelector('[aria-pressed="true"]'), g = b ? b.dataset.g : 'all', html = '';
    ordre.forEach(function (i) {
      var p = P[i]; if (g !== 'all' && p.g !== g) return;
      var soon = p.d && p.d.soon;
      html += '<button type="button" class="galm__c' + (soon ? ' is-soon' : '') + '" data-i="' + i + '"' + (soon ? ' disabled' : '') + ' aria-label="' + esc(nom(p)) + '"><img src="' + esc(vis(i)) + '" alt="" loading="lazy" decoding="async"><span>' + esc(nom(p)) + '</span></button>';
    });
    /* grille régulière, toutes les cases de même taille, dernière rangée centrée ; peu de projets = vignettes plus grandes et plus d'air */
    var items = [].slice.call(tmp0(html).children), n = items.length, c = n <= 4 ? Math.max(n, 1) : n <= 6 ? 3 : 4;
    gal.style.setProperty('--gc', c);
    gal.style.setProperty('--gh', (n <= 4 ? 96 : n <= 6 ? 120 : 82) + 'px');
    gal.style.setProperty('--gg', (n <= 6 ? 30 : 18) + 'px');
    gal.textContent = '';
    while (items.length) {
      var rg = document.createElement('div'); rg.className = 'galm__r';
      items.splice(0, c).forEach(function (it) { rg.appendChild(it); });
      gal.appendChild(rg);
    }
  }
  gal.addEventListener('click', function (e) {
    var c = e.target.closest('.galm__c'); if (!c) return;
    /* sur téléphone : pas d'animation, la page projet s'ouvre directement */
    boutons[+c.dataset.i].click();
  });
  fil.addEventListener('click', function () { melanger(); setTimeout(creer, 0); });
  creer();
})();
