/* Khan Game: loading screen, how-to-play guide and help button (added 2026).
   The 3DVista tour loads behind the loading screen and is paused as soon as it is
   ready, so the 20-minute clock only starts when the player presses Start. */
(function () {
  'use strict';

  var SEEN_KEY = 'khan-guide-seen-v1';
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tourReady = false, started = false, guideOpen = false, step = 0, progress = 0;
  var loadedCount = 0, t0 = Date.now();

  var ICONS = {
    search: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="27" cy="27" r="15"/><path d="M38 38l14 14"/><path d="M20 24c1.5-4 4.5-6 8.5-6"/></svg>',
    card: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="12" y="10" width="40" height="44" rx="8"/><path d="M24 26c0-4.5 3.5-7 8-7s8 2.6 8 6.5c0 5.5-8 5.5-8 11"/><circle cx="32" cy="44" r="1.2" fill="currentColor"/></svg>',
    lock: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="14" y="28" width="36" height="26" rx="8"/><path d="M22 28v-7a10 10 0 0 1 20 0v7"/><path d="M32 38v6"/><circle cx="50" cy="14" r="8"/><path d="M50 10v4l3 2"/></svg>',
    map: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 16l14-6 16 6 14-6v38l-14 6-16-6-14 6z"/><path d="M24 10v38M40 16v38"/><path d="M15 36c5-2 7-8 13-8s8 6 14 4 6-8 8-10" stroke-dasharray="2 4"/></svg>',
    hand: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M24 34V16a4 4 0 0 1 8 0v14"/><path d="M32 28v-4a4 4 0 0 1 8 0v6"/><path d="M40 30a4 4 0 0 1 8 0v8c0 9-6 16-15 16h-2c-6 0-9-3-12-8l-6-9a4 4 0 0 1 6-5l5 5"/><path d="M10 14c2-4 6-6 10-6M54 14c-2-4-6-6-10-6"/></svg>'
  };

  var STEPS = [
    { icon: 'search', n: 'Step 1', h: 'Search the han',
      p: 'You are a digital archaeologist at the Alarahan, a Seljuk caravanserai near Antalya. Part of the inscription over its door has been stolen. Look around every 360° room: six objects are hidden, and the counter at the top keeps track.' },
    { icon: 'card', n: 'Step 2', h: 'Answer the clues',
      p: 'Quiz cards ask about what you have just seen: the lampholders, the wall decorations, the dates. Read the scenes closely. Your Score and Health sit at the top of the screen.' },
    { icon: 'lock', n: 'Step 3', h: 'Beat the clock',
      p: 'You have 20 minutes. The thief has locked a door behind him. The padlock password is hidden in what you learned on the way, and you get only one try.' },
    { icon: 'map', n: 'Step 4', h: 'Track the thief',
      p: 'Each find, like the plan of the Alarahan, points to where the thief went next along the caravan roads of Anatolia.' },
    { icon: 'hand', n: 'Controls', h: 'How to move',
      list: [
        ['Look', 'Drag on the screen, or use the arrow keys.'],
        ['Zoom', 'Scroll the mouse wheel, or pinch on a phone.'],
        ['Play', 'Click the wooden buttons in the scene to open story cards and move on.'],
        ['Menu', 'The top-right button holds sound and fullscreen.'],
        ['Help', 'The round ? button brings this guide back.']
      ] }
  ];

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function seen() { try { return localStorage.getItem(SEEN_KEY) === '1'; } catch (e) { return false; } }
  function markSeen() { try { localStorage.setItem(SEEN_KEY, '1'); } catch (e) {} }

  /* ---------- title / loading screen ---------- */
  var FOOT = '<svg viewBox="0 0 20 34" aria-hidden="true"><path d="M10 1c4.5 0 7 4 7 9.5 0 4.5-1.6 7.6-3.3 9.6-1 1.2-1.3 2.3-1.3 3.4H7.6c0-1.1-.3-2.2-1.3-3.4C4.6 18.1 3 15 3 10.5 3 5 5.5 1 10 1z"/><rect x="6.4" y="25.4" width="7.2" height="7.6" rx="3.6"/></svg>';
  var steps = '';
  for (var f = 0; f < 9; f++) steps += '<i class="k-foot-' + (f % 2 ? 'r' : 'l') + '" style="--i:' + f + '">' + FOOT + '</i>';

  var loader = el('div', { id: 'k-loader', 'class': 'k-layer', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'k-title' });
  loader.innerHTML =
    '<div class="k-pano" aria-hidden="true"><div class="k-pano-strip"></div></div>' +
    '<div class="k-glow" aria-hidden="true"></div>' +
    '<div class="k-shade" aria-hidden="true"></div>' +
    '<div class="k-grain" aria-hidden="true"></div>' +
    '<div class="k-dust" aria-hidden="true"></div>' +
    '<div class="k-trail" aria-hidden="true">' + steps + '</div>' +
    '<div class="k-thief" aria-hidden="true"><div class="k-thief-shadow"></div><img src="khan/thief.webp" alt="" draggable="false"></div>' +
    '<main class="k-hero">' +
      '<p class="k-chip"><span class="k-dot-live"></span>CAADRIA 2022 · Alarahan, Antalya</p>' +
      '<h1 class="k-title" id="k-title"><span>Khan</span><span>Game</span></h1>' +
      '<p class="k-tag">Someone stole the inscription over the gate of a Seljuk caravanserai. Follow his footprints through the Alarahan in 360°, before the trail goes cold.</p>' +
      '<ul class="k-facts" aria-label="At a glance">' +
        '<li><b>20</b><span>minutes</span></li>' +
        '<li><b>6</b><span>hidden objects</span></li>' +
        '<li><b>1</b><span>padlock, one try</span></li>' +
      '</ul>' +
      '<div class="k-actions">' +
        '<button class="k-start" data-k="start" disabled aria-describedby="k-status">' +
          '<span class="k-start-fill" aria-hidden="true"></span>' +
          '<span class="k-start-label">Loading <span class="k-pct">0%</span></span>' +
          '<svg class="k-start-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>' +
        '</button>' +
        '<button class="k-ghost" data-k="howto">How to play</button>' +
      '</div>' +
      '<p class="k-status" id="k-status" aria-live="polite">Opening the caravanserai gates…</p>' +
    '</main>' +
    '<p class="k-byline">A serious game from the Digital Caravanserai project · Varinlioğlu, Vaez Afshar, Eshaghi, Balaban, Nagakura</p>';

  var dust = loader.querySelector('.k-dust');
  if (!reduced) {
    for (var i = 0; i < 22; i++) {
      var d = document.createElement('i');
      d.style.left = (Math.random() * 100) + '%';
      d.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px');
      d.style.animationDuration = (10 + Math.random() * 12) + 's';
      d.style.animationDelay = (-Math.random() * 18) + 's';
      var s = 1.5 + Math.random() * 2.5; d.style.width = d.style.height = s + 'px';
      dust.appendChild(d);
    }
  }

  // Gentle parallax: the gallery, the trail and the thief drift with the pointer.
  if (!reduced && window.matchMedia && matchMedia('(pointer: fine)').matches) {
    var raf = 0, px = 0, py = 0;
    loader.addEventListener('pointermove', function (e) {
      px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(function () {
        raf = 0;
        loader.style.setProperty('--mx', px.toFixed(3));
        loader.style.setProperty('--my', py.toFixed(3));
      });
    });
  }

  var statusEl = loader.querySelector('.k-status'), pctEl = loader.querySelector('.k-pct');
  var startBtn = loader.querySelector('[data-k="start"]'), startLabel = loader.querySelector('.k-start-label');
  var LINES = ['Opening the caravanserai gates…', 'Lighting the lamps in the gallery…', 'Hiding six objects…', 'Writing the clue cards…', 'Locking the padlock…'];
  var lineIdx = 0;
  var lineTimer = setInterval(function () {
    if (tourReady) return;
    lineIdx = (lineIdx + 1) % LINES.length;
    statusEl.classList.add('k-swap');
    setTimeout(function () { statusEl.textContent = LINES[lineIdx]; statusEl.classList.remove('k-swap'); }, 300);
  }, 2600);

  function setProgress(p) {
    progress = Math.max(progress, Math.min(p, 1));
    var v = Math.round(progress * 100);
    startBtn.style.setProperty('--p', progress.toFixed(3));
    pctEl.textContent = v + '%';
  }

  // Count real network loads; the curve approaches 92% until the tour says it is ready.
  try {
    new PerformanceObserver(function (list) { loadedCount += list.getEntries().length; }).observe({ type: 'resource', buffered: true });
  } catch (e) {}
  var progTimer = setInterval(function () {
    if (tourReady) return;
    var byFiles = 1 - Math.exp(-loadedCount / 45);
    var byTime = 1 - Math.exp(-(Date.now() - t0) / 9000);
    setProgress(0.92 * Math.max(byFiles, byTime * 0.8));
  }, 200);

  function onReady() {
    if (tourReady) return;
    tourReady = true;
    clearInterval(progTimer); clearInterval(lineTimer);
    setProgress(1);
    statusEl.textContent = 'The trail is fresh. Ready when you are.';
    startBtn.disabled = false;
    startLabel.textContent = seen() ? 'Start the hunt' : 'Begin the hunt';
    loader.classList.add('k-ready');
    if (!guideOpen) startBtn.focus({ preventScroll: true });
  }

  /* ---------- guide ---------- */
  var guide = el('div', { id: 'k-guide', 'class': 'k-layer', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'How to play', hidden: '' });
  var stepsHtml = STEPS.map(function (s, i) {
    var body = s.list
      ? '<ul>' + s.list.map(function (r) { return '<li><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></li>'; }).join('') + '</ul>'
      : '<p>' + esc(s.p) + '</p>';
    return '<section class="k-step" data-i="' + i + '" aria-hidden="true">' +
      '<div class="k-icon">' + ICONS[s.icon] + '</div>' +
      '<div><p class="k-num">' + esc(s.n) + '</p><h2>' + esc(s.h) + '</h2>' + body + '</div></section>';
  }).join('');
  guide.innerHTML =
    '<div class="k-card">' +
      '<button class="k-ghost k-close" data-k="close" aria-label="Close guide">✕</button>' +
      '<div class="k-steps">' + stepsHtml + '</div>' +
      '<div class="k-foot">' +
        '<div class="k-dots">' + STEPS.map(function (_, i) { return '<button class="k-dot" data-dot="' + i + '" aria-label="Go to step ' + (i + 1) + '"></button>'; }).join('') + '</div>' +
        '<div class="k-nav"><button class="k-ghost" data-k="back">Back</button><button class="k-btn" data-k="next">Next</button></div>' +
      '</div>' +
    '</div>';

  var stepEls = guide.querySelectorAll('.k-step'), dotEls = guide.querySelectorAll('.k-dot');
  var backBtn = guide.querySelector('[data-k="back"]'), nextBtn = guide.querySelector('[data-k="next"]');

  function show(i) {
    var dir = i >= step ? 1 : -1;
    step = Math.max(0, Math.min(i, STEPS.length - 1));
    for (var j = 0; j < stepEls.length; j++) {
      var on = j === step;
      stepEls[j].classList.toggle('k-on', on);
      stepEls[j].classList.toggle('k-left', !on && (j < step));
      stepEls[j].setAttribute('aria-hidden', on ? 'false' : 'true');
      if (on) dotEls[j].setAttribute('aria-current', 'step'); else dotEls[j].removeAttribute('aria-current');
    }
    backBtn.style.visibility = step === 0 ? 'hidden' : 'visible';
    var last = step === STEPS.length - 1;
    nextBtn.textContent = last ? (started ? 'Back to the game' : (tourReady ? 'Start the hunt' : 'Got it')) : 'Next';
    void dir;
  }

  function openGuide() {
    guideOpen = true;
    if (started) pause();
    guide.hidden = false;
    show(0);
    requestAnimationFrame(function () { requestAnimationFrame(function () { guide.classList.add('k-in'); }); });
    setTimeout(function () { nextBtn.focus({ preventScroll: true }); }, 60);
    helpBtn.hidden = true;
  }

  function closeGuide(thenStart) {
    guideOpen = false;
    markSeen();
    guide.classList.remove('k-in');
    setTimeout(function () { guide.hidden = true; }, reduced ? 0 : 420);
    if (started) { resume(); helpBtn.hidden = false; return; }
    if (thenStart && tourReady) begin();
    else { if (tourReady) startLabel.textContent = 'Start the hunt'; startBtn.focus({ preventScroll: true }); }
  }

  /* ---------- start ---------- */
  function pause() { try { window.tour && tour.pause(); } catch (e) {} }
  function resume() { try { window.tour && tour.resume(); } catch (e) {} }

  function begin() {
    if (started) return;
    finishBegin();
  }

  function finishBegin() {
    started = true;
    try { window.KHAN_MARK && window.KHAN_MARK('started'); } catch (e) {}
    resume();
    loader.style.pointerEvents = 'none'; // let clicks reach the tour while it fades
    loader.classList.add('k-out');
    setTimeout(function () { loader.hidden = true; }, reduced ? 0 : 950);
    helpBtn.hidden = false;
    if (window.KhanHUD) window.KhanHUD.show();
  }

  var helpBtn = el('button', { 'class': 'k-help', 'aria-label': 'How to play', title: 'How to play', hidden: '' }, '?');

  /* ---------- events ---------- */
  loader.addEventListener('click', function (e) {
    var k = e.target.closest('[data-k]'); if (!k) return;
    if (k.dataset.k === 'howto') openGuide();
    if (k.dataset.k === 'start' && tourReady) { if (seen()) begin(); else openGuide(); }
  });
  guide.addEventListener('click', function (e) {
    if (e.target === guide) return closeGuide(false);
    var dot = e.target.closest('[data-dot]'); if (dot) return show(+dot.dataset.dot);
    var k = e.target.closest('[data-k]'); if (!k) return;
    if (k.dataset.k === 'close') closeGuide(false);
    if (k.dataset.k === 'back') show(step - 1);
    if (k.dataset.k === 'next') { if (step < STEPS.length - 1) show(step + 1); else closeGuide(true); }
  });
  helpBtn.addEventListener('click', openGuide);
  document.addEventListener('keydown', function (e) {
    if (!guideOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); closeGuide(false); }
    if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); if (step < STEPS.length - 1) show(step + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); show(step - 1); }
  }, true);

  // Keep focus inside the open dialog.
  document.addEventListener('focusin', function (e) {
    var box = guideOpen ? guide : (!started ? loader : null);
    if (box && !box.contains(e.target)) { var f = box.querySelector('button:not([disabled]):not([style*="hidden"])'); f && f.focus({ preventScroll: true }); }
  });

  function mount() {
    document.body.appendChild(loader);
    document.body.appendChild(guide);
    document.body.appendChild(helpBtn);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  // Called by index.htm when 3DVista finishes loading.
  window.KhanIntro = {
    tourLoaded: function () {
      if (!started) pause();
      setTimeout(onReady, 400);
    }
  };
  // Safety net: never trap the player behind the loader.
  setTimeout(function () { if (!tourReady && window.tour) onReady(); }, 45000);
})();
