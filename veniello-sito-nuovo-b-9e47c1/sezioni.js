/* Come si va da una parte all'altra del sito col menu.
   «Lavori» sta sotto alla home: ci si scorre (lavori.js). Le altre sezioni sono pagine a lato: la pagina si rimpicciolisce, si scorre di lato fino alla sezione, che poi si ingrandisce («pagine», scelta di L del 28/12; l'altra prova, «vetro», sta in _versioni/29).
   Uso: Sezioni(lavori) -> {vai(numero, 0 = home o lavori), zona(sono nei lavori?)}. Si torna indietro col logo, con «Torna alla home» o con Esc. */
(function () {
  'use strict';
  window.Sezioni = function (lavori) {
    var D = document, foglio = D.querySelector('.foglio'), scatola = D.querySelector('.pagine'), fondale = D.querySelector('.fondale'), pagine = [].slice.call(scatola.children),
      fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, base = foglio, aperta = 0, zona = false, occupato = false, dopo = null, GIU = .46, VUOTO = .06;
    pagine.concat(lavori.palco).forEach(function (p) { p.insertBefore(foglio.querySelector('.testa').cloneNode(true), p.firstChild); });
    var menu = [].slice.call(D.querySelectorAll('.testa')).map(function (t) { return [].slice.call(t.querySelectorAll('.sezioni a')); });
    function stretto() { return innerWidth <= 900; }
    function dolce(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x < .5 ? 4 * x * x * x : 1 - Math.pow(2 - 2 * x, 3) / 2; }
    function anima(ms, f) { return new Promise(function (ok) { var t0 = performance.now(); if (fermo) ms = 1; (function g(t) { var u = Math.min(1, Math.max(0, (t - t0) / ms)); f(u); if (u < 1) requestAnimationFrame(g); else ok(); })(t0); }); }
    function segna(n) { menu.forEach(function (m) { m.forEach(function (a, i) { if (i === n - 1) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }); }   // 1 = Lavori, da 2 in poi le pagine
    function ferma(e) { e.preventDefault(); }
    function blocca(si) { ['wheel', 'touchmove'].forEach(function (x) { (si ? addEventListener : removeEventListener)(x, ferma, { passive: false }); }); }
    function casa() { var s = D.querySelector('.apertura'); return s.offsetTop + D.querySelector('.scena').offsetHeight; }   // dove la home è a tutto schermo
    function scivola(a) {
      var da = scrollY, t0 = performance.now(), ms = fermo ? 1 : Math.min(1300, 500 + Math.abs(a - da) * .7); if (Math.abs(a - da) < 3) return Promise.resolve();
      return new Promise(function (ok) { (function g(t) { var u = Math.min(1, Math.max(0, (t - t0) / ms)); scrollTo(0, da + (a - da) * dolce(0, 1, u)); if (u < 1) requestAnimationFrame(g); else setTimeout(ok, 60); })(t0); });
    }
    // le pagine a lato si aprono da fermi: dalla home o dai lavori, mai a metà strada
    async function arriva() { if (lavori.dentro()) { base = lavori.palco; await lavori.chiudi(); if (scrollY < lavori.cima()) await scivola(lavori.cima()); } else { base = foglio; await scivola(casa()); } }
    function disponi(dove, s) {
      var passo = innerWidth * (1 + VUOTO / GIU) * s; [base].concat(pagine).forEach(function (p, i) { p.style.transformOrigin = '50% 50%'; p.style.transform = 'translate3d(' + ((i - dove) * passo).toFixed(2) + 'px,0,0) scale(' + s.toFixed(5) + ')'; });
    }
    async function giostra(n) {
      var da = aperta, giu = stretto() ? .62 : GIU, ms = 1450 + 130 * Math.abs(n - da); fondale.classList.add('viva'); foglio.style.visibility = base === foglio ? '' : 'hidden'; pagine.forEach(function (p) { p.classList.add('piena', 'viva', 'mostra'); });
      await anima(ms, function (u) { disponi(da + (n - da) * dolce(.16, .84, u), 1 - (1 - giu) * (dolce(0, .42, u) - dolce(.58, 1, u))); });
      if (!n) pulisci(); else pagine.forEach(function (p, i) { if (i !== n - 1) p.classList.remove('viva'); });
    }
    function pulisci() { fondale.classList.remove('viva'); foglio.style.visibility = ''; [foglio, lavori.palco].forEach(function (p) { p.style.transform = p.style.transformOrigin = ''; }); pagine.forEach(function (p) { p.classList.remove('viva', 'mostra', 'piena'); p.style.transform = p.style.transformOrigin = ''; }); }
    // da una pagina a lato si può tornare alla home o ai lavori: mentre è tutto coperto si cambia quello che c'è dietro
    function dietro(nuova) { foglio.style.transform = foglio.style.transformOrigin = lavori.palco.style.transform = lavori.palco.style.transformOrigin = ''; base = nuova; scrollTo(0, nuova === foglio ? casa() : lavori.cima()); }
    async function vai(n, dove) {
      if (occupato) { dopo = [n, dove]; return; } if (n === aperta && !dove) return; occupato = true;
      if (!n && !aperta) { await lavori.chiudi(); await (dove === 'lavori' ? lavori.vai() : scivola(casa())); }
      else {
        if (!aperta) await arriva(); else if (!n) dietro(dove === 'lavori' ? lavori.palco : foglio);
        blocca(true); segna(n ? n + 1 : dove === 'lavori' ? 1 : 0); await giostra(n); aperta = n; blocca(!!n);
      }
      occupato = false; if (n) pagine[n - 1].querySelector('h2').focus({ preventScroll: true }); else segna(zona ? 1 : 0);
      if (dopo) { var x = dopo; dopo = null; vai(x[0], x[1]); }
    }
    D.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('.sezioni a,.marchio,.torna'); if (!a) return; var n = 0; menu.forEach(function (m) { if (m.indexOf(a) >= 0) n = m.indexOf(a) + 1; });
      if (!n && !aperta && !zona) return; e.preventDefault(); if (n > 1) vai(n - 1); else vai(0, n ? 'lavori' : 'home');
    });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && aperta) vai(0, base === foglio ? 'home' : 'lavori'); });
    addEventListener('resize', function () { if (aperta && !occupato) disponi(aperta, 1); });
    return { vai: vai, zona: function (si) { if (si === zona) return; zona = si; if (!aperta && !occupato) segna(si ? 1 : 0); } };
  };
})();
