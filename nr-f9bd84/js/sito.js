(function () {
  var d = document, b = d.querySelector('.apri'), m = d.getElementById('menu');
  function chiudi() { m.classList.remove('on'); b.setAttribute('aria-expanded', 'false'); b.textContent = 'Menu'; d.body.style.overflow = ''; }
  b.addEventListener('click', function () {
    if (m.classList.contains('on')) return chiudi();
    m.classList.add('on'); b.setAttribute('aria-expanded', 'true'); b.textContent = 'Chiudi'; d.body.style.overflow = 'hidden';
  });
  m.addEventListener('click', function (e) { if (e.target.closest('a')) chiudi(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('on')) { chiudi(); b.focus(); } });
  matchMedia('(min-width:860px)').addEventListener('change', chiudi);
  d.getElementById('anno').textContent = new Date().getFullYear();

  // la barra parte dalla prima lettera quando il titolo entra nello schermo
  var t = d.querySelectorAll('.barra');
  if (!('IntersectionObserver' in window)) { t.forEach(function (x) { x.classList.add('su'); }); }
  else {
    var o = new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('su'); o.unobserve(x.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
    t.forEach(function (x) { o.observe(x); });
  }
  // un video alla volta
  var v = [].slice.call(d.querySelectorAll('video'));
  v.forEach(function (x) { x.addEventListener('play', function () { v.forEach(function (y) { if (y !== x) y.pause(); }); }); });
})();
