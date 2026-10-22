// Header border on scroll, mobile nav, work filters.
(function () {
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  var toggle = document.querySelector('.nav-toggle');
  if (toggle && header) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    header.querySelectorAll('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () {
        header.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Work filters
  var chips = document.querySelectorAll('.chip[data-filter]');
  var cards = document.querySelectorAll('.work-grid .card');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
      cards.forEach(function (card) {
        var tags = (card.dataset.tags || '').split(' ');
        card.hidden = !(f === 'all' || tags.indexOf(f) !== -1);
      });
    });
  });

  // Drag-to-rotate image turntables (pre-rendered CAD views; no model file is published)
  document.querySelectorAll('.turntable').forEach(function (el) {
    var n = Number(el.dataset.frames), base = el.dataset.base, img = el.querySelector('img');
    var frames = [], i = 0, startX = 0, startI = 0, dragging = false;
    var src = function (k) { return base + (k < 10 ? '0' : '') + k + '.jpg'; };
    var load = function () {
      if (frames.length) return;
      for (var k = 0; k < n; k++) { var im = new Image(); im.src = src(k); frames.push(im); }
    };
    var show = function (k) { i = ((k % n) + n) % n; img.src = src(i); };
    el.addEventListener('pointerenter', load);
    el.addEventListener('focus', load);
    el.addEventListener('pointerdown', function (e) {
      load(); dragging = true; startX = e.clientX; startI = i;
      el.setPointerCapture(e.pointerId); el.classList.add('is-dragging');
    });
    el.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      // One full turn across the viewer's width; frames step the front of the part leftward, so drag right = previous frame
      show(startI - Math.round((e.clientX - startX) / (el.clientWidth / (n * Number(el.dataset.repeat || 1)))));
    });
    var stop = function () { dragging = false; el.classList.remove('is-dragging'); };
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointercancel', stop);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); load(); show(i + (e.key === 'ArrowRight' ? -1 : 1)); }
    });
  });
})();
