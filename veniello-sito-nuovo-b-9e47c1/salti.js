/* I SALTI da una sezione all'altra del sito (L, 29/12: «non va bene che le schede abbiano sempre la solita animazione»). Modelli: i reel di kopp «7 section transitions» (DhTjvyRBzd3) e «$500 vs $20,000 website» (DheC41MNLh_).
   Con un salto diverso dal primo le sezioni stanno ferme una sull'altra (position:fixed, vedi stile.css [data-tra]) e lo scorrimento dice solo a che punto è il salto: niente soste, la rotella porta sempre avanti. Chi si ferma a metà viene accompagnato alla sezione verso cui andava.
   Il numero 1 è il foglio che sale di sempre (sezioni.js). Uso: var S = Salti(); S.lista; S.scegli(i) per tutte; S.scegli(i, n) solo per arrivare alla sezione n (0 = Lavori); S.prossima(). */
(function () {
  'use strict';
  window.Salti = function () {
    var D = document, radice = D.documentElement, fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, q = function (x) { return D.querySelector(x); }, W, H, giro = 0, scena = q('.scena'), foglio = q('.foglio'), servizi = q('.servizi'), chiusura = q('.chiusura'), pannelli = [].slice.call(D.querySelectorAll('.pannello'));
    // le sezioni che arrivano, con quella che lasciano e il punto della pagina in cui sono al loro posto
    var S = [[q('.palco'), 'Lavori'], [q('.come .tavola'), 'Come lavoriamo'], [pannelli[0], 'Contenuti'], [pannelli[1], 'Presenza digitale'], [pannelli[2], 'Campagne'], [q('.chi-siamo'), 'Chi siamo'], [q('.fondo-pagina'), 'Contatti']].map(function (x, i, t) {
      var telo = D.createElement('div'); telo.className = 'telo'; telo.setAttribute('aria-hidden', 'true'); x[0].appendChild(telo); return { el: x[0], nome: x[1], telo: telo, prima: i ? t[i - 1][0] : foglio, modo: 0 }; });
    var teloCasa = D.createElement('div'); teloCasa.className = 'telo'; teloCasa.style.background = '#F5F4EF'; foglio.appendChild(teloCasa); S.forEach(function (s, i) { s.teloPrima = i ? S[i - 1].telo : teloCasa; });
    function lim(x, a, b) { return Math.min(b, Math.max(a, x)); }
    function tratto(a, b, x) { return lim((x - a) / (b - a), 0, 1); }
    function dolce(u) { return u * u * (3 - 2 * u); }
    function forte(u) { return u < .5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2; }
    function px(v) { return v.toFixed(1) + 'px'; }
    // si scrive uno stile solo quando cambia
    function st(e, p, v) { var m = e._salti || (e._salti = {}); if (m[p] === v) return; m[p] = v; e.style[p] = v; }
    var PROPRI = ['translate', 'scale', 'rotate', 'clipPath', 'maskImage', 'filter', 'opacity'];
    function pulito(e, tranne) { PROPRI.forEach(function (p) { if (!tranne || !(p in tranne)) st(e, p, ''); }); if (tranne) for (var p in tranne) st(e, p, tranne[p]); }

    var lista = [
      { nome: 'Foglio che sale', da: 'com\'è adesso' },
      { nome: 'Diagonale', da: 'kopp, Animated edges', fa: function (k) {
        var e = dolce(k), p = H * .36, g = (1 - e) * H * .16, b = H + p - e * (H + 2 * p) - g; return { n: { translate: '0 ' + px(g), clipPath: 'polygon(0 ' + px(b) + ',100% ' + px(b - p) + ',100% 100%,0 100%)' }, o: { translate: '0 ' + px(-Math.min(e * H * .16, Math.max(0, H - b - g))) } }; } },
      { nome: 'Curva', da: 'kopp, Glowing edge (corridoradvisors.com)', fa: function (k) {
        var e = dolce(k), g = (1 - e) * H * .2, y = H - e * H * 1.37 - g; return { n: { translate: '0 ' + px(g), clipPath: 'ellipse(' + px(W * .8) + ' ' + px(H * 1.6) + ' at 50% ' + px(y + H * 1.6) + ')' }, o: { translate: '0 ' + px(-Math.min(e * H * .2, Math.max(0, H - y - g - H * .36))) } }; } },
      { nome: 'Linguetta che si allarga', da: 'kopp, Expanding panel', fa: function (k) {
        var a = dolce(tratto(0, .42, k)), b = forte(tratto(.3, .92, k)), l = W * .43 * (1 - b), y = H * (1 - .3 * a - .7 * b); return { n: { clipPath: 'inset(' + px(Math.max(0, y)) + ' ' + px(l) + ' 0 ' + px(l) + ')' }, telo: 1 - dolce(tratto(.62, .95, k)), o: {} }; } },
      { nome: 'Riquadro a tutto schermo', da: 'kopp, Fullscreen takeover', fa: function (k) {
        var a = dolce(tratto(0, .45, k)), b = forte(tratto(.32, 1, k)), s = .26 + .74 * b; return { n: { translate: '0 ' + px((1 - a) * H * .66), scale: s.toFixed(5) }, o: { scale: (1 - .08 * k).toFixed(5), filter: 'brightness(' + (1 - .7 * dolce(k)).toFixed(3) + ')' } }; } },
      { nome: 'Nebbia', da: 'kopp, Seamless blend', fa: function (k) {
        var e = dolce(k), y = 100 - e * 190, m = 'linear-gradient(to bottom,transparent ' + (y + 22).toFixed(1) + '%,#000 ' + (y + 88).toFixed(1) + '%)';
        [[12, 34, 46], [38, 26, 34], [63, 40, 50], [88, 30, 38]].forEach(function (c, i) { m += ',radial-gradient(ellipse ' + c[1] + '% ' + c[2] + '% at ' + c[0] + '% ' + (y + 66 + (i % 2 ? 9 : -6)).toFixed(1) + '%,#000 12%,transparent 100%)'; });
        return { n: { maskImage: k > .985 ? '' : m, translate: '0 ' + px((1 - e) * H * .06) }, o: {} }; } },
      { nome: 'Scritta che cresce', da: 'kopp, Typography zoom', scritta: true, fa: function (k) { return { n: { opacity: k > .8 ? '1' : '0' }, telo: 1 - dolce(tratto(.82, 1, k)), scritta: k, vela: dolce(tratto(.02, .2, k)), o: {} }; } },
      { nome: 'Spinta indietro', da: 'kopp, Push-back effect', fa: function (k) {
        var e = dolce(k); return { n: { translate: '0 ' + px((1 - e) * H) }, o: { scale: (1 - .16 * e).toFixed(5), translate: '0 ' + px(-e * H * .04), filter: 'brightness(' + (1 - .72 * e).toFixed(3) + ')' } }; } },
      { nome: 'Pannello inclinato', da: 'kopp, Stacking panels (emblematica.agency)', fa: function (k) {
        var e = dolce(k), r = 1 - forte(tratto(.25, 1, k)); return { n: { translate: px(-(1 - e) * W * 1.12) + ' ' + px((1 - e) * H * .16), rotate: (-9 * r).toFixed(3) + 'deg' }, o: { translate: px(e * W * .07) + ' 0', scale: (1 - .06 * e).toFixed(5), filter: 'brightness(' + (1 - .55 * e).toFixed(3) + ')' } }; } },
      { nome: 'Si alza e scopre', da: 'kopp, Revealing footer (afternow.co)', fa: function (k) {
        var e = dolce(k); return { n: { clipPath: 'inset(' + px((1 - e) * H) + ' 0 0 0)' }, o: { translate: '0 ' + px(-e * H) } }; } }
    ];

    // la scritta: il nome della sezione cresce attorno al punto più pieno di una sua lettera, finché il colore riempie lo schermo
    var tela = D.createElement('canvas'), g = tela.getContext('2d'), fuochi = {}; tela.className = 'scritta-salto'; tela.setAttribute('aria-hidden', 'true'); D.body.appendChild(tela);
    function fuoco(nome) {
      if (fuochi[nome]) return fuochi[nome]; var c = D.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), F = 100, i, j; x.font = '700 ' + F + 'px Geist'; var w = Math.ceil(x.measureText(nome).width) + 4, h = 140; c.width = w; c.height = h; x.font = '700 ' + F + 'px Geist'; x.fillText(nome, 2, 100);
      var d = x.getImageData(0, 0, w, h).data, m = new Float32Array(w * h), meglio = 0, px0 = w / 2, py0 = 65;
      for (j = 1; j < h; j++) for (i = 1; i < w - 1; i++) if (d[(j * w + i) * 4 + 3] > 200) m[j * w + i] = Math.min(m[j * w + i - 1] + 1, m[(j - 1) * w + i] + 1, m[(j - 1) * w + i - 1] + 1.41, m[(j - 1) * w + i + 1] + 1.41);
      for (j = h - 2; j > 0; j--) for (i = w - 2; i > 0; i--) { var o = j * w + i; if (!m[o]) continue; m[o] = Math.min(m[o], m[o + 1] + 1, m[o + w] + 1, m[o + w + 1] + 1.41, m[o + w - 1] + 1.41); var v = m[o] - Math.abs(i / w - .5) * 1.5; if (v > meglio) { meglio = v; px0 = i; py0 = j; } }
      return fuochi[nome] = { x: (px0 - 2) / F, y: (py0 - 100) / F, r: Math.max(3, m[py0 * w + px0]) / F, w: (w - 4) / F };
    }
    function scrivi(s, k) {
      if (k === null || k >= .82) { st(tela, 'visibility', 'hidden'); return; } var d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(W * d), h = Math.round(H * d); if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; }
      var f = fuoco(s.nome), F = Math.min(W * .15, W * .8 / f.w), su = dolce(tratto(0, .24, k)), u = tratto(.2, .78, k), fine = Math.hypot(W, H) / (f.r * F) * .75, z = Math.exp(Math.log(fine) * Math.pow(u, 1.35)), fx = (W - f.w * F) / 2 + f.x * F, fy = H / 2 + F * .35 + f.y * F, t = dolce(tratto(0, .7, u)), cx = fx + (W / 2 - fx) * t, cy = fy + (H / 2 - fy) * t + (1 - su) * H * .62;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.fillStyle = s.colore; if (u >= 1) g.fillRect(0, 0, w, h); else { g.setTransform(d * z, 0, 0, d * z, d * cx, d * cy); g.font = '700 ' + F.toFixed(2) + 'px Geist'; g.fillText(s.nome, -f.x * F, -f.y * F); } st(tela, 'visibility', 'visible');
    }

    function posto(i) { return i === 0 ? q('.lavori').offsetTop : i === 1 ? q('.come').offsetTop : i < 5 ? servizi.offsetTop + (i - 2) * H : chiusura.offsetTop + (i - 5) * H; }
    // un poco di margine ai due capi: la sezione arrivata resta intera per qualche tacca
    function quanto(i) { return tratto(.07, .95, 1 - (posto(i) - scrollY) / H); }
    function attivo() { return radice.hasAttribute('data-tra'); }
    function quadro() {
      giro = 0; if (!attivo()) return; var corre = null; S.forEach(function (s, i) { s.k = quanto(i); });
      S.forEach(function (s, i) {
        if (s.k <= 0) { pulito(s.el, { translate: '0 110%' }); st(s.telo, 'opacity', '0'); }
        else if (s.k >= 1) { if (!(S[i + 1] && S[i + 1].k > 0 && S[i + 1].k < 1)) pulito(s.el); st(s.telo, 'opacity', '0'); }
        else { corre = s; var r = (lista[s.modo].fa || lista[7].fa)(s.k); pulito(s.el, r.n); pulito(s.prima, r.o); st(s.teloPrima, 'opacity', (r.vela || 0).toFixed(3)); st(s.telo, 'opacity', (r.telo || 0).toFixed(3)); if (r.scritta === undefined) scrivi(s, null); else scrivi(s, r.scritta); }
      });
      if (!corre) scrivi(null, null); if (!(S[0].k > 0 && S[0].k < 1)) { pulito(foglio); st(teloCasa, 'opacity', '0'); } st(foglio, 'visibility', S[0].k >= 1 ? 'hidden' : ''); st(scena, 'visibility', S[0].k > 0 ? 'hidden' : '');
    }
    function sveglia() { if (!giro) giro = requestAnimationFrame(quadro); }

    // chi si ferma a metà di un salto viene accompagnato dove stava andando; appena tocca qualcosa riprende il comando
    var ultimoY = scrollY, verso = 1, sosta = 0, guida = 0;
    function porta(a, ms) { var io = ++guida, da = scrollY, t0 = performance.now(); if (Math.abs(a - da) < 2) return; (function f(t) { if (io !== guida) return; var u = lim((t - t0) / ms, 0, 1); scrollTo(0, da + (a - da) * (ms > 1000 ? u : dolce(u))); if (u < 1) requestAnimationFrame(f); })(t0); }
    function accompagna() { if (!attivo()) return; for (var i = 0; i < S.length; i++) { var k = quanto(i); if (k > 0 && k < 1) { var avanti = verso > 0 ? k > .1 : k > .9; porta(Math.round(posto(i) - (avanti ? 0 : H)), 350 + 550 * (avanti ? 1 - k : k)); return; } } }
    addEventListener('scroll', function () { var y = scrollY; if (y !== ultimoY) verso = y > ultimoY ? 1 : -1; ultimoY = y; clearTimeout(sosta); sosta = setTimeout(accompagna, 260); sveglia(); }, { passive: true });
    ['wheel', 'pointerdown', 'keydown', 'touchstart'].forEach(function (e) { addEventListener(e, function () { guida++; }, { passive: true }); });
    function misura() { W = radice.clientWidth; H = innerHeight; S.forEach(function (s) { s.colore = getComputedStyle(s.el).backgroundColor; s.telo.style.background = s.colore; }); sveglia(); }
    addEventListener('resize', misura); addEventListener('load', misura); misura();

    function scegli(m, n) {
      S.forEach(function (s, i) { if (n === undefined || n === i) s.modo = m; }); var serve = !fermo && S.some(function (s) { return s.modo > 0; });
      if (serve) radice.setAttribute('data-tra', ''); else { radice.removeAttribute('data-tra'); S.forEach(function (s) { pulito(s.el); st(s.telo, 'opacity', '0'); }); pulito(foglio); st(teloCasa, 'opacity', '0'); st(foglio, 'visibility', ''); st(scena, 'visibility', ''); scrivi(null, null); }
      misura(); dispatchEvent(new Event('scroll'));
    }
    // per i pulsanti di prova: fa vedere il salto andando alla sezione dopo (dall'ultima si torna indietro di una)
    function prossima() { misura(); var i = 0; while (i < S.length && posto(i) <= scrollY + 4) i++; if (i >= S.length) { i = S.length - 1; scrollTo(0, posto(i) - H); } else if (scrollY < posto(i) - H - 4 || scrollY > posto(i) - H + 4) scrollTo(0, posto(i) - H); setTimeout(function () { porta(Math.round(posto(i)), 1700); }, 120); }
    return { lista: lista, scegli: scegli, quale: function (n) { return S[n || 0].modo; }, prossima: prossima, posto: posto, quanto: quanto, sezioni: S.map(function (s) { return s.nome; }) };
  };
})();
