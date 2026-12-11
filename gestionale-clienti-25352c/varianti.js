// Anteprima, 11/12: varianti per staccare oggi da passato e futuro nella Roadmap (?tempo=a|b|c, vedi varianti-tempo.css) e
// apertura diretta della Roadmap di un cliente inventato (?apri=2 Officina Bertelli, ?apri=8 Ristorante Da Pino; con
// &vai=arrivo la scheda è a tutta altezza e parte da «In arrivo», con &vai=obiettivo scorre fino all'obiettivo di «In arrivo»).
// Solo nell'anteprima: il gestionale vero non ha questo file. (Le 4 varianti del segno dell'obiettivo, 11/12, non servono più:
// Luca ha scelto la A.)
(function () {
  var q = new URLSearchParams(location.search);
  var t = q.get('tempo');
  if (/^[abc]$/.test(t || '')) document.documentElement.setAttribute('data-tempo', t);
  // pagina di confronto: la scheda del cliente a tutta altezza, così nel riquadro si vede solo la Roadmap
  if (q.get('vai')) document.documentElement.setAttribute('data-confronto', '1');
  var nome = { '2': 'Officina Bertelli', '8': 'Ristorante Da Pino' }[q.get('apri') || ''];
  if (!nome) return;
  var volte = 0;
  var giro = setInterval(function () {
    volte++;
    var riga = Array.prototype.find.call(document.querySelectorAll('[class*="riga"], button, div'), function (x) {
      return x.offsetParent && x.children.length < 8 && x.textContent.trim().indexOf(nome) === 0;
    });
    if (!riga) { if (volte > 60) clearInterval(giro); return; }
    clearInterval(giro);
    riga.click();
    setTimeout(function () {
      var tab = Array.prototype.find.call(document.querySelectorAll('#lite-foglio .cl-linguette button, .cl-linguette button'), function (b) { return b.textContent === 'Roadmap'; });
      if (tab) tab.click();
      var vai = q.get('vai');
      if (vai !== 'obiettivo' && vai !== 'arrivo') return;
      setTimeout(function () {
        var f = document.querySelector('#lite-foglio');
        var o = vai === 'arrivo' ? document.querySelector('#lite-foglio .cl-roadmap') : document.querySelector('#lite-foglio .cl-crono:not(.cl-mappa) .cl-voce.obiettivo');
        if (f && o) f.scrollTop = o.getBoundingClientRect().top - f.getBoundingClientRect().top + f.scrollTop - (vai === 'arrivo' ? 4 : 110);
      }, 1000);
    }, 500);
  }, 200);
})();
