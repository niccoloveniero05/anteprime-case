/* COLORE SCURO E COME FINISCE, solo per le anteprime: pulsanti in basso a destra (oppure ?sfondo=antracite&bordo=netta). Quelli scelti vanno in index.html (--notte e la riga Vetro; «chiara» = si toglie la classe «doppia»), poi questo file e la sua riga si tolgono. */
(function () {
  'use strict';
  var COLORI = { antracite: ['ANTRACITE', [31, 31, 31], .016, 62], nero: ['NERO', [18, 18, 18], .016, 62], noce: ['NOCE', [38, 29, 22], .062, 53], chiara: ['CHIARA', null] }, BORDI = { sfumata: ['SFUMATA'], netta: ['NETTA'], segue: ['SEGUE'] };
  var cerca = new URLSearchParams(location.search), scatola = document.createElement('div'), foglio = document.querySelector('.foglio'); if (!window.vetro) return;
  scatola.style.cssText = 'position:fixed;right:10px;bottom:' + (innerWidth <= 900 ? 52 : 10) + 'px;z-index:9999;display:flex;flex-direction:column;align-items:flex-end;gap:6px;font:600 13px/1 ui-monospace,Consolas,monospace';
  function fila(prove, scelta, fai) {
    var barra = document.createElement('div'); barra.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;max-width:calc(100vw - 20px)';
    function metti(n) { fai(n, prove[n]); [].forEach.call(barra.children, function (b) { var si = b.dataset.k === n; b.style.background = si ? '#39FF14' : 'rgba(16,15,9,.85)'; b.style.color = si ? '#100F09' : '#39FF14'; b.setAttribute('aria-pressed', si); }); }
    Object.keys(prove).forEach(function (p) { var b = document.createElement('button'); b.type = 'button'; b.dataset.k = p; b.textContent = prove[p][0]; b.style.cssText = 'border:1px solid #39FF14;border-radius:99px;padding:9px 13px;font:inherit;cursor:pointer'; b.onclick = function () { metti(p); }; barra.appendChild(b); });
    scatola.appendChild(barra); metti(prove[scelta] ? scelta : Object.keys(prove)[0]);
  }
  fila(BORDI, (cerca.get('bordo') || 'netta').toLowerCase(), function (n) { window.vetro.regola({ bordo: n }); });
  fila(COLORI, (cerca.get('sfondo') || '').toLowerCase(), function (n, x) { foglio.classList.toggle('doppia', !!x[1]); document.documentElement.style.setProperty('--notte', (x[1] || [16, 15, 9]).join(',')); window.vetro.regola({ scuro: x[1], tinta: x[2], verso: x[3] }); });
  document.body.appendChild(scatola);
})();
