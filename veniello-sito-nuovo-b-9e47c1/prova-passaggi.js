/* PASSAGGI tra un lavoro e l'altro, solo per le anteprime: elenco a destra quando un lavoro è aperto. Un clic sceglie il passaggio e lo fa vedere andando al lavoro dopo; anche coi tasti, oppure ?passaggio=…. In gara solo i numeri in RESTANO (L, 29/12: «o la 2 o la 4»).
   Quello scelto va in passaggi.js (quale = …), poi si tolgono gli altri, questo file e la sua riga. */
(function () {
  'use strict';
  if (!window.lavori || !lavori.passaggi) return; var RESTANO = [2, 4], P = lavori.passaggi, palco = lavori.palco, b = document.createElement('div'), n = +new URLSearchParams(location.search).get('passaggio');
  b.style.cssText = 'position:fixed;right:48px;top:112px;z-index:9999;display:flex;flex-direction:column;gap:5px;align-items:flex-end;font:600 13px/1 ui-monospace,Consolas,monospace;transition:opacity .2s';
  function segna() { [].forEach.call(b.children, function (x, i) { var si = RESTANO[i] - 1 === P.quale(); x.style.background = si ? '#39FF14' : 'rgba(16,15,9,.85)'; x.style.color = si ? '#100F09' : '#39FF14'; x.setAttribute('aria-pressed', si); }); }
  function prova(i) { P.scegli(i); segna(); lavori.avanti(); }
  RESTANO.forEach(function (r) { var i = r - 1, p = P.lista[i], x = document.createElement('button'); x.type = 'button'; x.textContent = (i + 1) + ' ' + p.nome; x.title = 'Da: ' + p.da; x.style.cssText = 'border:1px solid #39FF14;border-radius:99px;padding:8px 12px;font:inherit;cursor:pointer'; x.onclick = function () { prova(i); }; b.appendChild(x); });
  document.body.appendChild(b); if (RESTANO.indexOf(n) >= 0) P.scegli(n - 1); segna();
  function vedi() { var si = palco.classList.contains('aperto'); b.style.opacity = si ? 1 : 0; b.style.visibility = si ? 'visible' : 'hidden'; } new MutationObserver(vedi).observe(palco, { attributes: true, attributeFilter: ['class'] }); vedi();
  addEventListener('keydown', function (e) { if (palco.classList.contains('aperto') && RESTANO.indexOf(+e.key) >= 0 && !e.ctrlKey && !e.metaKey) prova(+e.key - 1); });
})();
