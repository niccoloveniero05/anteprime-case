/* COSA C'È NELLA PAGINA, solo per le anteprime: pulsanti VIDEO, FOTO A, FOTO C in basso a destra (oppure ?foto=a, ?foto=c). Si toglie cancellando questo file, la sua riga e le due foto. */
(function () {
  'use strict';
  var carta = document.querySelector('.carta'), film = carta.querySelector('video'), v = (film.getAttribute('src').match(/\?.*$/) || [''])[0], foto = {}, q = new URLSearchParams(location.search);
  var barra = document.createElement('div'); barra.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:9999;display:flex;gap:6px;font:600 13px/1 ui-monospace,Consolas,monospace';
  ['a', 'c'].forEach(function (k) { var i = foto[k] = new Image(); i.src = 'media/arancia-' + k + '.jpg' + v; i.alt = 'Foto di prova ' + k.toUpperCase(); i.style.display = 'none'; carta.appendChild(i); });
  function metti(k) {
    film.style.display = k === 'v' ? '' : 'none'; if (k === 'v') { var x = film.play(); if (x) x.catch(function () {}); } else film.pause();
    for (var f in foto) foto[f].style.display = f === k ? '' : 'none';
    [].forEach.call(barra.children, function (b) { var si = b.dataset.k === k; b.style.background = si ? '#39FF14' : 'rgba(16,15,9,.85)'; b.style.color = si ? '#100F09' : '#39FF14'; b.setAttribute('aria-pressed', si); });
  }
  [['v', 'VIDEO'], ['a', 'FOTO A'], ['c', 'FOTO C']].forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.dataset.k = x[0]; b.textContent = x[1]; b.style.cssText = 'border:1px solid #39FF14;border-radius:99px;padding:9px 13px;font:inherit;cursor:pointer'; b.onclick = function () { metti(x[0]); }; barra.appendChild(b); });
  document.body.appendChild(barra); var k = (q.get('foto') || '').toLowerCase(); metti(/^[ac]$/.test(k) ? k : 'v');
})();
