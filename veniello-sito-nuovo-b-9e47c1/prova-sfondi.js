/* SFERA ARANCIONE DIETRO AL VETRO, solo per le anteprime: pulsanti in basso a destra (oppure ?sfondo=sfocata). I valori scelti vanno in index.html, poi questo file e la sua riga si tolgono. */
(function () {
  'use strict';
  var PROVE = { sfocata: ['SFOCATA', { morbida: .62, grossa: 1.25 }, { velo: .005 }], nitida: ['NITIDA', { morbida: .12, grossa: 1.2 }, {}] };
  var q = new URLSearchParams(location.search), k = (q.get('sfondo') || '').toLowerCase(), barra = document.createElement('div'); if (!window.vetro) return;
  barra.style.cssText = 'position:fixed;right:10px;bottom:' + (innerWidth <= 760 ? 52 : 10) + 'px;z-index:9999;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;max-width:calc(100vw - 20px);font:600 13px/1 ui-monospace,Consolas,monospace';
  var base = { velo: .0022 }; ['righe', 'piega', 'righeTel'].forEach(function (n) { if (q.get(n)) base[n] = +q.get(n); });
  function metti(n) { window.vetro.fonte.regola(PROVE[n][1]); window.vetro.regola(Object.assign({}, base, PROVE[n][2])); [].forEach.call(barra.children, function (b) { var si = b.dataset.k === n; b.style.background = si ? '#39FF14' : 'rgba(16,15,9,.85)'; b.style.color = si ? '#100F09' : '#39FF14'; b.setAttribute('aria-pressed', si); }); }
  Object.keys(PROVE).forEach(function (p) { var b = document.createElement('button'); b.type = 'button'; b.dataset.k = p; b.textContent = PROVE[p][0]; b.style.cssText = 'border:1px solid #39FF14;border-radius:99px;padding:9px 13px;font:inherit;cursor:pointer'; b.onclick = function () { metti(p); }; barra.appendChild(b); });
  document.body.appendChild(barra); metti(PROVE[k] ? k : 'sfocata');
})();
