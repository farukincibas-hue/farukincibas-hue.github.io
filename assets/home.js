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
        sound.play('/assets/sfx-blast.mp3', 0.45);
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
      sound.play(pick.getAttribute('data-voice'), 0.8);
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
    var mx = 0, my = 0; // pointer offset over the splash, -1..1, eased below
    var tx = 0, ty = 0;
    var fine = window.matchMedia('(pointer: fine)').matches;
    if (fine) {
      document.querySelector('.splash').addEventListener('pointermove', function (ev) {
        tx = ev.clientX / window.innerWidth * 2 - 1;
        ty = ev.clientY / window.innerHeight * 2 - 1;
        queue();
      });
    }
    var update = function () {
      queued = false;
      var y = window.scrollY;
      var h = window.innerHeight;
      if (y > h * 1.2) return;
      mx += (tx - mx) * 0.12;
      my += (ty - my) * 0.12;
      if (Math.abs(tx - mx) > 0.002 || Math.abs(ty - my) > 0.002) queue();
      if (window.innerWidth > 720) {
        art.style.transform = 'translate3d(' + (mx * -16).toFixed(1) + 'px,' + (y * 0.28 + my * -10).toFixed(1) + 'px,0) scale(' + (1.03 + y / h * 0.06).toFixed(3) + ')';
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

  // Cinema: --p goes 0 → 1 while the section's sticky frame is pinned, growing the video to full screen.
  function initCinema() {
    var box = document.querySelector('[data-cinema]');
    if (!box || reduce) return;
    var queued = false;
    var update = function () {
      queued = false;
      var r = box.getBoundingClientRect();
      var run = r.height - window.innerHeight;
      if (run <= 0) { box.style.setProperty('--p', '1'); return; }
      var p = Math.max(0, Math.min(1, -r.top / (run * 0.7)));
      p = 1 - Math.pow(1 - p, 2); // ease out
      box.style.setProperty('--p', p.toFixed(4));
    };
    var queue = function () { if (!queued) { queued = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();
  }

  // Headings marked data-split open word by word from under a mask when they reach the screen.
  function initSplit() {
    if (reduce || !canObserve) return;
    var heads = document.querySelectorAll('[data-split]');
    if (!heads.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.3 });
    heads.forEach(function (head) {
      var n = 0;
      var wrapText = function (node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (child) {
          if (child.nodeType === 3) {
            var parts = child.textContent.split(/(\s+)/);
            var frag = document.createDocumentFragment();
            parts.forEach(function (part) {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
              var mask = document.createElement('span');
              mask.className = 'w-mask';
              var inner = document.createElement('span');
              inner.className = 'w-in';
              inner.style.setProperty('--wi', String(n++));
              inner.textContent = part;
              mask.appendChild(inner);
              frag.appendChild(mask);
            });
            node.replaceChild(frag, child);
          } else if (child.nodeType === 1 && child.tagName !== 'BR' && !child.hasAttribute('aria-hidden')) {
            wrapText(child);
          }
        });
      };
      wrapText(head);
      head.classList.add('split');
      io.observe(head);
    });
  }

  // Precise pointers only: a ring that trails the cursor and grows over anything clickable,
  // and buttons that lean towards the cursor.
  function initPointer() {
    if (reduce || !window.matchMedia('(pointer: fine)').matches) return;
    var ring = document.createElement('div');
    ring.className = 'cursor-ring';
    ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring);
    var x = -100, y = -100, rx = -100, ry = -100, running = false;
    var loop = function () {
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      if (Math.abs(x - rx) > 0.3 || Math.abs(y - ry) > 0.3) requestAnimationFrame(loop);
      else running = false;
    };
    document.addEventListener('pointermove', function (ev) {
      if (ev.pointerType !== 'mouse') return;
      x = ev.clientX; y = ev.clientY;
      ring.classList.add('is-on');
      ring.classList.toggle('is-hover', !!ev.target.closest('a, button, [role="button"], label, video'));
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('pointerdown', function () { ring.classList.add('is-down'); });
    document.addEventListener('pointerup', function () { ring.classList.remove('is-down'); });
    document.documentElement.addEventListener('mouseleave', function () { ring.classList.remove('is-on'); });

    document.querySelectorAll('.splash .button, .footer-lead .button, .voice-button, .game-index-go').forEach(function (el) {
      el.setAttribute('data-magnetic', '');
      var host = el.closest('.game-index-row') || el;
      host.addEventListener('pointermove', function (ev) {
        var r = el.getBoundingClientRect();
        var dx = ev.clientX - (r.left + r.width / 2);
        var dy = ev.clientY - (r.top + r.height / 2);
        el.style.transform = 'translate3d(' + (dx * 0.22).toFixed(1) + 'px,' + (dy * 0.32).toFixed(1) + 'px,0)';
      });
      host.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  // Sound: off until the visitor turns it on (remembered). When on, the spark burst plays the
  // game's blast and picking a hero plays their voice line. "Hear <hero>" always works.
  var sound = { on: false, play: function () {} };
  function initSound() {
    var btn = document.querySelector('[data-sound-toggle]');
    if (!btn || !('Audio' in window)) return;
    var label = btn.querySelector('[data-sound-label]');
    var stored = null;
    try { stored = localStorage.getItem('mm-sound'); } catch (e) {}
    sound.play = function (src, volume) {
      if (!sound.on || !src) return;
      var a = new Audio(src);
      a.volume = volume || 0.6;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    };
    var set = function (on, announce) {
      sound.on = on;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      label.textContent = on ? 'Sound on' : 'Sound off';
      try { localStorage.setItem('mm-sound', on ? 'on' : 'off'); } catch (e) {}
      if (on && announce) sound.play('/assets/sfx-blast.mp3', 0.35);
    };
    set(stored === 'on', false);
    btn.hidden = false;
    btn.addEventListener('click', function () { set(!sound.on, true); });
  }

  // Home nav: underline the link of the section that is on screen.
  function initSpy() {
    if (!canObserve) return;
    var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[data-spy]'));
    var map = [];
    links.forEach(function (a) {
      var target = document.querySelector(a.getAttribute('href'));
      if (target) map.push({ a: a, el: target });
    });
    if (!map.length) return;
    var visible = new Map();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible.set(en.target, en.isIntersecting ? en.intersectionRatio : 0); });
      var best = null, bestRatio = 0;
      map.forEach(function (m) { var r = visible.get(m.el) || 0; if (r > bestRatio) { bestRatio = r; best = m; } });
      map.forEach(function (m) { m.a.classList.toggle('is-current', m === best); });
    }, { rootMargin: '-35% 0px -50% 0px', threshold: [0, 0.01, 0.25, 0.5, 1] });
    map.forEach(function (m) { io.observe(m.el); });
  }

  initFuse();
  onReady(function () {
    initSound();
    initSpy();
    initHeader();
    initSplashScroll();
    initCinema();
    initSplit();
    initPointer();
    initRail();
    initEmbers();
    initBurst();
    initLoops();
    initSpotlight();
    initReveal();
    initLitWords();
  });
})();
