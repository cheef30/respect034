(function () {
  // nav: solid after hero
  var nav = document.getElementById('nav');
  var fab = document.querySelector('.wa-fab');
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('is-solid', y > window.innerHeight * 0.75);
    var footTop = document.querySelector('.foot').getBoundingClientRect().top;
    fab.classList.toggle('is-on', y > window.innerHeight * 0.9 && footTop > window.innerHeight - 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // mobile menu
  var burger = document.querySelector('.nav__burger');
  var menu = document.getElementById('mmenu');
  burger.addEventListener('click', function () {
    var open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!open));
    burger.setAttribute('aria-label', open ? 'Otvori meni' : 'Zatvori meni');
    menu.hidden = open;
    nav.classList.toggle('is-solid', !open || window.scrollY > window.innerHeight * 0.75);
  });
  menu.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { burger.click(); }
  });

  // building floors
  var floors = Array.prototype.slice.call(document.querySelectorAll('.floor'));
  var img = document.getElementById('fp-img');
  var title = document.getElementById('fp-title');
  var text = document.getElementById('fp-text');
  function select(btn, focus) {
    floors.forEach(function (f) {
      var on = f === btn;
      f.setAttribute('aria-selected', String(on));
      f.tabIndex = on ? 0 : -1;
    });
    if (focus) btn.focus();
    var d = window.FLOORS[btn.dataset.floor];
    if (title.textContent === d.t) return;
    img.classList.add('is-swap');
    var next = new Image();
    next.onload = next.onerror = function () {
      img.src = d.i; img.alt = d.a;
      title.textContent = d.t; text.textContent = d.x;
      requestAnimationFrame(function () { img.classList.remove('is-swap'); });
    };
    next.src = d.i;
  }
  floors.forEach(function (f, i) {
    f.tabIndex = f.getAttribute('aria-selected') === 'true' ? 0 : -1;
    f.addEventListener('click', function () { select(f); });
    f.addEventListener('keydown', function (e) {
      var k = e.key, n = null;
      if (k === 'ArrowDown') n = floors[(i + 1) % floors.length];
      if (k === 'ArrowUp') n = floors[(i - 1 + floors.length) % floors.length];
      if (k === 'Home') n = floors[0];
      if (k === 'End') n = floors[floors.length - 1];
      if (n) { e.preventDefault(); select(n, true); }
    });
  });

  // lightbox
  var lb = document.getElementById('lb');
  var lbImg = document.getElementById('lb-img');
  document.querySelectorAll('.zoom').forEach(function (z) {
    z.addEventListener('click', function () {
      var src = z.querySelector('img');
      lbImg.src = z.dataset.full; lbImg.alt = src.alt;
      if (lb.showModal) lb.showModal(); else window.open(z.dataset.full, '_blank');
    });
  });
  document.getElementById('lb-close').addEventListener('click', function () { lb.close(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });

  // booking form -> WhatsApp
  var form = document.getElementById('form');
  var err = document.getElementById('ferr');
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var iso = function (d) { return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  form.od.min = iso(today);
  form.do.min = iso(new Date(today.getTime() + 864e5));
  form.od.addEventListener('change', function () {
    if (!form.od.value) return;
    var n = new Date(form.od.value); n.setDate(n.getDate() + 1);
    form.do.min = iso(n);
    if (!form.do.value || form.do.value <= form.od.value) form.do.value = iso(n);
  });
  var fmt = function (v) { var p = v.split('-'); return +p[2] + '.' + +p[1] + '.' + p[0] + '.'; };
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.textContent = '';
    if (!form.od.value || !form.do.value) { err.textContent = 'Izaberite datum dolaska i odlaska.'; return; }
    if (form.do.value <= form.od.value) { err.textContent = 'Datum odlaska mora biti posle datuma dolaska.'; return; }
    if (!form.ime.value.trim()) { err.textContent = 'Upišite ime, da znamo kome odgovaramo.'; form.ime.focus(); return; }
    var nights = Math.round((new Date(form.do.value) - new Date(form.od.value)) / 864e5);
    var msg = 'Dobar dan, zanima me smeštaj u Respect034.\n' +
      'Dolazak: ' + fmt(form.od.value) + '\n' +
      'Odlazak: ' + fmt(form.do.value) + ' (' + nights + (nights % 10 === 1 && nights % 100 !== 11 ? ' noć' : ' noći') + ')\n' +
      'Gosti: ' + form.odrasli.value + ' odraslih' + (form.deca.value !== '0' ? ', ' + form.deca.value + ' dece' : '') + '\n' +
      (form.pas.checked ? 'Dolazim sa ljubimcem.\n' : '') +
      'Ime: ' + form.ime.value.trim();
    window.open('https://wa.me/38162202020?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });

  document.getElementById('yr').textContent = new Date().getFullYear();
})();
