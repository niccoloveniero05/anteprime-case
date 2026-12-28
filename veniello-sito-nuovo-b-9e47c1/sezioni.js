/* Come si aprono le sezioni cliccando il menu. Due modi:
   'vetro'  = il vetro scuro si chiude su tutta la pagina e sopra compare la sezione (su telefono un telo scuro sale dal basso);
   'pagine' = la pagina si rimpicciolisce, si scorre di lato fino alla sezione, che poi si ingrandisce.
   Uso: Sezioni('vetro') -> {vai(numero, 0 = home), modo(nome)}. Serve window.copri(da 0 a 1) di index.html. Si torna indietro col logo, con «Torna alla home» o con Esc. */
(function () {
  'use strict';
  window.Sezioni = function (modo) {
    var D = document, foglio = D.querySelector('.foglio'), scatola = D.querySelector('.pagine'), fondale = D.querySelector('.fondale'), pagine = [].slice.call(scatola.children), frase = foglio.querySelector('.frase'), chi = foglio.querySelector('.chi'),
      fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, aperta = 0, occupato = false, dopo = null, GIU = .46, VUOTO = .06;
    pagine.forEach(function (p) { p.insertBefore(foglio.querySelector('.testa').cloneNode(true), p.firstChild); });
    var menu = [].slice.call(D.querySelectorAll('.testa')).map(function (t) { return [].slice.call(t.querySelectorAll('.sezioni a')); });
    function stretto() { return innerWidth <= 900; }
    function dolce(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x < .5 ? 4 * x * x * x : 1 - Math.pow(2 - 2 * x, 3) / 2; }
    function anima(ms, f) { return new Promise(function (ok) { var t0 = performance.now(); if (fermo) ms = 1; (function g(t) { var u = Math.min(1, Math.max(0, (t - t0) / ms)); f(u); if (u < 1) requestAnimationFrame(g); else ok(); })(t0); }); }
    function aspetta(ms) { return new Promise(function (ok) { setTimeout(ok, fermo ? 0 : ms); }); }
    function segna(n) { menu.forEach(function (m) { m.forEach(function (a, i) { if (i === n - 1) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }); }
    function ferma(e) { e.preventDefault(); }
    function blocca(si) { ['wheel', 'touchmove'].forEach(function (x) { (si ? addEventListener : removeEventListener)(x, ferma, { passive: false }); }); }
    // le sezioni si aprono a pagina ferma: se si sta ancora scorrendo, prima si arriva in fondo all'apertura
    function arriva() {
      var s = D.querySelector('.apertura'), fine = Math.floor(s.offsetTop + s.offsetHeight - innerHeight); if (scrollY >= fine - 3) return Promise.resolve();
      scrollTo({ top: fine, behavior: fermo ? 'auto' : 'smooth' }); return new Promise(function (ok) { var t0 = performance.now(); (function g() { if (scrollY >= fine - 3 || performance.now() - t0 > 1500) setTimeout(ok, 250); else requestAnimationFrame(g); })(); });
    }
    // il testo della home sparisce dove passa il vetro, come se ci finisse sotto
    function copri(c) {
      var velo = window.copri(c), x = innerWidth * (.5 - .5 * c); foglio.classList.toggle('tutto', c > (velo ? .24 : .86)); if (velo) return;   // con la scheda «velo» i testi li nasconde la nuvola che torna giù
      [frase, chi].forEach(function (e) { if (!c) { e.style.clipPath = ''; return; } var q = e.getBoundingClientRect(); e.style.clipPath = 'inset(-10% ' + Math.max(0, q.right - x).toFixed(1) + 'px -20% -2%)'; });
    }
    function mostra(n) { var p = pagine[n - 1]; p.classList.add('viva'); p.offsetWidth; p.classList.add('mostra'); }
    function togli(n) { var p = pagine[n - 1]; p.classList.remove('mostra'); return aspetta(330).then(function () { p.classList.remove('viva'); }); }
    async function vetro(n) {
      if (aperta) await togli(aperta);
      if (n && !aperta) { var detto = false; await anima(1000, function (u) { copri(dolce(0, 1, u)); if (u > .62 && !detto) { detto = true; mostra(n); } }); }
      else if (n) mostra(n); else await anima(900, function (u) { copri(1 - dolce(0, 1, u)); });
    }
    async function telo(n) {
      var sale = n || aperta, p = pagine[sale - 1], vecchia = n && aperta ? pagine[aperta - 1] : null; p.classList.add('piena', 'viva', 'scuro'); p.style.zIndex = 2; p.offsetWidth; if (n) p.classList.add('mostra');
      await anima(n ? 800 : 650, function (u) { var c = dolce(0, 1, u); if (!n) c = 1 - c; p.style.clipPath = 'inset(' + (100 - 100 * c).toFixed(2) + '% 0 0 0)'; });
      p.style.clipPath = p.style.zIndex = ''; if (!n) p.classList.remove('viva', 'mostra', 'piena', 'scuro'); if (vecchia) vecchia.classList.remove('viva', 'mostra', 'piena', 'scuro');
    }
    function disponi(dove, s) {
      var passo = innerWidth * (1 + VUOTO / GIU) * s; [foglio].concat(pagine).forEach(function (p, i) { p.style.transformOrigin = '50% 50%'; p.style.transform = 'translate3d(' + ((i - dove) * passo).toFixed(2) + 'px,0,0) scale(' + s.toFixed(5) + ')'; });
    }
    async function giostra(n) {
      var da = aperta, giu = stretto() ? .62 : GIU, ms = 1450 + 130 * Math.abs(n - da); fondale.classList.add('viva'); pagine.forEach(function (p) { p.classList.remove('scuro'); p.classList.add('piena', 'viva', 'mostra'); });
      await anima(ms, function (u) { disponi(da + (n - da) * dolce(.16, .84, u), 1 - (1 - giu) * (dolce(0, .42, u) - dolce(.58, 1, u))); });
      if (!n) pulisci(); else pagine.forEach(function (p, i) { if (i !== n - 1) p.classList.remove('viva'); });
    }
    function pulisci() { fondale.classList.remove('viva'); foglio.style.transform = foglio.style.transformOrigin = ''; pagine.forEach(function (p) { p.classList.remove('viva', 'mostra', 'piena', 'scuro'); p.style.transform = p.style.transformOrigin = p.style.clipPath = ''; }); }
    async function vai(n) {
      if (occupato) { dopo = n; return; } if (n === aperta) return; occupato = true;
      if (!aperta) await arriva(); segna(n); blocca(true);
      await (modo === 'pagine' ? giostra(n) : stretto() ? telo(n) : vetro(n));
      aperta = n; blocca(!!n); occupato = false; if (n) pagine[n - 1].querySelector('h2').focus({ preventScroll: true });
      if (dopo !== null) { var x = dopo; dopo = null; vai(x); }
    }
    D.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('.sezioni a,.marchio,.torna'); if (!a) return; var n = 0; menu.forEach(function (m) { if (m.indexOf(a) >= 0) n = m.indexOf(a) + 1; });
      if (!n && !aperta) return; e.preventDefault(); vai(n);
    });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && aperta) vai(0); });
    addEventListener('resize', function () { if (aperta && !occupato && modo === 'pagine') disponi(aperta, 1); });
    return { vai: vai, modo: function (m) { if (aperta) { if (modo === 'vetro' && !stretto()) copri(0); pulisci(); aperta = 0; segna(0); blocca(false); } modo = m; } };
  };
})();
