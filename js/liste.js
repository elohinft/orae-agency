/* Page Projets : tous les projets écrits, sans image. Un clic ouvre la page du projet. */
(function () {
  var pj = document.querySelector('[data-id="mes-projets"] .pj'); if (!pj) return;
  /* id, rubrique, nom */
  var L = [['megaera','id','Compagnie Megaera'],['obscura','ux','Obscura'],['camille-book','print','Book Camille'],['poster05','print','Festival'],
    ['site-lumina','ux','Lumina'],['ostal-book','print','Atelier Ostal'],['reborn-mockup','id','Reborn'],['site-deco','ux','Alma'],['breath-2','print','Breath'],
    ['louis-book','print','Book Louis'],['affiche-2','print','Game Over'],['affiche-3','print','Oxytocine'],['cobra','print','Armanoïde'],
    ['megaera-site','ux','Megaera · Site web',1],['noir','print','Noir Expo'],['drop-3d','id','Drop']];
  var vrai = pj.querySelector('.pj__fil');
  var fil = document.createElement('div'); fil.className = 'li-fil'; fil.setAttribute('role', 'group'); fil.setAttribute('aria-label', 'Filtrer les projets');
  var ul = document.createElement('ul'); ul.className = 'li';
  pj.classList.add('has-li'); pj.appendChild(fil); pj.appendChild(ul);
  var filtre = 'all';
  function poser() {
    ul.innerHTML = L.filter(function (r) { return filtre === 'all' || r[1] === filtre; }).map(function (r) {
      return r[3] ? '<li><span class="li-p is-soon">' + r[2] + ' · en cours</span></li>'
                  : '<li><a class="li-p" href="projet.html?id=' + r[0] + '">' + r[2] + '</a></li>';
    }).join('');
    [].forEach.call(fil.children, function (b) { b.setAttribute('aria-pressed', b.dataset.g === filtre); });
  }
  /* les filtres reprennent les boutons d'origine : mêmes libellés (FR/EN) et les liens de la page Services continuent de marcher */
  function filtres() {
    fil.innerHTML = '';
    [].forEach.call(vrai.querySelectorAll('button'), function (v) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.g = v.dataset.g; b.innerHTML = v.innerHTML;
      var n = L.filter(function (r) { return v.dataset.g === 'all' || r[1] === v.dataset.g; }).length, s = b.querySelector('sup'); if (s) s.textContent = (n < 10 ? '0' : '') + n;
      b.onclick = function () { v.click(); }; fil.appendChild(b);
    });
    var on = vrai.querySelector('[aria-pressed="true"]'); if (on) filtre = on.dataset.g;
    poser();
  }
  new MutationObserver(filtres).observe(vrai, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-pressed'] });
  filtres();
})();
