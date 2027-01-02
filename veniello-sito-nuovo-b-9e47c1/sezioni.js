/* Il resto della pagina, sotto ai lavori: ogni sezione è un foglio che sale sopra a quello prima, come fa «Lavori» sulla home. Il menu ci scorre.
   Come lavoriamo: il banco (.banco) mostra lo stesso pezzo di uno spot nostro nei quattro passi. Va da solo (GIRO) quando si vede; col mouse o con un clic si sceglie il passo. Lo scorrimento NON lo muove: porta sempre alla sezione dopo (L, 28/12). media/metodo.mp4 è un video solo, girato a sinistra e finito a destra, così restano sempre insieme.
   Contatti: sta fermo sotto a tutto, «Chi siamo» si alza e lo scopre; dietro c'è la polvere dell'intro dei reel (polvere.js).
   Uso: Sezioni(lavori) -> {vai(id)}. */
(function () {
  'use strict';
  window.Sezioni = function (lavori) {
    var D = document, fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, foglio = D.querySelector('.foglio'), tavole = [].slice.call(D.querySelectorAll('.tavola')), sali = tavole.filter(function (t) { return !t.classList.contains('fondo-pagina'); }),
      come = D.querySelector('.come'), banco = D.querySelector('.banco'), tela = banco.querySelector('canvas'), pennello = tela.getContext('2d'), passi = [].slice.call(D.querySelectorAll('.passi li')), chi = D.querySelector('.chi-siamo'), fondo = D.querySelector('.fondo-pagina'),
      nomi = ['lavori', 'come-lavoriamo', 'servizi', 'chi-siamo', 'contatti'], H = D.querySelector('.scena').offsetHeight, giro = 0, ultimo = 0, corre = .08, passo = -1, orologio = 0, sopra = -1, fisso = -1, METE = [.08, .4, .585, .95], GIRO = [3.2, 3, 3.8, 4.4], tel = matchMedia('(max-width:900px)'), METE_TEL = [.32, .4, .72, .74], GIRO_TEL = [5, 5, 6, 5],   // METE: dove si ferma il banco a ogni passo; GIRO: secondi per passo
      attiva = -1, polvere = null, provata = false, film = D.createElement('video');
    // nei servizi c'è l'immagine fissa; il video nasce dentro solo quando la pagina è ferma (tanti <video> che compaiono insieme fanno scattare lo scorrimento)
    [].forEach.call(D.querySelectorAll('.servizi video'), function (v) { var q = D.createElement('span'); q.className = 'quadro'; q.style.backgroundImage = 'url("' + v.getAttribute('poster') + '")'; v.parentNode.replaceChild(q, v); v.removeAttribute('poster'); q.film = v; });
    film.muted = film.loop = film.playsInline = true; film.preload = 'none'; film.poster = 'media/metodo.jpg'; var fermoImmagine = new Image();
    tavole.concat(lavori.palco).forEach(function (p) { p.insertBefore(foglio.querySelector('.testa').cloneNode(true), p.firstChild); });
    var menu = [].slice.call(D.querySelectorAll('.testa')).map(function (t) { return [].slice.call(t.querySelectorAll('.sezioni a')); });
    function limite(x, a, b) { return Math.min(b, Math.max(a, x)); }
    function dolce(a, b, x) { x = limite((x - a) / (b - a), 0, 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(2 - 2 * x, 3) / 2; }
    function segna(n) { if (n === attiva) return; attiva = n; menu.forEach(function (m) { m.forEach(function (a, i) { if (i === n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }); }

    function misura() { H = D.querySelector('.scena').offsetHeight; var r = Math.min(devicePixelRatio || 1, 2), b = banco.getBoundingClientRect(), s = tavole[0].getBoundingClientRect().width / tavole[0].offsetWidth || 1; tela.width = Math.min(720, Math.round(banco.offsetWidth * r)); tela.height = Math.round(tela.width * banco.offsetHeight / banco.offsetWidth); logoGrande(); sveglia(); }
    // il nome in fondo va da un margine all'altro
    function logoGrande() { var l = fondo.querySelector('.enorme .logo'), spazio = fondo.querySelector('.enorme').clientWidth; l.style.fontSize = '100px'; l.style.fontSize = (100 * spazio / l.offsetWidth).toFixed(2) + 'px'; }

    // il banco: si legge il testo, sale il girato, una riga lo trasforma nel finito
    function dipingi(k) {
      var w = tela.width, h = tela.height, su = dolce(.20, .30, k), via = dolce(.47, .70, k), f = film.readyState > 1 ? film : fermoImmagine.complete && fermoImmagine.naturalWidth ? fermoImmagine : null; pennello.clearRect(0, 0, w, h);
      if (f && su > 0) {
        var y = (1 - su) * h, x = via * w, sx = 0, sy = 0, sw = 720, sh = 1280;
        // telefono: il video riempie lo schermo, si taglia quello che avanza senza schiacciarlo
        if (tel.matches) { if (w / h < .5625) { sw = 1280 * w / h; sx = (720 - sw) * .5; } else { sh = 720 * h / w; sy = (1280 - sh) * .5; } }
        pennello.drawImage(f, sx, sy, sw, sh, 0, y, w, h);
        if (via > 0) { pennello.save(); pennello.beginPath(); pennello.rect(0, 0, x, h); pennello.clip(); pennello.drawImage(f, 720 + sx, sy, sw, sh, 0, y, w, h); pennello.restore(); if (via < 1) { pennello.fillStyle = '#F5F4EF'; pennello.fillRect(x - 1.5, 0, 3, h); } }
      }
      banco.style.setProperty('--testo', (1 - su).toFixed(3)); banco.style.setProperty('--girato', (su * limite((1 - via) * 5 - .6, 0, 1)).toFixed(3)); banco.style.setProperty('--finito', limite(via * 5 - 1.2, 0, 1).toFixed(3)); banco.style.setProperty('--uscito', dolce(.76, .84, k).toFixed(3));
    }
    function accendiPasso(n) { if (n === passo) return; passo = n; passi.forEach(function (li, i) { li.classList.toggle('ora', i === n); if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); }); banco.classList.toggle('uscito', n === 3); banco.classList.toggle('prima', n === 0); }
    // quale passo tocca: quello sotto al mouse, quello cliccato, o il giro da solo
    function tocca(dt, inVista) {
      var METE_ORA = tel.matches ? METE_TEL : METE, GIRO_ORA = tel.matches ? GIRO_TEL : GIRO;
      if (!inVista) { fisso = -1; if (!sali[0].vede) orologio = 0; } var n = sopra >= 0 ? sopra : fisso;
      if (n >= 0) { orologio = 0; for (var j = 0; j < n; j++) orologio += GIRO_ORA[j]; } else if (fermo) n = 2; else { if (inVista) orologio += dt; var o = orologio % GIRO_ORA.reduce(function (a, b) { return a + b; }), n = 0; while (o >= GIRO_ORA[n]) o -= GIRO_ORA[n++]; if (tel.matches) passi[n].style.setProperty('--pieno', (o / GIRO_ORA[n]).toFixed(3)); }
      accendiPasso(n); var d = METE_ORA[n] - corre, v = d < 0 ? 1.5 : sopra >= 0 || fisso >= 0 ? .7 : tel.matches ? .2 : .36; corre = fermo ? METE_ORA[n] : corre + limite(d, -v * dt, v * dt);
    }
    passi.forEach(function (li, i) { li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { sopra = i; sveglia(); } }); li.addEventListener('pointerleave', function () { if (sopra === i) sopra = -1; sveglia(); }); // telefono: il tocco apre la fase e il giro riparte da lì; col mouse resta ferma su quella scelta
      li.addEventListener('click', function (e) { if (e.target.closest('a')) return; if (tel.matches && !fermo) { fisso = -1; orologio = 0; for (var j = 0; j < i; j++) orologio += GIRO_TEL[j]; } else fisso = i; sveglia(); }); });
    // dove ogni foglio è al suo posto: si conta sulla pagina, così vale anche quando i fogli stanno fermi (salti.js)
    var chiusura = D.querySelector('.chiusura'), pannelli = [].slice.call(D.querySelectorAll('.pannello'));
    function posto(e) { var n = pannelli.indexOf(e); return n >= 0 ? pannelli[0].parentNode.offsetTop + n * H : e === chi ? chiusura.offsetTop : come.offsetTop; }
    function quadro(t) {
      giro = 0; var dt = ultimo ? Math.min(.05, (t - ultimo) / 1000) : .016, ancora = false; ultimo = t;
      // quanto è salito ogni foglio; quello del tutto coperto si spegne
      var su = sali.map(function (e) { return 1 - limite((posto(e) - scrollY) / H, 0, 1); }), scopre = limite((scrollY - chiusura.offsetTop) / H, 0, 1); su.push(scopre);
      sali.forEach(function (e, i) { e.style.setProperty('--s', fermo ? '1' : (.86 + .14 * (1 - Math.pow(1 - su[i], 1.7))).toFixed(5)); var vede = su[i] > 0 && !(su[i + 1] >= 1); e.style.visibility = vede || i < disegnati && su[i] <= 0 ? '' : 'hidden'; e.vede = vede; });
      lavori.vela(su[0]);
      tocca(dt, su[0] > .6 && su[1] < .6);
      var viva = sali[0].vede; if (viva) { if (quieto && film.preload === 'none' && !banco.hasAttribute('data-immagine')) { film.preload = 'auto'; film.src = 'media/metodo.mp4'; } if (!fermoImmagine.src) { fermoImmagine.src = 'media/metodo.jpg'; fermoImmagine.onload = sveglia; } if (quieto && !fermo && film.src && film.paused && !D.hidden) { var p = film.play(); if (p) p.catch(function () { }); } dipingi(corre); if (!fermo) ancora = true; } else if (!film.paused) film.pause();
      // i video dei servizi vanno solo quando si vedono
      sali.slice(1).forEach(function (e) { [].forEach.call(e.querySelectorAll('.quadro'), function (q) { var v = q.film; if (!v.dataset.src) return; if (e.vede && !D.hidden && !fermo) { if (quieto && !v.src) { v.src = v.dataset.src; v.muted = true; q.appendChild(v); } if (quieto && v.paused) { var p = v.play(); if (p) p.catch(function () { }); } } else if (!v.paused) v.pause(); }); });
      // contatti: compare man mano che «Chi siamo» si alza
      fondo.style.visibility = scopre > 0 || disegnati > sali.length ? '' : 'hidden'; if (scopre > 0) accendi(); if (polvere && !fermo) { if (scopre > 0 && !D.hidden) polvere.riparti(); else polvere.ferma(); }
      fondo.style.setProperty('--giu', fermo ? '0px' : ((1 - scopre) * H * .16).toFixed(1) + 'px');
      segna(scopre > .5 ? 4 : su[4] > .5 ? 3 : su[1] > .5 ? 2 : su[0] > .5 ? 1 : lavori.dentro() ? 0 : -1);
      if (ancora && !giro) giro = requestAnimationFrame(quadro); if (!giro) ultimo = 0;
    }
    function sveglia() { if (!giro) giro = requestAnimationFrame(quadro); }

    // la polvere: la freccia è un getto d'aria; appena si scopre passa una folata da sola
    var px = 0, py = 0, pt = 0;
    // costruirla blocca la pagina per un attimo: si fa prima, mentre chi guarda è fermo su una sezione (quiete)
    function prepara() { if (provata) return; provata = true; try { polvere = Polvere(fondo.querySelector('canvas'), { granelli: Math.round(limite(innerWidth * innerHeight * .046, 25000, 123000)) }); } catch (e) { polvere = null; }
      if (!polvere) fondo.querySelector('canvas').remove(); else { polvere.passo(.016); polvere.disegna(); if (!fermo) polvere.ferma(); } }
    var soffiata = false, attesa = 0;
    // QUIETE: avviare un video o costruire la polvere ferma la pagina per un attimo. Si fa solo quando lo scorrimento è fermo; intanto si vede l'immagine fissa
    var quieto = true, disegnati = 0, calma = 0; function quiete() { quieto = false; clearTimeout(attesa); attesa = setTimeout(function () { quieto = true; if (scrollY > dove('lavori') - H * .2 && !fermoImmagine.src) { fermoImmagine.src = 'media/metodo.jpg'; fermoImmagine.decode().then(sveglia, sveglia); } sveglia(); }, 160); clearTimeout(calma); calma = setTimeout(avanti, 700); }
    // il lavoro pesante si fa a pezzi e solo in una pausa vera: prima si disegna una sezione alla volta, fuori dallo schermo, e per ultima la polvere
    function avanti() { if (performance.now() < 2600) { calma = setTimeout(avanti, 300); return; } if (disegnati <= sali.length) { disegnati++; sveglia(); calma = setTimeout(avanti, 260); } else prepara(); }
    addEventListener('scroll', quiete, { passive: true });
    function accendi() {
      prepara(); if (soffiata || !polvere || fermo) return; soffiata = true;
      setTimeout(function () { var t0 = performance.now(), u0 = 0; (function g(t) { var u = limite((t - t0) / 1500, 0, 1), f = function (k) { return [(-.08 + 1.16 * k) * innerWidth, (.42 + .2 * Math.sin(k * 4.4 + .4)) * innerHeight]; }; if (u > u0) { var a = f(u0), b = f(u); polvere.soffio(a[0], a[1], b[0], b[1], .8, (u - u0) * 1.5); u0 = u; } if (u < 1) requestAnimationFrame(g); })(t0); }, 500);
    }
    addEventListener('pointermove', function (e) { var t = performance.now(), d = (t - pt) / 1000; if (polvere && polvere.corre() && pt && d < .12 && d > 0) polvere.soffio(px, py, e.clientX, e.clientY, 1, d); px = e.clientX; py = e.clientY; pt = t; }, { passive: true });

    function casa() { return D.querySelector('.apertura').offsetTop + D.querySelector('.scena').offsetHeight; }   // dove la home è a tutto schermo
    function dove(id) { if (id === 'inizio') return casa(); if (id === 'lavori') return lavori.cima(); if (id === 'contatti') return D.querySelector('.chiusura').offsetTop + H; var e = D.getElementById(id); return e === chi ? D.querySelector('.chiusura').offsetTop : e.offsetTop; }
    var corsaMenu = 0, inCorsa = 0;   // inCorsa: quale viaggio del menu è in moto; intanto salti.js non accompagna
    async function vai(id) {
      var io = ++corsaMenu; await lavori.chiudi(); if (io !== corsaMenu) return; var da = scrollY, a = Math.round(dove(id)), ms = fermo ? 1 : limite(700 + Math.abs(a - da) * .12, 900, 1900), t0 = performance.now(); if (Math.abs(a - da) < 3) return; inCorsa = io; D.documentElement.setAttribute('data-viaggio', '');
      (function g(t) { if (io !== corsaMenu) return; var u = limite((t - t0) / ms, 0, 1); scrollTo(0, da + (a - da) * dolce(0, 1, u)); if (u < 1) requestAnimationFrame(g); else { inCorsa = 0; D.documentElement.removeAttribute('data-viaggio'); var h = D.querySelector('#' + id + ' h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } })(t0);
    }
    ['wheel', 'touchstart'].forEach(function (x) { addEventListener(x, function () { corsaMenu++; D.documentElement.removeAttribute('data-viaggio'); }, { passive: true }); });   // chi scorre mentre il menu lo porta altrove riprende il comando
    D.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.sezioni a,.marchio'); if (!a) return; e.preventDefault(); var n = -1; menu.forEach(function (m) { if (m.indexOf(a) >= 0) n = m.indexOf(a); }); vai(n < 0 ? 'inizio' : nomi[n]); });
    addEventListener('scroll', sveglia, { passive: true }); addEventListener('resize', misura); D.addEventListener('visibilitychange', sveglia); addEventListener('load', misura); addEventListener('wheel', function () { if (calma) { clearTimeout(calma); calma = setTimeout(avanti, 700); } }, { passive: true }); quiete(); if (D.fonts) D.fonts.ready.then(misura); misura();
    // si arriva da lavori.html con index.html#servizi e simili
    if (nomi.indexOf(location.hash.slice(1)) >= 0) addEventListener('load', function () { requestAnimationFrame(function () { scrollTo(0, Math.round(dove(location.hash.slice(1)))); }); });
    return { vai: vai, inCorsa: function () { return inCorsa > 0 && inCorsa === corsaMenu; } };
  };
})();
