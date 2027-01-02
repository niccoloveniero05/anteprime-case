/* Il menu del telefono (L, 02/01): in alto a destra la parola «Menu», che apre una pagina piena con le voci grandi. Da 901 px in su non c'è: si vedono le voci in riga.
   Va caricato prima di sezioni.js, che copia la testata in ogni sezione (così si copia anche il pulsante). Le voci sono quelle della testata: toccarne una equivale a cliccare l'originale. */
(function () {
  'use strict';
  var D = document, testate = [].slice.call(D.querySelectorAll('.testa')), voci = testate[0] && [].slice.call(testate[0].querySelectorAll('.sezioni a')); if (!voci || !window.HTMLDialogElement) return;
  testate.forEach(function (t) { var b = D.createElement('button'); b.type = 'button'; b.className = 'apri-menu'; b.textContent = 'Menu'; b.setAttribute('aria-haspopup', 'dialog'); t.appendChild(b); });
  D.body.classList.add('col-menu');
  var foglio = D.createElement('dialog'), chiudi = D.createElement('button'), lista = D.createElement('ul'), logo = D.createElement('span'); foglio.className = 'menu-tel'; foglio.setAttribute('aria-label', 'Menu');
  logo.className = 'logo'; logo.setAttribute('aria-hidden', 'true'); logo.innerHTML = testate[0].querySelector('.marchio').innerHTML; chiudi.type = 'button'; chiudi.className = 'chiudi-menu'; chiudi.textContent = 'Chiudi';
  var copie = voci.map(function (v, i) { var li = D.createElement('li'), a = D.createElement('a'); a.href = v.getAttribute('href'); a.textContent = v.textContent; li.style.setProperty('--i', i); li.appendChild(a); lista.appendChild(li);
    a.addEventListener('click', function (e) { e.preventDefault(); via(true); v.click(); }); return a; });
  foglio.appendChild(logo); foglio.appendChild(chiudi); foglio.appendChild(lista); D.body.appendChild(foglio);
  function apri() { copie.forEach(function (a, i) { if (voci[i].hasAttribute('aria-current')) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); foglio.showModal(); foglio.offsetWidth; foglio.classList.add('su'); }
  function via(subito) { foglio.classList.remove('su'); if (subito || matchMedia('(prefers-reduced-motion:reduce)').matches) { foglio.close(); return; } setTimeout(function () { if (!foglio.classList.contains('su')) foglio.close(); }, 420); }
  D.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.apri-menu')) apri(); });
  chiudi.addEventListener('click', function () { via(); }); foglio.addEventListener('cancel', function (e) { e.preventDefault(); via(); });
  matchMedia('(min-width:901px)').addEventListener('change', function (m) { if (m.matches && foglio.open) via(true); });
})();
