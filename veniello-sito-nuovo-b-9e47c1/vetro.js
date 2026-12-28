/* Vetro a righe davanti a un altro disegno (la sfera di palline): ogni riga ripiega e ammorbidisce quello che c'è dietro.
   Il fondo lo disegna lui: avorio a sinistra e, se c'è «scuro», un colore scuro a destra con un bordo morbido e irregolare che si muove appena (su telefono: avorio in alto, scuro in basso).
   Uso: Vetro(canvas, fonte, {righe, piega, inizio, velo, scuro, tinta, verso, luce}); fonte = oggetto con .tela (trasparente) e .disegna(ms, misura), per esempio Sfera().
   scuro: [r,g,b] da 0 a 255, oppure null = tutto avorio. tinta e verso: quanto colore e quale (gradi) nel mezzo del passaggio, perché non diventi grigio. */
(function () {
  'use strict';
  var AVORIO = [245, 244, 239];
  var V = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var F = ['precision highp float;varying vec2 u;uniform sampler2D f,s;uniform vec2 m,Z;uniform float R,K,L,B,C,T;',
    'float caso(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}',
    // quanto è scuro il fondo in un punto: 0 avorio, 1 scuro. Z = dove sta il centro del passaggio e quanto è largo
    'float buio(vec2 q){float d;if(L<0.)d=Z.x-q.y+.045*sin(q.x*4.2+T*.21)+.03*sin(q.x*9.1-T*.16);',
    ' else d=q.x-Z.x+.125*smoothstep(.72,1.,q.y)-.022*sin(q.y*4.1+.6+T*.17)-.012*sin(q.y*9.7-T*.13);return smoothstep(-Z.y,Z.y,d);}',
    'vec3 fondo(float b){return texture2D(s,vec2(.002+.996*b,.5)).rgb;}',
    'vec4 palle(float x,float y){return texture2D(f,vec2(clamp(x,.001,.999),1.-y));}',
    'void main(){float n=u.x*R,i=floor(n),x=fract(n)-.5,dove=smoothstep(L,L+.05,u.x),b=(i+.5)/R+x*(1.+5.6*x*x)*K/R;vec4 v=vec4(0.);',
    ' vec2 e=vec2(B*m.y/m.x,B);for(int j=-2;j<=2;j++)for(int k=-1;k<=1;k++)v+=palle(b+float(j)*e.x*.5,u.y+float(k)*e.y);v/=15.;',   // vetro appena smerigliato
    ' if(L<0.)v*=1.-smoothstep(.80,1.,u.y);float h=buio(vec2(b,u.y));vec3 c=fondo(h)*(1.-v.a)+v.rgb;',
    ' float o=abs(x)*2.;c*=1.-.075*pow(o,4.)+.02*(1.-o)-.014*x;c+=C*h*(.55*pow(o,6.)*step(x,0.)+.30*(1.-o)-.10);',                 // sul chiaro il bordo di ogni riga fa un filo d'ombra, sullo scuro un filo di luce
    ' if(L<0.)c=mix(c,fondo(0.),smoothstep(.84,1.,u.y));else{v=palle(u.x,u.y);c=mix(fondo(buio(u))*(1.-v.a)+v.rgb,c,dove);}',
    ' gl_FragColor=vec4(c+(caso(gl_FragCoord.xy)-.5)*.014,1.);}'].join('\n');
  // passaggio da un colore all'altro nello spazio OKLab, con un po' di tinta in più nel mezzo
  function lin(x) { x /= 255; return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }
  function lab(c) { var r = lin(c[0]), g = lin(c[1]), b = lin(c[2]), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; }
  function rgb(q) { var l = Math.pow(q[0] + .3963377774 * q[1] + .2158037573 * q[2], 3), m = Math.pow(q[0] - .1055613458 * q[1] - .0638541728 * q[2], 3), s = Math.pow(q[0] - .0894841775 * q[1] - 1.291485548 * q[2], 3); return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(function (x) { x = Math.min(1, Math.max(0, x)); return Math.round(255 * (x <= .0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - .055)); }); }
  function scala(scuro, tinta, verso) {
    var a = lab(AVORIO), b = lab(scuro || AVORIO), v = (verso || 0) * Math.PI / 180, fuori = new Uint8Array(1024);
    for (var i = 0; i < 256; i++) { var t = i / 255, k = scuro ? Math.sin(Math.PI * t) * (tinta || 0) : 0, c = rgb([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + k * Math.cos(v), a[2] + (b[2] - a[2]) * t + k * Math.sin(v)]); fuori.set([c[0], c[1], c[2], 255], i * 4); }
    return fuori;
  }
  window.Vetro = function (t, fonte, op) {
    var g = t.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!g || !fonte) return null;
    var o = { righe: 48, righeTel: 15, piega: 1.35, inizio: .47, velo: .0022, scuro: null, tinta: 0, verso: 0, luce: .13, passaggio: [.575, .105], passaggioTel: [.80, .17] },
      fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, visto = true, mai = true, acceso = true, r = 0, P = g.createProgram(), u = {}, seme = Math.random() * 60;
    function trama(n) { g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, g.createTexture()); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (x) { g.texParameteri(g.TEXTURE_2D, x[0], x[1]); }); }
    function regola(x) { for (var k in x) o[k] = x[k]; g.activeTexture(g.TEXTURE1); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 256, 1, 0, g.RGBA, g.UNSIGNED_BYTE, scala(o.scuro, o.tinta, o.verso)); g.activeTexture(g.TEXTURE0); mai = true; avvia(); }
    [[g.VERTEX_SHADER, V], [g.FRAGMENT_SHADER, F]].forEach(function (s) { var h = g.createShader(s[0]); g.shaderSource(h, s[1]); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(h)); g.attachShader(P, h); });
    g.bindAttribLocation(P, 0, 'p'); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) console.error(g.getProgramInfoLog(P)); g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    trama(1); trama(0); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    ['m', 'Z', 'R', 'K', 'L', 'B', 'C', 'T', 'f', 's'].forEach(function (n) { u[n] = g.getUniformLocation(P, n); }); g.uniform1i(u.f, 0); g.uniform1i(u.s, 1);
    function passo(ms) {
      r = 0; if (!acceso || !(visto || mai)) return; var d = Math.min(1.5, devicePixelRatio || 1), w = Math.round(t.clientWidth * d), h = Math.round(t.clientHeight * d), tel = innerWidth <= 900; if (!w) return;
      if (t.width !== w || t.height !== h) { t.width = w; t.height = h; } g.viewport(0, 0, w, h); fonte.disegna(ms, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, fonte.tela);
      g.uniform2f(u.m, w, h); g.uniform2fv(u.Z, tel ? o.passaggioTel : o.passaggio); g.uniform1f(u.R, tel ? o.righeTel : o.righe); g.uniform1f(u.K, o.piega); g.uniform1f(u.L, tel ? -1 : o.inizio); g.uniform1f(u.B, o.velo); g.uniform1f(u.C, o.scuro ? o.luce : 0); g.uniform1f(u.T, seme + (fermo ? 0 : ms / 1000));
      g.drawArrays(g.TRIANGLES, 0, 3); mai = false;   // la prima volta disegna anche da nascosto: così non scatta quando compare
      if (!fermo) avvia();
    }
    function avvia() { if (!r) r = requestAnimationFrame(passo); }
    regola(op || {});
    new IntersectionObserver(function (e) { visto = e[e.length - 1].isIntersecting; if (visto) avvia(); }).observe(t.parentNode); addEventListener('resize', function () { mai = true; avvia(); });
    return { fonte: fonte, regola: regola, gira: function (x) { acceso = x; if (x) { mai = true; avvia(); } } };
  };
})();
