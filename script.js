(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  // Footer year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Remember the language a visitor picks (English is the default site).
  try {
    document.querySelectorAll('.langs a').forEach(function (a) {
      a.addEventListener('click', function () { localStorage.setItem('tamenso-lang', a.getAttribute('hreflang')); });
    });
  } catch (e) {}

  // Suggest the visitor's own language (never redirects). Hidden once they pick a language or close it.
  (function () {
    var page = (root.getAttribute('lang') || 'en').slice(0, 2);
    var T = {
      it: { q: 'Leggi in italiano?', yes: 'Sì', close: 'Chiudi', href: '/it/' },
      fr: { q: 'Lire en français ?', yes: 'Oui', close: 'Fermer', href: '/fr/' },
      en: { q: 'Read in English?', yes: 'Yes', close: 'Close', href: '/' }
    };
    var chosen = null;
    try { chosen = localStorage.getItem('tamenso-lang') || sessionStorage.getItem('tamenso-lang-dismissed'); } catch (e) {}
    if (chosen) return;
    var prefs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'])
      .map(function (l) { return String(l).slice(0, 2).toLowerCase(); });
    var want = null;
    for (var i = 0; i < prefs.length; i++) { if (T[prefs[i]]) { want = prefs[i]; break; } }
    if (!want || want === page) return;
    var t = T[want];
    var bar = document.createElement('div');
    bar.className = 'lang-hint';
    bar.setAttribute('lang', want);
    bar.innerHTML = '<span>' + t.q + '</span> <a href="' + t.href + '" hreflang="' + want + '">' + t.yes + ' →</a>' +
      '<button type="button" aria-label="' + t.close + '">×</button>';
    document.body.appendChild(bar);
    root.classList.add('has-lang-hint');
    bar.querySelector('a').addEventListener('click', function () { try { localStorage.setItem('tamenso-lang', want); } catch (e) {} });
    bar.querySelector('button').addEventListener('click', function () {
      bar.remove(); root.classList.remove('has-lang-hint');
      try { sessionStorage.setItem('tamenso-lang-dismissed', '1'); } catch (e) {}
    });
  })();

  // Academy: "coming soon" panel in the menu
  var soonBtn = document.querySelector('.nav-soon');
  var pop = document.getElementById('academy-pop');
  if (soonBtn && pop) {
    var setPop = function (open) { pop.hidden = !open; soonBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    soonBtn.addEventListener('click', function (e) { e.stopPropagation(); setPop(pop.hidden); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.soon-wrap')) setPop(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { setPop(false); soonBtn.focus(); } });
  }

  // Header: light text over the dark hero, stone bar once past it
  var bar = document.querySelector('.site-nav');
  var hero = document.getElementById('hero');
  function onScroll() {
    if (!bar) return;
    var y = window.scrollY;
    bar.classList.toggle('scrolled', y > 8);
    if (hero) bar.classList.toggle('on-dark', y < hero.offsetHeight - 70);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Hero text fades out before it reaches the header, so the two never overlap
  var heroText = document.querySelector('.hero-text');
  if (heroText && hero) {
    var fadeQueued = false;
    var fade = function () {
      fadeQueued = false;
      var y = window.scrollY;
      if (y > hero.offsetHeight) return;
      var top = heroText.offsetTop - 90;
      var o = top > 0 ? Math.max(0, 1 - y / top) : 1;
      heroText.style.opacity = o.toFixed(3);
    };
    window.addEventListener('scroll', function () { if (!fadeQueued) { fadeQueued = true; requestAnimationFrame(fade); } }, { passive: true });
    fade();
  }


  // Mobile menu
  var menuBtn = document.querySelector('.menu-btn');
  var navLinks = document.getElementById('nav-links');
  if (menuBtn && navLinks) {
    var setMenu = function (open) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      navLinks.classList.toggle('open', open);
      if (bar) bar.classList.toggle('menu-open', open);
      document.body.style.overflow = open && window.innerWidth <= 860 ? 'hidden' : '';
    };
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
    navLinks.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.site-nav')) setMenu(false); });
  }

  // Threshold intro: the light follows the pointer; click, tap or any key opens the door
  if (root.classList.contains('intro')) {
    var th = document.querySelector('.threshold');
    var opened = false;
    var openDoor = function () {
      if (opened) return; opened = true;
      root.classList.add('th-open');
      setTimeout(function () { root.classList.add('intro-done'); }, 1700);
    };
    if (th) {
      if (finePointer) th.addEventListener('pointermove', function (e) {
        if (!e.clientX && !e.clientY) return;
        th.style.setProperty('--lx', e.clientX + 'px');
        th.style.setProperty('--ly', e.clientY + 'px');
      });
      th.addEventListener('click', openDoor);
    }
    document.addEventListener('keydown', openDoor, { once: true });
    window.addEventListener('wheel', openDoor, { once: true, passive: true });
    setTimeout(openDoor, 3000); // opens on its own if nobody does
  }

  // The three big doors in Contact: go to the doors and light the one chosen
  document.querySelectorAll('[data-call]').forEach(function (a) {
    a.addEventListener('click', function () {
      var d = document.querySelector('.pdoor[data-door="' + a.getAttribute('data-call') + '"]');
      if (!d) return;
      d.classList.add('called');
      setTimeout(function () { d.classList.remove('called'); }, 2400);
    });
  });

  // Links to the form put the cursor in the first question
  document.querySelectorAll('a[href="#brief"]').forEach(function (a) {
    a.addEventListener('click', function () {
      setTimeout(function () { var f = document.getElementById('f-name'); if (f) f.focus({ preventScroll: true }); }, 650);
    });
  });
  var bf = document.getElementById('brief');
  if (bf) bf.addEventListener('input', function () { var er = bf.querySelector('.form-error'); if (er) er.hidden = true; });

  // Floating "Find your path" on phones: after the hero, hidden near the doors, form and contact
  var floatCta = document.querySelector('.float-cta');
  if (floatCta && 'IntersectionObserver' in window) {
    floatCta.hidden = false;
    var seen = {};
    var watch = ['hero', 'offer', 'contact'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var fo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
      floatCta.classList.toggle('show', !seen.hero && !seen.offer && !seen.contact);
    }, { threshold: 0 });
    watch.forEach(function (el) { fo.observe(el); });
  }


  // Lesson player: short slide lessons that play like a video
  var player = document.getElementById('player');
  var dataEl = document.getElementById('lessons-data');
  if (player && dataEl) {
    var lessons = [];
    try { lessons = JSON.parse(dataEl.textContent); } catch (e) {}
    var stage = player.querySelector('.pl-stage'), bars = player.querySelector('.pl-bars');
    var titleEl = document.getElementById('pl-title'), countEl = player.querySelector('.pl-count');
    var toggle = player.querySelector('.pl-toggle');
    var L = null, idx = 0, elapsed = 0, dur = 0, paused = false, last = 0, raf = 0, opener = null;
    var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var words = function (sl) { return [sl.h, sl.p, sl.ex, sl.before, sl.after, sl.prompt].concat(sl.items || []).join(' ').split(/\s+/).length; };
    var A = function (k) { return player.getAttribute('data-' + k); };

    function render() {
      var sl = L.slides[idx], h = '';
      var kicker = A('lesson') + ' ' + L.n;
      h += '<div class="slide' + (sl.t === 'title' ? ' is-title' : '') + '">';
      h += '<p class="k">' + esc(kicker) + ' · ' + (idx + 1) + '/' + L.slides.length + '</p>';
      h += '<h3>' + esc(sl.h) + '</h3>';
      if (sl.p) h += '<p>' + esc(sl.p) + '</p>';
      if (sl.items) h += '<ul>' + sl.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>';
      if (sl.ex) h += '<div class="box box-ex"><small>' + esc(A('example')) + '</small>' + esc(sl.ex) + '</div>';
      if (sl.t === 'compare') h += '<div class="cmp"><div class="box box-before"><small>' + esc(A('before')) + '</small><s>' + esc(sl.before) + '</s></div><div class="box box-after"><small>' + esc(A('after')) + '</small>' + esc(sl.after) + '</div></div>';
      if (sl.prompt) h += '<div class="box prompt-box">' + esc(sl.prompt) + '<button type="button" class="copy-btn">' + esc(A('copy')) + '</button></div>';
      if (sl.t === 'end') {
        var nx = lessons[lessons.indexOf(L) + 1];
        if (nx) h += '<button type="button" class="btn btn-glow next-lesson" data-go="' + nx.id + '">' + esc(A('next')) + ' · ' + esc(nx.title) + ' →</button>';
      }
      h += '</div>';
      stage.innerHTML = h;
      stage.scrollTop = 0;
      countEl.textContent = (idx + 1) + ' / ' + L.slides.length;
      Array.prototype.forEach.call(bars.children, function (b, i) {
        b.classList.toggle('done', i < idx);
        b.firstChild.style.width = i < idx ? '100%' : '0';
      });
      elapsed = 0;
      dur = Math.max(7000, Math.min(26000, 3500 + words(sl) * 330)) + (sl.prompt ? 6000 : 0);
      var cp = stage.querySelector('.copy-btn');
      if (cp) cp.addEventListener('click', function () {
        setPaused(true);
        try { navigator.clipboard.writeText(sl.prompt).then(function () { cp.textContent = A('copied'); }); } catch (e) {}
      });
      var go = stage.querySelector('.next-lesson');
      if (go) go.addEventListener('click', function () { open(go.getAttribute('data-go')); });
    }
    function tick(t) {
      if (!last) last = t;
      var dt = t - last; last = t;
      if (!paused && L) {
        elapsed += dt;
        var bar = bars.children[idx];
        if (bar) bar.firstChild.style.width = Math.min(100, elapsed / dur * 100) + '%';
        if (elapsed >= dur) {
          if (idx < L.slides.length - 1) { idx++; render(); } else { setPaused(true); }
        }
      }
      raf = requestAnimationFrame(tick);
    }
    function setPaused(p) {
      paused = p;
      toggle.classList.toggle('paused', p);
      toggle.setAttribute('aria-label', p ? toggle.getAttribute('data-play') : toggle.getAttribute('data-pause'));
    }
    function open(id) {
      L = lessons.filter(function (x) { return x.id === id; })[0];
      if (!L) return;
      idx = 0;
      titleEl.textContent = A('lesson') + ' ' + L.n + ' · ' + L.title;
      bars.innerHTML = L.slides.map(function () { return '<span><i></i></span>'; }).join('');
      player.hidden = false;
      document.body.classList.add('pl-open');
      player.classList.toggle('is-video', !!L.video);
      if (L.video) {
        cancelAnimationFrame(raf);
        stage.innerHTML = '<video class="pl-video" controls autoplay playsinline preload="metadata" poster="' + esc(L.poster || '') + '" src="' + esc(L.video) + '"></video>';
        countEl.textContent = '';
        player.querySelector('.pl-close').focus();
        return;
      }
      setPaused(reduce);
      render();
      last = 0;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
      player.querySelector('.pl-close').focus();
    }
    function close() {
      var vid = stage.querySelector('video'); if (vid) vid.pause();
      stage.innerHTML = '';
      player.hidden = true; L = null;
      document.body.classList.remove('pl-open');
      cancelAnimationFrame(raf);
      if (opener) opener.focus();
    }
    function step(d) {
      if (!L) return;
      var n = idx + d;
      if (n < 0 || n >= L.slides.length) return;
      idx = n; render();
    }
    document.querySelectorAll('[data-lesson]').forEach(function (b) {
      if (b === player) return;
      b.addEventListener('click', function () { opener = b; open(b.getAttribute('data-lesson')); });
    });
    player.querySelector('.pl-close').addEventListener('click', close);
    player.querySelector('.pl-prev').addEventListener('click', function () { step(-1); });
    player.querySelector('.pl-next').addEventListener('click', function () { step(1); });
    toggle.addEventListener('click', function () {
      if (paused && L && idx === L.slides.length - 1 && elapsed >= dur) { idx = 0; render(); }
      setPaused(!paused);
    });
    player.addEventListener('click', function (e) { if (e.target === player) close(); });
    document.addEventListener('keydown', function (e) {
      if (player.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); setPaused(!paused); }
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden && L) setPaused(true); });
  }

  // Corridor: steer with the mouse (or the phone's tilt)
  var scene = document.querySelector('.scene');
  if (scene && !reduce) {
    var setView = function (nx, ny) { // -1..1
      window.__view = { nx: nx, ny: ny };
      scene.style.setProperty('--ry', (nx * 14).toFixed(2) + 'deg');
      scene.style.setProperty('--rx', (-ny * 8).toFixed(2) + 'deg');
    };
    if (finePointer) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        setView((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1);
      });
      hero.addEventListener('pointerleave', function () { setView(0, 0); });
    } else {
      window.addEventListener('deviceorientation', function (e) {
        if (e.gamma == null) return;
        setView(Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (e.beta - 45) / 30)));
      });
    }
  }

  // The corridor of arches and its floating dust, drawn on ONE canvas.
  // (Before Dec 2026 each arch was its own 3D layer: 14 moving layers made the page lag.)
  var canvas = document.querySelector('.dust');
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var tunnel = document.querySelector('.tunnel');
    var motes = [], W = 0, H = 0, geo = null;
    var P = 700, RINGS = 14, LOOP = 16000;
    var size = function () {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var cs = getComputedStyle(tunnel).perspectiveOrigin.split(' ');
      var tr = tunnel.getBoundingClientRect(), sr = scene.getBoundingClientRect();
      geo = {
        pox: parseFloat(cs[0]), poy: parseFloat(cs[1]),
        sx: sr.left - tr.left + sr.width / 2, sy: sr.top - tr.top + sr.height / 2,
        w: Math.max(220, Math.min(360, window.innerWidth * .26))
      };
      var n = Math.round(Math.min(90, W * H / 14000));
      motes = [];
      for (var i = 0; i < n; i++) {
        motes.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + .3,
                     vx: (Math.random() - .5) * .15, vy: -Math.random() * .25 - .05, a: Math.random() * .6 + .15 });
      }
    };
    // opacity along the walk: 0 → .35 → .9 → .6 → 0 (same curve as the old CSS keyframes)
    var KEYS = [[0, 0], [.12, .35], [.7, .9], [.92, .6], [1, 0]];
    var alphaAt = function (f) {
      for (var k = 1; k < KEYS.length; k++) if (f <= KEYS[k][0]) {
        var a = KEYS[k - 1], b = KEYS[k];
        return a[1] + (b[1] - a[1]) * (f - a[0]) / (b[0] - a[0]);
      }
      return 0;
    };
    var view = { nx: 0, ny: 0 };
    var drawArches = function (t) {
      var g = geo, v = window.__view || { nx: 0, ny: 0 };
      view.nx += (v.nx - view.nx) * .06; view.ny += (v.ny - view.ny) * .06; // eased like the old .6s transition
      var ry = view.nx * 14 * Math.PI / 180, rx = -view.ny * 8 * Math.PI / 180;
      var list = [];
      for (var i = 0; i < RINGS; i++) {
        var f = ((t / LOOP) + i / RINGS) % 1;
        if (reduce) f = (i / RINGS) * .9 + .05;
        var z = -2600 + f * 3120;
        if (reduce) z = -i * 180;
        // rotate the arch centre with the steering (rotateY then rotateX), as the 3D scene did
        var x = z * Math.sin(ry), z1 = z * Math.cos(ry);
        var y = -z1 * Math.sin(rx), z2 = z1 * Math.cos(rx);
        list.push({ x: x, y: y, z: z2, a: reduce ? .5 : alphaAt(f) });
      }
      list.sort(function (p, q) { return p.z - q.z; });
      ctx.strokeStyle = '#F2CB8E';
      for (var j = 0; j < list.length; j++) {
        var r = list[j]; if (r.a <= .01) continue;
        var s = P / (P - r.z);
        var cx = g.pox + (g.sx + r.x - g.pox) * s, cy = g.poy + (g.sy + r.y - g.poy) * s;
        var hw = g.w / 2 * s, hh = g.w * .71 * s;
        var arcY = cy - hh + hw;
        ctx.globalAlpha = r.a;
        ctx.lineWidth = 1.5 * s;
        ctx.beginPath();
        ctx.moveTo(cx - hw, cy + hh);
        ctx.lineTo(cx - hw, arcY);
        ctx.arc(cx, arcY, hw, Math.PI, 0);
        ctx.lineTo(cx + hw, cy + hh);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    var drawDust = function () {
      for (var i = 0; i < motes.length; i++) {
        var m = motes[i];
        m.x += m.vx; m.y += m.vy;
        if (m.y < -5) { m.y = H + 5; m.x = Math.random() * W; }
        ctx.beginPath();
        ctx.fillStyle = 'rgba(242,203,142,' + m.a + ')';
        ctx.arc(m.x, m.y, m.r, 0, 6.283);
        ctx.fill();
      }
    };
    var running = false;
    var frame = function (t) {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      drawArches(t);
      drawDust();
      requestAnimationFrame(frame);
    };
    var setRunning = function (on) {
      if (reduce) return;
      if (on && !running && !document.hidden) { running = true; requestAnimationFrame(frame); }
      else if (!on) running = false;
    };
    var heroVisible = true;
    new IntersectionObserver(function (es) {
      heroVisible = es[0].isIntersecting;
      setRunning(heroVisible);
      root.classList.toggle('tunnel-off', !heroVisible);
    }).observe(canvas);
    document.addEventListener('visibilitychange', function () { setRunning(heroVisible && !document.hidden); });
    var rz;
    window.addEventListener('resize', function () {
      clearTimeout(rz);
      rz = setTimeout(function () { size(); if (reduce) { ctx.clearRect(0, 0, W, H); drawArches(0); } }, 120);
    });
    size();
    if (reduce) drawArches(0); else setRunning(true);
  }

  // 3D tilt + light on cards
  if (finePointer && !reduce) {
    document.querySelectorAll('.tilt').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--ty', ((px - .5) * 10).toFixed(2) + 'deg');
        el.style.setProperty('--tx', ((.5 - py) * 10).toFixed(2) + 'deg');
        el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        el.classList.add('tilting');
      });
      el.addEventListener('pointerleave', function () {
        el.classList.remove('tilting');
        el.style.removeProperty('--tx'); el.style.removeProperty('--ty');
      });
    });
  }

  // "Choose your door": pick options, doors open, the path builds itself
  var panel = document.querySelector('.path-panel');
  if (panel) {
    var opts = Array.prototype.slice.call(document.querySelectorAll('.opt'));
    var list = panel.querySelector('.path-list');
    var empty = panel.querySelector('.path-empty');
    var refresh = function () {
      var picked = opts.filter(function (o) { return o.getAttribute('aria-pressed') === 'true'; });
      document.querySelectorAll('.pdoor').forEach(function (d) {
        d.classList.toggle('open', !!d.querySelector('.opt[aria-pressed="true"]'));
      });
      list.innerHTML = '';
      picked.forEach(function (o) {
        var li = document.createElement('li');
        li.textContent = o.querySelector('.opt-label').textContent;
        list.appendChild(li);
      });
      empty.hidden = picked.length > 0;
      var count = panel.querySelector('.path-count'), reset = panel.querySelector('.path-reset');
      if (count) { count.hidden = !picked.length; count.textContent = picked.length; }
      if (reset) reset.hidden = !picked.length;
    };
    opts.forEach(function (o) {
      o.addEventListener('click', function () {
        var on = o.getAttribute('aria-pressed') !== 'true';
        if (on && o.hasAttribute('data-single')) {
          opts.forEach(function (x) {
            if (x !== o && x.getAttribute('data-group') === o.getAttribute('data-group')) x.setAttribute('aria-pressed', 'false');
          });
        }
        o.setAttribute('aria-pressed', on ? 'true' : 'false');
        refresh();
      });
    });
    var resetBtn = panel.querySelector('.path-reset');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      opts.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      refresh();
    });
    refresh();
  }

  // Brief: the short conversation, sent as a ready-to-send email
  var brief = document.getElementById('brief');
  if (brief) {
    var errBox = brief.querySelector('.form-error');
    var thanks = brief.querySelector('.thanks');
    var labelOf = function (el) { return el.getAttribute('data-label') || el.name; };
    brief.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = brief.elements.name, email = brief.elements.email;
      if (!name.value.trim() || !email.value.trim() || !email.checkValidity()) {
        errBox.hidden = false;
        (name.value.trim() ? email : name).focus();
        return;
      }
      errBox.hidden = true;
      var lines = [];
      var picked = Array.prototype.map.call(document.querySelectorAll('.opt[aria-pressed="true"] .opt-label'),
        function (l) { return l.textContent; });
      lines.push(brief.getAttribute('data-path') + ': ' + (picked.length ? picked.join(' → ') : brief.getAttribute('data-none')));
      lines.push('');
      var done = {};
      Array.prototype.forEach.call(brief.elements, function (el) {
        if (!el.name || done[el.name]) return;
        var v;
        if (el.type === 'radio') {
          done[el.name] = true;
          var c = brief.querySelector('input[name="' + el.name + '"]:checked');
          v = c ? c.value : '';
        } else { v = el.value.trim(); }
        if (v) lines.push(labelOf(el) + ': ' + v);
      });
      var subject = brief.getAttribute('data-subject') + ' · ' + name.value.trim() +
        (brief.elements.company.value.trim() ? ' (' + brief.elements.company.value.trim() + ')' : '');
      location.href = 'mailto:eabha@tamenso.com?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines.join('\n'));
      thanks.hidden = false;
    });
  }

  // Numbers count up when they come into view (keeps each language's format)
  function countUp(el) {
    var text = el.textContent;
    var parts = [];
    text.replace(/\d+(?:[.,]\d+)?/g, function (m, i) { parts.push({ s: m, i: i }); return m; });
    if (!parts.length || reduce) return;
    var t0 = null, dur = 1400;
    function frame(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3), out = '', last = 0;
      parts.forEach(function (p) {
        var sep = p.s.indexOf(',') > -1 ? ',' : '.';
        var dec = p.s.split(/[.,]/)[1];
        var v = (parseFloat(p.s.replace(',', '.')) * e).toFixed(dec ? dec.length : 0).replace('.', sep);
        out += text.slice(last, p.i) + v; last = p.i + p.s.length;
      });
      el.textContent = out + text.slice(last);
      if (k < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal, [data-count]');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.hasAttribute('data-count')) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });
})();
