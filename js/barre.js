/* En-tête des pages projet : le même logo et le même menu burger que le site, la flèche retour sous le logo. */
(function () {
  var css = '.barre{position:fixed;inset:0 0 auto;z-index:30;height:84px;display:flex;align-items:center;justify-content:space-between;padding:0 28px;color:#141616;background:#eaeaea;pointer-events:none}'
    + '.barre>*{pointer-events:auto}'
    + '.barre .logo{color:inherit;width:clamp(50px,4.2vw,68px);aspect-ratio:1315.65/502.42;background:currentColor;-webkit-mask:url("media/site/logo-orae.svg") center/contain no-repeat;mask:url("media/site/logo-orae.svg") center/contain no-repeat}'
    + '.burger{position:relative;width:22px;height:12px;border:0;background:none;padding:0;color:inherit;cursor:pointer}'
    + '.burger::before{content:"";position:absolute;inset:-16px -12px}'
    + '.burger i{position:absolute;right:0;height:2px;border-radius:2px;background:currentColor}'
    + '.burger i:nth-of-type(1){top:0;animation:barre 1.9s ease-in-out infinite alternate}'
    + '.burger i:nth-of-type(2){top:5px;animation:barre 1.3s ease-in-out -.9s infinite alternate-reverse}'
    + '.burger i:nth-of-type(3){top:10px;animation:barre 2.4s ease-in-out -1.7s infinite alternate}'
    + '@keyframes barre{from{width:100%}to{width:35%}}'
    + '.burger[aria-expanded="true"] i{animation:none;width:100%}'
    + '.burger[aria-expanded="true"] i:nth-of-type(1){top:5px;rotate:45deg}.burger[aria-expanded="true"] i:nth-of-type(2){opacity:0}.burger[aria-expanded="true"] i:nth-of-type(3){top:5px;rotate:-45deg}'
    + '@media (prefers-reduced-motion:reduce){.burger i{animation:none;width:100%}}'
    + '.retour{position:absolute;top:84px;left:28px;z-index:5;color:#141616;line-height:0;padding:6px;margin:-6px}.retour:hover{opacity:.4}'
    + '.suite{display:flex;justify-content:center;gap:56px;padding:8px 0 36px}.suite a{color:#141616;line-height:0;padding:10px;margin:-10px}.suite a:hover{opacity:.4}'
    + 'body.vit main{min-height:calc(100svh - 80px)}'
    + '.barre:has(.burger[aria-expanded="true"]){background:#1c1b18;color:#ecebdf}.menu[hidden]{display:none}.menu{z-index:20}';
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/menu.css?v=3'; document.head.append(l);
  var s = document.createElement('style'); s.textContent = css; document.head.append(s);
  var tete = document.createElement('div');
  tete.innerHTML = '<header class="barre"><a class="logo" href="index.html" aria-label="ORAE, accueil"></a><button class="burger" type="button" aria-expanded="false" aria-controls="panneau" aria-label="Menu"><i></i><i></i><i></i></button></header>'
    + '<nav class="menu" id="panneau" aria-label="Menu principal" hidden><ol class="menu__l"><li data-n="01"><a href="index.html#mes-services">Services</a></li><li data-n="02"><a href="index.html#mes-projets">Projets</a></li><li data-n="03"><a href="index.html#qui-suis-je">Studio</a></li><li data-n="04"><a href="index.html#processus">Processus</a></li><li data-n="05"><a href="index.html#me-contacter">Contact</a></li></ol><div class="menu__c"><p><span>Une idée en tête ?</span><br><span>Écrivez-moi.</span></p><div class="menu__m"><a href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=orae.agency@gmail.com" target="_blank" rel="noopener">orae.agency@gmail.com</a><a href="tel:+33611252584">+33 6 11 25 25 84</a></div><div class="menu__i"><a href="https://www.instagram.com/orae_agency/" aria-label="Instagram" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><path d="M17.3 6.7h.01"/></svg></a><a href="https://wa.me/33611252584" aria-label="WhatsApp" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 20.5 4.8 16A8.8 8.8 0 1 1 8 19.2z"/><path d="M8.8 8.6c.3-.6.9-.7 1.3-.1l.9 1.6-.8 1c.7 1.4 1.8 2.5 3.200 3.1l.9-.9 1.6.8c.3 1.3-1 2.1-2.200 1.8-2.800-.7-5-3-5.300-5.400-.1-.7 0-1.3.4-1.900z"/></svg></a><a href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=orae.agency@gmail.com" aria-label="Email" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 7 8.5-7"/></svg></a><a href="tel:+33611252584" aria-label="Téléphone"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h3.500l1.800 4.500-2.300 1.500a11 11 0 0 0 7 7l1.500-2.300L21 15.500V19a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg></a></div></div></nav>'
    + '<a class="retour" href="index.html#mes-projets" aria-label="Retour aux projets"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4 4 9l5 5"/><path d="M4 9h10a6 6 0 0 1 0 12h-4"/></svg></a>';
  document.body.prepend.apply(document.body, [].slice.call(tete.children));
  /* précédent / suivant, dans l'ordre de la liste des projets (js/liste.js), en boucle */
  var ordre = ['megaera', 'reborn-mockup', 'drop-3d', 'obscura', 'site-lumina', 'site-deco', 'ostal-book', 'louis-book', 'camille-book',
    'feel-lonely', 'breath-2', 'poster05', 'affiche-2', 'affiche-3', 'noir', 'cobra', 'motion-logo', 'motion-fond', 'motion-guepard'];
  var rang = Math.max(0, ordre.indexOf(new URLSearchParams(location.search).get('id')));
  var fleche = function (sens, nom, trace) {
    return '<a href="projet.html?id=' + ordre[(rang + sens + ordre.length) % ordre.length] + '" aria-label="' + nom + '"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + trace + '</svg></a>';
  };
  var suite = document.createElement('nav'); suite.className = 'suite'; suite.setAttribute('aria-label', 'Autres projets');
  suite.innerHTML = fleche(-1, 'Projet précédent', '<path d="M9 7 4 12l5 5"/><path d="M4 12h16"/>') + fleche(1, 'Projet suivant', '<path d="m15 7 5 5-5 5"/><path d="M20 12H4"/>');
  document.querySelector('main').after(suite);
  var b = document.querySelector('.burger'), m = document.querySelector('.menu');
  function ouvrir(o) { b.setAttribute('aria-expanded', o); m.hidden = !o; }
  b.onclick = function () { ouvrir(m.hidden); };
  addEventListener('keydown', function (e) { if (e.key === 'Escape') ouvrir(false); });
})();
