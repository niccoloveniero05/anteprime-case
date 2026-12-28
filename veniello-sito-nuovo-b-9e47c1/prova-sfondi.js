/* COME SI APRONO LA PAGINA E LE SEZIONI, solo per le anteprime: pulsanti in basso a destra (oppure ?scheda=velo|nera|due (se no la chiara col foglio che sale, scelta da L)&sezioni=vetro|pagine; ?apertura=porta = quella col logo che vola). Quella scelta va in index.html (data-entra sulla sezione «apertura», e la riga Sezioni), poi questo file e la sua riga si tolgono.
   Colore e bordo sono fissati in index.html; per rivedere gli altri, dall'indirizzo: ?sfondo=nero|noce|chiara e ?bordo=segue|sfumata */
(function () {
  'use strict';
  var COLORI = { antracite: [[31, 31, 31], .016, 62], nero: [[18, 18, 18], .016, 62], noce: [[38, 29, 22], .062, 53], chiara: [null] }, SCHEDE = { velo: 'VELO', nera: 'NERA' }, SEZIONI = { vetro: 'VETRO', pagine: 'PAGINE' };
  var cerca = new URLSearchParams(location.search), barra = document.createElement('div'), c = COLORI[cerca.get('sfondo')], b = cerca.get('bordo'); if (!window.vetro || !window.entra) return;
  if (c) { document.documentElement.style.setProperty('--notte', (c[0] || [16, 15, 9]).join(',')); window.vetro.regola({ scuro: c[0], tinta: c[1], verso: c[2] }); }
  if (/^(netta|segue|sfumata)$/.test(b || '')) window.vetro.regola({ bordo: b });
  barra.style.cssText = 'position:fixed;right:10px;bottom:' + (innerWidth <= 900 ? 52 : 10) + 'px;z-index:9999;display:grid;grid-template-columns:auto auto auto;align-items:center;justify-items:end;gap:6px;font:600 13px/1 ui-monospace,Consolas,monospace';
  function nome(t) { var s = document.createElement('span'); s.textContent = t; s.style.cssText = 'background:rgba(16,15,9,.85);color:#39FF14;padding:9px 11px;border-radius:99px'; barra.appendChild(s); }
  var attuale = 'pagine';
  function metti(n, su) { window.sezioni.modo(attuale); window.entra(n === 'chiara' ? 'foglio' : cerca.get('apertura') === 'porta' ? 'porta' : 'ombra'); window.scheda(n); if (/^(netta|segue|sfumata)$/.test(b || '')) window.vetro.regola({ bordo: b }); if (su) scrollTo(0, 0); accendi(SCHEDE, n); }
  function sez(n) { attuale = n; window.sezioni.modo(n); accendi(SEZIONI, n); }
  function accendi(gruppo, n) { [].forEach.call(barra.children, function (x) { if (!gruppo[x.dataset.k]) return; var si = x.dataset.k === n; x.style.background = si ? '#39FF14' : 'rgba(16,15,9,.85)'; x.style.color = si ? '#100F09' : '#39FF14'; x.setAttribute('aria-pressed', si); }); }
  function fila(titolo, gruppo, fai) { nome(titolo); Object.keys(gruppo).forEach(function (n) { var x = document.createElement('button'); x.type = 'button'; x.dataset.k = n; x.textContent = gruppo[n]; x.style.cssText = 'border:1px solid #39FF14;border-radius:99px;padding:9px 13px;font:inherit;cursor:pointer'; x.onclick = function () { fai(n, true); }; barra.appendChild(x); }); }
  if (cerca.get('sezioni')) fila('sezioni', SEZIONI, sez);   // scelta PAGINE (L, 28/12): i pulsanti tornano solo con ?sezioni=vetro
  document.body.appendChild(barra); metti(cerca.get('apertura') === 'porta' ? 'due' : /^(nera|velo|due)$/.test(cerca.get('scheda')) ? cerca.get('scheda') : 'chiara'); sez(SEZIONI[cerca.get('sezioni')] ? cerca.get('sezioni') : 'pagine');
})();
