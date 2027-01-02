/* Nastro di palline attorno a una sfera: un'onda lo percorre e le stringe o le allarga.
   Disegnato dal vivo, niente video. Lo sfondo resta trasparente. Uso: Sfera(canvas, {arancio, colori, morbida, grossa}) -> {regola(opzioni), gira(si), disegna(ms, misura, scala, da, strada), punti(), estremi(), tela}.
   colori: sei colori [r,g,b] dal bordo al centro di un fascio obliquo (da in alto a destra a in basso a sinistra), che oscilla piano: i pallini, girando, lo attraversano (vince su arancio).
   arancio: tutte del colore del logo (se no nere, con una sola arancione). morbida: 0 = bordo netto, 1 = molto sfocate. */
(function () {
  'use strict';
  var COLONNE = 48, FILE = 15, GIRO = 3.2,          // puntini attorno, puntini in altezza, secondi per un'onda (in media: accelera e rallenta)
      GRANDE = .76, CENTRO = .745,                   // diametro (in altezze di schermo) e posizione orizzontale su PC
      PALLINO = { colonna: 3, fila: 7, volte: 1.9 }; // quale puntino è arancione e quanto è più grande
  var V = ['attribute vec3 a;uniform vec2 m,c;uniform float r,davanti,morb,solo,grossa;uniform vec3 fasi,forze,giri,ink,pal[6];uniform float sfuma;varying float z,o,d,e;varying vec3 tinta;',
    'void main(){float l=a.x+giri.y,v=a.y;o=a.z*(1.-sfuma);e=morb;',
    ' float la=.42*v+forze.x*sin(3.*a.x+fasi.x+1.7*v)+forze.y*sin(2.*a.x+fasi.y+1.2*v)+forze.z*sin(5.*a.x+fasi.z-1.4*v);',   // tre onde insieme: lo sfasamento lungo v stringe e allarga le file
    ' vec3 p=vec3(cos(la)*sin(l),sin(la),cos(la)*cos(l));',
    ' float k=.60+giri.x;p.yz=mat2(cos(k),-sin(k),sin(k),cos(k))*p.yz;',   // il nastro è inclinato: davanti sta in alto, dietro in basso
    ' p.xy=mat2(cos(giri.z),-sin(giri.z),sin(giri.z),cos(giri.z))*p.xy;z=p.z;tinta=ink;if(sfuma>.5){float w=.64*p.x-.77*p.y-.10-.10*sin(fasi.x*.23),t=(1.-clamp((sqrt(w*w+.03)-.173)/(w<0.?.92:.86),0.,1.))*5.;tinta=pal[0];for(int i=1;i<6;i++)tinta=mix(tinta,pal[i],clamp(t-float(i-1),0.,1.));}float s=1./(1.-.10*z);vec2 q=c+p.xy*r*s;',
    ' d=2.*r*m.y*mix(.0145,.0305,smoothstep(-.95,.95,z))*(o>.5&&solo>.5?o:1.)*grossa;',
    ' bool si=davanti>.5?z>=0.:z<0.;gl_Position=si?vec4(q.x*2.*m.y/m.x,q.y*2.-.03,0.,1.):vec4(3.,3.,0.,1.);gl_PointSize=d*(1.+morb)+2.;}'].join('\n');
  var F = ['precision mediump float;varying float z,o,d,e;varying vec3 tinta;uniform float dietro;',
    'void main(){float g=length(gl_PointCoord-.5)*(d*(1.+e)+2.),a=smoothstep(d*.5*(1.+e)+.6,d*.5*(1.-e)-.6,g);',
    ' if(o<.5)a*=mix(dietro,1.,smoothstep(-.75,.35,z));gl_FragColor=vec4((o>.5?vec3(1.,.353,.122):tinta)*a,a);}'].join('\n');
  window.Sfera = function (tela, op) {
    op = op || {}; var g = tela.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!g) return null;
    var fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, acceso = true, visto = true, mai = true, r = 0, dati = [], P = g.createProgram();
    [[g.VERTEX_SHADER, V], [g.FRAGMENT_SHADER, F]].forEach(function (s) { var h = g.createShader(s[0]); g.shaderSource(h, s[0] === g.VERTEX_SHADER ? 'precision highp float;' + s[1] : s[1]); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(h)); g.attachShader(P, h); });
    g.bindAttribLocation(P, 0, 'a'); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) console.error(g.getProgramInfoLog(P)); g.useProgram(P);
    for (var i = 0; i < COLONNE; i++) for (var j = 0; j < FILE; j++) if (i !== PALLINO.colonna || j !== PALLINO.fila) dati.push(i / COLONNE * Math.PI * 2, j / (FILE - 1) * 2 - 1, 0);
    dati.push(PALLINO.colonna / COLONNE * Math.PI * 2, PALLINO.fila / (FILE - 1) * 2 - 1, PALLINO.volte);   // per ultimo: sta sopra gli altri
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(dati), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); var u = {}; ['m', 'fasi', 'forze', 'giri', 'r', 'c', 'davanti', 'ink', 'morb', 'solo', 'grossa', 'pal', 'sfuma', 'dietro'].forEach(function (n) { u[n] = g.getUniformLocation(P, n); });
    var NE = [.063, .059, .035], AR = [1, .353, .122];
    // movimento a caso ma morbido: ogni visita parte da un punto diverso e non si ripete
    var seme = Math.random() * 1000, fasi = [seme % 6.28, seme * 1.7 % 6.28, seme * 2.3 % 6.28], forze = [.13, .08, .03], giri = [0, 0, 0], prima = 0, tempo = 0;
    function caso(i, s) { var x = Math.sin(i * 127.1 + s * 311.7 + seme) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; }
    function va(ogni, s) { var x = tempo / ogni, i = Math.floor(x), f = x - i; f = f * f * f * (f * (f * 6 - 15) + 10); return caso(i, s) * (1 - f) + caso(i + 1, s) * f; }   // da -1 a 1, cambia ogni tot secondi
    function muovi(ms) {
      var dt = fermo ? 0 : Math.min(.05, Math.max(0, (ms - prima) / 1000)), w = 6.283 / GIRO; prima = ms; tempo += dt;
      fasi[0] += dt * w * (.85 + .75 * va(2.7, 1)); fasi[1] += dt * w * (.25 + .85 * va(3.9, 2)); fasi[2] -= dt * w * (.55 + .7 * va(3.1, 3));
      forze[0] = .125 + .065 * va(3.3, 4); forze[1] = .085 + .070 * va(4.7, 5); forze[2] = .024 + .022 * va(2.9, 6);
      var troppo = (forze[0] * 1.7 + forze[1] * 1.2 + forze[2] * 1.4) / .37; if (troppo > 1) for (var i = 0; i < 3; i++) forze[i] /= troppo;   // oltre, le file si accavallano
      giri[0] = .13 * va(5.3, 7); giri[1] = .45 * va(7.9, 8); giri[2] = .16 * va(6.1, 9);   // inclinazione, giro su se stessa, dondolio
    }
    // scala, da, strada: servono all'apertura, dove la palla esce dal pallino del logo ([x, y] da 0 a 1) e va al suo posto (strada da 0 a 1)
    var scala = 1, cx = 0, cy = 0;
    function raggioTel(s) { return Math.min(.41, (op.telR || .40) * s); }   // sul telefono: telR = raggio in larghezze dello schermo, telY = quanto sta sopra (+) o sotto (-) al centro
    function disegna(ms, misura, quanto, da, strada) {
      scala = quanto === undefined ? 1 : quanto;
      var c = misura || tela, d = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (!w) return;
      if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; } g.viewport(0, 0, w, h);
      var n = op.arancio ? AR : NE, tel = innerWidth <= 900, s = w / h; cx = tel ? 0 : (CENTRO - .5) * s; cy = tel ? op.telY || 0 : 0; if (da && strada < 1) { cx = (da[0] - .5) * s * (1 - strada) + cx * strada; cy = (da[1] - .485) * (1 - strada) - .15 * Math.sin(Math.PI * Math.min(1, strada * 1.15)); } g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      g.uniform2f(u.m, w, h); muovi(ms); g.uniform3fv(u.fasi, fasi); g.uniform3fv(u.forze, forze); g.uniform3fv(u.giri, giri); g.uniform1f(u.r, scala * (tel ? raggioTel(s) : GRANDE / 2)); g.uniform2f(u.c, cx, cy); g.uniform3fv(u.ink, n); g.uniform1f(u.morb, op.morbida || 0); g.uniform1f(u.solo, op.arancio || op.colori ? 0 : 1); g.uniform1f(u.sfuma, op.colori ? 1 : 0); g.uniform1f(u.dietro, op.dietro || .26); if (op.colori) g.uniform3fv(u.pal, [].concat.apply([], op.colori).map(function (x) { return x / 255; })); g.uniform1f(u.grossa, op.grossa || 1);
      if (scala <= .01) g.uniform2f(u.c, 9, 0);   // ancora invisibile: si disegna lo stesso, fuori dallo schermo, così non scatta quando compare
      for (var k = 0; k < 2; k++) { g.uniform1f(u.davanti, k); g.drawArrays(g.POINTS, 0, dati.length / 3); }
    }
    // dove stanno adesso le palline sullo schermo (x da sinistra, y dal basso, da 0 a 1): stesso calcolo della parte grafica, una fila sì e una no. Serve alla sfumatura che segue la palla
    var posti = new Float32Array(COLONNE * Math.ceil(FILE / 2) * 2);
    function punti() {
      var w = tela.width, h = tela.height, tel = innerWidth <= 900, s = w / h, raggio = tel ? raggioTel(s) : GRANDE / 2, cx = tel ? 0 : (CENTRO - .5) * s, k = .60 + giri[0], ck = Math.cos(k), sk = Math.sin(k), cd = Math.cos(giri[2]), sd = Math.sin(giri[2]), n = 0;
      for (var i = 0; i < COLONNE; i++) for (var j = 0; j < FILE; j += 2) {
        var ax = i / COLONNE * Math.PI * 2, v = j / (FILE - 1) * 2 - 1, l = ax + giri[1], la = .42 * v + forze[0] * Math.sin(3 * ax + fasi[0] + 1.7 * v) + forze[1] * Math.sin(2 * ax + fasi[1] + 1.2 * v) + forze[2] * Math.sin(5 * ax + fasi[2] - 1.4 * v),
            x = Math.cos(la) * Math.sin(l), y = Math.sin(la), z = Math.cos(la) * Math.cos(l), y1 = ck * y + sk * z, z1 = ck * z - sk * y, q = raggio / (1 - .10 * z1);
        posti[n++] = .5 + (cx + (cd * x + sd * y1) * q) / s; posti[n++] = .485 + cy + (cd * y1 - sd * x) * q;
      }
      return posti;
    }
    function estremi() { var s = tela.width / tela.height, tel = innerWidth <= 900, r = 1.035 * scala * (tel ? raggioTel(s) : GRANDE / 2); return [.5 + (cx - r) / s, .5 + (cx + r) / s]; }   // dove comincia e dove finisce la palla, da 0 a 1
    function passo(ms) { r = 0; if (!acceso || !(visto || mai)) return; disegna(ms); mai = false; if (!fermo) avvia(); }   // la prima volta disegna anche da nascosta
    function avvia() { if (!r) r = requestAnimationFrame(passo); }
    if (tela.parentNode) { new IntersectionObserver(function (e) { visto = e[e.length - 1].isIntersecting; if (visto) avvia(); }).observe(tela.parentNode); addEventListener('resize', function () { mai = true; avvia(); }); avvia(); }
    return { tela: tela, disegna: disegna, punti: punti, estremi: estremi, regola: function (x) { for (var k in x) op[k] = x[k]; mai = true; avvia(); }, gira: function (x) { acceso = x; if (x) avvia(); } };
  };
})();
