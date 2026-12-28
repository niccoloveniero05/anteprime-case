/* Il resto della pagina, sotto ai lavori: ogni sezione è un foglio che sale sopra a quello prima, come fa «Lavori» sulla home. Il menu ci scorre.
   Come lavoriamo: il banco (.banco) mostra lo stesso pezzo di uno spot nostro nei quattro passi, seguendo lo scorrimento. media/metodo.mp4 è un video solo, girato a sinistra e finito a destra, così restano sempre insieme.
   Contatti: sta fermo sotto a tutto, «Chi siamo» si alza e lo scopre; dietro c'è la polvere dell'intro dei reel (polvere.js).
   Uso: Sezioni(lavori) -> {vai(id)}. */
(function () {
  'use strict';
  window.Sezioni = function (lavori) {
    var D = document, fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, foglio = D.querySelector('.foglio'), tavole = [].slice.call(D.querySelectorAll('.tavola')), sali = tavole.filter(function (t) { return !t.classList.contains('fondo-pagina'); }),
      come = D.querySelector('.come'), banco = D.querySelector('.banco'), tela = banco.querySelector('canvas'), pennello = tela.getContext('2d'), passi = [].slice.call(D.querySelectorAll('.passi li')), chi = D.querySelector('.chi-siamo'), fondo = D.querySelector('.fondo-pagina'),
      nomi = ['lavori', 'come-lavoriamo', 'servizi', 'chi-siamo', 'contatti'], H = innerHeight, giro = 0, ultimo = 0, corre = 0, q = 0, passo = -1, attiva = -1, polvere = null, provata = false, film = D.createElement('video');
    film.muted = film.loop = film.playsInline = true; film.preload = 'none'; film.poster = 'media/metodo.jpg'; var fermoImmagine = new Image();
    tavole.concat(lavori.palco).forEach(function (p) { p.insertBefore(foglio.querySelector('.testa').cloneNode(true), p.firstChild); });
    var menu = [].slice.call(D.querySelectorAll('.testa')).map(function (t) { return [].slice.call(t.querySelectorAll('.sezioni a')); });
    function limite(x, a, b) { return Math.min(b, Math.max(a, x)); }
    function dolce(a, b, x) { x = limite((x - a) / (b - a), 0, 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(2 - 2 * x, 3) / 2; }
    function segna(n) { if (n === attiva) return; attiva = n; menu.forEach(function (m) { m.forEach(function (a, i) { if (i === n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }); }

    function misura() { H = innerHeight; var r = Math.min(devicePixelRatio || 1, 2), b = banco.getBoundingClientRect(), s = tavole[0].getBoundingClientRect().width / tavole[0].offsetWidth || 1; tela.width = Math.min(720, Math.round(banco.offsetWidth * r)); tela.height = Math.round(tela.width * banco.offsetHeight / banco.offsetWidth); logoGrande(); sveglia(); }
    // il nome in fondo va da un margine all'altro
    function logoGrande() { var l = fondo.querySelector('.enorme .logo'), spazio = fondo.querySelector('.enorme').clientWidth; l.style.fontSize = '100px'; l.style.fontSize = (100 * spazio / l.offsetWidth).toFixed(2) + 'px'; }

    // il banco: si legge il testo, sale il girato, una riga lo trasforma nel finito
    function dipingi(k) {
      var w = tela.width, h = tela.height, su = dolce(.20, .30, k), via = dolce(.47, .70, k), f = film.readyState > 1 ? film : fermoImmagine.complete && fermoImmagine.naturalWidth ? fermoImmagine : null; pennello.clearRect(0, 0, w, h);
      if (f && su > 0) {
        var y = (1 - su) * h, x = via * w; pennello.drawImage(f, 0, 0, 720, 1280, 0, y, w, h);
        if (via > 0) { pennello.save(); pennello.beginPath(); pennello.rect(0, 0, x, h); pennello.clip(); pennello.drawImage(f, 720, 0, 720, 1280, 0, y, w, h); pennello.restore(); if (via < 1) { pennello.fillStyle = '#F5F4EF'; pennello.fillRect(x - 1.5, 0, 3, h); } }
      }
      banco.style.setProperty('--testo', (1 - su).toFixed(3)); banco.style.setProperty('--girato', (su * limite((1 - via) * 5 - .6, 0, 1)).toFixed(3)); banco.style.setProperty('--finito', limite(via * 5 - 1.2, 0, 1).toFixed(3)); banco.style.setProperty('--uscito', dolce(.76, .84, k).toFixed(3));
      var n = Math.min(3, Math.floor(k * 4)); if (n !== passo) { passo = n; passi.forEach(function (li, i) { li.classList.toggle('ora', i === n); }); banco.classList.toggle('uscito', n === 3); }
    }
    function quadro(t) {
      giro = 0; var dt = ultimo ? Math.min(.05, (t - ultimo) / 1000) : .016, ancora = false; ultimo = t;
      // quanto è salito ogni foglio; quello del tutto coperto si spegne
      var su = sali.map(function (e) { return e === chi ? 1 - limite(chi.getBoundingClientRect().top / H, 0, 1) : 1 - limite((e.parentNode === come ? come : e).getBoundingClientRect().top / H, 0, 1); });
      sali.forEach(function (e, i) { e.style.setProperty('--s', fermo ? '1' : (.86 + .14 * (1 - Math.pow(1 - su[i], 1.7))).toFixed(5)); var vede = su[i] > 0 && !(su[i + 1] >= 1); e.style.visibility = vede ? '' : 'hidden'; e.vede = vede; });
      lavori.vela(su[0]);
      var base = scrollY + come.getBoundingClientRect().top, lungo = come.offsetHeight - 2 * H, meta = limite((scrollY - base) / lungo, 0, 1); corre += (meta - corre) * (fermo ? 1 : 1 - Math.exp(-dt * 9)); if (Math.abs(meta - corre) < .0005) corre = meta; else ancora = true;
      var viva = sali[0].vede; if (viva) { if (film.preload === 'none') { film.preload = 'auto'; film.src = 'media/metodo.mp4'; fermoImmagine.src = 'media/metodo.jpg'; fermoImmagine.onload = sveglia; } if (!fermo && film.paused && !D.hidden) { var p = film.play(); if (p) p.catch(function () { }); } dipingi(corre); if (!fermo) ancora = true; } else if (!film.paused) film.pause();
      // i video dei servizi vanno solo quando si vedono
      sali.slice(1).forEach(function (e) { [].forEach.call(e.querySelectorAll('video'), function (v) { if (e.vede && !D.hidden) { if (!v.src) v.src = v.dataset.src; if (!fermo && v.paused) { var p = v.play(); if (p) p.catch(function () { }); } } else if (!v.paused) v.pause(); }); });
      // contatti: compare man mano che «Chi siamo» si alza
      var scopre = 1 - limite(chi.getBoundingClientRect().bottom / H, 0, 1); fondo.style.visibility = scopre > 0 ? '' : 'hidden'; if (scopre > 0) accendi(); if (polvere && !fermo) { if (scopre > 0 && !D.hidden) polvere.riparti(); else polvere.ferma(); }
      fondo.style.setProperty('--giu', fermo ? '0px' : ((1 - scopre) * H * .16).toFixed(1) + 'px');
      segna(scopre > .5 ? 4 : su[4] > .5 ? 3 : su[1] > .5 ? 2 : su[0] > .5 ? 1 : lavori.dentro() ? 0 : -1);
      if (ancora && !giro) giro = requestAnimationFrame(quadro); if (!giro) ultimo = 0;
    }
    function sveglia() { if (!giro) giro = requestAnimationFrame(quadro); }

    // la polvere: la freccia è un getto d'aria; appena si scopre passa una folata da sola
    var px = 0, py = 0, pt = 0;
    function accendi() {
      if (provata) return; provata = true; try { polvere = Polvere(fondo.querySelector('canvas'), { granelli: Math.round(limite(innerWidth * innerHeight * .046, 25000, 123000)) }); } catch (e) { polvere = null; }
      if (!polvere) { fondo.querySelector('canvas').remove(); return; } if (fermo) return;
      setTimeout(function () { var t0 = performance.now(), u0 = 0; (function g(t) { var u = limite((t - t0) / 1500, 0, 1), f = function (k) { return [(-.08 + 1.16 * k) * innerWidth, (.42 + .2 * Math.sin(k * 4.4 + .4)) * innerHeight]; }; if (u > u0) { var a = f(u0), b = f(u); polvere.soffio(a[0], a[1], b[0], b[1], .8, (u - u0) * 1.5); u0 = u; } if (u < 1) requestAnimationFrame(g); })(t0); }, 500);
    }
    addEventListener('pointermove', function (e) { var t = performance.now(), d = (t - pt) / 1000; if (polvere && polvere.corre() && pt && d < .12 && d > 0) polvere.soffio(px, py, e.clientX, e.clientY, 1, d); px = e.clientX; py = e.clientY; pt = t; }, { passive: true });

    function casa() { return D.querySelector('.apertura').offsetTop + D.querySelector('.scena').offsetHeight; }   // dove la home è a tutto schermo
    function dove(id) { if (id === 'inizio') return casa(); if (id === 'lavori') return lavori.cima(); if (id === 'contatti') return D.documentElement.scrollHeight - innerHeight; var e = D.getElementById(id); return e === chi ? D.querySelector('.chiusura').offsetTop : e.offsetTop; }
    var corsaMenu = 0;
    async function vai(id) {
      var io = ++corsaMenu; await lavori.chiudi(); if (io !== corsaMenu) return; var da = scrollY, a = Math.round(dove(id)), ms = fermo ? 1 : limite(700 + Math.abs(a - da) * .12, 900, 1900), t0 = performance.now(); if (Math.abs(a - da) < 3) return;
      (function g(t) { if (io !== corsaMenu) return; var u = limite((t - t0) / ms, 0, 1); scrollTo(0, da + (a - da) * dolce(0, 1, u)); if (u < 1) requestAnimationFrame(g); else { var h = D.querySelector('#' + id + ' h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } })(t0);
    }
    addEventListener('wheel', function () { corsaMenu++; }, { passive: true });   // chi scorre mentre il menu lo porta altrove riprende il comando
    D.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.sezioni a,.marchio'); if (!a) return; e.preventDefault(); var n = -1; menu.forEach(function (m) { if (m.indexOf(a) >= 0) n = m.indexOf(a); }); vai(n < 0 ? 'inizio' : nomi[n]); });
    addEventListener('scroll', sveglia, { passive: true }); addEventListener('resize', misura); D.addEventListener('visibilitychange', sveglia); addEventListener('load', misura); if (D.fonts) D.fonts.ready.then(misura); misura();
    return { vai: vai };
  };
})();
