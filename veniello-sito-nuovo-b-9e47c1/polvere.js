/* POLVERE · granelli posati su un piano nero opaco. La freccia è un getto d'aria: smuove l'aria (simulata, con i vortici),
   i granelli la seguono ognuno col suo peso, poi si riposano piano dove stavano. Senza librerie, WebGL2.
   Uso: var p = Polvere(canvas, {…}); p.soffio(x0,y0,x1,y1,forza) in px dello schermo; p.spinta(v); p.ferma(); p.riparti(). Ritorna null se non si può. */
function Polvere(tela, scelte) {
  'use strict';
  var C = { granelli: 125000, dune: 1, galassia: .9, ammassi: .02, ritorno: .42, forza: 1, passo: .95, largo: .095, dura: 1.1, luce: 1.6, grana: 1.3, chiari: .03, seme: 7 };
  for (var k in scelte || {}) C[k] = scelte[k];
  var g = tela.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!g || !g.getExtension('EXT_color_buffer_float') && !g.getExtension('EXT_color_buffer_half_float')) return null;

  var TESTA = '#version 300 es\nprecision highp float;precision highp sampler2D;\n';
  var QUADRO = TESTA + 'out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
  function prog(v, f, giro) {
    var p = g.createProgram();
    [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]].forEach(function (x) { var s = g.createShader(x[0]); g.shaderSource(s, x[1]); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s) + x[1].split('\n').slice(0, 3)); g.attachShader(p, s); });
    if (giro) g.transformFeedbackVaryings(p, giro, g.INTERLEAVED_ATTRIBS);
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p));
    var loc = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var a = g.getActiveUniform(p, i).name; loc[a] = g.getUniformLocation(p, a); }
    return { p: p, l: loc };
  }
  function usa(P, v) { g.useProgram(P.p); for (var a in v) { var x = v[a], l = P.l[a]; if (l == null) continue; if (x.t) { g.activeTexture(g.TEXTURE0 + x.n); g.bindTexture(g.TEXTURE_2D, x.t); g.uniform1i(l, x.n); } else if (x.length === 2) g.uniform2f(l, x[0], x[1]); else if (x.length === 4) g.uniform4f(l, x[0], x[1], x[2], x[3]); else g.uniform1f(l, x); } }

  /* ── l'aria: griglia larga, vortici tenuti vivi, niente compressione ── */
  var P_soffio = prog(QUADRO, TESTA + 'in vec2 u;out vec4 o;uniform sampler2D V;uniform float A,R;uniform vec4 S;uniform vec2 F;uniform float Q;void main(){vec2 p=u*vec2(A,1.),a=S.xy,b=S.zw-a;float h=clamp(dot(p-a,b)/max(dot(b,b),1e-7),0.,1.);float d=length(p-a-b*h);o=vec4(mix(texture(V,u).xy,F,Q*exp(-d*d/(R*R))),0.,1.);}');
  var P_porta = prog(QUADRO, TESTA + 'in vec2 u;out vec4 o;uniform sampler2D V;uniform float A,dt,smorza;void main(){vec2 c=u-dt*texture(V,u).xy/vec2(A,1.);o=vec4(texture(V,c).xy*smorza,0.,1.);}');
  var P_giro = prog(QUADRO, TESTA + 'in vec2 u;out vec4 o;uniform sampler2D V;uniform vec2 T;void main(){o=vec4(.5*(texture(V,u+vec2(T.x,0.)).y-texture(V,u-vec2(T.x,0.)).y-texture(V,u+vec2(0.,T.y)).x+texture(V,u-vec2(0.,T.y)).x),0.,0.,1.);}');
  var P_vortici = prog(QUADRO, TESTA + 'in vec2 u;out vec4 o;uniform sampler2D V,G;uniform vec2 T;uniform float dt,K;void main(){float l=abs(texture(G,u-vec2(T.x,0.)).x),r=abs(texture(G,u+vec2(T.x,0.)).x),b=abs(texture(G,u-vec2(0.,T.y)).x),t=abs(texture(G,u+vec2(0.,T.y)).x),c=texture(G,u).x;vec2 f=vec2(t-b,l-r);f/=length(f)+1e-4;o=vec4(clamp(texture(V,u).xy+f*K*c*dt,-6.,6.),0.,1.);}');
  var P_div = prog(QUADRO, TESTA + 'in vec2 u;out vec4 o;uniform sampler2D V;uniform vec2 T;void main(){o=vec4(.5*(texture(V,u+vec2(T.x,0.)).x-texture(V,u-vec2(T.x,0.)).x+texture(V,u+vec2(0.,T.y)).y-texture(V,u-vec2(0.,T.y)).y),0.,0.,1.);}');
  var P_press = prog(QUADRO, TESTA + 'in vec2 u;out vec4 o;uniform sampler2D P,D;uniform vec2 T;void main(){o=vec4((texture(P,u-vec2(T.x,0.)).x+texture(P,u+vec2(T.x,0.)).x+texture(P,u-vec2(0.,T.y)).x+texture(P,u+vec2(0.,T.y)).x-texture(D,u).x)*.25,0.,0.,1.);}');
  var P_togli = prog(QUADRO, TESTA + 'in vec2 u;out vec4 o;uniform sampler2D V,P;uniform vec2 T;void main(){o=vec4(texture(V,u).xy-.5*vec2(texture(P,u+vec2(T.x,0.)).x-texture(P,u-vec2(T.x,0.)).x,texture(P,u+vec2(0.,T.y)).x-texture(P,u-vec2(0.,T.y)).x),0.,1.);}');

  /* ── i granelli: si muovono solo se l'aria basta a staccarli dal piano ── */
  var P_muovi = prog(TESTA +
    'layout(location=0)in vec4 casa;layout(location=1)in vec4 pv;layout(location=2)in float su;out vec4 oPv;out float oSu;uniform sampler2D V;uniform float A,dt,ora,ritorno,scorri;uniform vec4 S;uniform float J,JR;' +
    'vec2 brezza(vec2 p){return vec2(sin(p.y*5.1+ora*.31)+sin(p.y*11.3-p.x*3.+ora*.23)*.6,sin(p.x*4.3-ora*.27)+sin(p.x*9.7+p.y*4.+ora*.19)*.6);}' +
    'void main(){vec2 p=pv.xy,v=pv.zw,h=vec2(casa.x*A,casa.y);float peso=casa.z;' +
    'vec2 aria=texture(V,p/vec2(A,1.)).xy;vec2 b=S.zw-S.xy;float q=clamp(dot(p-S.xy,b)/max(dot(b,b),1e-7),0.,1.);vec2 d=p-S.xy-b*q;float l=length(d);' +
    'aria+=d/max(l,1e-4)*J*exp(-l*l/(JR*JR))*(.6+.8*fract(casa.w*7.7));aria.y+=scorri*(.5+casa.w);' +
    'float forte=length(aria),stacca=smoothstep(.012+.03*peso,.05+.10*peso,forte);' +
    'vec2 meta=aria*stacca*(1.25-.75*peso);v+=(meta-v)*(1.-exp(-dt*mix(6.5,2.3,peso)*mix(.55,1.,stacca)));' +
    'float quieto=1.-smoothstep(.0,.09,length(v));vec2 r=h-p;float lon=length(r);' +
    'float fuori=step(p.x,-.02)+step(A+.02,p.x)+step(p.y,-.02)+step(1.02,p.y);v+=r*dt*2.2*smoothstep(.10,.55,lon);p+=v*dt+(r+brezza(p+casa.w)*.10*min(lon,.5))*(1.-exp(-dt*(ritorno*mix(.25,1.,quieto)*(.45+casa.w)+fuori*1.6)))+brezza(p*1.7+casa.w*3.)*.00035*dt*(1.-peso)*6.;' +
    'float al=min(1.,length(v)*4.);oSu=su+(al-su)*(1.-exp(-dt*(al>su?7.:.8)));oPv=vec4(p,v);gl_Position=vec4(0.);gl_PointSize=1.;}',
    TESTA + 'out vec4 o;void main(){o=vec4(0.);}', ['oPv', 'oSu']);

  var LUCE = 'float lume(vec2 p,float A){vec2 q=vec2(p.x/A,p.y);return mix(.42,1.,smoothstep(1.25,.05,distance(q,vec2(.16,1.02))*.92))*mix(.45,1.,smoothstep(.0,.42,q.y));}';
  var P_piano = prog(QUADRO, TESTA + 'in vec2 u;out vec4 o;uniform float A;' + LUCE + 'float c(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){float l=lume(vec2(u.x*A,u.y),A);vec3 k=mix(vec3(13.,12.,8.),vec3(44.,42.,37.),l*l*l)/255.;o=vec4(k+(c(gl_FragCoord.xy)+c(gl_FragCoord.yx+3.)-1.)/255.,1.);}');
  var COLORE = 'vec3 tinta(float s,float chiari){float m=fract(s*91.7);vec3 a=mix(vec3(.56,.15,.035),vec3(1.,.40,.15),m);return s>1.-chiari?vec3(1.,.74,.52):a;}';
  var P_punti = prog(TESTA + 'layout(location=0)in vec4 casa;layout(location=1)in vec4 pv;layout(location=2)in float su;out vec4 c;uniform float A,scala,grana,luce,chiari;' + LUCE + COLORE +
    'void main(){vec2 p=pv.xy;float s=fract(casa.w*13.13),raro=pow(fract(casa.w*57.31),7.);gl_Position=vec4(p.x/A*2.-1.,p.y*2.-1.,0.,1.);' +
    'float corre=smoothstep(.10,.55,length(pv.zw));float d=(.75+.6*casa.z+1.3*raro)*grana*(1.-.45*corre)+su*(1.-corre)*.9*fract(casa.w*31.7);gl_PointSize=max(1.,d*scala);' +
    'float a=(.30+.50*casa.z+.75*raro)*lume(p,A)*luce*(1.+.45*su)*(1.-.55*corre);a*=min(1.,d*scala);c=vec4(tinta(s,chiari),min(a,1.));}',
    TESTA + 'in vec4 c;out vec4 o;void main(){float r=length(gl_PointCoord-.5);float a=c.a*(1.-smoothstep(.28,.5,r));o=vec4(c.rgb*a,a);}');
  /* chi corre lascia una scia corta, come fotografato in movimento */
  var P_scie = prog(TESTA + 'layout(location=0)in vec4 casa;layout(location=1)in vec4 pv;layout(location=2)in float su;out vec4 c;uniform float A,scala,luce,chiari,altezza;' + LUCE + COLORE +
    'void main(){vec2 v=pv.zw*.026;float px=length(v)*altezza;vec2 p=pv.xy-v*float(gl_VertexID);float s=fract(casa.w*13.13);' +
    'gl_Position=px<2.*scala?vec4(2.,2.,0.,1.):vec4(p.x/A*2.-1.,p.y*2.-1.,0.,1.);float a=(.42+.5*casa.z)*lume(p,A)*luce*min(1.,7.*scala/px+.14);c=vec4(tinta(s,chiari),a*(1.-.85*float(gl_VertexID)));}',
    TESTA + 'in vec4 c;out vec4 o;void main(){o=vec4(c.rgb*c.a,c.a);}');

  /* ── posti dei granelli: lingue di polvere posata, con vuoti puliti in mezzo ── */
  var st = C.seme >>> 0; function rnd() { st = (st + 0x6D2B79F5) | 0; var t = Math.imul(st ^ st >>> 15, 1 | st); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  var tab = new Float32Array(4096); for (var i = 0; i < 4096; i++) tab[i] = rnd();
  function rum(x, y) { var X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); function h(i, j) { return tab[((i & 63) * 64 + (j & 63)) & 4095]; } return (h(X, Y) * (1 - a) + h(X + 1, Y) * a) * (1 - b) + (h(X, Y + 1) * (1 - a) + h(X + 1, Y + 1) * a) * b; }
  function nubi(x, y) { return rum(x, y) * .5 + rum(x * 2.1 + 7, y * 2.1 + 3) * .27 + rum(x * 4.3 + 1, y * 4.3 + 9) * .15 + rum(x * 8.9, y * 8.9 + 5) * .08; }
  function quanta(x, y) { // x 0-1.8, y 0-1
    var a = nubi(x * 1.5 + 2, y * 1.9 + 4), b = nubi(x * 1.5 + 9 + a * 1.8, y * 2.4 + a * 1.4), d = Math.min(1, Math.max(0, (b - .40) / .26)); d = d * d * (3 - 2 * d);
    return .10 + .90 * Math.pow(d, 1.9); }
  /* sparsi come le stelle della Via Lattea: fascia obliqua, cuore più fitto, vene scure che la tagliano, stelle isolate attorno */
  function liscio(a, b, v) { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }
  function via(x, y) {
    var dx = x - 1.14, dy = y - .70, u = dx * .963 + dy * .269, w = dy * .963 - dx * .269 + (nubi(u * 1.6 + 5, 3.3) - .5) * .18, cuore = Math.exp(-u * u / .11);
    var f = Math.exp(-Math.abs(w) / (.075 + .065 * cuore)) * (.6 + .5 * cuore) * (.22 + 1.5 * liscio(.36, .64, nubi(x * 3.1 + 11, y * 3.4 + 6)));
    var v = w + .015 + (nubi(u * 3.3 + 1, w * 4 + 8) - .5) * .2; return f * (1 - .88 * Math.exp(-v * v / .0011) * liscio(.34, .52, nubi(u * 2.4 + 20, 2.7)));
  }
  var N = C.granelli, statico = new Float32Array(N * 4), stato = new Float32Array(N * 5), A = 1.8, LX = 361, LY = 201, mappa = new Float32Array(LX * LY), gruppi = [];
  for (var my = 0; my < LY; my++) for (var mx = 0; mx < LX; mx++) { var qx = mx / (LX - 1) * 1.06 - .03, qy = my / (LY - 1) * 1.06 - .03, qd = quanta(qx * 1.8, qy); mappa[my * LX + mx] = qd * (1 - C.galassia) + C.galassia * Math.min(1, .035 + via(qx * 1.8, qy)); }
  function fitta(x, y) { var a = (x + .03) / 1.06 * (LX - 1), b = (y + .03) / 1.06 * (LY - 1), X = Math.min(LX - 2, a | 0), Y = Math.min(LY - 2, b | 0), k = Y * LX + X; a -= X; b -= Y; return (mappa[k] * (1 - a) + mappa[k + 1] * a) * (1 - b) + (mappa[k + LX] * (1 - a) + mappa[k + LX + 1] * a) * b; }
  function posto() { var x, y, n = 0; do { x = rnd() * 1.06 - .03; y = rnd() * 1.06 - .03; } while (C.dune && rnd() > fitta(x, y) && ++n < 60); return [x, y]; }
  for (i = 0; i < 16; i++) { var gp = posto(); gruppi.push([gp[0], gp[1], .018 + .035 * rnd()]); }
  for (i = 0; i < N; i++) {
    var c = posto(), pe = rnd();
    if (rnd() < C.ammassi) { var gr = gruppi[(rnd() * 16) | 0], ra = gr[2] * Math.sqrt(-2 * Math.log(1 - rnd() * .995)), an = rnd() * 6.2832; c = [gr[0] + ra * Math.cos(an) / 1.8, gr[1] + ra * Math.sin(an)]; }
    statico.set([c[0], c[1], pe * pe, rnd()], i * 4);
  }
  function metti() { for (var i = 0; i < N; i++) { stato[i * 5] = statico[i * 4] * A; stato[i * 5 + 1] = statico[i * 4 + 1]; stato[i * 5 + 2] = stato[i * 5 + 3] = stato[i * 5 + 4] = 0; } }

  var bufS = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, bufS); g.bufferData(g.ARRAY_BUFFER, statico, g.STATIC_DRAW);
  var giri = [0, 1].map(function () {
    var b = g.createBuffer(), vao = g.createVertexArray(), vaoI = g.createVertexArray(), tf = g.createTransformFeedback();
    g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, stato.byteLength, g.DYNAMIC_COPY);
    [[vao, 0], [vaoI, 1]].forEach(function (z) { g.bindVertexArray(z[0]); g.bindBuffer(g.ARRAY_BUFFER, bufS); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); g.vertexAttribDivisor(0, z[1]); g.bindBuffer(g.ARRAY_BUFFER, b); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 4, g.FLOAT, false, 20, 0); g.vertexAttribDivisor(1, z[1]); g.enableVertexAttribArray(2); g.vertexAttribPointer(2, 1, g.FLOAT, false, 20, 16); g.vertexAttribDivisor(2, z[1]); });
    g.bindVertexArray(null); g.bindBuffer(g.ARRAY_BUFFER, null); g.bindTransformFeedback(g.TRANSFORM_FEEDBACK, tf); g.bindBufferBase(g.TRANSFORM_FEEDBACK_BUFFER, 0, b); g.bindTransformFeedback(g.TRANSFORM_FEEDBACK, null);
    return { b: b, vao: vao, vaoI: vaoI, tf: tf };
  });
  var vuoto = g.createVertexArray(), io = 0, GW, GH, T, aria, press, giroT, divT, W = 0, H = 0, dpr = 1;
  function tess(f) { var t = g.createTexture(), b = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, GW, GH, 0, g.RGBA, g.HALF_FLOAT, null); [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(function (z) { g.texParameteri(g.TEXTURE_2D, z[0], z[1]); }); g.bindFramebuffer(g.FRAMEBUFFER, b); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); return { t: t, b: b }; }
  function coppia() { return { a: tess(), z: tess(), gira: function () { var x = this.a; this.a = this.z; this.z = x; } }; }
  function lib(x) { if (x) [].concat(x.a ? [x.a, x.z] : x).forEach(function (q) { g.deleteTexture(q.t); g.deleteFramebuffer(q.b); }); }
  function misura() {
    var w = tela.clientWidth, h = tela.clientHeight; if (!w || !h) return; dpr = Math.min(devicePixelRatio || 1, 2);
    if (w === W && h === H && tela.width === Math.round(w * dpr)) return;
    W = w; H = h; tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr); A = w / h;
    GH = A > 1 ? 120 : 200; GW = Math.max(48, Math.round(GH * A)); T = [1 / GW, 1 / GH];
    lib(aria); lib(press); lib(giroT); lib(divT); aria = coppia(); press = coppia(); giroT = tess(); divT = tess();
    metti(); g.bindBuffer(g.ARRAY_BUFFER, giri[0].b); g.bufferSubData(g.ARRAY_BUFFER, 0, stato); g.bindBuffer(g.ARRAY_BUFFER, giri[1].b); g.bufferSubData(g.ARRAY_BUFFER, 0, stato); g.bindBuffer(g.ARRAY_BUFFER, null); io = 0;
  }
  function su(b, P, v) { g.bindFramebuffer(g.FRAMEBUFFER, b.b); usa(P, v); g.drawArrays(g.TRIANGLES, 0, 3); }

  var getto = { s: [0, 0, 0, 0], j: 0 }, attesa = [], scorri = 0, ora = 0, prima = 0, vivo = 0;
  function passo(dt) {
    ora += dt; g.disable(g.BLEND); g.bindVertexArray(vuoto); g.viewport(0, 0, GW, GH);
    var forte = 0, ult = null;
    attesa.splice(0).forEach(function (q) { // q: x0 y0 x1 y1 (unità: altezza schermo) forza, durata
      var vx = (q[2] - q[0]) / q[5], vy = (q[3] - q[1]) / q[5], l = Math.hypot(vx, vy), m = l > 1e-4 ? C.passo * (1 - Math.exp(-l * .6 / C.passo)) / l : 0; vx *= m; vy *= m; l *= m;
      su(aria.z, P_soffio, { V: { t: aria.a.t, n: 0 }, A: A, R: C.largo, S: [q[0], q[1], q[2], q[3]], F: [vx * q[4], vy * q[4]], Q: 1 - Math.exp(-Math.min(q[5], .05) * 40 * C.forza) }); aria.gira(); forte = Math.max(forte, l * q[4]); ult = q; });
    if (ult) { getto.s = [ult[0], ult[1], ult[2], ult[3]]; getto.j = Math.max(getto.j, (.08 + forte * .50) * C.forza); }
    var t = T, u = function (x, n) { return { t: x.t, n: n }; };
    su(giroT, P_giro, { V: u(aria.a, 0), T: t }); su(aria.z, P_vortici, { V: u(aria.a, 0), G: u(giroT, 1), T: t, dt: dt, K: 9 }); aria.gira();
    su(divT, P_div, { V: u(aria.a, 0), T: t }); for (var i = 0; i < 18; i++) { su(press.z, P_press, { P: u(press.a, 0), D: u(divT, 1), T: t }); press.gira(); }
    su(aria.z, P_togli, { V: u(aria.a, 0), P: u(press.a, 1), T: t }); aria.gira();
    su(aria.z, P_porta, { V: u(aria.a, 0), A: A, dt: dt, smorza: Math.exp(-dt * C.dura) }); aria.gira();
    // granelli
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.enable(g.RASTERIZER_DISCARD); usa(P_muovi, { V: u(aria.a, 0), A: A, dt: dt, ora: ora, ritorno: C.ritorno, scorri: scorri, S: getto.s, J: getto.j, JR: C.largo });
    var a = giri[io], b = giri[1 - io]; g.bindVertexArray(a.vao); g.bindTransformFeedback(g.TRANSFORM_FEEDBACK, b.tf); g.beginTransformFeedback(g.POINTS); g.drawArrays(g.POINTS, 0, N); g.endTransformFeedback(); g.bindTransformFeedback(g.TRANSFORM_FEEDBACK, null); g.disable(g.RASTERIZER_DISCARD); io = 1 - io;
    getto.j *= Math.exp(-dt * 7); scorri *= Math.exp(-dt * 5);
  }
  function disegna() {
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, tela.width, tela.height); g.disable(g.BLEND); g.bindVertexArray(vuoto); usa(P_piano, { A: A }); g.drawArrays(g.TRIANGLES, 0, 3);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); var s = Math.max(.85, H / 1000) * dpr;
    g.bindVertexArray(giri[io].vaoI); usa(P_scie, { A: A, scala: s, luce: C.luce, chiari: C.chiari, altezza: tela.height }); g.drawArraysInstanced(g.LINES, 0, 2, N);
    g.bindVertexArray(giri[io].vao); usa(P_punti, { A: A, scala: s, grana: C.grana, luce: C.luce, chiari: C.chiari }); g.drawArrays(g.POINTS, 0, N); g.bindVertexArray(null);
  }
  function giro(t) { vivo = requestAnimationFrame(giro); var dt = Math.min(1 / 30, Math.max(1 / 240, (t - prima) / 1000)); prima = t; passo(dt); disegna(); }

  misura(); if (!W) return null; disegna();
  addEventListener('resize', function () { misura(); disegna(); });
  tela.addEventListener('webglcontextlost', function (e) { e.preventDefault(); api.ferma(); });
  var api = {
    soffio: function (x0, y0, x1, y1, forza, durata) { attesa.push([x0 / H, 1 - y0 / H, x1 / H, 1 - y1 / H, forza == null ? 1 : forza, Math.max(durata || .016, .004)]); if (attesa.length > 8) attesa.shift(); },
    spinta: function (v) { scorri = Math.max(-1.2, Math.min(1.2, scorri + v)); },
    ferma: function () { cancelAnimationFrame(vivo); vivo = 0; },
    riparti: function () { if (!vivo) { prima = performance.now(); vivo = requestAnimationFrame(giro); } },
    corre: function () { return !!vivo; }, passo: function (dt) { passo(dt); }, disegna: disegna
  };
  return api;
}
