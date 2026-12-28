/* LAVORI, due versioni a confronto (la C l'ha scartata L il 28/12), solo per le anteprime: pulsanti in alto al centro, oppure ?lavori=a|b. Quella scelta va in index.html (riga Lavori('a',…)), poi questo file e la sua riga si tolgono. */
(function () {
  'use strict';
  if (!window.lavori) return; var barra = document.createElement('div'), V = { a: 'A: sfumature', b: 'B: video' }, scelta = new URLSearchParams(location.search).get('lavori');
  barra.style.cssText = 'position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:9999;display:flex;gap:6px;font:600 13px/1 ui-monospace,Consolas,monospace;transition:opacity .2s';
  function metti(v) { window.lavori.versione(v); [].forEach.call(barra.children, function (x) { var si = x.dataset.k === v; x.style.background = si ? '#39FF14' : 'rgba(16,15,9,.85)'; x.style.color = si ? '#100F09' : '#39FF14'; x.setAttribute('aria-pressed', si); }); }
  Object.keys(V).forEach(function (v) { var x = document.createElement('button'); x.type = 'button'; x.dataset.k = v; x.textContent = V[v]; x.style.cssText = 'border:1px solid #39FF14;border-radius:99px;padding:9px 13px;font:inherit;cursor:pointer'; x.onclick = function () { metti(v); }; barra.appendChild(x); });
  document.body.appendChild(barra); function vedi() { var si = window.lavori.dentro(); barra.style.opacity = si ? 1 : 0; barra.style.pointerEvents = si ? '' : 'none'; } addEventListener('scroll', vedi, { passive: true }); vedi(); metti(V[scelta] ? scelta : 'a');
})();
