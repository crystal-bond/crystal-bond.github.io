// Crystal BOND: entrances of the sections, navigation state, phone menu, the film and the field of points of the home page.

// Pictures and plots open large: a click, or Enter on the focused picture, shows the whole picture in a dialog.
// A link to a picture file does the same; without script it simply opens the file.
(function () {
  if (!('HTMLDialogElement' in window)) return;
  var PICS = '.tl-card img, .tpanel .media img, .dev-main .photo img, .figcard img';
  var FILE = /\.(?:webp|png|jpe?g)(?:\?.*)?$/i;
  var box, pic, cap, back;
  var caption = function (el) {
    var fig = el.closest('figure'), fc = fig && fig.querySelector('figcaption'), near = el.closest('.tl-card, .tpanel');
    if (fc) { var c = fc.cloneNode(true); [].forEach.call(c.querySelectorAll('a'), function (a) { a.remove(); }); return c.textContent.trim(); }
    var t = near && near.querySelector('.cap, h3, h2');
    return t ? t.textContent.trim() : '';
  };
  var open = function (src, alt, text, from) {
    if (!box) {
      box = document.createElement('dialog');
      box.className = 'lightbox';
      box.setAttribute('aria-label', 'Enlarged picture');
      box.innerHTML = '<figure><figcaption></figcaption></figure><button type="button" class="lb-close" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>';
      document.body.appendChild(box);
      // the picture element is made here and gets its address only when a picture is opened
      cap = box.querySelector('figcaption');
      pic = document.createElement('img');
      cap.parentNode.insertBefore(pic, cap);
      box.addEventListener('click', function (e) { if (e.target !== pic && !cap.contains(e.target)) box.close(); });
      box.addEventListener('close', function () { pic.removeAttribute('src'); if (back) back.focus(); });
    }
    back = from;
    pic.src = src;
    pic.alt = alt || '';
    cap.textContent = text || alt || '';
    box.showModal();
  };
  [].forEach.call(document.querySelectorAll(PICS), function (im) {
    if (im.closest('a')) return;
    var show = function () { open(im.currentSrc || im.src, im.alt, caption(im), im); };
    im.classList.add('zoom');
    im.tabIndex = 0;
    im.setAttribute('role', 'button');
    im.setAttribute('aria-label', 'Enlarge the picture' + (im.alt ? ': ' + im.alt : ''));
    im.addEventListener('click', show);
    im.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
  });
  [].forEach.call(document.querySelectorAll('main a[href]'), function (a) {
    if (!FILE.test(a.getAttribute('href'))) return;
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      e.preventDefault();
      var im = a.querySelector('img') || (a.closest('figure') && a.closest('figure').querySelector('img'));
      open(a.href, im ? im.alt : '', caption(a), a);
    });
  });
})();

// Views of a run (RowlandBench page): the figures become tabs, one large figure at a time. Without script they follow one another.
(function () {
  [].forEach.call(document.querySelectorAll('.views'), function (box) {
    var views = [].slice.call(box.querySelectorAll('.view'));
    if (views.length < 2) return;
    var list = document.createElement('div');
    list.className = 'view-tabs';
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-label', box.getAttribute('data-label') || 'Views');
    var show = function (n, byUser) {
      views.forEach(function (v, i) {
        v.hidden = i !== n;
        tabs[i].setAttribute('aria-selected', i === n ? 'true' : 'false');
        tabs[i].tabIndex = i === n ? 0 : -1;
      });
      if (byUser) box.classList.add('swapped');
    };
    var tabs = views.map(function (v, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.id = v.id + '-tab';
      b.textContent = v.getAttribute('data-tab');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', v.id);
      v.setAttribute('role', 'tabpanel');
      v.setAttribute('aria-labelledby', b.id);
      // the picture of a view starts loading as soon as its tab is pointed at
      var warm = function () { var im = v.querySelector('img'); if (im) im.loading = 'eager'; };
      b.addEventListener('pointerenter', warm);
      b.addEventListener('focus', warm);
      b.addEventListener('click', function () { show(i, true); });
      list.appendChild(b);
      return b;
    });
    list.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(document.activeElement), n = i;
      if (i < 0) return;
      if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') n = (i + tabs.length - 1) % tabs.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tabs.length - 1;
      else return;
      e.preventDefault();
      show(n, true);
      tabs[n].focus();
    });
    box.insertBefore(list, views[0]);
    show(0, false);
  });
})();

