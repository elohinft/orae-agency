/* En-tête des pages projet : le même logo et le même menu burger que le site, la flèche retour sous le logo. */
(function () {
  var css = '.barre{position:fixed;inset:0 0 auto;z-index:30;height:84px;display:flex;align-items:center;justify-content:space-between;padding:0 28px;color:#141616;background:#eaeaea;pointer-events:none}'
    + '.barre>*{pointer-events:auto}'
    + '.barre .logo{color:inherit;width:clamp(62px,5.5vw,88px);aspect-ratio:1315.65/502.42;background:currentColor;-webkit-mask:url("media/site/logo-orae.svg") center/contain no-repeat;mask:url("media/site/logo-orae.svg") center/contain no-repeat}'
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
    + '.barre:has(.burger[aria-expanded="true"]){background:#141616;color:#ededed}.panneau{position:fixed;inset:0;z-index:20;background:#141616;color:#ededed;display:flex;flex-direction:column;justify-content:flex-end;padding:84px 28px 72px;font:800 clamp(34px,7vw,56px)/1 Inter,system-ui,sans-serif;text-transform:lowercase;letter-spacing:-.03em}'
    + '.panneau[hidden]{display:none}.panneau a{color:inherit;text-decoration:none;border-top:1px solid rgba(237,237,237,.35);width:6em;padding:.1em 0 .14em;line-height:1.05}.panneau a:last-child{border-bottom:1px solid rgba(237,237,237,.35)}.panneau a:hover{opacity:.4}';
  var s = document.createElement('style'); s.textContent = css; document.head.append(s);
  var tete = document.createElement('div');
  tete.innerHTML = '<header class="barre"><a class="logo" href="index.html" aria-label="ORAE, accueil"></a><button class="burger" type="button" aria-expanded="false" aria-controls="panneau" aria-label="Menu"><i></i><i></i><i></i></button></header>'
    + '<nav class="panneau" id="panneau" aria-label="Menu principal" hidden><a href="index.html#qui-suis-je">Qui suis-je</a><a href="index.html#mes-services">Services</a><a href="index.html#mes-projets">Projets</a><a href="index.html#me-contacter">Contact</a></nav>'
    + '<a class="retour" href="index.html#mes-projets" aria-label="Retour aux projets"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4 4 9l5 5"/><path d="M4 9h10a6 6 0 0 1 0 12h-4"/></svg></a>';
  document.body.prepend.apply(document.body, [].slice.call(tete.children));
  var b = document.querySelector('.burger'), m = document.querySelector('.panneau');
  function ouvrir(o) { b.setAttribute('aria-expanded', o); m.hidden = !o; }
  b.onclick = function () { ouvrir(m.hidden); };
  addEventListener('keydown', function (e) { if (e.key === 'Escape') ouvrir(false); });
})();
