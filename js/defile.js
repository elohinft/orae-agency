/* accueil : les textures se succèdent en plein écran derrière le texte */
(function () {
  var home = document.querySelector('.home'), bg = document.querySelector('.home .bg');
  if (!bg) return;
  /* chaque texture a sa couleur, pour le texte, le logo et le menu ; deux couleurs identiques ne se suivent jamais */
  var R = '#E01010', J = '#FFD43B', B = '#F0F0F0', P = '#FF8FC7', U = '#2A4BFF', V = '#D4F53C';
  var suite12 = [[22, V], [8, R], [17, U], [3, R], [9, P], [18, R], [6, U], [5, R], [12, J], [2, R], [11, U], [4, B], [21, J]];
  function teinter(i) { document.documentElement.style.setProperty('--accueil', suite12[i][1]); }
  teinter(0);
  var vues = suite12.map(function (v, i) {
    var n = v[0];
    var im = new Image(); im.alt = ''; im.decoding = 'async'; im.dataset.src = 'media/site/fonds/' + n + '.jpg?v=2';
    if (!i) { im.src = im.dataset.src; im.className = 'is-la'; }
    bg.append(im); return im;
  });
  var k = 0;

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  /* les images suivantes se chargent une fois la page affichée ; on ne passe qu'à une image prête */
  function charger() { vues.forEach(function (im) { if (!im.getAttribute('src')) im.src = im.dataset.src; }); }
  if (document.readyState === 'complete') charger(); else addEventListener('load', charger);
  setInterval(function () {
    var suite = vues[(k + 1) % vues.length];
    if (document.hidden || !suite.complete || !suite.naturalWidth || !home.getBoundingClientRect().width) return;
    vues[k].classList.remove('is-la'); suite.classList.add('is-la'); k = (k + 1) % vues.length; teinter(k);
  }, 650);
})();