// Entrances: the parts of a section (heading, text, figures, cards) come in one after the other, once, as they reach the
// viewport. The parts are chosen here; until they are marked, base.css keeps the sections under the header unseen, so the
// finished page never flashes first. With reduced motion, or without IntersectionObserver, nothing is hidden.
(function () {
  var PARTS = ['.ticker li', '.sec-head > *', '.sec .just > *', '.factsheet', '.figcard', 'figure.photo', '.obj', '.news-list > li',
    '.consortium > li', '.logo-strip', '.contact-in > *', '.table-wrap', '.modes > *', '.view-tabs', '.wps > li', '.gantt', '.g-legend', '.dev-side', '.tpanel',
    '.tl-year', '.tl-item', '.glance > div', '.bars > li', '.pubs > li', '.coord', '.unit', '.supp > li'].join(',');
  try {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // a part inside another part comes in with it
    var parts = [].filter.call(document.querySelectorAll(PARTS), function (el) { return !el.parentElement.closest(PARTS); });
    var io = new IntersectionObserver(function (es) {
      var k = 0;
      es.forEach(function (e) {
        var el = e.target;
        // already scrolled past (a link to a section further down): shown at once
        if (!e.isIntersecting) { if (e.boundingClientRect.bottom <= 0) { io.unobserve(el); el.classList.remove('reveal'); } return; }
        io.unobserve(el);
        el.style.transitionDelay = Math.min(k++, 6) * 70 + 'ms';
        el.classList.add('in');
        el.addEventListener('transitionend', function done(ev) {
          if (ev.target !== el || ev.pseudoElement) return;
          el.removeEventListener('transitionend', done); el.style.transitionDelay = ''; el.classList.remove('reveal');
        });
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    parts.forEach(function (el) { el.classList.add('reveal'); });
    // watching starts once a frame has been drawn with the parts hidden: a part already in view when the page opens would
    // otherwise be shown at once, without its entrance (the timer is for a page opened in a background tab)
    var started = false;
    var start = function () { if (started) return; started = true; parts.forEach(function (el) { io.observe(el); }); };
    window.requestAnimationFrame(function () { window.requestAnimationFrame(start); });
    setTimeout(start, 1200);
  } finally { document.body.classList.add('rv-on'); }
})();

(function () {
  // "Skip to content" moves focus to the main content in place (on the 404 page a <base> would otherwise send it home)
  var skip = document.querySelector('.skip');
  var main = document.getElementById('main');
  if (skip && main) skip.addEventListener('click', function (e) {
    e.preventDefault(); main.setAttribute('tabindex', '-1'); main.focus(); main.scrollIntoView();
  });

  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('solid', window.scrollY > 24); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    var btn = nav.querySelector('.menu-btn');
    var icons = {
      open: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
      close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
    };
    var setMenu = function (open) {
      nav.classList.toggle('open', open);
      if (!btn) return;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
      btn.innerHTML = open ? icons.close : icons.open;
    };
    if (btn) btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    // Escape closes the phone menu and hands focus back to its button; choosing a link or tapping outside closes it too
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); if (btn) btn.focus(); }
    });
    // a tap on the icon replaces it (menu ↔ close), so a target no longer in the page counts as inside
    document.addEventListener('click', function (e) { if (nav.classList.contains('open') && e.target.isConnected && !nav.contains(e.target)) { e.preventDefault(); e.stopPropagation(); setMenu(false); } }, true);
    [].forEach.call(nav.querySelectorAll('.nav-links a'), function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    // while it is open, Tab cycles through the menu button and the links
    nav.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || !btn || !nav.classList.contains('open')) return;
      var f = [btn].concat([].slice.call(nav.querySelectorAll('.nav-links a[href]')));
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  // home: the film in the header plays muted, in a loop, while it is on screen; a button stops and starts it. With reduced
  // motion or data saving it stays on its first frame until asked; without scripts it is a still picture.
  var film = document.querySelector('.i-hero-photo video');
  if (film) {
    var wanted = !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !(navigator.connection && navigator.connection.saveData);
    var seen = true;
    var fbtn = document.createElement('button');
    fbtn.type = 'button'; fbtn.className = 'film-btn';
    var ficons = {
      pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3" stroke-linecap="square"/></svg>',
      play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>'
    };
    var fset = function () { fbtn.setAttribute('aria-label', wanted ? 'Pause the film' : 'Play the film'); fbtn.innerHTML = wanted ? ficons.pause : ficons.play; };
    var fsync = function () {
      if (wanted && seen && !document.hidden) { var p = film.play(); if (p && p.catch) p.catch(function () {}); }
      else film.pause();
    };
    fbtn.addEventListener('click', function () { wanted = !wanted; fset(); fsync(); });
    film.parentNode.appendChild(fbtn); fset();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; fsync(); }).observe(film);
    document.addEventListener('visibilitychange', fsync);
    fsync();
  }
})();

