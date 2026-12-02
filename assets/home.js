/* Main Mode Studio — home page behaviour.
   Every effect here is an enhancement: without this file, or with "reduce motion" on, the page
   shows its final state (full fuse, still poster, every section visible, real numbers). */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canObserve = 'IntersectionObserver' in window;

  function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  // Hero rail arrows: scroll two cards at a time; hidden when every hero fits.
  function initRail() {
    var rail = document.querySelector('[data-hero-rail]');
    var controls = document.querySelector('[data-rail-controls]');
    if (!rail || !controls) return;
    var prev = controls.querySelector('[data-rail-prev]');
    var next = controls.querySelector('[data-rail-next]');
    var step = function () {
      var card = rail.querySelector('li');
      return card ? (card.getBoundingClientRect().width + 16) * 2 : 400;
    };
    var update = function () {
      var max = rail.scrollWidth - rail.clientWidth;
      controls.hidden = max <= 2;
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft >= max - 2;
    };
    var go = function (dir) {
      var start = rail.scrollLeft;
      var target = Math.max(0, Math.min(rail.scrollWidth - rail.clientWidth, start + dir * step()));
      rail.scrollTo({ left: target, behavior: reduce ? 'auto' : 'smooth' });
      // Some embedded browsers skip smooth scrolling entirely; jump if nothing moved.
      setTimeout(function () { if (rail.scrollLeft === start) rail.scrollLeft = target; update(); }, 400);
    };
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    rail.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // Embers drifting up from the explosion in the key art.
  function initEmbers() {
    var box = document.querySelector('[data-embers]');
    if (!box || reduce) return;
    var count = window.innerWidth < 720 ? 8 : 16;
    for (var i = 0; i < count; i++) {
      var e = document.createElement('span');
      e.className = 'ember';
      e.style.left = ((i * 37 + 11) % 100) + '%';
      e.style.animationDuration = (5 + (i % 4) * 1.2).toFixed(1) + 's';
      e.style.animationDelay = ((i * 0.61) % 7).toFixed(2) + 's';
      var size = 3 + (i % 3);
      e.style.width = e.style.height = size + 'px';
      box.appendChild(e);
    }
  }

  // The burning fuse is SMIL inside the SVG; with reduced motion it stays whole and unlit.
  function initFuse() {
    if (!reduce) return;
    var svg = document.querySelector('.fuse');
    if (svg && svg.pauseAnimations) { svg.setCurrentTime(0); svg.pauseAnimations(); }
  }

  // A small spark burst where a [data-burst] button is pressed.
  function initBurst() {
    if (reduce) return;
    var colors = ['#ffc936', '#ff7a1a', '#fff1b8', '#ff4d2e'];
    document.querySelectorAll('[data-burst]').forEach(function (btn) {
      btn.addEventListener('click', function (ev) {
        var r = btn.getBoundingClientRect();
        var x = ev.clientX || r.left + r.width / 2;
        var y = ev.clientY || r.top + r.height / 2;
        var layer = document.createElement('div');
        layer.className = 'burst';
        layer.style.left = x + 'px';
        layer.style.top = y + 'px';
        for (var i = 0; i < 16; i++) {
          var p = document.createElement('i');
          var a = (i / 16) * Math.PI * 2;
          var dist = 60 + (i % 3) * 24;
          p.style.setProperty('--dx', Math.round(Math.cos(a) * dist) + 'px');
          p.style.setProperty('--dy', Math.round(Math.sin(a) * dist * 0.75) + 'px');
          p.style.background = colors[i % colors.length];
          p.style.boxShadow = '0 0 12px ' + colors[i % colors.length];
          layer.appendChild(p);
        }
        document.body.appendChild(layer);
        setTimeout(function () { layer.remove(); }, 800);
      });
    });
  }

  // Gameplay loops: muted, start loading and playing only once on screen (the markup has no
  // autoplay, so nothing downloads up front), pause off screen, never play with reduced motion.
  function initLoops() {
    document.querySelectorAll('video[data-loop]').forEach(function (v) {
      v.muted = true;
      if (reduce) return;
      var play = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
      if (!canObserve) { play(); return; }
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) play(); else v.pause(); });
      }, { threshold: 0.2 }).observe(v);
    });
  }

  // Hero spotlight: the pressed card's image, name, text and tint, and its voice line.
  function initSpotlight() {
    var spot = document.querySelector('[data-spotlight]');
    var rail = document.querySelector('[data-hero-rail]');
    if (!spot || !rail) return;
    var img = spot.querySelector('[data-spot-img]');
    var ghost = spot.querySelector('[data-spot-ghost]');
    var name = spot.querySelector('[data-spot-name]');
    var text = spot.querySelector('[data-spot-text]');
    var voiceBtn = spot.querySelector('[data-voice]');
    var voiceLabel = spot.querySelector('[data-voice-label]');
    var audio = null;
    var current = rail.querySelector('.hero-pick[aria-pressed="true"]') || rail.querySelector('.hero-pick');
    if (!current) return;

    var tintOf = function (el) {
      var li = el.closest('li');
      var m = li && li.className.match(/\btint-[a-z]+\b/);
      return m ? m[0] : '';
    };
    var stopVoice = function () {
      if (audio) { audio.pause(); audio = null; }
      voiceBtn.classList.remove('is-playing');
    };
    var show = function (pick) {
      if (pick === current) return;
      stopVoice();
      current.setAttribute('aria-pressed', 'false');
      pick.setAttribute('aria-pressed', 'true');
      var oldTint = tintOf(current);
      var newTint = tintOf(pick);
      if (oldTint) spot.classList.remove(oldTint);
      if (newTint) spot.classList.add(newTint);
      var heroName = pick.querySelector('.hero-pick-name').textContent;
      img.src = pick.querySelector('img').src;
      ghost.textContent = heroName;
      name.textContent = heroName;
      text.textContent = pick.querySelector('.hero-pick-text').textContent;
      voiceLabel.textContent = 'Hear ' + heroName;
      current = pick;
      if (!reduce) {
        spot.classList.remove('is-swapping');
        void spot.offsetWidth; // restart the entrance animation
        spot.classList.add('is-swapping');
      }
    };
    rail.querySelectorAll('.hero-pick').forEach(function (pick) {
      pick.addEventListener('click', function () { show(pick); });
    });
    spot.addEventListener('animationend', function (ev) {
      if (ev.target === img) spot.classList.remove('is-swapping');
    });

    if (voiceBtn && 'Audio' in window) {
      voiceBtn.hidden = false;
      voiceBtn.addEventListener('click', function () {
        if (audio) { stopVoice(); return; }
        var src = current.getAttribute('data-voice');
        if (!src) return;
        audio = new Audio(src);
        voiceBtn.classList.add('is-playing');
        audio.addEventListener('ended', stopVoice);
        audio.addEventListener('error', stopVoice);
        var p = audio.play();
        if (p && p.catch) p.catch(stopVoice);
      });
    }
  }

  // Count a number up from data-count-from (or 0) to its real value.
  function countUp(el) {
    var to = parseInt(el.getAttribute('data-count'), 10);
    var from = parseInt(el.getAttribute('data-count-from') || '0', 10);
    var start = null;
    var dur = 1400;
    var tick = function (t) {
      if (start === null) start = t;
      var k = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = String(Math.round(from + (to - from) * eased));
      if (k < 1) requestAnimationFrame(tick);
    };
    el.textContent = String(from);
    requestAnimationFrame(tick);
    // Background tabs throttle animation frames: always land on the real number.
    setTimeout(function () { el.textContent = String(to); }, dur + 400);
  }

  // Sections slide in once as they reach the screen; groups stagger their children.
  function initReveal() {
    if (reduce || !canObserve) return;
    var targets = [];
    document.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('reveal'); targets.push(el); });
    document.querySelectorAll('[data-reveal-group]').forEach(function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.classList.add('reveal');
        child.style.setProperty('--delay', (i * 0.14).toFixed(2) + 's');
        targets.push(child);
      });
    });
    var track = document.querySelector('[data-stage-track]');
    if (track) { track.classList.add('is-pending'); targets.push(track); }
    var freedom = document.querySelector('[data-freedom]');
    if (freedom) { freedom.classList.add('is-pending'); targets.push(freedom); }
    var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
    counters.forEach(function (c) { targets.push(c); });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        if (el.hasAttribute('data-count')) { countUp(el); return; }
        if (el === freedom) { requestAnimationFrame(function () { el.classList.remove('is-pending'); }); return; }
        el.classList.add('is-in');
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  }

  // A long quote lights up word by word as it scrolls through the screen.
  function initLitWords() {
    if (reduce) return;
    var blocks = document.querySelectorAll('[data-lit-words]');
    if (!blocks.length) return;
    var sets = [];
    blocks.forEach(function (block) {
      var words = block.textContent.trim().split(/\s+/);
      block.textContent = '';
      var spans = words.map(function (w, i) {
        var s = document.createElement('span');
        s.className = 'w';
        s.textContent = w;
        block.appendChild(s);
        if (i < words.length - 1) block.appendChild(document.createTextNode(' '));
        return s;
      });
      block.classList.add('lit-words');
      sets.push({ block: block, spans: spans });
    });
    var queued = false;
    var update = function () {
      queued = false;
      var vh = window.innerHeight;
      sets.forEach(function (set) {
        var r = set.block.getBoundingClientRect();
        // 0 when the block's top is at 85% of the screen, 1 when its bottom reaches 45%.
        var p = (vh * 0.85 - r.top) / (vh * 0.4 + r.height);
        p = Math.max(0, Math.min(1, p));
        var lit = Math.round(p * set.spans.length);
        set.spans.forEach(function (s, i) { s.classList.toggle('on', i < lit); });
      });
    };
    var queue = function () { if (!queued) { queued = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();
  }

  // The header floats over the splash and turns into a frosted bar once the page scrolls.
  function initHeader() {
    var header = document.querySelector('[data-float-header]');
    if (!header) return;
    var update = function () { header.classList.toggle('is-scrolled', window.scrollY > 24); };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // Leaving the splash: the art drifts slower than the page and the copy fades up and out,
  // so the hero hands over to the next section instead of just scrolling away.
  function initSplashScroll() {
    if (reduce) return;
    var art = document.querySelector('[data-splash-art] img');
    var copy = document.querySelector('[data-splash-copy]');
    if (!art || !copy) return;
    var queued = false;
    var update = function () {
      queued = false;
      var y = window.scrollY;
      var h = window.innerHeight;
      if (y > h * 1.2) return;
      if (window.innerWidth > 720) {
        art.style.transform = 'translate3d(0,' + (y * 0.28).toFixed(1) + 'px,0) scale(' + (1 + y / h * 0.06).toFixed(3) + ')';
      } else {
        art.style.transform = '';
      }
      var k = Math.min(1, y / (h * 0.6));
      copy.style.opacity = String(1 - k * 0.9);
      copy.style.transform = 'translate3d(0,' + (-y * 0.12).toFixed(1) + 'px,0)';
    };
    var queue = function () { if (!queued) { queued = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();
  }

  initFuse();
  onReady(function () {
    initHeader();
    initSplashScroll();
    initRail();
    initEmbers();
    initBurst();
    initLoops();
    initSpotlight();
    initReveal();
    initLitWords();
  });
})();
