/* accueil : les textures se succèdent en plein écran derrière le texte */
(function () {
  var home = document.querySelector('.home'), bg = document.querySelector('.home .bg');
  if (!bg) return;
  /* l'ordre alterne les textures claires et sombres */
  var vues = [1, 5, 10, 3, 7, 8, 12, 4, 6, 11, 9, 2].map(function (n, i) {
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
    vues[k].classList.remove('is-la'); suite.classList.add('is-la'); k = (k + 1) % vues.length;
  }, 650);
})();
