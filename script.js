/* Táménso — script (v3). No libraries, no loops running in the background.
   The only scroll work is the door: a few transforms, once per frame, while the hero is on screen. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add(reduce ? 'no-motion' : 'motion');

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Remember the language a visitor picks
  try {
    document.querySelectorAll('.langs a').forEach(function (a) {
      a.addEventListener('click', function () { localStorage.setItem('tamenso-lang', a.getAttribute('hreflang')); });
    });
  } catch (e) {}

  // ---------------- The entrance: light follows the pointer; click, tap, key or scroll opens the door ----------------
  if (root.classList.contains('entering')) {
    var ent = document.querySelector('.entrance');
    var opened = false;
    var openDoor = function () {
      if (opened) return; opened = true;
      root.classList.add('th-open');
      setTimeout(function () { root.classList.add('entered'); }, 1700);
    };
    if (ent) {
      if (window.matchMedia('(pointer: fine)').matches) ent.addEventListener('pointermove', function (e) {
        ent.style.setProperty('--lx', e.clientX + 'px');
        ent.style.setProperty('--ly', e.clientY + 'px');
      });
      ent.addEventListener('click', openDoor);
    }
    document.addEventListener('keydown', openDoor, { once: true });
    window.addEventListener('wheel', openDoor, { once: true, passive: true });
    window.addEventListener('touchmove', openDoor, { once: true, passive: true });
    setTimeout(openDoor, 6000); // opens on its own if nobody does
  }

  var nav = document.querySelector('.nav');
  var threshold = document.getElementById('hero');

  // ---------------- The door opens as you scroll ----------------
  if (threshold) {
    var door = threshold.querySelector('.door');
    var light = threshold.querySelector('.door-light');
    var veil = threshold.querySelector('.paper-veil');
    var text = threshold.querySelector('.hero-text');
    var hero = threshold.querySelector('.hero');
    var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var ease = function (t) { return t * t * (3 - 2 * t); };
    var ticking = false, active = true, lastP = -1, geo = null;

    // Where the doorway sits, and how big it must grow to fill the screen
    var measure = function () {
      door.style.transform = '';
      var r = light.getBoundingClientRect();
      var hr = threshold.querySelector('.hero').getBoundingClientRect();
      var vw = window.innerWidth, vh = hr.height;
      var cx = r.left + r.width / 2, cy = r.top + r.height * .5 - hr.top;
      geo = { dx: vw / 2 - cx, dy: vh / 2 - cy, s: Math.max(vw / r.width, vh / (r.height * .62)) * 1.15 };
      lastP = -1;
    };

    var update = function () {
      ticking = false;
      var r = threshold.getBoundingClientRect();
      var span = r.height - window.innerHeight;
      var p = span > 0 ? clamp(-r.top / span) : 0;
      if (nav) {
        nav.classList.toggle('on-dark', r.bottom > 72 && p < .2);
        nav.classList.toggle('away', !reduce && p >= .2 && p < .9);
      }
      if (reduce || Math.abs(p - lastP) < .0005) return;
      lastP = p;
      if (!geo) measure();
      var t = ease(clamp(p / .85));
      var s = Math.pow(geo.s, t);
      text.style.opacity = 1 - clamp(p / .25);
      hero.style.setProperty('--scrim', (1 - clamp(p / .3)).toFixed(3));
      text.style.transform = 'translate3d(0,' + (-p * 80).toFixed(1) + 'px,0)';
      door.style.transform = 'translate3d(' + (geo.dx * t).toFixed(1) + 'px,' + (geo.dy * t).toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')';
      light.style.opacity = clamp((p - .2) / .35).toFixed(3);
      veil.style.opacity = clamp((p - .7) / .28).toFixed(3);
    };
    var onScroll = function () {
      if (!ticking && active) { ticking = true; requestAnimationFrame(update); }
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        active = es[0].isIntersecting;
        if (!active && nav) nav.classList.remove('on-dark', 'away');
        if (active) onScroll();
      }).observe(threshold);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    var rz;
    window.addEventListener('resize', function () {
      clearTimeout(rz);
      rz = setTimeout(function () { if (!reduce) { geo = null; } onScroll(); }, 120);
    });
    update();
  }

  // ---------------- Academy "coming soon" panel ----------------
  var soonBtn = document.querySelector('.nav-soon');
  var pop = document.getElementById('academy-pop');
  if (soonBtn && pop) {
    var setPop = function (open) { pop.hidden = !open; soonBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    soonBtn.addEventListener('click', function (e) { e.stopPropagation(); setPop(pop.hidden); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.soon-wrap')) setPop(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { setPop(false); soonBtn.focus(); } });
  }

  // ---------------- Phone menu ----------------
  var menuBtn = document.querySelector('.menu-btn');
  var navLinks = document.getElementById('nav-links');
  if (menuBtn && navLinks) {
    var setMenu = function (open) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      navLinks.classList.toggle('open', open);
      nav.classList.toggle('menu-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
    navLinks.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && !a.closest('.pop')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 960) setMenu(false); });
  }

  // ---------------- Choose your door ----------------
  var panel = document.querySelector('.path-panel');
  if (panel) {
    var opts = Array.prototype.slice.call(document.querySelectorAll('.opt'));
    var list = panel.querySelector('.path-list');
    var empty = panel.querySelector('.path-empty');
    var count = panel.querySelector('.path-count');
    var reset = panel.querySelector('.path-reset');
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
    if (reset) reset.addEventListener('click', function () {
      opts.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      refresh();
    });
    refresh();
  }

  // ---------------- Cards row: arrows ----------------
  document.querySelectorAll('.arrows').forEach(function (box) {
    var track = document.getElementById(box.getAttribute('data-for'));
    if (!track) return;
    var prev = box.querySelector('.prev'), next = box.querySelector('.next');
    var step = function () { var c = track.querySelector('.card'); return c ? c.getBoundingClientRect().width + 18 : 380; };
    prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }); });
    var sync = function () {
      prev.disabled = track.scrollLeft < 8;
      next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 8;
      box.style.visibility = track.scrollWidth > track.clientWidth + 8 ? 'visible' : 'hidden';
    };
    track.addEventListener('scroll', function () { requestAnimationFrame(sync); }, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });

  // ---------------- Doors: segmented tabs ----------------
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.seg-btn'));
  var selectTab = function (t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
  };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); selectTab(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  var markTabs = function () {
    tabs.forEach(function (t) {
      var door = document.getElementById(t.getAttribute('aria-controls'));
      t.classList.toggle('has-pick', !!door.querySelector('.opt[aria-pressed="true"]'));
    });
  };
  document.querySelectorAll('.opt').forEach(function (o) { o.addEventListener('click', markTabs); });
  var resetBtn2 = document.querySelector('.path-reset');
  if (resetBtn2) resetBtn2.addEventListener('click', markTabs);

  // ---------------- Brief: one question at a time ----------------
  var studio = document.querySelector('.studio');
  var brief = document.getElementById('brief');
  if (studio && brief) {
    var doorsStage = studio.querySelector('.stage-doors');
    var steps = Array.prototype.slice.call(brief.querySelectorAll('[data-step]'));
    var cur = 0;
    var bar = brief.querySelector('.progress i');
    var countEl = brief.querySelector('.step-count');
    var prevB = brief.querySelector('.step-prev'), nextB = brief.querySelector('.step-next'), sendB = brief.querySelector('.step-send');
    var errBox = brief.querySelector('.form-error'), thanks = brief.querySelector('.thanks');

    var focusStep = function () {
      var f = steps[cur].querySelector('input:not([type=radio]), textarea') || steps[cur].querySelector('input');
      if (f && window.innerWidth > 640) f.focus({ preventScroll: true });
    };
    var show = function (i) {
      cur = Math.max(0, Math.min(steps.length - 1, i));
      steps.forEach(function (s, k) { s.hidden = k !== cur; });
      bar.style.transform = 'scaleX(' + ((cur + 1) / steps.length) + ')';
      countEl.textContent = (cur + 1) + ' / ' + steps.length;
      prevB.style.visibility = cur ? 'visible' : 'hidden';
      var last = cur === steps.length - 1;
      nextB.hidden = last; sendB.hidden = !last;
      errBox.hidden = true;
      focusStep();
    };
    var valid = function () {
      var req = steps[cur].querySelectorAll('[required]');
      for (var k = 0; k < req.length; k++) {
        if (!req[k].value.trim() || !req[k].checkValidity()) { errBox.hidden = false; req[k].focus(); return false; }
      }
      return true;
    };
    var openBrief = function (scroll) {
      doorsStage.hidden = true; brief.hidden = false; studio.setAttribute('data-stage', 'brief');
      show(cur);
      if (scroll) studio.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    };
    var openDoors = function () {
      brief.hidden = true; doorsStage.hidden = false; studio.setAttribute('data-stage', 'doors');
    };
    studio.querySelector('.to-brief').addEventListener('click', function () { openBrief(true); });
    brief.querySelector('.back-doors').addEventListener('click', openDoors);
    nextB.addEventListener('click', function () { if (valid()) show(cur + 1); });
    prevB.addEventListener('click', function () { show(cur - 1); });
    brief.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && cur < steps.length - 1) { e.preventDefault(); if (valid()) show(cur + 1); }
    });
    steps.forEach(function (s) {
      if (!s.hasAttribute('data-auto')) return;
      s.addEventListener('change', function () { setTimeout(function () { if (steps[cur] === s) show(cur + 1); }, 260); });
    });
    // "Get in touch" links go straight to the questions
    document.querySelectorAll('a[href="#brief"]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); openBrief(true); });
    });
    if (location.hash === '#brief') openBrief(false);

    brief.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = brief.elements.name, email = brief.elements.email;
      if (!name.value.trim()) { show(0); errBox.hidden = false; return; }
      if (!email.value.trim() || !email.checkValidity()) { errBox.hidden = false; email.focus(); return; }
      errBox.hidden = true;
      var picked = Array.prototype.map.call(document.querySelectorAll('.opt[aria-pressed="true"] .opt-label'),
        function (l) { return l.textContent; });
      var lines = [brief.getAttribute('data-path') + ': ' + (picked.length ? picked.join(' → ') : brief.getAttribute('data-none')), ''];
      var done = {};
      Array.prototype.forEach.call(brief.elements, function (el) {
        if (!el.name || done[el.name]) return;
        var v;
        if (el.type === 'radio') {
          done[el.name] = true;
          var c = brief.querySelector('input[name="' + el.name + '"]:checked');
          v = c ? c.value : '';
        } else { v = el.value.trim(); }
        if (v) lines.push((el.getAttribute('data-label') || el.name) + ': ' + v);
      });
      var company = brief.elements.company.value.trim();
      var subject = brief.getAttribute('data-subject') + ' · ' + name.value.trim() + (company ? ' (' + company + ')' : '');
      location.href = 'mailto:eabha@tamenso.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      thanks.hidden = false;
    });
  }

  // ---------------- Reveal on scroll (once) ----------------
  var items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
  items.forEach(function (el) { io.observe(el); });
})();
