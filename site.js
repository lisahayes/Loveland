(function () {
  var root = document.documentElement;
  var tg = document.getElementById('navToggle');
  var dr = document.getElementById('mobDrawer');
  var ov = document.getElementById('mobOverlay');
  var cl = document.getElementById('mobClose');
  function setOpen(o) {
    root.classList.toggle('mob-open', o);
    root.style.overflow = o ? 'hidden' : '';
    if (tg) tg.setAttribute('aria-expanded', o ? 'true' : 'false');
    if (dr) dr.setAttribute('aria-hidden', o ? 'false' : 'true');
  }
  if (tg) tg.addEventListener('click', function () { setOpen(!root.classList.contains('mob-open')); });
  if (ov) ov.addEventListener('click', function () { setOpen(false); });
  if (cl) cl.addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 768) setOpen(false); });
  var qs = document.querySelectorAll('.faq-q');
  for (var i = 0; i < qs.length; i++) {
    qs[i].addEventListener('click', function () {
      var item = this.parentNode;
      var open = item.classList.toggle('open');
      this.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
})();
