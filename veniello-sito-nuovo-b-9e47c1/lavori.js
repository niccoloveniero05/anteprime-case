/* Sezione «Lavori» (modello: «Photo row» del reel di kopp). Il foglio scuro sale sopra alla home ferma; dentro, una fila di schede.
   La fila va di lato con le frecce, trascinandola, col trackpad o coi tasti: la rotella scende e basta, così nessuno è costretto a guardarle tutte.
   I lavori dello stesso cliente (data-g uguale, vicini) stanno in un mazzetto che si apre passandoci sopra, come sul sito di prima.
   Dentro la scheda l'immagine scorre più lenta della scheda (parallasse del reel). Clic: si allarga a tutto schermo e le altre scendono in miniatura in basso a destra. Si chiude con clic, Esc o rotella; frecce per cambiare lavoro.
   Tre versioni: 'a' = sfumature con la grana e il testo sopra, 'b' = dentro la scheda scorre il video, muto, 'c' = due righe di schede orizzontali, sopra i partner (data-p), che stanno fermi, e sotto i progetti, che scorrono; una scheda per cliente, con solo il logo (data-logo; chi non ce l'ha usa il nome). Chi ha più lavori: passandoci sopra si aprono accanto le schede piccole, circa la metà, una per lavoro, a due a due in colonna.
   VETRINA (L, 29/12): con data-vetrina sul palco (home) non ci sono schede: un lavoro è sempre aperto, la rotella non lo chiude e scende alla sezione dopo. Tutte le schede stanno in lavori.html.
   GRIGLIA (L, 02/01): con data-griglia sul palco (lavori.html) le schede stanno a tre per riga e la pagina scorre in giù come una pagina normale, niente fila di lato. Chi ha più lavori resta nel suo riquadro: passandoci sopra il logo si ritira e compaiono i lavori, massimo quattro per cliente (dal quinto in poi non si mettono): con due il logo sta nella metà alta, con tre in un quarto, con quattro si chiude del tutto.
   FILE (L, 02/01): nella stessa pagina aperta da un telefono le schede sono verticali, una fila per categoria che si scorre di lato (data-file sul palco = nome:titolo; su ogni lavoro data-fila e data-posto). Niente mazzetti: ogni lavoro ha la sua scheda. Lo scorrimento lo fa il browser su una corsia trasparente sopra alle schede, che le seguono.
   Uso: Lavori('a', 'media/') -> {versione(nome), vai(), chiudi(), dentro(), cima(), palco}. File: media/lavoro-<nome>.mp4|jpg, media/tinta-<nome>.jpg (a), media/fondo-<nome>.jpg (b, solo reel), media/logo-<logo>.png e tinta-<logo>-logo.jpg (c). data-tipo="sito" = scorrimento di un sito, 16:10; li fanno gli script in strumenti/. */
