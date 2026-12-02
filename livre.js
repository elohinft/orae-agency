/* animations de livre reprises du site actuel (pages/projets.html) */
window.Livre = (function () {
  var pj = document.querySelector('.fiche');
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
      /* ---- Book feuilletable ---- */
      var bookOn = false, bkI = 0, bkPages = [], bkLock = false, bkTimer = 0;
      var ARW_L = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4L6.5 10l6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      var ARW_R = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      function bkRender() {
        var els = document.querySelectorAll('#bk .bk__page'), n = els.length;
        els.forEach(function (el, k) {
          var dd = k - bkI;
          el.classList.toggle('is-gone', dd < 0);
          el.classList.toggle('is-far', dd > 5);
          if (dd >= 0) { var m = Math.min(dd, 5); el.style.transform = 'translate(' + (m * 9) + 'px,' + (-m * 9) + 'px)'; el.style.filter = 'brightness(' + (1 - m * .045) + ')'; } else el.style.transform = '';
          el.style.zIndex = dd >= 0 ? (100 - dd) : (10 + k);
        });
        var c = document.getElementById('bkCount'); if (c) c.textContent = (bkI < 9 ? '0' : '') + (bkI + 1) + ' / ' + n;
        var pz = document.getElementById('bkPrevZ'); if (pz) pz.hidden = bkI === 0;
      }
      function bkStep(dir) {
        if (!bkPages.length) return;
        bkI = (bkI + dir + bkPages.length) % bkPages.length;
        bkRender();
      }
      function bkWire(btn, dir) {
        btn.addEventListener('click', function () { clearTimeout(bkTimer); bkLock = true; bkStep(dir); });
        btn.addEventListener('mouseenter', function () {
          if (bkLock) return; clearTimeout(bkTimer);
          bkTimer = setTimeout(function () { bkLock = true; bkStep(dir); }, 380);
        });
        btn.addEventListener('mouseleave', function () { clearTimeout(bkTimer); bkLock = false; });
      }
      function buildBook(d) {
        var old = document.getElementById('bk'); if (old) old.remove();
        bookOn = !!(d.book && d.book.length);
        pj.classList.toggle('pj--book', bookOn);
        document.getElementById('pjImgs').style.display = bookOn ? 'none' : '';
        if (!bookOn) return;
        bkPages = d.book; bkI = 0; bkLock = false; clearTimeout(bkTimer);
        var box = document.createElement('div'); box.className = 'bk'; box.id = 'bk';
        var html = '<div class="bk__stage" id="bkStage">';
        d.book.forEach(function (u, k) { html += '<figure class="bk__page"><img src="' + esc(u) + '" alt="' + esc(d.title) + ' - page ' + (k + 1) + '" decoding="async"' + (k > 1 ? ' loading="lazy"' : '') + ' draggable="false"></figure>'; });
        html += '<button type="button" class="bk__zone bk__zone--prev" id="bkPrevZ" aria-label="Page précédente" hidden></button><button type="button" class="bk__zone bk__zone--next" id="bkNextZ" aria-label="Page suivante"></button></div>';
        html += '<div class="bk__ctrl"><button type="button" class="bk__btn" id="bkPrev" aria-label="Page précédente">' + ARW_L + '</button><span class="bk__n" id="bkCount" aria-live="polite"></span><button type="button" class="bk__btn" id="bkNext" aria-label="Page suivante">' + ARW_R + '</button></div>';
        html += '<p class="bk__hint">' + (window.matchMedia('(hover: none)').matches ? 'Touchez ou glissez pour tourner la page' : 'Survolez le bord de la page ou cliquez pour la tourner') + '</p>';
        box.innerHTML = html;
        document.getElementById('pjViewer').appendChild(box);
        bkWire(document.getElementById('bkNextZ'), 1); bkWire(document.getElementById('bkPrevZ'), -1);
        document.getElementById('bkNext').addEventListener('click', function () { bkStep(1); });
        document.getElementById('bkPrev').addEventListener('click', function () { bkStep(-1); });
        bkRender();
      }
      /* ---- Book A4 3D feuilletable ---- */
      var flipOn = false, fbCur = 0, fbN = 0, fbSheets = [], fbT = [], fbDemo = false, fbRT = 0, fbDrag = null, fbRO = null;
      var FB_L = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4L6.5 10l6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      var FB_R = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      function fbStopAll() { fbT.forEach(clearTimeout); fbT = []; fbDemo = false; clearTimeout(fbRT); if (fbRO) { fbRO.disconnect(); fbRO = null; } fbDrag = null; }
      function fbSize() {
        var v = document.getElementById('pjViewer'); if (!flipOn || !v) return;
        var w = v.clientWidth, h = v.clientHeight; if (!w || !h) return;
        v.style.setProperty('--fbw', Math.max(70, Math.min((w - 28) / 2, (h - 120) * 595 / 842)) + 'px');
        var fb = document.getElementById('fb'); if (fb) fb.style.setProperty('--fbw', v.style.getPropertyValue('--fbw'));
      }
      function fbAngle(i, a, sh) { fbSheets[i].style.transform = 'rotateY(' + a + 'deg)'; fbSheets[i].style.setProperty('--s', sh); }
      function fbUI() {
        var g = function (id) { return document.getElementById(id); };
        if (!g('fbPrev')) return;
        g('fbBook').classList.toggle('is-start', fbCur === 0); g('fbBook').classList.toggle('is-end', fbCur === fbN);
        g('fbZPrev').hidden = fbCur === 0; g('fbZNext').hidden = fbCur === fbN;
        g('fbPrev').disabled = fbCur === 0; g('fbNext').disabled = fbCur === fbN;
        g('fbLbl').textContent = fbCur === 0 ? 'Couverture' : fbCur === fbN ? '4e de couverture' : 'Pages ' + (2 * fbCur) + ' – ' + (2 * fbCur + 1);
      }
      function fbRender() {
        fbSheets.forEach(function (s, i) { var f = i < fbCur; fbAngle(i, f ? -180 : 0, 0); s.style.zIndex = f ? (i + 1) : (fbN - i); });
        fbUI();
      }
      function fbSched() { clearTimeout(fbRT); fbRT = setTimeout(fbRender, 950); }
      function fbTurn(dir) {
        var t = fbCur + dir; if (t < 0 || t > fbN) return;
        var i = dir > 0 ? fbCur : t;
        fbSheets[i].style.zIndex = 1000; fbAngle(i, dir > 0 ? -180 : 0, .1);
        setTimeout(function () { if (fbSheets[i]) fbSheets[i].style.setProperty('--s', 0); }, 450);
        fbCur = t; fbUI(); fbSched();
      }
      function fbStopDemo() { if (!fbDemo) return; fbDemo = false; fbT.forEach(clearTimeout); fbT = []; var r = document.getElementById('fbReplay'); if (r) r.hidden = false; }
      function fbStartDemo() {
        fbT.forEach(clearTimeout); fbT = []; fbDemo = true;
        var r = document.getElementById('fbReplay'); if (r) r.hidden = true;
        var at = function (ms, fn) { fbT.push(setTimeout(function () { if (fbDemo) fn(); }, ms)); }, t = 0, k;
        if (fbCur > 0) { for (k = fbCur; k > 0; k--) { at(t, function () { fbTurn(-1); }); t += 230; } t += 1000; } else t = 1300;
        for (k = 0; k < fbN; k++) { at(t, function () { fbTurn(1); }); t += (k < 3 ? 1500 : 1000); }   // tout le livre, jusqu'à la 4e de couverture
        at(t + 600, function () { fbDemo = false; var rr = document.getElementById('fbReplay'); if (rr) rr.hidden = false; });
      }
      function fbDown(e, dir) {
        if (e.button > 0) return; fbStopDemo();
        var w = document.getElementById('fbStage').getBoundingClientRect().width / 2;
        var i = dir > 0 ? fbCur : fbCur - 1; if (i < 0 || i >= fbN) return;
        fbDrag = { dir: dir, i: i, x0: e.clientX, p: 0, moved: false, w: w };
        fbSheets[i].classList.add('is-drag'); fbSheets[i].style.zIndex = 1000;
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {}
      }
      function fbMove(e) {
        if (!fbDrag) return;
        var dx = e.clientX - fbDrag.x0, p = Math.max(0, Math.min(1, (fbDrag.dir > 0 ? -dx : dx) / (fbDrag.w * 1.1)));
        if (Math.abs(dx) > 5) fbDrag.moved = true;
        fbDrag.p = p; fbAngle(fbDrag.i, fbDrag.dir > 0 ? -180 * p : -180 + 180 * p, Math.sin(p * Math.PI) * .12);
      }
      function fbUp() {
        if (!fbDrag) return; var d = fbDrag; fbDrag = null;
        fbSheets[d.i].classList.remove('is-drag');
        if (!d.moved || d.p > .28) { fbAngle(d.i, d.dir > 0 ? -180 : 0, 0); fbCur += d.dir; fbUI(); }
        else fbAngle(d.i, d.dir > 0 ? 0 : -180, 0);
        fbSched();
      }
      function buildFlip(d) {
        var old = document.getElementById('fb'); if (old) old.remove();
        fbStopAll();
        var v = document.getElementById('pjViewer');
        flipOn = !!(d.flip && d.flip.pages && d.flip.pages.length);
        pj.classList.toggle('pj--flip', flipOn);
        v.style.backgroundImage = flipOn && d.flip.bg ? 'url("' + d.flip.bg + '")' : '';
        v.style.removeProperty('--fbw');
        if (!flipOn) return;
        document.getElementById('pjImgs').style.display = 'none';
        var P = d.flip.pages; fbN = P.length / 2; fbCur = 0; fbSheets = [];
        var h = '<div class="fb__stage" id="fbStage"><div class="fb__book is-start" id="fbBook">';
        for (var i = 0; i < fbN; i++) h += '<div class="fb__sheet"><div class="fb__face"><img src="' + esc(P[2 * i]) + '" alt="' + (i === 0 ? esc(d.title) + ' - couverture' : '') + '" decoding="async" draggable="false"></div><div class="fb__face fb__face--back"><img src="' + esc(P[2 * i + 1]) + '" alt="" decoding="async" draggable="false"></div></div>';
        h += '</div><button type="button" class="fb__zone fb__zone--prev" id="fbZPrev" aria-label="Page précédente" hidden></button><button type="button" class="fb__zone fb__zone--next" id="fbZNext" aria-label="Page suivante"></button></div>';
        h += '<div class="fb__ctrl"><button type="button" class="fb__btn" id="fbPrev" aria-label="Page précédente">' + FB_L + '</button><span class="fb__lbl" id="fbLbl" aria-live="polite"></span><button type="button" class="fb__btn" id="fbNext" aria-label="Page suivante">' + FB_R + '</button></div>';
        h += '<button type="button" class="fb__replay" id="fbReplay" hidden>↻ Revoir l’aperçu</button>';
        h += '<p class="fb__hint">' + (window.matchMedia('(hover: none)').matches ? 'Touchez ou glissez une page pour la tourner' : 'Cliquez ou glissez une page pour la tourner') + '</p>';
        var box = document.createElement('div'); box.className = 'fb'; box.id = 'fb'; box.innerHTML = h; v.appendChild(box);
        fbSheets = [].slice.call(box.querySelectorAll('.fb__sheet'));
        [['fbZNext', 1], ['fbZPrev', -1]].forEach(function (z) {
          var el = document.getElementById(z[0]);
          el.addEventListener('pointerdown', function (e) { fbDown(e, z[1]); });
          el.addEventListener('pointermove', fbMove); el.addEventListener('pointerup', fbUp); el.addEventListener('pointercancel', fbUp);
        });
        document.getElementById('fbNext').addEventListener('click', function () { fbStopDemo(); fbTurn(1); });
        document.getElementById('fbPrev').addEventListener('click', function () { fbStopDemo(); fbTurn(-1); });
        document.getElementById('fbReplay').addEventListener('click', fbStartDemo);
        fbRender(); fbSize();
        if ('ResizeObserver' in window) { fbRO = new ResizeObserver(fbSize); fbRO.observe(v); }
        requestAnimationFrame(fbSize);
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.getElementById('fbReplay').hidden = false; else fbStartDemo();
      }
  function stop() { fbStopAll(); clearTimeout(bkTimer); flipOn = false; bookOn = false; pj.classList.remove('pj--flip', 'pj--book'); }
  document.addEventListener('keydown', function (e) {
    if (pj.hidden || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return; var d = e.key === 'ArrowRight' ? 1 : -1;
    if (flipOn) { fbStopDemo(); fbTurn(d); } else if (bookOn) bkStep(d);
  });
  var sx = 0;
  pj.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  pj.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - sx; if (bookOn && Math.abs(dx) > 55) bkStep(dx < 0 ? 1 : -1); }, { passive: true });
  return { ouvrir: function (d) { buildBook(d); buildFlip(d); }, stop: stop };
})();
