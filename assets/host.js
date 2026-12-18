/* Kade in "Meet your host": the eyes follow the pointer, and a press makes Kade bob, clack and blink.
   No text, no network, no storage. Motion is skipped for people who ask for reduced motion. */
(function () {
  'use strict';
  var btn = document.getElementById('kade-btn');
  if (!btn) return;
  var svg = btn.querySelector('svg'), hop = document.getElementById('mzHop');
  if (!svg || !hop) return;
  var pupils = svg.querySelectorAll('.kd-pupil'), lids = svg.querySelectorAll('.kd-lid');
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) btn.disabled = true;
  var MOVES = ['hop', 'wag', 'hops'], MS = { hop: 700, wag: 800, hops: 1000 }, turn = 0, timer = 0, blinkTimer = 0;

  function look(x, y) {
    var r = svg.getBoundingClientRect();
    if (!r.width) return;
    var dx = x - (r.left + r.width * .5), dy = y - (r.top + r.height * .44), d = Math.sqrt(dx * dx + dy * dy) || 1, m = Math.min(5, d / 40);
    var t = 'translate(' + (dx / d * m).toFixed(2) + 'px,' + (dy / d * m).toFixed(2) + 'px)';
    for (var i = 0; i < pupils.length; i++) pupils[i].style.transform = t;
  }
  function rest() { for (var i = 0; i < pupils.length; i++) pupils[i].style.transform = ''; }
  if (!reduced) window.addEventListener('pointermove', function (e) { look(e.clientX, e.clientY); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', rest);
  window.addEventListener('blur', rest);

  function blink() {
    if (reduced) return;
    for (var i = 0; i < lids.length; i++) { lids[i].classList.remove('blink'); void lids[i].getBoundingClientRect(); lids[i].classList.add('blink'); }
    clearTimeout(blinkTimer);
    blinkTimer = setTimeout(function () { for (var i = 0; i < lids.length; i++) lids[i].classList.remove('blink'); }, 460);
  }
  function react() {
    blink();
    if (reduced) return;
    var cls = MOVES[turn % MOVES.length]; turn++;
    for (var i = 0; i < MOVES.length; i++) hop.classList.remove(MOVES[i]);
    void hop.getBoundingClientRect();
    hop.classList.add(cls);
    clearTimeout(timer);
    timer = setTimeout(function () { hop.classList.remove(cls); }, MS[cls] + 40);
  }
  btn.addEventListener('click', react);

  if (!reduced) (function idle() { setTimeout(function () { blink(); idle(); }, 2600 + Math.random() * 3800); })();
})();