(function () {
  'use strict';
  // sul telefono la barra del browser va e viene: di quanto cambia lo schermo (0 sul computer). Le sezioni sono alte quanto lo schermo più grande, i testi stanno in quello più piccolo, lo scorrimento si conta su quello più piccolo: così niente salta quando la barra sparisce
  var sonda; window.barra = function () { if (!sonda) { sonda = document.createElement('div'); sonda.style.cssText = 'position:fixed;left:0;top:0;width:0;visibility:hidden;height:calc(100lvh - 100svh)'; document.body.appendChild(sonda); } return sonda.offsetHeight; };
  window.Lavori = function (versione, media) {
    // sul telefono si rimettono in ordine i lavori, fila per fila, prima di costruire le schede
    var righe = null; (function () {
      var p = document.querySelector('.lavori .palco'), f = p.querySelector('.fila'), tutti = [].slice.call(f.children); if (!p.dataset.file || !matchMedia('(max-width:900px)').matches) return;
      p.classList.add('righe'); p.querySelectorAll('.capo').forEach(function (e) { e.remove(); });
      righe = p.dataset.file.split(',').map(function (x, r) {
        var suoi = tutti.filter(function (li) { return li.dataset.fila === x.split(':')[0]; }).sort(function (a, b) { return a.dataset.posto - b.dataset.posto; }), capo = document.createElement('h2'), corsia = document.createElement('div');
        capo.className = 'capo'; capo.textContent = x.split(':')[1]; p.insertBefore(capo, f); corsia.className = 'corsia'; corsia.setAttribute('aria-hidden', 'true'); p.appendChild(corsia);
        suoi.forEach(function (li) { delete li.dataset.g; delete li.dataset.p; li.dataset.r = r; f.appendChild(li); corsia.appendChild(document.createElement('div')); }); return { corsia: corsia, x: 0 };
      });
    })();
    var D = document, sezione = D.querySelector('.lavori'), palco = sezione.querySelector('.palco'), vetrina = palco.hasAttribute('data-vetrina'), griglia = palco.hasAttribute('data-griglia'), colonne = 3, giu = 0, tel = false, sotto0 = 0, Hs = 0, dito = false, fessura = 0, testata = palco.querySelector('.testa'), scorrono = [].slice.call(palco.querySelectorAll('.titolo,.indietro')), quieto = true, sosta = 0, pronta = false, fila = palco.querySelector('.fila'), racconto = palco.querySelector('.racconto'), cifre = palco.querySelector('.cifre'), frecce = [].slice.call(palco.querySelectorAll('.frecce button')),
      mezza = 1, corse = [0, 0], capi = [].slice.call(palco.querySelectorAll('.capo')), sopra = 0, velato = 0, fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, W, H, cw, ch, iw, ih, vuoto, lato, alto, tw, th, tv, X = 0, meta = 0, su = 0, aperto = -1, sotto = -1, chiude = false, giro = 0, ultimo = 0, blocco = 0, quando = 0, home = null,
      mouse = null, mosso = false, mira = -1, scelto = -1, dal = 0, vicina = null, vicinaDal = 0, vX = 0, calma = false, fuoco = -1, presa = null, trascinato = false, DURA = 950, RITARDO = 30, LARGO = 1.32, SPUNTA = 26, CALMA = 4.2, FRENA = 5;   // CALMA: quanto in fretta si aprono e si chiudono i mazzetti (4,2 = quasi tutto in 0,9 s; più basso, più lento)
        // FRENA: quanto in fretta la fila si ferma, misurato sul reel (5 = si dimezza ogni 0,14 s)
    function crea(tag, classe, dove) { var e = D.createElement(tag); e.className = classe; if (dove) dove.appendChild(e); return e; }
    if (griglia) { var contati = {}; [].slice.call(fila.children).forEach(function (li) { var g = li.dataset.g; if (g && (contati[g] = (contati[g] || 0) + 1) > 4) fila.removeChild(li); }); }
    var gruppi = [], carte = [].slice.call(fila.children).map(function (li, i) {
      var a = li.querySelector('a'), n = li.dataset.n, h = a.querySelector('h3'), c = { li: li, a: a, i: i, n: n, nome: h.innerHTML, tipo: a.querySelector('.tipo').textContent, dice: a.querySelector('.dice').textContent, link: a.href, p: { v: 0 }, e: { v: 0 }, f: { v: 0 }, r: { v: 1 } };
      var g = gruppi[gruppi.length - 1]; if (!g || !li.dataset.g || g.nome !== li.dataset.g) { g = { nome: li.dataset.g || n, carte: [], v: 0, a: 0, r: righe ? +li.dataset.r : li.dataset.p ? 0 : 1 }; gruppi.push(g); } c.g = g; c.k = g.carte.length; g.carte.push(c);
      var nome = h.textContent.replace(/\s+/g, ' ').trim(); a.setAttribute('aria-label', nome + ', ' + c.tipo + '. ' + c.dice); a.textContent = ''; a.draggable = false;
      c.fondo = crea('span', 'fondo', a); c.tinta = crea('span', 'tinta', a); crea('span', 'grana', a); c.velo = crea('span', 'velo', a);
      c.film = crea('video', 'film', a); c.film.muted = true; c.film.loop = true; c.film.playsInline = true; c.film.preload = 'none'; c.film.setAttribute('muted', ''); c.film.tabIndex = -1; if (fermo && !li.hasAttribute('data-immagine')) c.film.controls = true;
      c.cartello = crea('span', 'cartello', a); c.cartello.innerHTML = '<span class="dice"></span><svg class="va" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8.5 7H17v8.5"/></svg><span class="piede"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.4"/><circle cx="12" cy="12" r="4.3"/><circle cx="17.4" cy="6.6" r=".6"/></svg><i></i><span class="ta"><b></b><span></span></span><span class="tc"><b></b><span></span></span></span>';
      var t = c.cartello.querySelectorAll('.piede b, .piede span span'); c.cartello.querySelector('.dice').textContent = c.dice; t[0].textContent = nome; t[1].textContent = c.tipo; t[2].textContent = c.tipo; t[3].textContent = li.dataset.corto || c.dice; c.logo = li.dataset.logo || ''; c.sito = li.dataset.tipo === 'sito'; c.fermo = li.hasAttribute('data-immagine');   // data-immagine: niente video, resta media/lavoro-<nome>.jpg
     
      var ins = crea('span', 'insegna', c.cartello); if (c.logo) { var m = crea('img', '', ins); m.alt = ''; m.decoding = 'async'; m.src = media + 'logo-' + c.logo + '.png'; m.className = 'l-' + c.logo; } else if (c.g.nome === 'veniello') crea('span', 'logo', ins).innerHTML = D.querySelector('.marchio').innerHTML; else { ins.textContent = nome; ins.className += ' nome'; }
      c.nota = crea('p', 'nota', li); c.nota.innerHTML = '<b></b><span></span>'; c.nota.firstChild.textContent = nome; c.nota.lastChild.textContent = c.tipo; c.nota.setAttribute('aria-hidden', 'true'); c.falda = crea('span', 'falda', li);
      a.addEventListener('click', function (e) { if (trascinato) { e.preventDefault(); return; } if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (e.detail) a.blur(); if (aperto === i) chiudi(); else apri(i); });
      a.addEventListener('pointerenter', function () { vicina = c; vicinaDal = performance.now(); sveglia(); }); a.addEventListener('pointerleave', function () { if (vicina === c) vicina = null; c.caldo = false; sveglia(); });
      a.addEventListener('focus', function () { if (aperto < 0 && a.matches(':focus-visible')) { fuoco = gruppi.indexOf(c.g); calma = true; mostra(c.g); sveglia(); } }); a.addEventListener('blur', function () { fuoco = -1; sveglia(); });
      return c;
    }), N = carte.length;
    gruppi.forEach(function (g) {
      if (g.carte.length < 2) return; var c = g.carte[0], li = crea('li', 'lavoro copertina', fila), a = crea('div', 'coperta', li); li.setAttribute('aria-hidden', 'true'); g.li = li; g.tinta = crea('span', 'tinta', a); crea('span', 'grana', a);
      crea('span', 'cartello', a).appendChild(c.cartello.querySelector('.insegna').cloneNode(true)); a.addEventListener('click', function () { if (trascinato) return; if (griglia && dito && fuoco !== gruppi.indexOf(g)) { fuoco = gruppi.indexOf(g); calma = true; sveglia(); } else apri(c.i); });
      g.carte.forEach(function (o) { o.li.classList.add('mezza'); });
    });
    if (righe) righe.forEach(function (f, r) { f.carte = carte.filter(function (c) { return c.g.r === r; }); f.carte.forEach(function (c, j) { c.j = j; f.corsia.children[j].addEventListener('click', function () { apri(c.i); }); }); f.corsia.addEventListener('scroll', function () { f.x = f.corsia.scrollLeft; sveglia(); }, { passive: true }); });
    palco.querySelector('.conto>span').textContent = N; var passaggi = Passaggi();
    // C: le miniature sotto al testo. Passandoci sopra il contatore e il nome dicono dove si va, col clic ci si va
    var striscia = palco.querySelector('.striscia'), dove = palco.querySelector('.meta'), indicata = -1, mini = carte.map(function (c) {
      var b = crea('button', '', striscia), m = crea('img', '', b), nome = c.a.getAttribute('aria-label').split(',')[0]; b.type = 'button'; b.setAttribute('aria-label', nome + ', ' + c.tipo); m.alt = ''; m.dataset.src = media + 'mini-' + c.n + '.jpg';
      function su() { indicata = c.i; dove.innerHTML = '<b></b> <span></span>'; dove.firstChild.textContent = nome; dove.lastChild.textContent = c.tipo; dove.classList.add('si'); prepara(c); sveglia(); } function giu() { if (indicata === c.i) { indicata = -1; dove.classList.remove('si'); sveglia(); } }
      b.addEventListener('pointerenter', su); b.addEventListener('pointerleave', giu); b.addEventListener('focus', function () { if (b.matches(':focus-visible')) su(); }); b.addEventListener('blur', giu); b.addEventListener('click', function (e) { if (e.detail) b.blur(); apri(c.i); }); return b;
    });
    cifre.innerHTML = carte.map(function (c, i) { return '<span>' + (i + 1) + '</span>'; }).join('');
    // la grana: un quadratino di rumore fatto una volta sola, sempre della stessa misura anche quando la scheda si allarga
    (function () {
      var L = 256, t = crea('canvas', ''), g, d, i, v; t.width = t.height = L; g = t.getContext('2d'); d = g.createImageData(L, L);
      for (i = 0; i < L * L; i++) { v = (Math.random() + Math.random() + Math.random() - 1.5) * 1.15; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v > 0 ? 255 : 0; d.data[i * 4 + 3] = Math.min(1, Math.abs(v)) * (v > 0 ? 46 : 80); }
      g.putImageData(d, 0, 0); palco.style.setProperty('--grana', 'url(' + t.toDataURL() + ')');
    })();
    function tra(a, b, x) { return a + (b - a) * x; }
    function morbida(u) { return 1 - Math.pow(1 - u, 4.2); }
    function limite(x, a, b) { return Math.min(b, Math.max(a, x)); }
    // un valore che va verso un altro: parte subito veloce e frena a lungo, come nel reel. Si può cambiare strada a metà
    function verso(o, a, ritardo, dura) { o.da = o.v; o.a = a; o.t0 = performance.now() + (fermo ? 0 : ritardo || 0); o.dura = fermo ? 1 : dura || DURA; o.curva = null; sveglia(); }
    function avanza(o, t) { if (o.t0 === undefined) return false; var u = limite((t - o.t0) / o.dura, 0, 1); o.v = tra(o.da, o.a, (o.curva || morbida)(u)); if (u >= 1) { o.v = o.a; o.t0 = undefined; if (o.fine) { var f = o.fine; o.fine = null; f(); } return false; } return true; }
    function subito(o, v) { o.v = o.a = v; o.s = 0; o.t0 = undefined; o.fine = null; }
    // una molla senza rimbalzo (v = dove sta, s = a che velocità va): parte piano, frena piano, e se cambia strada a metà non dà strappi
    function molla(o, a, dt) { var d = o.v - a, b = (o.s || 0) + CALMA * d, k = Math.exp(-CALMA * dt); o.v = a + (d + b * dt) * k; o.s = ((o.s || 0) - CALMA * b * dt) * k; }

    var tuttoCol = 0;
    function misura() {
      W = palco.offsetWidth; H = palco.offsetHeight; tel = W <= 900; sotto0 = window.barra(); Hs = H - sotto0; lato = Math.round(parseFloat(getComputedStyle(palco.querySelector('.titolo')).left)) || 48;
      var lungo = versione === 'c'; ch = Math.round(lungo ? Math.min(H * .308, W * .256 / 1.6) : Math.min(H * (versione === 'a' ? .57 : .52), W * .27 / .8)); cw = Math.round(ch * (lungo ? 1.6 : .8)); vuoto = Math.round(lungo ? cw * .045 : cw * .085); alto = Math.round(H * (lungo ? .28 : .262)); sopra = Math.round(H * .046); mezza = lungo ? (ch - vuoto) / 2 / ch : 1; iw = Math.ceil(Math.max(W, H * 16 / 9) / 2); ih = Math.ceil(iw * 9 / 16);   // le sfumature sono grandi la metà e si ingrandiscono: sono morbide, non si vede, e pesano un quarto
     
      if (griglia) {   // le misure della griglia: tre colonne (due o una se la finestra è stretta), le piccole si dividono la larghezza
        colonne = W < 640 ? 1 : W < 1000 ? 2 : 3; vuoto = Math.round(limite(W * .0125, 14, 34)); cw = Math.floor((W - lato * 2 - vuoto * (colonne - 1)) / colonne); ch = Math.round(cw / 1.6); sopra = Math.round(limite(H * .05, 36, 60)); alto = Math.round(tel ? limite(Hs * .115, 76, 104) + W * .115 + 84 : H * .31);
fessura = Math.round(vuoto * .6); mezza = (cw - fessura) / 2 / cw; palco.style.setProperty('--mh', ((ch - fessura) / 2 / mezza).toFixed(2) + 'px');
      }
      if (righe) { cw = Math.round(limite(W * .64, 210, 330)); ch = Math.round(cw * 1.32); vuoto = Math.round(limite(W * .03, 10, 18)); mezza = 1; sopra = 46; alto = Math.round(limite(Hs * .115, 76, 104) + Math.min(W * .115, 84) + 88); }   // schede verticali: se ne vede una e mezza, così si capisce che si scorre
      tw = Math.round(limite(Math.min(W * .029, W * .32 / N / 1.16), 30, 70)); th = tw * ch / cw; tv = Math.round(tw * .16); var col = Math.round(H * 9 / 16) + lato * 2; if (lungo) { tv = 6; tw = (W - lato - col - (N - 1) * tv) / N; if (vetrina) tw = Math.min(tw, W * .0605); th = tw / 1.6; if (tel) { col = lato; tw = Math.min(64, Math.max(40, (W - lato * 2 - (N - 1) * tv) / N)); th = tw; } } sezione.style.height = Math.round(Hs * (D.querySelector('.come') ? 2 : 1)) + 'px'; if (griglia) { giu = 0; sezione.style.height = Math.max(H, quadri() + lato * 1.5) + 'px'; }   // l'ultima schermata serve alla sezione dopo, che ci sale sopra
      tuttoCol = col; var m = { tw: tw.toFixed(2) + 'px', col: col + 'px', cols: Math.round(Math.min(H * .7, W * .55 / 1.6) * 1.6) + lato * 3 + 'px', tv: tv + 'px', th: th.toFixed(1) + 'px', mz: mezza.toFixed(4), cw: cw + 'px', ch: ch + 'px', sc: (righe ? cw / 412 : lungo ? ch / 430 : cw / 389).toFixed(4), fw: Math.round(H * 9 / 16) + 'px', W: W + 'px', H: H + 'px', iw: iw + 'px', ih: ih + 'px', vu: vuoto + 'px', sp: SPUNTA + 'px', fs: Math.round(Math.min(H * .7, W * .57 / 1.6) * 1.6) + lato + 'px' }; for (var k in m) palco.style.setProperty('--' + k, m[k]);
      // il video da aperto: i reel in verticale a tutta altezza al centro, i siti in orizzontale a destra
      carte.forEach(function (c) { c.fh = c.sito ? Math.round(Math.min(H * .7, W * (lungo ? .55 : .57) / 1.6)) : H; c.fw = Math.round(c.sito ? c.fh * 1.6 : H * 9 / 16); c.fx = c.sito ? W - lato - c.fw / 2 : W / 2; c.fy = c.sito ? H * .475 : H / 2; if (lungo) { c.fx = c.sito ? lato + c.fw / 2 : c.fw / 2; if (c.sito) c.fy = H * .46; } c.film.style.width = c.fw + 'px'; c.film.style.height = c.fh + 'px'; });
      if (tel) carte.forEach(function (c) { c.fw = c.sito ? W : Math.max(W, Math.round(H * 9 / 16)); c.fh = c.sito ? Math.round(W / 1.6) : H; c.fx = W / 2; c.fy = c.sito ? Math.max(70 + c.fh / 2, 70 + (Hs - 400) / 2) : H / 2; c.film.style.width = c.fw + 'px'; c.film.style.height = c.fh + 'px'; });   // telefono: i reel riempiono lo schermo, i siti stanno in alto a tutta larghezza
      meta = limite(meta, 0, corsa()); X = meta;
    }
    // dove comincia ogni mazzetto e quanto è largo; «fine» = come sarà quando avrà finito di aprirsi o chiudersi
    // la griglia: mette ogni cliente nel suo riquadro, già spostato di quanto è sceso chi guarda. Restituisce dove finisce l'ultima riga
    function quadri() {
      if (righe) { var giuY = alto; righe.forEach(function (f, r) { capi[r].y = giuY - giu; f.corsia.style.transform = 'translateY(' + (giuY - giu) + 'px)'; f.carte.forEach(function (o) { var g = o.g; g.x = g.X = o.x = lato + o.j * (cw + vuoto) - f.x; g.l = g.L = cw; g.y = o.y = giuY - giu; o.q = 1; o.h = ch; }); giuY += ch + sopra + 44; }); return giuY - sopra - 44; }
      var y = alto, col = 0, riga = -1; capi.forEach(function (e) { e.y = null; });
      gruppi.forEach(function (g) {
        if (g.r !== riga) { if (riga >= 0) { y += ch + sopra * 1.5; col = 0; } riga = g.r; if (capi[riga]) capi[riga].y = y - giu; } else if (col === colonne) { y += ch + vuoto; col = 0; }
        g.x = g.X = lato + col * (cw + vuoto); g.l = g.L = cw; g.y = y - giu; col++; var n = g.carte.length;
        g.carte.forEach(function (o) { var posto = n > 1 ? o.k + 4 - n : 0; o.q = n > 1 ? mezza : 1; o.h = n > 1 ? (ch - fessura) / 2 / mezza : ch; o.x = g.x + posto % 2 * (cw + fessura) / 2; o.y = g.y + (posto > 1 ? (ch + fessura) / 2 : 0); });   // quattro posti: si riempiono dall'ultimo, i primi restano al logo
      }); return y + ch;
    }
    function disponi(fine) {
      if (griglia) { quadri(); return W; }
      if (versione === 'c') {   // due righe che si allungano ognuna per conto suo; le schede piccole escono da dietro a quella grande
        var riga = [lato, lato], pw = cw * mezza + vuoto, ph = ch * mezza + vuoto; gruppi.forEach(function (g, i) {
          var r = g.r, v = fine ? g.a : g.v, n = g.carte.length, largo = cw + (n > 1 ? Math.ceil(n / 2) * pw * v : 0); g[fine ? 'X' : 'x'] = riga[r]; g[fine ? 'L' : 'l'] = largo; g.y = alto + r * (ch + vuoto + sopra);
          if (!fine) g.carte.forEach(function (c) { var col = Math.floor(c.k / 2); c.q = n > 1 ? mezza : 1; c.y = g.y + (n > 1 ? c.k % 2 * ph : 0); c.x = riga[r] + (n > 1 ? tra(cw - pw + vuoto, cw + vuoto + col * pw, v) : 0); }); riga[r] += largo + vuoto; });
        if (!fine) corse = riga.map(function (x) { return Math.max(0, x - vuoto + lato - W); }); return riga[1] - vuoto + lato;
      }
      var x = lato; gruppi.forEach(function (g) { var v = fine ? g.a : g.v, passo = SPUNTA + (cw + vuoto - SPUNTA) * v; g[fine ? 'X' : 'x'] = x; g[fine ? 'L' : 'l'] = cw + (g.carte.length - 1) * passo; g.y = alto; if (!fine) g.carte.forEach(function (c) { c.x = x + c.k * passo; c.y = alto; c.q = 1; }); x += g[fine ? 'L' : 'l'] + vuoto; });
      return x - vuoto + lato;
    }
    // di quanto è spostata la riga di un cliente: quella dei partner si ferma quando è tutta visibile, l'altra continua
    function lata(g) { return righe ? 0 : versione === 'c' ? Math.min(X, corse[g.r]) : X; }
    function corsa() { return Math.max(0, disponi(true) - W); }
    function mostra(g) { if (righe) { var f = righe[g.r]; f.corsia.scrollLeft = g.carte[0].j * (cw + vuoto); f.x = f.corsia.scrollLeft; quadri(); } if (griglia) { var su = g.y < lato, sotto = g.y + ch > H - lato; if (su || sotto) { blocco = Math.round(limite(scrollY + g.y - (H - ch) / 2, 0, sezione.offsetHeight - H)); scrollTo(0, blocco); giu = blocco; } return; } var c = corsa(); if (versione === 'c' && !g.r) return; meta = limite(meta, Math.max(0, g.X + g.L + lato - W), Math.max(0, g.X - lato)); meta = limite(meta, 0, c); }
    function sposta(d) { if (griglia) return; calma = false; var c = corsa(), t = gruppi.filter(function (g) { return versione !== 'c' || g.r; }).map(function (g) { return Math.min(c, g.X - lato); }).sort(function (a, b) { return a - b; }); if (d > 0) meta = t.filter(function (v) { return v > meta + 4; })[0]; else meta = t.filter(function (v) { return v < meta - 4; }).pop(); meta = meta === undefined ? (d > 0 ? c : 0) : meta; sveglia(); }
    // Il mazzetto sotto al mouse (o col fuoco da tastiera) si apre, gli altri si chiudono. Si guarda solo quando il mouse si muove davvero (se è la fila a passargli sotto
    // non succede niente) e si aspetta un attimo, così attraversando la fila di fretta non si apre e si chiude tutto. Quello che sta sotto al mouse resta fermo dov'è, si spostano gli altri
    function mazzetti(t) {
      if (aperto >= 0 || presa && trascinato) return false;
      if (mosso || !mouse || su <= .98 || velato >= .02) { var y = mouse && su > .98 && velato < .3 && mouse.y < H * (1 - velato), m = -1; mosso = false; if (y) gruppi.forEach(function (g, i) { if (mouse.y > g.y - 6 && mouse.y < g.y + ch + 6 && mouse.x > g.x - lata(g) - 2 && mouse.x < g.x - lata(g) + g.l + 2) m = i; }); if (m !== mira) { mira = m; dal = t; } }
      if (mira !== scelto) { if (!fermo && t - dal < (mira >= 0 && gruppi[mira].carte.length > 1 ? 90 : 200)) return true; scelto = mira; }
      disponi(true); var cambia = gruppi.filter(function (g, i) { return (g.carte.length > 1 && (i === fuoco || i === scelto) ? 1 : 0) !== g.a; }); if (!cambia.length) return false;
      var perno = gruppi[scelto >= 0 ? scelto : fuoco] || cambia[0], era = perno.X; cambia.forEach(function (g) { g.a = 1 - g.a; if (fermo) subito(g, g.a); }); var c = corsa(); if (versione === 'c' && !perno.r) return true; meta += perno.X - era;
      if (perno.a) mostra(perno); if (scelto >= 0) meta = limite(meta, perno.X - mouse.x + 2, perno.X + perno.L - mouse.x - 2); meta = limite(meta, 0, c); calma = true; return true;
    }
    function cima() { return sezione.offsetTop; }
    function dentro() { return scrollY > cima() - H * .5; }
    function scorri(dt) {
      var k = limite(1 + (scrollY - cima()) / Hs, 0, 1), o; su = k > .998 ? 1 : k; if (griglia) giu = limite(scrollY - cima(), 0, Math.max(0, sezione.offsetHeight - H));
      // quando si apre o si chiude un mazzetto la fila si muove con la stessa molla del mazzetto, così è un movimento solo; con le frecce e trascinando segue la frenata del reel
      meta = Math.round(meta); if (fermo) X = meta; else if (calma && !presa) { molla(o = { v: X, s: vX }, meta, dt); X = o.v; vX = o.s; } else { o = X; X += (meta - X) * (1 - Math.exp(-dt * (presa ? 22 : FRENA))); vX = (X - o) / dt; }
      if (Math.abs(meta - X) < .3 && (!calma || Math.abs(vX) < 4)) { X = meta; vX = 0; }
      palco.style.setProperty('--s', fermo ? '1' : (.8 + .2 * (1 - Math.pow(1 - Math.min(1, su / .92), 1.7))).toFixed(5)); sezione.style.visibility = (su > 0 || pronta) && velato < 1 ? '' : 'hidden';
      var h = su < 1, c = corsa(); if (h !== home) { home = h; if (window.vetro) window.vetro.gira(h); }   // la palla della home si ferma quando non si vede
      if (aperto >= 0) cifre.style.transform = 'translateY(' + -(indicata >= 0 ? indicata : aperto) * 1.5 + 'em)'; frecce[0].disabled = meta < 2; frecce[1].disabled = meta > c - 2;
      return X !== meta;
    }
    function slot(i) { if (tel) return { x: lato + i * (tw + tv) - striscia.scrollLeft, y: Hs - 20 - th }; return vetrina ? { x: tuttoCol + i * (tw + tv), y: H - limite(H * .038, 20, 44) - th } : { x: W - lato - (N - i) * tw - (N - 1 - i) * tv, y: H - limite(H * .038, 20, 44) - th }; }
    function slotVecchio(i) { return { x: W - lato - (N - i) * tw - (N - 1 - i) * tv, y: H - lato * .92 - th }; }
    function disegna() {
      if (griglia) { var chiuso = 1; carte.forEach(function (c) { chiuso = Math.min(chiuso, 1 - c.e.v); }); testata.style.transform = 'translateY(' + (-giu * chiuso).toFixed(1) + 'px)'; scorrono.forEach(function (e) { e.style.transform = 'translateY(' + -giu + 'px)'; }); }
      var a = versione !== 'b', entra = fermo ? 0 : Math.pow(1 - su, 1.5) * W * .3; disponi(false);
      carte.forEach(function (c) {
        var p = c.p.v, e = c.e.v, s = versione === 'c' ? slot(c.i) : slotVecchio(c.i), chiara = versione === 'c' ? limite((.96 - p) * 3, 0, 1) : 1, x = tra(c.x - lata(c.g) + entra, s.x, p), y = tra(c.y, s.y, p) + (1 - c.r.v) * (th + lato), k = tra(c.q, tw / cw, p), w = cw * k, h = (griglia ? c.h : ch) * k, si = x < W + 4 && x + w > -4 && y < H + 4;
        c.li.style.zIndex = c.i === aperto ? 3 : c.i === sotto ? 2 : 10 - c.k; c.li.style.visibility = si && chiara > 0 || e > 0 ? '' : 'hidden'; c.li.style.opacity = e > 0 ? '' : chiara < 1 ? chiara.toFixed(3) : ''; c.vista = si && (!c.k || c.g.v > (c.vista ? .25 : .985) || p > .5); c.nota.style.opacity = (limite(1 - p * 5 - e * 8, 0, 1) * (c.k ? c.g.v : 1)).toFixed(3);
        c.falda.style.opacity = c.k < c.g.carte.length - 1 ? ((1 - c.g.v) * limite(1 - p * 3 - e * 8, 0, 1)).toFixed(3) : 0;
        var pieno = e > 0; if (pieno !== c.pieno) { c.pieno = pieno; c.li.classList.toggle('pieno', pieno); if (!pieno) c.a.style.clipPath = ''; }
        // parallasse del reel: l'immagine è più larga della scheda e, da un lato all'altro dello schermo, la scheda la percorre tutta
        var piccola = a ? ch / ih * (versione === 'c' ? 1.35 : 1) : c.sito ? ch / c.fh : cw * LARGO / c.fw, sacca = (a ? iw : c.fw) * piccola - cw, spinta = -limite((x + w / 2 - W / 2) / ((W + w) / 2), -1, 1) * sacca / 2 * (1 - p); if (righe) spinta = spinta * .4 - sacca * .28 * (1 - p);   // scheda stretta: si inquadra la parte della sfumatura dove c'è il colore
        var cx = cw / 2 + spinta, cy = ch / 2, sc = piccola;
        if (pieno) {   // la scheda diventa tutto lo schermo: si apre il ritaglio e l'immagine cresce insieme
          c.li.style.transform = 'none'; c.a.style.clipPath = 'inset(' + tra(y, 0, e).toFixed(2) + 'px ' + tra(W - x - w, 0, e).toFixed(2) + 'px ' + tra(H - y - h, 0, e).toFixed(2) + 'px ' + tra(x, 0, e).toFixed(2) + 'px)';
          cx = tra(x + w / 2 + spinta * k, a ? W / 2 : c.fx, e); cy = tra(y + h / 2, a ? H / 2 : c.fy, e); sc = tra(piccola * k, a ? 2 : 1, e);
        } else c.li.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) scale(' + k.toFixed(5) + ')';
        if (a) {
          c.tinta.style.transform = 'translate3d(' + (cx - iw * sc / 2).toFixed(2) + 'px,' + (cy - ih * sc / 2).toFixed(2) + 'px,0) scale(' + sc.toFixed(5) + ')'; c.velo.style.opacity = e.toFixed(3);
          c.cartello.style.transform = pieno ? 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')' : ''; c.cartello.style.opacity = (limite(1 - e * 3.2, 0, 1) * limite(1 - p * 2, 0, 1)).toFixed(3);
          c.film.style.visibility = pieno || c.caldo ? 'visible' : 'hidden'; cx = c.fx; cy = c.fy + (c.sfuma ? 0 : H * (1 - c.f.v)); sc = 1;   // il video sale dal basso
        }
        c.film.style.transform = 'translate3d(' + (cx - c.fw * sc / 2).toFixed(2) + 'px,' + (cy - c.fh * sc / 2).toFixed(2) + 'px,0) scale(' + sc.toFixed(5) + ')';
      });
      if (aperto >= 0 && sotto >= 0 && carte[aperto].sfuma) passaggi.fa(carte[aperto].f.v, roba(carte[aperto]), roba(carte[sotto]), W, H);
    }
    // un lavoro come lo vuole passaggi.js, e come si rimette a posto dopo
    function roba(c) { var s = slot(c.i); return { li: c.li, film: c.film, fissa: c.fissa, x: c.fx - c.fw / 2, y: c.fy - c.fh / 2, w: c.fw, h: c.fh, s: { x: s.x, y: s.y, w: tw, h: th } }; }
    function pulisci(c) { c.sfuma = false; c.f.fine = null; c.li.style.clipPath = c.li.style.opacity = c.film.style.filter = c.film.style.opacity = ''; }
    // la scheda grande col logo dei clienti con più lavori: sta davanti alle sue piccole e sparisce quando se ne apre una
    function copertine() {
      var chiaro = 1; carte.forEach(function (c) { chiaro = Math.min(chiaro, 1 - Math.max(c.p.v, c.e.v) * 5); }); capi.forEach(function (e, r) { e.style.opacity = limite(chiaro, 0, 1).toFixed(3); e.style.transform = 'translateY(' + ((griglia ? e.y : alto + r * (ch + vuoto + sopra)) - sopra) + 'px)'; });
      if (versione !== 'c') return; var entra = fermo ? 0 : Math.pow(1 - su, 1.5) * W * .3, sc = ch / ih * 1.35;
      gruppi.forEach(function (g) {
        if (!g.li) return; var x = g.x - lata(g) + entra, m = 0, si = x < W + 4 && x + cw > -4; g.carte.forEach(function (c) { m = Math.max(m, c.p.v, c.e.v); }); m = limite(1 - m * 4, 0, 1);
        g.li.style.visibility = si && m > 0 ? '' : 'hidden'; g.li.style.opacity = m.toFixed(3); g.li.style.zIndex = 11; g.li.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + g.y.toFixed(2) + 'px,0)';
        var spinta = -limite((x + cw / 2 - W / 2) / ((W + cw) / 2), -1, 1) * (iw * sc - cw) / 2; g.tinta.style.transform = 'translate3d(' + (cw / 2 + spinta - iw * sc / 2).toFixed(2) + 'px,' + (ch / 2 - ih * sc / 2).toFixed(2) + 'px,0) scale(' + sc.toFixed(5) + ')';
        if (griglia) {   // il logo si ritira: metà alta, un quarto o niente
          var n = g.carte.length, v = g.v, viaY = n > 3 ? ch : (ch + fessura) / 2, viaX = n === 3 ? (cw + fessura) / 2 : 0, ins = g.li.querySelector('.insegna');
          g.li.firstChild.style.clipPath = v > 0 ? 'inset(0 ' + (viaX * v).toFixed(2) + 'px ' + (n > 3 ? Math.min(ch, viaY * v * 1.03) : viaY * v).toFixed(2) + 'px 0)' : '';
          ins.style.transform = v > 0 ? 'translate(' + (-viaX / 2 * v).toFixed(2) + 'px,' + (-viaY / 2 * v).toFixed(2) + 'px) scale(' + (1 - (n === 3 ? .42 : .22) * v).toFixed(4) + ')' : ''; ins.style.opacity = n > 3 && v > 0 ? limite(1 - v * 1.6, 0, 1).toFixed(3) : '';
        }
        g.carte.forEach(function (c) { if (g.v < .004 && c.p.v < .01 && c.e.v <= 0) { if (griglia) c.li.style.opacity = '0'; else c.li.style.visibility = 'hidden'; } });
      });
    }
    // vanno solo i video che si vedono; con un lavoro aperto, solo il suo
    function video() {
      carte.forEach(function (c) {
        var va = su > .02 && velato < 1 && !D.hidden && (aperto >= 0 ? c.i === aperto : versione === 'b' ? c.vista : c.e.v > 0 || c.caldo), mostra = versione === 'b' && c.li.style.visibility === '' && su > 0 || va;
        if (mostra && !c.film.poster) c.film.poster = media + 'lavoro-' + c.n + '.jpg'; if (vetrina && !quieto && c.film.paused) va = false; if (c.fermo) return; if (va && !c.film.src) c.film.src = media + 'lavoro-' + c.n + '.mp4';
        if (fermo) return; if (va && c.film.paused) { var x = c.film.play(); if (x) x.catch(function () { }); } else if (!va && !c.film.paused) c.film.pause();
      });
    }
    function passo(t) {
      var dt = ultimo ? limite((t - ultimo) / 1000, .001, .05) : 1 / 60, ancora = false; giro = 0; if (mazzetti(t)) ancora = true;
      gruppi.forEach(function (g) { if (g.v === g.a) return; molla(g, g.a, dt); if (Math.abs(g.v - g.a) < .0004 && Math.abs(g.s) < .004) subito(g, g.a); else ancora = true; });
      if (scorri(dt)) ancora = true; ultimo = t; carte.forEach(function (c) { ['p', 'e', 'f', 'r'].forEach(function (k) { if (avanza(c[k], t)) ancora = true; }); });
      // il video della scheda sotto al mouse si prepara solo a movimento finito: caricarlo mentre il mazzetto si apre lo faceva scattare
      if (vicina && !vicina.caldo && aperto < 0) { if (!ancora && t - vicinaDal > 140) { vicina.caldo = true; prepara(vicina); } else ancora = true; }
      scalda(); disegna(); copertine(); video(); if (ancora && !giro) giro = requestAnimationFrame(passo); if (!giro) ultimo = 0;
    }
    function sveglia() { if (!giro) giro = requestAnimationFrame(passo); }

    function racconta(i) {
      var c = carte[i]; racconto.querySelector('h3').innerHTML = c.nome.split(/<br\s*\/?>/).map(function (x) { return '<span class="riga"><span>' + x.trim() + '</span></span>'; }).join('');
      racconto.querySelector('.tipo').textContent = c.tipo; racconto.querySelector('.dice').textContent = c.dice; var l = racconto.querySelector('a'); l.href = c.link; l.textContent = c.sito ? 'Apri il sito' : 'Guarda il reel su Instagram'; racconto.classList.toggle('sito', c.sito); racconto.offsetWidth; racconto.classList.add('mostra');
    }
    // appena il mouse è sulla scheda si prepara quello che servirà aprendola (in A il video parte già, nascosto): se no il primo istante scatta
    function prepara(c) {
      if (versione === 'b' && !c.pronto) { c.pronto = true; var u = media + (c.sito ? 'tinta-' : 'fondo-') + c.n + '.jpg', m = new Image(); m.src = u; var metti = function () { c.fondo.style.backgroundImage = 'url("' + u + '")'; }; m.decode().then(metti, metti); }
      if (!c.fissa) { c.fissa = new Image(); c.fissa.src = media + 'lavoro-' + c.n + '.jpg'; }
      if (versione !== 'b' && !c.film.src) { c.film.poster = media + 'lavoro-' + c.n + '.jpg'; if (c.fermo) return; c.film.preload = 'auto'; c.film.src = media + 'lavoro-' + c.n + '.mp4'; }
    }
    // il primo video della pagina costa caro (si accende il decodificatore): lo si fa partire di nascosto appena si arriva qui, non al primo clic
    var scaldato = false; function scalda() { if (vetrina || scaldato || versione === 'b' || su < 1 || fermo) return; scaldato = true; var c = carte[0]; prepara(c); c.caldo = true; setTimeout(function () { c.caldo = false; sveglia(); }, 900); }
    var attesa = 0, arriva = false;
    function apri(i, giunta) {
      if (aperto === i || chiude) return;
      // clic mentre la sezione sta ancora arrivando: prima va a posto, poi si apre
      if (su < 1 && !vetrina) { if (!giunta && !arriva) { arriva = true; vai(420).then(function () { scrollTo(0, cima()); sveglia(); setTimeout(function () { arriva = false; apri(i, true); }, 50); }); } return; }
      var prima = aperto, c = carte[i]; quando = performance.now(); clearTimeout(attesa);
      if (sotto >= 0) riponi(sotto); prepara(c); c.e.fine = null;
      if (prima < 0) { blocco = scrollY; if (!griglia) allinea(); carte.forEach(function (o) { if (o !== c) { subito(o.r, 1); subito(o.e, 0); verso(o.p, 1, RITARDO * Math.min(8, Math.abs(o.i - i) - 1)); } }); }
      else { var pr = carte[prima]; pulisci(pr); subito(pr.f, 1); sotto = prima; c.e.fine = function () { riponi(prima); }; gruppi.forEach(function (g) { subito(g, g === c.g && g.carte.length > 1 ? 1 : 0); }); mostra(c.g); X = meta; vX = 0; }   // la fila, che adesso non si vede, si porta già dove sta questo lavoro
      if (c.sito && c.film.readyState) c.film.currentTime = 0;   // un sito riparte sempre dalla sua prima schermata
      if (tel) striscia.scrollTo({ left: lato + i * (tw + tv) - W / 2, behavior: fermo ? 'auto' : 'smooth' });
      aperto = i; c.sfuma = versione === 'c' && prima >= 0; mini.forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); var m = b.firstChild; if (!m.src) m.src = m.dataset.src; });
      if (c.sfuma) { var fine = c.e.fine; subito(c.e, 1); c.f.v = 0; palco.dataset.passa = passaggi.scegli(carte[prima].sito === c.sito); var modo = passaggi.ora(); verso(c.f, 1, 60, modo.dura); c.f.curva = modo.curva; c.f.fine = function () { pulisci(c); fine(); }; }   // da un lavoro all'altro: vedi passaggi.js
      else { c.e.v = Math.max(c.e.v, .0001); verso(c.e, 1); if (versione !== 'b') { c.f.v = 0; verso(c.f, 1, 180, 1100); } }
      palco.classList.add('aperto'); racconto.classList.remove('mostra'); attesa = setTimeout(function () { racconta(i); }, prima < 0 ? 260 : versione === 'c' && carte[prima].sito && !c.sito && !fermo ? passaggi.ora().dura * .72 : 330); sveglia();
    }
    // aperto un lavoro, la sezione torna a tutto schermo: se no sotto spunta quella dopo
    function allinea() { var da = scrollY, a = cima(), t0 = performance.now(); if (Math.abs(a - da) < 2) return; (function g(t) { if (aperto < 0 && t > t0 + 60) return; var u = fermo ? 1 : limite((t - t0) / 600, 0, 1); blocco = Math.round(tra(da, a, morbida(u))); scrollTo(0, blocco); if (u < 1) requestAnimationFrame(g); })(t0); }
    // il lavoro di prima, ormai coperto, torna tra le miniature salendo dal basso
    function riponi(j) { var c = carte[j]; pulisci(c); subito(c.e, 0); subito(c.f, 0); subito(c.p, 1); c.r.v = 0; if (sotto === j) sotto = -1; verso(c.r, 1, 0, 600); }
    function chiudi() {
      if (vetrina || aperto < 0 || chiude) return Promise.resolve(); var i = aperto, c = carte[i]; pulisci(c); indicata = -1; dove.classList.remove('si'); if (sotto >= 0) { var j = sotto; riponi(j); subito(carte[j].r, 1); } clearTimeout(attesa); racconto.classList.remove('mostra'); palco.classList.remove('aperto');
      subito(c.p, 0); if (versione !== 'b') verso(c.f, 0, 0, 420);
      carte.forEach(function (o) { if (o !== c) { subito(o.r, 1); verso(o.p, 0, RITARDO * Math.min(8, Math.abs(o.i - i) - 1)); } });
      return new Promise(function (ok) { chiude = true; c.e.fine = function () { aperto = -1; chiude = false; ok(); sveglia(); }; verso(c.e, 0); });
    }
    // scorrimento morbido fatto da noi: quello del browser è troppo svelto su distanze lunghe
    function vai(tempo) {
      var da = scrollY, a = cima(), t0 = performance.now(), ms = fermo ? 1 : tempo || 1150; if (Math.abs(a - da) < 3) return Promise.resolve();
      return new Promise(function (ok) { (function g(t) { var u = limite((t - t0) / ms, 0, 1), k = u < .5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2; scrollTo(0, tra(da, a, k)); if (u < 1) requestAnimationFrame(g); else ok(); })(t0); });
    }
    addEventListener('wheel', function (e) {
      if (vetrina) return;
      if (aperto >= 0) { e.preventDefault(); if (!chiude && Math.abs(e.deltaY) > 3 && performance.now() - quando > 700) chiudi(); return; }
      if (!griglia && su === 1 && velato < .3 && Math.abs(e.deltaX) > Math.abs(e.deltaY) && palco.contains(e.target)) { e.preventDefault(); calma = false; meta = limite(meta + e.deltaX, 0, corsa()); sveglia(); }   // trackpad di lato
    }, { passive: false });
    addEventListener('scroll', function () { if (vetrina) { quieto = false; clearTimeout(sosta); sosta = setTimeout(function () { quieto = true; sveglia(); }, 160); } else if (aperto >= 0 && Math.abs(scrollY - blocco) > 2) scrollTo(0, blocco); if (griglia) mosso = true; sveglia(); }, { passive: true });
    addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (aperto < 0) { if (d && !griglia && su === 1 && velato < .3) { sposta(d); e.preventDefault(); } return; }
      if (chiude || vetrina && (!d || su < 1 || velato > .3)) return; if (e.key === 'Escape') chiudi(); else if (d) apri((aperto + d + N) % N); else return; e.preventDefault();
    });
    // col dito: di lato si cambia lavoro; nella pagina di tutti i lavori, in su o in giù si chiude
    var tocco = null; palco.addEventListener('pointerdown', function (e) { dito = e.pointerType !== 'mouse'; tocco = dito && aperto >= 0 && !striscia.contains(e.target) ? { x: e.clientX, y: e.clientY } : null; });
    palco.addEventListener('pointercancel', function () { tocco = null; });
    palco.addEventListener('pointerup', function (e) { if (!tocco || chiude || aperto < 0) return; var dx = e.clientX - tocco.x, dy = e.clientY - tocco.y; tocco = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) { if (!vetrina || su === 1 && velato < .3) apri((aperto + (dx < 0 ? 1 : -1) + N) % N); } else if (!vetrina && Math.abs(dy) > 70) chiudi(); });
    // trascinare la fila col mouse
    fila.addEventListener('dragstart', function (e) { e.preventDefault(); });
    fila.addEventListener('pointerdown', function (e) { trascinato = false; if (griglia || aperto >= 0 || e.button || e.pointerType !== 'mouse') return; presa = { x: e.clientX, meta: meta, ux: e.clientX, ut: e.timeStamp, v: 0 }; });
    addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') { mouse = { x: e.clientX, y: e.clientY }; mosso = true; if (su > .9) sveglia(); } if (!presa) return; var d = e.clientX - presa.x, dt = e.timeStamp - presa.ut;
      if (!trascinato && Math.abs(d) > 6) { trascinato = true; calma = false; palco.classList.add('trascina'); } if (!trascinato) return; if (dt > 0) { presa.v = presa.v * .6 + (e.clientX - presa.ux) / dt * .4; presa.ux = e.clientX; presa.ut = e.timeStamp; } meta = limite(presa.meta - d, 0, corsa()); sveglia();
    });
    function lascia(e) { if (!presa) return; if (trascinato) { if (e.timeStamp - presa.ut < 80) meta = limite(meta - presa.v * 260, 0, corsa()); setTimeout(function () { trascinato = false; }, 0); } presa = null; palco.classList.remove('trascina'); sveglia(); }
    addEventListener('pointerup', lascia); addEventListener('pointercancel', lascia); D.documentElement.addEventListener('pointerleave', function () { mouse = null; sveglia(); });
    frecce.forEach(function (b, i) { b.addEventListener('click', function () { sposta(i ? 1 : -1); }); });
    if (!vetrina) palco.querySelector('.chiudi').addEventListener('click', chiudi);
    addEventListener('resize', function () { misura(); sveglia(); }); D.addEventListener('visibilitychange', sveglia);
    function tinte() { if (versione !== 'b') carte.forEach(function (c) { var n = versione === 'c' && c.logo && c.g.carte.length < 2 ? c.logo + '-logo' : c.n; if (c.t !== n) { c.t = n; c.tinta.style.backgroundImage = 'url("' + media + 'tinta-' + n + '.jpg")'; } }); if (versione === 'c') gruppi.forEach(function (g) { if (g.li && !g.t) { g.t = 1; var c = g.carte[0]; g.tinta.style.backgroundImage = 'url("' + media + 'tinta-' + (c.logo ? c.logo + '-logo' : c.n) + '.jpg")'; } }); }
    function metti(v) {
      versione = palco.dataset.lavori = v; carte.forEach(function (c) { subito(c.e, 0); subito(c.p, 0); subito(c.f, 0); subito(c.r, 1); c.pieno = null; c.film.style.visibility = c.cartello.style.opacity = c.cartello.style.transform = ''; });
      aperto = sotto = -1; chiude = false; palco.classList.remove('aperto'); racconto.classList.remove('mostra'); if (D.readyState === 'complete') tinte(); misura(); scorri(1 / 60); disegna(); copertine(); sveglia();
    }
    // la home parte col primo lavoro già aperto; il testo sale quando la sezione è quasi arrivata
    function esponi() {
      carte.forEach(function (c) { subito(c.p, 1); c.a.tabIndex = -1; c.film.poster = media + 'lavoro-' + c.n + '.jpg'; }); subito(carte[0].e, 1); subito(carte[0].f, 1); aperto = 0; mini[0].setAttribute('aria-current', 'true'); palco.classList.add('aperto'); disegna(); copertine();
      addEventListener('load', function () {
        mini.forEach(function (b) { b.firstChild.src = b.firstChild.dataset.src; });
        // si disegna prima, fuori dallo schermo e mentre la home è ferma: se no il primo colpo di rotella scatta
        var f = new Image(); f.src = carte[0].film.poster; Promise.all([f].concat(mini.map(function (b) { return b.firstChild; })).map(function (m) { return m.decode().catch(function () { }); })).then(function () { pronta = true; sveglia(); });
      });
      new IntersectionObserver(function (v, io) { if (v[v.length - 1].intersectionRatio > .6) { io.disconnect(); racconta(aperto); } }, { threshold: [0, .3, .6, .7] }).observe(palco);
    }
    addEventListener('load', tinte); metti(versione); if (vetrina) esponi();
    return { versione: metti, vela: function (v) { if (v !== velato) { velato = v; sveglia(); } },   // quanto la sezione dopo copre questa, da 0 a 1

       vai: vai, chiudi: chiudi, dentro: dentro, cima: cima, palco: palco };
  };
})();
