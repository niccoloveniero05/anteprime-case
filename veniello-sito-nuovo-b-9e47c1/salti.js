/* I SALTI da una sezione all'altra del sito (L, 29/12: «non va bene che le schede abbiano sempre la solita animazione»). Modelli: i reel di kopp «7 section transitions» (DhTjvyRBzd3) e «$500 vs $20,000 website» (DheC41MNLh_).
   Le sezioni stanno ferme una sull'altra (position:fixed, vedi stile.css [data-tra]) e lo scorrimento dice solo a che punto è il salto: niente soste, la rotella porta sempre avanti. Chi si ferma a metà viene accompagnato alla sezione verso cui andava.
Gli altri salti provati e i pulsanti stanno in _versioni/41-dieci-salti-coi-pulsanti. Uso: Salti(). */
(function () {
  'use strict';
  window.Salti = function () {
    var D = document, radice = D.documentElement, fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, q = function (x) { return D.querySelector(x); }, W, H, Hs, giro = 0, scena = q('.scena'), foglio = q('.foglio'), servizi = q('.servizi'), chiusura = q('.chiusura'), pannelli = [].slice.call(D.querySelectorAll('.pannello'));
    // le sezioni che arrivano, con quella che lasciano e il punto della pagina in cui sono al loro posto
    var S = [[q('.palco'), 'Lavori'], [q('.come .tavola'), 'Come lavoriamo'], [pannelli[0], 'Contenuti'], [pannelli[1], 'Presenza digitale'], [pannelli[2], 'Campagne'], [q('.chi-siamo'), 'Chi siamo'], [q('.fondo-pagina'), 'Contatti']].map(function (x, i, t) {
      var telo = D.createElement('div'); telo.className = 'telo'; telo.setAttribute('aria-hidden', 'true'); x[0].appendChild(telo); return { el: x[0], nome: x[1], telo: telo, prima: i ? t[i - 1][0] : foglio }; });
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
      { nome: 'Diagonale', da: 'kopp, Animated edges', fa: function (k) {
        var e = dolce(k), p = H * .36, g = (1 - e) * H * .16, b = H + p - e * (H + 2 * p) - g; return { n: { translate: '0 ' + px(g), clipPath: 'polygon(0 ' + px(b) + ',100% ' + px(b - p) + ',100% 100%,0 100%)' }, o: { translate: '0 ' + px(-Math.min(e * H * .16, Math.max(0, H - b - g))) } }; } },
      { nome: 'Curva', da: 'kopp, Glowing edge (corridoradvisors.com)', fa: function (k) {
        var e = dolce(k), g = (1 - e) * H * .2, y = H - e * H * 1.37 - g; return { n: { translate: '0 ' + px(g), clipPath: 'ellipse(' + px(W * .8) + ' ' + px(H * 1.6) + ' at 50% ' + px(y + H * 1.6) + ')' }, o: { translate: '0 ' + px(-Math.min(e * H * .2, Math.max(0, H - y - g - H * .36))) } }; } },
      { nome: 'Linguetta che si allarga', da: 'kopp, Expanding panel', fa: function (k) {
        var a = dolce(tratto(0, .42, k)), b = forte(tratto(.3, .92, k)), l = W * .43 * (1 - b), y = H * (1 - .3 * a - .7 * b); return { n: { clipPath: 'inset(' + px(Math.max(0, y)) + ' ' + px(l) + ' 0 ' + px(l) + ')' }, telo: 1 - dolce(tratto(.62, .95, k)), o: {} }; } },
      { nome: 'Spinta indietro', da: 'kopp, Push-back effect', fa: function (k) {
        var e = dolce(k); return { n: { translate: '0 ' + px((1 - e) * H) }, o: { scale: (1 - .16 * e).toFixed(5), translate: '0 ' + px(-e * H * .04), filter: 'brightness(' + (1 - .72 * e).toFixed(3) + ')' } }; } },
      { nome: 'Si alza e scopre', da: 'kopp, Revealing footer (afternow.co)', fa: function (k) {
        var e = dolce(k); return { n: { clipPath: 'inset(' + px((1 - e) * H) + ' 0 0 0)' }, o: { translate: '0 ' + px(-e * H) } }; } },
      // com'era dall'inizio per i contatti: «Chi siamo» si alza col passo della rotella (il nome grande sale un poco dopo, --giu in sezioni.js)
      { nome: 'Si alza e scopre, di prima', da: 'kopp, Revealing footer (afternow.co)', fa: function (k) { return { n: { clipPath: 'inset(' + px((1 - k) * H) + ' 0 0 0)' }, o: { translate: '0 ' + px(-k * H) } }; } }
    ];
    // quale salto per arrivare a ogni sezione (L, 29/12), numeri della lista qui sopra: Lavori linguetta, Come lavoriamo curva, Contenuti spinta, Presenza digitale e Campagne diagonale, Chi siamo si alza e scopre, Contatti come prima
    [2, 1, 3, 0, 0, 4, 5].forEach(function (m, i) { S[i].salto = lista[m]; });


    // Hs = lo schermo più piccolo (con la barra del browser), su cui si conta lo scorrimento; H = quello intero, su cui si disegna
    function posto(i) { return i === 0 ? q('.lavori').offsetTop : i === 1 ? q('.come').offsetTop : i < 5 ? servizi.offsetTop + (i - 2) * Hs : chiusura.offsetTop + (i - 5) * Hs; }
    // un poco di margine ai due capi: la sezione arrivata resta intera per qualche tacca
    function quanto(i) { return tratto(.07, .95, 1 - (posto(i) - scrollY) / Hs); }
    function attivo() { return radice.hasAttribute('data-tra'); }
    function quadro() {
      giro = 0; if (!attivo()) return; S.forEach(function (s, i) { s.k = quanto(i); });
      S.forEach(function (s, i) {
        if (s.k <= 0) { pulito(s.el, { translate: '0 110%' }); st(s.telo, 'opacity', '0'); }
        else if (s.k >= 1) { if (!(S[i + 1] && S[i + 1].k > 0 && S[i + 1].k < 1)) pulito(s.el); st(s.telo, 'opacity', '0'); }
        else { var r = s.salto.fa(s.k); pulito(s.el, r.n); pulito(s.prima, r.o); st(s.telo, 'opacity', (r.telo || 0).toFixed(3)); }
      });
      if (!(S[0].k > 0 && S[0].k < 1)) pulito(foglio); st(foglio, 'visibility', S[0].k >= 1 ? 'hidden' : ''); st(scena, 'visibility', S[0].k > 0 ? 'hidden' : '');
    }
    function sveglia() { if (!giro) giro = requestAnimationFrame(quadro); }

    // chi si ferma a metà di un salto viene accompagnato dove stava andando; appena tocca qualcosa riprende il comando
    var ultimoY = scrollY, verso = 1, sosta = 0, guida = 0;
    function porta(a, ms) { var io = ++guida, da = scrollY, t0 = performance.now(); if (Math.abs(a - da) < 2) return; (function f(t) { if (io !== guida) return; var u = lim((t - t0) / ms, 0, 1); scrollTo(0, da + (a - da) * (ms > 1000 ? u : dolce(u))); if (u < 1) requestAnimationFrame(f); })(t0); }
    function accompagna() { if (!attivo() || W <= 900 || window.sezioni && sezioni.inCorsa()) return; for (var i = 0; i < S.length; i++) { var k = quanto(i); if (k > 0 && k < 1) { var avanti = verso > 0 ? k > .1 : k > .9; porta(Math.round(posto(i) - (avanti ? 0 : Hs)), 350 + 550 * (avanti ? 1 - k : k)); return; } } }
    addEventListener('scroll', function () { var y = scrollY; if (y !== ultimoY) verso = y > ultimoY ? 1 : -1; ultimoY = y; clearTimeout(sosta); sosta = setTimeout(accompagna, 260); sveglia(); }, { passive: true });
    ['wheel', 'pointerdown', 'keydown', 'touchstart'].forEach(function (e) { addEventListener(e, function () { guida++; }, { passive: true }); });
    function misura() { W = radice.clientWidth; Hs = scena.offsetHeight; H = Hs + window.barra(); S.forEach(function (s, i) { s.telo.style.background = i ? getComputedStyle(s.el).backgroundColor : '#000'; }); /* i lavori diventano neri un attimo dopo l'avvio */ metti(); sveglia(); }
    // telefono: una passata del dito = una sezione. Ci pensa il browser (scroll-snap, vedi stile.css): qui si mettono solo i punti dove fermarsi, logo, home e le sette sezioni
    var fermate = [0, 1].concat(S).map(function () { var e = D.createElement('i'); e.className = 'fermata'; e.setAttribute('aria-hidden', 'true'); D.body.appendChild(e); return e; });
    function metti() { fermate.forEach(function (e, i) { e.style.top = (i < 2 ? i * Hs : Math.round(posto(i - 2))) + 'px'; }); }
    addEventListener('resize', misura); addEventListener('load', misura); misura();

    if (!fermo) { radice.setAttribute('data-tra', ''); misura(); }   // con «Riduci movimento» resta il foglio che sale di sezioni.js
    return { posto: posto, quanto: quanto };
  };
})();
