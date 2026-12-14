(function () {
  var name = location.pathname.split('/').pop().replace('.html', '');
  var post = function (msg) { try { parent.postMessage(Object.assign({ src: 'tedooo-proto', screen: name }, msg), '*'); } catch (e) {} };

  // Show clickable areas when someone taps a non-interactive spot (like Figma's hotspot hints).
  var t;
  function hint() {
    document.body.classList.add('hotspots');
    clearTimeout(t);
    t = setTimeout(function () { document.body.classList.remove('hotspots'); }, 700);
    post({ type: 'miss' });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || a.getAttribute('href') === '#') { e.preventDefault(); hint(); }
  });

  // 02 Product: the white header and the sticky "Start a group" bar appear once the deal block scrolls away (= frame 02a).
  if (name === 'Product') {
    var parts = document.querySelectorAll('.scroll-state'), scrolled = null;
    var onScroll = function () {
      var s = window.scrollY > 700;
      if (s === scrolled) return;
      scrolled = s;
      parts.forEach(function (p) { p.classList.toggle('on', s); });
      post({ type: 'state', state: s ? 'ProductSticky' : 'Product' });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 08 After leaving: the Undo ring counts down 5 s, then the snackbar goes away.
  if (name === 'LeftGroup') {
    var bar = document.querySelector('[role="status"]');
    var ring = bar.querySelectorAll('circle')[2];
    var num = bar.querySelector('a span span');
    var label = bar.querySelector('a > span');
    var total = 5, start = performance.now();
    bar.style.transition = 'opacity .3s, transform .3s';
    (function tick(now) {
      var left = Math.max(0, total - (now - start) / 1000);
      ring.setAttribute('stroke-dashoffset', (62.83 * (1 - left / total)).toFixed(2));
      num.textContent = Math.ceil(left);
      label.setAttribute('aria-label', Math.ceil(left) + ' seconds left to undo');
      if (left > 0) requestAnimationFrame(tick);
      else { bar.style.opacity = '0'; bar.style.transform = 'translateY(12px)'; bar.style.pointerEvents = 'none'; }
    })(start);
  }

  post({ type: 'load', title: document.title });
})();
