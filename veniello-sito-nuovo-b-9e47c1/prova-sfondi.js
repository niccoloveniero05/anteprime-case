/* COME SI APRE LA PAGINA, solo per le anteprime: pulsanti in basso a destra (oppure ?apertura=porta|bianca). Quella scelta va in index.html (data-entra sulla sezione «apertura»), poi questo file e la sua riga si tolgono.
   Colore e bordo sono fissati in index.html; per rivedere gli altri, dall'indirizzo: ?sfondo=nero|noce|chiara e ?bordo=segue|sfumata */
(function () {
  'use strict';
  var COLORI = { antracite: [[31, 31, 31], .016, 62], nero: [[18, 18, 18], .016, 62], noce: [[38, 29, 22], .062, 53], chiara: [null] }, APERTURE = { porta: 'PORTA', bianca: 'BIANCA' };
  var cerca = new URLSearchParams(location.search), barra = document.createElement('div'), c = COLORI[cerca.get('sfondo')], b = cerca.get('bordo'); if (!window.vetro || !window.entra) return;
  if (c) { document.querySelector('.foglio').classList.toggle('doppia', !!c[0]); document.documentElement.style.setProperty('--notte', (c[0] || [16, 15, 9]).join(',')); window.vetro.regola({ scuro: c[0], tinta: c[1], verso: c[2] }); }
  if (/^(netta|segue|sfumata)$/.test(b || '')) window.vetro.regola({ bordo: b });
  barra.style.cssText = 'position:fixed;right:10px;bottom:' + (innerWidth <= 900 ? 52 : 10) + 'px;z-index:9999;display:flex;gap:6px;font:600 13px/1 ui-monospace,Consolas,monospace';
  function metti(n, su) { window.entra(n); if (su) scrollTo(0, 0); [].forEach.call(barra.children, function (x) { var si = x.dataset.k === n; x.style.background = si ? '#39FF14' : 'rgba(16,15,9,.85)'; x.style.color = si ? '#100F09' : '#39FF14'; x.setAttribute('aria-pressed', si); }); }
  Object.keys(APERTURE).forEach(function (n) { var x = document.createElement('button'); x.type = 'button'; x.dataset.k = n; x.textContent = APERTURE[n]; x.style.cssText = 'border:1px solid #39FF14;border-radius:99px;padding:9px 13px;font:inherit;cursor:pointer'; x.onclick = function () { metti(n, true); }; barra.appendChild(x); });
  document.body.appendChild(barra); metti(APERTURE[cerca.get('apertura')] ? cerca.get('apertura') : 'porta');
})();
