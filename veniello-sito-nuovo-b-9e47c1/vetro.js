/* Vetro a righe: dietro si muovono piano forme astratte, il vetro le piega riga per riga. Tutto calcolato dal vivo, niente video.
   Uso: Vetro(canvas) -> {scena(nome), gira(si)}. Scene: eclisse, onde, foto (immagine data con canvas.dataset.foto), video (canvas.dataset.video). */
(function () {
  'use strict';
  var RIGHE = 60, INIZIO = .47, GIRO = .30;   // righe di vetro su PC, da che punto dello schermo comincia, velocità
  var BASE = [
    'precision highp float;varying vec2 u;uniform sampler2D f;uniform vec2 m;uniform float T,R,L;',
    'const vec3 AV=vec3(.949,.941,.914),AR=vec3(1.,.353,.122),NE=vec3(.085,.078,.058);',
    'float caso(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}',
    'vec3 parete(vec2 p){return AV*(1.-.055*smoothstep(-.4,1.1,p.x)-.02*smoothstep(.2,-.6,p.y));}'].join('\n');
  var SCENE = {
    // il pallino del logo e una forma scura che gli passa davanti: non si copre mai del tutto
    eclisse: ['vec3 tondo(vec3 c,vec2 p,float r,vec3 col,float buio,float luce){float d=length(p);float z=sqrt(max(0.,1.-d*d/(r*r)));vec3 n=vec3(p/r,z);float l=dot(n,normalize(vec3(-.55,.5,.62)));',
      ' return mix(c,col*(buio+luce*max(l,0.))+vec3(.035,.032,.026)*pow(1.-z,2.5)*step(d,r),smoothstep(r+.006,r-.006,d));}',
      'vec3 scena(vec2 p){vec3 c=parete(p);float a=T;',
      ' vec2 s=p-vec2(.16,-.12);c*=mix(vec3(1.),vec3(.80,.775,.735),smoothstep(.50,.16,length(s*vec2(.95,1.))));',
      ' c=tondo(c,p-vec2(.02*sin(a*.7),.015*cos(a*.7)),.35,AR,.80,.26);',
      ' vec2 q=vec2(.30*sin(a),-.13+.09*cos(a*.5+.6));',
      ' float o=smoothstep(.36,.20,length(p-q-vec2(.05,-.04)));c*=1.-.34*o*smoothstep(.36,.34,length(p));',
      ' return tondo(c,p-q,.255,NE,.75,1.05);}'],
    // grandi onde opache una davanti all'altra: salgono verso destra, in alto resta vuoto per il menu
    onde: ['float onda(float x,float i,float h,float x0){float a=min(x-x0,0.),b=max(x-.42,0.);return h+.060*sin(x*3.1+i*1.7+T*.8)+.026*sin(x*6.3-i*2.3-T*.6)-1.15*a*a-.55*b*b;}',
      'void foglio(inout vec3 c,vec2 p,float i,float h,float x0,vec3 col,float ombra){float d=onda(p.x,i,h,x0)-p.y;',
      ' float o=onda(p.x-.05,i,h,x0)+.02-p.y;c*=mix(vec3(1.),vec3(.52,.48,.42),ombra*exp(-max(-o,0.)*13.)*step(d,0.));vec3 k=col*(1.04-.20*smoothstep(0.,.42,d)+.05*exp(-max(d,0.)*30.));c=mix(c,k,smoothstep(-.0025,.0025,d));}',
      'vec3 scena(vec2 p){vec3 c=parete(p);foglio(c,p,0.,.275,.04,AV*.985,.20);foglio(c,p,1.,.215,.08,AR,.34);foglio(c,p,2.,-.015,.02,NE*1.15,.62);foglio(c,p,3.,-.185,.14,AR*vec3(.97,.93,.9),.8);foglio(c,p,4.,-.330,.10,AV*.98,.5);return c;}'],
    // una fotografia vera, che scorre piano (object-fit:cover, allineata a destra)
    foto: ['vec3 scena(vec2 p){float s=m.x/m.y;vec2 q=vec2((p.x+(L<0.?.5:.745)*s)/s+.035*sin(T*1.2),p.y+.5+.008*sin(T*.9));float k=s/2.;vec2 c=k>1.?vec2(q.x,(q.y-.5)/k+.5):vec2((q.x-1.)*k+1.,q.y);return texture2D(f,vec2(clamp(c.x,.002,.998),1.-c.y)).rgb;}'],
    // lo stesso con un video in loop (canvas.dataset.video)
    video: ['vec3 scena(vec2 p){float s=m.x/m.y;vec2 q=vec2((p.x+(L<0.?.5:.745)*s)/s,p.y+.5);float k=s/2.;vec2 c=k>1.?vec2(q.x,(q.y-.5)/k+.5):vec2((q.x-1.)*k+1.,q.y);return texture2D(f,vec2(clamp(c.x,.002,.998),1.-c.y)).rgb;}']
  };
  var FINE = ['void main(){float s=m.x/m.y,n=u.x*R,i=floor(n),x=fract(n)-.5,dove=smoothstep(L,L+.05,u.x),cx=L<0.?.5:.745;',
    ' float b=(i+.5)/R+x*(1.+1.4*x*x*4.)*1.55/R;vec3 c=vec3(0.);',
    ' for(int j=-2;j<=2;j++)c+=scena(vec2((b+float(j)*.0011-cx)*s,u.y-.5+.005*sin(T*1.3+i*.35)));c*=.2;',
    ' float o=abs(x)*2.;c*=1.-.07*pow(o,4.)+.02*(1.-o)-.012*x;',
    ' c=mix(scena(vec2((u.x-cx)*s,u.y-.5)),c,dove);if(L<0.)c=mix(c,vec3(.961,.957,.937),smoothstep(.78,1.,u.y));',
    ' gl_FragColor=vec4(c+(caso(gl_FragCoord.xy)-.5)*.014,1.);}'].join('\n');
  window.Vetro = function (t, prima) {
    var g = t.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!g) return null;
    var fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, fatti = {}, ora = null, acceso = true, visto = true, mai = true, r = 0;
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    function pezzo(tipo, testo) { var h = g.createShader(tipo); g.shaderSource(h, testo); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(h)); return h; }
    function immagine(o, da) { if (o.tex) { g.bindTexture(g.TEXTURE_2D, o.tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, da); return; } o.tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, o.tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, da); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (x) { g.texParameteri(g.TEXTURE_2D, x[0], x[1]); }); o.pronta = true; mai = true; avvia(); }
    function prepara(nome) {
      var o = fatti[nome] = { p: g.createProgram(), u: {}, pronta: true };
      g.attachShader(o.p, pezzo(g.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}')); g.attachShader(o.p, pezzo(g.FRAGMENT_SHADER, BASE + '\n' + SCENE[nome].join('\n') + '\n' + FINE)); g.bindAttribLocation(o.p, 0, 'p'); g.linkProgram(o.p);
      ['m', 'T', 'R', 'L'].forEach(function (n) { o.u[n] = g.getUniformLocation(o.p, n); });
      if (nome === 'foto') { o.pronta = false; var i = new Image(); i.onload = function () { immagine(o, i); }; i.src = t.dataset.foto; }
      if (nome === 'video') { o.pronta = false; var f = o.film = document.createElement('video'); f.muted = f.loop = f.playsInline = true; f.preload = 'auto'; f.src = t.dataset.video; f.addEventListener('loadeddata', function () { immagine(o, f); if (!fermo) f.play().catch(function () {}); }, { once: true }); }
      return o;
    }
    function passo(ms) {
      r = 0; if (!acceso || !ora || !ora.pronta || !(visto || mai)) return;
      var d = Math.min(1.5, devicePixelRatio || 1), w = Math.round(t.clientWidth * d), h = Math.round(t.clientHeight * d), tel = innerWidth <= 760; if (!w) return;
      if (t.width !== w || t.height !== h) { t.width = w; t.height = h; } g.viewport(0, 0, w, h); g.useProgram(ora.p); if (ora.film && ora.film.readyState > 1) immagine(ora, ora.film); else if (ora.tex) g.bindTexture(g.TEXTURE_2D, ora.tex);
      g.uniform2f(ora.u.m, w, h); g.uniform1f(ora.u.T, (fermo ? 2 : ms / 1000 * GIRO + 2)); g.uniform1f(ora.u.R, tel ? 20 : RIGHE); g.uniform1f(ora.u.L, tel ? -1 : INIZIO); g.drawArrays(g.TRIANGLES, 0, 3); mai = false;   // la prima volta disegna anche da nascosto: così non scatta quando compare
      if (!fermo) avvia();
    }
    function avvia() { if (!r) r = requestAnimationFrame(passo); }
    new IntersectionObserver(function (e) { visto = e[e.length - 1].isIntersecting; if (visto) avvia(); }).observe(t.parentNode); addEventListener('resize', function () { mai = true; avvia(); });
    var io = { scena: function (n) { if (ora && ora.film) ora.film.pause(); ora = fatti[n] || prepara(n); if (ora.film && ora.pronta && !fermo) ora.film.play().catch(function () {}); mai = true; avvia(); }, gira: function (x) { acceso = x; if (x) avvia(); } };
    io.scena(prima || t.dataset.scena || 'eclisse'); return io;
  };
})();