// Home: a light field of slowly drifting points joined by thin lines, behind the title in the black band. The canvas is
// made here, so the page is unchanged without scripts; with reduced motion it is one still frame; it stops while the
// header is off screen or the tab is hidden.
(function () {
  var hero = document.querySelector('.i-hero');
  if (!hero || !window.requestAnimationFrame) return;
  var cv = document.createElement('canvas'), ctx = cv.getContext && cv.getContext('2d');
  if (!ctx) return;
  cv.className = 'dust'; cv.setAttribute('aria-hidden', 'true'); hero.insertBefore(cv, hero.firstChild);
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, pts = [], LINK = 130, raf = 0, last = 0, seen = true;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    for (var i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) {
      var dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = Math.sqrt(dx * dx + dy * dy);
      if (d >= LINK) continue;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.24 * (1 - d / LINK)).toFixed(3) + ')';
      ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
    }
    pts.forEach(function (p) {
      ctx.fillStyle = p.red ? 'rgba(200,16,46,.9)' : 'rgba(255,255,255,.36)';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
    });
  }
  function size() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!r.width || !r.height) return;
    W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.max(14, Math.min(56, Math.round(W * H / 13000)));
    while (pts.length < n) {
      var a = Math.random() * 6.2832, v = 5 + 7 * Math.random(), k = pts.length;
      pts.push({ x: Math.random() * W, y: Math.random() * H, vx: v * Math.cos(a), vy: v * Math.sin(a), r: 1.1 + 0.8 * Math.random(), red: k % 12 === 5 });
    }
    pts.length = n;
    pts.forEach(function (p) { p.x = Math.min(p.x, W); p.y = Math.min(p.y, H); });
    draw();
  }
  function step(t) {
    var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    pts.forEach(function (p) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < 0 || p.x > W) { p.vx = -p.vx; p.x = Math.max(0, Math.min(W, p.x)); }
      if (p.y < 0 || p.y > H) { p.vy = -p.vy; p.y = Math.max(0, Math.min(H, p.y)); }
    });
    draw();
    raf = requestAnimationFrame(step);
  }
  function run() {
    cancelAnimationFrame(raf); raf = 0;
    if (!still && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(step); }
  }
  size();
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(cv); else window.addEventListener('resize', size);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; run(); }).observe(hero);
  document.addEventListener('visibilitychange', run);
  run();
})();

// Anonymous visit statistics, no cookies: beacons to the site's own counter (address in <html data-counter>, set by
// src/build.js). One per page load, one per click on a contact link, one when the page is left (active seconds, deepest
// scroll). Sent only from the published site and its copy on the INFN GitLab; the statistics are read in stats.html.
(function () {
  var base = document.documentElement.getAttribute('data-counter');
  if (!base || ['crystal-bond.github.io', 'crystal-bond.infn.it', 'crystal-bond.baltig-pages.infn.it', 'bond.baltig-pages.infn.it'].indexOf(location.hostname) < 0 || navigator.webdriver) return;
  // the owner's browser is left out: the flag is set by the statistics page once the key has been accepted
  try { if (localStorage.getItem('bond-no-count') === '1') return; } catch (e) {}
  var send = function (data) {
    var payload = JSON.stringify(data);
    try { if (navigator.sendBeacon && navigator.sendBeacon(base + '/hit', payload)) return; } catch (e) {}
    try { fetch(base + '/hit', { method: 'POST', body: payload, keepalive: true, credentials: 'omit' }).catch(function () {}); } catch (e) {}
  };
  if (/stats\.html$/.test(location.pathname)) return;
  send({ t: 'view', p: location.pathname, r: document.referrer || '' });
  [].forEach.call(document.querySelectorAll('a[href^="mailto:"]'), function (a) {
    a.addEventListener('click', function () { send({ t: 'event', e: /RowlandBench/.test(a.getAttribute('href')) ? 'ask_rowlandbench' : 'mail_contact' }); });
  });
  var since = document.visibilityState === 'visible' ? Date.now() : 0, activeMs = 0, depth = 0, sent = false;
  var measure = function () { var d = document.documentElement, h = d.scrollHeight - innerHeight; depth = Math.max(depth, h > 0 ? Math.round(100 * scrollY / h) : 100); };
  addEventListener('scroll', measure, { passive: true }); measure();
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') { since = Date.now(); return; }
    if (since) { activeMs += Date.now() - since; since = 0; }
    if (!sent) { sent = true; send({ t: 'engagement', s: Math.round(activeMs / 1000), d: Math.min(100, depth) }); }
  });
})();
