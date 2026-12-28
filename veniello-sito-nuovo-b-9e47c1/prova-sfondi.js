/* COSA SI MUOVE DIETRO AL VETRO, solo per le anteprime: pulsanti in basso a destra (oppure ?sfondo=onde; TELO è il video da solo, senza vetro). La scena scelta va in data-scena nel canvas di index.html, poi questo file e la sua riga si tolgono. */
(function () {
  'use strict';
  var PROVE = [['eclisse', 'PALLINO'], ['onde', 'ONDE'], ['foto', 'FORME'], ['telo', 'TELO']], barra = document.createElement('div'), k = (new URLSearchParams(location.search).get('sfondo') || '').toLowerCase();
  barra.style.cssText = 'position:fixed;right:10px;bottom:' + (innerWidth <= 760 ? 52 : 10) + 'px;z-index:9999;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;max-width:calc(100vw - 20px);font:600 13px/1 ui-monospace,Consolas,monospace';
  var tela = document.querySelector('.carta .vetro'), carta = tela.parentNode, film = null, css = document.createElement('style');
  css.textContent = '@media (max-width:760px){.carta.solo-film::after{content:"";position:absolute;left:0;right:0;top:45%;height:14%;background:linear-gradient(#F5F4EF,rgba(245,244,239,0));will-change:transform}}'; document.head.appendChild(css);
  function solo(si) {   // il telo senza vetro
    if (si && !film) { film = document.createElement('video'); film.muted = film.loop = film.playsInline = true; film.poster = tela.dataset.video.replace('mp4', 'jpg'); film.src = tela.dataset.video; carta.appendChild(film); }
    tela.style.display = si ? 'none' : ''; carta.classList.toggle('solo-film', si); if (film) { film.style.display = si ? '' : 'none'; if (si && !matchMedia('(prefers-reduced-motion:reduce)').matches) film.play().catch(function () {}); else film.pause(); }
  }
  function metti(n) { solo(n === 'telo'); if (window.vetro) { window.vetro.gira(n !== 'telo'); if (n !== 'telo') window.vetro.scena(n); } [].forEach.call(barra.children, function (b) { var si = b.dataset.k === n; b.style.background = si ? '#39FF14' : 'rgba(16,15,9,.85)'; b.style.color = si ? '#100F09' : '#39FF14'; b.setAttribute('aria-pressed', si); }); }
  PROVE.forEach(function (p) { var b = document.createElement('button'); b.type = 'button'; b.dataset.k = p[0]; b.textContent = p[1]; b.style.cssText = 'border:1px solid #39FF14;border-radius:99px;padding:9px 13px;font:inherit;cursor:pointer'; b.onclick = function () { metti(p[0]); }; barra.appendChild(b); });
  document.body.appendChild(barra); metti(PROVE.some(function (p) { return p[0] === k; }) ? k : 'eclisse');
})();
