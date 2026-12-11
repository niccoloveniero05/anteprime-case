// Anteprima, 11/12: varianti del segno dell'obiettivo (?obiettivo=a|b|c|d, vedi varianti-obiettivo.css) e apertura
// diretta della Roadmap di un cliente inventato (?apri=2 Officina Bertelli, ?apri=8 Ristorante Da Pino; con &vai=obiettivo
// la pagina scorre fino all'obiettivo di «In arrivo»). Solo nell'anteprima: il gestionale vero non ha questo file.
(function () {
  var q = new URLSearchParams(location.search);
  var v = q.get('obiettivo');
  if (v) document.documentElement.setAttribute('data-obiettivo', v);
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
      var tab = Array.prototype.find.call(document.querySelectorAll('#lite-foglio .cl-linguette button'), function (b) { return b.textContent === 'Roadmap'; });
      if (tab) tab.click();
      if (q.get('vai') !== 'obiettivo') return;
      setTimeout(function () {
        var f = document.querySelector('#lite-foglio');
        var o = document.querySelector('#lite-foglio .cl-crono:not(.cl-mappa) .cl-voce.obiettivo');
        if (f && o) f.scrollTop = o.getBoundingClientRect().top - f.getBoundingClientRect().top + f.scrollTop - 110;
      }, 1000);
    }, 500);
  }, 200);
})();
