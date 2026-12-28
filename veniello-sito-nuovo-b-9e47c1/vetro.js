/* Vetro a righe davanti a un altro disegno (la sfera di puntini): ogni riga ripiega e ammorbidisce quello che c'è dietro.
   Uso: Vetro(canvas, fonte, {righe, piega, inizio, velo, luce}) ; fonte = oggetto con .tela e .disegna(ms, misura), per esempio Sfera().
   luce: riflesso sulle righe, serve sui fondi scuri dove l'ombra non si vede. */
(function () {
  'use strict';
  var V = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var F = ['precision highp float;varying vec2 u;uniform sampler2D f;uniform vec2 m;uniform float R,K,L,B,C;',
    'float caso(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}',
    'vec3 dietro(float x,float y){return texture2D(f,vec2(clamp(x,.001,.999),1.-y)).rgb;}',
    'void main(){float n=u.x*R,i=floor(n),x=fract(n)-.5,dove=smoothstep(L,L+.05,u.x),b=(i+.5)/R+x*(1.+5.6*x*x)*K/R;vec3 c=vec3(0.);',
    ' vec2 e=vec2(B*m.y/m.x,B);for(int j=-2;j<=2;j++)for(int k=-1;k<=1;k++)c+=dietro(b+float(j)*e.x*.5,u.y+float(k)*e.y);c/=15.;',   // vetro appena smerigliato
    ' float o=abs(x)*2.;c*=1.-.075*pow(o,4.)+.02*(1.-o)-.014*x;c+=C*(.55*pow(o,6.)*step(x,0.)+.30*(1.-o)-.10);',                    // il bordo di ogni riga fa un filo d'ombra
    ' c=mix(dietro(u.x,u.y),c,dove);if(L<0.)c=mix(c,dietro(.001,.999),smoothstep(.80,1.,u.y));',
    ' gl_FragColor=vec4(c+(caso(gl_FragCoord.xy)-.5)*.012,1.);}'].join('\n');
  window.Vetro = function (t, fonte, op) {
    var g = t.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!g || !fonte) return null;
    var o = { righe: 48, righeTel: 15, piega: 1.35, inizio: .47, velo: .0022, luce: 0 }, fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, visto = true, mai = true, acceso = true, r = 0, P = g.createProgram(), u = {};
    function regola(x) { for (var k in x) o[k] = x[k]; mai = true; avvia(); }
    [[g.VERTEX_SHADER, V], [g.FRAGMENT_SHADER, F]].forEach(function (s) { var h = g.createShader(s[0]); g.shaderSource(h, s[1]); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(h)); g.attachShader(P, h); });
    g.bindAttribLocation(P, 0, 'p'); g.linkProgram(P); g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (x) { g.texParameteri(g.TEXTURE_2D, x[0], x[1]); });
    ['m', 'R', 'K', 'L', 'B', 'C'].forEach(function (n) { u[n] = g.getUniformLocation(P, n); });
    function passo(ms) {
      r = 0; if (!acceso || !(visto || mai)) return; var d = Math.min(1.5, devicePixelRatio || 1), w = Math.round(t.clientWidth * d), h = Math.round(t.clientHeight * d), tel = innerWidth <= 760; if (!w) return;
      if (t.width !== w || t.height !== h) { t.width = w; t.height = h; } g.viewport(0, 0, w, h); fonte.disegna(ms, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, fonte.tela);
      g.uniform2f(u.m, w, h); g.uniform1f(u.R, tel ? o.righeTel : o.righe); g.uniform1f(u.K, o.piega); g.uniform1f(u.L, tel ? -1 : o.inizio); g.uniform1f(u.B, o.velo); g.uniform1f(u.C, o.luce); g.drawArrays(g.TRIANGLES, 0, 3); mai = false;   // la prima volta disegna anche da nascosto: così non scatta quando compare
      if (!fermo) avvia();
    }
    function avvia() { if (!r) r = requestAnimationFrame(passo); }
    new IntersectionObserver(function (e) { visto = e[e.length - 1].isIntersecting; if (visto) avvia(); }).observe(t.parentNode); addEventListener('resize', function () { mai = true; avvia(); }); avvia();
    return { fonte: fonte, regola: regola, gira: function (x) { acceso = x; if (x) { mai = true; avvia(); } } };
  };
})();
