/* Khan Game: readable HUD (added 2026).
   Replaces the original wooden HUD, whose text drifted off its plank images on
   many screen sizes and which the phone layout did not have at all.
   Values come straight from the 3DVista quiz engine. */
(function () {
  'use strict';

  // Key moments for the anonymous counter on sepafshar.com: each at most once per visit, nothing if it did not load.
  var marked = {};
  function mark(name) { if (marked[name]) return; marked[name] = 1; try { if (window.SVA_APP) window.SVA_APP.event(name); } catch (e) {} }
  window.KHAN_MARK = mark;

  var ICON = {
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.6 5.5 6 .7-4.4 4.1 1.2 5.9L12 16.5 6.6 19.4l1.2-5.9L3.4 9.4l6-.7z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 2M9.5 3h5"/></svg>'
  };

  var hud = document.createElement('div');
  hud.className = 'k-hud';
  hud.setAttribute('aria-label', 'Game status');
  hud.hidden = true;
  hud.innerHTML =
    '<div class="k-hud-row">' +
      '<div class="k-pill" data-h="score">' + ICON.star + '<span class="k-pill-t"><small>Score</small><b class="k-v">0</b></span></div>' +
      '<div class="k-pill" data-h="objects">' + ICON.eye + '<span class="k-pill-t"><small>Hidden objects</small><span class="k-pips"></span></span><b class="k-v k-v-sm">0/6</b></div>' +
      '<div class="k-pill" data-h="health">' + ICON.heart + '<span class="k-pill-t"><small>Health</small><span class="k-meter"><i></i></span></span><b class="k-v k-v-sm">100</b></div>' +
    '</div>' +
    '<div class="k-pill k-time" data-h="time" role="timer" aria-live="off">' +
      '<svg class="k-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="k-ring-v" cx="22" cy="22" r="19"/></svg>' +
      ICON.clock +
      '<span class="k-pill-t"><small>Time left</small><b class="k-v">20:00</b></span>' +
    '</div>';

  var $ = function (sel) { return hud.querySelector(sel); };
  var el = {
    score: $('[data-h="score"] .k-v'),
    objPill: $('[data-h="objects"]'), objV: $('[data-h="objects"] .k-v'), pips: $('.k-pips'),
    hpPill: $('[data-h="health"]'), hpV: $('[data-h="health"] .k-v'), hpBar: $('.k-meter i'),
    timePill: $('[data-h="time"]'), timeV: $('[data-h="time"] .k-v'), ring: $('.k-ring-v')
  };
  var last = {};
  var RING = 2 * Math.PI * 19;
  el.ring.style.strokeDasharray = RING;

  function secs(v) { if (typeof v === 'number') return v; var p = String(v || '0:00').split(':'); return (+p[0]) * 60 + (+p[1] || 0); }

  function bump(node, cls) {
    node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls);
  }
  function floatText(pill, text, bad) {
    var f = document.createElement('span');
    f.className = 'k-float' + (bad ? ' k-bad' : '');
    f.textContent = text;
    pill.appendChild(f);
    setTimeout(function () { f.remove(); }, 1300);
  }

  function quiz() {
    try { return window.tour && tour.player.getById('rootPlayer').get('data').quiz; } catch (e) { return null; }
  }
  function obj(q, id) {
    try { return q._objectiveProperties[id]._properties; } catch (e) { return {}; }
  }

  function render() {
    var q = quiz(); if (!q || !q._properties) return;
    var p = q._properties;
    var s1 = obj(q, 'score1'), s2 = obj(q, 'score2'), s3 = obj(q, 'score3');

    var score = s1.score || 0;
    if (last.score !== undefined && score !== last.score) { bump(el.score.parentNode.parentNode, 'k-pop'); floatText(el.score.parentNode.parentNode, (score > last.score ? '+' : '') + (score - last.score), score < last.score); }
    if (score !== last.score) el.score.textContent = score;
    last.score = score;

    var found = s3.score || 0, total = s3.totalScore || s3.itemCount || 6;
    if (found !== last.found || total !== last.total) {
      var html = '';
      for (var i = 0; i < total; i++) html += '<i' + (i < found ? ' class="on"' : '') + '></i>';
      el.pips.innerHTML = html;
      el.objV.textContent = found + '/' + total;
      if (last.found !== undefined && found > last.found) { bump(el.objPill, 'k-pop'); floatText(el.objPill, 'Found!'); }
      last.found = found; last.total = total;
      if (found >= 1) mark('first find');
      if (found >= Math.ceil(total / 2)) mark('halfway');
      if (found >= total) mark('all found');
    }

    var hp = Math.max(0, s2.score == null ? 100 : s2.score), hpMax = s2.totalScore || 100;
    if (hp !== last.hp) {
      var r = Math.max(0, Math.min(1, hp / hpMax));
      el.hpBar.style.width = (r * 100) + '%';
      el.hpBar.style.background = r > .6 ? 'linear-gradient(90deg,#7fbf6a,#a6d98c)' : r > .3 ? 'linear-gradient(90deg,#e59a49,#ffd18a)' : 'linear-gradient(90deg,#c2462f,#ef7a5d)';
      el.hpV.textContent = hp;
      if (last.hp !== undefined && hp < last.hp) { bump(el.hpPill, 'k-hurt'); floatText(el.hpPill, '−' + (last.hp - hp), true); }
      last.hp = hp;
    }

    var left = secs(p.remainingTime), limit = secs(p.timeLimit) || 1200;
    if (left !== last.left) {
      el.timeV.textContent = p.remainingTime || '0:00';
      el.ring.style.strokeDashoffset = RING * (1 - left / limit);
      el.timePill.classList.toggle('k-warn', left <= 240 && left > 60);
      el.timePill.classList.toggle('k-urgent', left <= 60);
      last.left = left;
    }
  }

  var bound = false;
  function bind() {
    var q = quiz(); if (!q || bound) return;
    bound = true;
    try {
      q.bind('propertiesChange', render);
      q.bind('objectivePropertiesChange', render);
      // The original export never listened for the timer running out, so the game
      // carried on at 0:00. Stop the clock and show the timeout screen instead.
      // On phones the quiz, score and timeout cards fill the screen: step the HUD aside.
      var root = tour.player.getById('rootPlayer');
      var narrow = function () { return innerWidth < 700 || (root.get && root.get('isMobile')); };
      var wrap = function (name, ends) {
        var orig = root[name]; if (typeof orig !== 'function') return;
        root[name] = function () {
          if (name === 'quizShowScore') mark('finished'); else if (name === 'quizShowTimeout') mark('timeout');
          var res = orig.apply(this, arguments);
          if (narrow()) {
            hud.classList.add('k-aside');
            if (!ends && res && typeof res.then === 'function') res.then(function () { hud.classList.remove('k-aside'); }, function () { hud.classList.remove('k-aside'); });
          }
          return res;
        };
      };
      // Phone score/timeout card: the stock portrait layout stacks four 150px circles
      // and runs off the screen. Use one row of small circles instead.
      try {
        var data = root.get('data');
        var circle = { minWidth: 70, height: 70, borderRadius: 35, borderColor: '#f0b35a',
          title: { fontSize: 10, paddingTop: 0, paddingLeft: 2, paddingRight: 2 },
          mainValue: { fontSize: 22 }, secondaryValue: { fontSize: 11 }, label: { fontSize: 10 } };
        data.scorePortraitConfig = { theme: { window: {
          width: '92%', minWidth: undefined, maxHeight: undefined,
          paddingLeft: 12, paddingRight: 12, paddingTop: 12, paddingBottom: 12,
          content: { height: undefined },
          title: { fontSize: 30, paddingTop: 22, paddingBottom: 6 },
          description: { paddingLeft: 8, paddingRight: 8 },
          calification: { fontSize: 18, paddingLeft: 8, paddingRight: 8 },
          statsContainer: { layout: 'horizontal', horizontalAlign: 'center', verticalAlign: 'middle', gap: 6,
            paddingLeft: 0, paddingRight: 0, paddingTop: 10, paddingBottom: 6, width: '100%', height: 86, maxHeight: undefined, overflow: 'visible' },
          stats: circle,
          timeContainer: { paddingLeft: 8, paddingRight: 8, paddingTop: 6, paddingBottom: 6 },
          buttonsContainer: { paddingLeft: 8, paddingRight: 8, paddingTop: 14, paddingBottom: 22, gap: 8,
            button: { paddingLeft: 16, paddingRight: 16, paddingTop: 11, paddingBottom: 11, fontSize: 14 } }
        } } };
        data.scoreLandscapeConfig = { theme: { window: {
          title: { fontSize: 26, paddingTop: 10, paddingBottom: 4 },
          statsContainer: { gap: 10, paddingTop: 6, paddingBottom: 6 },
          stats: { minWidth: 84, height: 84, borderRadius: 42, title: { fontSize: 11 }, mainValue: { fontSize: 24 } },
          buttonsContainer: { paddingTop: 10, paddingBottom: 16 }
        } } };
      } catch (e) {}
      wrap('quizShowQuestion', false);
      wrap('quizShowScore', true);
      wrap('quizShowTimeout', true);
      q.bind('timeout', function () {
        try { q.pauseTimer(); } catch (e) {}
        try { tour.player.getById('rootPlayer').quizShowTimeout(); } catch (e) {}
        render();
      });
    } catch (e) {}
  }

  function show() { bind(); render(); hud.hidden = false; requestAnimationFrame(function () { hud.classList.add('k-in'); }); }

  function mount() { document.body.appendChild(hud); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  // Poll as a safety net (cheap: only touches the DOM when a value changes).
  setInterval(function () { if (!hud.hidden) render(); }, 500);

  window.KhanHUD = { show: show, render: render };
})();
