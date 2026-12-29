/* I passaggi da un lavoro aperto all'altro (Lavori, versione C). Ognuno riceve quanto è avanti (k, 0-1), il lavoro nuovo (n) e quello vecchio (o): { li, film, x, y, w, h = dove sta il video, s = la sua miniatura }.
   Quelli con «gl» li disegna la scheda grafica su una tela sola, coi due video dentro; se non si può (per esempio aprendo il file col doppio clic) si usa la sfocatura.
   Uso: var P = Passaggi(palco); P.lista; P.scegli(i); P.ora() -> {dura, curva}; P.fa(k, n, o, W, H); P.fine(). */
(function () {
  'use strict';
  window.Passaggi = function (palco) {
    function lim(x, a, b) { return Math.min(b, Math.max(a, x)); }
    function svelta(u) { return 1 - Math.pow(1 - u, 4.2); }                                   // parte subito, frena a lungo
    function piena(u) { return u < .5 ? 8 * u * u * u * u : 1 - Math.pow(2 - 2 * u, 4) / 2; }  // parte piano, corre, frena
    function dritta(u) { return u; }
    function px(v) { return v.toFixed(1) + 'px'; }
    function dolce(a, b, x) { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
    function metti(c, x, y, s) { c.film.style.transform = 'translate3d(' + px(x) + ',' + px(y) + ',0) scale(' + s.toFixed(5) + ')'; }
    function sfoca(k, n, o) { n.li.style.opacity = k.toFixed(3); n.film.style.filter = k < .985 ? 'blur(' + px((1 - k) * 26) + ')' : ''; o.film.style.filter = k > .015 ? 'blur(' + px(k * 26) + ')' : ''; }

    var lista = [
      { nome: 'Sfocatura', da: 'reel kopp, Thumbnail strip', dura: 1000, curva: svelta, fa: sfoca },
      { nome: 'Taglio che sale', da: 'Exo Ape, reel kopp', dura: 1150, curva: piena, fa: function (k, n, o, W, H) {
        n.li.style.clipPath = 'inset(' + px((1 - k) * H) + ' 0 0 0)'; metti(n, n.x, n.y + (1 - k) * H * .32, 1); metti(o, o.x, o.y - k * H * .32, 1); } },
      { nome: 'Diagonale', da: 'reel kopp, 7 passaggi', dura: 1150, curva: piena, fa: function (k, n, o, W, H) {
        var g = Math.max(n.x + n.w, o.x + o.w), p = H * .42, b = H + p - k * (H + 2 * p), a = b - p; n.li.style.clipPath = 'polygon(0 ' + px(b) + ',' + px(g) + ' ' + px(a) + ',' + px(g) + ' ' + px(H) + ',0 ' + px(H) + ')'; metti(n, n.x, n.y + (1 - k) * H * .12, 1); metti(o, o.x, o.y - k * H * .12, 1); if (k > .995) n.li.style.clipPath = ''; } },
      { nome: 'Dalla miniatura', da: 'reel kopp, Shared elements', dura: 1100, curva: piena, fa: function (k, n, o, W, H) {
        var t = function (a, b) { return a + (b - a) * k; }, x = t(n.s.x, n.x), y = t(n.s.y, n.y), w = t(n.s.w, n.w), h = t(n.s.h, n.h), s = Math.max(w / n.w, h / n.h);
        n.li.style.clipPath = 'inset(' + px(y) + ' ' + px(W - x - w) + ' ' + px(H - y - h) + ' ' + px(x) + ')'; metti(n, x + (w - n.w * s) / 2, y + (h - n.h * s) * .34, s); o.film.style.opacity = (1 - dolce(.35, .95, k)).toFixed(3); } },
      { nome: 'Spinta indietro', da: 'reel kopp, Push-back', dura: 1100, curva: piena, fa: function (k, n, o, W, H) {
        var s = 1 - .14 * k; n.li.style.clipPath = 'inset(' + px((1 - k) * H) + ' 0 0 0)'; metti(n, n.x, n.y + (1 - k) * H, 1); metti(o, o.x + o.w * (1 - s) / 2, o.y + o.h * (1 - s) / 2 - k * H * .05, s); o.film.style.filter = 'brightness(' + (1 - .75 * k).toFixed(3) + ')'; } },
      { nome: 'Quadratini', da: 'reel hugorollin9', dura: 1300, curva: dritta, gl: 0 },
      { nome: 'Strisce', da: 'preset HyperFrames', dura: 1300, curva: dritta, gl: 1 },
      { nome: 'Onda', da: 'preset HyperFrames, Cross-warp', dura: 1200, curva: dritta, gl: 2 },
      { nome: 'Frusta', da: 'preset HyperFrames, Whip pan', dura: 900, curva: dritta, gl: 3 }
    ], quale = 1;

    var tela = null, g = null, U = {}, T = [], rotto = false, vecchio = null, V = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', F = [
      'precision highp float;uniform sampler2D A,B;uniform vec4 ra,rb;uniform vec2 R;uniform float k,d;uniform int m;',
      'vec3 pesca(sampler2D t,vec4 r,vec2 p){vec2 u=(p-r.xy)/r.zw;vec2 q=step(vec2(0.),u)*step(u,vec2(1.));return texture2D(t,clamp(u,0.,1.)).rgb*q.x*q.y;}',
      'float caso(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*91.7);}',
      'float via(float x){x=clamp(x,0.,1.);return x<.5?8.*x*x*x*x:1.-pow(2.-2.*x,4.)*.5;}float luce(vec3 c){return dot(c,vec3(.3,.59,.11));}',
      'vec3 rullo(float x,float y){return y<R.y?pesca(A,ra,vec2(x,y)):pesca(B,rb,vec2(x,y-R.y));}',
      'void main(){vec2 p=vec2(gl_FragCoord.x,0.)/d;p.y=R.y-gl_FragCoord.y/d;vec3 c;',
      // quadratini: ognuno passa al lavoro dopo crescendo dal centro, prima i più luminosi
      'if(m==0){float l=R.y/16.;vec2 g=floor(p/l),q=(g+.5)*l,z=abs(fract(p/l)-.5)*2.;float s=l*.25,u=(luce(pesca(B,rb,q))+luce(pesca(B,rb,q+vec2(s,s)))+luce(pesca(B,rb,q-vec2(s,s)))+luce(pesca(B,rb,q+vec2(s,-s)))+luce(pesca(B,rb,q+vec2(-s,s))))*.2;',
      'float t=mix(1.-sqrt(u),caso(g+3.),.5)*.92,e=smoothstep(t,t+.07,k);c=max(z.x,z.y)<e+.001?pesca(B,rb,p):pesca(A,ra,p);if(k>=.999)c=pesca(B,rb,p);}',
      // strisce verticali che salgono una dopo l'altra
      'else if(m==1){float w=max(ra.x+ra.z,rb.x+rb.z)/7.,i=floor(p.x/w),e=via((k-i*.06)/.64),y=R.y*(1.-e);c=p.y>=y?pesca(B,rb,p-vec2(0.,(1.-e)*R.y*.3)):pesca(A,ra,p+vec2(0.,e*R.y*.3));}',
      // onda (cross-warp): il vecchio si stira verso il suo centro mentre il nuovo si distende, dal basso
      'else if(m==2){float s=k*k*(3.-2.*k),x=smoothstep(0.,1.,s*2.+p.y/R.y-1.);vec2 a=ra.xy+ra.zw*.5,b=rb.xy+rb.zw*.5;c=mix(pesca(A,ra,(p-a)*(1.-x)+a),pesca(B,rb,(p-b)*x+b),x);if(p.x>mix(ra.x+ra.z,rb.x+rb.z,x)||p.x<mix(ra.x,rb.x,x))c=vec3(0.);float su=mix(ra.y,rb.y,x),giu=mix(ra.y+ra.w,rb.y+rb.w,x);if(p.y<su||p.y>giu)c=vec3(0.);}',
      // frusta: la camera scatta in giù, con la scia del movimento
      'else{float e=via(k),v=(via(k+.012)-via(k-.012))/.024,o=caso(gl_FragCoord.xy)-.5;c=vec3(0.);for(int i=0;i<24;i++){float f=(float(i)+o)/23.-.5;c+=rullo(p.x,clamp(p.y+e*R.y+f*v*R.y*.13,.5,R.y*2.-.5));}c/=24.;}',
      'gl_FragColor=vec4(c,1.);}'].join('\n');
    function accendi() {
      if (g || rotto) return !!g; tela = document.createElement('canvas'); tela.className = 'passa'; tela.setAttribute('aria-hidden', 'true'); palco.insertBefore(tela, palco.querySelector('.ombra-logo'));
      try {
        g = tela.getContext('webgl', { alpha: false, antialias: false, depth: false }); var p = g.createProgram(); [[g.VERTEX_SHADER, V], [g.FRAGMENT_SHADER, F]].forEach(function (x) { var s = g.createShader(x[0]); g.shaderSource(s, x[1]); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s)); g.attachShader(p, s); });
        g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); var a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
        ['A', 'B', 'ra', 'rb', 'R', 'k', 'd', 'm'].forEach(function (n) { U[n] = g.getUniformLocation(p, n); });
        [0, 1].forEach(function (i) { T[i] = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, T[i]); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, 1, 1, 0, g.RGB, g.UNSIGNED_BYTE, new Uint8Array(3)); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (x) { g.texParameteri(g.TEXTURE_2D, x[0], x[1]); }); });
        g.uniform1i(U.A, 0); g.uniform1i(U.B, 1);
      } catch (e) { rompi(e); } return !!g;
    }
    function rompi(e) { rotto = true; g = null; if (tela) tela.remove(); if (window.console) console.info('Passaggi: senza scheda grafica, uso la sfocatura.', e.message); }
    // il fotogramma del video, o la sua immagine fissa finché il video non è pronto
    function carica(i, c) { var f = c.film.readyState > 1 ? c.film : c.fissa && c.fissa.complete && c.fissa.naturalWidth ? c.fissa : null; if (!f) return; g.activeTexture(g.TEXTURE0 + i); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, f); }
    function dipingi(m, k, n, o, H) {
      if (!accendi()) return false; var d = Math.min(devicePixelRatio || 1, 2), L = Math.ceil(Math.max(n.x + n.w, o.x + o.w)), w = Math.round(L * d), h = Math.round(H * d);
      try { if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; tela.style.width = L + 'px'; tela.style.height = H + 'px'; } g.viewport(0, 0, w, h); if (vecchio !== o.film) { carica(0, o); vecchio = o.film; } carica(1, n); } catch (e) { rompi(e); return false; }
      g.uniform4f(U.ra, o.x, o.y, o.w, o.h); g.uniform4f(U.rb, n.x, n.y, n.w, n.h); g.uniform2f(U.R, L, H); g.uniform1f(U.k, k); g.uniform1f(U.d, d); g.uniform1i(U.m, m); g.drawArrays(g.TRIANGLES, 0, 3); tela.style.visibility = 'visible'; return true;
    }
    return {
      lista: lista, quale: function () { return quale; }, scegli: function (i) { quale = i; if (lista[i].gl !== undefined) accendi(); }, ora: function () { var p = lista[quale]; return { dura: p.dura, curva: p.curva }; },
      fa: function (k, n, o, W, H) { var p = lista[quale]; if (p.fa) p.fa(k, n, o, W, H); else if (!dipingi(p.gl, k, n, o, H)) sfoca(k, n, o); },
      fine: function () { vecchio = null; if (tela) tela.style.visibility = 'hidden'; }
    };
  };
})();
