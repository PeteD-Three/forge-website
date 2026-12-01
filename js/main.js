// Mobile menu, photo carousel, counselor filter, in-page links that open accordions.
(function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
    document.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', function () { header.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); });
    });
  }

  // "More" dropdown: click or Enter/Space to open, Esc or a click elsewhere to close.
  var more = document.querySelector('.more');
  if (more) {
    var moreBtn = more.querySelector('.more-toggle');
    var setMore = function (open) { more.classList.toggle('open', open); moreBtn.setAttribute('aria-expanded', open); };
    moreBtn.addEventListener('click', function () { setMore(!more.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (!more.contains(e.target)) setMore(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && more.classList.contains('open')) { setMore(false); moreBtn.focus(); }
    });
    more.addEventListener('focusout', function (e) { if (!more.contains(e.relatedTarget)) setMore(false); });
  }

  // "How can we help you?" page: the message form and the intake form open when chosen.
  // Without JavaScript both simply stay on the page.
  var panels = document.querySelectorAll('[data-panel]');
  if (panels.length) {
    var show = function (id, scroll) {
      panels.forEach(function (p) { p.hidden = p.id !== id; });
      var target = document.getElementById(id || 'help');
      if (scroll && target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      var h = id && target && target.querySelector('h2');
      if (h) h.focus({ preventScroll: true });
    };
    var fromHash = function (scroll) {
      var id = location.hash.slice(1);
      show(id === 'message' || id === 'request' ? id : '', scroll || !!id);
    };
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-choice]');
      if (!a) return;
      e.preventDefault();
      var id = a.getAttribute('data-choice');
      history.replaceState(null, '', id ? '#' + id : '#help');
      show(id, true);
    });
    window.addEventListener('hashchange', function () { fromHash(true); });
    fromHash(false);
    if (location.hash === '#message' || location.hash === '#request') setTimeout(function () { fromHash(true); }, 0);
  }

  // Groups page finder: pick a place and a kind of group, then see where to go next.
  var finder = document.querySelector('[data-finder]');
  if (finder) {
    var result = finder.querySelector('[data-result]');
    var pick = function (name) { var c = finder.querySelector('input[name="' + name + '"]:checked'); return c ? c.value : ''; };
    finder.addEventListener('change', function () {
      var loc = pick('finder_location'), type = pick('finder_type');
      if (!loc || !type) { result.hidden = true; return; }
      var rally = /^Rally/.test(type);
      var label = type.replace(/ \(.*\)/, '');
      var where = loc === 'Online' ? 'online' : 'in ' + loc;
      finder.querySelector('[data-result-title]').textContent = label + ', ' + where;
      finder.querySelector('[data-result-text]').textContent = rally
        ? 'Rally Point groups are veteran-led and appear on Church Center when one is meeting near you. If none is listed ' + where + ' right now, send us a request and we’ll help get one started.'
        : 'Browse our ' + label.toLowerCase() + ' on Church Center. If you don’t see one ' + where + ', ask us and we’ll help you find your next step.';
      finder.querySelector('[data-result-browse]').textContent = rally ? 'Browse Rally Point groups' : 'Browse groups on Church Center';
      result.hidden = false;
    });
  }

  document.querySelectorAll('.carousel').forEach(function (c) {
    var track = c.querySelector('.track');
    c.querySelector('.prev').addEventListener('click', function () { track.scrollBy({ left: -420, behavior: 'smooth' }); });
    c.querySelector('.next').addEventListener('click', function () { track.scrollBy({ left: 420, behavior: 'smooth' }); });
  });

  // Counselor filter by location
  var buttons = document.querySelectorAll('.filter button[data-filter]');
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      buttons.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      document.querySelectorAll('#bio-grid .bio').forEach(function (card) {
        card.hidden = !(f === 'all' || card.getAttribute('data-loc') === f);
      });
    });
  });

  // A link like about.html#beliefs opens the accordion it points into.
  function openTarget() {
    var el = location.hash && document.querySelector(location.hash);
    if (!el) return;
    var d = el.querySelector('details'); if (d) d.open = true;
  }
  openTarget();
  window.addEventListener('hashchange', openTarget);
})();
