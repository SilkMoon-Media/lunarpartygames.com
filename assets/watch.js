/* Commercial player for #watch. Loads nothing until Play; never autoplays. */
(function () {
  'use strict';

  // Version: 'kade' or 'nokade'.
  var COMMERCIAL = 'kade';

  var FILES = {
    kade:   { src: '/assets/commercial/lpg-commercial-kade-720p.mp4?v=20261217',   vtt: '/assets/commercial/lpg-commercial-kade-en.vtt?v=20261217' },
    nokade: { src: '/assets/commercial/lpg-commercial-nokade-720p.mp4?v=20261217', vtt: '/assets/commercial/lpg-commercial-nokade-en.vtt?v=20261217' }
  };
  var POSTER = '/assets/commercial/lpg-commercial-poster-nokade.jpg';

  var slot = document.getElementById('lpg-player');
  var btn = document.getElementById('lpg-play');
  var note = document.getElementById('lpg-player-msg');
  if (!slot || !btn) return;
  var f = FILES[COMMERCIAL] || FILES.nokade;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  btn.addEventListener('click', function () {
    var v = document.createElement('video');
    v.controls = true;
    v.setAttribute('playsinline', '');
    v.preload = 'metadata';
    v.poster = POSTER;
    v.width = 1280; v.height = 720;
    v.setAttribute('aria-label', 'Lunar Party Games commercial');
    var s = document.createElement('source');
    s.src = f.src; s.type = 'video/mp4';
    v.appendChild(s);
    var t = document.createElement('track');
    t.kind = 'captions'; t.srclang = 'en'; t.label = 'English'; t.src = f.vtt; t.default = true;
    v.appendChild(t);
    v.addEventListener('error', fail, true);
    s.addEventListener('error', fail);
    slot.replaceChild(v, btn);
    slot.classList.add('playing');
    try { if (v.textTracks && v.textTracks[0]) v.textTracks[0].mode = 'showing'; } catch (e) { /* ignore */ }
    v.focus();
    if (reduced) {
      if (note) note.textContent = 'Press play on the video to start it.';
      return;
    }
    var p = v.play();
    if (p && typeof p.catch === 'function') p.catch(function () { if (note) note.textContent = 'Press play on the video to start it.'; });
  });

  function fail() {
    if (note) note.textContent = 'The commercial couldn’t load just now. Please try again later.';
  }
})();
