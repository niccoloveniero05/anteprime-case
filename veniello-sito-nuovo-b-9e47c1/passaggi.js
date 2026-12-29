/* I passaggi da un lavoro aperto all'altro (L, 29/12). Stesso tipo (da video a video, da sito a sito): «Taglio che sale», in verticale. Tipo diverso (da video a sito e viceversa): «Dalla miniatura».
   Ognuno riceve quanto è avanti (k, 0-1), il lavoro nuovo (n) e quello vecchio (o): { li, film, x, y, w, h = dove sta il video, s = la sua miniatura }.
   Uso: var P = Passaggi(); P.scegli(stessoTipo); P.ora() -> {dura, curva}; P.fa(k, n, o, W, H). Le altre sette provate stanno in _versioni/39-schede-nella-home/passaggi.js. */
(function () {
  'use strict';
  window.Passaggi = function () {
    function piena(u) { return u < .5 ? 8 * u * u * u * u : 1 - Math.pow(2 - 2 * u, 4) / 2; }  // parte piano, corre, frena
    function px(v) { return v.toFixed(1) + 'px'; }
    function dolce(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
    function metti(c, x, y, s) { c.film.style.transform = 'translate3d(' + px(x) + ',' + px(y) + ',0) scale(' + s.toFixed(5) + ')'; }
    var taglio = { dura: 1150, curva: piena, fa: function (k, n, o, W, H) {
        n.li.style.clipPath = 'inset(' + px((1 - k) * H) + ' 0 0 0)'; metti(n, n.x, n.y + (1 - k) * H * .32, 1); metti(o, o.x, o.y - k * H * .32, 1); } },
      miniatura = { dura: 1100, curva: piena, fa: function (k, n, o, W, H) {
        var t = function (a, b) { return a + (b - a) * k; }, x = t(n.s.x, n.x), y = t(n.s.y, n.y), w = t(n.s.w, n.w), h = t(n.s.h, n.h), s = Math.max(w / n.w, h / n.h);
        n.li.style.clipPath = 'inset(' + px(y) + ' ' + px(W - x - w) + ' ' + px(H - y - h) + ' ' + px(x) + ')'; metti(n, x + (w - n.w * s) / 2, y + (h - n.h * s) * .34, s); o.film.style.opacity = (1 - dolce(.35, .95, k)).toFixed(3); } },
      ora = taglio;
    return { scegli: function (stessoTipo) { ora = stessoTipo ? taglio : miniatura; return ora === taglio ? 'taglio' : 'miniatura'; }, ora: function () { return ora; }, fa: function (k, n, o, W, H) { ora.fa(k, n, o, W, H); } };
  };
})();
