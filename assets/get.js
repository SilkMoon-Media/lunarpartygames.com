// /get: the one link behind the LPG QR code (lunarpartygames.com/get).
// Before launch it shows the email list. At launch, set STORES_LIVE to true (owner yes + site push):
// iPhone/iPad go straight to the App Store, Android to Google Play, everyone else sees both buttons.
(() => {
  'use strict';
  const STORES_LIVE = false;
  if (!STORES_LIVE) return;
  const $ = id => document.getElementById(id);
  $('get-soon').classList.add('hidden');
  $('get-stores').classList.remove('hidden');
  const ua = navigator.userAgent || '';
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const go = ios ? $('get-ios') : android ? $('get-android') : null;
  if (!go) return;
  (ios ? $('get-android') : $('get-ios')).classList.add('hidden');
  $('get-going').classList.remove('hidden');
  location.replace(go.href);
})();
