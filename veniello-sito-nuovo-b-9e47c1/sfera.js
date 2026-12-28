/* Nastro di puntini attorno a una sfera: un'onda lo percorre e stringe o allarga i puntini. Uno solo è arancione: il pallino del logo.
   Disegnato dal vivo, niente video. Uso: Sfera(canvas, {scura, fondo}) -> {tono(scura), gira(si), disegna(ms), tela}. */
(function () {
  'use strict';
  var COLONNE = 48, FILE = 15, GIRO = 3.0,          // puntini attorno, puntini in altezza, secondi per un'onda
      GRANDE = .76, CENTRO = .745,                   // diametro (in altezze di schermo) e posizione orizzontale su PC
      PALLINO = { colonna: 3, fila: 7, volte: 1.9 }; // quale puntino è arancione e quanto è più grande
  var V = ['attribute vec3 a;uniform vec2 m;uniform float t,r,cx,davanti;varying float z,o,d;',
    'void main(){float l=a.x,v=a.y;o=a.z;',
    ' float la=.42*v+.185*sin(3.*l+t+1.75*v)+.025*sin(2.*l-t*.5);',      // l'onda: lo sfasamento lungo v è quello che stringe e allarga le file
    ' vec3 p=vec3(cos(la)*sin(l),sin(la),cos(la)*cos(l));',
    ' float k=.60+.04*sin(t*.31);p.yz=mat2(cos(k),-sin(k),sin(k),cos(k))*p.yz;',   // il nastro è inclinato: davanti sta in alto, dietro in basso
    ' z=p.z;float s=1./(1.-.10*z);vec2 q=vec2(cx,0.)+p.xy*r*s;',
    ' d=2.*r*m.y*mix(.0145,.0305,smoothstep(-.95,.95,z))*(o>.5?o:1.);',
    ' bool si=davanti>.5?z>=0.:z<0.;gl_Position=si?vec4(q.x*2.*m.y/m.x,q.y*2.-.03,0.,1.):vec4(3.,3.,0.,1.);gl_PointSize=d+2.;}'].join('\n');
  var F = ['precision mediump float;varying float z,o,d;uniform vec3 ink,fondo;',
    'void main(){float g=length(gl_PointCoord-.5)*(d+2.),a=smoothstep(d*.5+.6,d*.5-.6,g);',
    ' vec3 c=o>.5?vec3(1.,.353,.122):mix(fondo,ink,mix(.26,1.,smoothstep(-.75,.35,z)));gl_FragColor=vec4(c*a,a);}'].join('\n');
  window.Sfera = function (tela, op) {
    op = op || {}; var g = tela.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!g) return null;
    var fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, scura = !!op.scura, acceso = true, visto = true, mai = true, r = 0, dati = [], P = g.createProgram();
    [[g.VERTEX_SHADER, V], [g.FRAGMENT_SHADER, F]].forEach(function (s) { var h = g.createShader(s[0]); g.shaderSource(h, s[0] === g.VERTEX_SHADER ? 'precision highp float;' + s[1] : s[1]); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(h)); g.attachShader(P, h); });
    g.bindAttribLocation(P, 0, 'a'); g.linkProgram(P); g.useProgram(P);
    for (var i = 0; i < COLONNE; i++) for (var j = 0; j < FILE; j++) if (i !== PALLINO.colonna || j !== PALLINO.fila) dati.push(i / COLONNE * Math.PI * 2, j / (FILE - 1) * 2 - 1, 0);
    dati.push(PALLINO.colonna / COLONNE * Math.PI * 2, PALLINO.fila / (FILE - 1) * 2 - 1, PALLINO.volte);   // per ultimo: sta sopra gli altri
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(dati), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); var u = {}; ['m', 't', 'r', 'cx', 'davanti', 'ink', 'fondo'].forEach(function (n) { u[n] = g.getUniformLocation(P, n); });
    var AV = [.961, .957, .937], NE = [.063, .059, .035];
    function disegna(ms, misura) {
      var c = misura || tela, d = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (!w) return;
      if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; } g.viewport(0, 0, w, h);
      var f = scura ? NE : AV, n = scura ? AV : NE, tel = innerWidth <= 760, s = w / h; if (op.fondo) g.clearColor(f[0], f[1], f[2], 1); else g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      g.uniform2f(u.m, w, h); g.uniform1f(u.t, fermo ? 1.2 : ms / 1000 / GIRO * Math.PI * 2); g.uniform1f(u.r, tel ? Math.min(.41, .40 * s) : GRANDE / 2); g.uniform1f(u.cx, tel ? 0 : (CENTRO - .5) * s); g.uniform3fv(u.ink, n); g.uniform3fv(u.fondo, f);
      for (var k = 0; k < 2; k++) { g.uniform1f(u.davanti, k); g.drawArrays(g.POINTS, 0, dati.length / 3); }
    }
    function passo(ms) { r = 0; if (!acceso || !(visto || mai)) return; disegna(ms); mai = false; if (!fermo) avvia(); }   // la prima volta disegna anche da nascosta
    function avvia() { if (!r) r = requestAnimationFrame(passo); }
    if (tela.parentNode) { new IntersectionObserver(function (e) { visto = e[e.length - 1].isIntersecting; if (visto) avvia(); }).observe(tela.parentNode); addEventListener('resize', function () { mai = true; avvia(); }); avvia(); }
    return { tela: tela, disegna: disegna, tono: function (x) { scura = x; mai = true; avvia(); }, gira: function (x) { acceso = x; if (x) avvia(); } };
  };
})();
