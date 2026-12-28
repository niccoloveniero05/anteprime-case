/* RIGHELLO DI PROVA (come VSLinear 0.1): una linea verde a metà schermo (20/12 Luca: lunga 1/5 dello schermo) con l'altezza nella pagina in px, così si dice
   «a 3.200 px». Solo per le anteprime; con ?etichette=0 non compare. */
(function () {
  if (/[?&]etichette=0/.test(location.search)) return;
  var r = document.createElement('div');
  r.id = 'righello'; r.setAttribute('aria-hidden', 'true');
  r.style.cssText = 'position:fixed;left:0;width:20vw;top:50%;height:0;border-top:1px solid rgba(57,255,20,.8);z-index:2147483646;pointer-events:none';
  r.innerHTML = '<span style="position:absolute;left:6px;top:3px;font:600 13px/1 ui-monospace,Menlo,Consolas,monospace;color:#39FF14;text-shadow:0 1px 2px rgba(0,0,0,.9);white-space:nowrap"></span>';
  var t = r.firstChild, f = 0;
  function m() { f = 0; t.textContent = Math.round(scrollY + innerHeight / 2) + ' px'; }
  function avvia() { document.documentElement.appendChild(r); m(); }
  addEventListener('scroll', function () { if (!f) { f = 1; requestAnimationFrame(m); } }, { passive: true });
  addEventListener('resize', m);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia); else avvia();
})();
