(function () {
  var top = document.getElementById('top');
  var menu = document.getElementById('mmenu');
  var mbtn = document.querySelector('.top__menu');
  function onScroll() { top.classList.toggle('is-solid', window.scrollY > window.innerHeight * 0.8 || !menu.hidden); }
  window.addEventListener('scroll', onScroll, { passive: true });
  mbtn.addEventListener('click', function () {
    var open = mbtn.getAttribute('aria-expanded') === 'true';
    mbtn.setAttribute('aria-expanded', String(!open));
    mbtn.textContent = open ? 'Meni' : 'Zatvori';
    menu.hidden = open;
    onScroll();
  });
  menu.addEventListener('click', function (e) { if (e.target.tagName === 'A' && mbtn.getAttribute('aria-expanded') === 'true') mbtn.click(); });
  onScroll();

  // floors
  var floors = Array.prototype.slice.call(document.querySelectorAll('.fl'));
  var img = document.getElementById('fp-img'), title = document.getElementById('fp-title'), text = document.getElementById('fp-text');
  function select(btn, focus) {
    floors.forEach(function (f) { var on = f === btn; f.setAttribute('aria-selected', String(on)); f.tabIndex = on ? 0 : -1; });
    if (focus) btn.focus();
    var d = window.FLOORS[btn.dataset.floor];
    if (title.textContent === d.t) return;
    img.classList.add('is-swap');
    var n = new Image();
    n.onload = n.onerror = function () { img.src = d.i; img.alt = d.a; title.textContent = d.t; text.textContent = d.x; requestAnimationFrame(function () { img.classList.remove('is-swap'); }); };
    n.src = d.i;
  }
  floors.forEach(function (f, i) {
    f.tabIndex = f.getAttribute('aria-selected') === 'true' ? 0 : -1;
    f.addEventListener('click', function () { select(f); });
    f.addEventListener('keydown', function (e) {
      var m = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (m) { e.preventDefault(); select(floors[(i + m + floors.length) % floors.length], true); }
    });
  });

  // mosaic "32°" in pool tiles
  var G = {
    '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
    '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
    'o': ['111', '101', '111', '000', '000', '000', '000']
  };
  var glyphs = ['3', '2', 'o'], rows = 9, cols = 1, map = [];
  glyphs.forEach(function (g) { cols += G[g][0].length + 1; });
  for (var r = 0; r < rows; r++) { var row = []; for (var c = 0; c < cols; c++) row.push(0); map.push(row); }
  var x = 1;
  glyphs.forEach(function (g) {
    G[g].forEach(function (line, ry) { for (var cx = 0; cx < line.length; cx++) if (line[cx] === '1') map[ry + 1][x + cx] = 1; });
    x += G[g][0].length + 1;
  });
  var shades = ['#5FB6D3', '#7CC6DE', '#4FA9C9', '#93D3E6', '#3B97BA', '#A9DDEB'];
  var mo = document.getElementById('mosaic');
  mo.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)';
  var seed = 7; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  var frag = document.createDocumentFragment(), k = 0;
  map.forEach(function (row) {
    row.forEach(function (on) {
      var t = document.createElement('i');
      if (on) {
        t.className = 'on';
        t.style.background = shades[Math.floor(rnd() * shades.length)];
        t.style.setProperty('--d', (k++ * 18) + 'ms');
      } else if (rnd() < 0.08) {
        t.style.background = 'rgba(79,169,201,.14)';
      }
      frag.appendChild(t);
    });
  });
  mo.appendChild(frag);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { mo.classList.add('is-in'); io.disconnect(); } }); }, { threshold: 0.35 });
    io.observe(mo);
  } else mo.classList.add('is-in');

  // strip arrows
  var strip = document.querySelector('.strip');
  document.querySelectorAll('.sbtn').forEach(function (b) {
    b.addEventListener('click', function () { strip.scrollBy({ left: +b.dataset.dir * strip.clientWidth * 0.6, behavior: 'smooth' }); });
  });

  // lightbox
  var lb = document.getElementById('lb'), lbImg = document.getElementById('lb-img');
  document.querySelectorAll('.zoom').forEach(function (z) {
    z.addEventListener('click', function () {
      lbImg.src = z.dataset.full; lbImg.alt = z.querySelector('img').alt;
      if (lb.showModal) lb.showModal(); else window.open(z.dataset.full, '_blank');
    });
  });
  document.getElementById('lb-close').addEventListener('click', function () { lb.close(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });

  // sentence form -> WhatsApp
  var form = document.getElementById('form'), err = document.getElementById('ferr');
  var iso = function (d) { return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  var today = new Date(); today.setHours(0, 0, 0, 0);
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
    e.preventDefault(); err.textContent = '';
    if (!form.od.value || !form.do.value) { err.textContent = 'Izaberite datum dolaska i odlaska.'; (form.od.value ? form.do : form.od).focus(); return; }
    if (form.do.value <= form.od.value) { err.textContent = 'Datum odlaska mora biti posle datuma dolaska.'; form.do.focus(); return; }
    if (!form.ime.value.trim()) { err.textContent = 'Upišite ime, da znamo kome odgovaramo.'; form.ime.focus(); return; }
    var nights = Math.round((new Date(form.do.value) - new Date(form.od.value)) / 864e5);
    var msg = 'Dobar dan, zanima me smeštaj u Respect034.\n' +
      'Dolazak: ' + fmt(form.od.value) + '\nOdlazak: ' + fmt(form.do.value) + ' (' + nights + (nights % 10 === 1 && nights % 100 !== 11 ? ' noć' : ' noći') + ')\n' +
      'Gosti: ' + form.odrasli.value + ' odraslih' + (form.deca.value !== '0' ? ', ' + form.deca.value + ' dece' : '') + '\n' +
      (form.pas.checked ? 'Dolazimo i sa ljubimcem.\n' : '') + 'Ime: ' + form.ime.value.trim();
    window.open('https://wa.me/38162202020?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });

  document.getElementById('yr').textContent = new Date().getFullYear();
})();
