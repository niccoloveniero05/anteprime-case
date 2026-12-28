/* LA SFERA DI PUNTINI IN DUE MODI, solo per le anteprime: pulsanti in basso a destra (oppure ?sfondo=scura). Per la pagina scura basta la classe «scura» sul foglio in index.html; poi questo file e la sua riga si tolgono. */
(function () {
  'use strict';
  var PROVE = [['chiara', 'CHIARA'], ['scura', 'SCURA']], barra = document.createElement('div'), k = (new URLSearchParams(location.search).get('sfondo') || '').toLowerCase(), foglio = document.querySelector('.foglio');
  barra.style.cssText = 'position:fixed;right:10px;bottom:' + (innerWidth <= 760 ? 52 : 10) + 'px;z-index:9999;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;max-width:calc(100vw - 20px);font:600 13px/1 ui-monospace,Consolas,monospace';
  function metti(n) {
    foglio.classList.toggle('scura', n === 'scura'); if (window.sfera) window.sfera.tono(n === 'scura');
    [].forEach.call(barra.children, function (b) { var si = b.dataset.k === n; b.style.background = si ? '#39FF14' : 'rgba(16,15,9,.85)'; b.style.color = si ? '#100F09' : '#39FF14'; b.setAttribute('aria-pressed', si); });
  }
  PROVE.forEach(function (p) { var b = document.createElement('button'); b.type = 'button'; b.dataset.k = p[0]; b.textContent = p[1]; b.style.cssText = 'border:1px solid #39FF14;border-radius:99px;padding:9px 13px;font:inherit;cursor:pointer'; b.onclick = function () { metti(p[0]); }; barra.appendChild(b); });
  document.body.appendChild(barra); metti(PROVE.some(function (p) { return p[0] === k; }) ? k : 'chiara');
})();
