/* Sezione «Lavori» (modello: «Photo row» del reel di kopp). Il foglio scuro sale sopra alla home ferma; scorrendo, la fila di schede va di lato.
   Clic su una scheda: si allarga a tutto schermo, le altre scendono in miniatura in basso a destra una dopo l'altra. Si chiude con clic, Esc o rotella; frecce per cambiare lavoro.
   Due versioni: 'a' = schede colorate col testo (come sul sito attuale), 'b' = dentro la scheda scorre il video, muto.
   Uso: Lavori('b') -> {versione(nome), vai(), chiudi(), dentro(), palco}. I video stanno in media/lavoro-<nome>.mp4|jpg, i fondi in media/fondo-<nome>.jpg (strumenti/prepara-fondi-lavori.py). */
(function () {
  'use strict';
  window.Lavori = function (versione, media) {
    var D = document, sezione = D.querySelector('.lavori'), palco = sezione.querySelector('.palco'), fila = palco.querySelector('.fila'), racconto = palco.querySelector('.racconto'), conto = palco.querySelector('.conto b'),
      fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, W, H, cw, ch, vuoto, lato, alto, tw, th, tv, corsa, X = 0, su = 0, aperto = -1, sotto = -1, giro = 0, ultimo = 0, blocco = 0, quando = 0, home = null, DURA = 950, RITARDO = 30, LARGO = 1.14;
    function crea(tag, classe, dove) { var e = D.createElement(tag); e.className = classe; if (dove) dove.appendChild(e); return e; }
    var carte = [].slice.call(fila.children).map(function (li, i) {
      var a = li.querySelector('a'), n = li.dataset.n, h = a.querySelector('h3'), c = { li: li, a: a, i: i, n: n, nome: h.innerHTML, tipo: a.querySelector('.tipo').textContent, dice: a.querySelector('.dice').textContent, link: a.href, p: { v: 0 }, e: { v: 0 }, f: { v: 0 }, r: { v: 1 } };
      var nome = h.textContent.replace(/\s+/g, ' ').trim(); a.setAttribute('aria-label', nome + ', ' + c.tipo + '. ' + c.dice); a.textContent = '';
      c.fondo = crea('span', 'fondo', a); c.film = crea('video', 'film', a); c.film.muted = true; c.film.loop = true; c.film.playsInline = true; c.film.preload = 'none'; c.film.setAttribute('muted', ''); c.film.tabIndex = -1; if (fermo) c.film.controls = true;
      c.cartello = crea('span', 'cartello', a); c.cartello.innerHTML = '<span class="dice"></span><svg class="va" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8.5 7H17v8.5"/></svg><span class="piede"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.4"/><circle cx="12" cy="12" r="4.3"/><circle cx="17.4" cy="6.6" r=".6"/></svg><i></i><span><b></b><span></span></span></span>';
      c.cartello.querySelector('.dice').textContent = c.dice; c.cartello.querySelector('b').textContent = nome; c.cartello.querySelector('.piede>span>span').textContent = c.tipo;
      c.nota = crea('p', 'nota', li); c.nota.innerHTML = '<b></b><span></span>'; c.nota.firstChild.textContent = nome; c.nota.lastChild.textContent = c.tipo; c.nota.setAttribute('aria-hidden', 'true');
      a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (e.detail) a.blur(); if (aperto === i) chiudi(); else apri(i); });
      a.addEventListener('pointerenter', function () { c.caldo = true; prepara(c); sveglia(); }); a.addEventListener('pointerleave', function () { c.caldo = false; sveglia(); });
      a.addEventListener('focus', function () { if (aperto < 0 && a.matches(':focus-visible')) scrollTo({ top: posto(i), behavior: fermo ? 'auto' : 'smooth' }); });
      return c;
    }), N = carte.length;
    function tra(a, b, x) { return a + (b - a) * x; }
    function morbida(u) { return 1 - Math.pow(1 - u, 4.2); }
    function limite(x, a, b) { return Math.min(b, Math.max(a, x)); }
    // un valore che va verso un altro: parte subito veloce e frena a lungo, come nel reel. Si può cambiare strada a metà
    function verso(o, a, ritardo, dura) { o.da = o.v; o.a = a; o.t0 = performance.now() + (fermo ? 0 : ritardo || 0); o.dura = fermo ? 1 : dura || DURA; if (!giro) giro = requestAnimationFrame(passo); }
    function avanza(o, t) { if (o.t0 === undefined) return false; var u = limite((t - o.t0) / o.dura, 0, 1); o.v = tra(o.da, o.a, morbida(u)); if (u >= 1) { o.v = o.a; o.t0 = undefined; if (o.fine) { var f = o.fine; o.fine = null; f(); } return false; } return true; }

    function misura() {
      W = palco.offsetWidth; H = palco.offsetHeight; lato = parseFloat(getComputedStyle(palco.querySelector('.titolo')).left) || 48;
      ch = Math.round(Math.min(H * .52, W * .27 / .8)); cw = Math.round(ch * .8); vuoto = Math.round(cw * .085); alto = Math.round(H * .262);
      tw = Math.round(limite(W * .029, 34, 70)); th = tw / .8; tv = Math.round(tw * .16);
      corsa = Math.max(0, 2 * lato + N * cw + (N - 1) * vuoto - W); sezione.style.height = (H + Math.round(corsa) + Math.round(H * .12)) + 'px';
      palco.style.setProperty('--cw', cw + 'px'); palco.style.setProperty('--ch', ch + 'px'); palco.style.setProperty('--sc', (cw / 389).toFixed(4)); palco.style.setProperty('--fw', Math.round(H * 9 / 16) + 'px'); palco.style.setProperty('--W', W + 'px'); palco.style.setProperty('--H', H + 'px');
      scorri(true);
    }
    function cima() { return sezione.offsetTop; }
    function posto(i) { return Math.round(cima() + limite(lato + i * (cw + vuoto) + cw / 2 - W / 2, 0, corsa)); }
    function dentro() { return scrollY > cima() - H * .5; }
    // dove sono arrivato: quanto è salito il foglio (su) e di quanto si è spostata la fila (X)
    function scorri(subito, t) {
      var y = scrollY - cima(), k = limite(1 + y / H, 0, 1), meta = limite(y, 0, corsa), dt = Math.min(.05, ((t || 0) - ultimo) / 1000 || .016); su = k;
      X = subito === true || fermo || aperto >= 0 ? meta : X + (meta - X) * (1 - Math.exp(-dt * 10)); if (Math.abs(meta - X) < .3) X = meta;
      palco.style.setProperty('--s', fermo ? '1' : (.8 + .2 * (1 - Math.pow(1 - Math.min(1, k / .92), 1.7))).toFixed(5)); sezione.style.visibility = k > 0 ? '' : 'hidden';
      var h = k < 1; if (h !== home) { home = h; if (window.vetro) window.vetro.gira(h); }   // la palla della home si ferma quando non si vede
      conto.textContent = (aperto >= 0 ? aperto : Math.round((corsa ? meta / corsa : 0) * (N - 1))) + 1;
      if (window.sezioni) window.sezioni.zona(dentro()); return X !== meta;
    }
    function slot(i) { return { x: W - lato - (N - i) * tw - (N - 1 - i) * tv, y: H - lato * .92 - th }; }
    function disegna() {
      var a = versione === 'a', entra = fermo ? 0 : Math.pow(1 - su, 1.5) * W * .3;
      carte.forEach(function (c) {
        var p = c.p.v, e = c.e.v, s = slot(c.i), x = tra(lato + c.i * (cw + vuoto) - X + entra, s.x, p), y = tra(alto, s.y, p) + (1 - c.r.v) * (th + lato), k = tra(1, tw / cw, p), w = cw * k, h = ch * k, si = x < W + 4 && x + w > -4 && y < H + 4;
        c.li.style.zIndex = c.i === aperto ? 3 : c.i === sotto ? 2 : 4; c.li.style.visibility = si || e > 0 ? '' : 'hidden'; c.vista = si; c.nota.style.opacity = limite(1 - p * 5 - e * 8, 0, 1).toFixed(3);
        var pieno = e > 0; if (pieno !== c.pieno) { c.pieno = pieno; c.li.classList.toggle('pieno', pieno); if (!pieno) c.a.style.clipPath = ''; }
        var film = H * 9 / 16, sf = cw * LARGO / film, spinta = -limite((x + w / 2 - W / 2) / (W * .6), -1, 1) * cw * (LARGO - 1) / 2 * (1 - p), cx, cy;
        if (pieno) {   // la scheda diventa tutto lo schermo: si apre il ritaglio, il video cresce fino a tutta altezza e si ferma al centro
          var r = a ? 14 * k * (1 - e) : 0; c.li.style.transform = 'none';
          c.a.style.clipPath = 'inset(' + tra(y, 0, e).toFixed(2) + 'px ' + tra(W - x - w, 0, e).toFixed(2) + 'px ' + tra(H - y - h, 0, e).toFixed(2) + 'px ' + tra(x, 0, e).toFixed(2) + 'px round ' + r.toFixed(1) + 'px)';
          cx = tra(x + w / 2 + spinta * k, W / 2, e); cy = tra(y + h / 2, H / 2, e); sf = tra(sf * k, 1, e);
          if (a) c.cartello.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
        } else { c.li.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) scale(' + k.toFixed(5) + ')'; cx = cw / 2 + spinta; cy = ch / 2; if (a) c.cartello.style.transform = ''; }
        if (a) { cx = W / 2; cy = H * 1.5 - H * 1.0 * c.f.v; sf = 1; c.cartello.style.opacity = limite(1 - e * 3.2, 0, 1).toFixed(3); c.film.style.visibility = pieno || c.caldo ? 'visible' : 'hidden'; }
        c.film.style.transform = 'translate3d(' + (cx - film * sf / 2).toFixed(2) + 'px,' + (cy - H * sf / 2).toFixed(2) + 'px,0) scale(' + sf.toFixed(5) + ')';
      });
    }
    // vanno solo i video che si vedono; con un lavoro aperto, solo il suo
    function video() {
      carte.forEach(function (c) {
        var va = su > .02 && !D.hidden && (aperto >= 0 ? c.i === aperto : versione === 'b' ? c.vista : c.e.v > 0 || c.caldo), mostra = versione === 'b' && c.vista && su > 0 || va;
        if (mostra && !c.film.poster) c.film.poster = media + 'lavoro-' + c.n + '.jpg'; if (va && !c.film.src) c.film.src = media + 'lavoro-' + c.n + '.mp4';
        if (fermo) return; if (va && c.film.paused) { var x = c.film.play(); if (x) x.catch(function () { }); } else if (!va && !c.film.paused) c.film.pause();
      });
    }
    function passo(t) {
      giro = 0; var ancora = scorri(false, t); ultimo = t; carte.forEach(function (c) { ['p', 'e', 'f', 'r'].forEach(function (k) { if (avanza(c[k], t)) ancora = true; }); });
      disegna(); video(); if (ancora && !giro) giro = requestAnimationFrame(passo);
    }
    function sveglia() { if (!giro) giro = requestAnimationFrame(passo); }

    function racconta(i) {
      var c = carte[i]; racconto.querySelector('h3').innerHTML = c.nome.split(/<br\s*\/?>/).map(function (x) { return '<span class="riga"><span>' + x.trim() + '</span></span>'; }).join('');
      racconto.querySelector('.tipo').textContent = c.tipo; racconto.querySelector('.dice').textContent = c.dice; racconto.querySelector('a').href = c.link; racconto.offsetWidth; racconto.classList.add('mostra');
    }
    // appena il mouse è sulla scheda si prepara quello che servirà aprendola (in A il video parte già, nascosto sotto al cartello): se no il primo istante scatta
    function prepara(c) {
      if (versione === 'b' && !c.pronto) { c.pronto = true; var u = media + 'fondo-' + c.n + '.jpg', m = new Image(); m.src = u; var metti = function () { c.fondo.style.backgroundImage = 'url("' + u + '")'; }; m.decode().then(metti, metti); }
      if (versione === 'a' && !c.film.src) { c.film.poster = media + 'lavoro-' + c.n + '.jpg'; c.film.preload = 'auto'; c.film.src = media + 'lavoro-' + c.n + '.mp4'; }
    }
    var attesa = 0;
    function apri(i) {
      if (aperto === i || chiude || su < 1) return; var prima = aperto, c = carte[i]; quando = performance.now(); clearTimeout(attesa);
      if (sotto >= 0) riponi(sotto);
      prepara(c); c.e.fine = null;
      if (prima < 0) { blocco = scrollY; carte.forEach(function (o) { if (o !== c) { o.r.v = 1; o.r.t0 = undefined; o.e.v = 0; o.e.t0 = undefined; verso(o.p, 1, RITARDO * Math.min(8, Math.abs(o.i - i) - 1)); } }); }
      else { sotto = prima; c.e.fine = function () { riponi(prima); }; }
      aperto = i; c.e.v = Math.max(c.e.v, .0001); verso(c.e, 1); if (versione === 'a') { c.f.v = 0; verso(c.f, 1, 180, 1100); }
      palco.classList.add('aperto'); racconto.classList.remove('mostra'); attesa = setTimeout(function () { racconta(i); }, prima < 0 ? 260 : 330);
      if (prima >= 0) { blocco = posto(i); scrollTo(0, blocco); }   // la fila, che adesso non si vede, si porta già dove sta questo lavoro
      sveglia();
    }
    // il lavoro di prima, ormai coperto, torna tra le miniature salendo dal basso
    function riponi(j) { var c = carte[j]; c.e.fine = null; c.e.v = 0; c.e.t0 = undefined; c.f.v = 0; c.f.t0 = undefined; c.p.v = 1; c.p.t0 = undefined; c.r.v = 0; if (sotto === j) sotto = -1; verso(c.r, 1, 0, 600); }
    function chiudi() {
      if (aperto < 0 || chiude) return Promise.resolve(); var i = aperto, c = carte[i]; if (sotto >= 0) { var j = sotto; riponi(j); carte[j].r.v = 1; carte[j].r.t0 = undefined; } clearTimeout(attesa); racconto.classList.remove('mostra'); palco.classList.remove('aperto');
      c.p.v = 0; c.p.t0 = undefined; if (versione === 'a') verso(c.f, 0, 0, 420);
      carte.forEach(function (o) { if (o !== c) { o.r.v = 1; o.r.t0 = undefined; verso(o.p, 0, RITARDO * Math.min(8, Math.abs(o.i - i) - 1)); } });
      return new Promise(function (ok) { chiude = true; c.e.fine = function () { aperto = -1; chiude = false; ok(); sveglia(); }; verso(c.e, 0); });
    }
    var chiude = false;
    // scorrimento morbido fatto da noi: quello del browser è troppo svelto su distanze lunghe
    function vai() {
      var da = scrollY, a = cima(), t0 = performance.now(), ms = fermo ? 1 : 1150; if (Math.abs(a - da) < 3) return Promise.resolve();
      return new Promise(function (ok) { (function g(t) { var u = limite((t - t0) / ms, 0, 1), k = u < .5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2; scrollTo(0, tra(da, a, k)); if (u < 1) requestAnimationFrame(g); else ok(); })(t0); });
    }
    addEventListener('wheel', function (e) { if (aperto < 0) return; e.preventDefault(); if (!chiude && Math.abs(e.deltaY) > 3 && performance.now() - quando > 700) chiudi(); }, { passive: false });
    addEventListener('scroll', function () { if (aperto >= 0 && Math.abs(scrollY - blocco) > 2) scrollTo(0, blocco); sveglia(); }, { passive: true });
    addEventListener('keydown', function (e) {
      if (aperto < 0 || chiude) return; if (e.key === 'Escape') chiudi(); else if (e.key === 'ArrowRight') apri((aperto + 1) % N); else if (e.key === 'ArrowLeft') apri((aperto + N - 1) % N); else return; e.preventDefault();
    });
    palco.querySelector('.chiudi').addEventListener('click', chiudi);
    addEventListener('resize', function () { misura(); disegna(); }); D.addEventListener('visibilitychange', sveglia);
    function metti(v) { versione = palco.dataset.lavori = v; carte.forEach(function (c) { c.e.v = c.p.v = c.f.v = 0; c.r.v = 1; c.e.t0 = c.p.t0 = c.f.t0 = c.r.t0 = undefined; c.pieno = null; c.film.style.visibility = c.cartello.style.opacity = c.cartello.style.transform = ''; }); aperto = sotto = -1; palco.classList.remove('aperto'); racconto.classList.remove('mostra'); misura(); disegna(); sveglia(); }
    metti(versione);
    return { versione: metti, vai: vai, chiudi: chiudi, dentro: dentro, cima: cima, palco: palco };
  };
})();
