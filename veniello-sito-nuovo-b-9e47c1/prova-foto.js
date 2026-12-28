/* SCELTA DELLA FOTO, solo per le anteprime: pulsanti A, B, C in basso a destra (oppure ?foto=b). Si toglie cancellando questo file e la sua riga. */
(function () {
  'use strict';
  var img = document.querySelector('.carta img'), v = (img.getAttribute('src').match(/\?.*$/) || [''])[0], q = new URLSearchParams(location.search);
  var barra = document.createElement('div'); barra.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:9999;display:flex;gap:6px;font:600 13px/1 ui-monospace,Consolas,monospace';
  function metti(k) { img.src = 'media/arancia-' + k + '.jpg' + v; [].forEach.call(barra.children, function (b) { var si = b.dataset.k === k; b.style.background = si ? '#39FF14' : 'rgba(16,15,9,.85)'; b.style.color = si ? '#100F09' : '#39FF14'; b.setAttribute('aria-pressed', si); }); }
  ['a', 'b', 'c'].forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.textContent = 'FOTO ' + k.toUpperCase(); b.style.cssText = 'border:1px solid #39FF14;border-radius:99px;padding:9px 13px;font:inherit;cursor:pointer'; b.onclick = function () { metti(k); }; barra.appendChild(b); (new Image()).src = 'media/arancia-' + k + '.jpg' + v; });
  document.body.appendChild(barra); var k = (q.get('foto') || '').toLowerCase(); metti(/^[abc]$/.test(k) ? k : (img.getAttribute('src').match(/arancia-(\w)/) || [0, 'a'])[1]);
})();
