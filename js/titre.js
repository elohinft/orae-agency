/* accueil : ondulation à plat du grand titre, repeint dans un canevas puis déformé autour du pointeur */
window.Ondulation = (function () {
  return null;   /* ondulation désactivée : le titre reste un simple texte, sans effet au survol */
  var home = document.querySelector('.home'), titre = document.querySelector('.hero svg'), c = document.createElement('canvas'), gl = !window.matchMedia('(prefers-reduced-motion: reduce)').matches && c.getContext('webgl');
  if (!gl) return null;
  c.className = 'pli'; c.setAttribute('aria-hidden', 'true'); home.appendChild(c);
  var txt = document.createElement('canvas'), x = txt.getContext('2d'), d = 1, W = 0, H = 0, T = 200, pret = false;
  function sh(type, src) { var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; }
  var pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 v; void main(){ v = vec2(a.x*.5+.5, .5-a.y*.5); gl_Position = vec4(a,0.,1.); }'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision highp float; varying vec2 v; uniform sampler2D t; uniform vec2 res, m; uniform float R, F; float ease(float k){ return k<.5 ? 4.*k*k*k : 1.-pow(-2.*k+2.,3.)/2.; } void main(){ vec2 p = v*res; float k = clamp(1.-distance(p,m)/R, 0., 1.); gl_FragColor = texture2D(t, (p + vec2(-.45, .85) * ease(k) * F)/res); }'));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { c.remove(); return null; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
  var a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
  var U = {}; ['res', 'm', 'R', 'F'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
  function peindre() {
    var mx = titre.getScreenCTM(); if (!mx || !titre.getAttribute('viewBox') || !document.fonts.check('900 200px Poppins', 'É')) return;
    d = Math.min(window.devicePixelRatio || 1, 2); W = home.clientWidth; H = home.clientHeight;
    c.width = txt.width = W * d; c.height = txt.height = H * d; gl.viewport(0, 0, c.width, c.height);
    var r = home.getBoundingClientRect(); T = 200 * mx.a;
    x.setTransform(mx.a * d, 0, 0, mx.d * d, (mx.e - r.left) * d, (mx.f - r.top) * d);
    x.font = '900 200px Poppins'; if ('letterSpacing' in x) x.letterSpacing = '-4px';
    x.textAlign = 'center'; x.fillStyle = x.strokeStyle = '#E8E4DA'; x.lineWidth = 7; x.lineJoin = 'round';
    [].forEach.call(titre.querySelectorAll(':scope > text'), function (l) {
      var y = +l.getAttribute('y'), large = l.getComputedTextLength(), mesure = x.measureText(l.textContent).width;
      x.save(); if (mesure) x.scale(large / mesure, 1); x.strokeText(l.textContent, 0, y); x.fillText(l.textContent, 0, y); x.restore();
    });
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, txt);
    pret = true; home.classList.add('has-pli');
  }
  var cible = null, px0 = 0, py0 = 0, vu = 0;
  function viser(e) { var r = home.getBoundingClientRect(); cible = [e.clientX - r.left, e.clientY - r.top]; vu = performance.now(); }
  home.addEventListener('pointermove', viser); home.addEventListener('pointerdown', viser);
  home.addEventListener('pointerleave', function () { cible = null; });
  function boucle(t) {
    requestAnimationFrame(boucle);
    if (!pret || !home.classList.contains('is-on') || document.hidden) return;
    var libre = !cible || t - vu > 2500;   // sans pointeur, l'ondulation se promène seule
    var px = libre ? W * (.5 + .34 * Math.sin(t / 1100)) : cible[0], py = libre ? H * (.48 + .18 * Math.sin(t / 700)) : cible[1];
    px0 += (px - px0) * .12; py0 += (py - py0) * .12;
    gl.uniform2f(U.res, c.width, c.height); gl.uniform2f(U.m, px0 * d, py0 * d); gl.uniform1f(U.R, T * 1.7 * d); gl.uniform1f(U.F, T * .55 * d);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  var attente = 0; window.addEventListener('resize', function () { clearTimeout(attente); attente = setTimeout(peindre, 80); });
  requestAnimationFrame(boucle);
  return peindre;
})();
