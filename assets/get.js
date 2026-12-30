// /get: the one link behind the LPG QR code (lunarpartygames.com/get).
// Google Play is live, iPhone is not. Android goes straight to Google Play, iPhone/iPad see the email list,
// everyone else sees both cards. When the App Store app is live: owner yes, add its button, site push.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const ua = navigator.userAgent || '';
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (ios) { $('get-play').classList.add('hidden'); return; }
  if (!/Android/.test(ua)) return;
  $('get-ios').classList.add('hidden');
  $('get-going').classList.remove('hidden');
  location.replace($('get-android').href);
})();
