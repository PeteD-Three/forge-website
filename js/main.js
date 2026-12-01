// Mobile menu, photo carousel, counselor filter, in-page links that open accordions.
(function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  // Menu button (every screen size). On desktop it opens the full panel under the
  // header; on phones it opens the stacked list. Esc, a click outside, or choosing
  // a link closes it.
  if (toggle) {
    var setMenu = function (open) {
      header.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open);
    };
    toggle.addEventListener('click', function (e) {
      var open = !header.classList.contains('open');
      setMenu(open);
      // Only when opened from the keyboard (detail is 0): move focus into the panel.
      if (open && e.detail === 0 && window.matchMedia('(min-width: 1001px)').matches) {
        var first = header.querySelector('.mega a');
        if (first) first.focus({ preventScroll: true });
      }
    });
    document.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('click', function (e) {
      if (header.classList.contains('open') && !header.contains(e.target)) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('open')) { setMenu(false); toggle.focus(); }
    });
    header.addEventListener('focusout', function (e) {
      if (e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false);
    });
  }


  // Section bar (About, Get Involved): underline the section you're reading as you scroll.
  var subnav = document.querySelector('.subnav');
  if (subnav) {
    var links = Array.prototype.slice.call(subnav.querySelectorAll('a[href^="#"]'));
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var spyTicking = false;
    var spy = function () {
      spyTicking = false;
      var line = subnav.getBoundingClientRect().bottom + 80; // just below the sticky bars
      var current = -1;
      targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top <= line) current = i; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = targets.length - 1;
      links.forEach(function (a, i) {
        var on = i === current;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      // On narrow screens the bar scrolls sideways: keep the current link in view.
      var active = links[current], list = subnav.querySelector('ul');
      if (active && list.scrollWidth > list.clientWidth) {
        var left = active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2;
        list.scrollTo({ left: left, behavior: 'smooth' });
      }
    };
    window.addEventListener('scroll', function () {
      if (!spyTicking) { spyTicking = true; window.requestAnimationFrame(spy); }
    }, { passive: true });
    spy();
  }

  // Scroll reveal: headings, text and cards fade up as they come into view, once.
  // Items in a row of cards follow one another. Skipped for reduced motion.
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var GRIDS = '.grid-2, .grid-3, .grid-4, .price-grid, .people, .journey, .split, #bio-grid, .partner-logos, .stories-layout, .give-tiers';
    var items = [];
    var addGrid = function (grid) {
      Array.prototype.forEach.call(grid.children, function (el, i) { items.push([el, Math.min(i, 5) * 0.08]); });
    };
    document.querySelectorAll('section:not(.hero):not(.crisis-band) > .container').forEach(function (box) {
      if (box.matches(GRIDS)) { addGrid(box); return; }
      Array.prototype.forEach.call(box.children, function (el) {
        if (el.matches(GRIDS)) addGrid(el); else items.push([el, 0]);
      });
    });
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        seen.unobserve(el);
        el.classList.add('is-in');
        // Once it has arrived, drop the classes so hover effects run without delay.
        var wait = (parseFloat(el.style.getPropertyValue('--reveal-delay')) || 0) * 1000 + 700;
        setTimeout(function () { el.classList.remove('reveal', 'is-in'); el.style.removeProperty('--reveal-delay'); }, wait);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    items.forEach(function (pair) {
      var el = pair[0];
      if (el.hidden || el.matches('script, template')) return;
      el.classList.add('reveal');
      if (pair[1]) el.style.setProperty('--reveal-delay', pair[1] + 's');
      seen.observe(el);
    });
  }

  // Home hero tiles: spotlight each one in turn (about 2.5s each) until the visitor
  // hovers or tabs to a tile, then stop for good. Pauses while the hero is off screen
  // or the tab is hidden. Skipped for reduced motion.
  var tileBox = document.querySelector('.hero-paths');
  if (tileBox && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var tiles = tileBox.querySelectorAll('.hero-path');
    var spot = -1, spotTimer = null, stopped = false, heroOnScreen = true, ready = false;
    var clearSpot = function () { tiles.forEach(function (t) { t.classList.remove('is-spot'); }); };
    var step = function () {
      clearSpot();
      spot = (spot + 1) % tiles.length;
      tiles[spot].classList.add('is-spot');
    };
    var run = function () {
      if (!ready || stopped || spotTimer || document.hidden || !heroOnScreen) return;
      step();
      spotTimer = setInterval(step, 2500);
    };
    var pause = function () { clearInterval(spotTimer); spotTimer = null; clearSpot(); };
    var stop = function () { stopped = true; pause(); };
    tileBox.addEventListener('mouseenter', stop);
    tileBox.addEventListener('focusin', stop);
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); else run(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        heroOnScreen = entries[0].isIntersecting;
        if (heroOnScreen) run(); else pause();
      }).observe(tileBox);
    }
    setTimeout(function () { ready = true; run(); }, 1600); // after the hero has animated in
  }

  // YouTube videos: show the thumbnail until clicked, then swap in the player
  // (privacy-enhanced youtube-nocookie domain). Without JS the link opens YouTube.
  document.querySelectorAll('.video[data-yt]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      var id = link.getAttribute('data-yt');
      var box = document.createElement('div');
      box.className = link.className + ' is-playing';
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1';
      frame.title = (link.getAttribute('aria-label') || 'Video').replace('Play video: ', '');
      frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      frame.allowFullscreen = true;
      box.appendChild(frame);
      link.replaceWith(box);
      frame.focus();
    });
  });

  // Parallax: the hero photo moves at a quarter of the scroll speed, and photo bands
  // further down the page (.photo-band) drift gently as they pass. Off when the
  // visitor's device asks for reduced motion.
  var hero = document.querySelector('.hero');
  var bands = document.querySelectorAll('.photo-band');
  if ((hero || bands.length) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var ticking = false;
    var parallax = function () {
      ticking = false;
      var y = window.scrollY, vh = window.innerHeight;
      if (hero && y <= hero.offsetTop + hero.offsetHeight) {
        hero.style.setProperty('--parallax', (y * 0.25).toFixed(1) + 'px');
      }
      bands.forEach(function (band) {
        var r = band.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return; // off screen
        var fromCenter = r.top + r.height / 2 - vh / 2;
        band.style.setProperty('--parallax', (fromCenter * -0.15).toFixed(1) + 'px');
      });
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(parallax); }
    }, { passive: true });
    window.addEventListener('resize', parallax);
    parallax();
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
