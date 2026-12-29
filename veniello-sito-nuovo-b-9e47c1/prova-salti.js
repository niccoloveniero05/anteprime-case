/* SALTI tra le sezioni, solo per le anteprime: elenco a destra. Un clic sceglie il salto per tutte le sezioni e lo fa vedere andando a quella dopo; anche coi tasti 1-9 e 0, oppure ?salto=1…10.
   Quando L ha scelto: in index.html Salti().scegli(numero - 1, sezione) per ognuna, poi si tolgono questo file e la sua riga. */
(function () {
  'use strict';
  if (!window.salti) return; var S = salti, b = document.createElement('div'), n = +new URLSearchParams(location.search).get('salto');
  b.className = 'prova-salti'; b.style.cssText = 'position:fixed;right:14px;top:50%;transform:translateY(-50%);z-index:9999;display:flex;flex-direction:column;gap:4px;align-items:flex-end;font:600 12px/1 ui-monospace,Consolas,monospace';
  function segna() { [].forEach.call(b.children, function (x, i) { var si = i === S.quale(); x.style.background = si ? '#39FF14' : 'rgba(16,15,9,.85)'; x.style.color = si ? '#100F09' : '#39FF14'; x.setAttribute('aria-pressed', si); }); }
  function prova(i) { S.scegli(i); segna(); S.prossima(); }
  S.lista.forEach(function (p, i) { var x = document.createElement('button'); x.type = 'button'; x.textContent = (i + 1) + ' ' + p.nome; x.title = 'Da: ' + p.da; x.style.cssText = 'border:1px solid #39FF14;border-radius:99px;padding:7px 10px;font:inherit;cursor:pointer'; x.onclick = function () { x.blur(); prova(i); }; b.appendChild(x); });
  document.body.appendChild(b); S.scegli(n > 0 && n <= S.lista.length ? n - 1 : 1); segna();
  addEventListener('keydown', function (e) { if (e.ctrlKey || e.metaKey || e.altKey || !/^[0-9]$/.test(e.key) || /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName)) return; prova(e.key === '0' ? 9 : +e.key - 1); });
})();
