/* Vetro a righe davanti a un altro disegno (la sfera di palline): ogni riga ripiega e ammorbidisce quello che c'è dietro.
   Il fondo lo disegna lui: avorio a sinistra e, se c'è «scuro», un colore scuro a destra (su telefono: avorio in alto, scuro in basso). Come finisce lo scuro lo dice «bordo»:
   'sfumata' = morbido e irregolare, si muove appena; 'netta' = taglio dritto dove comincia il vetro; 'segue' = sfumatura nella metà sinistra della palla, che si sposta con lei.
   'velo' = lo scuro è fumo: sale (da 0 a 1, ultimo valore di apri) e scopre l'avorio e la palla; 'piena' = tutto scuro.
   Uso: Vetro(canvas, fonte, {righe, piega, inizio, velo, scuro, tinta, verso, luce, bordo}); fonte = oggetto con .tela (trasparente), .disegna(ms, misura, scala), .punti() e .estremi(), per esempio Sfera().
   scuro: [r,g,b] da 0 a 255, oppure null = tutto avorio. tinta e verso: quanto colore e quale (gradi) nel mezzo del passaggio, perché non diventi grigio. */
(function () {
  'use strict';
  var AVORIO = [245, 244, 239];
  var V = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var F = ['precision highp float;varying vec2 u;uniform sampler2D f,s,l;uniform vec2 m,E;uniform float R,K,L,W,B,C,Z,N,Y,T,Q;',
    'float caso(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}',
    // il bordo dello scuro arriva da fuori come una fila di 64 posizioni (due cifre per una, se no va a scatti). buio: 0 avorio, 1 scuro; Z = metà larghezza del passaggio
    'float posto(float i){vec2 v=texture2D(l,vec2((i+.5)/64.,.5)).rg;return (v.r*65280.+v.g*255.)/65535.*3.-1.;}',
    'float bordo(float p){p=clamp(p,0.,1.)*63.;float i=min(floor(p),62.);return mix(posto(i),posto(i+1.),p-i);}',
    'float fumo(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(caso(i),caso(i+vec2(1.,0.)),f.x),mix(caso(i+vec2(0.,1.)),caso(i+vec2(1.,1.)),f.x),f.y);}',
    'float buio(vec2 q){if(Y>.5)return smoothstep(-Z,Z,q.y-bordo(q.x)+.18*(.65*fumo(vec2(q.x*2.6+T*.05,q.y*2.2-T*.07))+.35*fumo(vec2(q.x*5.7-T*.06,q.y*4.6-T*.11)+7.)-.5));return smoothstep(-Z,Z,L<0.?bordo(q.x)-q.y:q.x-bordo(q.y));}',
    'vec3 fondo(float b){return texture2D(s,vec2(.002+.996*b,.5)).rgb;}',
    'vec4 palle(float x,float y){return texture2D(f,vec2(clamp(x,.001,.999),1.-y));}',
    'void main(){float n=u.x*R,i=floor(n),x=fract(n)-.5,dove=smoothstep(L,L+W,u.x),b=(i+.5)/R+x*(1.+5.6*x*x)*K/R;vec4 v=vec4(0.);',
    ' vec2 e=vec2(B*m.y/m.x,B);for(int j=-2;j<=2;j++)for(int k=-1;k<=1;k++)v+=palle(b+float(j)*e.x*.5,u.y+float(k)*e.y);v/=15.;',   // vetro appena smerigliato
    ' v*=step(i+.3,E.y*R)*step(E.x*R,i+.7);',                                                                                       // le righe di vetro dove la palla non arriva restano pulite: se no ai lati spuntano fili isolati
    ' if(L<0.)v*=1.-smoothstep(.80,1.,u.y);float h=buio(vec2(N>.5?u.x:mix(b,u.x,Q),u.y));v*=1.-h*Q;vec3 c=fondo(h)*(1.-v.a)+v.rgb;',
    ' float o=abs(x)*2.;c*=1.+(1.-h*Q)*(.02*(1.-o)-.075*pow(o,4.)-.014*x);c+=C*h*(1.-Q)*(.55*pow(o,6.)*step(x,0.)+.30*(1.-o)-.10);',                 // sul chiaro il bordo di ogni riga fa un filo d'ombra, sullo scuro un filo di luce
    ' if(L<0.){if(N<.5)c=mix(c,fondo(Y*h),smoothstep(.84,1.,u.y));else{v=palle(u.x,u.y);c=mix(fondo(0.)*(1.-v.a)+v.rgb,c,h);}}else{v=palle(u.x,u.y);float g=buio(u);v*=1.-g*Q;c=mix(fondo(g)*(1.-v.a)+v.rgb,c,dove);}',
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
    var o = { righe: 48, righeTel: 15, piega: 1.35, inizio: .47, entra: .05, velo: .0022, scuro: null, tinta: 0, verso: 0, luce: .13, bordo: 'sfumata', menu: .6, aperto: 1, palla: 1, da: null, strada: 1, sale: 1 },
      fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, visto = true, mai = true, acceso = true, r = 0, P = g.createProgram(), u = {}, seme = Math.random() * 60;
    function trama(n) { g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, g.createTexture()); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, n === 2 ? g.NEAREST : g.LINEAR], [g.TEXTURE_MAG_FILTER, n === 2 ? g.NEAREST : g.LINEAR]].forEach(function (x) { g.texParameteri(g.TEXTURE_2D, x[0], x[1]); }); }
    function regola(x) { for (var k in x) o[k] = x[k]; g.activeTexture(g.TEXTURE1); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 256, 1, 0, g.RGBA, g.UNSIGNED_BYTE, scala(o.scuro, o.tinta, o.verso)); g.activeTexture(g.TEXTURE0); mai = true; avvia(); }
    [[g.VERTEX_SHADER, V], [g.FRAGMENT_SHADER, F]].forEach(function (s) { var h = g.createShader(s[0]); g.shaderSource(h, s[1]); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(h)); g.attachShader(P, h); });
    g.bindAttribLocation(P, 0, 'p'); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) console.error(g.getProgramInfoLog(P)); g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    trama(2); trama(1); trama(0); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    ['m', 'E', 'Z', 'R', 'K', 'L', 'W', 'B', 'C', 'N', 'Y', 'T', 'Q', 'f', 's', 'l'].forEach(function (n) { u[n] = g.getUniformLocation(P, n); }); g.uniform1i(u.f, 0); g.uniform1i(u.s, 1); g.uniform1i(u.l, 2);
    var LUNGA = 64, MOSSA = 2.2, linea = new Float32Array(LUNGA), media = null, mediaTel = null, cifre = new Uint8Array(LUNGA * 4);
    function dolce(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
    // altezza della nuvola, da sotto lo schermo (tutto scuro) a sopra (tutto avorio); la usa anche index.html per far comparire i testi dove si è aperta
    function fumo(sale, chiuso) { return -.30 + 1.58 * sale * (1 - (chiuso || 0)); }
    function intera() { return (o.bordo === 'velo' || o.bordo === 'piena') && o.scuro && o.aperto > .5; }   // prima che la scheda compaia (aperto 0) resta tutto avorio
    // dove finisce lo scuro: su PC una x per ogni altezza, su telefono un'altezza per ogni x. Restituisce metà della larghezza del passaggio
    function calcola(T, tel) {
      var i, k, p, meta = tel ? .17 : .105, q, d;
      if (intera()) {   // «velo» e «piena»: un'altezza per ogni x, sopra scuro e sotto avorio; aprendo una sezione il fumo torna giù
        q = Math.min(1, Math.max(0, (o.aperto - 1) / .98)); meta = .16;
        for (i = 0; i < LUNGA; i++) { p = i / (LUNGA - 1); linea[i] = o.bordo === 'piena' ? -1 : fumo(o.sale, q) + .02 * Math.sin(p * 4.4 + T * .15); }   // vedi fumo()
      } else if (o.bordo === 'netta' || o.bordo === 'velo' || o.bordo === 'piena') { linea.fill(tel ? 1.02 * o.aperto - .01 : 1.01 - .51 * o.aperto); meta = .0004; }
      else if (o.bordo === 'segue' && fonte.punti) {
        q = fonte.punti(); meta = tel ? .15 : .10; if (!media || mediaTel !== tel) { media = null; mediaTel = tel; }
        for (i = 0; i < LUNGA; i++) {   // contorno della palla: ogni pallina tira a sé il bordo, vince la più a sinistra (su telefono la più in alto)
          p = i / (LUNGA - 1); var v = tel ? -9 : 9;
          for (k = 0; k < q.length; k += 2) if (tel) { d = q[k] - p; d = q[k + 1] - 1.6 * d * d; if (d > v) v = d; } else { d = q[k + 1] - p; d = q[k] + 4 * d * d; if (d < v) v = d; }
          linea[i] = tel ? Math.max(.55, v) - .10 : Math.min(.67, v) + .085;
        }
        if (!media) media = Float32Array.from(linea);
        for (i = 0; i < LUNGA; i++) { media[i] += (linea[i] - media[i]) * .003; linea[i] = media[i] + (linea[i] - media[i]) * MOSSA; }   // il movimento della palla, ingrandito: se no quasi non si vede
        for (k = 0; k < 6; k++) { var prima = linea[0]; for (i = 1; i < LUNGA - 1; i++) { d = linea[i]; linea[i] = (prima + 2 * d + linea[i + 1]) / 4; prima = d; } }
        if (!tel) for (i = 0; i < LUNGA; i++) { d = dolce(.74, .95, i / (LUNGA - 1)); linea[i] += (Math.min(.56, o.menu - meta - .03) - linea[i]) * d; }   // in alto lo scuro si allarga: ci sta sopra il menu
      } else for (i = 0; i < LUNGA; i++) { p = i / (LUNGA - 1); linea[i] = tel ? .80 + .045 * Math.sin(p * 4.2 + T * .21) + .03 * Math.sin(p * 9.1 - T * .16) : .575 - .125 * dolce(.72, 1, p) + .022 * Math.sin(p * 4.1 + .6 + T * .17) + .012 * Math.sin(p * 9.7 - T * .13); }
      for (i = 0; i < LUNGA; i++) { k = Math.round(Math.min(1, Math.max(0, (linea[i] + 1) / 3)) * 65535); cifre[i * 4] = k >> 8; cifre[i * 4 + 1] = k & 255; cifre[i * 4 + 3] = 255; }
      g.activeTexture(g.TEXTURE2); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, LUNGA, 1, 0, g.RGBA, g.UNSIGNED_BYTE, cifre); g.activeTexture(g.TEXTURE0); return meta;
    }
    function passo(ms) {
      r = 0; if (!acceso || !(visto || mai)) return; var d = Math.min(1.5, devicePixelRatio || 1), w = Math.round(t.clientWidth * d), h = Math.round(t.clientHeight * d), tel = innerWidth <= 900; if (!w) return;
      if (t.width !== w || t.height !== h) { t.width = w; t.height = h; } g.viewport(0, 0, w, h); fonte.disegna(ms, t, o.palla, o.da, o.strada); g.uniform2fv(u.E, fonte.estremi()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, fonte.tela);
      g.uniform2f(u.m, w, h); var velo = intera(), netta = !velo && /^(netta|velo|piena)$/.test(o.bordo) && o.scuro; var chiuso = Math.min(1, Math.max(0, (o.aperto - 1) / .98)); g.uniform1f(u.Y, velo ? 1 : 0); g.uniform1f(u.Q, velo && o.bordo === 'velo' ? 1 - chiuso : 0); g.uniform1f(u.T, seme + (fermo ? 0 : ms / 1000)); g.uniform1f(u.Z, calcola(seme + (fermo ? 0 : ms / 1000), tel)); g.uniform1f(u.N, netta ? 1 : 0); g.uniform1f(u.W, netta ? .0005 : velo ? .15 : o.entra); g.uniform1f(u.R, tel ? o.righeTel : o.righe); g.uniform1f(u.K, o.piega); g.uniform1f(u.L, tel ? -1 : netta ? 1.01 - .51 * o.aperto : velo ? .40 * (1 - Math.max(0, o.aperto - 1)) : o.inizio); g.uniform1f(u.B, o.velo); g.uniform1f(u.C, o.scuro ? o.luce : 0);
      g.drawArrays(g.TRIANGLES, 0, 3); mai = false;   // la prima volta disegna anche da nascosto: così non scatta quando compare
      if (!fermo) avvia();
    }
    function avvia() { if (!r) r = requestAnimationFrame(passo); }
    regola(op || {});
    new IntersectionObserver(function (e) { visto = e[e.length - 1].isIntersecting; if (visto) avvia(); }).observe(t.parentNode); addEventListener('resize', function () { mai = true; avvia(); });
    return { fonte: fonte, regola: regola, fumo: fumo, apri: function (quanto, palla, da, strada, sale) { o.sale = sale === undefined ? 1 : sale; o.aperto = quanto; o.palla = palla; o.da = da; o.strada = da ? strada : 1; if (fermo) { mai = true; avvia(); } },   // da 0 a 1: quanto è entrato il vetro (solo col bordo netto) e quanto è cresciuta la palla; da dove parte e quanta strada ha fatto
      gira: function (x) { acceso = x; if (x) { mai = true; avvia(); } } };
  };
})();
