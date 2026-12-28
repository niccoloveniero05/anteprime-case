/* COSA C'È DIETRO, solo per le anteprime: pulsanti in basso a destra per confrontare gli sfondi (oppure ?sfondo=colline). Quello scelto va scritto in index.html, poi questo file, la sua riga e le foto non scelte si tolgono. */
(function () {
  'use strict';
  var foglio = document.querySelector('.foglio'), carta = document.querySelector('.carta'), prima = carta.querySelector('img'), v = (prima.getAttribute('src').match(/\?.*$/) || [''])[0], q = new URLSearchParams(location.search), fermo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // nome, scritta, impaginazione, file
  var PROVE = [['sfocata', 'SFOCATA', 'grande', 'sfocata.jpg'], ['colline', 'COLLINE', 'cielo', 'colline.jpg'], ['vetro', 'VETRO', '', 'camera.jpg'], ['a', 'FOTO A', '', 'arancia-a.jpg'], ['c', 'FOTO C', '', 'arancia-c.jpg']];
  var pezzi = { sfocata: prima }, barra = document.createElement('div'), ora = '', vetro = null;
  barra.style.cssText = 'position:fixed;right:10px;bottom:' + (innerWidth <= 760 ? 52 : 10) + 'px;z-index:9999;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;max-width:calc(100vw - 20px);font:600 13px/1 ui-monospace,Consolas,monospace';
  function pezzo(p) {
    if (pezzi[p[0]]) return pezzi[p[0]];
    var e;
    if (/mp4$/.test(p[3])) { e = document.createElement('video'); e.muted = e.loop = e.playsInline = true; e.preload = 'auto'; e.poster = 'media/' + p[3].replace('mp4', 'jpg') + v; e.src = 'media/' + p[3] + v; }
    else { e = new Image(); e.src = 'media/' + p[3] + v; e.alt = ''; }
    if (p[0] === 'vetro') { vetro = Vetro(e); if (vetro) { e = vetro.tela; } }
    e.style.display = 'none'; carta.appendChild(e); return pezzi[p[0]] = e;
  }
  function metti(k) {
    ora = k; PROVE.forEach(function (p) { var si = p[0] === k; if (!si && !pezzi[p[0]]) return; var e = pezzo(p); e.style.display = si ? 'block' : 'none'; if (e.play) { if (si && !fermo) { var x = e.play(); if (x) x.catch(function () {}); } else e.pause(); } if (si) { if (p[2]) foglio.dataset.pagina = p[2]; else foglio.removeAttribute('data-pagina'); } });
    if (vetro) vetro.gira(k === 'vetro');
    [].forEach.call(barra.children, function (b) { var si = b.dataset.k === k; b.style.background = si ? '#39FF14' : 'rgba(16,15,9,.85)'; b.style.color = si ? '#100F09' : '#39FF14'; b.setAttribute('aria-pressed', si); });
  }
  /* vetro a righe: la foto dietro scorre piano, ogni riga la piega un po'. Si ferma quando non si vede. */
  function Vetro(foto) {
    var t = document.createElement('canvas'), g = t.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!g) return null;
    t.style.cssText = 'width:100%;height:100%;transform:scale(var(--z,1.14));will-change:transform'; t.className = 'vetro'; t.setAttribute('aria-hidden', 'true');
    var P = g.createProgram(); [[g.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}'], [g.FRAGMENT_SHADER, [
      'precision highp float;varying vec2 u;uniform sampler2D f;uniform vec2 m;uniform float T,R,L;',
      'vec3 foto(vec2 q){',                              // come object-fit:cover, allineata a destra
      ' float s=m.x/m.y,k=s/2.;vec2 c=k>1.?vec2(q.x,(q.y-.5)/k+.5):vec2((q.x-1.)*k+1.,q.y);return texture2D(f,vec2(clamp(c.x,.002,.998),1.-c.y)).rgb;}',
      'void main(){',
      ' float n=u.x*R,i=floor(n),x=fract(n)-.5,dove=smoothstep(L,L+.05,u.x);',
      ' vec2 q=u;float va=sin(T*.449)*.030+sin(T*.898+1.)*.007;',
      ' float piega=x*(1.+1.4*x*x*4.)*1.45/R;',             // ogni riga stringe un pezzo più largo di foto
      ' vec2 b=vec2((i+.5)/R+piega+va,u.y+.006*sin(T*.449+i*.35));',
      ' vec3 c=vec3(0.);for(int j=-2;j<=2;j++)c+=foto(b+vec2(float(j)*.0011,0.));c*=.2;',
      ' float o=abs(x)*2.;c*=1.-.07*pow(o,4.)+.02*(1.-o)-.012*x;',
      ' vec3 liscia=foto(vec2(q.x+va,q.y));c=mix(liscia,c,dove);if(L<0.)c=mix(c,vec3(.961,.957,.937),smoothstep(.78,1.,u.y));gl_FragColor=vec4(c,1.);}'].join('\n')]].forEach(function (s) { var h = g.createShader(s[0]); g.shaderSource(h, s[1]); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(h)); g.attachShader(P, h); });
    g.linkProgram(P); g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); var a = g.getAttribLocation(P, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    var U = function (n) { return g.getUniformLocation(P, n); }, m = U('m'), T = U('T'), R = U('R'), L = U('L'), acceso = false, pronta = false, visto = true, prima = true, r = 0;
    function carica() { g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, foto); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (x) { g.texParameteri(g.TEXTURE_2D, x[0], x[1]); }); pronta = true; avvia(); }
    if (foto.complete && foto.naturalWidth) carica(); else foto.onload = carica;
    function passo(ms) {
      r = 0; if (!acceso || !pronta || !(visto || prima)) return; var d = Math.min(1.5, devicePixelRatio || 1), w = Math.round(t.clientWidth * d), h = Math.round(t.clientHeight * d); if (!w) return;
      if (t.width !== w || t.height !== h) { t.width = w; t.height = h; } g.viewport(0, 0, w, h);
      g.uniform2f(m, w, h); g.uniform1f(T, fermo ? 0 : ms / 1000); var tel = innerWidth <= 760; g.uniform1f(R, tel ? 20 : 60); g.uniform1f(L, tel ? -1 : .47); g.drawArrays(g.TRIANGLES, 0, 3); prima = false; if (!fermo) avvia();   // la prima volta disegna anche da nascosto: così non scatta quando compare
    }
    function avvia() { if (!r) r = requestAnimationFrame(passo); }
    new IntersectionObserver(function (e) { visto = e[e.length - 1].isIntersecting; if (visto) avvia(); }).observe(carta); addEventListener('resize', avvia);
    return { tela: t, gira: function (x) { acceso = x; if (x) avvia(); } };
  }
  PROVE.forEach(function (p) { var b = document.createElement('button'); b.type = 'button'; b.dataset.k = p[0]; b.textContent = p[1]; b.style.cssText = 'border:1px solid #39FF14;border-radius:99px;padding:9px 13px;font:inherit;cursor:pointer'; b.onclick = function () { metti(p[0]); }; barra.appendChild(b); });
  var css = document.createElement('style'); css.textContent = '@media (max-width:760px){.carta .vetro{position:absolute;left:0;bottom:0;height:55%!important}}'; document.head.appendChild(css);
  document.body.appendChild(barra); var k = (q.get('sfondo') || '').toLowerCase(); metti(PROVE.some(function (p) { return p[0] === k; }) ? k : 'sfocata');
})();
