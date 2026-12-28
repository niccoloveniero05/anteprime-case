/* COLORE SCURO A DESTRA, solo per le anteprime: pulsanti in basso a destra (oppure ?sfondo=antracite). Quello scelto va in index.html (--notte e la riga Vetro; «chiara» = si toglie la classe «doppia»), poi questo file e la sua riga si tolgono. */
(function () {
  'use strict';
  var PROVE = { nero: ['NERO', [18, 18, 18], .016, 62], antracite: ['ANTRACITE', [31, 31, 31], .016, 62], noce: ['NOCE', [38, 29, 22], .062, 53], chiara: ['CHIARA', null] };
  var k = (new URLSearchParams(location.search).get('sfondo') || '').toLowerCase(), barra = document.createElement('div'), foglio = document.querySelector('.foglio'); if (!window.vetro) return;
  barra.style.cssText = 'position:fixed;right:10px;bottom:' + (innerWidth <= 900 ? 52 : 10) + 'px;z-index:9999;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;max-width:calc(100vw - 20px);font:600 13px/1 ui-monospace,Consolas,monospace';
  function metti(n) {
    var c = PROVE[n][1]; foglio.classList.toggle('doppia', !!c); document.documentElement.style.setProperty('--notte', (c || [16, 15, 9]).join(',')); window.vetro.regola({ scuro: c, tinta: PROVE[n][2], verso: PROVE[n][3] });
    [].forEach.call(barra.children, function (b) { var si = b.dataset.k === n; b.style.background = si ? '#39FF14' : 'rgba(16,15,9,.85)'; b.style.color = si ? '#100F09' : '#39FF14'; b.setAttribute('aria-pressed', si); });
  }
  Object.keys(PROVE).forEach(function (p) { var b = document.createElement('button'); b.type = 'button'; b.dataset.k = p; b.textContent = PROVE[p][0]; b.style.cssText = 'border:1px solid #39FF14;border-radius:99px;padding:9px 13px;font:inherit;cursor:pointer'; b.onclick = function () { metti(p); }; barra.appendChild(b); });
  document.body.appendChild(barra); metti(PROVE[k] ? k : 'antracite');
})();
